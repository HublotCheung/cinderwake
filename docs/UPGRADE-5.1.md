<!-- © 2026 Hublot_Cheung · Non-commercial study and collaborative development only. -->
# 5.1 — The Living Accord

The supplied GDD was audited against published 5.0, not just the technical task
book. The first title action previously bypassed Run settlement; generated
levels disconnected the sanctuary/archive; healing progression had no usable
flask; weapon and mutation choices lacked comparisons and original silhouettes.

## Player-facing changes

Expedition comes first. B/R3/HUD opens growth; R/L3/HUD spends carried healing
charges. Equipment cards display base × school damage, critical conditions,
timings and range, with live HP/modifier values. Mutations explain effects and
unlock requirements. Six held weapon silhouettes, two skill icons, six mutation
emblems, scrolls, caches and cursed chests use original procedurally painted art.

Four themed settlement facades, windows, signal cables, water pipes and spire
details react to relay restoration. Interact grants five shards once per area
and a chapter-specific line. The field keeper offers the existing permanent
forge in a shop room; returning resumes the current Run. Room roles are visibly
signed, and consecutive combat beats are separated by traversal.

Generated main maps connect the eight tall authored branch maps. Branches add
three scrolls each and obey cell healing rules. Area-specific snapshots prevent
cross-map pickups/defeats from being confused. Explicit passage arrivals take
priority over old saved coordinates; normal reload restores the saved area.
Active curses cannot be escaped through another map.

The touch HUD now has an in-field editor. Tap **✥** in the HUD to pause play and
drag any joystick or button to a new position without leaving the game view. The
editor bar also sets opacity from **30% to 100%** so the controls stop covering
the action. Both values save locally; Settings keeps the size/position sliders,
the preview and reset.

## Verification

`npm run test:experience` starts at the real title in English, Simplified and
Traditional Chinese. Native movement collects two scrolls; allocation changes
the blade from 1.00 to 1.44 and unlocks Tempo. Native Interact restores a relay,
enters the sanctuary, reloads/resumes there and returns to a persistent surface.
The same relay cannot pay twice. The test also exercises native attack.

Separately declared fixtures verify Bulwark HP, R healing/empty charges, field
forge entry/resume, virtual L3/R3 controls, death settlement and later-chapter art. These checks do not
claim an unassisted full Run. Existing browser combat/defense/enemy/rune/boss
tests cover conditional mechanics with controlled encounters.

`test:experience-model` covers all four main/branch connections, deterministic
branch layouts, cell-4 healing removal, room rhythm, separate snapshots and
old/depleted/malformed flask saves. The release runs the full unit and browser
suite, build, lint, formatting, provenance and published three-language smoke.
Final results: 23 unit/static suites and 19 browser suites passed. Thirty-two new
English/Chinese captures and six baseline captures are included. Existing
GitHub Pages serves the exact 5.1 assets; its three-language gameplay smoke
passed with zero runtime/console errors. See the
[player audit](PLAYER-EXPERIENCE-AUDIT.md) and
[public evidence](public-release-evidence-5.1.json) for revisions and limits.

`node scripts/capture-v51-mobile.cjs` checks 44px build/flask buttons and native
HUD menu clicks at 390×844 with browser touch emulation, and captures English
and Chinese portrait gameplay/build views.

## Limits

The generated main graph is an E/W spine with rune alcoves and connected
authored branches, not arbitrary multi-direction procedural architecture.
Settlement restoration is a visual/action layer, not simulated inhabitants or
a new quest engine. The GDD's optional cloud storage has no service configured.
Physical devices, controller hardware, native signing/builds and external CI
credentials retain the limitations in the existing device/packaging documents.

## 中文说明

本次以5.0实际游戏为基线检查GDD：确认远征支线未接入、药瓶没有主动使用、
成长说明和武器造型不足，再逐项补齐。入口、卷轴成长、变异、灯网修复、
圣所出入及刷新续玩使用真实按键验证；受伤、现场熔炉位置、死亡与后续章节
展示使用明确标注的条件测试。报告不会将支持算法或测试摆位称作新玩法或自然通关。

触屏 HUD 新增画内编辑：点 HUD 的 ✥ 暂停后可直接拖动摇杆和任意按键，同一
工具条把透明度调到 30%–100%，避免按键盖住战斗画面。位置与透明度保存在本机，
设置页仍保留尺寸/坐标滑杆、预览与恢复默认。
