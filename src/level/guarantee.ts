// © 2026 Hublot_Cheung · Non-commercial study and collaborative development only.
import { MOVE, TILE } from '../game/config';
import type { LevelData } from '../game/levels';
import { Rng } from '../core/rng';
import { assemble } from './assembler';
import { generateGraph } from './graph';
import { CHUNKS } from './chunks/library';

export interface GuaranteeReq {
  scrolls: number;
  healPoints: number;
  weaponCrates: number;
  maxRerolls: number;
}
export interface GuaranteeReport {
  reachable: boolean;
  scrolls: number;
  healPoints: number;
  weaponCrates: number;
  rerolls: number;
}
export const GUARANTEE: GuaranteeReq = {
  scrolls: 3,
  healPoints: 1,
  weaponCrates: 1,
  maxRerolls: 3,
};
const SAMPLE_DT = 1 / 120;
const MAX_FLIGHT = 1.5;
const EPSILON = 0.001;

/** Standing surfaces, not empty-cell flood fill. Jump arcs use the player's
 * held-jump gravity/apex and body size; one-way platforms block only descent.
 * Deliberately excludes combat, moving lifts, damage boosts and rune powers. */
export function reachableSurfaces(level: LevelData): Set<number> {
  const { width, height } = level;
  const tiles = level.tiles.slice();
  // Locked gates are obstacles, never removed to make a guarantee pass.
  for (const gate of level.runeGates ?? [])
    if (gate.kind === 'ram')
      for (let y = gate.y; y < gate.y + gate.height; y++)
        for (let x = gate.x; x < gate.x + gate.width; x++) tiles[y * width + x] = 1;
  const tile = (x: number, y: number) =>
    x < 0 || x >= width || y < 0 || y >= height ? 1 : tiles[y * width + x];
  const clear = (cx: number, feet: number): boolean => {
    const half = MOVE.bodyWidth / TILE / 2;
    for (
      let y = Math.floor(feet - MOVE.bodyHeight / TILE + EPSILON);
      y <= Math.floor(feet - EPSILON);
      y++
    ) {
      for (let x = Math.floor(cx - half + EPSILON); x <= Math.floor(cx + half - EPSILON); x++) {
        if ([1, 3, 4].includes(tile(x, y))) return false;
      }
    }
    return true;
  };
  const surfaces = new Set<number>();
  for (let y = 2; y < height; y++)
    for (let x = 0; x < width; x++)
      if ([1, 2].includes(tile(x, y)) && clear(x + 0.5, y)) surfaces.add(y * width + x);
  const sx = Math.floor(level.spawn.x);
  let sy = Math.floor(level.spawn.y + 1);
  while (sy < height && !surfaces.has(sy * width + sx) && clear(sx + 0.5, sy)) sy++;
  const start = sy * width + sx,
    visited = new Set<number>(),
    queue: number[] = [];
  if (!surfaces.has(start)) return visited;
  // Flood each walkable horizontal component before testing jump arcs. This
  // avoids re-testing hundreds of floor-to-floor arcs in long stitched maps.
  const add = (key: number) => {
    if (visited.has(key)) return;
    let left = key,
      right = key;
    while (left % width > 0 && surfaces.has(left - 1)) left--;
    while (right % width < width - 1 && surfaces.has(right + 1)) right++;
    for (let next = left; next <= right; next++) {
      if (!visited.has(next)) {
        visited.add(next);
        queue.push(next);
      }
    }
  };
  add(start);

  // Precompute vertical samples once per traversal. Horizontal steering chooses
  // a constant target speed after a short acceleration from rest.
  const arcs: { y: number; t: number; falling: boolean }[] = [];
  let py = 0;
  let vy: number = MOVE.jumpVelocity;
  for (let t = SAMPLE_DT; t < MAX_FLIGHT; t += SAMPLE_DT) {
    let g = vy < 0 ? MOVE.gravityRise : MOVE.gravityFall;
    if (Math.abs(vy) < MOVE.apexThreshold) g *= MOVE.gravityApex;
    vy = Math.min(vy + g * SAMPLE_DT, MOVE.maxFall);
    py += (vy * SAMPLE_DT) / TILE;
    arcs.push({ y: py, t, falling: vy >= 0 });
  }
  const maxRise = Math.floor(-Math.min(...arcs.map((p) => p.y)));
  const jump = (x: number, y: number, tx: number, ty: number): boolean => {
    const landing = arcs.findIndex(
      (p, i) => p.falling && p.y >= ty - y && (i === 0 || arcs[i - 1].y < ty - y),
    );
    if (landing < 0) return false;
    const duration = arcs[landing].t;
    // 50ms acceleration allowance keeps the horizontal bound below actual walk reach.
    const speed = ((tx - x) * TILE) / Math.max(EPSILON, duration - 0.05);
    if (Math.abs(speed) > MOVE.walkSpeed) return false;
    let lastY = y;
    for (let i = 0; i <= landing; i++) {
      const sample = arcs[i],
        fraction = Math.max(0, sample.t - 0.05) / (duration - 0.05);
      const cx = x + 0.5 + (tx - x) * fraction;
      const feet = i === landing ? ty : y + sample.y;
      if (!clear(cx, feet)) return false;
      if (sample.falling) {
        const supportX = Math.floor(cx);
        for (let row = Math.ceil(lastY - EPSILON); row < feet - EPSILON; row++)
          if ([1, 2, 3, 4].includes(tile(supportX, row))) return false;
      }
      lastY = feet;
    }
    return true;
  };
  for (let i = 0; i < queue.length; i++) {
    const key = queue[i],
      x = key % width,
      y = Math.floor(key / width);
    // Down+Jump through one-way platforms and walk-off drops.
    for (const dx of [-1, 0, 1]) {
      if (dx === 0 && tile(x, y) !== 2) continue;
      for (let ty = y + 1; ty < height; ty++) {
        if (!clear(x + dx + 0.5, ty)) break;
        const next = ty * width + x + dx;
        if (surfaces.has(next)) {
          add(next);
          break;
        }
      }
    }
    const span = Math.ceil((MOVE.walkSpeed * MAX_FLIGHT) / TILE);
    for (let ty = Math.max(2, y - maxRise); ty <= Math.min(height - 1, y + 4); ty++) {
      for (let tx = Math.max(0, x - span); tx <= Math.min(width - 1, x + span); tx++) {
        const next = ty * width + tx;
        if (!visited.has(next) && surfaces.has(next) && jump(x, y, tx, ty)) add(next);
      }
    }
  }
  return visited;
}
export function validate(
  level: LevelData,
  _rng: Rng,
  _req: GuaranteeReq = GUARANTEE,
): GuaranteeReport {
  const reachable = reachableSurfaces(level);
  const accessible = (x: number, y: number) => {
    for (let feet = Math.floor(y + 1); feet <= Math.ceil(y + 2); feet++)
      if (reachable.has(feet * level.width + Math.floor(x))) return true;
    return false;
  };
  const entities = level.entities.filter((e) => accessible(e.x, e.y));
  const goals = level.entities.filter((e) => e.type === 'goal' || e.type === 'boss');
  return {
    reachable: goals.length > 0 && goals.every((e) => accessible(e.x, e.y)),
    scrolls: entities.filter((e) => e.type === 'scroll').length,
    healPoints: entities.filter((e) => e.type === 'heart' || e.type === 'checkpoint').length,
    weaponCrates: entities.filter((e) => e.type === 'crate' && e.variant === 1).length,
    rerolls: 0,
  };
}
export function passes(report: GuaranteeReport, req: GuaranteeReq = GUARANTEE): boolean {
  return (
    report.reachable &&
    report.scrolls >= req.scrolls &&
    report.healPoints >= req.healPoints &&
    report.weaponCrates >= req.weaponCrates
  );
}
export interface Blueprint {
  level: LevelData;
  report: GuaranteeReport;
  fallback: boolean;
  seed: number;
}
export function generateLevel(
  seed: number,
  chapter: number,
  req = GUARANTEE,
  candidate: (rng: Rng) => LevelData = (rng) => assemble(generateGraph(rng, chapter), CHUNKS, rng),
): Blueprint {
  const rng = new Rng(seed);
  for (let rerolls = 0; rerolls <= req.maxRerolls; rerolls++) {
    try {
      const level = candidate(rng),
        report = { ...validate(level, rng, req), rerolls };
      if (passes(report, req)) return { level, report, fallback: false, seed };
    } catch (error) {
      // Only an invalid candidate is rerolled; the fallback below is independently checked.
      if (!(error instanceof Error)) throw error;
    }
  }
  const fallbackRng = new Rng(chapter + 1);
  const level = assemble(
    generateGraph(fallbackRng, chapter, { minNodes: 8, maxNodes: 8 }),
    CHUNKS,
    fallbackRng,
  );
  const report = { ...validate(level, fallbackRng, req), rerolls: req.maxRerolls + 1 };
  if (!passes(report, req)) throw new Error('Fallback cannot satisfy requested guarantees');
  return { level, report, fallback: true, seed };
}
