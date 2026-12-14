// © 2026 Hublot_Cheung · Non-commercial study and collaborative development only.
export type EnemyKind = 'crawler' | 'drone' | 'spitter' | 'guardian';
export interface EnemyConfig {
  kind: EnemyKind; hp: number; speed: number; contactDamage: number;
  windupMs: number; activeMs: number; recoverMs: number;
  body: readonly [number, number, number, number];
}
export const ENEMY_CONFIG: Record<EnemyKind, EnemyConfig> = {
  crawler: { kind: 'crawler', hp: 1, speed: 38, contactDamage: 1, windupMs: 0, activeMs: 0, recoverMs: 0, body: [18, 12, 3, 6] },
  drone: { kind: 'drone', hp: 1, speed: 0, contactDamage: 1, windupMs: 0, activeMs: 0, recoverMs: 0, body: [16, 12, 4, 4] },
  spitter: { kind: 'spitter', hp: 1, speed: 0, contactDamage: 1, windupMs: 160, activeMs: 120, recoverMs: 2320, body: [18, 16, 4, 8] },
  guardian: { kind: 'guardian', hp: 3, speed: 175, contactDamage: 1, windupMs: 570, activeMs: 380, recoverMs: 2150, body: [22, 30, 9, 10] },
};
export const ENEMY_MOTION = {
  crawlerSpeed: [38, 55, 27, 44], pulseThreshold: .75, pulseMultiplier: 1.7,
  droneX: [20, 38, 13, 26], droneY: [9, 5, 16, 20],
  droneTimeScale: .0015, droneYFrequency: [1.7, 1.7, .8, 1.7],
  followGain: 4, gravity: 980, droneSpawnOffset: 10,
  guardianRange: 160, guardianReturnGain: 2, guardianBobHeight: 5,
  guardianInitial: 2, guardianOrdinalDelay: .3, guardianCycle: 3.1,
  spitterInitial: 1.2, spitterCooldown: [2.6, 2.2, 3.2, 2],
  spitterVariance: 1.2, spitterRetry: .8, spitterRange: 300,
  ledgeProbeX: 10, ledgeProbeY: 4, hazardProbeY: 2,
} as const;
