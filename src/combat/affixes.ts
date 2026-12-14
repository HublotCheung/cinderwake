// © 2026 Hublot_Cheung · Non-commercial study and collaborative development only.
import type { Rng } from '../core/rng';
import type { EnemyConfig } from './enemies';
export const AFFIX_IDS = ['rage', 'thorns', 'haste', 'ward', 'bounty'] as const;
export type AffixId = (typeof AFFIX_IDS)[number];
export const ELITE = {
  chance: 0.12,
  rageDamage: 1.5,
  rageHp: 1.5,
  thornsDamage: 0.5,
  hasteSpeed: 1.25,
  hasteRecovery: 0.7,
  bountyMultiplier: 2,
  minimumWarningPerDamage: 320,
} as const;
/** Pure, idempotent stacking; never mutates the shared base table. */
export function applyAffixes(
  base: EnemyConfig,
  affixes: readonly AffixId[],
  _rng: Rng,
): EnemyConfig {
  const result = { ...base };
  for (const id of new Set(affixes)) {
    if (id === 'rage') {
      result.hp *= ELITE.rageHp;
      result.contactDamage *= ELITE.rageDamage;
    }
    if (id === 'thorns') result.thorns = ELITE.thornsDamage;
    if (id === 'haste') {
      result.speed *= ELITE.hasteSpeed;
      result.recoverMs *= ELITE.hasteRecovery;
    }
    if (id === 'ward') result.ward = true;
    if (id === 'bounty') result.dropMultiplier = ELITE.bountyMultiplier;
  }
  if (result.contactDamage > base.contactDamage)
    result.windupMs = Math.max(
      result.windupMs,
      result.contactDamage * ELITE.minimumWarningPerDamage,
    );
  return result;
}
export function blockedByShield(
  shielded: boolean,
  config: EnemyConfig,
  amount: number,
  armorBreak: number,
): boolean {
  return shielded && (!!config.ward || amount < armorBreak);
}
