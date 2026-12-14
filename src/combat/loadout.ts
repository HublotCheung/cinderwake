// © 2026 Hublot_Cheung · Non-commercial study and collaborative development only.
export type School = 'ember' | 'echo' | 'bulwark';
export type WeaponClass = 'melee' | 'ranged' | 'skill';
export type Element = 'ember' | 'frost' | 'rot' | 'none';
export type Slot = 'primary' | 'secondary' | 'skill1' | 'skill2' | 'charm';
export type CancelAction = 'roll' | 'jump' | 'pound';
export type CritRule =
  | { type: 'lowHp'; threshold: number }
  | { type: 'afterParry'; windowMs: number }
  | { type: 'bleeding' | 'always' | 'never' };
export interface WeaponDef {
  id: string;
  nameKey: string;
  slot: Slot;
  weaponClass: WeaponClass;
  school: School;
  element: Element;
  baseDamage: number;
  windupMs: number;
  activeMs: number;
  recoverMs: number;
  critRule: CritRule;
  knockback: number;
  hitstopMs: number;
  cancelableBy: CancelAction[];
  range: number;
  speed: number;
  cooldownMs: number;
}
export interface Loadout {
  primary: string;
  secondary: string;
  skill1: string | null;
  skill2: string | null;
  charm: string | null;
}
// Damage is calibrated to the campaign's 1/3 HP enemies and 12–24 HP wardens.
export const WEAPONS: readonly WeaponDef[] = [
  {
    id: 'cinderblade',
    nameKey: 'weapon.cinderblade',
    slot: 'primary',
    weaponClass: 'melee',
    school: 'ember',
    element: 'ember',
    baseDamage: 1,
    windupMs: 90,
    activeMs: 100,
    recoverMs: 180,
    critRule: { type: 'lowHp', threshold: 0.5 },
    knockback: 110,
    hitstopMs: 45,
    cancelableBy: ['roll', 'jump', 'pound'],
    range: 44,
    speed: 0,
    cooldownMs: 0,
  },
  {
    id: 'maul',
    nameKey: 'weapon.maul',
    slot: 'primary',
    weaponClass: 'melee',
    school: 'bulwark',
    element: 'none',
    baseDamage: 3,
    windupMs: 420,
    activeMs: 140,
    recoverMs: 380,
    critRule: { type: 'afterParry', windowMs: 1500 },
    knockback: 240,
    hitstopMs: 85,
    cancelableBy: ['roll'],
    range: 58,
    speed: 0,
    cooldownMs: 0,
  },
  {
    id: 'thorn',
    nameKey: 'weapon.thorn',
    slot: 'primary',
    weaponClass: 'melee',
    school: 'echo',
    element: 'rot',
    baseDamage: 0.75,
    windupMs: 55,
    activeMs: 80,
    recoverMs: 130,
    critRule: { type: 'bleeding' },
    knockback: 60,
    hitstopMs: 30,
    cancelableBy: ['roll', 'jump'],
    range: 38,
    speed: 0,
    cooldownMs: 0,
  },
  {
    id: 'emberwand',
    nameKey: 'weapon.emberwand',
    slot: 'secondary',
    weaponClass: 'ranged',
    school: 'ember',
    element: 'ember',
    baseDamage: 1,
    windupMs: 150,
    activeMs: 60,
    recoverMs: 250,
    critRule: { type: 'never' },
    knockback: 80,
    hitstopMs: 35,
    cancelableBy: ['roll', 'jump'],
    range: 360,
    speed: 340,
    cooldownMs: 0,
  },
  {
    id: 'frostbow',
    nameKey: 'weapon.frostbow',
    slot: 'secondary',
    weaponClass: 'ranged',
    school: 'bulwark',
    element: 'frost',
    baseDamage: 1.5,
    windupMs: 300,
    activeMs: 60,
    recoverMs: 280,
    critRule: { type: 'afterParry', windowMs: 1200 },
    knockback: 70,
    hitstopMs: 50,
    cancelableBy: ['roll'],
    range: 440,
    speed: 400,
    cooldownMs: 0,
  },
  {
    id: 'rotorb',
    nameKey: 'weapon.rotorb',
    slot: 'secondary',
    weaponClass: 'ranged',
    school: 'echo',
    element: 'rot',
    baseDamage: 0.8,
    windupMs: 110,
    activeMs: 90,
    recoverMs: 180,
    critRule: { type: 'bleeding' },
    knockback: 50,
    hitstopMs: 30,
    cancelableBy: ['roll', 'jump'],
    range: 280,
    speed: 250,
    cooldownMs: 0,
  },
  {
    id: 'flare',
    nameKey: 'weapon.flare',
    slot: 'skill1',
    weaponClass: 'skill',
    school: 'ember',
    element: 'ember',
    baseDamage: 3,
    windupMs: 200,
    activeMs: 160,
    recoverMs: 300,
    critRule: { type: 'never' },
    knockback: 180,
    hitstopMs: 75,
    cancelableBy: ['roll'],
    range: 100,
    speed: 0,
    cooldownMs: 6000,
  },
  {
    id: 'nova',
    nameKey: 'weapon.nova',
    slot: 'skill2',
    weaponClass: 'skill',
    school: 'bulwark',
    element: 'frost',
    baseDamage: 2,
    windupMs: 160,
    activeMs: 180,
    recoverMs: 260,
    critRule: { type: 'afterParry', windowMs: 1500 },
    knockback: 220,
    hitstopMs: 65,
    cancelableBy: ['roll'],
    range: 120,
    speed: 0,
    cooldownMs: 8000,
  },
];
export const DEFAULT_LOADOUT: Loadout = {
  primary: 'cinderblade',
  secondary: 'emberwand',
  skill1: 'flare',
  skill2: 'nova',
  charm: 'lantern',
};
export function weapon(id: string): WeaponDef {
  const def = WEAPONS.find((item) => item.id === id);
  if (!def) throw new Error(`Unknown weapon: ${id}`);
  return def;
}
export function equip(loadout: Loadout, slot: Slot, id: string | null): boolean {
  if (slot === 'charm') {
    if (id !== null && id !== 'lantern') return false;
  } else if (id === null) {
    if (slot === 'primary' || slot === 'secondary') return false;
  } else if (!WEAPONS.some((def) => def.id === id && def.slot === slot)) return false;
  Object.assign(loadout, { [slot]: id });
  return true;
}
export interface CritContext {
  hp: number;
  maxHp: number;
  now: number;
  lastParryAt: number;
  bleeding: boolean;
}
export function isCritical(rule: CritRule, ctx: CritContext): boolean {
  switch (rule.type) {
    case 'always':
      return true;
    case 'never':
      return false;
    case 'bleeding':
      return ctx.bleeding;
    case 'lowHp':
      return ctx.maxHp > 0 && ctx.hp / ctx.maxHp <= rule.threshold;
    case 'afterParry':
      return ctx.now >= ctx.lastParryAt && ctx.now - ctx.lastParryAt <= rule.windowMs;
  }
}
