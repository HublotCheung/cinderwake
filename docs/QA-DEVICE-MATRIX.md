<!-- © 2026 Hublot_Cheung · Non-commercial study and collaborative development only. -->
# Device verification matrix

Release candidate: CINDERWAKE 5.1. Evidence updated on 2026-12-14.

Automated browser coverage is not physical-device certification. No physical
iPhone, Android phone or Bluetooth controller was available in this workspace.
Do not mark a physical row passed based on viewport emulation.

| Environment | Input / lifecycle | Status | Evidence or requirement |
| --- | --- | --- | --- |
| macOS, local headless Chrome | Keyboard, jump/down-jump, combat, four campaign Bosses | PASS | `npm run test:browser`, `test:drop`, `test:combat-browser`, `test:defense-browser` |
| macOS, local headless Chrome | Seed/cell selection, run migration and refresh resume | PASS | `test:difficulty-browser`, `test:progression-browser` |
| macOS, local headless Chrome | Cursed chest acceptance, pending resume, reward, death, timeout | PASS | `test:curse-browser` |
| Chromium synthetic Gamepad API | Xbox, PlayStation, Nintendo button layouts, disconnect pause | PASS, simulated | `test:browser`; not a Bluetooth transport test |
| Chromium touch emulation | Multiple pointers, aim assistance, saved/reset control layout, orientation, 44px targets and 8px gaps | PASS, simulated | `test:touch-layout-browser`, `test:targeting-browser`, `test:combat-browser`; four viewport sizes; physical notch behavior remains unverified |
| macOS, local headless Chrome | Quality/particle settings, pool reuse/expiry/cleanup and 30 FPS pacing | PASS, host-only | `test:performance-browser`: 29.89 FPS, 0.9963 simulation seconds/wall second; 1,000 leases and six stable FX cycles |
| macOS, local headless Chrome | Default-off local telemetry, real death/stall, export and erase | PASS | `test:telemetry-browser`; no outgoing telemetry requests |
| High-end iPhone, Safari | Full physical checklist below | NOT RUN | Record model, iOS/Safari version, thermal state and video |
| Mid-range / older supported iPhone, Safari | Full physical checklist below | NOT RUN | Record model, iOS/Safari version and memory-pressure behavior |
| High-end Android, Chrome | Full physical checklist below | NOT RUN | Record model, Android/Chrome version and refresh rate |
| Mid-range Android, Chrome | Full physical checklist below | NOT RUN | Record model, Android/Chrome version and sustained frame timings |
| Physical Bluetooth controller on iOS | Pairing, mapping, disconnect/reconnect, simultaneous touch | NOT RUN | Record controller model/firmware and OS |
| Physical Bluetooth controller on Android | Pairing, mapping, disconnect/reconnect, simultaneous touch | NOT RUN | Record controller model/firmware and OS |
| Installed web app / future native shell | Upgrade, data eviction and uninstall/reinstall | NOT CERTIFIED | Browser-origin storage may be removed by uninstall or OS eviction |

## Physical checklist

Repeat on every physical device; attach a recording and measured frame timings.

- [ ] Cold start and repeat start without missing textures, sound or text.
- [ ] English, Simplified Chinese and Traditional Chinese menus fit.
- [ ] Jump, release-to-cut-jump, moving-platform jump and Down + Jump descent.
- [ ] Simultaneous move, attack, roll, guard and both skills; no stuck pointers.
- [ ] Auto-hit on/off and enemy selection at both sides of the player.
- [ ] Touch controls are at least 44 CSS pixels, with at least 8 pixels between
  visible controls; test default and extreme custom layouts.
- [ ] Portrait/landscape rotation, notches, browser bars and safe-area insets.
- [ ] All four Bosses at cells 0, 2 and 4; read warnings and use roll/parry.
- [ ] Cursed challenge refresh resume, successful reward and lethal hit.
- [ ] Five minutes on each quality preset; record median and p95 frame time,
  live object counts and memory before/after repeated battles.
- [ ] Incoming call, app switch, screen lock and background recovery:
  no lost input release, resumed surprise damage or doubled audio buses.
- [ ] Save, close browser, reopen, upgrade app and resume the same run.
- [ ] Test the actual uninstall/reinstall storage behavior. Never promise
  retained saves if the OS deletes the origin's data.
- [ ] Bluetooth pair, disconnect during play, reconnect, menus and sliders.

## Known limits

5.1 adds carried flask (R / L3 / HUD), build access (B / R3 / HUD), field forge
and relay interactions. The touch HUD can be arranged in place with the ✥ HUD
button and faded to 30–100% opacity; include both in physical-device checks.
Native browser entry and conditional fixtures are recorded in
[player audit](PLAYER-EXPERIENCE-AUDIT.md); they do not close hardware rows.

Local saves use the browser origin's storage. Clearing site data, switching
origins, private browsing or uninstall behavior can remove them. The retained
v1 migration backup protects migration; it is not a cloud backup.

Headless Chromium timings depend on the host load and are not phone performance
ratings. Safari/WebKit behavior, interrupted audio sessions and hardware
Bluetooth reconnects require the physical rows above.
