<!-- © 2026 Hublot_Cheung · Non-commercial study and collaborative development only. -->
# CINDERWAKE 4.1 — platform drop-through

Hold S or ↓ and press Space to leave a fixed, horizontally/vertically moving, or crumble platform downward. Gamepad down + Jump and touch joystick down + Jump use the same simulation input.

`Player` consumes the chord before jump buffering, clears coyote time and starts downward movement instead of jumping. Short keyboard chords are buffered at the key-down event; auto-repeat cannot create extra drop requests.

`GameScene` identifies enabled, horizontally overlapping supporting bodies at the player’s feet. Player-specific collider processing ignores only those bodies until the entire hitbox clears them, while lower platforms, solid tiles, enemies and hazards continue to collide. Moving support velocity contributes to the initial downward velocity. Crumble contact callbacks are skipped during the drop. Respawn, explicit repositioning and scene initialization clear the ignored-body set.

The chord on solid terrain holds position rather than tunneling through it. Down without Jump crouches; Jump without Down retains normal jumping. Release and press Jump again to descend another platform. Holding the chord does not automatically descend multiple layers or queue an upward jump on landing.

## Verification

- `npm run build`: TypeScript and production packaging.
- `npm run test:drop`: actual S + Space and ↓ + Space on fixed, horizontal, vertical and crumble platforms; brief chord taps; lower ground collision; stacked platform landing and repeated deliberate drops; ordinary jump after dropping; standard gamepad down + Jump; native Chrome multi-touch joystick down + Jump; all three language modes and runtime errors.
- `npm run test:browser`: existing directional jumping, crouching, powers, controller mappings, boss combat, journal and language regressions.
- `scripts/public-smoke.cjs`: deployed asset identity, three language URLs, menus, directional jumping, real platform dropping and chapter submap entry.

Set `CAPTURE_DROP=1` when running the drop test to produce the English and Simplified Chinese screenshots in `docs/screenshots`. Screenshots use a controlled starting position followed by actual keyboard input. Existing mobile/controller QA remains emulated; physical hardware is not certified.

## 中文说明

新增 S / ↓ + 空格平台下跳，并兼容手柄和触屏的方向下 + 跳跃。碰撞忽略仅作用于脚下平台，完整穿过后恢复；下层平台、实体地面、敌人和危险区域保留碰撞。组合键不会触发向上跳跃或持续自动穿层，重复下跳需松开跳跃再按。测试覆盖固定、双向移动、碎裂和上下叠放平台，截图来自真实按键操作。
