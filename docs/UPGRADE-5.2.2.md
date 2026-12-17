<!-- © 2026 Hublot_Cheung · Non-commercial study and collaborative development only. -->
# 5.2.2 · Mobile playability fixes

Three problems found while playing the mobile build were reproducible in the
current source. Each had a concrete cause and was fixed in gameplay code or
layout CSS, not worked around in screenshots.

| Symptom | Cause | Correction |
| --- | --- | --- |
| Coin trails floated too high | Authored shard rows were absolute tile rows, often 4–6 tiles above the nearest floor; jump height is about 65 px. | `spawnPickup` settles shards against the nearest solid or one-way tile, including adjacent gap edges. Open-air trails now hover 34 px above a standing surface. Vault-climb coins stay relative to their platforms. |
| Jumping swings visibly touched enemies without damage | Melee compared body centres inside a `range / 2` band. The blade is 44 px long, but the band was only 22 px; a rising swing was 23 px above a crawler when its active window opened. | Melee uses the full drawn arc (`range`) vertically. A tile-line check between both body centres prevents hits through floors and walls. Auto-aim's facing tolerance rises from 20 to 36 px. |
| Mobile title overlapped | The menu grew below the viewport on short phones, the fixed HUD copyright sat on the last rows, and the horizontal desktop scrim exposed the Phaser canvas as a hard-edged rectangle behind the menu. | The mobile title is a top-aligned block with compact rows, a footer in normal flow, and a near-opaque vertical scrim. The language switch stays on its own row. Verified at 320×568, 360×640, 375×667, 390×844 and 844×390. |

## Player-visible result

- Low coin lines near the ground are collectible while walking; higher authored
  arcs are pulled down to about two tiles above the nearest floor or girder.
- Jump attacks hit during both the rising and falling parts of a jump when the
  drawn blade overlaps an enemy. Ground attacks and ranged weapons are unchanged.
- All eight title-menu entries, the legal footer and the HUD attribution remain
  separate and reachable on small portrait and landscape screens.

## Verification

- `npm run build`: strict TypeScript and production build pass.
- `npm run lint`: 0 errors.
- `npm run test:combat-browser`, `test:level-browser`, `test:defense-browser`,
  `test:presentation`, `test:config`: pass.
- `npm run test:fix-522`: mobile title bounds at four viewports, coin clearance in
  the live campaign, and ground/rising/falling melee damage. Captures
  `docs/screenshots/fix-522-*` in English and Simplified Chinese.
- The melee check uses a controlled single-crawler encounter so rising and falling
  swings are comparable. It is an automated regression, not a claim of an
  unassisted full-game clear.
- Screenshots start from the normal title menus; the mobile layout assertions use
  real browser viewports with touch emulation.

## Limits

- Physical-phone performance and real-device touch latency remain uncertified.
- Coin settling is automatic per spawn. Future level edits that place a shard
  above a wide pit with no surface within four tiles keep the authored height.
- Enemies separated from the player by solid tiles are excluded from melee by the
  line check, even if their sprite edge overlaps the arc.

Evidence: [fix-522-evidence.json](fix-522-evidence.json).
