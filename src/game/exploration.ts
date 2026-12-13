// © 2026 Hublot_Cheung · Non-commercial study and collaborative development only.
import { LEVELS, type LevelData } from './levels';
import { state, saveState } from './state';
import { AREAS, CHAPTER_MAPS, type Area } from './submaps';

export const CELL_W = 8;
export const CELL_H = 4;
export function regionKey(chapter: number, x: number, y: number, area: Area = 'main'): string {
  return `${chapter}:${area === 'main' ? '' : `${area}:`}${Math.floor(x / CELL_W)}:${Math.floor(y / CELL_H)}`;
}
/** Exploration denominator: authored standing surfaces and moving routes. */
export function regions(level: LevelData, area: Area = 'main'): Set<string> {
  const result = new Set<string>();
  for (let y = 1; y < level.height; y++) for (let x = 0; x < level.width; x++) {
    const tile = level.tiles[y * level.width + x];
    if ((tile === 1 || tile === 2) && level.tiles[(y - 1) * level.width + x] === 0)
      result.add(regionKey(level.index, x, y - 1, area));
  }
  for (const e of level.entities) if (['movingH', 'movingV', 'crumble'].includes(e.type)) {
    for (let d = -(e.range ?? 0); d <= (e.range ?? 0); d++)
      result.add(regionKey(level.index, e.x + (e.type === 'movingH' ? d : 0), e.y + (e.type === 'movingV' ? d : 0) - 1, area));
  }
  return result;
}
export const ROOM_REGIONS = CHAPTER_MAPS.map(rooms => Object.fromEntries(AREAS.map(area=>[area,regions(rooms[area],area)])) as Record<Area,Set<string>>);
export const REGION_SETS = ROOM_REGIONS.map(rooms=>new Set(AREAS.flatMap(area=>[...rooms[area]])));
export function explore(chapter: number, x: number, y: number, area: Area = 'main'): boolean {
  const key = regionKey(chapter, x / 16, (y - 8) / 16, area);
  if (!REGION_SETS[chapter].has(key) || state.exploration.includes(key)) return false;
  state.exploration.push(key);
  saveState();
  return true;
}
export function explored(chapter: number): number {
  const all = REGION_SETS[chapter];
  return Math.round(state.exploration.filter(k => all.has(k)).length / Math.max(1, all.size) * 100);
}
export function totalExplored(): number {
  const total = REGION_SETS.reduce((n, s) => n + s.size, 0);
  return Math.round(REGION_SETS.reduce((n, s) => n + state.exploration.filter(k => s.has(k)).length, 0) / total * 100);
}
