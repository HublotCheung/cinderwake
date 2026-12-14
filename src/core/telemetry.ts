// © 2026 Hublot_Cheung · Non-commercial study and collaborative development only.
export const TELEMETRY = {
  capacity: 200,
  stallSeconds: 20,
  chunkPixels: 512,
  maxSeconds: 86400,
} as const;
export interface LocalEvent {
  kind: 'death' | 'stall' | 'complete';
  chapter: number;
  cell: number;
  chunk: number;
  x: number;
  y: number;
  elapsed: number;
  build: string[];
}
const ids = new Set([
  'cinderblade',
  'maul',
  'thorn',
  'emberwand',
  'frostbow',
  'rotorb',
  'flare',
  'nova',
  'lantern',
]);
const bound = (v: unknown, max: number) =>
  typeof v === 'number' && Number.isFinite(v) ? Math.max(0, Math.min(max, Math.floor(v))) : 0;
/** Allow-list only. Seeds, arbitrary labels, URLs and identifiers never persist. */
export function sanitizeEvent(value: unknown): LocalEvent | null {
  if (!value || typeof value !== 'object') return null;
  const v = value as Record<string, unknown>;
  if (v.kind !== 'death' && v.kind !== 'stall' && v.kind !== 'complete') return null;
  return {
    kind: v.kind,
    chapter: bound(v.chapter, 3),
    cell: bound(v.cell, 4),
    chunk: bound(v.chunk, 1024),
    x: bound(v.x, 65536),
    y: bound(v.y, 65536),
    elapsed: bound(v.elapsed, TELEMETRY.maxSeconds),
    build: Array.isArray(v.build)
      ? [
          ...new Set(v.build.filter((id): id is string => typeof id === 'string' && ids.has(id))),
        ].slice(0, 9)
      : [],
  };
}
export class LocalEvents {
  private events: LocalEvent[] = [];
  get snapshot(): LocalEvent[] {
    return this.events.map((e) => ({ ...e, build: [...e.build] }));
  }
  restore(value: unknown): void {
    this.events = Array.isArray(value)
      ? value
          .map(sanitizeEvent)
          .filter((e): e is LocalEvent => !!e)
          .slice(-TELEMETRY.capacity)
      : [];
  }
  record(enabled: boolean, value: unknown): boolean {
    if (!enabled) return false;
    const event = sanitizeEvent(value);
    if (!event) return false;
    this.events.push(event);
    if (this.events.length > TELEMETRY.capacity) this.events.shift();
    return true;
  }
  clear(): void {
    this.events = [];
  }
}
