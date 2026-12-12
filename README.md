# Presence Bridge

[![Validate](https://github.com/ravhello/presence-bridge/actions/workflows/validate.yml/badge.svg)](https://github.com/ravhello/presence-bridge/actions/workflows/validate.yml)

Local iPhone presence and room estimates for Home Assistant. Presence Bridge
resolves rotating Bluetooth addresses on your own hardware and turns fresh
receiver observations into Home Assistant entities.

**[Play the interactive apartment demo](https://ravhello.github.io/presence-bridge/showcase/)** · [Install with HACS](https://my.home-assistant.io/redirect/hacs_repository/?owner=ravhello&repository=presence-bridge&category=integration) · [Get Presence Pair for iPhone](https://apps.apple.com/app/id6808059201) · [Insightfully case study](https://insightfully.it/en/projects/#presence-pair)

![Apartment floor plan showing three Bluetooth receivers and the estimated iPhone room changing from the office to the living room](docs/assets/presence-bridge-demo.gif)

The browser demo follows a simulated QR association through Bluetooth readings,
a room estimate and an example Home Assistant light rule. Step through the
replay to inspect RSSI, sample times and why the room changes or becomes
unknown. Its four Bluetooth snapshots come from the project coordinator
running on synthetic data. The example light action runs inside the demo.

The [offline iPhone QR preview](https://ravhello.github.io/presence-bridge/demo/)
opens a simulated pairing flow in the installed Presence Pair app.

## From Bluetooth to Home Assistant

1. **Enroll once.** The Presence Pair iPhone app uses a short-lived QR
   invitation and a nearby pairing-capable Bluetooth receiver. The owner can
   complete enrollment without manually extracting an identity key.
2. **Observe locally.** Configured receivers collect BLE observations. A
   receiver can run inside eligible Linux HA installations or on a separate
   Windows or Linux host using your own MQTT broker.
3. **Use the entities.** HA exposes presence, recent signal and estimated room
   information. Fixed receivers can be assigned to HA areas. Combine these
   observations with existing Wi-Fi, GPS or motion sensors for automations.

Detection uses local Bluetooth observations. Walls, orientation and signal age
affect the estimate. RSSI is measured in dBm. See the [architecture](docs/architecture.md)
and [compatibility guide](docs/compatibility.md) for the observation path and
the tested hardware.

## Choose an installation

Presence Bridge is available through the [default HACS catalog](https://github.com/hacs/default/pull/10597).
The [full release](https://github.com/ravhello/presence-bridge/releases/latest)
includes the HA integration and Windows and Linux receiver archives with checksums.
The separate Presence Pair app is available on the App Store for iOS 17 and later
and is free to download.

| Home Assistant installation | Enrollment receiver | MQTT |
| --- | --- | --- |
| HA Container or native HA on Linux with BLE advertising, D-Bus and readable BlueZ bond storage | Inside the integration, experimental | Not required |
| HA OS, Green, VM or restricted NAS | Separate Windows or Linux receiver on your LAN | Required |
| Dedicated Windows PC | Windows receiver | Required |
| Dedicated Linux computer | Headless Linux receiver, experimental | Required |
| ESPHome, Shelly or another HA Bluetooth proxy | Additional passive coverage after enrollment | Depends on the proxy |

A pairing-capable adapter needs BLE central connections and peripheral advertising.
Check the [installation chooser](docs/setup.md), [Windows guide](docs/windows-observer.md)
or [Linux guide](docs/linux.md) before choosing a receiver.

### Install and enroll

1. Search for **Presence Bridge** in HACS, install the latest full release
   and restart Home Assistant. If the catalog entry is missing, reload HACS.
2. Add **Presence Bridge** under **Settings > Devices & services** and choose
   a receiver path. For a separate receiver, configure Home Assistant MQTT first.
3. Open the **Presence Bridge** sidebar panel as an administrator. Select a
   person and a nearby enrollment receiver, then create an invitation.
4. Open it in Presence Pair or scan the QR code. Keep the iPhone app open near
   the receiver and accept the Bluetooth request if shown.

An invitation allows ten minutes to start. An active attempt has a five-minute
budget. The panel confirms completion after the protected Bluetooth exchange,
identity verification and saved association. The [in-app QR preview](https://ravhello.github.io/presence-bridge/demo/)
lets you try that flow on an iPhone before configuring a receiver.

You can add the generated Bluetooth tracker in **Settings > People** alongside
existing trackers. Presence Bridge reports the link status. YAML-managed person
entities can be updated through their own configuration.

Manual install uses the flat `presence_bridge-<version>.zip` archive from
[Releases](https://github.com/ravhello/presence-bridge/releases/latest). Extract
it directly into `<config>/custom_components/presence_bridge/`. Back up HA
before upgrading. Upgrade older installs to the latest full release and restart
HA to apply the administrative permission checks.

## Documentation and proof

- [Setup tutorial](docs/tutorial.md), [Italian tutorial](docs/tutorial-it.md), and [troubleshooting](docs/troubleshooting.md)
- [Architecture](docs/architecture.md), [protocol](docs/protocol.md), [privacy](docs/privacy.md), and [security](SECURITY.md)
- [Release notes](CHANGELOG.md), [physical acceptance checklist](docs/acceptance.md), and [local test instructions](CONTRIBUTING.md)
- [Report a bug or hardware result](https://github.com/ravhello/presence-bridge/issues/new/choose) or [ask the community](https://github.com/ravhello/presence-bridge/discussions)

After installing the development dependencies, run
`python tools/build_room_showcase.py --check` to verify the committed replay
against the coordinator.

The integration, receivers, tests and documentation are MIT licensed. The
separate Presence Pair iPhone app is proprietary. Presence Bridge is an
independent project.
