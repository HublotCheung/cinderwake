// © 2026 Hublot_Cheung · Non-commercial study and collaborative development only.
import { LevelBuilder } from '../../game/levels';
import type { LevelThemeId } from '../../art/palette';
import type { Chunk, ChunkTag } from '../chunk';

export interface ThemePlan {
  theme: LevelThemeId;
  chapter: number;
  /** Three authored switchback landings, adapted from submaps.ts. */
  landings: readonly [number, number, number][];
  enemy: 'crawler' | 'spitter';
  decor: 'tree' | 'pipe' | 'fence' | 'chain';
  gap: readonly [number, number];
}
export const ROOM = { width: 28, height: 20, floor: 16, port: 15 } as const;
const TAGS: ChunkTag[] = [
  'entry',
  'combat',
  'platforming',
  'reward',
  'shop',
  'rest',
  'boss',
  'exit',
];

/** Authored motifs from the campaign: low gantries, narrow gaps and three-step
 * switchbacks. RNG selects these intact rooms; it never invents platform geometry. */
export function authoredTheme(plan: ThemePlan): Chunk[] {
  return TAGS.map((tag) => {
    const b = new LevelBuilder(ROOM.width, ROOM.height, plan.theme);
    b.ground(0, ROOM.width, ROOM.floor).start(3, ROOM.port);
    b.d(plan.decor, 5, ROOM.floor).d('lamp', 2, ROOM.floor).d('lamp', 25, ROOM.floor);
    let difficulty: Chunk['difficulty'] = 1;
    if (tag === 'combat') {
      b.platform(8, 13, 6).platform(18, 13, 5);
      b.e(plan.enemy, 11, 15).e('drone', 20, 10).line(8, 11, 3);
      difficulty = 2;
    } else if (tag === 'platforming') {
      b.gap(plan.gap[0], plan.gap[1]);
      // A 3-tile gap has a low bypass and an optional higher switchback.
      b.platform(plan.gap[0] - 1, 16, plan.gap[1] + 2);
      for (const [x, y, width] of plan.landings) b.platform(x, y, width);
      b.line(11, 8, 3).e('scroll', 20, 15);
      difficulty = 2;
    } else if (tag === 'reward') {
      for (const [x, y, width] of plan.landings) b.platform(x, y, width);
      b.e('scroll', 6, 15).e('scroll', 21, 15).line(10, 9, 4);
    } else if (tag === 'shop') {
      b.e('crate', 10, 15, { variant: 1 }).e('heart', 18, 15).d('sign', 14, 16);
    } else if (tag === 'rest') {
      b.e('checkpoint', 8, 15).e('heart', 13, 15).e('scroll', 18, 15);
      b.d('banner', 14, 10);
    } else if (tag === 'boss') {
      b.arena(2, 26, ROOM.floor).e('boss', 18, ROOM.port).d('banner', 24, 8);
      difficulty = 3;
    } else if (tag === 'entry') {
      b.e('checkpoint', 5, 15).e('scroll', 10, 15).e('scroll', 17, 15);
    } else if (tag === 'exit') {
      b.e('goal', 18, ROOM.port).d('banner', 18, 10);
    }
    const chunkId = `${plan.theme}-${tag}`;
    return {
      index: plan.chapter,
      theme: plan.theme,
      width: b.width,
      height: b.height,
      tiles: b.tiles,
      entities: b.entities.map((e, i) => ({ ...e, id: `${chunkId}:${i}` })),
      decor: b.decor,
      spawn: b.spawn,
      vaults: [],
      bossArena: b.bossArena,
      actKey: `level.${plan.chapter + 1}.name`,
      chunkId,
      tags: [tag],
      difficulty,
      minClearance: tag === 'platforming' || tag === 'reward' ? 3 : 0,
      ports: [
        { side: 'W', at: ROOM.port },
        { side: 'E', at: ROOM.port },
      ],
    };
  });
}
