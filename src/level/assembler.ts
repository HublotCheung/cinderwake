// © 2026 Hublot_Cheung · Non-commercial study and collaborative development only.
import type { LevelData } from '../game/levels';
import type { Rng } from '../core/rng';
import { checkChunk, type Chunk, type Port } from './chunk';
import { connected, type RunGraph } from './graph';
import { THEME_ENEMIES } from '../combat/enemies';

interface Placement {
  chunk: Chunk;
  x: number;
  y: number;
  id: string;
}
function point(c: Chunk, p: Port): { x: number; y: number } {
  return {
    x: p.side === 'E' ? c.width : p.side === 'W' ? 0 : p.at,
    y: p.side === 'S' ? c.height : p.side === 'N' ? 0 : p.at,
  };
}
export function assemble(graph: RunGraph, library: readonly Chunk[], rng: Rng): LevelData {
  if (!connected(graph)) throw new Error('Disconnected room graph');
  const placed = new Map<string, Placement>();
  const selected = new Map(
    graph.nodes.map((n) => {
      const candidates = library.filter(
        (c) =>
          c.index === graph.chapter &&
          (n.chunkId ? c.chunkId === n.chunkId : c.tags.includes(n.tag)),
      );
      const chunk = rng.pick(candidates);
      if (checkChunk(chunk).length) throw new Error(`Invalid chunk ${chunk.chunkId}`);
      return [n.id, chunk] as const;
    }),
  );
  placed.set(graph.entry, { chunk: selected.get(graph.entry)!, x: 0, y: 0, id: graph.entry });
  const queue = [graph.entry];
  const opposite = { E: 'W', W: 'E', N: 'S', S: 'N' };
  for (let i = 0; i < queue.length; i++) {
    const source = placed.get(queue[i])!;
    for (const edge of graph.edges.filter((e) => e.a === source.id || e.b === source.id)) {
      const forward = edge.a === source.id;
      const id = forward ? edge.b : edge.a;
      const a = forward ? edge.via.portA : edge.via.portB;
      const b = forward ? edge.via.portB : edge.via.portA;
      const chunk = selected.get(id)!;
      if (
        !chunk ||
        opposite[a.side] !== b.side ||
        !source.chunk.ports.some((p) => p.side === a.side && p.at === a.at) ||
        !chunk.ports.some((p) => p.side === b.side && p.at === b.at)
      )
        throw new Error('Incompatible ports');
      const pa = point(source.chunk, a),
        pb = point(chunk, b);
      const x = source.x + pa.x - pb.x,
        y = source.y + pa.y - pb.y;
      const existing = placed.get(id);
      if (existing) {
        if (existing.x !== x || existing.y !== y) throw new Error('Conflicting graph placement');
      } else {
        placed.set(id, { chunk, x, y, id });
        queue.push(id);
      }
    }
  }
  const rooms = [...placed.values()];
  const left = Math.min(...rooms.map((p) => p.x)),
    top = Math.min(...rooms.map((p) => p.y));
  rooms.forEach((p) => {
    p.x -= left;
    p.y -= top;
  });
  const width = Math.max(...rooms.map((p) => p.x + p.chunk.width));
  const height = Math.max(...rooms.map((p) => p.y + p.chunk.height));
  const entry = placed.get(graph.entry)!;
  const level: LevelData = {
    index: graph.chapter,
    theme: entry.chunk.theme,
    width,
    height,
    tiles: new Uint8Array(width * height),
    entities: [],
    decor: [],
    vaults: [],
    runeGates: [],
    regions: rooms.map((p) => ({
      x: p.x,
      width: p.chunk.width,
      role: graph.nodes.find((n) => n.id === p.id)!.tag,
    })),
    spawn: { x: entry.x + entry.chunk.spawn.x, y: entry.y + entry.chunk.spawn.y },
    actKey: entry.chunk.actKey,
  };
  const occupied = new Uint8Array(width * height);
  for (const p of rooms) {
    const c = p.chunk,
      prefix = `${rng.seed}:${p.id}:`;
    for (let y = 0; y < c.height; y++)
      for (let x = 0; x < c.width; x++) {
        const offset = (p.y + y) * width + p.x + x;
        if (occupied[offset]) throw new Error('Overlapping chunks');
        occupied[offset] = 1;
        level.tiles[offset] = c.tiles[y * c.width + x];
      }
    level.entities.push(
      ...c.entities.map((e, n) => ({
        ...e,
        type:
          c.tags.includes('combat') && (e.type === 'crawler' || e.type === 'spitter')
            ? rng.pick(THEME_ENEMIES[graph.chapter].filter((kind) => kind !== 'drone'))
            : e.type,
        x: e.x + p.x,
        y: e.y + p.y,
        id: prefix + (e.id ?? n),
      })),
    );
    level.decor.push(...c.decor.map((e) => ({ ...e, x: e.x + p.x, y: e.y + p.y })));
    level.runeGates!.push(
      ...(c.runeGates ?? []).map((g) => ({
        ...g,
        id: prefix + g.id,
        x: g.x + p.x,
        y: g.y + p.y,
      })),
    );
    level.vaults.push(
      ...c.vaults.map((v) => ({
        ...v,
        id: prefix + v.id,
        x: v.x + p.x,
        y: v.y + p.y,
        switches: v.switches.map((s) => ({ x: s.x + p.x, y: s.y + p.y })),
      })),
    );
    if (c.bossArena) {
      if (level.bossArena) throw new Error('Multiple boss arenas');
      level.bossArena = {
        x1: c.bossArena.x1 + p.x,
        x2: c.bossArena.x2 + p.x,
        floor: c.bossArena.floor + p.y,
      };
    }
  }
  return level;
}
