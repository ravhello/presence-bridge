/* The same SVG scene is used by the browser replay and its GIF export. */
(() => {
    "use strict";

    const colors = {
        canvas: "#101e26", slate: "#182b36", border: "#395564",
        bar: "#304854", text: "#e5eee9", muted: "#b6c8c8",
        accent: "#88e0c3", secondary: "#88bcdc", unknown: "#f7c589",
    };
    const sceneWidth = 840;
    const sceneHeight = 228;
    const frameWidth = 900;
    const frameHeight = 500;
    const playDelay = 2300;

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

    function receiverCard(room, reading, step, x) {
        const { signal, status } = readingText(reading);
        const selected = room.id === step.estimate_room_id;
        const emphasis = selected ? colors.accent : reading?.fresh ? colors.secondary : colors.muted;
        const rssi = reading?.rssi_dbm;
        const level = Number.isFinite(rssi) ? Math.min(1, Math.max(0, (rssi + 100) / 70)) : 0;
        const width = Math.round(level * 337);
        const barColor = reading?.fresh ? emphasis : "#758993";
        return svgRect(x, 44, 394, 170, colors.canvas, selected ? colors.accent : colors.border, 13)
            + svgText(x + 24, 81, room.label, 22, colors.text, 730)
            + svgText(x + 372, 80, selected ? "Estimate" : "", 15, colors.accent, 700, "end")
            + svgText(x + 25, 129, signal, 37, emphasis, 740)
            + svgRect(x + 25, 147, 337, 7, colors.bar, "none", 3)
            + (width > 0 ? svgRect(x + 25, 147, width, 7, barColor, "none", 3) : "")
            + svgText(x + 25, 186, status, 16, colors.muted);
    }

    function receiverScene(replay, step) {
        const cardOffsets = [12, 432];
        const description = replay.rooms.map((room) => {
            const { signal, status } = readingText(readingFor(step, room));
            return room.label + ": " + signal + ", " + status + ".";
        }).join(" ");
        const heading = svgText(12, 24, "Receiver observations", 17, colors.muted, 680)
            + svgText(826, 24, "RSSI · dBm", 15, colors.muted, 530, "end");
        const cards = replay.rooms.map((room, index) =>
            receiverCard(room, readingFor(step, room), step, cardOffsets[index])
        ).join("");
        return svgDocument("Receiver observations", description, sceneWidth, sceneHeight, heading + cards);
    }

    function messageLines(text, limit = 83) {
        const lines = [""];
        for (const word of text.split(" ")) {
            const index = lines.length - 1;
            const candidate = (lines[index] + " " + word).trimStart();
            if (candidate.length > limit && lines[index]) {
                lines.push(word);
            } else {
                lines[index] = candidate;
            }
        }
        return lines;
    }

    function gifFrame(replay, index) {
        const step = replay.steps[index];
        const estimate = roomLabel(replay, step);
        const emphasis = step.status === "unknown" ? colors.unknown : colors.accent;
        const eventMessage = messageLines(step.message).map((line, row) =>
            svgText(38, 216 + row * 22, line, 16, colors.muted)
        ).join("");
        const scene = "<svg x=\"29\" y=\"245\" width=\"840\" height=\"228\" viewBox=\"0 0 840 228\">"
            + receiverScene(replay, step) + "</svg>";
        const body = svgRect(0, 0, frameWidth, frameHeight, colors.canvas)
            + svgText(38, 43, "Presence Bridge · Offline simulation", 17, colors.accent, 740)
            + svgText(38, 98, "Room presence demo", 42, colors.text, 750)
            + svgText(862, 55, "Estimated room", 16, colors.muted, 600, "end")
            + svgText(862, 95, estimate, 30, emphasis, 740, "end")
            + svgRect(38, 130, 824, 5, colors.bar, "none", 3)
            + svgRect(38, 130, 824 * (index + 1) / replay.steps.length, 5, emphasis, "none", 3)
            + svgText(38, 180, step.title, 24, colors.text, 720)
            + svgText(862, 180, "Step " + (index + 1) + " / " + replay.steps.length
                + " · +" + step.elapsed_s + " s", 16, colors.muted, 620, "end")
            + eventMessage + scene;
        return svgDocument("Presence Bridge replay", step.title + ". " + step.message, frameWidth, frameHeight, body);
    }

    function validateReplay(replay) {
        if (replay.schema_version !== 1 || replay.simulation !== true || replay.rooms?.length !== 2
            || !Array.isArray(replay.steps) || replay.steps.length < 2) {
            throw new Error("Unsupported replay data.");
        }
        return replay;
    }

    function browserReplay(replay) {
        const find = (id) => document.getElementById(id);
        const [estimate, title, message] = ["estimate", "step-title", "step-message"].map(find);
        const [visual, receiverList, announcement] = ["receiver-visual", "receiver-text", "replay-announcement"].map(find);
        const [previous, play, next, slider, counter] = [
            "replay-prev", "replay-play", "replay-next", "replay-range", "replay-count",
        ].map(find);
        const last = replay.steps.length - 1;
        let index = 0;
        let playing = false;
        let timer = null;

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

        function render() {
            const step = replay.steps[index];
            estimate.textContent = roomLabel(replay, step);
            estimate.dataset.status = step.status;
            title.textContent = step.title;
            message.textContent = step.message;
            visual.innerHTML = receiverScene(replay, step);
            updateReadings(step);
            counter.textContent = (index + 1) + " / " + (last + 1) + " · +" + step.elapsed_s + " s";
            slider.value = index;
            slider.setAttribute("aria-valuetext", "Step " + (index + 1) + " of " + (last + 1) + ". " + step.title);
            previous.disabled = index === 0;
            next.disabled = index === last;
            play.textContent = playing ? "Pause replay" : index === last ? "Replay from start" : "Play replay";
            announcement.textContent = step.title + ". Estimated room: " + estimate.textContent + ".";
        }

        function stop() {
            window.clearTimeout(timer);
            timer = null;
            playing = false;
        }

        function schedule() {
            timer = window.setTimeout(() => {
                index += 1;
                if (index === last) {
                    stop();
                } else {
                    schedule();
                }
                render();
            }, playDelay);
        }

        function jump(target) {
            stop();
            index = target;
            render();
        }

        previous.addEventListener("click", () => jump(index - 1));
        next.addEventListener("click", () => jump(index + 1));
        slider.addEventListener("input", () => jump(Number(slider.value)));
        play.addEventListener("click", () => {
            if (playing) {
                stop();
            } else {
                if (index === last) index = 0;
                playing = true;
                schedule();
            }
            render();
        });
        document.addEventListener("visibilitychange", () => {
            if (document.hidden && playing) {
                stop();
                render();
            }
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
        module.exports = { gifFrame, receiverScene, validateReplay };
    }
})();
