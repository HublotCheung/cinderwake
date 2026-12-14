// © 2026 Hublot_Cheung · Non-commercial study and collaborative development only.
import { WEAPONS } from '../combat/loadout';
import { ENEMY_CONFIG } from '../combat/enemies';
import { COMBAT, BOSS_HP_BY_CHAPTER, DROP_CHANCE } from '../game/config';
import { CELLS } from '../progression/difficulty';
import { ELITE } from '../combat/affixes';

/** References to authoritative runtime data, never a second tunable copy. */
export const BALANCE = {
  weapons: WEAPONS,
  enemies: ENEMY_CONFIG,
  scrolls: COMBAT.growth,
  defense: { roll: COMBAT.roll, parry: COMBAT.parry, hurtIframes: COMBAT.hurtIframes },
  cells: CELLS,
  bossHp: BOSS_HP_BY_CHAPTER,
  drops: DROP_CHANCE,
  elite: ELITE,
} as const;
