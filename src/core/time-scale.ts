// © 2026 Hublot_Cheung · Non-commercial study and collaborative development only.
export class TimeScaler {
  private stops: { start: number; end: number }[] = [];

  /** Union of real-clock windows: concurrent hits never add their durations. */
  hitstop(durationMs: number, now: number): void {
    if (!Number.isFinite(durationMs) || !Number.isFinite(now) || durationMs <= 0) return;
    this.stops = this.stops.filter((stop) => stop.end > now);
    this.stops.push({ start: now, end: now + durationMs });
  }

  scale(now: number): number {
    this.stops = this.stops.filter((stop) => stop.end > now);
    return this.stops.some((stop) => stop.start <= now) ? 0 : 1;
  }

  clear(): void {
    this.stops = [];
  }
}
