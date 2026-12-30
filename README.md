<!-- © 2026 Hublot_Cheung · Non-commercial study and collaborative development only. -->
# CINDERWAKE · 烬醒

**6.0.0 — Readable interface, rooms with mass, a real route map · 界面、关卡与地图全面升级**

An original pixel-art wasteland platformer by **Hublot_Cheung**.

[**▶ Play in English**](https://hublotcheung.github.io/cinderwake/?lang=en) · [**简体中文**](https://hublotcheung.github.io/cinderwake/?lang=zh-CN) · [**繁體中文**](https://hublotcheung.github.io/cinderwake/?lang=zh-TW)

![Loadout dock, scaffolded gantries and outlined captions — © Hublot_Cheung](docs/screenshots/overhaul-60-expedition-en.png)

`Phaser 3.90` · strict `TypeScript` · `Vite 7` · keyboard · standard-mapped controllers · mobile multi-touch

## New in 6.0 — readable at a glance, rooms with mass

The work followed a written brief first: [the 6.0 directive](docs/DIRECTIVE-6.0.md)
records the play-test diagnosis, five design pillars, the layer-by-layer task
and the execution record.

- **Loadout dock instead of a text wall:** the bottom-left HUD is now four icon
  slots — melee, ranged and two skills — with key badges, cooldown shading and a
  highlighted active weapon. Schools, flask, Build, ember core and aegis sit in
  small pills; unspent scrolls show a `+n` alert on Build.
- **Rooms with mass:** every girder gains a dark underside and scaffold poles
  down to the surface below, or angled brackets when nothing is under it. A
  second light shaft and a stronger foreground silhouette layer add depth.
- **Captions, not debug boxes:** in-world text lost its black panels and is
  outlined instead; room names fade in only when you are near them.
- **Denser rooms by role:** departure lookouts, a three-tier patrol arena with a
  scroll on its top gantry, lamp-lit market awnings, a lantern shrine in the
  rest room, corner ledges for the warden's volleys and a lit exit beacon. The
  ground spine, ports, entity coordinates and save IDs are unchanged.
- **A route map for expeditions:** the atlas overview now shows the run as a
  chain of rooms with role icons, reached / current / ahead states and the two
  optional branches.

| English · expedition room | 简体中文 · 远征战斗房间 |
| --- | --- |
| ![Three-tier patrol room with dock — © Hublot_Cheung](docs/screenshots/overhaul-60-expedition-en.png) | ![三层栈桥战斗房间与装备坞 — © Hublot_Cheung](docs/screenshots/overhaul-60-expedition-zh-CN.png) |

| English · expedition route map | 简体中文 · 远征路线图 |
| --- | --- |
| ![Route map with reached and current rooms — © Hublot_Cheung](docs/screenshots/overhaul-60-route-en.png) | ![远征路线图 — © Hublot_Cheung](docs/screenshots/overhaul-60-route-zh-CN.png) |

Verified with `npm run test:overhaul-60`: reachability of every appended
platform in all 32 rooms, dock state changes through real keys, route states
after walking into the next room, and touch layouts where the dock clears every
on-screen control. [Evidence](docs/overhaul-60-evidence.json). Camera distance,
combat numbers and the linear room chain are unchanged; see the directive for
the full list of limits.

## Retained from 5.2.4 — a clearer entrance to the journey

- **A restrained title composition:** identity and story on the left, journey
  choices on the right; portrait phones use a single column. Warm gold accents,
  fine rules and the existing wasteland scene keep the game's visual identity.
- **Credits and controls have their own space:** Settings, About and Credits sit
  in a separate footer. Keyboard, touch and controller instructions expand
  inline from Controls and push the following content down.
- **Layout follows its content:** saved journeys add Resume without colliding
  with the footer. Short viewports scroll naturally, and buttons retain at least
  a 44px target in both dimensions. Controller confirmation defaults to the
  highlighted journey when nothing is focused.

| English · mobile portrait | 简体中文 · 手机竖屏 |
| --- | --- |
| ![English title — © Hublot_Cheung](docs/screenshots/title-524-portrait-en.png) | ![中文标题页 — © Hublot_Cheung](docs/screenshots/title-524-portrait-zh-CN.png) |

| English · mobile landscape | 简体中文 · 手机横屏 |
| --- | --- |
| ![English landscape title — © Hublot_Cheung](docs/screenshots/title-524-landscape-en.png) | ![中文横屏标题页 — © Hublot_Cheung](docs/screenshots/title-524-landscape-zh-CN.png) |

Verified 78 combinations of three languages, 13 viewport sizes and fresh/expanded
save states, plus actual menu navigation and expandable instructions.
[Design changes and verification limits](docs/UPGRADE-5.2.4.md) ·
[layout evidence](docs/title-layout-524-evidence.json).

## Retained from 5.2.3 — pickup notices at the screen edge

- Ember cores, aegis and scroll pickups use a **single 26px-high row at
  the top edge**, with brief item/effect text. The HUD leaves room for this row.
- New notices replace the previous one; consecutive repeats show a count.
  Nothing stacks across the lower-middle playfield or intercepts touch input.
- Notices fade within 2.6 seconds. **Pause → Recent notices** retains full
  instructions for the latest 12 distinct consecutive entries in this session.
  Returning to the title clears them.

| English · mobile landscape | 简体中文 · 手机横屏 |
| --- | --- |
| ![Compact aegis notice — © Hublot_Cheung](docs/screenshots/notification-landscape-en.png) | ![顶部护盾提示 — © Hublot_Cheung](docs/screenshots/notification-landscape-zh-CN.png) |

Captures use controlled pickup feedback after entering through the normal title
menu. Native relay interaction is verified separately. See
[verification and limits](docs/UPGRADE-5.2.3.md).

## Retained from 5.2.2 — coins, airborne hits and the mobile title

- **Coins return to a reachable height:** authored shard arcs are settled against
  the nearest floor or girder, so open-air trails hover about two tiles above a
  standing surface instead of up to six. Vault climbs keep their
  platform-relative coins, and every chapter was checked.
- **Jump attacks now connect:** melee uses the full vertical arc that is drawn,
  so rising and falling swings damage a foe the blade visibly overlaps. A
  tile-line check keeps the longer reach from striking through floors or walls.
  Ground swings still connect as before.
- **Mobile title no longer overlaps:** the language switch, title, menu, legal
  footer and HUD stay in separate rows at 320×568, 360×640, 375×667,
  390×844 and 844×390. A stronger scrim removes the hard-edged gameplay
  rectangle that used to show through the menu.

| English · mobile title | 简体中文 · 手机首页 |
| --- | --- |
| ![Mobile title without overlap — © Hublot_Cheung](docs/screenshots/fix-522-title-mobile-en.png) | ![移动端标题页不再重叠 — © Hublot_Cheung](docs/screenshots/fix-522-title-mobile-zh-CN.png) |

| English · coins at reachable height | 简体中文 · 金币回到可拾取高度 |
| --- | --- |
| ![Lower coin trail — © Hublot_Cheung](docs/screenshots/fix-522-coins-en.png) | ![金币贴近地面 — © Hublot_Cheung](docs/screenshots/fix-522-coins-zh-CN.png) |

These captures start from the normal title menus and use native input. The
airborne-melee check uses a controlled single-crawler encounter so rising and
falling swings can be compared; it is recorded separately from the native route
captures. See [fix details and limits](docs/UPGRADE-5.2.2.md) and
[the recorded evidence](docs/fix-522-evidence.json).

## Retained from 5.2.1 — clean silhouettes

Held weapons now use transparent silhouettes with grip anchors, mirrored bow
grips and roll visibility. World memories, relics, chapter seals and cursed chests
also use separate silhouettes. Inventory and journal cards retain their original
frames. The empty interaction prompt no longer leaves a black rectangle at the
bottom centre; real nearby prompts still appear and disappear as you move.

The 522 supplied PNGs are preserved, with 34 derived transparent variants.
Native checks cover both languages, six hand weapons facing and attacking in both
directions, weapon switching, rolling, and entering/leaving interaction range.
All 556 PNGs load successfully. See [fix details and limits](docs/UPGRADE-5.2.1.md)
and [recorded native evidence](docs/art-silhouette-evidence-5.2.1.json).

| English · transparent blade and chest | 简体中文 · 透明武器与宝箱 |
| --- | --- |
| ![Clean world silhouettes — © Hublot_Cheung](docs/screenshots/art-521-entry-en.png) | ![武器与宝箱没有图标底板 — © Hublot_Cheung](docs/screenshots/art-521-entry-zh-CN.png) |

| English · switched to wand | 简体中文 · 切换灯杖 |
| --- | --- |
| ![Transparent held wand — © Hublot_Cheung](docs/screenshots/art-521-wand-en.png) | ![灯杖握持与透明背景 — © Hublot_Cheung](docs/screenshots/art-521-wand-zh-CN.png) |

| English · nearby prompt | 简体中文 · 靠近时显示提示 |
| --- | --- |
| ![Nearby passage prompt — © Hublot_Cheung](docs/screenshots/art-521-hint-en.png) | ![靠近通道时显示交互提示 — © Hublot_Cheung](docs/screenshots/art-521-hint-zh-CN.png) |

| English · inventory cards | 简体中文 · 保留背包图标 |
| --- | --- |
| ![Original framed inventory — © Hublot_Cheung](docs/screenshots/art-521-inventory-en.png) | ![背包卡片保持完整 — © Hublot_Cheung](docs/screenshots/art-521-inventory-zh-CN.png) |

| English · touch landscape | 简体中文 · 手机横屏 |
| --- | --- |
| ![Touch layout — © Hublot_Cheung](docs/screenshots/art-521-mobile-en.png) | ![横屏无空提示黑块 — © Hublot_Cheung](docs/screenshots/art-521-mobile-zh-CN.png) |

These are fresh 5.2.1 captures through the normal title menus. Screenshots in the
version sections below remain historical records of their named releases.

## Retained from 5.2 — a connected expedition

**Restore a relay → clear its patrol → choose one supply → invest shards →
defeat the warden and recover its seal → carry the build into the next chapter.**
Death ends temporary growth; settlement Ember buys equipment for your next
departure or runes that open optional routes.

- **Earn a decision:** ground foes and a drone guard each green route case.
  Gantries provide a firing line. Choose an unowned weapon, an immediate
  active-school scroll, or HP/healing/shards. `V` or the HUD swaps weapons;
  `B` opens your backpack and mutations.
- **Spend the relay reward:** the field keeper takes current-run shards:
  5 for two allocated scrolls, or 3 for full healing and one flask charge.
  Choose one service per chapter. Cards preview school damage and HP changes,
  including tied-school behavior. Permanent purchases belong to the camp furnace.
- **Make exploration pay:** optional rune alcoves hold three scrolls and an
  equipment cache; upper gantry landings hold traversal rewards. Owned cache
  weapons become extra shards instead of replacing your active weapon.
  Cursed challenges award an unowned temporary weapon, or shards when all are owned.
- **Use the uploaded artwork:** 522 PNGs are loaded with original texture keys
  and proportions. Adapted sky opacity and enemy animation cycles, plus new
  locked/ready/claimed supply-case art, serve actual in-game states.
- **Retain prior controls:** touch buttons and joystick still support direct
  drag and gold-handle resize, with Save/Cancel and no coordinate sliders.

| English · patrol reward | 简体中文 · 巡逻奖励 |
| --- | --- |
| ![Earned choice — © Hublot_Cheung](docs/screenshots/accord-choice-en.png) | ![战斗后的三选一 — © Hublot_Cheung](docs/screenshots/accord-choice-zh-CN.png) |

| English · field forge | 简体中文 · 本局锻造 |
| --- | --- |
| ![Shard investment — © Hublot_Cheung](docs/screenshots/accord-forge-en.png) | ![强化效果预览 — © Hublot_Cheung](docs/screenshots/accord-forge-zh-CN.png) |

| English · failure and retained Ember | 简体中文 · 永久解锁后的重试 |
| --- | --- |
| ![Native settlement — © Hublot_Cheung](docs/screenshots/accord-settlement-en.png) | ![出发背包中的永久装备 — © Hublot_Cheung](docs/screenshots/accord-retry-zh-CN.png) |

| English · 390px reward panel | 简体中文 · 竖屏奖励面板 |
| --- | --- |
| ![Responsive choices — © Hublot_Cheung](docs/screenshots/accord-mobile-choice-en.png) | ![三项奖励均可触达 — © Hublot_Cheung](docs/screenshots/accord-mobile-choice-zh-CN.png) |

| English · four-chapter victory | 简体中文 · 永久符文开启密室 |
| --- | --- |
| ![Native full completion — © Hublot_Cheung](docs/screenshots/accord-victory-en.png) | ![正常攀爬与翻滚后的奖励 — © Hublot_Cheung](docs/screenshots/accord-ram-zh-CN.png) |

These captures use title/menu/HUD actions and keyboard play, with read-only
state observation. Native evidence is separate from tests that inject conditions.
See the [integration audit and remaining limits](docs/ACCORD-INTEGRATION.md).
The [5.2 design](docs/DESIGN-5.2.md) and
[release notes](docs/UPGRADE-5.2.md) describe implemented behavior.
To repeat the representative route, enter seed **`accord-audit`**, chapter I,
Ember cell 0. The original fixed campaign retains its story/exploration structure;
the new patrol-choice economy belongs to seeded expeditions.
Verification: 23 logic suites, 19 browser suites, native EN/CN full journeys,
522 runtime PNGs and [published three-language checks](docs/public-release-evidence-5.2.json).
Fixture tests and native evidence are identified separately in the audit.

## Retained from 5.1

**Start with Seeded expedition**, now the first title action. The fixed campaign
remains available for its authored story route; permanent ember settlement belongs
to expeditions.

- **Restore the Accord:** press Interact beside a field relay. Windows light up,
  chapter landmarks change, a short voice answers and you receive five shards
  once per area. Foundries, railway signals, water pipes and the spire give the
  four promises a visible presence.
- **Build choices:** **B / R3 / HUD** opens equipment. Collect real scrolls, compare
  school-scaled damage, windup, recovery, range and critical conditions, then
  allocate a school or select a mutation. Mutation cards show effects and the
  two-scroll requirement. Bulwark immediately adds maximum HP.
- **Carry a flask:** **R / L3 / HUD** heals 2 HP for one charge. Begin with one;
  permanent upgrades add charges. First activation of a new rest lantern refills
  them. Empty charges survive reloads; full health never spends a charge.
- **Explore connected branches:** the seeded surface now has two passage doors.
  The sanctuary and archive use the original tall authored staircases, with
  three additional scrolls each. Each area saves its own pickups, enemies,
  vaults and position; returning and resuming preserve the Run. Cell 4 removes
  branch healing too. Active cursed challenges must finish before travel.
- **Meet the forge keeper:** Interact at the marked shop room for a current-run
  service (updated in 5.2). Room signs expose combat,
  traversal, reward, forge and rest beats; repeated patrol rooms are separated.
- **Arrange the touch HUD:** tap the new **✥** HUD button to pause and drag any
  joystick or button directly on the field. Select it and drag its gold handle
  to resize, choose a right/left hand preset, and preview opacity from 30–100%. **Save** applies
  the draft locally; **Cancel / Esc** discards it. Settings also offers a
  draggable preview and direct access to the editor.
- **Read the equipment:** original pixel silhouettes appear in hand and on
  weapon/mutation cards. Blade arcs, thorn thrusts, maul impacts, skill rays,
  frost arrows and rot orbs differ visibly. Scrolls, caches and cursed chests
  have distinct original art.

| English · restored settlement | 简体中文 · 灯网修复 |
| --- | --- |
| ![Native relay restoration — © Hublot_Cheung](docs/screenshots/v51-relay-en.png) | ![实际修复 — © Hublot_Cheung](docs/screenshots/v51-relay-zh-CN.png) |

| English · actual scroll growth | 简体中文 · 武器与变异 |
| --- | --- |
| ![Collected scrolls and build — © Hublot_Cheung](docs/screenshots/v51-build-en.png) | ![卷轴成长 — © Hublot_Cheung](docs/screenshots/v51-build-zh-CN.png) |

| English · unlocked Tempo | 简体中文 · 变异效果与门槛 |
| --- | --- |
| ![Native mutation unlock — © Hublot_Cheung](docs/screenshots/v51-mutations-en.png) | ![实际变异选择 — © Hublot_Cheung](docs/screenshots/v51-mutations-zh-CN.png) |

| English · native sanctuary entry | 简体中文 · 药瓶与重生 |
| --- | --- |
| ![Connected branch — © Hublot_Cheung](docs/screenshots/v51-sanctuary-en.png) | ![Settlement — © Hublot_Cheung](docs/screenshots/v51-rebirth-zh-CN.png) |

| Voices · railway relay | Water · restored pipes |
| --- | --- |
| ![Chapter II — © Hublot_Cheung](docs/screenshots/v51-chapter-2-en.png) | ![Chapter III — © Hublot_Cheung](docs/screenshots/v51-chapter-3-en.png) |

| English · phone viewport | 简体中文 · 手机成长界面 |
| --- | --- |
| ![Touch emulation — © Hublot_Cheung](docs/screenshots/v51-mobile-en.png) | ![竖屏成长 — © Hublot_Cheung](docs/screenshots/v51-mobile-build-zh-CN.png) |

| English · in-field touch editor | 简体中文 · 画内拖动与透明度 |
| --- | --- |
| ![Drag controls and set opacity — © Hublot_Cheung](docs/screenshots/v51-touch-edit-en.png) | ![拖动按键与调节透明度 — © Hublot_Cheung](docs/screenshots/v51-touch-edit-zh-CN.png) |

Entry, relay, build and sanctuary images come from native title/keyboard/HUD
controls with no teleports or inventory grants. Flask, field-forge, death and
later-chapter images use explicitly marked conditional fixtures.
Phone images use 390 × 844 browser touch emulation; the new build/flask buttons
are checked at 44px height. This is not physical-device certification.
See the [before/after player audit](docs/PLAYER-EXPERIENCE-AUDIT.md),
[5.1 release notes](docs/UPGRADE-5.1.md) and
[recorded native evidence](docs/player-experience-evidence.json) and
[published three-language verification](docs/public-release-evidence-5.1.json).

## Features introduced in 5.0

Play the original four-chapter campaign or start a **seeded expedition**.
Share a seed, choose **Ember cell 0–4**, collect guaranteed resources, find
optional Vine/Ram routes and recover your run after a reload.

- **Combat:** roll, lantern parry and reflected shots; six weapons, two skills,
  three scroll schools and three mutation slots. Attacks have windup, active and
  recovery phases; stronger impacts add hitstop and clear critical feedback.
- **Progression:** earn embers at settlement, unlock equipment pools and runes
  at the furnace, upgrade healing, and retain permanent progress across deaths.
  Version-2 run snapshots migrate older saves without reclaiming earned items.
- **Encounters:** eight enemy archetypes, five elite affixes, readable attack
  warnings, cell-scaled Bosses and optional 30-second/three-kill cursed chests.
  Cell 4 removes map healing; successful cursed rewards persist exactly once.
- **Presentation and mobile:** eight running frames, staged attack/hurt poses,
  additive lamp lighting and synthesized combat sounds; 30/60 FPS limits,
  three quality presets, particle density and scanlines. Touch targets keep
  44px size and 8px gaps. Portrait More holds skills, run and interaction.
- **Optional assistance:** aim assistance faces a nearby visible enemy only
  when you attack. It defaults off. Local playtest logging also defaults off,
  stores up to 200 allow-listed events on this device and never uploads them
  automatically. You can export, erase or disable it in Settings.

| English · seeded expedition | English · equipment and scrolls |
| --- | --- |
| ![Seeded route — © Hublot_Cheung](docs/screenshots/v5-expedition-en.png) | ![Build choices — © Hublot_Cheung](docs/screenshots/v5-equipment-en.png) |

| English · seed and difficulty | English · performance settings |
| --- | --- |
| ![Expedition setup — © Hublot_Cheung](docs/screenshots/v5-seed-en.png) | ![Settings — © Hublot_Cheung](docs/screenshots/settings-en.png) |

| English · mutations | English · opt-in local playtest log |
| --- | --- |
| ![Mutation choices — © Hublot_Cheung](docs/screenshots/v5-mutations-en.png) | ![Local data controls — © Hublot_Cheung](docs/screenshots/v5-local-data-en.png) |

Screenshots show rendered game views; some positions and scroll inventories
are staged to show details. See the [5.0 release notes](docs/UPGRADE-5.0.md),
[implementation ledger](docs/v5-implementation.md), [balance workbench](balance/README.md)
and [device matrix](docs/QA-DEVICE-MATRIX.md).

## New in 4.1: drop through platforms

Hold **`S` or `↓` and press `Space`** to drop through any fixed, horizontal/vertical moving, or crumble platform. Controller players use **down + Jump**; touch players pull the joystick down and tap **Jump**. Release Jump and press it again to descend another layer.

Only the platform currently supporting Auren is ignored until the character clears it. Lower platforms still catch you, solid terrain stays solid, and hazards/creatures remain active. Holding the chord does not repeatedly drop or queue an upward jump; ordinary jumps and crouching remain available.

These screenshots show actual keyboard-controlled drops from a fixed platform, using controlled starting positions.

| English · before dropping | English · downward traversal |
| --- | --- |
| ![On the platform — © Hublot_Cheung](docs/screenshots/drop-ready-en.png) | ![Drop through platform — © Hublot_Cheung](docs/screenshots/drop-through-en.png) |

| 简体中文 · 下跳前 | 简体中文 · 向下穿过平台 |
| --- | --- |
| ![平台上站立 — © Hublot_Cheung](docs/screenshots/drop-ready-zh-CN.png) | ![组合键下跳 — © Hublot_Cheung](docs/screenshots/drop-through-zh-CN.png) |

## One ember. Four promises.

Meet **Auren / 余晖 / 餘暉**, an ember courier who repairs lamps for scattered settlements. Four wardens sealed the Lantern Accord to protect their reserves. Reconnect warmth, voices and clean water, then share the last ember: the settlements send a thousand back.

| Chapter | World & promise | Warden |
| --- | --- | --- |
| I · Warmth | Rust-red foundries; restore heat to workers’ homes | Kilnback, a furnace beetle |
| II · Voices | Cold elevated rails; reconnect separated families | Switchblade, a signal sentinel |
| III · Water | Jade spores and poisoned marshland; restore the shared filter | Mire Choir, a fungal root colony |
| IV · Trust | Violet dawn at the Vigil Spire; open the network to everyone | Ash Warden, a three-phase guardian |

Each chapter has its own story, scenery, creature variants, warden choreography and synthesized musical theme. Original procedural pixel art and audio require no downloaded asset packs.

## Explore above and below

Each chapter now contains **three connected scenes**: its surface route, an upper sanctuary and an underground archive. **12 scenes** include eight tall, 68 × 62-tile branches with switchback platforms, lantern routes, checkpoints and elite encounters. Enter luminous archways with `E`, the controller’s north face button, or touch Interact. The sanctuary rises from its foot; the mirrored archive descends toward its return passage.

Health, acquired powers, defeated enemies and puzzle progress carry through passages during the current expedition. Journal progress, fragments, discovered rooms and explored regions persist across reloads. Fixed campaign reloads begin a fresh attempt. Seeded expeditions persist the run, build, scene resources and position; resuming requires an explicit action.

Open the **Lantern Atlas** with `Q` or the map icon. At **100%**, inspect scene connections; at **150%**, inspect discovered terrain; at **200–300%**, inspect guardians, mechanisms and collectible markers. Select scene tabs and scroll/pan the map. Unvisited regions retain fog, and chapter/world exploration percentages are saved.

## Collect stories, not markers

- **36 memory fragments → 12 complete memories.** Defeat distinct, crowned **Echo Keepers** with three health and a telegraphed lunge. Each memory needs one fragment from each of its chapter’s three scenes. Fragments remain at the keeper’s home ledge until recovered. Roman numeral memory markers have been removed.
- **8 relics.** Climb or descend lantern routes, activate three lamps in order, then hold Interact for **1.2 seconds** near the relic. A wrong lamp resets the order; releasing or moving away interrupts restoration. Proximity reveals orbiting motes and threads; restoration produces layered rings and metal sparks.
- **4 warden seals.** Defeat the warden and interact with its physical drop before leaving. Constellation lines, orbiting sparks and the seal’s own image animate its recovery.
- **24 distinct collectible designs.** Every complete memory, relic and seal has a lore-specific silhouette shared by its world sprite and journal portrait. Fragments carry their memory’s artwork.
- **19 illustrated codex entries** cover Auren, creatures, wardens, collectibles and powers.

The journal tracks partial memories and unique collections without duplicate rewards. Earlier saves retain their collected items and already-earned achievements.

## 17 achievements with longer goals

Complete all memories/relics/seals, gather **180 unique shards**, defeat **150 creatures**, earn **20 crouching kills** and **20 kills under the aegis**, or clear a chapter without damage or death. New challenges include:

| Challenge | Requirement |
| --- | --- |
| Echo hunter | Defeat 18 distinct Echo Keepers |
| Echo master | Recover all 36 distinct fragments |
| Wayfarer | Visit all 12 scenes |
| Cartographer | Explore at least 80% of the world |
| Untouched | Defeat every chapter’s warden without taking damage during its fight |
| Courier | Clear three distinct chapters within six minutes each, without dying |
| Full Accord | All memories, relics, seals and scenes |

Legacy unlocks are not revoked; the revised thresholds govern new unlocks.

## Mobile controls and display

Touch controls appear automatically on touch devices, or can be forced on/off in Settings. In the **Settings control area**, drag the joystick or any button to move it; tap it and drag its **gold corner handle** to change its **44–150px diameter**. The selected control's name and diameter update live. Changes save on release; canceled touches discard the pending change. Position and diameter are adjusted directly on the controls.

Tap **✥ in the HUD**, or **Adjust controls in Settings**, for the full editor, which uses the same drag and gold-handle gestures. **Right hand / Left hand** presets mirror the arrangement; **30–100% opacity** previews immediately. **Save** persists the draft; **Cancel / Esc** discards it. Returning from Settings keeps the game paused. Small screens adapt spacing without overwriting requested dimensions. Both editors have removed position/diameter sliders and coordinate forms. Focus a gold handle and use arrow keys for accessible resizing.

Multi-touch supports moving and jumping/firing together. Pull the joystick down to crouch. Pointer capture and cancel handling release held input when pausing, switching scenes or losing focus. HUD buttons open pause, journal and map.

The game preserves its **16:9 canvas aspect ratio** on every viewport. Landscape uses letterboxing when necessary; portrait reserves space below the game for touch controls. Menus scroll on small screens. Touch controls can be moved to match your grip.

## Combat & controls

Stomping creatures has a **24%** chance to drop unlimited shooting and a **12%** chance to drop **10 seconds** of invincibility; the remaining 64% drops neither. Powers carry between submaps but reset after death or chapter change. Every projectile that hits an awake warden deals damage. Crouching reduces Auren’s collision body and lowers the muzzle to reach short enemies.

| Action | Keyboard | Controller / touch |
| --- | --- | --- |
| Move | `← →` / `A D` | Stick / D-pad / touch joystick |
| Jump | `Space` / `Z W ↑` | South face button / Jump |
| Run | `Shift` / `X` | Right shoulder / Run |
| Attack / fire acquired power | `J` / `C` | West face / Attack |
| Roll | `K` / `L` | East face / Roll |
| Parry with lantern charm | `F` | Left shoulder / Guard |
| Skills I / II | `U` / `I` | LT / RT / Skills |
| Equipment / scrolls / mutations | `B` | R3 / HUD build button |
| Switch active weapon | `V` | HUD switch button / Equipment |
| Carried expedition flask | `R` | L3 / HUD flask button |
| Crouch | Hold `↓` / `S` on ground | Stick down / D-pad down / joystick down |
| Drop through platform | Hold `S` / `↓` + press `Space` | Down + Jump / joystick down + Jump |
| Passage, lamp, seal; hold to restore relic | `E` | North face button / Interact |
| Map | `Q` | Pause → Atlas / HUD map |
| Pause | `Esc` / `P` | Menu / + / Options / HUD pause |
| Journal | `Tab` | View / − / Share / HUD journal |

Standard-mapped Xbox, Nintendo and PlayStation controllers support menu navigation and disconnect-to-pause. Mappings depend on browser, OS and adapters. Audio starts after a user gesture. Music/effects have separate wet/dry paths, and switching tracks disconnects the previous music bus.

## English detail screenshots

Actual rendered game views. Combat, journal and collection captures use staged QA states; the images are not concept art.

| Upper sanctuary & Echo Keeper | Underground archive |
| --- | --- |
| ![Upper scene — © Hublot_Cheung](docs/screenshots/upper-en.png) | ![Archive scene — © Hublot_Cheung](docs/screenshots/depths-en.png) |

| Connections overview | Terrain & mechanism detail |
| --- | --- |
| ![Atlas overview — © Hublot_Cheung](docs/screenshots/atlas-en.png) | ![Atlas detail — © Hublot_Cheung](docs/screenshots/atlas-detail-en.png) |

| Relic restoration effects | Unique collectible journal |
| --- | --- |
| ![Relic effects — © Hublot_Cheung](docs/screenshots/collection-en.png) | ![Journal — © Hublot_Cheung](docs/screenshots/journal-en.png) |

| Kilnback | Switchblade |
| --- | --- |
| ![Kilnback — © Hublot_Cheung](docs/screenshots/warden-1-en.png) | ![Switchblade — © Hublot_Cheung](docs/screenshots/warden-2-en.png) |

| Mire Choir | Ash Warden |
| --- | --- |
| ![Mire Choir — © Hublot_Cheung](docs/screenshots/warden-3-en.png) | ![Ash Warden — © Hublot_Cheung](docs/screenshots/boss-en.png) |

![Landscape touch gameplay — © Hublot_Cheung](docs/screenshots/mobile-landscape-en.png)

| Portrait gameplay | Independent control layout |
| --- | --- |
| ![Portrait — © Hublot_Cheung](docs/screenshots/mobile-portrait-en.png) | ![Touch settings — © Hublot_Cheung](docs/screenshots/touch-layout-en.png) |

| English · layout editor in landscape | 简体中文 · 横屏布局编辑 |
|---|---|
| ![Landscape editor — © Hublot_Cheung](docs/screenshots/v51-touch-edit-landscape-en.png) | ![横屏布局编辑 — © Hublot_Cheung](docs/screenshots/v51-touch-edit-landscape-zh-CN.png) |

| English · draggable settings preview | 简体中文 · 可拖动预览 |
|---|---|
| ![Draggable preview — © Hublot_Cheung](docs/screenshots/v51-touch-settings-en.png) | ![可拖动预览 — © Hublot_Cheung](docs/screenshots/v51-touch-settings-zh-CN.png) |

## Run, verify & publish

```bash
npm ci
npm run dev             # localhost:5173
npm run build           # TypeScript, production build, attribution
npm run preview         # localhost:4173
npm run test:core        # progression, migration, localized keys, map structure
npm run test:unit        # all 23 pure/static suites (run build first)
npm run test:browser-suite # complete 19-suite browser release regression
npm run test:debug-browser # development-only tools; dev server must be running
npm run test:browser     # movement, powers, controllers, four bosses, UI
npm run test:audio       # music switching and wet/dry bus isolation
npm run test:accord-native # title → reward → warden → death → purchase → retry → curse success
npm run test:accord-full   # four chapters → victory → earned Vine/Ram exploration
npm run test:accord-art    # all 522 uploaded PNGs loaded at their intended dimensions
npm run test:expedition  # fragments, passages, relics, mobile input and fit
npm run test:traversal   # keyboard staircase climbs and real guardian shots
npm run test:drop        # both chords, moving/crumble/stacked platforms, ground
npm run screenshots     # bilingual documentation screenshots
npm run screenshots:v5  # bilingual seeded/build/performance details
npm run test:art-silhouettes # native art regression + current EN/CN captures
npm run test:fix-522     # coin height, airborne melee and mobile title layouts
npm run test:overhaul-60 # loadout dock, scaffolded rooms, captions and the route map
npm run test:notifications # pickup feedback, mobile bounds, timers and pause history
npm run watermark      # PNG metadata and ownership manifests
npm run deploy          # requires authorized GitHub repository credentials
```

Set `CHROME_PATH` to your Chrome executable and `GAME_URL` to another test target. Tests use isolated browser profiles. English, Simplified Chinese and Traditional Chinese support URL parameters and live language switching. Saves are local to the browser/origin.

Verification includes controlled combat/collection scenarios, real keyboard traversal and Chrome multi-touch emulation at **844 × 390, 390 × 844, 768 × 1024 and 667 × 375**. This is not an unassisted full-game clear, real-phone performance certification, or physical-controller certification.

See [5.2 integration](docs/UPGRADE-5.2.md), [5.1 player verification](docs/UPGRADE-5.1.md), [5.0](docs/UPGRADE-5.0.md), [4.1](docs/UPGRADE-4.1.md), [4.0](docs/UPGRADE-4.0.md), [3.0](docs/UPGRADE-3.0.md) and [2.0](docs/UPGRADE-2.0.md). The remote quality workflow remains a validated template because the connected credential lacks `workflow` scope. Physical device/controller certification remains open; see the [device matrix](docs/QA-DEVICE-MATRIX.md) and [native packaging assessment](docs/NATIVE-PACKAGING-ASSESSMENT.md).

## Design references

Public references informed pacing and interaction principles; their assets and game code were not copied.

- [Phaser](https://phaser.io/) — MIT-licensed runtime.
- [Celeste public source](https://github.com/NoelFB/Celeste) and [The Shaggy Dev](https://shaggydev.com/2022/06/29/platformer-tips/) — forgiving jumps, buffering and variable height.
- [Xbox: Ori Definitive Edition](https://news.xbox.com/en-us/2016/03/09/ori-blind-forest-definitive-edition-launch-trailer/) — new areas with distinct visuals/mechanics; informed vertical exploration and scene identity.
- [Dead Cells official site](https://dead-cells.com/) — branching routes and secrets; informed optional routes and elite-gated rewards.
- [Playdigious: Dead Cells](https://playdigious.com/games/dead-cells/) — mobile adaptation reference; informed independently adjustable controls.

## 简体中文

**《烬醒 6.0.0》**：界面、关卡与地图全面升级。本次先写下总体提示词再实施，
全文见 [6.0 升级提示词与执行记录](docs/DIRECTIVE-6.0.md)。

- **装备坞**：底部文字墙改为四个图标格（近战、远程、两个技能），带按键角标、
  冷却遮罩与当前武器高亮；流派、药瓶、构筑、焰芯与护佑收进小胶囊。
- **有体量的房间**：每段栈桥都有深色底边与脚手架立杆，新增第二道光柱和更清晰的
  前景剪影层。
- **说明文字不再像调试标签**：场景文字去掉黑底框，改为描边小字；房间名只在
  靠近时淡入。
- **按角色丰富房间**：入口瞭望阶梯、三层栈桥战斗房、带灯雨棚的商店、灯火休息室、
  Boss 房两角高台与出口灯台。地面主线、端口、存档 ID 均未改变。
- **远征路线图**：地图总览按顺序显示房间、角色图标、已到访 / 当前 / 未到访状态
  与两条可选支线。

| 中文 · 战斗房间 | 中文 · 路线图 |
| --- | --- |
| ![三层栈桥战斗房间与装备坞 — © Hublot_Cheung](docs/screenshots/overhaul-60-expedition-zh-CN.png) | ![远征路线图 — © Hublot_Cheung](docs/screenshots/overhaul-60-route-zh-CN.png) |

相机距离、战斗数值与东西向房间链本次未调整，已知限制同样记录在提示词文档中。

**《烬醒 5.2.4》**：重新设计标题页。桌面和手机横屏采用左右分栏，手机竖屏
采用上下排布；主要旅途入口、灯炉与收藏入口、底部辅助菜单分层展示。
「制作名单」与「操作」不再挤在一起；键盘、触屏与手柄说明点击展开，内容
按顺序向下排列。保留暖金与灰烬的视觉风格，减少首屏文字密度与重复版权标记。
有存档时显示继续入口，矮窗口允许滚动，按键点击区域保持至少 44×44px。

已检查三种语言、13 种窗口尺寸及两种存档状态，共 78 组布局，并验证制作名单、
设置、关于、手记、章节、灯炉的打开与返回。详见
[5.2.4 设计与验证记录](docs/UPGRADE-5.2.4.md)。

![中文桌面标题页 — © Hublot_Cheung](docs/screenshots/title-524-desktop-zh-CN.png)

保留 **5.2.3** 的拾取修复：武器、护盾、卷轴的拾取提示改为屏幕顶部单行短提示，
高度固定 26px；连续相同提示合并计数，新提示替换旧提示，不再在地图下方堆叠。
提示最多约 2.6 秒后消失，不拦截触控。暂停菜单的「最近提示」可补看当前会话
最近 12 条完整说明，返回标题页时清空。支持英文、简体和繁体中文。
详见 [5.2.3 修复与验证记录](docs/UPGRADE-5.2.3.md)。

| 中文 · 横屏拾取提示 | 中文 · 竖屏拾取提示 |
| --- | --- |
| ![横屏顶部提示 — © Hublot_Cheung](docs/screenshots/notification-landscape-zh-CN.png) | ![竖屏顶部提示 — © Hublot_Cheung](docs/screenshots/notification-portrait-zh-CN.png) |

保留 **5.2.2** 的移动端修复：金币不再悬在跳跃弧线之外，
开阔区域统一回落到落脚面上方约两格；跳跃中上升与下落阶段的挥击都会按实际
刀光范围命中，同时用瓦片连线检查避免隔层攻击；手机标题页重排语言、菜单、
版权与 HUD，并加强背景遮罩，消除菜单背后的硬边画布块。已在 320×568、
360×640、375×667、390×844 和 844×390 验证。5.2.1 的透明武器与空提示修复保留。
详见 [5.2.2 修复记录](docs/UPGRADE-5.2.2.md)。

| 中文 · 手机首页 | 中文 · 金币高度 |
| --- | --- |
| ![移动端标题页不再重叠 — © Hublot_Cheung](docs/screenshots/fix-522-title-mobile-zh-CN.png) | ![金币回到可拾取高度 — © Hublot_Cheung](docs/screenshots/fix-522-coins-zh-CN.png) |


送火人「余晖」在四个主题章节中重新连接温暖、回声、清水与信任。

本次将远征串成可重复的灯路流程：修复灯网取得碎片，清理巡逻后在绿灯补给箱
三选一，用新装备或成长迎战下一处敌人，消耗本局碎片锻造或恢复，击败守望者并
回收印记进入下一章。失败后结算余烬；永久解锁的武器进入下次出发背包，符文
用于进入有实际卷轴奖励的密室。`V` 或 HUD 可直接切换武器。

附件素材经过检查后实际接入；天空透明度、敌人动画和补给箱状态补充了适配美术。
正常游玩证据、调试测试以及未完成项分别记录在
[5.2 体验审计](docs/ACCORD-INTEGRATION.md)。本轮重点为种子远征，
固定战役仍保留原有叙事与探索结构。

| 中文 · 新版灯网修复 | 中文 · 新版成长界面 |
| --- | --- |
| ![灯网新生 — © Hublot_Cheung](docs/screenshots/v51-relay-zh-CN.png) | ![真实卷轴成长 — © Hublot_Cheung](docs/screenshots/v51-build-zh-CN.png) |

新增种子远征、翻滚招架、六种武器与两项技能、三系卷轴与变异、符文门、
余烬永久解锁和可恢复存档。八类敌人、五种词缀、五档灯烬等级与诅咒宝箱
扩展战斗；画质、30/60 FPS、粒子和触控布局可调整。辅助瞄准与本地试玩
记录默认关闭，记录仅存本机，可导出或删除。

| 中文 · 种子远征 | 中文 · 装备与卷轴 |
| --- | --- |
| ![远征路线 — © Hublot_Cheung](docs/screenshots/v5-expedition-zh-CN.png) | ![构筑选择 — © Hublot_Cheung](docs/screenshots/v5-equipment-zh-CN.png) |

| 中文 · 种子与等级 | 中文 · 性能设置 |
| --- | --- |
| ![远征设置 — © Hublot_Cheung](docs/screenshots/v5-seed-zh-CN.png) | ![设置 — © Hublot_Cheung](docs/screenshots/settings-zh-CN.png) |

| 中文 · 变异 | 中文 · 可选本地试玩记录 |
| --- | --- |
| ![变异选择 — © Hublot_Cheung](docs/screenshots/v5-mutations-zh-CN.png) | ![本地数据设置 — © Hublot_Cheung](docs/screenshots/v5-local-data-zh-CN.png) |

**新增平台下跳：按住 `S` 或 `↓`，再按空格。** 固定、横向/纵向移动及碎裂平台均支持；手柄使用方向下 + 跳跃，手机使用摇杆下推 + 跳跃。只穿过当前脚下平台，下方平台仍能正常接住角色，实体地面保持碰撞。持续按住不会连续穿层，松开跳跃再按可继续下跳。

- **17 项成就**：新增全碎片、精英讨伐、全部场景、80% 探索、四 Boss 战无伤与三章速通等挑战；提高碎片、击杀和能力类目标。旧成就保留。
- **手机触控**：虚拟摇杆及跳跃、攻击、翻滚、招架、技能、交互和奔跑支持多点触控；热区至少 44px、间距至少 8px，竖屏“更多”收纳额外操作。点 HUD 的 **✥** 可暂停并直接在画面上拖动任意按键避开战斗区域，同一工具条可把按键透明度调至 **30%–100%**；布局与透明度保存在本机，也可在设置中精确调整大小和位置并恢复默认。
- **画面不拉伸**：保持 16:9 比例；横屏按比例留边，竖屏为操作区留出空间；小屏菜单可滚动。
- **12 个互通场景**：每章地表、上层圣所、地下档案；八张高纵深子地图支持攀爬、下降和环形返程。切换场景保留本次探险的生命、能力和机关状态。
- **地图分级缩放**：100% 看场景关系，150% 看地形，200–300% 看守卫和机关；分区切换、迷雾、探索度及回收标记。
- **36 块记忆碎片合成 12 份记忆**：击败拥有三格生命和蓄力突进的独特精英守卫，每份记忆需收齐本章三个场景的碎片；移除突兀的罗马数字标记。
- **8 件遗物**：依次点亮灯具，再靠近按住交互 1.2 秒修复；增加靠近微光、环绕轨迹和修复粒子。**4 枚印记**增加星座连线与独特图像吸收动画。
- **24 件收藏物各有独立形象**，世界内和手记使用一致的专属美术；图鉴扩展至 19 条目。
- 保留四章专属音乐、主题 Boss、多语言、无限射击能力、限时无敌、下蹲射击和标准映射手柄支持。

参考 steel-frontier 优化触屏布局：游玩中点 **✥** 或从设置页进入编辑器，
拖动按键调整位置，点选后拖动**金色缩放手柄**调整 **44–150px** 直径，切换左右手预设，
实时预览 **30%–100%** 透明度。点“保存”才写入本机，“取消”或 Esc 放弃全部
草稿修改。设置页直接拖动摇杆／按键改位置，点选后拖动金色手柄改大小，松手保存；
位置和大小滑杆及高级坐标表单已移除。从设置进入完整编辑器后返回，游戏仍保持暂停。

测试已覆盖 Chrome 手机尺寸与原生多点触控模拟；实体手机、USB/蓝牙手柄仍需实机体验验证。

### 中文游戏细节截图

| 上层圣所与精英守卫 | 地下档案 |
| --- | --- |
| ![圣所 — © Hublot_Cheung](docs/screenshots/upper-zh-CN.png) | ![档案 — © Hublot_Cheung](docs/screenshots/depths-zh-CN.png) |

| 分区关系 | 细节地图 |
| --- | --- |
| ![关系地图 — © Hublot_Cheung](docs/screenshots/atlas-zh-CN.png) | ![细节地图 — © Hublot_Cheung](docs/screenshots/atlas-detail-zh-CN.png) |

| 遗物修复 | 独特收藏图鉴 |
| --- | --- |
| ![遗物 — © Hublot_Cheung](docs/screenshots/collection-zh-CN.png) | ![图鉴 — © Hublot_Cheung](docs/screenshots/journal-zh-CN.png) |

![中文手机横屏 — © Hublot_Cheung](docs/screenshots/mobile-landscape-zh-CN.png)

| 手机竖屏 | 键位自定义 |
| --- | --- |
| ![竖屏 — © Hublot_Cheung](docs/screenshots/mobile-portrait-zh-CN.png) | ![键位设置 — © Hublot_Cheung](docs/screenshots/touch-layout-zh-CN.png) |

### 繁體中文

主角「餘暉」重連燈網。5.1 接入遠征支線與分區存檔，增加主動藥瓶、成長快捷
入口、現場熔爐、聚落修復與原創武器美術。入口與支線回程使用真實按鍵驗證。
5.0 引入種子遠征、翻滾招架、武器卷軸變異、永久成長、
可恢復存檔、燈燼等級、詛咒挑戰及效能設定；保留 12 個互通場景、垂直探索、
36 塊記憶碎片與 17 項成就。以 `?lang=zh-TW` 開啟完整繁體中文遊戲。

## Copyright & collaboration / 版权与共同开发

**© 2026 Hublot_Cheung.** Original game content belongs to **Hublot_Cheung**.

- **English:** Non-commercial study, exchange, modification and collaborative development are welcome with attribution, watermarks and license preserved. Commercial use requires prior written permission. Infringement will be pursued.
- **简体中文：** 欢迎保留署名、水印及许可证的非商业学习、交流、修改与共同开发。禁止未经书面许可的商业使用，侵权必究。
- **繁體中文：** 歡迎保留署名、浮水印及授權條款的非商業學習、交流、修改與共同開發。禁止未經書面許可的商業使用，侵權必究。

See [LICENSE](LICENSE). Source files carry attribution, screenshots include visible watermarks and PNG copyright metadata, and `OWNERSHIP.json` records file hashes. The build has its own attribution and manifest. Third-party dependencies retain their own licenses.
