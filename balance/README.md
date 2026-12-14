<!-- © 2026 Hublot_Cheung · Non-commercial study and collaborative development only. -->
# Balance workbench

`tables.json` exports every weapon, enemy, scroll bonus, defense window,
difficulty row, Boss HP value, drop probability and elite parameter.
`boss-simulation.json` contains 160 ideal damage budgets: eight weapons × four
Bosses × five cells. Runtime data remains authoritative in `src/balance/tables.ts`.
Regenerate deliberately with `node scripts/balance-tests.cjs --write`; ordinary
`npm run test:balance` rejects stale snapshots.

Tune weapons in `src/combat/loadout.ts`, enemies in `src/combat/enemies.ts`,
scrolls/defense/Boss HP/drop chances in `src/game/config.ts`, and cells in
`src/progression/difficulty.ts`. Increase warning windows when increasing damage.
Run configuration, combat, enemy, difficulty, seed and Boss browser suites
after changes, then regenerate and review these tables.

The starter blade requires 24 normal hits against the last cell-0 Boss and 51
at cell 4. The ideal uninterrupted budgets are 9.635 and 20.840 seconds,
including hitstop. Zero-scroll builds have finite damage paths for every Boss;
cell 4 doubles HP and removes map healing. Browser combat regressions verify
actual starter attacks, rolls and parries. This does not certify human victory
rates or represent a complete fight: travel, warnings, shields, evasion, aim,
cooldown competition and player mistakes require playtesting.

No tuning claim is based on invented player telemetry.
