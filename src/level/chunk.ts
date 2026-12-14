// © 2026 Hublot_Cheung · Non-commercial study and collaborative development only.
import type { LevelData } from '../game/levels';
import { MOVE, TILE } from '../game/config';

export interface Port {
  side: 'N' | 'S' | 'E' | 'W';
  at: number;
}
export type ChunkTag =
  'combat' | 'platforming' | 'reward' | 'shop' | 'rest' | 'boss' | 'entry' | 'exit';
export interface Chunk extends LevelData {
  chunkId: string;
  ports: Port[];
  tags: ChunkTag[];
  difficulty: 1 | 2 | 3;
  /** Maximum required vertical step in tiles, without a rune. */
  minClearance: number;
}
export const BASIC_JUMP_TILES = Math.floor(MOVE.jumpVelocity ** 2 / (2 * MOVE.gravityRise * TILE));
export function asChunk(level: LevelData, chunkId: string): Chunk {
  return { ...level, chunkId, ports: [], tags: [], difficulty: 1, minClearance: 0 };
}
export function checkChunk(chunk: Chunk): string[] {
  const errors: string[] = [];
  if (chunk.tiles.length !== chunk.width * chunk.height) errors.push('tile length');
  if (chunk.minClearance > BASIC_JUMP_TILES) errors.push('jump clearance');
  for (const port of chunk.ports) {
    const horizontal = port.side === 'E' || port.side === 'W';
    const x = horizontal ? (port.side === 'E' ? chunk.width - 1 : 0) : port.at;
    const y = horizontal ? port.at : port.side === 'S' ? chunk.height - 1 : 0;
    if (!Number.isInteger(port.at) || x < 0 || y < 0 || x >= chunk.width || y >= chunk.height) {
      errors.push('port bounds');
      continue;
    }
    const bodyTiles = Math.ceil(MOVE.bodyHeight / TILE);
    for (let dy = 0; dy < bodyTiles; dy++) {
      if (y - dy < 0 || chunk.tiles[(y - dy) * chunk.width + x] !== 0)
        errors.push('port obstruction');
    }
    if (horizontal && ![1, 2].includes(chunk.tiles[(y + 1) * chunk.width + x]))
      errors.push('port support');
    if (
      chunk.entities.some((e) => e.type === 'crate' && e.x === x && Math.abs(e.y - y) < bodyTiles)
    )
      errors.push('port entity');
  }
  return errors;
}
