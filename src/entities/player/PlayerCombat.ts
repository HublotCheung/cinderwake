// © 2026 Hublot_Cheung · Non-commercial study and collaborative development only.
import { RollAction } from '../../combat/roll';
import { tryParry } from '../../combat/parry';
import { COMBAT } from '../../game/config';
import { IframeTracker } from './iframes';

/** Simulation-clock defense state. Presentation and collision stay in the view. */
export class PlayerCombat {
  readonly iframes = new IframeTracker();
  readonly rollAction = new RollAction(COMBAT.roll);
  charm: string | null = 'lantern';
  guardPressedAt = -Infinity;
  lastParryAt = -Infinity;

  roll(now: number, facing: number): boolean {
    if (!this.rollAction.begin(now, facing)) return false;
    this.iframes.grant(this.rollAction.iframeUntil(), 'roll', now, COMBAT.iframePriority.roll);
    this.guardPressedAt = -Infinity;
    return true;
  }
  guard(now: number): void {
    if (this.rollAction.phase(now) === 'idle') this.guardPressedAt = now;
  }
  parry(now: number): boolean {
    if (tryParry(this.guardPressedAt, now, { equipped: this.charm === 'lantern',
      windowMs: COMBAT.parry.windowMs }) !== 'success') return false;
    this.guardPressedAt = -Infinity; // One timed press cannot parry an entire volley.
    this.lastParryAt = now;
    this.iframes.grant(now + COMBAT.parry.rewardIframesMs, 'hurt', now, COMBAT.iframePriority.hurt);
    return true;
  }
  syncPowerup(now: number, remainingSeconds: number): void {
    if (remainingSeconds > 0) {
      this.iframes.grant(now + remainingSeconds * 1000, 'powerup', now, COMBAT.iframePriority.powerup);
    } else if (this.iframes.current(now) === 'powerup') this.iframes.clear(now);
  }
  reset(now: number): void {
    this.iframes.clear(now);
    this.rollAction.reset();
    this.guardPressedAt = this.lastParryAt = -Infinity;
  }
}
