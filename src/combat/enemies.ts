// © 2026 Hublot_Cheung · Non-commercial study and collaborative development only.
export type EnemyKind =
  'crawler' | 'drone' | 'spitter' | 'guardian' | 'bomber' | 'shield' | 'summoner' | 'spiker';
export type EnemyAttack = 'charge' | 'projectile' | 'blast' | 'summon' | 'spike';
export interface EnemyConfig {
  ward?: boolean;
  thorns?: number;
  dropMultiplier?: number;
  kind: EnemyKind;
  hp: number;
  speed: number;
  contactDamage: number;
  windupMs: number;
  activeMs: number;
  recoverMs: number;
  body: readonly [number, number, number, number];
  attack: EnemyAttack;
  range: number;
  flying?: boolean;
}
export const ENEMY_CONFIG: Record<EnemyKind, EnemyConfig> = {
  crawler: {
    kind: 'crawler',
    hp: 1,
    speed: 76,
    contactDamage: 1,
    windupMs: 240,
    activeMs: 240,
    recoverMs: 850,
    body: [18, 12, 3, 6],
    attack: 'charge',
    range: 32,
  },
  drone: {
    kind: 'drone',
    hp: 1,
    speed: 100,
    contactDamage: 1,
    windupMs: 300,
    activeMs: 300,
    recoverMs: 1200,
    body: [16, 12, 4, 4],
    attack: 'charge',
    range: 40,
    flying: true,
  },
  spitter: {
    kind: 'spitter',
    hp: 1,
    speed: 0,
    contactDamage: 1,
    windupMs: 160,
    activeMs: 120,
    recoverMs: 2320,
    body: [18, 16, 4, 8],
    attack: 'projectile',
    range: 300,
  },
  guardian: {
    kind: 'guardian',
    hp: 3,
    speed: 175,
    contactDamage: 1,
    windupMs: 570,
    activeMs: 380,
    recoverMs: 2150,
    body: [22, 30, 9, 10],
    attack: 'charge',
    range: 160,
    flying: true,
  },
  bomber: {
    kind: 'bomber',
    hp: 2,
    speed: 42,
    contactDamage: 2,
    windupMs: 850,
    activeMs: 100,
    recoverMs: 1600,
    body: [20, 22, 6, 10],
    attack: 'blast',
    range: 64,
  },
  shield: {
    kind: 'shield',
    hp: 3,
    speed: 135,
    contactDamage: 1,
    windupMs: 500,
    activeMs: 320,
    recoverMs: 1400,
    body: [22, 28, 5, 4],
    attack: 'charge',
    range: 96,
  },
  summoner: {
    kind: 'summoner',
    hp: 2,
    speed: 0,
    contactDamage: 1,
    windupMs: 700,
    activeMs: 100,
    recoverMs: 5000,
    body: [20, 28, 6, 4],
    attack: 'summon',
    range: 240,
  },
  spiker: {
    kind: 'spiker',
    hp: 2,
    speed: 0,
    contactDamage: 2,
    windupMs: 750,
    activeMs: 220,
    recoverMs: 2200,
    body: [24, 18, 4, 14],
    attack: 'spike',
    range: 200,
  },
};
/** Ordered per-theme pools: ground slots select seven types; air slots keep drones. */
export const THEME_ENEMIES: readonly (readonly EnemyKind[])[] = [
  ['crawler', 'shield', 'bomber', 'spitter', 'guardian', 'summoner', 'spiker', 'drone'],
  ['shield', 'spitter', 'guardian', 'crawler', 'spiker', 'bomber', 'summoner', 'drone'],
  ['spitter', 'summoner', 'spiker', 'bomber', 'crawler', 'shield', 'guardian', 'drone'],
  ['guardian', 'bomber', 'shield', 'summoner', 'spiker', 'crawler', 'spitter', 'drone'],
];
export const ENCOUNTER = {
  blastRadius: 68,
  spikeWidth: 28,
  spikeHeight: 38,
  summonCap: 2,
  summonOffset: 28,
  cueTint: 0xffda83,
  shieldTint: 0x82dcff,
  cueSize: 11,
  cueOffset: 10,
  shieldBreakDamage: 2.8,
} as const;
