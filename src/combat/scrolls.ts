// © 2026 Hublot_Cheung · Non-commercial study and collaborative development only.
import { COMBAT } from '../game/config';
import type { School, WeaponDef } from './loadout';
export type { School } from './loadout';
export type ScrollMap = Record<School, number>;
export interface ScrollState extends ScrollMap {
  order: School[];
}
export const SCHOOLS: readonly School[] = ['ember', 'echo', 'bulwark'];
export function freshScrolls(): ScrollState {
  return { ember: 0, echo: 0, bulwark: 0, order: [] };
}
export function addScroll(s: ScrollState, school: School): void {
  s[school]++;
  s.order.push(school);
}
/** The first school to reach the tied maximum wins, using acquisition history. */
export function dominantSchool(s: ScrollMap, order: readonly School[] = []): School | null {
  const max = Math.max(...SCHOOLS.map((key) => s[key]));
  if (max <= 0) return null;
  const history = 'order' in s && Array.isArray(s.order) ? (s.order as School[]) : order;
  const counts = { ember: 0, echo: 0, bulwark: 0 };
  for (const school of history) if (++counts[school] === max && s[school] === max) return school;
  // Old snapshots without history use a documented stable school order.
  return SCHOOLS.find((key) => s[key] === max)!;
}
export function weaponScaling(def: WeaponDef, s: ScrollMap): number {
  return dominantSchool(s) === def.school ? 1 + s[def.school] * COMBAT.growth.damagePerScroll : 1;
}
export function maxHpFromBulwark(s: ScrollMap, base: number): number {
  return base + s.bulwark * COMBAT.growth.hpPerScroll;
}
