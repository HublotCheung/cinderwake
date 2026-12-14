// © 2026 Hublot_Cheung · Non-commercial study and collaborative development only.
/** Mulberry32. Keep the algorithm stable: shared seeds depend on this sequence. */
export class Rng {
  private state: number;
  private readonly initialSeed: number;

  constructor(seed: number) {
    this.initialSeed = seed >>> 0 || 0x9e3779b9;
    this.state = this.initialSeed;
  }

  get seed(): number {
    return this.initialSeed;
  }
  snapshot(): number {
    return this.state;
  }
  restore(state: number): void {
    if (!Number.isInteger(state) || state < 0 || state > 0xffffffff)
      throw new RangeError('Invalid RNG state');
    this.state = state;
  }

  next(): number {
    this.state = (this.state + 0x6d2b79f5) >>> 0;
    let value = this.state;
    value = Math.imul(value ^ (value >>> 15), value | 1);
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  }

  int(min: number, maxExclusive: number): number {
    if (!Number.isSafeInteger(min) || !Number.isSafeInteger(maxExclusive) || maxExclusive <= min) {
      throw new RangeError('Rng.int requires a nonempty integer interval');
    }
    return min + Math.floor(this.next() * (maxExclusive - min));
  }

  pick<T>(arr: readonly T[]): T {
    if (!arr.length) throw new RangeError('Rng.pick requires a nonempty array');
    return arr[this.int(0, arr.length)];
  }

  chance(p: number): boolean {
    return this.next() < Math.max(0, Math.min(1, p));
  }

  shuffle<T>(arr: T[]): T[] {
    for (let i = arr.length - 1; i > 0; i--) {
      const j = this.int(0, i + 1);
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }
}

/** FNV-1a over UTF-16 code units, stable across supported JS engines. */
export function hashSeed(str: string): number {
  let hash = 0x811c9dc5;
  for (let i = 0; i < str.length; i++) {
    hash = Math.imul(hash ^ str.charCodeAt(i), 0x01000193);
  }
  return hash >>> 0;
}
