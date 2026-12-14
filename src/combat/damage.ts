// © 2026 Hublot_Cheung · Non-commercial study and collaborative development only.
import { COMBAT, STOMP } from '../game/config';
export interface DamageInfo {
  amount: number;
  sourceX: number;
  sourceY: number;
  element?: 'ember' | 'frost' | 'rot';
  crit?: boolean;
  ignoreIframes?: boolean;
}
export interface DamageTarget {
  hp: number;
  /** Absolute end timestamp in milliseconds, on the caller's simulation clock. */
  iframes: number;
  invulnSource: string | null;
  x?: number;
}
export interface DamageResult {
  dealt: number;
  died: boolean;
  knockbackDir: number;
}
export function computeDamage(target: DamageTarget, info: DamageInfo, now: number): DamageResult {
  const knockbackDir = (target.x ?? 0) < info.sourceX ? -1 : 1;
  const blocked =
    target.iframes > now && (target.invulnSource === 'powerup' || !info.ignoreIframes);
  const amount = Number.isFinite(info.amount) ? Math.max(0, info.amount) : 0;
  const dealt = blocked
    ? 0
    : Math.min(Math.max(0, target.hp), amount * (info.crit ? COMBAT.criticalMultiplier : 1));
  return { dealt, died: target.hp > 0 && dealt >= target.hp, knockbackDir };
}
export function isStomp(vy: number, playerBottom: number, enemyTop: number, cfg = STOMP): boolean {
  return vy > cfg.minVelocity && playerBottom < enemyTop + cfg.topTolerance;
}
