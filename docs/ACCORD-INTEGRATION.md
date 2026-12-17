<!-- © 2026 Hublot_Cheung · Non-commercial study and collaborative development only. -->
# The playable Accord — integration audit and work record

Status: 5.2 implemented and published. Representative journey, four chapters,
earned rune exploration and native curse success verified in English and
Simplified Chinese. Public three-language and 522-texture checks pass.

## Acceptance

A player starting from the title must discover an objective, fight a readable
encounter, choose a reward, use that reward in a later encounter, reach a chapter
resolution, and see what persists after death or completion. A screenshot,
available function or isolated fixture does not establish this chain.

The existing touch editor (drag bodies to move, gold handles to resize,
Save/Cancel) remains a regression requirement.

## Observed baseline

Baseline source: `464d2f5`. Production build served locally at port 4173.
Fresh browser storage; title → Expedition → seed `accord-audit`.
Only menu clicks and keyboard input changed game state. Read-only scene inspection
recorded positions and inventory; no teleports, granted inventory, invulnerability
or synthetic damage were used.

| Step | Observation | Experience implication |
|---|---|---|
| Entry | 3 HP; blade, wand and both skills already owned | Many mechanics presented together, no purposeful first choice |
| Walk to relay, press Interact | +5 shards; settlement lights up | Narrative action is visible, immediate use of the reward is unclear |
| Walk to x≈291 | Two scrolls collected before a fight | Growth is a menu action before its practical value is established |
| Open growth, spend both on Ember | Damage changes in the panel | Numeric change works; this alone is not proof of combat value |
| Hold movement/attack to x≈2600 | One kill; five more unspent scrolls; unchanged inventory | Combat, reward and platforming beats can largely pass without decisions |

Supplemental code findings (not independent playtest claims):

- Initial unlocked weapon pool is the equipment already carried. Weapon caches
  choose from this pool and auto-equip; repeat rewards may not change the build.
- Field forge consumes permanent Ember while relays grant run shards.
- Room labels identify roles, but do not establish a room challenge/reward cycle.
- Existing tests mix native entry play with explicitly injected late-game fixtures;
  those fixtures cannot prove a naturally reachable full journey.

The first baseline attempt could not reach a stopped preview server. A second
driver attempt issued keys before resume completed; it was corrected to await
the active scene and was not counted as a gameplay defect.

## Core loop and implementation direction

Observe a threatened section of the lantern route → choose weapon/approach →
fight and restore it → choose a useful reward → invest in the current journey →
face the next section and warden → retain Ember/knowledge for the next journey.

1. Add explicit encounter completion and reward choice, with saved consumed IDs.
   Earned rewards should provide distinct equipment or growth/healing choices.
2. Give shards a clear current-run purpose at the field forge. Keep permanent
   Ember spending separate and show the cost/effect before selection.
3. Surface the current objective, unspent growth and active weapon; allow practical
   weapon switching without repeatedly searching the pause menu.
4. Connect restored relays to actual survivability/progression, retaining the four
   chapter promises. Preserve optional branch exploration and rune gates.
5. Verify one complete native journey first, then exercise the same systems in all
   chapter themes. Preserve existing saves, deterministic seeds and movement feel.

Exact encounter tuning remains subject to native playtest evidence.

## Mechanism completion boundaries

| Mechanism | Baseline classification | Revision and evidence boundary |
| --- | --- | --- |
| Relay restoration | Complete local interaction, partial reward loop | Shards now buy a field service in the same chapter |
| Equipment cache | Partial: duplicates and automatic switching | Patrol choice lends unowned equipment; ordinary duplicates become shards; chosen loadout is preserved |
| Scrolls / mutations | Reachable menu and effects, weak encounter motivation | Damage/HP preview, protected optional rewards, build carried into later fights; alternate-build balance remains open |
| Field keeper | Reachable UI, wrong currency relationship | One shard-funded service per chapter; title/settlement retains permanent Ember purchases |
| Permanent weapons | Purchase persisted, next-run value depended on drops | Bought weapons enter the next departure backpack; native death/purchase/retry validates this |
| Drone encounter | Enemy logic present, awkward firing height | Hovering height now matches authored gantry use; native jump/attack is required to clear the supply patrol |
| Rune alcove | Gate physics existed; main floor already held the scroll value | Three scrolls moved into the protected ledge/inner chamber; earned-unlock native verification recorded below |
| Cursed chest | Reachable danger, possible duplicate weapon reward | Unowned weapon or 8 shards, plus two scrolls; success/failure evidence separately recorded |
| Branch memories / lantern vaults | Local mechanisms and fixture coverage; partial native evidence | Existing branch entry/return retained; all twelve scenes are not claimed as end-to-end native certified |
| Touch layout | Complete direct manipulation | Preserve and regress drag/resize, Save/Cancel, four viewports |
| Telemetry / cloud | Optional local data UI; no cloud service | No telemetry system is counted as gameplay; cloud remains outside this delivery |

