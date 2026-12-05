/* Replay controls and GIF framing share the apartment floor plan. */
(() => {
    "use strict";

    const { floorPlanSvg, interpolatePhonePath } = typeof module === "undefined"
        ? window.PresenceShowcaseFloorPlan
        : require("./showcase-floorplan.js");
    const colors = {
        canvas: "#101e26",
        bar: "#304854", text: "#e5eee9", muted: "#b6c8c8",
        accent: "#88e0c3", unknown: "#f7c589",
    };
    const frameWidth = 900;
    const frameHeight = 500;
    const stepTiming = {
        office: { hold: 700, travel: 350 },
        hold: { hold: 650, travel: 900 },
        handoff: { hold: 950, travel: 0 },
    };

    function escapeSvg(value) {
        return String(value)
            .replaceAll("&", "&amp;").replaceAll("<", "&lt;")
            .replaceAll(">", "&gt;").replaceAll('"', "&quot;");
    }

    function svgText(x, y, value, size, fill = colors.text, weight = 500, anchor = "start") {
        return "<text x=\"" + x + "\" y=\"" + y + "\" fill=\"" + fill + "\" font-size=\"" + size + "\""
            + " font-weight=\"" + weight + "\" text-anchor=\"" + anchor + "\">" + escapeSvg(value) + "</text>";
    }

    function svgRect(x, y, width, height, fill, stroke = "none", radius = 0) {
        return "<rect x=\"" + x + "\" y=\"" + y + "\" width=\"" + width + "\" height=\"" + height
            + "\" fill=\"" + fill + "\" stroke=\"" + stroke + "\" rx=\"" + radius + "\"/>";
    }

    function svgDocument(title, description, width, height, body) {
        return "<svg xmlns=\"http://www.w3.org/2000/svg\" role=\"img\" viewBox=\"0 0 " + width + " "
            + height + "\" width=\"" + width + "\" height=\"" + height
            + "\" aria-label=\"" + escapeSvg(title) + "\"><title>" + escapeSvg(title)
            + "</title><desc>" + escapeSvg(description)
            + "</desc><g font-family=\"system-ui, Segoe UI, sans-serif\">" + body + "</g></svg>";
    }

    function roomLabel(replay, step) {
        return replay.rooms.find((room) => room.id === step.estimate_room_id)?.label ?? "Unknown";
    }

    function readingFor(step, room) {
        return step.readings.find((reading) => reading.room_id === room.id);
    }

    function readingText(reading) {
        if (reading?.rssi_dbm == null) {
            return { signal: "—", status: "No observation" };
        }
        const freshness = reading.fresh ? "Fresh" : "Stale";
        const age = reading.age_s == null ? "" : " · " + reading.age_s + " s ago";
        return { signal: reading.rssi_dbm + " dBm", status: freshness + age };
    }

    function motionPosition(fromStep, toStep, progress) {
        const eased = progress * progress * (3 - 2 * progress);
        return interpolatePhonePath(fromStep, toStep, eased);
    }

    function gifFrame(replay, index, motion) {
        let position;
        if (motion && motion.progress < 1) {
            position = motionPosition(replay.steps[motion.fromIndex], replay.steps[index], motion.progress);
            index = motion.fromIndex;
        }
        const step = replay.steps[index];
        const estimate = roomLabel(replay, step);
        const emphasis = step.status === "unknown" ? colors.unknown : colors.accent;
        const scene = "<svg x=\"36\" y=\"108\" width=\"828\" height=\"336\" viewBox=\"0 0 720 340\">"
            + floorPlanSvg(step, position) + "</svg>";
        const body = svgRect(0, 0, frameWidth, frameHeight, colors.canvas)
            + svgText(38, 33, "Presence Bridge", 17, colors.accent, 740)
            + svgText(38, 75, "Which room is my iPhone in?", 34, colors.text, 750)
            + svgText(862, 36, "Estimated room", 16, colors.muted, 600, "end")
            + svgText(862, 73, estimate, 30, emphasis, 740, "end")
            + svgRect(38, 92, 824, 4, colors.bar, "none", 2)
            + svgRect(38, 92, 824 * (index + 1) / replay.steps.length, 4, emphasis, "none", 2)
            + scene
            + svgText(38, 461, step.title, 18, colors.text, 700)
            + svgText(38, 484, "Synthetic Bluetooth readings · Illustrative phone path", 14, colors.muted)
            + svgText(862, 461, "+" + step.elapsed_s + " s", 17, colors.muted, 650, "end");
        return svgDocument("Presence Bridge apartment demo", step.title + ". " + step.message, frameWidth, frameHeight, body);
    }

    function validateReplay(replay) {
        if (replay.schema_version !== 1 || replay.simulation !== true || replay.rooms?.length !== 3
            || !Array.isArray(replay.steps) || replay.steps.length < 2) {
            throw new Error("Unsupported replay data.");
        }
        return replay;
    }

    function browserReplay(replay) {
        const find = (id) => document.getElementById(id);
        const [estimate, title, message] = ["estimate", "step-title", "step-message"].map(find);
        const [visual, receiverList, announcement] = ["floorplan", "receiver-text", "replay-announcement"].map(find);
        const [previous, play, next, slider, counter] = [
            "replay-prev", "replay-play", "replay-next", "replay-range", "replay-count",
        ].map(find);
        const last = replay.steps.length - 1;
        const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
        let index = 0;
        let playing = false;
        let frame = null;
        let previousTick = null;
        let stepElapsed = 0;
        let phone = null;
        let links = [];

        function updateReadings(step) {
            const items = replay.rooms.map((room) => {
                const { signal, status } = readingText(readingFor(step, room));
                const li = document.createElement("li");
                const label = document.createElement("span");
                const value = document.createElement("strong");
                const freshness = document.createElement("span");
                label.textContent = room.label;
                value.textContent = signal;
                freshness.textContent = status;
                li.append(label, value, freshness);
                return li;
            });
            receiverList.replaceChildren(...items);
        }

        function renderPlaybackButton() {
            play.textContent = playing ? "Pause replay" : index === last ? "Replay from start" : "Play replay";
        }

        function render() {
            const step = replay.steps[index];
            estimate.textContent = roomLabel(replay, step);
            estimate.dataset.status = step.status;
            title.textContent = step.title;
            message.textContent = step.message;
            visual.innerHTML = floorPlanSvg(step);
            phone = visual.querySelector("[data-phone-marker]");
            links = visual.querySelectorAll("[data-signal-room]");
            updateReadings(step);
            counter.textContent = (index + 1) + " / " + (last + 1) + " · +" + step.elapsed_s + " s";
            slider.value = index;
            slider.setAttribute("aria-valuetext", "Step " + (index + 1) + " of " + (last + 1) + ". " + step.title);
            previous.disabled = index === 0;
            next.disabled = index === last;
            renderPlaybackButton();
            announcement.textContent = step.title + ". Estimated room: " + estimate.textContent + ".";
        }

        function pause() {
            if (frame !== null) window.cancelAnimationFrame(frame);
            frame = null;
            previousTick = null;
            playing = false;
            renderPlaybackButton();
        }

        function movePhone(position) {
            if (!phone || !position) return;
            const [x, y] = position;
            phone.setAttribute("transform", "translate(" + x + " " + y + ")");
            for (const link of links) {
                link.setAttribute("x2", x);
                link.setAttribute("y2", y);
            }
        }

        function advance(timestamp) {
            if (previousTick !== null) stepElapsed += timestamp - previousTick;
            previousTick = timestamp;
            const step = replay.steps[index];
            const { hold, travel } = stepTiming[step.id] ?? { hold: 950, travel: 0 };
            const travelTime = reduceMotion.matches ? 0 : travel;
            if (stepElapsed >= hold + travelTime) {
                index += 1;
                stepElapsed = 0;
                if (index === last) pause();
                render();
            } else if (stepElapsed >= hold && travelTime > 0) {
                const progress = (stepElapsed - hold) / travelTime;
                movePhone(motionPosition(step, replay.steps[index + 1], progress));
            }
            if (playing) frame = window.requestAnimationFrame(advance);
        }

        function jump(target) {
            pause();
            stepElapsed = 0;
            index = target;
            render();
        }

        previous.addEventListener("click", () => jump(index - 1));
        next.addEventListener("click", () => jump(index + 1));
        slider.addEventListener("input", () => jump(Number(slider.value)));
        play.addEventListener("click", () => {
            if (playing) {
                pause();
            } else {
                if (index === last) jump(0);
                playing = true;
                renderPlaybackButton();
                frame = window.requestAnimationFrame(advance);
            }
        });
        document.addEventListener("visibilitychange", () => {
            if (document.hidden && playing) pause();
        });
        slider.max = last;
        find("replay-status").hidden = true;
        find("replay-content").hidden = false;
        render();
    }

    if (typeof document !== "undefined") {
        const replayUrl = new URL("../assets/showcase-replay.json", document.baseURI);
        fetch(replayUrl)
            .then((response) => {
                if (!response.ok) throw new Error("Replay data unavailable.");
                return response.json();
            })
            .then(validateReplay)
            .then(browserReplay)
            .catch(() => {
                document.getElementById("replay-status").textContent =
                    "The replay data could not be loaded. Open this page from GitHub Pages or a local static server.";
            });
    }
    if (typeof module !== "undefined") {
        module.exports = { gifFrame, validateReplay };
    }
})();
