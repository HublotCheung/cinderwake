<!-- © 2026 Hublot_Cheung · Non-commercial study and collaborative development only. -->
# Technical Task Book v5 implementation ledger

Source: user-supplied `CINDERWAKE_技术任务书.txt`, Technical Task Book v5.0.
The referenced `CINDERWAKE_GDD_v5.md` was not supplied. Concrete values below
follow the technical task book; additional design decisions are recorded here.

Baseline: main `1eb913e`, version 4.1.0, GameScene 2,188 lines.
Baseline `test:core` and production build passed on 2026-12-14.
Keep campaign records, achievements, unlocks, trilingual UI, controller/touch
support and S/Down + Space platform descent.

## Status

Unchecked tasks are not completed or advertised as shipped.

- [ ] T0.1 Lint, formatting and CI
- [x] T0.2 Seeded RNG
- [x] T0.3 Generic FSM
- [x] T0.4 Object pool and TimeScaler
- [x] T1.1 Unified input edges
- [x] T1.2 Numeric configuration and snapshots
- [x] T1.3 Enemy brain and view
- [x] T1.4 Boss FSM and view
- [x] T1.5 Damage pipeline
- [x] T1.6 Scene builders and event-driven UI
- [x] T2.1 Prioritized invulnerability
- [x] T2.2 Roll
- [x] T2.3 Parry and charm slot
- [x] T2.4 Weapons and equipment
- [x] T2.5 Attack execution and hit feedback
- [x] T2.6 Three scroll schools
- [x] T2.7 Mutations
- [x] T2.8 Integrated combat regression
- [x] T3.1 Chunk contracts
- [x] T3.2 Authored chunk library
- [x] T3.3 Connected room graphs
- [x] T3.4 Assembler
- [x] T3.5 Guarantees and fallback
- [x] T3.6 Seed UI and runtime provider
- [x] T3.7 Rune gates
- [x] T4.1 Versioned save v2
- [x] T4.2 Embers and permanent unlock pools
- [x] T4.3 Run FSM
- [x] T4.4 Death settlement
- [x] T4.5 Save migration
- [x] T4.6 Furnace and settlement UI
- [x] T5.1 Expanded theme enemy pools
- [x] T5.2 Elite affixes
- [x] T5.3 Windup cues
- [x] T5.4 Difficulty cells 0–4
- [x] T5.5 Cursed chests
- [x] T5.6 Boss difficulty regression
- [x] T6.1 Animation density
- [x] T6.2 Dynamic lighting
- [x] T6.3 Audio
- [x] T6.4 Mobile auto-hit
- [x] T6.5 Touch layout
- [x] T6.6 Quality presets and runtime pools
- [ ] T6.7 Device verification matrix
- [x] T7.1 Balance tables and simulation
- [x] T7.2 Development-only debug panel
- [x] T7.3 Opt-in local telemetry
- [x] T7.4 EA checklist and packaging assessment
- [x] English-first README and English/Chinese screenshots
- [x] Source push, Pages release and public smoke

## Known external limits

- GitHub OAuth currently has `repo`, `read:org`, `gist`, but no `workflow`
  scope. A CI template can be validated locally; publishing a new workflow
  requires a workflow-authorized credential. Never bypass that restriction.
- Browser device emulation and synthetic gamepad input are automated coverage,
  not physical Android/iOS/controller certification.

## Verification evidence

Each implementation commit records its commands and outcome here.

- Published 2026-12-14: source release `d2e722a` pushed to `main`; Pages
  artifact commit `977693356ce207c8c2e165ca98d1b6a87d0bb768` reached `built`
  with no build error. Public smoke at
  `https://hublotcheung.github.io/cinderwake/` passes all three languages
  against `./assets/index-Boar3g81.js`, with zero browser/runtime console
  errors. It checks actual keyboard jump/drop, passage travel, illustrated
  journal/atlas, live language switching and seeded cell-4 Settings.
- Release 5.0: all 22 pure/static suites pass. The 18 browser suites have
  individual release evidence; the campaign suite was repeated after the
  external-destruction pool fix, including all four moving Bosses, physical
  seal recovery, controller emulation and three-language UI. The independent
  12-case Boss/cell 0/2/4 matrix also passes. Local public smoke verifies the
  exact emitted script, version 5.0, movement, platform descent, passages,
  seeded cell 4 and Settings in English, Simplified and Traditional Chinese.
  Screenshot scripts captured English/Chinese title, campaign, atlas, journal,
  seeded expedition, equipment, mutations, quality/local data and mobile views.
  Documentation states which scenes were staged.
