---
title: Presence Bridge - iPhone Bluetooth presence for Home Assistant
description: Local iPhone presence, room estimates and live Bluetooth signal in Home Assistant. Free MIT integration in HACS, with Windows and experimental Linux receivers.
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
  <div class="project-wrap project-hero-grid">
    <div>
      <h1 id="presence-title">Presence Bridge</h1>
      <p class="project-lead">Bring local iPhone presence and estimated rooms into Home Assistant. Bluetooth observations stay on the receivers and Home Assistant you control.</p>
      <div class="project-actions">
        <a class="project-button" href="showcase/">Play the apartment demo</a>
        <a class="project-button project-button-secondary" href="https://my.home-assistant.io/redirect/hacs_repository/?owner=ravhello&amp;repository=presence-bridge&amp;category=integration">Install with HACS</a>
      </div>
    </div>
    <figure class="project-media">
      <video width="800" height="444" controls muted playsinline preload="none" poster="assets/presence-bridge-demo-poster.webp" aria-label="Silent apartment replay" aria-describedby="presence-preview-caption">
        <source src="assets/presence-bridge-demo.mp4" type="video/mp4">
        <a href="assets/presence-bridge-demo.gif">Open the animated replay</a>
      </video>
      <figcaption id="presence-preview-caption">Preview three simulated Bluetooth receivers. The <a href="showcase/">interactive demo</a> follows the whole flow from QR pairing to a Home Assistant light rule.</figcaption>
    </figure>
  </div>
</section>

<section class="project-wrap project-section" aria-labelledby="what-it-helps-with">
  <h2 id="what-it-helps-with">One phone, several receivers</h2>
  <div class="presence-evidence">
    <figure class="presence-phone">
      <a href="https://apps.apple.com/app/id6808059201"><img src="assets/presence-pair-onboarding.webp" width="528" height="1147" loading="lazy" decoding="async" alt="Presence Pair iPhone screen showing Ready to pair and a Scan code button"></a>
      <figcaption>Presence Pair’s onboarding screen. <a href="https://insightfully.it/en/projects/#presence-pair">See the Insightfully case ↗</a></figcaption>
    </figure>
    <div class="project-facts">
      <article><h3>Enroll with Presence Pair</h3><p>The free App Store download handles one-time encrypted association on iOS 17 or later. A compatible pairing receiver is required.</p></article>
      <article><h3>Observe Bluetooth locally</h3><p>A Windows or experimental Linux receiver sends bounded observations. Passive Bluetooth proxies can add coverage after enrollment.</p></article>
      <article><h3>Use the estimated room in Home Assistant</h3><p>Presence Bridge compares signal strength and sample age. An example rule can turn on a light when the estimated room changes.</p></article>
    </div>
  </div>
  <nav class="project-links" aria-label="Presence Pair">
    <a href="https://apps.apple.com/app/id6808059201">Get Presence Pair from the App Store ↗</a>
    <a href="demo/">Offline app demo and QR</a>
    <a href="privacy/">Privacy and security</a>
    <a href="https://github.com/ravhello/presence-bridge/discussions">Community support ↗</a>
  </nav>
</section>

<section class="project-wrap project-section" aria-labelledby="release-024">
  <h2 id="release-024">Install Presence Bridge</h2>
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
