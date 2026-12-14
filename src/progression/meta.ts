// © 2026 Hublot_Cheung · Non-commercial study and collaborative development only.
import { DEFAULT_LOADOUT, WEAPONS } from '../combat/loadout';
import type { MetaProgression, RuneId } from './saveTypes';

export const META = {
  weaponCost: 12,
  runeCost: 18,
  flaskCosts: [10, 22, 36],
  killEmber: 1,
  shardDivisor: 5,
  chapterEmber: 10,
  clearEmber: 20,
  maxEmber: 1_000_000,
  flaskHealing: 2,
} as const;
export const STARTER_POOL = Object.values(DEFAULT_LOADOUT).filter(
  (id): id is string => id !== null && id !== 'lantern',
);
export function freshMeta(): MetaProgression {
  return { ember: 0, unlockPool: [...STARTER_POOL], runes: [], flaskLevel: 0, difficultyCell: 0 };
}
export function spendEmber(meta: MetaProgression, amount: number): boolean {
  if (!Number.isSafeInteger(amount) || amount < 0 || meta.ember < amount) return false;
  meta.ember -= amount;
  return true;
}
export function unlock(meta: MetaProgression, id: string): boolean {
  if (!WEAPONS.some((w) => w.id === id)) return false;
  if (meta.unlockPool.includes(id)) return true;
  if (!spendEmber(meta, META.weaponCost)) return false;
  meta.unlockPool.push(id);
  return true;
}
export function hasRune(meta: MetaProgression, id: RuneId): boolean {
  return meta.runes.includes(id);
}
export function unlockRune(meta: MetaProgression, id: RuneId): boolean {
  if (!['vine', 'ram'].includes(id)) return false;
  if (hasRune(meta, id)) return true;
  if (!spendEmber(meta, META.runeCost)) return false;
  meta.runes.push(id);
  return true;
}
export function upgradeFlask(meta: MetaProgression): boolean {
  const cost = META.flaskCosts[meta.flaskLevel];
  if (cost === undefined || !spendEmber(meta, cost)) return false;
  meta.flaskLevel++;
  return true;
}
export function dropPool(meta: MetaProgression) {
  return WEAPONS.filter((w) => meta.unlockPool.includes(w.id));
}