- The latest pool probe measured 29.89 FPS and 0.9963 simulated seconds per
  wall second. Six FX cycles stayed at 252 display objects, 51 retained pooled
  objects and zero live leases. These are headless-host observations.
- T7.4: the Web EA checklist and native packaging assessment are delivered.
  An isolated Capacitor 9.2 / Node 24 spike generated both platform projects
  and copied/synchronized the existing Web bundle. CLI shutdown then failed
  with EACCES creating `~/Library/Preferences/capacitor`; automatic permission
  review rejected that write. Native compilation/signing/install were not run.
  This completes the assessment, not native release certification. T6.7 remains
  open for physical devices; T0.1 remains open only for remote CI publication.

- T7.3: default-off local logging uses a strict allow-list and a 200-event
  capacity for death points, 20-second stalled regions, item IDs and elapsed
  times. It stores no seed strings, personal identifiers or timestamps.
  Settings explain this in all three languages, support explicit JSON download
  and erase, and delete the log when disabled. Pure sanitization/bounds tests
  and actual browser death, opt-in stall, export, reload and clear pass.
  Browser request capture contains only same-origin GETs, no telemetry uploads.

- T7.1: authoritative runtime references export all balance data and 160 ideal
  weapon/chapter/cell budgets. Snapshot tests reject drift; monotonic HP/damage,
  bounded inputs and zero-scroll starter viability pass. Results describe
  uninterrupted damage, not human win rates. T7.2: `?debug=1` only in Vite dev
  mounts an event-driven panel for invulnerability, unspent scroll grants,
  seeded/cell starts and rendered layout previews. Native browser controls pass;
  production bundle assertions exclude the module, panel and command handlers.

- T6.6: persistent three-language high/medium/low quality, 30/60 FPS limits,
  full/low/off particle density and scanline settings now control the runtime.
  Fractional render budgets are retained; the gameplay accumulator remains
  60 Hz. On the local headless host, the 30 FPS test measured 29.99 FPS and
  0.9998 simulated seconds per wall second (not a physical-device rating).
  Scene-local pools reuse projectile and enemy sprites plus collection/ring
  images. Phaser emitters reuse particles with bounded capacities.
  Generation-checked expiry prevents old timers from releasing a new lease;
  reflected shots retain ownership and rejoin the physics world.
  A 1,000-lease probe, moving reused body, six collection cycles (251 display
  objects, 50 retained pooled objects, zero live leases), shutdown cleanup and
  native settings persistence pass. Defense, enemy and combat browser suites,
  pure/core/config/architecture, lint (0 errors, 8 existing warnings) and build
  pass. Physical device rows remain NOT RUN.

- T6.5: shared pure touch defaults and pixel-space packing guarantee 44px targets
  and 8px gaps on supported mobile viewports. Narrow-screen packing preserves
  requested slider settings; old sub-44px settings migrate to 44px.
  Portrait More exposes skills, run and interaction. Pointer capture, independent
  release and resize reset remain intact. HUD actions also use 44px targets.
  Pure tests include five surfaces and every control at 150px in the same spot.
  Browser tests cover 844×390, 390×844, 768×1024 and 667×375, fresh skill
  activation from the drawer, custom settings persistence and reset.
  Native multi-touch aiming and full combat UI/skill regression pass.

- T6.4: optional aim assistance faces the nearest living, visible enemy when a
  player initiates an attack (and when its windup completes). It never attacks
  without input, never moves the player, respects solid terrain and caps ranged
  acquisition at 220px with a 20px vertical tolerance. It also supports keyboard
  and controller. Defaults off, migrates defensively and persists through the
  three-language Settings UI. Pure filtering/migration tests and native
  simultaneous joystick/attack tests at 844×390 pass: a target behind the
  player is missed with assistance off and hit with it on after a real reload.

- T6.1–T6.3: eight run frames, six attack poses keyed to windup/active/recovery,
  and three hurt frames now drive the player. Each new enemy has six distinct
  procedurally baked frames (verified from canvas pixels). Bounded, camera-culled
  additive lamp lights and a breathing carried light supplement existing rays,
  fog and checkpoint glows; this uses light sprites, not normal-map shading.
  Distant scenery is dimmed with a neutral tint to retain foreground silhouettes.
  Reduced motion fixes light intensity and disables automatic parallax/fog drift.
  Screenshot review at 1440×900 confirmed readable player, platforms and pickups.
  Distinct skill, critical and hitstop sounds retain SFX wet/dry isolation; parry
  keeps its own high reward tone. Browser tests verify animation phases, hurt
  recovery, all six enemy frames, live/static light behavior and audio graph
  isolation during seven track switches. Configuration, architecture, lint
  (0 errors, 8 warnings) and build pass. Boss attack extraction was committed
  separately after the 12-case Boss/cell browser regression passed.

