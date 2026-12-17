<!-- © 2026 Hublot_Cheung · Non-commercial study and collaborative development only. -->
# 5.2 — The Playable Accord / 灯路成环

The expedition previously exposed many systems without a strong connection
between the encounter, its reward and the next decision. This revision puts
patrol clearance, supply choices, shard spending and permanent departure
equipment into the existing four-chapter journey.

## Where to feel the changes

From the title choose Seeded expedition, `accord-audit`, chapter I, cell 0.
Restore the relay near departure, switch to the wand with V, and climb the
first patrol gantry to shoot its drone. Defeat the ground foe too. The crossed
case ahead lights green and offers three choices. A frostbow choice is equipped
immediately; the field keeper later previews a two-scroll upgrade for five
shards. B exposes collected scrolls and available mutations. Defeat the warden,
recover the dropped seal with Interact and reach the exit.

The build persists into chapter II. An explicitly accepted curse can end the run
on a single effective hit; settlement converts progress into Ember. Buy a weapon
and depart again to find it in the backpack. Buying Vine and Ram instead opens
the raised rune room and its inner cache on a later expedition.

## Integrated changes

- New encounter-owned locked/ready/claimed supply cases and objective guidance.
- One field service per chapter, with persisted consumption across areas/reloads.
- Previewed damage/HP results and no recovery purchase when HP/flasks are full.
- V/HUD switching; ordinary caches preserve equipment and salvage duplicates.
- Cursed rewards prioritize unowned run equipment, with a shard substitute.
- Drone height matches the gantry; optional scrolls belong to upper routes.
- Uploaded PNGs take priority over procedural fallbacks; 52 assets are adapted.
- Fixed game-stage clipping prevents growth-panel scrolling from hiding health.
- English-first README, bilingual native captures, explicit evidence boundaries.
- Existing direct touch drag/resize, Save/Cancel and local saves remain supported.

## Evidence and limits

See [the audit](ACCORD-INTEGRATION.md) for observed results and failures, and
[the updated design](DESIGN-5.2.md) for the rules behind the implementation.
`scripts/accord-native.cjs` changes game state only with keyboard and menu/HUD
actions. Scene reads guide the driver; this is automated input play, not a blind
human usability study. Existing browser suites also contain explicit fixtures,
which are not counted as complete native journeys.

The fixed story campaign retains its existing reward structure. This delivery
does not certify every optional vault, every equipment combination, cell 1–4
balance, physical touch devices or real controller hardware. Frostbow/Bulwark
is the representative completion build; its survivability warrants further
comparison with Ember and Echo before claiming broad balance.

## 中文交付说明

重点修复“有系统但缺少游玩联系”：巡逻箱需要实际清敌，奖励可以当场选择并用于
后续战斗；修复灯网取得的碎片可以在本章熔炉消费，永久余烬用于下一次出发；
重复装备转为碎片，已经选好的武器不会被普通箱子自动替换。符文密室与高处平台
持有真正的可选成长奖励。

素材包已实际接入，补充了补给箱三态美术，并修正天空透明度、敌人动画帧。
正常操作与调试夹具分开记录；已知覆盖范围和未完成内容以体验审计为准。
