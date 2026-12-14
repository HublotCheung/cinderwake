// © 2026 Hublot_Cheung · Non-commercial study and collaborative development only.
import { Fsm } from '../core/fsm';
import type { CancelAction, WeaponDef } from './loadout';

export type AttackPhase = 'idle' | 'windup' | 'active' | 'recover';
/** Absolute simulation deadlines avoid drift; active is emitted exactly once. */
export class AttackAction {
  readonly fsm = new Fsm<AttackPhase, 'start' | 'advance' | 'cancel'>({
    initial: 'idle',
    transitions: {
      idle: { start: 'windup' },
      windup: { advance: 'active' },
      active: { advance: 'recover' },
      recover: { advance: 'idle', cancel: 'idle' },
    },
  });
  def: WeaponDef | null = null;
  private until = 0;
  private recoveryScale = 1;
  private cooldowns: Record<string, number> = {};
  begin(def: WeaponDef, now: number, recoveryScale = 1): boolean {
    if (this.fsm.state !== 'idle' || this.remaining(def.id, now) > 0) return false;
    this.def = def;
    this.recoveryScale = recoveryScale;
    this.until = now + def.windupMs;
    this.cooldowns[def.id] = now + def.cooldownMs;
    return this.fsm.send('start');
  }
  update(now: number): WeaponDef | null {
    let activated: WeaponDef | null = null;
    while (this.def && this.fsm.state !== 'idle' && now >= this.until) {
      const previous = this.fsm.state;
      this.fsm.send('advance');
      if (previous === 'windup') {
        activated = this.def;
        this.until += this.def.activeMs;
      }
      if (previous === 'active') this.until += this.def.recoverMs * this.recoveryScale;
    }
    return activated;
  }
  canCancel(action: CancelAction): boolean {
    return (
      this.fsm.state === 'idle' ||
      (this.fsm.state === 'recover' && !!this.def?.cancelableBy.includes(action))
    );
  }
  cancel(action: CancelAction): boolean {
    if (!this.canCancel(action)) return false;
    if (this.fsm.state === 'recover') this.fsm.send('cancel');
    return true;
  }
  remaining(id: string, now: number): number {
    return Math.max(0, (this.cooldowns[id] ?? 0) - now);
  }
  snapshotCooldowns(): Record<string, number> {
    return { ...this.cooldowns };
  }
  restoreCooldowns(value: Record<string, number>): void {
    this.cooldowns = { ...value };
  }
  reset(): void {
    // Reset through legal transitions; this is relocation/death, not an action cancel.
    while (this.fsm.state !== 'idle') this.fsm.send('advance');
    this.def = null;
    this.cooldowns = {};
  }
}
