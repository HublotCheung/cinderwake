// © 2026 Hublot_Cheung · Non-commercial study and collaborative development only.
export interface ParryConfig {
  equipped: boolean;
  windowMs: number;
}
export type ParryResult = 'success' | 'fail' | 'no-charm';
/** Inclusive window: a guard at impact or exactly windowMs earlier is valid. */
export function tryParry(guardPressedAt: number, hitAt: number, cfg: ParryConfig): ParryResult {
  if (!cfg.equipped) return 'no-charm';
  const age = hitAt - guardPressedAt;
  return Number.isFinite(age) && age >= 0 && age <= cfg.windowMs ? 'success' : 'fail';
}

export function accumulateStun(
  current: number,
  amount: number,
  threshold: number,
): {
  value: number;
  stunned: boolean;
} {
  const value = Math.max(0, current) + Math.max(0, amount);
  const stunned = threshold > 0 && value >= threshold;
  return { value: stunned ? 0 : value, stunned };
}