## Uploaded art inspection

Archive: `9fa1d16ced934305b6ba9e5997de2f53.zip`; 595 entries, 7,521,308 uncompressed
bytes. Includes 558 PNGs overall, 522 individual assets (521 runtime keys plus
an optional portrait), metadata, contact sheets, concept boards and integration
references. Pack targets this exact source revision and uses the existing
Hublot_Cheung non-commercial terms.

Direction: Emberlit Wasteland; cool dark silhouettes, copper/amber lantern light,
rust-orange scarf and patched courier coat. Four biome palettes remain rust,
rail, marsh and spire. Inspected Auren contact sheet and rust biome sheet.
Logical resolution 480×270; tile 16×16; player 32×40, bottom-center origin.

Integration contract: load PNGs before procedural baking, keep keys, dimensions,
frame order and collision bodies unchanged. Existing images take precedence;
procedural painting remains fallback. Load relative to the Pages subpath.
Do not ship concept/contact sheets as runtime frames. Preserve source licensing
and record hashes/provenance using the project's watermark workflow.

New art must serve new interaction states (locked/ready/claimed reward,
affordable/exhausted service, restored route), follow the same palette and scale,
and be used by the actual scene.

## Verification to deliver

- Native title-to-encounter-to-choice-to-next-encounter journey, with evidence of
  actual damage/weapon/HP change, chapter resolution, failure and retry.
- Normal save/reload and no repeated claims; controlled fixtures separately labeled.
- Texture completeness, dimensions, animation frames, zero missing network assets.
- Build, lint, relevant unit/browser regressions and touch editor regression.
- English-first README, English/Chinese gameplay captures, audit results and
  explicit remaining limitations; GitHub source and existing Pages publication.

## Implemented and observed

- `AccordJourney`: patrol members are captured by original room location, so a
  moving enemy cannot unlock a cache by walking out of its region. Clear the
  patrol, interact at its green case, choose a temporary weapon / immediate
  school scroll / HP and shards. Claimed IDs persist through reloads.
- Field forge: 5 shards for two active-school scrolls, or 3 for full HP and
  one flask refill. One service per chapter, including branch visits. Permanent
  Ember is spent from the title/settlement furnace; purchased weapons enter the
  next departure inventory and can be selected in B.
- V and the HUD switch the active weapon. Q remains the map key. Ordinary
  caches add equipment without replacing a deliberately selected run build;
  duplicates yield three additional shards. Curse rewards use unowned weapons
  from the temporary catalogue, with eight shards when the catalogue is complete.
  Temper cards show exact school damage and HP changes before purchase.
- Drone height now matches the gantry firing line. Objective text explains
  elevated targets, rewards and the warden seal. Ground-bypass scrolls moved
  into the rune alcove; platforming scrolls moved onto reachable upper landings.
  Room geometry and entity ordinals remain stable for existing consumed IDs.
- Uploaded PNGs load before procedural fallback. All 522 source textures have
  verified runtime dimensions and image sources, without network errors.
  Four sky textures needed opaque compositing under their translucent sun
  pixels. Shield and spiker source frames needed scanning/pressure-lamp cycles;
  48 frames adapted. Original hashes/reasons: `accord-art-adaptations.json`.
  New locked/ready/open case art is generated and used in the actual scene.

### Native representative journey

`scripts/accord-native.cjs`, English and Simplified Chinese, seed `accord-audit`,
fresh storage. Both final representative runs pass, including visible health
after growth-panel scrolling and a 390×844 reward-panel reachability check.
Every state change comes from keyboard or menu/HUD clicks; evaluation only reads.
Full records: `accord-native-en.json`, `accord-native-zh-CN.json`.
No teleports, grants, save edits, automatic damage or direct gameplay calls.

1. Title → expedition → relay (+5 shards).
2. Starting wand + native gantry jump defeat the spiker and drone (two kills).
3. Claim frostbow; reload through title Continue preserves equipment and claim.
4. Spend 5 shards at the keeper; Bulwark 0→2 and HP 3→5.
5. Allocate collected scrolls and Bark; defeat the warden with frostbow.
   After moving optional rewards, this route reaches 10 maximum HP instead of
   the earlier test's 16. This is one observed build, not a balance guarantee.
6. Wait for its seal, walk to it and interact, then reach the exit.
7. Next chapter carries the build. Accept the optional cursed chest, receive a
   normal enemy hit, die and settle 13 Ember.
8. Spend 12 Ember on permanent frostbow; restart at chapter I. HP and scrolls
   reset, while the purchased frostbow is available in the departure backpack
   and is equipped through B.
9. On that new run, accept and defeat the cursed crawlers with Nova and crouched
   frostbow shots; obtain another unowned weapon and two scrolls.

