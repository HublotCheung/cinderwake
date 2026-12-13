<div align="center">

<img src="docs/screenshots/title-en.png" alt="CINDERWAKE title screen" width="100%" />

# CINDERWAKE · 烬醒

**An original pixel-art wasteland platformer**
**原创废土像素横版平台跳跃游戏**

[**▶ Play in your browser**](https://hublotcheung.github.io/cinderwake/) · [简体中文](#简体中文) · [繁體中文](#繁體中文)

`Phaser 3` · `TypeScript` · `Vite` · desktop keyboard

</div>

---

## Play now / 开始游玩

### ▶ https://hublotcheung.github.io/cinderwake/

No download, no installer. The game runs entirely in the browser; all pixel art, animation, music and sound are generated procedurally at runtime. Best played on a desktop with a keyboard. Progress is saved locally in your browser.

> After the Long Ash, the sky is only rust. Carry the last ember across a dead world and wake the Vigil Spire.
>
> 长灰之后，天空只剩锈色。背负最后一点余烬，穿过死去的世界，唤醒守望灯塔。

Language can be switched in-game or with a URL parameter:

```
?lang=zh-CN   简体中文
?lang=zh-TW   繁體中文
?lang=en      English
```

---

## Screenshots / 游戏截图

### English

| Title screen | Gameplay — Act I, The Rust Belt |
| --- | --- |
| ![CINDERWAKE title](docs/screenshots/title-en.png) | ![Gameplay](docs/screenshots/gameplay-en.png) |

| The Ash Warden | Settings |
| --- | --- |
| ![Boss fight](docs/screenshots/boss-en.png) | ![Settings (Chinese)](docs/screenshots/settings-zh-CN.png) |

### 简体中文

| 标题界面 | 游戏画面 — 第二幕「空骸轨道」 |
| --- | --- |
| ![烬醒 标题](docs/screenshots/title-zh-CN.png) | ![游戏画面](docs/screenshots/gameplay-zh-CN.png) |

---

## Features / 特色

- **Four handcrafted acts** — The Rust Belt, Hollow Rail, Cinder Marsh and Vigil Spire, ending in a three-phase boss fight against the Ash Warden.
- **Original art, 100% procedural** — Every character, enemy, tile, prop, parallax skyline, particle and animation is drawn from code at runtime. No external sprites, no Nintendo assets, no stock art.
- **Rich pixel atmosphere** — multi-layer parallax ruins, drifting ash, embers, dust, hit sparks, screen shake, hit-stop, squash & stretch, and a subtle film-grain / scanline treatment.
- **Game feel from the classics** — Mario-style momentum plus coyote time, jump buffering, variable jump height and apex hang; stomp bounces, ground pound, crumbling platforms, moving girders and a checkpoint system.
- **Complete trilingual UI** — Simplified Chinese, Traditional Chinese and English across menus, HUD, story, tips, settings, results and the trilingual copyright notice.
- **Original procedural score** — seven Web Audio themes and dozens of synthesised sound effects, all composed and generated in code.
- **Full front-end shell** — title, prologue, act cards, level select, pause, settings, results, epilogue, credits, progress saving and a boss health bar.

---

## Controls / 操作

| Action | Keys |
| --- | --- |
| Move | `←` `→` / `A` `D` |
| Jump | `Space` / `Z` / `K` / `W` / `↑` |
| Run | `Shift` / `X` |
| Ground pound (in air) | `↓` / `S` |
| Pause | `Esc` / `P` |
| Mute | `M` |

Gamepad D-pad and A / B mappings are included; physical-controller testing is still pending. Touch controls are not included.

**Tips:** stomp enemies to bounce; a ground pound breaks crates and stuns nearby enemies; vigil lanterns refill your ember and become your respawn point; ember hearts permanently raise your maximum health for the rest of the act.

---

## Three languages / 三语支持

The interface, story, level objectives, tips, pause/settings, results, credits and legal notices are fully translated into **简体中文 / 繁體中文 / English**. Use the switcher on the title screen or in Settings, or pass `?lang=zh-CN`, `?lang=zh-TW` or `?lang=en`. The choice is remembered and reflected in the URL.

---

## Tech / 技术

- **Engine:** Phaser 3.90 (Arcade Physics, fixed 60 Hz step)
- **Language/build:** TypeScript + Vite
- **Art:** runtime Canvas2D pixel painting (all original)
- **Audio:** runtime Web Audio synthesis, no sample files
- **UI:** DOM overlay with a minimal, low-chroma “wasteland vigil” design system
- **Deploy:** GitHub Pages (static build, relative asset paths)

Run locally:

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # production build in dist/
```

---

## Design notes / 设计参考

The movement is tuned around Mario-like momentum with modern forgiveness:

- coyote time 0.10 s, jump buffer 0.13 s, variable jump cut 0.44, apex hang at half gravity;
- jump impulse −337 px/s, rise gravity 980 px/s², fall gravity 1680 px/s², with reduced gravity near the apex;
- wider gaps use moving girders and intermediate platforms; later acts add vertical routes and hazardous pools.

References and inspiration (no code, art or audio copied):

- [Phaser](https://phaser.io/) — MIT licensed game framework.
- [Celeste](https://github.com/NoelFB/Celeste) movement constants (Maddy Thorson / Noel Berry) — used only as a public reference for jump-feel tuning.
- [The Shaggy Dev — 5 tips for better platformer controls](https://shaggydev.com/2022/06/29/platformer-tips/).
- Classic Mario-style level pacing and the “teach, test, twist” structure of side-scrolling platformers.

`CINDERWAKE` is an independent homage to the genre. It is **not affiliated with Nintendo**, and contains **no Nintendo characters, artwork, music or trademarks**.

---

## Verification / 验证范围

GitHub Pages deployment verified on 2026-12-13: HTTPS page and assets load successfully; English, Simplified Chinese and Traditional Chinese URLs, language switches, movement, jumping and pause/resume pass on the public site with no browser errors. Remote source, six screenshots and the `gh-pages` build were compared against local Git blob hashes.

Verified in desktop Chrome: production build and TypeScript checks; all three language URLs and in-game switches; movement, jumping, pause/resume and settings; grounded enemies and moving projectiles; all four level scenes; first-act completion using continuous keyboard input with zero deaths.

Boss phase progression, five stomp collisions, defeat, beacon activation, results and ending navigation were verified in an isolated scenario with controlled positioning and recovery windows. This is not a claim of an unassisted full-game clear. The automated route runner did not complete Act II; complete keyboard-only clears of Acts II–IV and physical-gamepad testing remain pending.

已验证三语入口与切换、键盘移动和跳跃、暂停与设置、敌人及弹丸物理、四关加载，以及第一关连续键盘操作零死亡通关。Boss 与结局采用受控场景验证；第二至第四关完整连续通关及实体手柄尚未完成验收。

---

## Copyright / 版权声明

**© 2026 HublotCheung. All rights reserved. / 保留所有权利。**

- **简体中文：** 本作品仅供交流学习，禁止商用，侵权必究。未经作者书面许可，不得复制、分发、改编或用于任何商业用途。
- **繁體中文：** 本作品僅供交流學習，禁止商用，侵權必究。未經作者書面許可，不得複製、分發、改編或用於任何商業用途。
- **English:** This work is provided for study and exchange only. Commercial use is prohibited and infringement will be pursued. No copying, distribution, adaptation, or commercial exploitation without the author's written permission.

All characters, enemies, environments, animations, music, sound effects and interface elements in this repository were created by **HublotCheung**. Third-party open-source dependencies remain under their respective licenses (Phaser: MIT).

<div align="center">

**CINDERWAKE** — a wasteland vigil by **HUBLOTCHEUNG**

`灰烬之下，仍有一盏灯。`

</div>
