// © 2026 Hublot_Cheung · Non-commercial study and collaborative development only.
export const QUALITY = {
  low: { lights: 8, particles: 0.35, ambient: false },
  medium: { lights: 24, particles: 0.65, ambient: true },
  high: { lights: 48, particles: 1, ambient: true },
} as const;
export type Quality = keyof typeof QUALITY;
export interface PerformanceSettings {
  quality: Quality;
  frameRate: 30 | 60;
  particles: 'off' | 'low' | 'full';
  reducedMotion: boolean;
}
export function particleCount(count: number, settings: PerformanceSettings): number {
  const density = settings.particles === 'off' ? 0 : settings.particles === 'low' ? 0.5 : 1;
  return Math.ceil(
    count * QUALITY[settings.quality].particles * density * (settings.reducedMotion ? 0.5 : 1),
  );
}
export const POOL_LIMITS = { projectile: 128, enemy: 256, effect: 160 } as const;
export const MAX_PARTICLES = 256;
