// © 2026 Hublot_Cheung · Non-commercial study and collaborative development only.
import { COMBAT } from '../game/config';
import type { School, WeaponClass } from './loadout';
import type { ScrollMap } from './scrolls';
export interface CombatModifier {
  damage: number;
  parryHeal: number;
  poundRadius: number;
  recovery: number;
  incoming: number;
}
export interface ModifierContext {
  hp: number;
  maxHp: number;
  weaponClass: WeaponClass;
}
export interface MutationDef {
  id: string;
  school: School;
  nameKey: string;
  apply(ctx: ModifierContext, result: CombatModifier): void;
}
const cfg = COMBAT.growth;
export const MUTATIONS: readonly MutationDef[] = [
  {
    id: 'desperation',
    school: 'ember',
    nameKey: 'mutation.desperation',
    apply: (ctx, m) => {
      if (ctx.hp / ctx.maxHp <= cfg.lowHpThreshold) m.damage *= 1 + cfg.lowHpBonus;
    },
  },
  {
    id: 'reprieve',
    school: 'echo',
    nameKey: 'mutation.reprieve',
    apply: (_ctx, m) => {
      m.parryHeal += cfg.parryHeal;
    },
  },
  {
    id: 'quake',
    school: 'bulwark',
    nameKey: 'mutation.quake',
    apply: (_ctx, m) => {
      m.poundRadius *= cfg.poundRadius;
    },
  },
  {
    id: 'focus',
    school: 'echo',
    nameKey: 'mutation.focus',
    apply: (ctx, m) => {
      if (ctx.weaponClass === 'ranged') m.damage *= 1 + cfg.rangedBonus;
    },
  },
  {
    id: 'tempo',
    school: 'ember',
    nameKey: 'mutation.tempo',
    apply: (_ctx, m) => {
      m.recovery *= cfg.recoveryScale;
    },
  },
  {
    id: 'bark',
    school: 'bulwark',
    nameKey: 'mutation.bark',
    apply: (_ctx, m) => {
      m.incoming *= 1 - cfg.armorReduction;
    },
  },
];
export function canEquipMutation(
  id: string,
  equipped: readonly string[],
  scrolls: ScrollMap,
): boolean {
  const def = MUTATIONS.find((m) => m.id === id);
  return (
    !!def &&
    !equipped.includes(id) &&
    equipped.length < cfg.mutationSlots &&
    scrolls[def.school] >= cfg.mutationThreshold
  );
}
export function modifiers(ids: readonly string[], ctx: ModifierContext): CombatModifier {
  const result = { damage: 1, parryHeal: 0, poundRadius: 1, recovery: 1, incoming: 1 };
  // Canonical table order, once per mutation, independent of UI equip order.
  for (const def of MUTATIONS) if (ids.includes(def.id)) def.apply(ctx, result);
  return result;
}
