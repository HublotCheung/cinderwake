// © 2026 Hublot_Cheung · Non-commercial study and collaborative development only.
export interface RollConfig {
  durationMs: number;
  iframeMs: number;
  speed: number;
  cooldownMs: number;
  recoveryMs: number;
}
export type RollPhase = 'idle' | 'roll' | 'recover';

/** Pure timing and displacement; the view applies the velocity to Arcade physics. */
export class RollAction {
  private startedAt = -Infinity;
  private direction = 1;
  constructor(readonly cfg: RollConfig) {}

  begin(now: number, facing: number): boolean {
    if (!Number.isFinite(now) || this.phase(now) !== 'idle' || this.cooldown(now) > 0) return false;
    this.startedAt = now;
    this.direction = facing < 0 ? -1 : 1;
    return true;
  }
  phase(now: number): RollPhase {
    if (now < this.startedAt + this.cfg.durationMs) return 'roll';
    if (now < this.startedAt + this.cfg.durationMs + this.cfg.recoveryMs) return 'recover';
    return 'idle';
  }
  cooldown(now: number): number {
    return Math.max(0, this.startedAt + this.cfg.cooldownMs - now);
  }
  iframeUntil(): number {
    return this.startedAt + this.cfg.iframeMs;
  }
  facing(): number {
    return this.direction;
  }

  /** Integrate a partial final frame, preserving the configured travel distance. */
  velocity(now: number, stepMs: number): number {
    if (stepMs <= 0 || this.phase(now) !== 'roll') return 0;
    const activeMs = Math.min(stepMs, this.startedAt + this.cfg.durationMs - now);
    return (this.direction * this.cfg.speed * activeMs) / stepMs;
  }
  reset(): void {
    this.startedAt = -Infinity;
    this.direction = 1;
  }
}
