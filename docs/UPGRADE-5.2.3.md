<!-- © 2026 Hublot_Cheung · Non-commercial study and collaborative development only. -->
# 5.2.3 · Pickup feedback without the central overlay

The old notification layer was centered 8vh above the bottom of the screen.
It stacked up to three notices. Long cartridge instructions and repeated scroll
messages could cover platforms, enemies and the mobile playfield.

Notifications now occupy one 26px-high row at the top edge. Cartridges, aegis and
scrolls use compact, localized item/effect text. Long general messages stay on
one line with ellipsis. Full text remains available to assistive technology and
in **Pause → Recent notices**, which retains 12 recent entries during the current
session. This history is not a persistent save.

New messages replace the visible notice. Consecutive duplicates share one entry
and show a count. The display lifetime is capped at 2.4 seconds followed by a
180ms fade. Replacement cancels the previous timer. Screen/level transitions
clear the visible notice; returning to the title also clears the history.
The overlay never receives pointer input. Reduced-motion preferences disable
the fade. HUD controls have a reserved gap below the notification row, including
landscape and safe-area layouts.

An older translation source still claimed “12 shots”; its wording is now aligned
with the active exploration translations. The live power remains an unlimited-shot
capability (`ATTACK_AMMO = 1`, never consumed). Gameplay rules are unchanged.

## Verification

The reproducible regression is `npm run test:notifications`, with an optional
`GAME_URL` pointing at a running production preview.

- Production build and TypeScript checks pass. ESLint reports 0 errors and
  8 pre-existing unused-variable warnings. `test:ui-events` passes.
- **Normal input:** fresh title menu → seeded expedition → walk to the relay →
  interact and receive the world feedback. No state editing for this check.
- **Controlled pickup regression:** spawn cartridges, aegis and scrolls on the
  safe entry floor, then collect them using keyboard movement. Check ammo/shield
  effects, compact UI text and duplicate counts. These are deliberately placed
  drops, not evidence that combat randomly produced each drop during this run.
- **Layout regression:** English, Simplified Chinese and Traditional Chinese at
  320×568, 390×844, 844×390 and 1440×900; one row, bounded height/width, separate
  from health and HUD buttons, no pointer interception.
- **Lifecycle regression:** replacement survives the old timer, expiration
  removes the overlay, pause exposes full instructions, burst history stays
  bounded, reduced motion is respected, returning to title clears old messages.
- Screenshots in `docs/screenshots/notification-*` show controlled pickup
  feedback after native entry, resized for portrait/landscape comparison.

Browser evidence: [notification-evidence.json](notification-evidence.json).
Physical-phone performance, touch latency and hardware cutouts are not certified
by browser viewport emulation.

## 中文说明

原提示层位于地图下方中央，最多同时显示三条，长说明会挡住平台和敌人。
现在改为顶部单行提示，武器弹匣、护盾和卷轴只显示名称与关键效果；相同提示
合并计数，新提示替换旧提示，最多约 2.6 秒消失。暂停菜单「最近提示」保留
当前会话最近 12 条完整说明，返回标题页时清空。

正常操作验证包含标题页进入远征、步行与修复灯网。武器和护盾测试使用明确
放置的掉落物，再以键盘移动真实拾取；布局截图属于受控验证，不作为完整通关
或真实手机试玩的证明。
