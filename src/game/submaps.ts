// © 2026 Hublot_Cheung · Original chapter architecture. Non-commercial use only.
import { LEVELS, LevelBuilder, type LevelData } from './levels';

export type Area = 'main' | 'upper' | 'depths';
export interface Passage { x: number; y: number; to: Area; entry: string; id: string }
export interface Room extends LevelData { area: Area; passages: Passage[] }
export const AREAS: Area[] = ['main', 'upper', 'depths'];
export const memoryId = (chapter: number, ordinal: number): string =>
  LEVELS[chapter].entities.filter(e => e.type === 'memory')[ordinal].id!;
export const fragmentId = (chapter: number, ordinal: number, area: Area): string =>
  `fragment:${memoryId(chapter, ordinal)}:${area}`;

function branch(chapter: number, area: 'upper' | 'depths'): Room {
  const source = LEVELS[chapter], underground = area === 'depths';
  const b = new LevelBuilder(68, 62, source.theme);
  b.ground(0, 68, 58).start(5, 57);
  // Broad landings, 3-tile rises and a repeating switchback create a climb
  // that remains traversable with the base jump, in both directions.
  for (let tier = 0; tier < 15; tier++) {
    const y = 55 - tier * 3;
    const x = [15, 24, 33, 42, 33, 24][tier % 6];
    b.platform(x, y, 15);
    b.d(tier % 3 ? 'chain' : 'banner', x + 2, y);
    b.line(x + 5, y - 2, 3, 2);
    if (tier % 4 === 2) b.e(chapter % 2 ? 'spitter' : 'crawler', x + 7, y - 1);
  }
  b.platform(8, 55, 12).platform(17, 55, 11);
  b.platform(9, 31, 39).platform(15, 19, 44);
  b.platform(10, 13, 38);
  b.e('checkpoint', 34, 33);
  b.e('movingV', 54, 46, { range: 8 });
  b.platform(48, 37, 12).e('heart', 55, 35);
  b.e('drone', 54, 28);
  const guardianSites = [{ x: 30, y: 51 }, { x: 30, y: 33 }, { x: 30, y: 15 }];
  guardianSites.forEach((p, n) => b.e('memory', p.x, p.y, { id: memoryId(chapter, n), variant: n }));
  const relic = source.entities.filter(e => e.type === 'relic')[underground ? 1 : 0];
  b.e('relic', 16, 11, { id: relic.id });
  b.platform(12, 12, 10);
  const switches = [{ x: 14, y: 30 }, { x: 52, y: 18 }, { x: 22, y: 12 }];
  switches.forEach(p => b.d('lamp', p.x, p.y + 1));
  for (let x = 2; x < 67; x += 8) b.d(underground ? 'pipe' : 'tree', x, 58, chapter % 2);
  for (let y = 16; y < 56; y += 8) {
    b.d('lamp', 9, y); b.d(underground ? 'pipe' : 'fence', 60, y);
  }
  const room: Room = {
    index: chapter, theme: source.theme, width: b.width, height: b.height,
    tiles: b.tiles, entities: b.entities.map((e, n) => ({ ...e, id: e.id ?? `${e.type}:${chapter}:${area}:${n}` })),
    decor: b.decor, spawn: b.spawn, actKey: source.actKey, area,
    vaults: [{ id: relic.id!, x: 16, y: 11, switches }],
    passages: [
      { id: 'entry', x: 5, y: 57, to: 'main', entry: area },
      { id: 'crown', x: 24, y: 12, to: underground ? 'upper' : 'depths', entry: 'crown' },
    ],
  };
  if (underground) {
    // The archive descends from its crown; the sanctuary ascends from below.
    // Mirror the geometry as well as the entrances to make the return loop legible.
    const tiles = new Uint8Array(room.tiles.length);
    for (let y=0;y<room.height;y++) for(let x=0;x<room.width;x++) tiles[y*room.width+room.width-1-x]=room.tiles[y*room.width+x];
    room.tiles=tiles;
    room.entities.forEach(e=>e.x=room.width-1-e.x);
    room.decor.forEach(e=>e.x=room.width-1-e.x);
    room.vaults.forEach(v=>{v.x=room.width-1-v.x;v.switches.forEach(s=>s.x=room.width-1-s.x);});
    room.passages.forEach(p=>p.x=room.width-1-p.x);
    room.spawn.x=room.width-1-room.spawn.x;
    room.passages[0].id='crown';room.passages[0].to='upper';room.passages[0].entry='crown';
    room.passages[1].id='entry';room.passages[1].to='main';room.passages[1].entry='depths';
  }
  return room;
}

export const CHAPTER_MAPS: Record<Area, Room>[] = LEVELS.map((level, chapter) => ({
  main: {
    ...level, area: 'main', vaults: [],
    entities: level.entities.filter(e => e.type !== 'relic'),
    passages: [
      { id: 'upper', x: 6, y: level.spawn.y, to: 'upper', entry: 'entry' },
      { id: 'depths', x: 10, y: level.spawn.y, to: 'depths', entry: 'entry' },
    ],
  },
  upper: branch(chapter, 'upper'),
  depths: branch(chapter, 'depths'),
}));
