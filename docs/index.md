---
title: Install Presence Bridge for Home Assistant
description: Install Presence Bridge with HACS, choose a compatible receiver, and enroll an iPhone with Presence Pair.
permalink: /
portfolio_home: true
image:
  path: /assets/presence-pair-featured.png
  width: 1200
  height: 630
  alt: Presence Pair's iPhone onboarding screen beside a simulated Bluetooth apartment replay.
twitter:
  card: summary_large_image
---

<section class="project-hero" aria-labelledby="presence-title">
  <div class="project-wrap project-hero-grid project-hero-docs">
    <h1 id="presence-title">Install Presence Bridge</h1>
    <p class="project-lead">Set up local iPhone presence in Home Assistant. Choose a compatible receiver and enroll your phone with Presence Pair.</p>
    <div class="project-actions">
      <a class="project-button" href="https://my.home-assistant.io/redirect/hacs_repository/?owner=ravhello&amp;repository=presence-bridge&amp;category=integration">Install with HACS</a>
      <a class="project-button project-button-secondary" href="showcase/">Open the technical replay</a>
    </div>
  </div>
</section>

<section class="project-wrap project-section" aria-labelledby="release-024">
  <h2 id="release-024">Setup and downloads</h2>
  <p>The Home Assistant integration and receivers are free and MIT-licensed. Presence Pair is a separate proprietary app. Release 0.2.4 is in the default HACS catalog. Manual ZIP installation is also available.</p>
  <p class="project-detail">The integration reports the current Person assignment with existing HA links preserved. To contribute to a Person’s state, assign the tracker in Settings › People. Room estimates use Bluetooth signal strength and can be combined with motion or other presence signals.</p>
  <nav class="project-links" aria-label="Installation guides">
    <a href="tutorial/">English setup</a>
    <a href="tutorial-it/">Italian setup</a>
    <a href="setup/">Choose your installation</a>
    <a href="compatibility/">Tested compatibility</a>
    <a href="release-0.2.4/">Release 0.2.4 notes</a>
    <a href="https://github.com/ravhello/presence-bridge/releases/tag/v0.2.4">Release downloads ↗</a>
  </nav>
</section>

<section class="project-wrap project-section" aria-labelledby="what-it-helps-with">
  <h2 id="what-it-helps-with">Enroll an iPhone</h2>
  <p>Presence Pair handles one-time encrypted association on iOS 17 or later. Use a compatible nearby receiver and a temporary invitation from your own Home Assistant.</p>
  <nav class="project-links" aria-label="Presence Pair">
    <a href="https://apps.apple.com/app/id6808059201">Get Presence Pair from the App Store ↗</a>
    <a href="demo/">Offline QR for the iPhone app</a>
    <a href="privacy/">Privacy and security</a>
    <a href="https://github.com/ravhello/presence-bridge/discussions">Community support ↗</a>
  </nav>
</section>

<section class="project-wrap project-section" aria-labelledby="components">
  <h2 id="components">Receiver and integration details</h2>
  <p>Local Linux enrollment can run inside Home Assistant without MQTT when BlueZ, D-Bus, BLE advertising and read-only bond storage are available. A separate Windows or Linux receiver can send observations over MQTT. The integration uses configured Home Assistant Bluetooth scanners.</p>
  <nav id="start-here" class="project-links" aria-label="More about Presence Bridge">
    <a href="windows-observer/">Windows observer</a>
    <a href="linux/">Experimental Linux receiver</a>
    <a href="faq/">Frequently asked questions</a>
    <a href="troubleshooting/">Troubleshooting</a>
    <a href="protocol/">Protocol and threat model</a>
    <a href="acceptance/">Physical acceptance checklist</a>
    <a href="public-app-test/">Public-app test</a>
    <a href="share/">Share Presence Bridge</a>
  </nav>
</section>
