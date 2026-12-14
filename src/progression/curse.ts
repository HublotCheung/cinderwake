// © 2026 Hublot_Cheung · Non-commercial study and collaborative development only.
export const CURSE = {
  duration: 30,
  kills: 3,
  rewardScrolls: 2,
  spawnOffset: 6,
  guardianOffsets: [4, 8, 12],
  interactX: 32,
  interactY: 40,
  tint: 0xda9fe8,
  labelY: 34,
} as const;
export interface CurseSnapshot {
  id: string;
  until: number;
  kills: number;
  phase: 'active' | 'won' | 'failed' | 'claimed';
}
/** Time is the saved simulation clock: pause, hitstop and page close do not tick. */
export class CursedChallenge {
  constructor(readonly data: CurseSnapshot) {}
  static begin(id: string, now: number): CursedChallenge {
    return new CursedChallenge({ id, until: now + CURSE.duration, kills: 0, phase: 'active' });
  }
  tick(now: number): void {
    if (this.data.phase === 'active' && now >= this.data.until) this.data.phase = 'failed';
  }
  kill(now: number): void {
    this.tick(now);
    if (this.data.phase !== 'active') return;
    this.data.kills++;
    if (this.data.kills >= CURSE.kills) this.data.phase = 'won';
  }
  hit(now: number): boolean {
    this.tick(now);
    if (this.data.phase !== 'active') return false;
    this.data.phase = 'failed';
    return true;
  }
  claim(): boolean {
    if (this.data.phase !== 'won') return false;
    this.data.phase = 'claimed';
    return true;
  }
  lethalDamage(amount: number, hp: number, now: number): number {
    this.tick(now);
    return this.data.phase === 'active' && Number.isFinite(amount) && amount > 0
      ? Math.max(hp, amount)
      : amount;
  }
}
export function restoreCurse(value: unknown): CurseSnapshot | null {
  if (!value || typeof value !== 'object') return null;
  const v = value as Partial<CurseSnapshot>;
  if (
    typeof v.id !== 'string' ||
    !v.id ||
    v.id.length > 160 ||
    typeof v.until !== 'number' ||
    !Number.isFinite(v.until) ||
    v.until < 0 ||
    typeof v.kills !== 'number' ||
    !Number.isInteger(v.kills) ||
    v.kills < 0 ||
    v.kills > CURSE.kills ||
    !['active', 'won', 'failed', 'claimed'].includes(v.phase ?? '')
  )
    return null;
  return { id: v.id, until: v.until, kills: v.kills, phase: v.phase! };
}
