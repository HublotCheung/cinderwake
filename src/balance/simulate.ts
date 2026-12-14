// © 2026 Hublot_Cheung · Non-commercial study and collaborative development only.
import { weapon } from '../combat/loadout';
import { weaponScaling } from '../combat/scrolls';
import { COMBAT, BOSS_HP_BY_CHAPTER } from '../game/config';
import { rulesForCell } from '../progression/difficulty';

/** Ideal full-contact damage budget. No evasion, armor, AI or travel assumed. */
export function simulateBoss(
  weaponId: string,
  chapter: number,
  cell: number,
  scrolls = 0,
  critical = false,
) {
  if (!Number.isInteger(chapter) || chapter < 0 || chapter >= BOSS_HP_BY_CHAPTER.length)
    throw new RangeError('Invalid chapter');
  if (!Number.isSafeInteger(scrolls) || scrolls < 0 || scrolls > 100)
    throw new RangeError('Invalid scroll count');
  const def = weapon(weaponId);
  const schools = { ember: 0, echo: 0, bulwark: 0, [def.school]: scrolls };
  const damage =
    def.baseDamage * weaponScaling(def, schools) * (critical ? COMBAT.criticalMultiplier : 1);
  const hp = BOSS_HP_BY_CHAPTER[chapter] * rulesForCell(cell).hp;
  const hits = Math.ceil(hp / damage);
  const cycleMs = Math.max(
    def.windupMs + def.activeMs + def.recoverMs + def.hitstopMs,
    def.cooldownMs,
  );
  return {
    weaponId,
    chapter,
    cell,
    scrolls,
    hp,
    damage,
    hits,
    idealSeconds: ((hits - 1) * cycleMs + def.windupMs) / 1000,
  };
}
