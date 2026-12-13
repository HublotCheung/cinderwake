<!-- © 2026 Hublot_Cheung · Non-commercial study and collaborative development only. -->
# CINDERWAKE 2.0 — implementation & verification

© 2026 **Hublot_Cheung**. Non-commercial learning and collaborative development.

## What changed

- Named protagonist: **Auren / 余晖 / 餘暉**. Legacy `rook` texture/save identifiers remain for compatibility.
- Unified story: **The Lantern Accord**, with Warmth → Voices → Water → Trust and a shared-light finale.
- Four wardens with original silhouettes, distinct attack choices, warnings, recovery windows and chapter seals.
- Permanent journal: 12 memories, 8 relics, 4 seals, 10 achievements, 14 illustrated codex entries.
- Kill-only power rolls: 24% ember cartridge, 12% aegis, 64% no power. Cartridges grant 12 shots, capped at 24. Aegis lasts 10 simulation seconds, refreshes on pickup and freezes on pause. Uncollected powers expire after 18 seconds. Death/chapter changes remove temporary powers.
- Standard Gamepad API support for Xbox, Nintendo and PlayStation families; physical-position gameplay bindings, family labels, menu navigation, volume sliders and disconnect pause.
- Original procedural boss sprites, relic/power icons, ember projectiles, shield halo, sparks, impact rings and debris. Reduced motion suppresses ambient particles and title drift.

## Why the movement changed

The old update order could sample input after physics, while platform motion and player scaling changed contact behavior. The new loop samples input first and advances a bounded fixed 60 Hz simulation, explicitly synchronizing physics and visuals. Very short keyboard taps are queued from key events.

The player keeps a stable collision box. Moving platforms collide only on their top surface, and duplicate carry compensation was removed. A brief jump lock prevents stale grounded contact from overriding an upward jump. Coyote time is 120 ms and jump buffering 160 ms; ground acceleration/braking are 3200/2600 px/s², with separate air control.

Global physics hit-stop was replaced with impact rings so combat feedback does not delay movement. Repeated shockwaves share a projectile group and their burst emitters are destroyed after completion.

## Automated verification

`npm run test:core` validates old-save migration, exact drop thresholds across 10,000 uniformly spaced samples, unique collection IDs, achievement deduplication, seals/finale and localization-key coverage.

`npm run test:browser` uses a fresh Chrome profile and the production build. It validates:

- eight directional jump combinations: ground / fixed / horizontal-moving / vertical-moving × left/right;
- no initial attack; no-power, cartridge and aegis kill outcomes; firing, ammo cap, shield refresh, immunity, expiry and paused timer;
- synthetic standard-mapped Xbox/Nintendo/PlayStation directional jumps, pause, menu confirmation and sliders, plus disconnect pause;
- all four boss attack loops, stomp vulnerability, actual projectile collision, non-lethal sprite survival, defeat, seal opening and chapter results;
- finale navigation, all 24 authored collectibles, collection persistence after reload and all three journal/codex languages;
- browser runtime errors.

Boss and collection tests use controlled positioning, health/recovery windows and deterministic random rolls. They validate mechanics and progression, not an unassisted full-game clear. Physical controllers, adapter-specific mappings, Bluetooth reconnect behavior and exhaustive browser/OS combinations still require hardware testing.

## Documentation & ownership

`npm run screenshots` records 20 English/Chinese views from the actual renderer using staged combat/collection states. It waits for UI fades to settle. Every view includes the visible **Hublot_Cheung** watermark.

`npm run watermark` embeds PNG copyright metadata, verifies owned-file attribution, synchronizes the distributed license and generates SHA-256 provenance manifests. It also runs after production builds. The original game uses a non-commercial study/collaboration license; third-party licenses are preserved.

## 中文说明

本次升级以“分享灯火”为唯一主线，四章拥有独立故事与 Boss。新增收藏、成就、带原创像素形象的图鉴，以及怪物概率掉落的攻击技能和 10 秒无敌。操作模块修正了输入顺序、平台承载与碰撞体缩放，并补上短按缓存。

自动化验证覆盖移动、战斗、四章推进、存档和三语界面。战斗测试使用受控位置与随机数，手柄测试使用标准映射模拟，不代表完整无辅助通关或实体硬件验收。欢迎保留 **Hublot_Cheung** 署名、水印与许可证，共同开展非商业学习、交流与开发。
