/* Illustrative room geometry. Marker positions are schematic and do not locate a device. */
(() => {
    "use strict";

    const rooms = [
        { id: "office", label: "Office", bounds: [43, 35, 317, 186], title: [65, 201], beacon: [298, 77], leftBadge: true, phone: [241, 134] },
        { id: "living-room", label: "Living room", bounds: [360, 35, 317, 186], title: [381, 201], beacon: [517, 71], leftBadge: true, phone: [484, 148] },
        { id: "hall", label: "Hall", bounds: [43, 221, 634, 79], title: [65, 278], beacon: [469, 255], leftBadge: false, phone: [225, 260] },
    ];
    const palette = {
        canvas: "#101e26",
        office: "#203342",
        living: "#203940",
        hall: "#1a303b",
        furniture: "#284450",
        furnitureEdge: "#5b7885",
        walls: "#a9bec3",
        wallShadow: "#12242d",
        accent: "#88e0c3",
        activeFill: "#285144",
        signal: "#79b6ce",
        stale: "#667e88",
        text: "#e5eee9",
    };
    const roomFills = [palette.office, palette.living, palette.hall];
    const doorwayX = {"office": 157, "living-room": 515};
    const doorwayApproach = 193;
    const hallLane = 285;

    // Door swings are drawn separately from the wall segments to show the actual openings.
    const building = "M323 300H43V35H677V300H385 M360 35V221 M43 221H131 M183 221H489 M541 221H677";
    const doors = "M131 221V169 M183 221A52 52 0 0 0 131 169 M489 221V169 M541 221A52 52 0 0 0 489 169"
        + " M323 300V243 M380 300A57 57 0 0 0 323 243";

    const furniture = `
        <g fill="${palette.furniture}" stroke="${palette.furnitureEdge}" stroke-width="1.25" opacity=".8" aria-hidden="true">
            <rect x="69" y="58" width="117" height="43" rx="6"/>
            <rect x="111" y="105" width="34" height="23" rx="7"/>
            <path d="M92 78h70m-60 12h50m-72-20h19" fill="none" stroke-opacity=".69"/>
            <rect x="58" y="123" width="26" height="49" rx="4"/>
            <path d="M60 140h22m-22 16h22" fill="none" stroke-opacity=".63"/>

            <rect x="548" y="57" width="105" height="54" rx="8"/>
            <rect x="560" y="65" width="35" height="28" rx="5"/>
            <rect x="603" y="65" width="35" height="28" rx="5"/>
            <path d="M548 92h105m-12-32v34m-82-32v34" fill="none" stroke-opacity=".69"/>
            <rect x="394" y="83" width="74" height="42" rx="18"/>
            <rect x="654" y="140" width="12" height="49" rx="4"/>
            <circle cx="624" cy="158" r="13"/>
            <path d="M624 147v22m-8-16 8 8 7-6" fill="none" stroke-opacity=".72"/>

            <rect x="85" y="236" width="91" height="16" rx="5"/>
            <path d="M96 241h69m-69 6h69" fill="none" stroke-opacity=".65"/>
            <rect x="603" y="240" width="48" height="44" rx="6"/>
            <path d="M618 242v40m17-40v40" fill="none" stroke-opacity=".62"/>
        </g>`;

    function roomAreas(estimated) {
        return rooms.map((room, index) => {
            const [x, y, width, height] = room.bounds;
            const selected = room.id === estimated?.id;
            const color = selected ? palette.activeFill : roomFills[index];
            const base = `<rect data-room="${room.id}" x="${x}" y="${y}" width="${width}" height="${height}" fill="${color}"/>`;
            return selected
                ? base + `<rect data-estimated-room="${room.id}" x="${x + 5}" y="${y + 5}" width="${width - 10}"
                     height="${height - 10}" rx="7" fill="none" stroke="${palette.accent}" stroke-opacity=".75" stroke-width="2"/>`
                : base;
        }).join("");
    }

    function receiverIcons(readings, estimated) {
        return rooms.map((room) => {
            const [x, y] = room.beacon;
            const reading = readings.get(room.id);
            const fresh = reading?.fresh === true;
            const color = !fresh ? palette.stale : room.id === estimated?.id ? palette.accent : palette.signal;
            const state = fresh ? "fresh observation" : "no fresh observation";
            const sampled = Number.isFinite(reading?.rssi_dbm);
            const label = sampled
                ? fresh ? String(reading.rssi_dbm).replace(/^-/, "−") + " dBm" : "Stale"
                : "No reading";
            const left = room.leftBadge ? -94 : -13;
            const textX = room.leftBadge ? -83 : 15;
            return `<g data-receiver="${room.id}" data-fresh="${fresh}" transform="translate(${x} ${y})">
                <title>${room.label} Bluetooth receiver, ${state}. ${label}.</title>
                <rect x="${left}" y="-14" width="108" height="28" rx="8" fill="${palette.canvas}" stroke="${color}" stroke-width="1.6"/>
                <path d="M0-8V8L5 3l-10-8m5-3 5 5-10 8" fill="none" stroke="${color}"
                    stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round"/>
                <text x="${textX}" y="5" fill="${fresh ? palette.text : '#a9bec3'}" font-size="15" font-weight="680">${label}</text>
            </g>`;
        }).join("");
    }

    function signalLinks(readings, estimated, position) {
        if (!position) return "";
        const [phoneX, phoneY] = position;
        return rooms.filter((room) => readings.get(room.id)?.fresh === true).map((room) => {
            const [x, y] = room.beacon;
            const color = room.id === estimated.id ? palette.accent : palette.signal;
            return `<line data-signal-room="${room.id}" x1="${x}" y1="${y}" x2="${phoneX}" y2="${phoneY}" stroke="${color}"
                stroke-width="2" stroke-dasharray="4 7" stroke-linecap="round" stroke-opacity=".77"/>`;
        }).join("");
    }

    function phoneMarker(position) {
        if (!position) return "";
        const [x, y] = position;
        return `<g data-phone-marker="illustrative" transform="translate(${x} ${y})">
            <title>Illustrative iPhone marker</title>
            <rect x="-49" y="-17" width="98" height="34" rx="10" fill="${palette.canvas}" stroke="${palette.accent}" stroke-width="1.8"/>
            <rect x="-35" y="-10" width="12" height="20" rx="3" fill="none" stroke="${palette.accent}" stroke-width="1.5"/>
            <path d="M-31-7h4" stroke="${palette.accent}" stroke-linecap="round"/>
            <text x="-15" y="6" fill="${palette.text}" font-size="17" font-weight="680">iPhone</text>
        </g>`;
    }

    function estimatedRoom(step) {
        return step?.status === "estimated"
            ? rooms.find((room) => room.id === step.estimate_room_id)
            : undefined;
    }

    function phonePositionForStep(step) {
        const estimated = estimatedRoom(step);
        if (!estimated) return undefined;
        if (step.id === "hold" && estimated.id === "office") return [220, 166];
        return [...estimated.phone];
    }

    function distance([startX, startY], [endX, endY]) {
        return Math.hypot(endX - startX, endY - startY);
    }

    function pointBetween([startX, startY], [endX, endY], fraction) {
        return [
            startX + (endX - startX) * fraction,
            startY + (endY - startY) * fraction,
        ];
    }

    function roomExit(room) {
        const x = doorwayX[room.id];
        return x === undefined ? [] : [[x, doorwayApproach], [x, hallLane]];
    }

    function roundedPath(waypoints) {
        const points = [waypoints[0]];
        for (let index = 1; index < waypoints.length - 1; index++) {
            const previous = waypoints[index - 1];
            const corner = waypoints[index];
            const next = waypoints[index + 1];
            const incoming = distance(corner, previous);
            const outgoing = distance(corner, next);
            const trim = Math.min(17, incoming * .35, outgoing * .35);
            if (trim === 0) continue;

            const entry = pointBetween(corner, previous, trim / incoming);
            const exit = pointBetween(corner, next, trim / outgoing);
            points.push(entry);
            // Quadratic Bézier samples preserve the tangent at each joined segment.
            for (let sample = 1; sample <= 12; sample++) {
                const fraction = sample / 12;
                points.push(pointBetween(
                    pointBetween(entry, corner, fraction),
                    pointBetween(corner, exit, fraction),
                    fraction,
                ));
            }
        }
        points.push(waypoints.at(-1));
        return points;
    }

    function pointAtDistance(points, fraction) {
        const lengths = points.slice(1).map((point, index) => distance(points[index], point));
        let remaining = fraction * lengths.reduce((total, length) => total + length, 0);
        for (let index = 0; index < lengths.length; index++) {
            const length = lengths[index];
            if (length > 0 && remaining <= length) {
                return pointBetween(points[index], points[index + 1], remaining / length);
            }
            remaining -= length;
        }
        return points.at(-1);
    }

    /** Progress is normalized distance along the route. Apply easing before calling when desired. */
    function interpolatePhonePath(fromStep, toStep, progress) {
        const start = phonePositionForStep(fromStep);
        const finish = phonePositionForStep(toStep);
        if (!start || !finish) return undefined;

        if (progress <= 0 || !Number.isFinite(progress)) return start;
        if (progress >= 1) return finish;

        const fromRoom = estimatedRoom(fromStep);
        const toRoom = estimatedRoom(toStep);
        if (fromRoom.id === toRoom.id) return pointBetween(start, finish, progress);

        const waypoints = [start, ...roomExit(fromRoom), ...roomExit(toRoom).reverse(), finish];
        return pointAtDistance(roundedPath(waypoints), progress);
    }

    function lightMarker(room) {
        if (!room) return "";
        const [x, y] = {
            "office": [261, 178],
            "living-room": [618, 190],
            "hall": [660, 268],
        }[room.id];
        return `<g data-room-light="${room.id}" transform="translate(${x} ${y})">
            <title>${room.label} light on in the simulated automation</title>
            <circle r="23" fill="#ffd587" opacity=".16"/>
            <circle r="16" fill="#372d21" stroke="#ffd587" stroke-width="1.5"/>
            <path d="M-5-3a5 5 0 1 1 10 0c0 3-2 4-2 6h-6c0-2-2-3-2-6zm2 9h6m-4 3h2"
                fill="none" stroke="#ffd587" stroke-width="1.7" stroke-linecap="round"/>
        </g>`;
    }

    function floorPlanSvg(step, positionOverride, litRoom) {
        const estimated = estimatedRoom(step);
        const lit = rooms.find((room) => room.id === litRoom);
        const readings = new Map((step.readings ?? []).map((reading) => [reading.room_id, reading]));
        const position = estimated ? (positionOverride ?? phonePositionForStep(step)) : undefined;
        const roomState = estimated ? `Estimated room: ${estimated.label}.` : "Current room estimate is unknown.";
        const labels = rooms.map((room) => {
            const [x, y] = room.title;
            const color = room.id === estimated?.id ? palette.accent : palette.text;
            return `<text x="${x}" y="${y}" fill="${color}" font-size="23" font-weight="690">${room.label}</text>`;
        }).join("");

        return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 340" width="720" height="340"
            role="img" aria-label="Illustrative apartment floor plan. ${roomState}">
            <title>Illustrative apartment floor plan</title>
            <desc>${roomState}${lit ? " Example light is on in " + lit.label + "." : ""} Receivers are shown in the office, living room and hall. The iPhone marker is schematic.</desc>
            <rect x="0" y="0" width="720" height="340" rx="18" fill="${palette.canvas}"/>
            <g font-family="system-ui, Segoe UI, sans-serif">
                ${roomAreas(estimated)}
                ${furniture}
                <path d="${building}" fill="none" stroke="${palette.wallShadow}" stroke-width="12" stroke-linecap="square" stroke-linejoin="round"/>
                <path d="${building}" fill="none" stroke="${palette.walls}" stroke-width="3" stroke-linecap="square" stroke-linejoin="round"/>
                <path d="${doors}" fill="none" stroke="${palette.walls}" stroke-opacity=".72" stroke-width="1.4"/>
                <path d="M88 35h95m346 0h98M677 149v39" fill="none" stroke="${palette.signal}" stroke-width="3" aria-hidden="true"/>
                ${signalLinks(readings, estimated, position)}
                ${labels}
                ${receiverIcons(readings, estimated)}
                ${lightMarker(lit)}
                ${phoneMarker(position)}
            </g>
        </svg>`;
    }

    if (typeof module !== "undefined" && module.exports) {
        module.exports = { floorPlanSvg, phonePositionForStep, interpolatePhonePath };
    } else {
        globalThis.PresenceShowcaseFloorPlan = { floorPlanSvg, phonePositionForStep, interpolatePhonePath };
    }
})();
