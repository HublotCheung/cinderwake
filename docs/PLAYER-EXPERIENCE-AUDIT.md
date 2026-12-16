<!-- © 2026 Hublot_Cheung · Non-commercial study and collaborative development only. -->
# GDD / player experience audit

Source: supplied `CINDERWAKE_GDD.txt`, GDD v5.0 target edition.
Baseline: source `8787d3f`, published Web 5.0. Audit date: 2026-12-14.
The earlier technical task book did not include this companion GDD.

This audit distinguishes code, rendered behavior and ordinary player access.
Pure tests and staged encounters cannot establish that a player naturally finds
a system. New checks must start from the title and use native controls.

## Confirmed baseline findings

| GDD system | What actually ships in 5.0 | Player experience gap |
| --- | --- | --- |
| Run and meta loop | Seeded run save/death/settlement and permanent unlock pool work | First title action starts the fixed campaign; its deaths do not enter the ember loop |
| Scroll growth | Both campaign and expedition contain scrolls; native expedition walk collected one | Allocation and mutations sit inside a long pause panel; effects and unlock requirements are not explained |
| Weapon differences | Real timings, ranges, damage, elements, critical rules and skills | Most attacks share ring effects; held weapon does not change silhouette; cards show names without a useful comparison |
| Rune branches | Vine/Ram alcoves work in generated main rooms | Seeded provider returns no passages and ignores requested area; the eight tall sanctuary/archive maps are disconnected from the Run |
| Room graph | Deterministic E/W room spine, guarantees and optional internal alcoves | Not a free-form branching room graph; room roles are barely distinguishable from a continuous floor |
| Healing progression | Flask unlock increases healing at checkpoints | There is no carried flask, charge count or active heal input; calling it a usable flask is inaccurate |
| Forge / rebirth | Title forge and death settlement can purchase permanent unlocks | Forge has no field presence or character; rebirth is mainly a menu |
| Expanded enemy pool | Eight configured and rendered archetypes, real warnings/affixes | Small random combat sample may not introduce the new counters; no encounter-specific player instruction |
| Story / visual world | Four campaign promises, backgrounds, old collectibles and music | Seeded rooms repeat a few props without visible settlement restoration or chapter-specific story interactions |
| Quality / pools / telemetry | Runtime settings, actual leases and opt-in local logging work | These are support systems, not new player actions. Performance claims remain host-only |

Native baseline captures: `docs/screenshots/gdd-before-{campaign,expedition,build}-{en,zh-CN}.png`.
The title's first action is `newGame`; native fixed startup reports eight
scrolls, zero rune gates and no active Run. Seed `GDD-visible-loop` generates
a 280×20 main map with eleven scrolls and zero passages. No save grants,
teleports or invulnerability were used for these baseline entry captures.

## Implementation and acceptance work

- [x] Promote expedition access and explain the campaign/Run distinction.
- [x] Make growth allocation, weapon comparison and mutation rules directly accessible.
- [x] Design original weapon, scroll, mutation, cache, curse and settlement art.
- [x] Give each chapter field landmarks, relay restoration and short environmental dialogue.
- [x] Connect seeded sanctuary/archive loops with independent scene persistence.
- [x] Give room roles visible identity and controlled combat/platform/rest rhythm.
- [x] Implement a carried flask, charges, healing input and defensive save migration.
- [x] Verify ordinary native entry, pickups, allocation, attacks, restoration, travel and death/rebirth.
- [x] Capture reviewed English/Chinese gameplay and build screenshots.
- [x] Update English-first README, source, existing Pages and public smoke evidence.

## Acceptance limits

Physical phones/controllers, native compilation/signing and remote workflow
authorization remain external work. Optional cloud sync needs an actual
storage/auth service and is not claimed. The GDD's suggested keys conflict
with one another; shipped mappings must be documented consistently.
General graph algorithms, balance exports, logging and pools support gameplay;
they are not advertised as additional mechanics merely because their code exists.

