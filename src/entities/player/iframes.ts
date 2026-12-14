// © 2026 Hublot_Cheung · Non-commercial study and collaborative development only.
export type IframeSource = 'hurt' | 'roll' | 'powerup';

/** Absolute simulation timestamps. Pauses never consume a defensive window. */
export class IframeTracker {
  private until = 0;
  private source: IframeSource | null = null;
  private priority = -Infinity;

  grant(untilMs: number, source: IframeSource, now: number, priority: number): void {
    if (
      !Number.isFinite(untilMs) ||
      !Number.isFinite(now) ||
      !Number.isFinite(priority) ||
      untilMs <= now
    )
      return;
    if (!this.active(now) || priority > this.priority) {
      this.until = untilMs;
      this.source = source;
      this.priority = priority;
    } else if (priority === this.priority && untilMs > this.until) {
      this.until = untilMs;
      this.source = source;
    }
  }

  active(now: number): boolean {
    return now < this.until && this.source !== null;
  }
  current(now: number): IframeSource | null {
    return this.active(now) ? this.source : null;
  }
  remaining(now: number): number {
    return this.active(now) ? this.until - now : 0;
  }
  clear(now: number): void {
    this.until = now;
    this.source = null;
    this.priority = -Infinity;
  }
}