- T5.4: five immutable difficulty rows scale enemy/Boss HP by
  1/1.2/1.45/1.75/2.1 and damage by 1/1.15/1.3/1.5/1.75.
  Generated healing points retain 100/75/50/25/0 percent (rounded up,
  checkpoints first); cell 4 has no map healing. Geometry, scroll guarantees
  and guaranteed weapon caches remain deterministic. Elite chance is
  12/18/25/32/40 percent; cells 3–4 use two distinct affixes. Cells 2–4 add
  one/one/two Boss volley projectiles. Summons inherit difficulty and grant
  no farmable rewards. Stronger regular attacks retain or extend their warnings.
  Difficulty is chosen in the trilingual expedition menu, frozen into the
  run snapshot, and retained on resume/restart/next chapter/share links.
  Old runs default to cell 0. Fixed campaign values remain unchanged.
- T5.5: a purple chest near each seeded chapter entrance explicitly offers
  a 30-second, three-kill challenge. Accepting spawns three difficulty-scaled
  guards so even sparse seeds have enough targets within reach. Effective
  damage is lethal; ordinary roll/parry/powerup immunity still works.
  Timeout ends the curse without a reward. Success adds an eligible weapon
  (preferring an unowned one) plus two unspent scrolls, exactly once.
  The simulation deadline, kill count, consumed chest and defeated guards
  persist across reload. Challenge guards cannot be respawned for rewards.
  The pure state machine contains no engine code.
- T5.6 verification: pure tests cover all five cells, migration/clamping,
  healing monotonicity, four Boss HP tables and all three phase thresholds.
  Browser matrix covers four Bosses at cells 0/2/4 with native keyboard
  parry, roll, and repeated starter-blade attacks. Arena positions and
  stationary Bosses isolate defense/damage; this is not a human balance
  certification. The separate full campaign regression exercises all four
  moving Boss attack patterns, seal recovery and chapter completion.
  Curse browser tests cover native acceptance, refresh during challenge,
  guard restoration, successful reward, no duplicate claim, lethal damage
  and timeout. Persistence, 1,000-seed guarantees, core localization,
  configuration, architecture, formatting, lint and production build pass.

- T5.1–T5.3: each procedural theme now samples eight enemy types, including
  the existing guardian charge plus explosive vessels, shield sentinels,
  bounded summoners and ground-spike engines. Shared pure configuration drives
  all attack states. Every attack has a visible warning; stronger attacks receive
  longer windows. Crawler/drone contact now damages only during the active
  attack, after the cue. Spikes lock their target when the warning starts.
  Bombs can be escaped, rolled through or parried; killing during windup disarms
  them. Summoners cap living children at two and children grant no kill/loot
  rewards. New silhouettes are generated locally in all four theme palettes.
- Five pure elite modifiers provide rage, thorns, haste, parry wards and doubled
  shard rewards. Duplicate IDs do not stack twice; shared base data stays
  immutable. Generated guardians are guaranteed elite templates, other
  expedition enemies currently have a 12% elite chance (cell scaling follows in
  T5.4). Spawn-local seeds preserve affixes on restart/reload. Wards block direct
  damage until a parry or reflected projectile breaks them; ordinary shield
  armor also permits a heavy strike. Blocked weapon hits show the shield cue
  without false damage numbers. Nearby multi-HP enemies show health pips.
  The codex now has 19 entries with complete EN/zh-CN/zh-TW explanations.
- Verification: expanded `test:enemy` covers all eight attack timings,
  target locks, stuns and population across 100 seeds per theme.
  `test:difficulty` currently covers all five affixes and shield rules.
  `test:enemy-browser` checks native keyboard parry, warded blasts, movement
  evasion, summon limits, armor break, thorns and bounty. Its screenshot waits
  for the camera fade to finish. Full campaign/four-boss, combat, defense,
  progression lifecycle and seeded-level browser tests pass. The seed restart
  signature now includes enemy configs/affixes. The guaranteed-cache fixture
  explicitly chooses the ground-floor crate rather than an optional rune cache.
  Pure 1,000-seed guarantees, core, build, configuration snapshots, architecture,
  formatting and lint pass (0 errors, 8 existing warnings). Difficulty cells,
  cursed chests and boss scaling remain open.