## 5.1 implementation and evidence

| Gap | Player-visible result | Reproduction / evidence |
| --- | --- | --- |
| Campaign bypassed Run | Expedition is first; campaign remains an explicit separate action | Native title first-button assertion, EN/简体/繁體 |
| Growth hidden | B/R3/HUD opens build; cards show damage, timings, range, critical conditions and mutation requirements | Collect two entry scrolls, allocate Ember; blade 1.00 → 1.44, Tempo selectable |
| Generic weapon effects | Held weapon and portraits share unique silhouettes; melee/skills/ranged effects differ | Reviewed build screenshots; existing controlled combat tests validate damage/timing |
| No carried flask | R/L3/HUD spends a saved charge for 2 HP; new lantern refills; upgrades increase capacity | Conditional damaged-player fixture; zero charge preserved by model migration checks |
| Disconnected branches | Surface doors enter original sanctuary/archive loops with added scroll rewards | Native sanctuary entry, reload in sanctuary, return; all four chapter maps checked in model suite |
| Cross-area persistence | Each area has its own consumed/enemy/vault/position snapshot; explicit arrivals override prior position | Return retains relay and Ember/Tempo; duplicate relay interaction adds no shards |
| Menu-only furnace | Keeper and furnace are visible in shop rooms; Interact opens purchases and resumes play | Declared shop-position fixture and EN/CN forge screenshots |
| Weak chapter presence | Four settlement facades and functional relays change windows/light/pipes/signals; short chapter response | Native chapter-1 relay; staged chapter 2–4 selection with native restore input |
| Unreadable room graph | Role signs, optional rune descriptions and separated repeated patrol beats | Four-theme graph/model tests; existing rune/traversal browser checks |
| New controls on touch/controller | 44px HUD buttons, in-field drag layout, 30–100% opacity and virtual L3/R3 action paths | `test:touch-layout-browser` drags the stick, changes opacity, resumes play and reloads; EN/CN screenshots; hardware remains untested |

Screenshots named `v51-title`, `v51-entry`, `v51-relay`, `v51-build`, `v51-attack`, `v51-sanctuary`
are native access evidence without grants, teleports or invulnerability.
`v51-flask`, `v51-forge`, `v51-rebirth`, `v51-chapter-*` use conditional
fixtures. [Evidence JSON](player-experience-evidence.json) records native
coordinates, build values, consumed IDs and scene keys. Thirty-two new English/
Simplified Chinese screenshots include four portrait touch-emulation views.
Six baseline before captures remain available for direct comparison.

The staircase harness previously required landing on one exact tier. Native
jumps can reach a higher tier; its check now requires real ground contact,
near-zero vertical speed and the intended height or higher. All three lamp
detours and final held relic restoration remain mandatory. The new held-art
adapter also falls back safely for the existing invalid-ID cache fixture;
native pounding still must destroy the cache and award equipment.

Restoration is a bounded story interaction and changing settlement art, not a
simulation of residents. The sanctuary/archive geometry remains authored. The
GDD's larger narrative, unrestricted procedural topology, physical platform
certification and optional cloud service are not reported as complete.

## Release verification

- [x] Production TypeScript/Vite build.
- [x] 23 unit/static suites, including the new experience model checks.
- [x] Lint: zero errors; eight existing unused-symbol warnings.
- [x] Pure-layer Prettier checks and Git whitespace checks.
- [x] Generated map cache/arena regression and 390×844 mobile HUD checks.
- [x] Final complete 19-suite browser pass and reviewed desktop recaptures.
- [x] Source push, existing Pages publication and exact-asset public smoke.

