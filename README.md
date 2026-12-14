<!-- © 2026 Hublot_Cheung · Non-commercial study and collaborative development only. -->
# CINDERWAKE · 烬醒

**4.1 — Drop Through the Wasteland · 向下探索荒原**

An original pixel-art wasteland platformer by **Hublot_Cheung**.

[**▶ Play in English**](https://hublotcheung.github.io/cinderwake/?lang=en) · [**简体中文**](https://hublotcheung.github.io/cinderwake/?lang=zh-CN) · [**繁體中文**](https://hublotcheung.github.io/cinderwake/?lang=zh-TW)

![English title — © Hublot_Cheung](docs/screenshots/title-en.png)

`Phaser 3` · `TypeScript` · `Vite` · keyboard · standard-mapped controllers · mobile multi-touch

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

Health, acquired powers, defeated enemies and puzzle progress carry through passages during the current expedition. Journal progress, fragments, discovered rooms and explored regions persist across reloads. Reloading starts a fresh run, not an exact scene-position checkpoint.

Open the **Lantern Atlas** with `Q` or the map icon. At **100%**, inspect scene connections; at **150%**, inspect discovered terrain; at **200–300%**, inspect guardians, mechanisms and collectible markers. Select scene tabs and scroll/pan the map. Unvisited regions retain fog, and chapter/world exploration percentages are saved.

## Collect stories, not markers

- **36 memory fragments → 12 complete memories.** Defeat distinct, crowned **Echo Keepers** with three health and a telegraphed lunge. Each memory needs one fragment from each of its chapter’s three scenes. Fragments remain at the keeper’s home ledge until recovered. Roman numeral memory markers have been removed.
- **8 relics.** Climb or descend lantern routes, activate three lamps in order, then hold Interact for **1.2 seconds** near the relic. A wrong lamp resets the order; releasing or moving away interrupts restoration. Proximity reveals orbiting motes and threads; restoration produces layered rings and metal sparks.
- **4 warden seals.** Defeat the warden and interact with its physical drop before leaving. Constellation lines, orbiting sparks and the seal’s own image animate its recovery.
- **24 distinct collectible designs.** Every complete memory, relic and seal has a lore-specific silhouette shared by its world sprite and journal portrait. Fragments carry their memory’s artwork.
- **15 illustrated codex entries** cover Auren, creatures, wardens, collectibles and powers.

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

Touch controls appear automatically on touch devices, or can be forced on/off in Settings. The **joystick and Jump, Fire, Interact and Run buttons each have independent size, horizontal position and vertical position sliders**, a layout preview and reset. Preferences persist locally.

Multi-touch supports moving and jumping/firing together. Pull the joystick down to crouch. Pointer capture and cancel handling release held input when pausing, switching scenes or losing focus. HUD buttons open pause, journal and map.

The game preserves its **16:9 canvas aspect ratio** on every viewport. Landscape uses letterboxing when necessary; portrait reserves space below the game for touch controls. Menus scroll on small screens. Touch controls can be moved to match your grip.

## Combat & controls

Stomping creatures has a **24%** chance to drop unlimited shooting and a **12%** chance to drop **10 seconds** of invincibility; the remaining 64% drops neither. Powers carry between submaps but reset after death or chapter change. Every projectile that hits an awake warden deals damage. Crouching reduces Auren’s collision body and lowers the muzzle to reach short enemies.

| Action | Keyboard | Controller / touch |
| --- | --- | --- |
| Move | `← →` / `A D` | Stick / D-pad / touch joystick |
| Jump | `Space` / `Z K W ↑` | South face button / Jump |
| Run | `Shift` / `X` | East face / right shoulder / Run |
| Fire acquired power | `J` / `C` | West face / left shoulder / Fire |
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

## Run, verify & publish

```bash
npm ci
npm run dev             # localhost:5173
npm run build           # TypeScript, production build, attribution
npm run preview         # localhost:4173
npm run test:core        # progression, migration, localized keys, map structure
npm run test:browser     # movement, powers, controllers, four bosses, UI
npm run test:audio       # music switching and wet/dry bus isolation
npm run test:expedition  # fragments, passages, relics, mobile input and fit
npm run test:traversal   # keyboard staircase climbs and real guardian shots
npm run test:drop        # both chords, moving/crumble/stacked platforms, ground
npm run screenshots     # bilingual documentation screenshots
npm run watermark      # PNG metadata and ownership manifests
npm run deploy          # requires authorized GitHub repository credentials
```

Set `CHROME_PATH` to your Chrome executable and `GAME_URL` to another test target. Tests use isolated browser profiles. English, Simplified Chinese and Traditional Chinese support URL parameters and live language switching. Saves are local to the browser/origin.

Verification includes controlled combat/collection scenarios, real keyboard traversal and Chrome multi-touch emulation at **844 × 390, 390 × 844, 768 × 1024 and 667 × 375**. This is not an unassisted full-game clear, real-phone performance certification, or physical-controller certification.

See [4.1 implementation and verification](docs/UPGRADE-4.1.md), [4.0](docs/UPGRADE-4.0.md), [3.0](docs/UPGRADE-3.0.md) and [2.0](docs/UPGRADE-2.0.md).

## Design references

Public references informed pacing and interaction principles; their assets and game code were not copied.

- [Phaser](https://phaser.io/) — MIT-licensed runtime.
- [Celeste public source](https://github.com/NoelFB/Celeste) and [The Shaggy Dev](https://shaggydev.com/2022/06/29/platformer-tips/) — forgiving jumps, buffering and variable height.
- [Xbox: Ori Definitive Edition](https://news.xbox.com/en-us/2016/03/09/ori-blind-forest-definitive-edition-launch-trailer/) — new areas with distinct visuals/mechanics; informed vertical exploration and scene identity.
- [Dead Cells official site](https://dead-cells.com/) — branching routes and secrets; informed optional routes and elite-gated rewards.
- [Playdigious: Dead Cells](https://playdigious.com/games/dead-cells/) — mobile adaptation reference; informed independently adjustable controls.

## 简体中文

**《烬醒 4.1》**：送火人「余晖」在四个主题章节中重新连接温暖、回声、清水与信任。

**新增平台下跳：按住 `S` 或 `↓`，再按空格。** 固定、横向/纵向移动及碎裂平台均支持；手柄使用方向下 + 跳跃，手机使用摇杆下推 + 跳跃。只穿过当前脚下平台，下方平台仍能正常接住角色，实体地面保持碰撞。持续按住不会连续穿层，松开跳跃再按可继续下跳。

- **17 项成就**：新增全碎片、精英讨伐、全部场景、80% 探索、四 Boss 战无伤与三章速通等挑战；提高碎片、击杀和能力类目标。旧成就保留。
- **手机触控**：虚拟摇杆及跳跃、攻击、交互、奔跑四个按键支持多点触控；设置中逐个调整大小与横纵位置，预览、保存和恢复默认。摇杆向下可下蹲。
- **画面不拉伸**：保持 16:9 比例；横屏按比例留边，竖屏为操作区留出空间；小屏菜单可滚动。
- **12 个互通场景**：每章地表、上层圣所、地下档案；八张高纵深子地图支持攀爬、下降和环形返程。切换场景保留本次探险的生命、能力和机关状态。
- **地图分级缩放**：100% 看场景关系，150% 看地形，200–300% 看守卫和机关；分区切换、迷雾、探索度及回收标记。
- **36 块记忆碎片合成 12 份记忆**：击败拥有三格生命和蓄力突进的独特精英守卫，每份记忆需收齐本章三个场景的碎片；移除突兀的罗马数字标记。
- **8 件遗物**：依次点亮灯具，再靠近按住交互 1.2 秒修复；增加靠近微光、环绕轨迹和修复粒子。**4 枚印记**增加星座连线与独特图像吸收动画。
- **24 件收藏物各有独立形象**，世界内和手记使用一致的专属美术；图鉴扩展至 15 条目。
- 保留四章专属音乐、主题 Boss、多语言、无限射击能力、限时无敌、下蹲射击和标准映射手柄支持。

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

主角「餘暉」重連燈網。4.0 新增 12 個互通場景、垂直探索、36 塊記憶碎片、獨特收藏造型與 17 項成就；支援手機多點觸控、自訂按鍵位置大小與等比例畫面。以 `?lang=zh-TW` 開啟完整繁體中文遊戲。

## Copyright & collaboration / 版权与共同开发

**© 2026 Hublot_Cheung.** Original game content belongs to **Hublot_Cheung**.

- **English:** Non-commercial study, exchange, modification and collaborative development are welcome with attribution, watermarks and license preserved. Commercial use requires prior written permission. Infringement will be pursued.
- **简体中文：** 欢迎保留署名、水印及许可证的非商业学习、交流、修改与共同开发。禁止未经书面许可的商业使用，侵权必究。
- **繁體中文：** 歡迎保留署名、浮水印及授權條款的非商業學習、交流、修改與共同開發。禁止未經書面許可的商業使用，侵權必究。

See [LICENSE](LICENSE). Source files carry attribution, screenshots include visible watermarks and PNG copyright metadata, and `OWNERSHIP.json` records file hashes. The build has its own attribution and manifest. Third-party dependencies retain their own licenses.