- T3.7: every generated reward room now marks optional Vine/Ram routes.
  Hold Jump beside the vine to climb the eight-tile wall; roll into the cracked
  barrier with Ram to reach an extra weapon cache. The ground-floor spine and
  guaranteed resources remain accessible without either rune. Pure traversal
  treats unopened ram gates as solid and never uses climbing to pass guarantees.
  Gate IDs are seed/room-prefixed; broken barriers persist in the run snapshot.
  Existing campaign lantern/vault puzzles remain available alongside these routes.
  Three-language proximity hints explain the action or required furnace unlock.
  `test:runes` and `test:runes-browser` verify locked/unlocked collisions, native
  climbing/rolling, optional reward height, graph markers and reload persistence.
  Build, 1,000-seed level suite, core, config, architecture and lint pass.

- T4.2–T4.4/T4.6 runtime: seeded expeditions now bank embers on death and
  final victory, clear the run exactly once, and retain permanent records.
  Fixed campaigns preserve checkpoint respawns and existing equipment access.
  The furnace purchases weapon-pool entries, two persistent rune unlocks and
  three flask levels. Runes gain world interactions in T3.7. Seeded equipment
  requires finding a weapon in that run; unlocking never increases damage.
  Rest lanterns heal two health plus two per flask level.
- Run snapshots save every three simulation seconds, on pause, page hide and
  scene exit. Reload restores position, HP, build, cooldowns, inventory,
  consumed caches, defeated enemies, checkpoints, vaults, seals and RNG stream.
  Next chapter preserves the seed/build/inventory and clears bonus bolt/aegis
  powers. Restart/new expedition explicitly discards unbanked run progress.
  EN, Simplified and Traditional Chinese explain both boundaries.
- Verification: build, core, progression VM/browser, RNG, architecture, config,
  lint (0 errors, 8 existing warnings), formatting, full campaign browser,
  level browser, combat browser, expedition and drop suites pass.
  Browser lifecycle covers migration, real menu resume, lethal damage,
  settlement, purchase, new-run drop-pool selection, consumed-cache reload
  and native next-chapter navigation. The old seed-label check now waits for
  the pause panel's visibility before reading `innerText`.

- T4.1/T4.5: independent pure v2 types, defensive field-by-field migration and
  v2 persistence with retained v1 backup. Existing campaign records, journal,
  achievements, exploration, language and touch/audio settings remain intact.
  Corrupt data is bounded or defaulted; unavailable storage remains playable.
  New pure tests cover round trips, malformed data, unlock idempotency, rune
  persistence, Run FSM legality, scene/build restore, temporary-power reset and
  idempotent death settlement. T4.2–T4.4 remain open until runtime integration.

- T0.1 local: installed ESLint 9, TypeScript parser/plugin and Prettier.
  `lint`, `format:check`, `build`, `test:core`, `test:lint` pass.
  The formatting gate covers new pure/input layers and the lint config; legacy
  files retain their formatting to avoid a repository-wide unrelated diff.
  `docs/ci-workflow.yml` is ready; remote installation remains blocked by the
  missing workflow scope. T0.1 stays unchecked until actual remote CI passes.
- T0.2: fixed Mulberry32 vectors and FNV-1a hash; explicit RNG injection for
  drops, enemy timing and boss selection. Cosmetic tween/audio randomness stays
  separate. Browser fixtures now inject the owned RNG without changing their
  behavioral assertions. `test:rng`, `test:core`, build and browser checks pass.
- T0.3: pure typed FSM with callback ordering, illegal-event rejection and
  reentrancy protection. `test:fsm`, `test:core` and build pass.
- T0.4: pure object pool protects against duplicate/foreign releases; TimeScaler
  tracks the union of stop windows and can reset between scenes. `test:tools`,
  `test:foundation`, lint, formatting, `test:core` and build pass.
- T1.1: pure keyboard/gamepad/touch adapters and merged input edges; queued taps
  survive frames without a fixed step and are consumed once. Pointer events also
  preserve short taps. `test:input`, build, core, browser, drop and expedition
  pass, including all four bosses and native multi-touch. Controlled expedition
  fixtures sample the adapter before stepping pickups; seal QA uses real E.
