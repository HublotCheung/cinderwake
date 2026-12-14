// © 2026 Hublot_Cheung · Non-commercial study and collaborative development only.
import { hashSeed } from '../core/rng';
import { CHAPTER_MAPS, type Area, type Room } from '../game/submaps';
import { generateLevel, type GuaranteeReport } from './guarantee';

export interface LevelRequest {
  mode: 'fixed' | 'seeded';
  seed: string;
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
  constructor(readonly seedText: string) {}
  get(chapter: number, _area: Area = 'main'): LevelBlueprint {
    const seed = hashSeed(`${this.seedText}:${chapter}`);
    const blueprint = generateLevel(seed, chapter);
    return {
      room: { ...blueprint.level, area: 'main', passages: [] },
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
      ? new SeededLevelProvider(request.seed.trim().slice(0, 64))
      : new FixedLevelProvider();
  return provider.get(chapter, area);
}
