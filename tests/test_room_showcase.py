"""Checks for the published synthetic replay of the coordinator."""

import json

from tools.build_room_showcase import ASSET, build_replay, render_replay


def test_replay_matches_checked_in_asset():
    assert ASSET.read_text(encoding="utf-8") == render_replay()


def test_room_selection_holds_then_changes_then_goes_unknown():
    replay = build_replay()
    assert replay["simulation"] is True
    assert replay["schema_version"] == 1
    assert [room["id"] for room in replay["rooms"]] == ["office", "hall", "living-room"]
    office, hold, handoff, stale = replay["steps"]
    assert [step["id"] for step in (office, hold, handoff, stale)] == [
        "office",
        "hold",
        "handoff",
        "stale",
    ]
    assert [step["estimate_room_id"] for step in (office, hold, handoff, stale)] == [
        "office",
        "office",
        "living-room",
        None,
    ]
    assert [step["status"] for step in (office, hold, handoff, stale)] == [
        "estimated",
        "estimated",
        "estimated",
        "unknown",
    ]

    hold_readings = {reading["room_id"]: reading for reading in hold["readings"]}
    assert all(reading["fresh"] for reading in hold_readings.values())
    assert (
        hold_readings["living-room"]["rssi_dbm"] - hold_readings["office"]["rssi_dbm"]
        == 3
    )
    handoff_readings = {reading["room_id"]: reading for reading in handoff["readings"]}
    assert (
        handoff_readings["living-room"]["rssi_dbm"]
        - handoff_readings["office"]["rssi_dbm"]
        == 11
    )
    assert stale["elapsed_s"] > handoff["elapsed_s"] + replay["room_fresh_for_s"]
    for current, previous in zip(stale["readings"], handoff["readings"], strict=True):
        assert current["room_id"] == previous["room_id"]
        assert current["rssi_dbm"] == previous["rssi_dbm"]
        assert (
            current["age_s"]
            == previous["age_s"] + stale["elapsed_s"] - handoff["elapsed_s"]
        )
        assert current["fresh"] is False


def test_hall_ages_independently_while_other_receivers_are_refreshed():
    samples = [
        next(reading for reading in step["readings"] if reading["room_id"] == "hall")
        for step in build_replay()["steps"]
    ]
    assert [sample["rssi_dbm"] for sample in samples] == [-61, -60, -60, -60]
    assert [sample["age_s"] for sample in samples] == [0, 0, 7, 53]
    assert [sample["fresh"] for sample in samples] == [True, True, True, False]


def test_published_replay_contains_only_the_selection_and_receiver_state():
    replay = json.loads(render_replay())
    assert set(replay) == {
        "schema_version",
        "simulation",
        "room_fresh_for_s",
        "rooms",
        "steps",
    }
    for room in replay["rooms"]:
        assert set(room) == {"id", "label"}
    for step in replay["steps"]:
        assert set(step) == {
            "id",
            "elapsed_s",
            "title",
            "message",
            "estimate_room_id",
            "status",
            "readings",
        }
        for reading in step["readings"]:
            assert set(reading) == {"room_id", "rssi_dbm", "age_s", "fresh"}
