// © 2026 Hublot_Cheung · Non-commercial study and collaborative development only.
import type { Rng } from '../core/rng';
import type { ChunkTag, Port } from './chunk';
import { ROOM } from './chunks/authored';
export interface GraphNode {
  id: string;
  tag: ChunkTag;
  chunkId?: string;
  optionalRunes?: ('vine' | 'ram')[];
}
export interface GraphEdge {
  a: string;
  b: string;
  via: { portA: Port; portB: Port };
}
export interface RunGraph {
  nodes: GraphNode[];
  edges: GraphEdge[];
  entry: string;
  exit: string;
  chapter: number;
}
export interface GraphConfig {
  minNodes: number;
  maxNodes: number;
}
export const GRAPH_CONFIG: GraphConfig = { minNodes: 9, maxNodes: 12 };
export function generateGraph(
  rng: Rng,
  chapter: number,
  cfg: GraphConfig = GRAPH_CONFIG,
): RunGraph {
  if (
    !Number.isInteger(cfg.minNodes) ||
    !Number.isInteger(cfg.maxNodes) ||
    cfg.minNodes < 8 ||
    cfg.maxNodes < cfg.minNodes
  )
    throw new RangeError('A chapter needs at least eight rooms');
  const count = rng.int(cfg.minNodes, cfg.maxNodes + 1);
  const middle: ChunkTag[] = ['combat', 'platforming', 'reward'];
  while (middle.length < count - 5) middle.push(rng.pick(['combat', 'platforming', 'reward']));
  rng.shuffle(middle);
  // A traversal/reward beat separates repeated patrol rooms.
  for (let i = 1; i < middle.length; i++)
    if (middle[i] === 'combat' && middle[i - 1] === 'combat') middle[i] = 'platforming';
  middle.splice(Math.floor(middle.length / 2), 0, 'shop');
  const tags: ChunkTag[] = ['entry', ...middle, 'rest', 'boss', 'exit'];
  const nodes: GraphNode[] = tags.map((tag, i) => ({
    id: `room-${i}`,
    tag,
    ...(tag === 'reward' ? { optionalRunes: ['vine', 'ram'] as ('vine' | 'ram')[] } : {}),
  }));
  // E/W spine gives a guaranteed bidirectional return route. Optional rune
  // alcoves live inside chunks and never replace a required spine edge.
  const edges = nodes.slice(1).map((n, i) => ({
    a: nodes[i].id,
    b: n.id,
    via: {
      portA: { side: 'E' as const, at: ROOM.port },
      portB: { side: 'W' as const, at: ROOM.port },
    },
  }));
  return { nodes, edges, entry: nodes[0].id, exit: nodes[nodes.length - 1].id, chapter };
}
export function connected(graph: RunGraph): boolean {
  const visited = new Set([graph.entry]),
    queue = [graph.entry];
  for (let i = 0; i < queue.length; i++) {
    for (const e of graph.edges) {
      const next = e.a === queue[i] ? e.b : e.b === queue[i] ? e.a : null;
      if (next && !visited.has(next)) {
        visited.add(next);
        queue.push(next);
      }
    }
  }
  return visited.has(graph.exit) && graph.nodes.every((n) => visited.has(n.id));
}
