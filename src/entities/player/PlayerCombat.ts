// © 2026 Hublot_Cheung · Non-commercial study and collaborative development only.
import { RollAction } from '../../combat/roll';
import { tryParry } from '../../combat/parry';
import { COMBAT } from '../../game/config';
import { IframeTracker } from './iframes';
import { AttackAction } from '../../combat/attack';
import { DEFAULT_LOADOUT, type Loadout, type WeaponClass } from '../../combat/loadout';
import { freshScrolls } from '../../combat/scrolls';
import { modifiers } from '../../combat/modifiers';

/** Simulation-clock defense state. Presentation and collision stay in the view. */
export class PlayerCombat {
  readonly iframes = new IframeTracker();
  readonly rollAction = new RollAction(COMBAT.roll);
  readonly attack = new AttackAction();
  loadout: Loadout = { ...DEFAULT_LOADOUT };
  scrolls = freshScrolls();
  mutations: string[] = [];
  unspentScrolls = 0;
  activeSlot: 'primary' | 'secondary' = 'primary';
  get charm(): string | null { return this.loadout.charm; }
  set charm(value: string | null) { this.loadout.charm = value; }
  modifiers(hp: number, maxHp: number, weaponClass: WeaponClass = 'melee') {
    return modifiers(this.mutations, {hp,maxHp,weaponClass});
  }
  buildSnapshot() {
    return {loadout:{...this.loadout},scrolls:{...this.scrolls,order:[...this.scrolls.order]},
      mutations:[...this.mutations],unspentScrolls:this.unspentScrolls,activeSlot:this.activeSlot,
      cooldowns:this.attack.snapshotCooldowns()};
  }
  restoreBuild(s: ReturnType<PlayerCombat['buildSnapshot']>): void {
    this.loadout={...s.loadout};this.scrolls={...s.scrolls,order:[...s.scrolls.order]};
    this.mutations=[...s.mutations];this.unspentScrolls=s.unspentScrolls;this.activeSlot=s.activeSlot;
    this.attack.restoreCooldowns(s.cooldowns);
  }
  guardPressedAt = -Infinity;
  lastParryAt = -Infinity;

  roll(now: number, facing: number): boolean {
    if (!this.attack.canCancel('roll')) return false;
    if (!this.rollAction.begin(now, facing)) return false;
    this.attack.cancel('roll');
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
    this.attack.reset();
    this.guardPressedAt = this.lastParryAt = -Infinity;
  }
}
