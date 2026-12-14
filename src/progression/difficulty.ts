// © 2026 Hublot_Cheung · Non-commercial study and collaborative development only.
import type { EnemyConfig } from '../combat/enemies';
import { ELITE } from '../combat/affixes';

export const CELLS = [
  { hp: 1, damage: 1, healing: 1, eliteChance: 0.12, affixes: 1, extraVolley: 0 },
  { hp: 1.2, damage: 1.15, healing: 0.75, eliteChance: 0.18, affixes: 1, extraVolley: 0 },
  { hp: 1.45, damage: 1.3, healing: 0.5, eliteChance: 0.25, affixes: 1, extraVolley: 1 },
  { hp: 1.75, damage: 1.5, healing: 0.25, eliteChance: 0.32, affixes: 2, extraVolley: 1 },
  { hp: 2.1, damage: 1.75, healing: 0, eliteChance: 0.4, affixes: 2, extraVolley: 2 },
] as const;
export function clampCell(cell: number): number {
  return Number.isFinite(cell) ? Math.max(0, Math.min(CELLS.length - 1, Math.floor(cell))) : 0;
}
export function rulesForCell(cell: number) {
  return CELLS[clampCell(cell)];
}
export function scaleForCell<T extends { hp: number; contactDamage: number }>(
  base: T,
  cell: number,
): T {
  const rules = rulesForCell(cell);
  return { ...base, hp: base.hp * rules.hp, contactDamage: base.contactDamage * rules.damage };
}
export function scaleEnemy(base: EnemyConfig, cell: number): EnemyConfig {
  const result = scaleForCell(base, cell);
  if (result.contactDamage > base.contactDamage)
    result.windupMs = Math.max(
      result.windupMs,
      result.contactDamage * ELITE.minimumWarningPerDamage,
    );
  return result;
}
export function healingPointCount(total: number, cell: number): number {
  return Math.ceil(total * rulesForCell(cell).healing);
}