- T1.2 baseline: named movement, collision, damage, stomp, boss HP, drop and touch
  configuration with fixed snapshots; `test:config`, core and build pass.
  Campaign's existing 1.4s scene override is retained alongside Player's 1.35s.
  Enemy/Boss timing and remaining scene constants move with T1.3/T1.4/T1.6;
  T1.2 remains open until those extractions finish.
- T1.3: pure enemy observations/intents, FSM attack phases and theme motion table;
  EnemyView owns sprite/body creation and health pips, including boss summons.
  Spitter windup uses the fixed simulation clock (160ms) instead of an engine
  delayed callback. `test:enemy`, build and full expedition/browser-touch pass.
- T1.4: BossFsm owns legal transitions, HP and damage gates; pure patterns hold
  chapter/phase selection and timing. BossView consumes ordered presentation
  events. `test:boss`, build and the complete browser suite pass, including each
  boss's distinct attack, stomp, consecutive shots, seal and completion.
- T1.5: shared pure damage computation and stomp boundaries wired to players,
  enemies and bosses. Absolute simulation-time iframe expiry, powerup priority,
  critical multiplier, nonnegative damage and lethal clamping are unit tested.
  `test:damage`, `test:boss`, build and expedition pass.
- T1.6: split world construction, entity factories, effects, pickup interactions
  and fixed-step systems into five typed view modules. GameScene is 1,086 lines,
  down 50.4% from the 2,188-line baseline. Live view ports preserve deferred
  callback state and keep scene fields private. UI navigation and portrait
  requests use bus commands; atlas receives serializable location snapshots,
  including a final snapshot on pause and inactive state on shutdown.
  `test:architecture` enforces scene size, UI isolation and pure-layer boundaries.
  Build, lint (0 errors; legacy unused-symbol warnings), core, foundation, input,
  config, enemy, boss, damage, audio, browser, drop, expedition, traversal and
  dedicated `test:ui-events` pass. Traversal uses real keyboard climbs through
  both 15-tier submaps and real projectiles against a three-health guardian.
- T1.2 completed: remaining Player, GameScene and BossView parameters now use
  named campaign, projectile, collision and presentation groups. Spitter/bolt
  trajectories and crumble timing in the extracted simulation module use the
  same table. Expanded fixed snapshots protect down-drop, stand-up clearance,
  respawn, camera, pound, projectile and reward values. An AST guard rejects
  unnamed numeric tuning in these three classes (structural 0/1, half origins,
  pair arithmetic and seconds-to-ms conversion are allowed).
  Build, config, core, architecture, lint, formatting, foundation, input, enemy,
  boss, damage, browser, drop, expedition and traversal pass.
  The drop regression now captures its crossing observation atomically and
  accepts an already-completed landing: the crumble-to-floor gap leaves only
  two pixels for sampling a fully-cleared but still-airborne player.
- M2 preparation only: pure iframe priority, roll timing/displacement and parry
  window/stun primitives pass standalone VM tests. They are not yet connected to
  gameplay; T2 tasks remain unchecked. Roll distance integrates partial final
  steps, preserving 72.8px at 30/60/144Hz and irregular steps.
- T2.1–T2.2 runtime: PlayerCombat owns absolute-time defense; hurt/roll/powerup
  priorities are 2/1/3. Death and relocation reset windows. Roll travels 72.8px
  over 280ms, protects for 180ms, recovers for 120ms and has a 450ms cooldown.
  Physics resolves walls; gravity continues; movement/jump/drop cannot cancel
  the roll. K/L, standard-pad east and native touch trigger it. K is no longer
  a jump alias; Space/Z/W/Up remain. RB runs; LB guards. Saved legacy default
  touch layouts move Run aside and receive Roll/Parry controls.
  Build, core, config, architecture, enemy, input, defense, lint, formatting,
  full browser and platform-drop suites pass.
- T2.3 runtime defense is integrated: F/LB/touch Parry consumes a single
  150ms press, requires the lantern charm, reflects hostile projectiles into
  friendly collision handling, and puts lunging guardians into a 900ms stun.
  Browser tests verify damage inside/outside roll windows, enemy pass-through,
  cooldown rejection, actual projectile reflection, guardian stun, no-charm
  damage and all device mappings. Pure tests cover exact timing boundaries,
  priority, stun accumulation and recovery. T2.3 remains open until the
  player-facing equipment slot is delivered with T2.4.
