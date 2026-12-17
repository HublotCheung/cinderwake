<!-- © 2026 Hublot_Cheung · Non-commercial study and collaborative development only. -->
# 5.2.1 · Transparent world art

The weapon square was part of the loaded equipment PNG, not a shader error.
`CombatView` reused `equipment-*`, which correctly includes a frame for the
inventory. Similar card layers appeared on collectibles and the cursed chest.
The small bottom-centre rectangle was a different bug: Phaser Text paints its
padding and background even when `text` is empty.

| Surface | Correction |
| --- | --- |
| Six hand weapons | Dedicated `held-*` PNGs; handle/bow grip origins, mirrored bow anchor, no ranged swing, hidden during rolling. |
| 12 memories, 8 relics, 4 seals | Dedicated `world-artifact-*` textures in pickups and collection effects. Central inscribed memory tablets remain physical objects; outer card frames/plinths are removed. |
| Cursed chest | `world-accord-curse` keeps the chest lid/body and removes the surrounding icon card. |
| Inventory and journal | Original `equipment-*` / `artifact-*` portraits preserved. |
| Bottom interaction prompt | Starts hidden; visibility resolves after every hint writer and requires nonempty text and a living, unfinished run. |
| Cursed-chest labels | Start hidden to avoid empty backgrounds before the first update. |

## Asset provenance

All 522 pre-existing PNGs are unchanged. `scripts/derive-world-art.py` produces
34 transparent derivatives using explicit masks for the supplied kit's card layers.
It preserves dark object outlines and details; it does not remove all dark pixels.
The derivative set also includes the two skill glyphs and ordinary cache for
consistent future use; they are loaded, but are not new held skills or new
gameplay pickups. Six hand weapons, 24 collectibles and the cursed chest bind
to their corresponding variants in the current game.

Rebuild with Python + Pillow: `python3 scripts/derive-world-art.py`, then
`npm run build`. The manifest records original source keys, derivative hashes,
dimensions and attribution. UI portraits never need to be regenerated.

## Verification

- `npm run build`: TypeScript and production build pass.
- `npm run lint`: no errors; eight pre-existing unused-variable warnings.
- `npm run test:art-silhouettes`: fresh EN/CN sessions from title → seeded
  expedition; transparent blade/wand and chest; hint absent at entry, present
  beside passage, absent after leaving; native swap, attack and roll.
  Fixed campaign entered through intro/briefing; all six hand weapons equipped
  through the backpack and attacked facing both directions. No teleports,
  edited saves, invulnerability or direct gameplay calls in this suite.
- 34 derivative PNGs checked for transparent card corners and bounded opaque
  area. `test:accord-art` verifies all 556 PNGs load as images rather than fallback
  canvases, with correct dimensions and no network/runtime errors.
- Existing `test:combat-browser` passes damage, hitstop, ranged shots, skills,
  mutations and passage persistence. It uses controlled fixtures and is separate
  from native evidence.
- Existing `test:presentation` passes player/enemy animation and lighting
  checks; it also uses controlled fixtures.
- Twelve new screenshots: title, blade/chest, wand, nearby prompt, backpack and
  touch landscape, each in English and Simplified Chinese. Captures wait for
  chapter/panel transitions and transient notifications to finish.

Raw native observations: [art-silhouette-evidence-5.2.1.json](art-silhouette-evidence-5.2.1.json).
GitHub Pages deployment: workflow run `50022367556` succeeded, publishing
`index-D53MxpHT.js` from source commit `e654a94`. The served art manifest and
transparent Cinderblade PNG match the release files byte-for-byte; all 556
published PNGs pass the runtime loading audit.
The complete `test:art-silhouettes` suite also passes against the public URL.
The linked raw observations and all twelve current screenshots are from that
published-version run.
The README leads with current images; prior version sections retain historical
screenshots. This patch does not repeat the earlier full four-chapter clear or
claim physical-phone/controller certification. Mobile images are Chromium touch
emulation at 844×390.

## 中文说明

根因是把用于背包展示的带框图标直接用作角色手持物和场景物件。
本次保留 522 张原图，另生成 34 张透明衍生素材，并实际替换六种手持武器、
24 种收藏物和诅咒宝箱的场景引用。记忆物件中间的铭文板仍是实体；
外围展示边框和底座已移除。深色的武器轮廓、锤头细节和宝箱本体保留。

底部黑块来自空文字仍绘制 padding 背景，现统一在本帧所有交互提示写入后
决定可见性。正常提示继续显示，离开范围后整个提示框隐藏。

实际从标题、剧情和简报进入，使用正常键盘和背包操作验证中英文远征入口、
交互提示进出、切换、攻击、翻滚，以及六种武器左右朝向。十二张新截图已同步
到英文优先 README。全四章通关沿用上版验证记录，本轮未重复；手机为浏览器
触控模拟，未作真机认证。
