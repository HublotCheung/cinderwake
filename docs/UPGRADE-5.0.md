<!-- © 2026 Hublot_Cheung · Non-commercial study and collaborative development only. -->
# CINDERWAKE 5.0 — The Ember Circuit

Implementation follows the supplied Technical Task Book v5.0. Its companion
GDD was not supplied. The [task ledger](v5-implementation.md) records concrete
decisions, evidence and remaining external acceptance work.

The fixed four-chapter campaign and its twelve connected regions remain.
Seeded expeditions add deterministic chunks, connected rooms, guaranteed
resources, optional Vine/Ram routes, weapons and three scroll schools, three
mutation slots, persistent runs and permanent ember unlock pools.
Roll and lantern parry use unified input across keyboard, touch and controller.
Damage, enemy/Boss state machines and level/save logic are engine-independent.
GameScene fell from 2,188 to fewer than 1,100 lines.

Eight enemy archetypes, five elite affixes, visible warning windows, five
difficulty cells and opt-in cursed challenges expand combat. Cursed chests
provide a thirty-second/three-kill challenge; successful rewards and pending
challenge state persist exactly once. Cells scale HP/damage and reduce healing;
cell 4 removes map healing.

Eight running frames, staged attack/hurt poses, six-frame new enemies, bounded
additive lamp lights and distinct synthesized combat sounds improve feedback.
Settings expose 30/60 FPS, three quality presets, particle density, scanlines,
reduced motion and optional aim assistance. Assisted facing only occurs when
the player attacks. Touch controls retain 44px targets and 8px gaps, with
portrait More holding additional actions.

Scene-local pools reuse enemy/projectile sprites and collection images, bound
retained idle capacity and reject stale timer callbacks. The local headless
30-FPS probe measured 29.89 FPS and normal simulation speed, with stable
display/pool counts across six collection cycles. These are host measurements,
not phone performance guarantees.

Balance exports cover 160 weapon/chapter/cell damage budgets. The development
URL panel (`npm run dev`, `?debug=1`) grants invulnerability and scrolls, starts
seed/cell combinations and previews generated terrain; production excludes it.
Local telemetry defaults off, stores at most 200 allow-listed playtest events,
never uploads automatically, supports explicit download/erase and deletes logs
when disabled. Old v1 saves migrate to normalized v2 snapshots; legacy
collections, achievements and permanent progress are retained.

## Verification and release acceptance

Run `npm run test:unit` after the production build, and
`npm run test:browser-suite` with Chrome and the preview server available.
The developer panel has a separate `test:debug-browser` against Vite dev.
Tests include 1,000 seeded levels, real keyboard/controller-emulated/touch
combat, four Bosses, cell/curse state, run reloads, drops, audio and UI.
Documentation screenshots show rendered game states; some encounters and
equipment inventories are deliberately staged for documentation.

- [x] Source release pushed to GitHub and existing Pages build completed.
- [x] Public English/Simplified/Traditional smoke passes the exact 5.0 asset,
  with zero runtime errors, including keyboard jump/drop and seeded cell 4.
- [x] Pure logic, source structure and migration checks implemented.
- [x] Lint, format and watermarked production build available locally.
- [x] Runtime and bilingual screenshot capture scripts available.
- [x] Balance snapshots and default-off local telemetry verified.
- [x] Production excludes development commands.
- [x] Capacitor generation/copy spike assessed without changing the Web stack.
- [ ] Remote quality workflow requires a credential with `workflow` scope;
  the validated template remains [ci-workflow.yml](ci-workflow.yml).
- [ ] Physical iOS/Android and Bluetooth controller certification:
  [device matrix](QA-DEVICE-MATRIX.md).
- [ ] Native compilation, signing and device install:
  [packaging assessment](NATIVE-PACKAGING-ASSESSMENT.md).

## 中文说明

5.0 在保留四章固定战役、十二个互通区域和下跳平台的基础上，增加种子远征、
翻滚招架、武器与技能、三系卷轴、变异、符文门、余烬永久解锁、可恢复存档、
八类敌人、精英词缀、五档灯烬等级及诅咒挑战。画质、帧率、粒子和触控布局
可调整，辅助瞄准与本地试玩记录默认关闭。英文 README 优先，中英文截图
来自实际渲染，部分场景采用可控布置便于展示。真机认证、远端 CI 权限与原生
编译签名仍有外部前置条件，不作为已通过项目宣称。
