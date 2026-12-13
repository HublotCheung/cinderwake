<!-- © 2026 Hublot_Cheung · Non-commercial study and collaborative development only. -->
<div align="center">

# CINDERWAKE · 烬醒
**3.0 — The Lantern Atlas / 灯网探索**

An original pixel-art wasteland platformer by **Hublot_Cheung**

[**▶ Play in English**](https://hublotcheung.github.io/cinderwake/?lang=en) · [**简体中文**](https://hublotcheung.github.io/cinderwake/?lang=zh-CN) · [**繁體中文**](https://hublotcheung.github.io/cinderwake/?lang=zh-TW)

![CINDERWAKE 3.0 English title — © Hublot_Cheung](docs/screenshots/title-en.png)

`Phaser 3` · `TypeScript` · `Vite` · keyboard & standard-mapped controllers

</div>

## One ember. Four promises.

Meet **Auren / 余晖 / 餘暉**, an ember courier who repairs lamps for the scattered settlements. Four wardens sealed the Lantern Accord to protect their reserves. Auren must reconnect warmth, voices and clean water, then decide what to do with the last flame.

| Chapter | World & story | Warden |
| --- | --- | --- |
| I · Warmth | Rust-red foundries; return stolen heat to workers’ homes | **Kilnback** — furnace beetle, leaps and ground shockwaves |
| II · Voices | Cold teal elevated rails; reconnect separated families | **Switchblade** — signal sentinel, aimed volleys and telegraphed charges |
| III · Water | Jade spores and poisoned marshland; restore the shared filter | **Mire Choir** — fungal root colony, summons and spore fans |
| IV · Trust | Violet dawn at the Vigil Spire; open the network to everyone | **Ash Warden** — three phases combining the previous threats |

The finale completes the same story: Auren shares the last ember, and the settlements send a thousand back. Every chapter includes a briefing, a distinct backdrop, a warden, a seal and a story resolution.

## Collection, achievements & codex

- **12 hidden memories:** find a safe ledge near an echo, then hold `E` / the controller’s north face button for 1.4 seconds. Leaving or releasing interrupts resonance. Glass fragments spiral upward when recovered.
- **8 relay relics:** leave the main route, climb an optional upper loop and activate the numbered relays **Ⅰ → Ⅱ → Ⅲ**. A wrong switch resets the sequence. The released mechanism bursts into rotating metal fragments.
- **4 physical warden seals:** defeat a boss, return to its fallen body and interact with the dropped seal. A pillar of light marks recovery; the exit requires that seal.
- Each memory and relic has its own lore; replaying never duplicates an entry. Earlier save IDs remain valid even where items moved.
- **10 achievements:** chapter completion, unique shard collection, complete memories/relics, combat, dropped powers, a deathless chapter and the completed Accord.
- **14 codex entries:** Auren, creatures, four wardens, collectibles and powers. Discover them in the world to reveal their descriptions.
- Open the **Field Journal** from the title, pause menu, HUD, `Tab`, or a controller’s View / − / Share button. Progress persists in the browser, including upgraded v1 saves.

## Explore the Lantern Atlas

Press **Q**, use the map icon or open the Atlas from the pause menu. The game pauses while you inspect chapter maps. Discovered layers reveal terrain, moving routes, checkpoints, memories, relics, wardens and beacons. Unvisited regions stay obscured; recovered items are checked off.

Exploration counts visited regions around authored standing surfaces and moving-platform routes, including optional upper branches. It measures both horizontal and vertical travel, not distance toward the exit. Chapter and world percentages persist independently of completion. Choose a chapter, zoom in and scroll to inspect its routes.

## Combat with earned powers

Auren begins **without a ranged weapon**. Stomp creatures to earn a chance at a power:

| Drop | Chance per creature defeat | Effect |
| --- | --- | --- |
| Ember core | 24% | Unlimited shots until death or chapter change |
| Lantern aegis | 12% | 10 seconds of invincibility; another pickup refreshes it |
| No power | 64% | Continue with movement and stomps |

Drops are mutually exclusive and disappear after a short time if uncollected. Hold fire to shoot every 0.26 seconds. **Every projectile that hits a living, awake warden deals damage**; there is no post-hit projectile immunity or repeated stun reset. Stomps deal three damage and bounce Auren clear. Boss health is 12 / 16 / 18 / 24.

**Crouch with ↓ / S** to shrink Auren’s collision body and fire at low creatures. Down in the air no longer causes a ground pound. The aegis blocks contact, projectiles and damaging pools; bottomless falls still respawn you. Pausing freezes its countdown. The HUD shows `∞` and the remaining invincibility time.

## English screenshots

Captured from the actual game; combat and collection views use staged QA save states.

| Warmth — Kilnback | Voices — Switchblade |
| --- | --- |
| ![Kilnback encounter — © Hublot_Cheung](docs/screenshots/warden-1-en.png) | ![Switchblade encounter — © Hublot_Cheung](docs/screenshots/warden-2-en.png) |

| Water — Mire Choir | Trust — Ash Warden |
| --- | --- |
| ![Mire Choir encounter — © Hublot_Cheung](docs/screenshots/warden-3-en.png) | ![Ash Warden encounter — © Hublot_Cheung](docs/screenshots/boss-en.png) |

| Field journal | Creature & power codex |
| --- | --- |
| ![Collection journal — © Hublot_Cheung](docs/screenshots/journal-en.png) | ![Codex — © Hublot_Cheung](docs/screenshots/codex-en.png) |

| Exploration & power HUD | Achievements |
| --- | --- |
| ![Gameplay — © Hublot_Cheung](docs/screenshots/gameplay-en.png) | ![Achievements — © Hublot_Cheung](docs/screenshots/achievements-en.png) |

| Lantern Atlas · fog & upper routes | Relay vault · collectible detail |
| --- | --- |
| ![Exploration atlas — © Hublot_Cheung](docs/screenshots/atlas-en.png) | ![Relay puzzle — © Hublot_Cheung](docs/screenshots/collection-en.png) |

## Controls

| Action | Keyboard | Xbox | Nintendo standard mapping | PlayStation |
| --- | --- | --- | --- | --- |
| Move | `← →` / `A D` | Stick / D-pad | Stick / D-pad | Stick / D-pad |
| Jump | `Space` / `Z K W ↑` | A | B | × |
| Run | `Shift` / `X` | B / RB | A / R | ○ / R1 |
| Fire acquired shots | `J` / `C` | X / LB | Y / L | □ / L1 |
| Crouch / aim low | Hold `↓` / `S` on ground | Stick down / D-pad down | Same | Same |
| Interact / resonate | `E` (hold for memories) | Y | X | △ |
| Exploration map | `Q` / HUD icon | Pause → Atlas | Same | Same |
| Pause | `Esc` / `P` | Menu | + | Options |
| Journal | `Tab` during play | View | − | Share / Create |
| Menu confirm / back | `Enter` / `Esc` | A / B | A / B | × / ○ |

Controller menu navigation, sliders and disconnect-to-pause are included. Press a controller button after connecting. Browser Gamepad API support and standard mapping are required; adapter/OS mappings can differ. **Synthetic Xbox, Nintendo and PlayStation mappings are tested; physical USB/Bluetooth devices are not hardware-certified.** Audio may need one keyboard press or pointer click due to browser autoplay rules. Touch controls are not included.

## Responsiveness & original art

Input is sampled before a fixed 60 Hz simulation, with short-tap event buffering, 120 ms coyote time, 160 ms jump buffering, variable jump height and stronger acceleration/braking. One-way moving-platform collision and redundant platform carry were corrected. Player hitboxes no longer change with squash effects; impacts use rings, dust, sparks and debris without pausing movement.

All game art and audio are generated locally from original drawing and synthesis code. Each warden has a **112 × 96** sprite and six four-frame animation sets: idle, walk, windup, attack, recovery and collapse. Riveted furnace shells, railway cutters, fungal antlers and a fractured ceremonial halo give the four encounters different silhouettes.

Each chapter also has its own crawler, drone and sentry variants, with different patrol speeds, flight paths and projectile arcs. New surface details include rails, fungi, reeds and spire engravings. Nearby vegetation, banners and chains respond to movement; footsteps release themed particles.

The chapter scores have different melodies, tempos and arrangements: foundry percussion and plucked heat, metallic rail bells, sparse marsh bass and soft sustained tones, and urgent spire arpeggios. Music and effects have separate wet/dry volume paths. Switching tracks disconnects every previous music output, including its reverb; only one scheduler runs. The complete melody cycles now play. Reduced-motion and camera-shake controls are available.

## Run, verify & publish

```bash
npm ci
npm run dev           # http://localhost:5173
npm run build         # dist/
npm run preview       # default port 4173
npm run test:browser  # Chrome; controlled mechanics and UI scenarios
npm run test:core     # drop thresholds, save migration, localization
npm run test:audio    # rapid track switching and wet/dry bus isolation
npm run test:traversal # real keyboard vault climbs, resonance and low shots
npm run screenshots  # staged bilingual documentation captures
npm run watermark    # PNG metadata, provenance manifests, build attribution
npm run deploy        # GitHub Pages branch, requires repository authorization
```

`CHROME_PATH` can specify another Chrome executable. `GAME_URL` changes the test target. `SHOT_DIR` changes the QA screenshot output directory. Browser tests use an isolated temporary profile and do not alter your normal save.

Language URLs: `?lang=en`, `?lang=zh-CN`, `?lang=zh-TW`. Story, journal, objectives, tips, HUD, menus and legal notices support all three. Saves remain on the current browser/origin; clearing site data or using Reset Progress removes them.

The browser suite covers directional jumps, more than twelve consecutive shots, crouching and low muzzle height, shield expiry/pause, controller mappings and menus, map pause/zoom, sequence failures, interrupted resonance, four warden attack loops, consecutive projectile damage, physical seal recovery, chapter completion, collection persistence and trilingual UI. Boss and collection scenarios use controlled positioning and deterministic random rolls. **This is not a claim of an unassisted full-game clear or physical-gamepad testing.**

See [the 3.0 implementation and verification notes](docs/UPGRADE-3.0.md) and [the earlier 2.0 notes](docs/UPGRADE-2.0.md).

## Design references

Movement and level pacing draw on public platformer design references, without copying game code or assets:

- [Phaser](https://phaser.io/) — MIT-licensed runtime.
- [Celeste public source](https://github.com/NoelFB/Celeste) — reference for forgiving jump behavior.
- [The Shaggy Dev: better platformer controls](https://shaggydev.com/2022/06/29/platformer-tips/) — coyote time, buffering and variable jumps.
- [Xbox: Ori and the Blind Forest](https://news.xbox.com/en-us/2015/03/12/games-ori-and-the-blind-forest-is-a-sight-to-behold/) — exploration, layered environments and distinct area mechanics informed the atlas brief. CINDERWAKE uses its own level geometry, map rendering and artwork.

The project uses original procedural assets and the game-art, Phaser and impact-feedback workflows.

## 简体中文

**《烬醒 3.0：灯网探索》**的主角是送火人「**余晖**」。四位看守为保护储备封闭了灯网，余晖踏上旅程，依次找回温暖、回声、清水与信任。终章通过“分享最后一枚余烬”完成主题：把光传下去，光才会留下来。

- 四章独立场景与故事：锈带铸造厂、空骸轨道、烬沼、守望尖塔；每章有不同造型、攻击规律和剧情意义的 Boss。
- 12 份隐藏记忆需要站稳后按住 **E 共鸣 1.4 秒**；8 件遗物需要走攀爬支线，按 **Ⅰ → Ⅱ → Ⅲ** 激活机关；4 枚协议印记由 Boss 实际掉落，需要互动回收。三类收藏分别有回声上升、齿轮碎片与光柱特效。
- 新增 **Q 探索地图**：分层迷雾、已发现目标、回收标记、章节切换、缩放与滚动；章节及全世界探索度自动保存，旧版收藏记录保留。
- **下蹲替代空中下砸**，缩小碰撞体并降低射击高度。击败怪物有 **24% 概率掉落无限射击能力**，**12% 概率掉落 10 秒无敌**。死亡或切换章节后清空能力。Boss 每次有效子弹命中都会扣血，踩踏造成 3 点伤害。
- 修正固定/移动平台的方向起跳、重复平台位移及碰撞体缩放问题；增加短按缓存，改善起步、转向与落地衔接。
- 支持标准映射的 Xbox、任天堂、PlayStation 手柄，包括菜单、设置与断线暂停；实体硬件尚待实测。
- 四位 Boss 重绘为 112 × 96 像素，每位有六组四帧动作；各章小怪拥有独立主题外形与运动参数。地图新增表面细节、靠近摆动与足边粒子。
- 修复音乐混响绕过音量控制以及切歌重叠，各章使用独立旋律、节奏与配器。关于与版权页仅保留原创作品介绍及作者声明。

### 中文游戏细节截图

| 中文标题 | 空骸轨道与技能状态 |
| --- | --- |
| ![中文标题 — © Hublot_Cheung](docs/screenshots/title-zh-CN.png) | ![中文游戏 — © Hublot_Cheung](docs/screenshots/gameplay-zh-CN.png) |

| 炉背兽 | 断轨裁决者 |
| --- | --- |
| ![炉背兽 — © Hublot_Cheung](docs/screenshots/warden-1-zh-CN.png) | ![断轨裁决者 — © Hublot_Cheung](docs/screenshots/warden-2-zh-CN.png) |

| 沼泽合唱 | 灰烬看守 |
| --- | --- |
| ![沼泽合唱 — © Hublot_Cheung](docs/screenshots/warden-3-zh-CN.png) | ![灰烬看守 — © Hublot_Cheung](docs/screenshots/warden-4-zh-CN.png) |

| 荒原手记 | 设置与手柄说明 |
| --- | --- |
| ![收藏手记 — © Hublot_Cheung](docs/screenshots/journal-zh-CN.png) | ![设置 — © Hublot_Cheung](docs/screenshots/settings-zh-CN.png) |

| 灯网探索地图 | 中继谜题与收集物 |
| --- | --- |
| ![探索地图 — © Hublot_Cheung](docs/screenshots/atlas-zh-CN.png) | ![收集细节 — © Hublot_Cheung](docs/screenshots/collection-zh-CN.png) |

### 繁體中文

主角「**餘暉**」將重連燈網的溫暖、回聲、清水與信任。四章各有故事、背景與看守；新增收藏、成就、圖鑑、怪物機率掉落的射擊與限時無敵。支援鍵盤與標準映射手把。遊戲中可切換語言，或以 `?lang=zh-TW` 開啟。歡迎非商業學習交流與共同開發。

## Copyright & collaboration / 版权与共同开发

**© 2026 Hublot_Cheung.** Original game content belongs to **Hublot_Cheung**.

- **English:** Non-commercial study, exchange, modification and collaborative development are welcome with attribution, watermarks and license preserved. Commercial use requires prior written permission. Infringement will be pursued.
- **简体中文：** 欢迎保留署名、水印及许可证的非商业学习、交流、修改与共同开发。禁止未经书面许可的商业使用，侵权必究。
- **繁體中文：** 歡迎保留署名、浮水印及授權條款的非商業學習、交流、修改與共同開發。禁止未經書面許可的商業使用，侵權必究。

See [LICENSE](LICENSE). Source files carry attribution; screenshots include a visible watermark and PNG copyright metadata; `OWNERSHIP.json` records file hashes. The build has its own attribution and manifest. These marks document provenance; they are not DRM. Third-party dependencies keep their own copyrights and licenses.

Please include reproduction steps, browser/OS and controller model when reporting bugs. Contributions should preserve attribution, trilingual copy, original assets and the non-commercial license.