Original 5.1 gameplay source revision: `2df2f50a5f62b828e0c7fe05e453beca4341fc93`.
Original 5.1 Pages publication: `994bb755afdbed238e6d2bfdd971aca08ac2d9d8`;
GitHub reports that publication built successfully. The initial public check
still saw the 5.0 first action during propagation and was not counted as a pass.
After propagation, the public index returned the exact JavaScript and CSS.
The final public smoke passed in English, Simplified and Traditional Chinese
with zero runtime/console errors. It verified exact assets, native jump/drop,
story, atlas/codex, seeded relay restoration, build access, flask count, branch
entrances and settings. Its conditional chapter/submap/cell setup is explicit
in `scripts/public-smoke.cjs`; native title-to-branch evidence remains separate.
The touch follow-up (`test:touch-layout-browser`) drags the joystick in the
in-field editor, sets opacity to 40%, resumes play and confirms both values
survive a reload. See [public release proof](public-release-evidence-5.1.json).
The final documentation commit adds this evidence without changing runtime assets.

## Previous steel-frontier layout follow-up

The layout editor now uses a draft with explicit Save/Cancel, selectable
44–150px diameters and mirrored right/left hand presets. Opacity previews during
editing; dragging starts at the rendered position. Settings supports dragging
and selecting preview buttons, with coordinates folded under advanced settings.
Opening the editor from Settings returns there without resuming play.

Focused verification passed the production build, ESLint (zero errors; eight
existing warnings), pure-layer formatting, touch-layout/input unit tests and
UI-event browser checks. The touch browser test covers four mobile viewports,
real skill input, draft isolation, Save/reload, Cancel/Esc, presets and settings
drag/resize. English and Simplified Chinese portrait/landscape editor and
Settings captures were visually reviewed. See
[touch layout evidence](touch-layout-evidence.json) for the tested URL and exact
runtime asset. The earlier full-suite counts above describe the original 5.1
release; this focused follow-up did not rerun unrelated gameplay suites.

Follow-up gameplay source: `df40f31629141a65f6f53f03eac499de175ea466`.
Pages publication: `e5ca33ac9add53a7de2f55678ea587ec12936b32`;
GitHub's deployment completed successfully. After propagation, both the exact
three-language gameplay smoke and the touch editor browser test passed against
the public URL, with zero runtime errors. Tested assets:
`index-DxyMFbaw.js` and `index-CUfLc1SG.css`. The public touch test repeated
Save/reload, Cancel/Esc, presets, preview drag/resize and paused Settings return.
The evidence-only follow-up commit does not alter these runtime assets.

## Direct drag / resize follow-up

The user's correction replaces size/position sliders with manipulation of the
controls themselves. Settings lets players drag any joystick/button to position
it, tap to select it, and drag its gold corner handle to resize. A live name and
diameter readout provides feedback. The full in-field editor uses the same
handles and retains Save/Cancel. Coordinate forms and size sliders are removed;
opacity remains independently adjustable.

Handles have 44px touch targets, clamp requested diameter to 44–150px and support
arrow keys. The Settings control area fits portrait width and resolves overlaps.
Pointer capture keeps gestures active beyond the selected button; canceled
touches restore the pending preview without changing saved settings. Settings
commits on release; resizing preserves the requested position.

Build, lint (zero errors; eight existing warnings), formatting, layout unit and
input regression checks passed. Browser verification includes four gameplay
viewports, handle resizing, lower/upper size limits, no position/size sliders,
Save/reload and Cancel/Esc. At 390×844, native Chrome touch events verify moving
the joystick, resizing a button and interrupting a resize with touchCancel.
English/Chinese portrait and landscape editor/Settings screenshots were reviewed.
This is browser touch emulation; physical phones remain untested.

Direct manipulation source: `92df12c5c19234d1774d6514d8c065aa536e5cc8`.
Pages publication: `ecc4ac37125dc5fa6e5e07f76fb2c74c77ff4a77` (successful
GitHub workflow `49702478705`). Public touch verification repeated joystick
movement, gold-handle resizing, native portrait touch/touchCancel, diameter
limits, slider removal and reload persistence. The three-language gameplay smoke
also passed. Both tests loaded the exact `index-AMW2r6GX.js` build with
`index-Clm61oT1.css` and reported zero runtime errors. The evidence-only commit
does not change the published runtime.
