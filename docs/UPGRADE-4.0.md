<!-- © 2026 Hublot_Cheung · Non-commercial study and collaboration only. -->
# CINDERWAKE 4.0 — implementation & verification

## Scope

Four chapters now expose surface, upper sanctuary and archive scenes through reciprocal passages. `src/game/submaps.ts` keeps the old collection IDs while generating eight 68 × 62-tile vertical branches. The archive mirrors the sanctuary architecture and reverses its entrances. Branches share structural geometry; scenery, lore, enemies, colors and music follow their chapter.

`GameScene` transfers an expedition snapshot between scenes: health, powers, time, deaths, pickups, defeated enemies, lamp sequences and boss/seal state. This snapshot is session-only. The persistent journal records fragments, elite IDs, rooms, exploration and achievements. Old saves and earned achievements survive migration.

## Collection and presentation

Each chapter has nine three-health Echo Keepers: three per scene. Three different scene fragments assemble each of its three memories. Fragment IDs are stable and deduplicated. Keepers have original chapter-specific silhouettes, animated crowns, health pips and a telegraphed lunge. Drops return to authored home ledges to remain accessible.

Relics occupy branch vaults. Three lamps must be activated in order; a wrong lamp resets the sequence. Restoration requires uninterrupted proximity and a 1.2-second interaction hold. Collection effects distinguish echoes, mechanical relics and warden seals. `src/art/collectibles.ts` supplies 24 distinct world/journal illustrations, generated entirely from original drawing code.

The atlas separates a scene topology view from discovered terrain and detailed mechanism views. It uses the same room geometry as gameplay and persists visited regions independently from chapter completion.

## Input and display

`src/game/touch.ts` implements independent pointer capture, a dead-zone joystick, four action buttons and per-control x/y/size persistence. Settings include automatic/forced touch modes, preview and reset. Input resets on cancellation, blur, resize, pause and scene travel.

Phaser FIT and a parent ResizeObserver preserve the 16:9 render ratio. Portrait CSS separates the game viewport from the lower touch area. Small screens use scrolling panels. Controls are adjustable sliders rather than drag-and-drop.

## Verification

- `test:core`: drop thresholds; old-save migration; new achievement thresholds; all three localization dictionaries; reciprocal passages and safe entrances; unique fragment IDs.
- `test:browser`: directional jumps on fixed/moving platforms; unlimited shots; crouching; aegis; synthetic mappings for three controller families; all four boss attack states; consecutive projectile damage; seal recovery; finale; journal and UI.
- `test:audio`: repeated music switches, one active music bus, wet/dry output isolation and full melody periods.
- `test:expedition`: real E-key passage roundtrip; controlled three-hit guardian defeats; 36 fragments/12 memories/8 relics; wrong lamp order; interrupted restoration; repeat collection and reload; three map zoom layers; native Chrome multi-touch move+jump; saved layout; four aspect-safe viewports.
- `test:traversal`: real keyboard climbing across all 15 tiers in both branch orientations, all lamp detours, held relic recovery and real projectiles against a guardian. Initial scene selection and invulnerability are controlled QA setup.
- `public-smoke.cjs`: deployed asset identity, three language URLs, title/story, directional jump, map, journal, language switch and resumed gameplay.

Screenshots are real browser captures; combat/collection positions and journal records are staged for documentation. Mobile checks emulate Chrome touch devices, not physical phones. The tests do not claim an unassisted full-game clear or certify physical gamepads, mobile Safari, sustained thermal performance or every adapter mapping.

## Reference provenance

Consulted official sources for design principles, without importing their art/code:

- [Xbox, Ori Definitive Edition launch overview](https://news.xbox.com/en-us/2016/03/09/ori-blind-forest-definitive-edition-launch-trailer/): distinct area mechanics and visual identity informed vertical branches.
- [Dead Cells official](https://dead-cells.com/): nonlinear routes and secrets informed optional paths and elite rewards.
- [Playdigious, Dead Cells mobile](https://playdigious.com/games/dead-cells/): mobile interface adaptation informed independent touch placement.

## 中文说明

本轮围绕移动端、纵向子地图、精英记忆碎片、收藏物独立美术与更高难度成就进行升级。完整进度保留在当前浏览器，场景间临时状态随本次探险传递；刷新不会恢复精确位置。子地图使用共同的折返结构，按章节区分主题与故事。测试包括控制条件下的机制验证和真实按键攀爬，实体手机与手柄仍待实机验证。
