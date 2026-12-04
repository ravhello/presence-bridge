"""Build the public, synthetic room replay using the coordinator test harness.

Run with the repository's development dependencies. The harness executes the
real room and freshness methods with a fake clock and fictional observations.
It does not load Home Assistant or contact Bluetooth, MQTT or a running server.
"""

import argparse
import importlib.util
import json
import sys
from dataclasses import dataclass, field
from datetime import UTC, datetime, timedelta
from pathlib import Path
from unittest.mock import patch

ROOT = Path(__file__).resolve().parents[1]
ASSET = ROOT / "docs" / "assets" / "showcase-replay.json"
TESTS = ROOT / "tests"
START = datetime(2026, 1, 1, tzinfo=UTC)
ROOMS = (("office", "Office"), ("hall", "Hall"), ("living-room", "Living room"))


@dataclass(frozen=True, slots=True)
class Step:
    """Inputs and text for a moment in the fictional replay."""

    elapsed_s: int
    id: str
    title: str
    message: str
    rssi: dict[str, int] = field(default_factory=dict)


SCENARIO = (
    Step(
        0,
        "office",
        "Office is the estimate",
        "Office has the strongest fresh reading from the apartment's three receivers.",
        {"office": -55, "hall": -61, "living-room": -64},
    ),
    Step(
        5,
        "hold",
        "Office remains the estimate",
        "Living room reads 3 dB stronger. The coordinator keeps Office as the estimated room.",
        {"office": -58, "hall": -60, "living-room": -55},
    ),
    Step(
        12,
        "handoff",
        "Living room becomes the estimate",
        "Living room now leads Office by 11 dB. The room estimate switches to Living room.",
        {"office": -63, "living-room": -52},
    ),
    Step(
        58,
        "stale",
        "Room estimate unavailable",
        "All three readings are stale. The last signals remain in history, and the current room is unknown.",
    ),
)


def _load_harness():
    spec = importlib.util.spec_from_file_location(
        "presence_bridge_showcase_harness", TESTS / "test_presence_freshness.py"
    )
    if spec is None or spec.loader is None:
        raise RuntimeError("The Presence Bridge coordinator test harness is missing.")
    module = importlib.util.module_from_spec(spec)
    # The fixture module imports its sibling test helper, as it does under pytest.
    with patch.object(sys, "path", [str(TESTS), *sys.path]):
        spec.loader.exec_module(module)
    return module


def build_replay() -> dict:
    """Export a display-only subset of the coordinator output."""
    harness = _load_harness()
    coordinator, namespace, _ = harness.make_coordinator()
    now = START

    def replay_clock():
        return now

    namespace["_utcnow"] = replay_clock
    frames = []
    room_labels = dict(ROOMS)
    for step in SCENARIO:
        now = START + timedelta(seconds=step.elapsed_s)
        for room_id, strength in step.rssi.items():
            receiver = harness.add_observer(
                coordinator, namespace, now, oid=room_id, rssi=strength
            )
            receiver.name = room_labels[room_id]
        coordinator._expire_runtime_state()
        coordinator._resolve_identities()

        snapshot = coordinator.identity_payload("phone")
        fresh_receivers = {
            reading["observer_id"] for reading in snapshot["signal_receivers"]
        }
        readings = []
        for room_id, _ in ROOMS:
            observations = coordinator.observers[room_id].observations
            latest = observations[0] if observations else None
            age = None
            if latest:
                age = int(
                    (now - datetime.fromisoformat(latest["seen_at"])).total_seconds()
                )
            readings.append(
                {
                    "room_id": room_id,
                    "rssi_dbm": latest["rssi"] if latest else None,
                    "age_s": age,
                    "fresh": room_id in fresh_receivers,
                }
            )

        frames.append(
            {
                "id": step.id,
                "elapsed_s": step.elapsed_s,
                "title": step.title,
                "message": step.message,
                "estimate_room_id": snapshot["area_id"],
                "status": "estimated" if snapshot["room_fresh"] else "unknown",
                "readings": readings,
            }
        )

    return {
        "schema_version": 1,
        "simulation": True,
        "room_fresh_for_s": coordinator.signal_payload("phone")["fresh_for_seconds"],
        "rooms": [{"id": room_id, "label": label} for room_id, label in ROOMS],
        "steps": frames,
    }


def render_replay() -> str:
    """Return the deterministic JSON ready for publishing."""
    return json.dumps(build_replay(), indent=2) + "\n"


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument(
        "--check", action="store_true", help="check the published replay"
    )
    args = parser.parse_args()
    rendered = render_replay()

    if args.check:
        if not ASSET.exists() or ASSET.read_text(encoding="utf-8") != rendered:
            parser.exit(1, "The public replay is out of sync. Regenerate it first.\n")
        print("The public room replay matches the coordinator output.")
    else:
        ASSET.write_text(rendered, encoding="utf-8", newline="\n")
        print("Generated docs/assets/showcase-replay.json")


if __name__ == "__main__":
    main()
