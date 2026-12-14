// © 2026 Hublot_Cheung · Non-commercial study and collaborative development only.
import { hashSeed } from '../core/rng';
import { CHAPTER_MAPS, type Area, type Room } from '../game/submaps';
import { generateLevel, type GuaranteeReport } from './guarantee';
import { Rng } from '../core/rng';
import { validate } from './guarantee';
import { healingPointCount } from '../progression/difficulty';
import { CURSE } from '../progression/curse';

export interface LevelRequest {
  mode: 'fixed' | 'seeded';
  seed: string;
  cell?: number;
}
export interface LevelBlueprint {
  room: Room;
  seed: number;
  seedText: string;
  mode: LevelRequest['mode'];
  report?: GuaranteeReport;
  fallback: boolean;
}
export interface LevelProvider {
  get(chapter: number, area: Area): LevelBlueprint;
}
export class FixedLevelProvider implements LevelProvider {
  get(chapter: number, area: Area): LevelBlueprint {
    return {
      room: CHAPTER_MAPS[chapter][area],
      mode: 'fixed',
      seed: 0,
      seedText: '',
      fallback: false,
    };
  }
}
export class SeededLevelProvider implements LevelProvider {
  constructor(
    readonly seedText: string,
    readonly cell = 0,
  ) {}
  get(chapter: number, area: Area = 'main'): LevelBlueprint {
    const seed = hashSeed(`${this.seedText}:${chapter}`);
    if (area !== 'main') {
      const source = CHAPTER_MAPS[chapter][area];
      const branchSeed = hashSeed(`${this.seedText}:${chapter}:${area}`);
      const healing = source.entities.filter((e) => e.type === 'heart' || e.type === 'checkpoint');
      healing.sort((a, b) => Number(b.type === 'checkpoint') - Number(a.type === 'checkpoint'));
      const removed = new Set(healing.slice(healingPointCount(healing.length, this.cell)));
      return {
        room: {
          ...source,
          entities: [
            ...source.entities.filter((e) => !removed.has(e)),
            ...[51, 33, 15].map((y, n) => ({
              type: 'scroll' as const,
              x: area === 'upper' ? 34 : 33,
              y,
              id: `${branchSeed}:branch-scroll:${n}`,
            })),
          ],
        },
        seed: branchSeed,
        seedText: this.seedText,
        mode: 'seeded',
        fallback: false,
      };
    }
    const blueprint = generateLevel(seed, chapter);
    blueprint.level.entities.push({
      id: `${seed}:cursed`,
      type: 'cursed',
      x: blueprint.level.spawn.x + CURSE.spawnOffset,
      y: blueprint.level.spawn.y,
    });
    const healing = blueprint.level.entities.filter(
      (e) => e.type === 'heart' || e.type === 'checkpoint',
    );
    // Keep checkpoint healing first; the cell never changes route geometry.
    healing.sort((a, b) => Number(b.type === 'checkpoint') - Number(a.type === 'checkpoint'));
    const removed = new Set(healing.slice(healingPointCount(healing.length, this.cell)));
    blueprint.level.entities = blueprint.level.entities.filter((e) => !removed.has(e));
    blueprint.report = {
      ...validate(blueprint.level, new Rng(seed)),
      rerolls: blueprint.report.rerolls,
    };
    return {
      room: {
        ...blueprint.level,
        area: 'main',
        passages: [
          { id: 'upper', x: 6, y: blueprint.level.spawn.y, to: 'upper', entry: 'entry' },
          { id: 'depths', x: 22, y: blueprint.level.spawn.y, to: 'depths', entry: 'entry' },
        ],
      },
      seed,
      seedText: this.seedText,
      mode: 'seeded',
      report: blueprint.report,
      fallback: blueprint.fallback,
    };
  }
}
export function levelBlueprint(
  chapter: number,
  area: Area,
  request?: LevelRequest,
): LevelBlueprint {
  const provider: LevelProvider =
    request?.mode === 'seeded'
      ? new SeededLevelProvider(request.seed.trim().slice(0, 64), request.cell)
      : new FixedLevelProvider();
  return provider.get(chapter, area);
}