Driver issues were corrected separately: a removed Q key conflict was a game
defect; taking a screenshot during a fade, reading the seal before its delayed
spawn, and waiting to walk past an exit that had already frozen the player were
test-driver mistakes. The raw failures were not counted as successful evidence.

### Extended native journey

`FULL_JOURNEY=1 node scripts/accord-native.cjs`, seed `accord-audit`, cell 0,
fresh storage. Records: `accord-full-en.json`, `accord-full-zh-CN.json`.

- Continue from chapter I through II, III and IV using the carried frostbow,
  native patrol battles, reward cards, field services, growth allocation,
  warden fights and manual seal recovery.
- Four-chapter completion settles **74 Ember** in this observed run.
  The build reaches **28 max HP**, ending at **23.5 HP** in both final language
  runs. This strong
  Frostbow/Bulwark result establishes reachability and effect, not equal balance
  across schools.
- Buy Vine and Ram for 18 Ember each in the actual settlement furnace, start
  chapter I again, defeat the first patrol using starting equipment, climb the
  authored vine by holding Jump, and collect two outer scrolls.
- Roll through the cracked wall and obtain the inner scroll. Inventory growth
  is 2 → 4 → 5 unspent scrolls, with no grants or edited saves.
- An earlier attempt skipped the near scroll while airborne and failed the
  pickup-count assertion. Walking back along the ledge corrected the driver;
  the gate geometry did not need a bypass.

### Native optional risk

`CURSE_ONLY=1 node scripts/accord-native.cjs` starts fresh from the title,
switches to the wand, accepts the chest, uses Nova and crouched ranged attacks.
The three crawlers are defeated and a new maul plus two scrolls are awarded.
Record: `accord-curse-en.json`. This is separate from the intentional native
curse death in the representative journey.

Failed attempts were retained as diagnostic logs: retreating while firing faced
away from the enemies; standing shots passed above the last low crawler.
The successful attempt used the game's crouch/muzzle mechanic. The curse-start
message now teaches crouched fire or skills alongside the lethal-hit rule.

### Completed regression checks

- Production build + lint (zero errors; eight existing unused-symbol warnings);
  all 23 unit suites pass on the final gameplay revision.
- Updated geometry: all 32 chunks and 1,000 generated seed guarantees pass.
- Touch editor: four viewports, drag/resize, Save/reload, Cancel/Escape pass.
- PNG provenance/dimensions: 522 pass. Presentation animation test passes after
  fixing repeated source frames (six distinct frames per tested enemy kind).
- All 19 browser regression suites pass across the staged runs. Those suites
  contain fixtures; only the explicitly native scripts establish full journeys.
- Updated obsolete test expectations: the expedition settings test now drags a
  resize handle instead of seeking removed sliders; cache tests require preserved
  equipment and salvage instead of auto-equip; the telemetry test permits
  same-origin image blob decoding while rejecting uploads/off-origin requests.
- Screenshot review exposed a fixed-stage scroll bug: build-panel scrolling
  could shift the entire game and hide health. `overflow: clip` keeps the stage
  anchored; native play now asserts visible health after closing the build menu.
  Large/fractional HP uses a compact numeric display.
- Published build matches the local JS/CSS assets in English, Simplified and
  Traditional Chinese: `public-release-evidence-5.2.json`. Public PNG audit:
  `accord-art-evidence.json`, 522 images, correct dimensions, no missing textures
  or network failures. A first public smoke attempt completed the three language
  flows but recorded one HTTP 503 resource response and failed; the instrumented
  repeat and independent texture audit both passed without errors.

Publication: https://hublotcheung.github.io/cinderwake/
Source: https://github.com/HublotCheung/cinderwake

### Remaining limits

- Main-loop completion is demonstrated with one seed, cell 0 and a
  Frostbow/Bulwark build. Ember/Echo alternatives and cell 1–4 have logic/fixture
  coverage, but do not yet have equivalent full-run balance studies.
- Sanctuary/archive entry, return and persistence have native evidence. All
  twelve scenes' memories, lantern sequences and relic restorations have not
  been individually completed through native play in this revision.
- Fixed campaign remains a separate authored story route; the new patrol economy
  is an expedition feature. No claim is made that every old system has been
  redesigned or every optional route certified.
- Chrome automation includes desktop and mobile viewport/touch emulation;
  physical phones and controllers remain untested. The driver reads positions
  to guide normal inputs; it is not a first-time human usability study.
- The art kit ships individual PNGs (522 requests), not an optimized atlas.
  Runtime completeness is verified; weak-network physical-device loading needs
  further measurement.

## Design and art references

The [5.2 design contract](DESIGN-5.2.md) defines the loop, decisions, level
geometry and scope decisions. The uploaded pack's original manifest and terms
ship in `public/art/cinderwake`; its README and adaptation record identify edits.
Sky/animation adaptations preserve frame dimensions and collision origins.
The new supply-case states are actual scene objects generated in
`src/art/experience.ts`, not unused concept artwork.
