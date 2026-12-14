// © 2026 Hublot_Cheung · Non-commercial study and collaborative development only.
export { ENEMY_CONFIG, type EnemyKind, type EnemyConfig } from '../../combat/enemies';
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