- T2.3–T2.8 completed: eight data-driven attacks (three melee, three ranged,
  two cooldown skills), selectable primary/secondary, two skill slots and a
  removable lantern charm. AttackAction uses the pure FSM for windup, active
  and recovery; recovery cancellation respects each weapon's roll/jump/pound
  whitelist. Baseline melee and ranged equipment is sustainable. Existing
  bonus-bolt drops retain their campaign behavior.
  Keyboard skills use U/I because Q already opens the atlas; gamepad LT/RT
  and native touch I/II provide the same actions. The pause menu edits
  equipment and mutations through validated bus commands, with all three
  languages and HUD cooldowns.
- T2.5: real wall-clock TimeScaler stops simulation, timers, animation and
  tweens without accumulating catch-up steps. Hits show damage/crit labels,
  particles, flash and 120ms knockback; reduced-motion bypasses hitstop and
  hit flashes. Enemy observations now use the simulation clock consistently,
  fixing stun expiry previously compared against the engine clock.
- T2.6–T2.7: checkpoint floors carry two authored scrolls each. Allocation is
  a player choice in the equipment panel. Main damage scaling is +22% per
  scroll only for the dominant school; tied maxima use the first school to
  reach that count in recorded acquisition order. Bulwark adds 1 HP/scroll.
  Six independent mutations implement low-HP damage, parry healing, pound
  radius, ranged damage, recovery reduction and armor. Two matching scrolls
  unlock each mutation; at most three can be equipped. Equipment, scrolls,
  acquisition order, mutations and absolute skill deadlines survive passages.
- M2 verification: build, core, architecture, config snapshots, enemy, boss,
  damage, defense, input, combat, lint (0 errors), format and browser combat
  pass. New browser fixtures verify actual starting melee, one-hit-per-swing,
  crit damage, frozen simulation frames, reduced motion, scroll pickup,
  allocation, UI equipment/charm edits, native touch and gamepad skills,
  cooldown rejection, mutation cap/healing and real passage persistence.
  Full campaign/four-boss, defense, platform-drop and expedition regressions
  pass. Dedicated stun regression observes the guardian still stationary
  700ms into its 900ms stun, not merely its entry state.
  Foundation, audio, event-driven UI and both 15-tier traversal suites also
  pass. GameScene remains 1,092 lines; combat presentation lives in CombatView.
- T3.1–T3.4: 32 authored room variants (eight roles across rust/rail/marsh/spire),
  with low gantries and three-tile switchbacks recreated from campaign/submap
  motifs. Geometry is never procedurally invented. The initial graph is an
  E/W spine with 9–12 rooms, random intermediate roles and guaranteed entry,
  reward, supply cache, rest, boss and exit. A shop-tag room currently supplies
  a free weapon cache; ember purchases belong to M4's furnace. The assembler
  aligns declared ports, rejects overlap/conflicting cycles, offsets arena and
  vault/switch coordinates and prefixes entity IDs with seed and room IDs.
- T3.5: standing-surface traversal models body clearance, held-jump gravity,
  apex, horizontal reach, one-way descent and swept collision. It excludes
  rune abilities, moving lifts and damage boosts. Only accessible scrolls,
  healing and weapon caches count toward guarantees. Invalid candidates get
  three rerolls, then a separately validated deterministic fallback.
  `test:level` passes 1,000 seeds for graph connectivity, skeleton roles,
  byte-identical tiles/entities and reachable resources/exits. Dedicated
  fixtures reject full-height walls, high ledges, long chasms and low-ceiling
  jumps, accept switchback climbs/down-drops, and verify reroll/fallback limits.
- T3.6: fixed and seeded LevelProviders both feed the actual GameScene. A
  trilingual title entry accepts 64-character Unicode seeds and chapter
  selection; pause shows the seed and copies a shareable URL. Restart preserves
  the exact seed/chapter. The UI uses bus commands and serializable labels.
  Teal weapon crates open with the existing ground-pound and equip a seeded
  drop. Persistent RunState and pool restrictions follow in M4.
  `test:level-browser` verifies UI seed entry/share, identical restart, distinct
  seeds, real movement across a stitched seam, actual cache opening, all four
  generated boss arenas and fixed campaign passages. Build, core, architecture,
  lint (0 errors), format, full campaign/four-boss, down-drop and expedition
  suites pass. GameScene remains 1,093 lines. T3.7 stays open until rune
  collision/abilities and their persistent unlocks are connected with M4.
