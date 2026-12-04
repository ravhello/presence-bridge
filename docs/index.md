---
title: Presence Bridge - iPhone Bluetooth presence for Home Assistant
description: Local iPhone presence, room estimates and live Bluetooth signal in Home Assistant. Free MIT integration in HACS, with Windows and experimental Linux receivers.
permalink: /
---

# Presence Bridge

Local iPhone presence and estimated rooms for Home Assistant. Bluetooth
observations stay on the receivers and Home Assistant you control.

**[Explore the apartment demo]({{ site.baseurl }}/showcase/)**
| [Install with HACS](https://my.home-assistant.io/redirect/hacs_repository/?owner=ravhello&repository=presence-bridge&category=integration)
| [Get the iPhone app](https://apps.apple.com/app/id6808059201)
| [English setup](tutorial.md) | [Italian setup](tutorial-it.md)

![Apartment floor plan showing three Bluetooth receivers and the iPhone room estimate moving from the office to the living room]({{ site.baseurl }}/assets/presence-bridge-demo.gif)

*Follow a phone through a sample apartment. Presence Bridge uses simulated
Bluetooth readings from three receivers to highlight its estimated room.*

## What it helps with

Enroll an iPhone without manually extracting its Bluetooth identity key, then
use local observations as one signal for presence and estimated rooms. Combine
these entities with motion sensors, GPS/Wi-Fi and your existing HA logic for
comfort automations. You decide what the observations control.

The **integration and receivers are free and MIT-licensed**. The separate iOS
app is proprietary and free to download. Initial enrollment needs a compatible
pairing receiver. Passive Bluetooth proxies can add coverage after enrollment.
RSSI in dBm provides an estimate of room presence. Linux support is experimental.

[Check requirements first](setup.md) | [Frequently asked questions](faq.md)

## Release 0.2.4

The free integration and Windows/Linux receivers are available in the
[0.2.4 full release](https://github.com/ravhello/presence-bridge/releases/tag/v0.2.4).
Search for Presence Bridge in the default HACS catalog; neither a custom
repository nor beta opt-in is required. Manual ZIP installation is also available.
Read the [release notes]({{ site.baseurl }}/release-0.2.4/)
for installation, upgrade and compatibility limits.

Install [Presence Pair from the App Store](https://apps.apple.com/app/id6808059201)
for initial enrollment on iOS 17 or later. The normal App Store listing
distributes the app. Check the [compatibility guide](compatibility.md) for the
receiver and hardware configurations covered by physical testing.

## Components

Local Linux enrollment can run inside HA without MQTT when BlueZ, D-Bus,
BLE advertising and read-only bond storage are accessible. Otherwise use a
separate Windows or Linux receiver with MQTT. Linux is experimental. HA may run on
a Raspberry Pi, HA OS, a VM or a Container elsewhere on the same LAN. The
integration uses configured HA Bluetooth scanners but does not install drivers
or configure the host radio. [Choose your installation](setup.md).

**Presence Bridge for Home Assistant** is free and open source. It resolves
private Bluetooth addresses locally and creates presence, room, and tracker
entities.

Assign each generated Bluetooth tracker in HA **Settings > People** if it should
contribute to that Person's aggregate state. Presence Bridge reports the current
assignment without modifying HA's internal person data. Existing links are preserved.

**Windows observer** runs on an always-on computer with Bluetooth LE and sends
fresh, bounded observations to the user's own MQTT broker.

**Presence Pair for iPhone** performs the one-time encrypted association and is
available from the App Store. It includes optional, previewable support reports.

**Linux receiver (experimental)** supports headless BlueZ enrollment, in-process
inside suitably configured HA or remotely over MQTT. [Linux setup](linux.md).

## Start here

- [English tutorial]({{ site.baseurl }}/tutorial/)
- [Italian tutorial]({{ site.baseurl }}/tutorial-it/)
- [Browser room-estimate demo]({{ site.baseurl }}/showcase/)
- [Offline demo QR (app build 220+)]({{ site.baseurl }}/demo/)
- [Windows observer]({{ site.baseurl }}/windows-observer/)
- [Troubleshooting]({{ site.baseurl }}/troubleshooting/)
- [Privacy]({{ site.baseurl }}/privacy/)
- [Protocol and threat model]({{ site.baseurl }}/protocol/)
- [Physical acceptance checklist]({{ site.baseurl }}/acceptance/)
- [Final public-app test]({{ site.baseurl }}/public-app-test/)
- [Ask the community](https://github.com/ravhello/presence-bridge/discussions)
- [Introduce the project to others]({{ site.baseurl }}/share/)

Presence Bridge is an independent project and is not affiliated with Nabu Casa,
Apple, or Microsoft.
