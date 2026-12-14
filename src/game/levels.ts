// © 2026 Hublot_Cheung · Non-commercial study and collaborative development only.
import { LevelThemeId } from '../art/palette';
import type { RuneGate } from '../level/runes';

export type TileKind = 0 | 1 | 2 | 3 | 4; // empty, solid, one-way, hazard, spikes

export type EntityType =
  | 'crawler'
  | 'drone'
  | 'spitter'
  | 'guardian'
  | 'bomber'
  | 'shield'
  | 'summoner'
  | 'spiker'
  | 'crate'
  | 'cursed'
  | 'capsule'
  | 'shard'
  | 'memory'
  | 'heart'
  | 'relic'
  | 'checkpoint'
  | 'movingH'
  | 'movingV'
  | 'crumble'
  | 'goal'
  | 'scroll'
  | 'boss';

export interface EntitySpawn {
  id?: string;
  type: EntityType;
  x: number;
  y: number;
  range?: number;
  variant?: number;
}

export interface DecorSpawn {
  type: 'tree' | 'barrel' | 'sign' | 'pipe' | 'fence' | 'rubble' | 'lamp' | 'banner' | 'chain';
  x: number;
  y: number;
  variant?: number;
}

export interface LevelData {
  regions?: { x: number; width: number; role: string }[];
  runeGates?: RuneGate[];
  vaults: { id: string; x: number; y: number; switches: { x: number; y: number }[] }[];
  index: number;
  theme: LevelThemeId;
  width: number;
  height: number;
  tiles: Uint8Array;
  entities: EntitySpawn[];
  decor: DecorSpawn[];
  spawn: { x: number; y: number };
  bossArena?: { x1: number; x2: number; floor: number };
  actKey: string;
}

export class LevelBuilder {
  readonly width: number;
  readonly height: number;
  readonly theme: LevelThemeId;
  readonly tiles: Uint8Array;
  readonly entities: EntitySpawn[] = [];
  readonly decor: DecorSpawn[] = [];
  spawn = { x: 2, y: 2 };
  bossArena?: { x1: number; x2: number; floor: number };

  constructor(width: number, height: number, theme: LevelThemeId) {
    this.width = width;
    this.height = height;
    this.theme = theme;
    this.tiles = new Uint8Array(width * height);
  }

  private set(x: number, y: number, t: TileKind): this {
    if (x < 0 || y < 0 || x >= this.width || y >= this.height) return this;
    this.tiles[y * this.width + x] = t;
    return this;
  }

  get(x: number, y: number): TileKind {
    if (x < 0 || y < 0 || x >= this.width || y >= this.height) return 0;
    return this.tiles[y * this.width + x] as TileKind;
  }

  solid(x: number, y: number, w = 1, h = 1): this {
    for (let iy = 0; iy < h; iy++) for (let ix = 0; ix < w; ix++) this.set(x + ix, y + iy, 1);
    return this;
  }

  ground(x: number, w: number, top = 14): this {
    return this.solid(x, top, w, this.height - top);
  }

  gap(x: number, w: number): this {
    for (let iy = 0; iy < this.height; iy++) for (let ix = 0; ix < w; ix++) this.set(x + ix, iy, 0);
    return this;
  }

  platform(x: number, y: number, w: number): this {
    for (let i = 0; i < w; i++) this.set(x + i, y, 2);
    return this;
  }

  hazard(x: number, y: number, w: number): this {
    for (let i = 0; i < w; i++) this.set(x + i, y, 3);
    return this;
  }

  spikes(x: number, y: number, w: number): this {
    for (let i = 0; i < w; i++) this.set(x + i, y, 4);
    return this;
  }

  start(x: number, y: number): this {
    this.spawn = { x, y };
    return this;
  }

  e(type: EntityType, x: number, y: number, extra: Partial<EntitySpawn> = {}): this {
    this.entities.push({ type, x, y, ...extra });
    return this;
  }

  shards(x: number, y: number, count: number, step = 2): this {
    for (let i = 0; i < count; i++) this.e('shard', x + i * step, y - Math.round(Math.sin((i / Math.max(1, count - 1)) * Math.PI) * 2));
    return this;
  }

  line(x: number, y: number, count: number, step = 2): this {
    for (let i = 0; i < count; i++) this.e('shard', x + i * step, y);
    return this;
  }

  d(type: DecorSpawn['type'], x: number, y: number, variant = 0): this {
    this.decor.push({ type, x, y, variant });
    return this;
  }

  arena(x1: number, x2: number, floor: number): this {
    this.bossArena = { x1, x2, floor };
    return this;
  }

  finish(index: number, actKey: string): LevelData {
    // Stable journal IDs survive the v2 -> v3 relocation of collectibles.
    for (const e of this.entities) e.id = `${e.type}:${index}:${e.x}:${e.y}`;
    const sites = [[12, 108], [40, 149], [27, 128], [18, 113]][index];
    const vaults = this.entities.filter(e => e.type === 'relic').map((e, n) => {
      const x = sites[n];
      const floor = index === 0 ? 14 : index === 3 ? (n ? 20 : 27) : 17;
      // A climb branches off the main route, then loops back below.
      this.platform(x - 4, floor - 3, 3);
      this.platform(x, floor - 6, 3);
      this.platform(x + 5, floor - 9, 5);
      this.platform(x + 11, floor - 6, 3);
      e.x = x + 8; e.y = floor - 10;
      this.d('chain', x + 7, floor - 9);
      this.d('banner', x + 10, floor - 9);
      this.e('shard', x - 3, floor - 5);
      this.e('shard', x + 1, floor - 8);
      return { id: e.id!, x: e.x, y: e.y, switches: [
        { x: x - 3, y: floor - 4 }, { x: x + 1, y: floor - 7 }, { x: x + 6, y: floor - 10 },
      ] };
    });
    for (const e of this.entities.filter(e => e.type === 'memory')) {
      // Small resting ledges make sustained resonance possible; route access
      // still depends on the authored moving platforms / ascent.
      this.platform(e.x - 1, e.y + 2, 3);
      this.d('chain', e.x + 1, e.y + 2);
    }
    return {
      vaults,
      index,
      theme: this.theme,
      width: this.width,
      height: this.height,
      tiles: this.tiles,
      entities: this.entities,
      decor: this.decor,
      spawn: this.spawn,
      bossArena: this.bossArena,
      actKey,
    };
  }
}

/* =========================================================
   ACT I — THE RUST BELT
   A teaching level: flat runs, small gaps, one hazard pool.
   ========================================================= */
function level1(): LevelData {
  const b = new LevelBuilder(200, 17, 'rust');
  b.start(3, 13);
  b.ground(0, 18);
  b.gap(18, 3);
  b.ground(21, 20);
  b.ground(45, 20);
  b.gap(65, 3);
  b.ground(68, 20);
  b.gap(88, 5);
  b.ground(93, 26);
  b.gap(119, 2);
  b.ground(121, 32);
  b.gap(153, 3);
  b.ground(156, 44);

  // opening beats
  b.platform(11, 11, 4);
  b.line(15, 9, 2, 1);
  b.shards(18, 12, 3, 1);
  b.e('crawler', 24, 13);
  b.e('capsule', 27, 10);
  b.shards(25, 9, 3, 1);
  b.e('crate', 31, 13);
  b.e('shard', 31, 12);
  b.e('shard', 32, 12);
  b.e('spitter', 35, 13);

  // first checkpoint
  b.e('checkpoint', 38, 13);
  b.e('crawler', 39, 13);
  // gap with a girder stepping stone
  b.platform(41, 12, 3);
  b.shards(41, 10, 3, 1);

  // raised terrace
  b.solid(48, 11, 8, 3);
  b.e('crawler', 51, 10);
  b.e('capsule', 54, 8);
  b.shards(49, 9, 3, 2);
  b.e('spitter', 60, 13);
  b.e('crate', 57, 13);
  b.e('crate', 58, 13);
  b.e('shard', 57, 11);
  b.e('memory', 52, 8);
  b.e('heart', 13, 8);

  // drone alley
  b.e('drone', 72, 9);
  b.e('drone', 79, 7);
  b.platform(70, 11, 5);
  b.platform(77, 9, 5);
  b.shards(70, 9, 4, 2);
  b.e('memory', 80, 6);
  b.e('crate', 84, 13);
  b.e('checkpoint', 86, 13);

  // broken span
  b.e('movingH', 89, 11, { range: 3 });
  b.shards(88, 8, 4, 1);

  // terraces + spire approach
  b.solid(98, 13, 4, 1);
  b.solid(102, 12, 4, 1);
  b.solid(106, 11, 4, 1);
  b.e('crawler', 99, 12);
  b.e('crawler', 107, 10);
  b.e('capsule', 104, 9);
  b.shards(100, 10, 3, 2);
  b.e('spitter', 114, 13);
  b.e('shard', 112, 12);
  b.gap(130, 6);
  b.hazard(130, 14, 6);
  b.e('crate', 127, 13);
  b.e('crate', 128, 13);
  b.e('shard', 127, 11);
  b.e('checkpoint', 123, 13);
  b.e('movingV', 132, 10, { range: 3 });
  b.line(134, 9, 3, 1);
  b.e('memory', 137, 7);
  b.e('spitter', 142, 13);
  b.e('drone', 147, 9);

  // final run
  b.solid(160, 13, 3, 1);
  b.solid(164, 12, 3, 1);
  b.solid(168, 11, 3, 1);
  b.e('crawler', 161, 12);
  b.e('crawler', 169, 10);
  b.e('drone', 173, 8);
  b.shards(165, 9, 4, 2);
  b.e('checkpoint', 177, 13);
  b.e('crawler', 180, 13);
  b.e('shard', 182, 12);
  b.e('shard', 184, 11);
  b.e('goal', 192, 13);
  b.arena(178, 199, 14);
  b.e('boss', 185, 13);
  b.e('relic', 16, 12);
  b.e('relic', 110, 10);

  // set dressing
  b.d('tree', 8, 14, 0);
  b.d('tree', 34, 14, 1);
  b.d('fence', 13, 14, 0);
  b.d('sign', 6, 14, 0);
  b.d('barrel', 29, 14, 0);
  b.d('pipe', 46, 14, 0);
  b.d('rubble', 62, 14, 1);
  b.d('lamp', 67, 14, 0);
  b.d('tree', 76, 14, 0);
  b.d('banner', 96, 14, 0);
  b.d('rubble', 116, 14, 0);
  b.d('pipe', 124, 14, 0);
  b.d('tree', 145, 14, 1);
  b.d('fence', 158, 14, 0);
  b.d('lamp', 175, 14, 0);
  b.d('tree', 188, 14, 0);

  return b.finish(0, 'level.1');
}

/* =========================================================
   ACT II — HOLLOW RAIL
   Vertically layered, crumbling catwalks, drone crossings.
   ========================================================= */
function level2(): LevelData {
  const b = new LevelBuilder(220, 20, 'rail');
  b.start(3, 16);
  b.ground(0, 15, 17);
  b.gap(15, 4);
  b.ground(19, 12, 17);
  b.gap(31, 5);
  b.ground(36, 13, 17);
  b.gap(49, 6);
  b.ground(55, 14, 17);
  b.gap(69, 6);
  b.ground(75, 16, 17);
  b.gap(91, 5);
  b.ground(96, 18, 17);
  b.gap(114, 5);
  b.ground(119, 16, 17);
  b.gap(135, 6);
  b.ground(141, 22, 17);
  b.gap(163, 5);
  b.ground(168, 52, 17);

  // opening rail architecture
  b.platform(6, 14, 4);
  b.platform(12, 11, 4);
  b.e('crawler', 24, 16);
  b.e('spitter', 27, 16);
  b.e('capsule', 22, 13);
  b.shards(15, 14, 4, 1);
  b.e('checkpoint', 29, 16);
  b.e('drone', 33, 11);
  b.e('crate', 21, 16);

  // gap with crumbling catwalk
  b.e('crumble', 32, 14, { range: 2 });
  b.e('crumble', 35, 12, { range: 2 });
  b.shards(32, 10, 3, 1);
  b.e('memory', 9, 8);
  b.e('heart', 90, 7);

  // second stretch: stacked girders
  b.platform(39, 14, 5);
  b.platform(45, 11, 4);
  b.e('drone', 43, 8);
  b.line(42, 7, 4, 1);
  b.e('crawler', 47, 16);
  b.e('shard', 48, 15);

  // long gap with moving platform
  b.e('movingH', 50, 14, { range: 4 });
  b.shards(51, 10, 4, 1);

  // switchyard
  b.solid(58, 14, 5, 3);
  b.e('spitter', 60, 13);
  b.e('crawler', 64, 16);
  b.e('checkpoint', 66, 16);
  b.e('capsule', 57, 11);
  b.shards(55, 12, 3, 2);

  // crossing on drifting girders
  b.e('movingV', 70, 12, { range: 3 });
  b.platform(73, 14, 2);
  b.e('drone', 76, 10);
  b.e('memory', 71, 7);
  b.e('crawler', 81, 16);
  b.e('crate', 78, 16);
  b.e('shard', 78, 14);

  // maintenance deck
  b.platform(84, 14, 6);
  b.platform(89, 11, 5);
  b.e('drone', 87, 6);
  b.line(85, 8, 5, 1);
  b.e('checkpoint', 88, 16);
  b.e('spitter', 90, 16);

  // hazard rail pit
  b.gap(97, 8);
  b.hazard(97, 17, 8);
  b.e('movingH', 98, 14, { range: 4 });
  b.e('movingH', 103, 14, { range: 2 });
  b.shards(99, 9, 5, 1);
  b.e('crawler', 108, 16);
  b.e('capsule', 110, 13);
  b.e('drone', 111, 9);
  b.line(112, 11, 3, 1);
  b.e('checkpoint', 112, 16);

  // broken elevated line
  b.platform(120, 14, 4);
  b.e('crumble', 125, 14, { range: 2 });
  b.e('crumble', 129, 14, { range: 2 });
  b.e('spitter', 126, 16);
  b.e('shard', 124, 11);
  b.e('shard', 126, 10);
  b.e('shard', 128, 11);

  // final curve
  b.gap(137, 3);
  b.hazard(137, 17, 3);
  b.platform(138, 14, 2);
  b.e('crawler', 143, 16);
  b.e('checkpoint', 146, 16);
  b.e('capsule', 150, 13);
  b.e('drone', 148, 10);
  b.e('drone', 154, 8);
  b.platform(149, 14, 5);
  b.platform(155, 11, 4);
  b.line(150, 9, 4, 1);
  b.e('memory', 157, 8);
  b.e('spitter', 159, 16);
  b.e('crate', 162, 16);

  // approach
  b.solid(171, 15, 4, 2);
  b.solid(176, 13, 4, 4);
  b.e('crawler', 172, 14);
  b.e('crawler', 177, 12);
  b.shards(173, 11, 4, 2);
  b.e('checkpoint', 184, 16);
  b.e('drone', 188, 9);
  b.e('spitter', 190, 16);
  b.e('goal', 210, 16);
  b.arena(193, 219, 17);
  b.e('boss', 201, 16);
  b.e('checkpoint', 191, 16);
  b.e('relic', 40, 13);
  b.e('relic', 151, 13);

  b.d('tree', 10, 17, 0);
  b.d('fence', 20, 17, 0);
  b.d('barrel', 25, 17, 0);
  b.d('pipe', 38, 17, 0);
  b.d('tree', 56, 17, 1);
  b.d('rubble', 63, 17, 0);
  b.d('lamp', 68, 17, 0);
  b.d('banner', 79, 17, 0);
  b.d('tree', 90, 17, 0);
  b.d('rubble', 107, 17, 1);
  b.d('pipe', 117, 17, 0);
  b.d('tree', 130, 17, 1);
  b.d('fence', 144, 17, 0);
  b.d('lamp', 165, 17, 0);
  b.d('tree', 180, 17, 0);
  b.d('banner', 200, 17, 0);

  return b.finish(1, 'level.2');
}

/* =========================================================
   ACT III — CINDER MARSH
   Hazard navigation, drifting platforms, heavier ambience.
   ========================================================= */
function level3(): LevelData {
  const b = new LevelBuilder(210, 20, 'marsh');
  b.start(3, 16);
  b.ground(0, 17, 17);
  b.gap(17, 7);
  b.ground(24, 15, 17);
  b.gap(39, 8);
  b.ground(47, 16, 17);
  b.gap(63, 8);
  b.ground(71, 18, 17);
  b.gap(89, 9);
  b.ground(98, 18, 17);
  b.gap(116, 9);
  b.ground(125, 18, 17);
  b.gap(143, 9);
  b.ground(152, 24, 17);
  b.gap(176, 6);
  b.ground(182, 28, 17);

  // first pool
  b.hazard(17, 17, 7);
  b.e('movingH', 18, 14, { range: 3 });
  b.shards(19, 10, 4, 1);
  b.e('crawler', 28, 16);
  b.e('crate', 31, 16);
  b.e('crate', 32, 16);
  b.e('checkpoint', 35, 16);
  b.e('spitter', 37, 16);
  b.e('memory', 22, 10);

  // second pool with vertical drift
  b.hazard(39, 17, 8);
  b.e('movingV', 41, 12, { range: 3 });
  b.platform(45, 11, 2);
  b.e('shard', 45, 9);
  b.e('shard', 46, 9);
  b.e('drone', 44, 7);
  b.e('crawler', 50, 16);
  b.e('capsule', 53, 13);
  b.e('spitter', 57, 16);
  b.shards(54, 11, 4, 1);

  // third pool
  b.hazard(63, 17, 8);
  b.e('movingH', 64, 14, { range: 3 });
  b.e('movingV', 68, 14, { range: 2 });
  b.line(66, 8, 4, 1);
  b.e('drone', 69, 7);
  b.e('crawler', 75, 16);
  b.e('crate', 78, 16);
  b.e('shard', 77, 14);
  b.e('memory', 84, 8);
  b.e('heart', 84, 7);

  // terraces above the mire
  b.platform(73, 14, 5);
  b.platform(80, 11, 5);
  b.e('drone', 74, 8);
  b.e('checkpoint', 86, 16);

  // the long crossing
  b.gap(89, 9);
  b.hazard(89, 17, 9);
  b.e('movingH', 89, 14, { range: 4 });
  b.e('movingV', 94, 11, { range: 3 });
  b.e('drone', 96, 10);
  b.shards(90, 8, 6, 1);
  b.e('crawler', 101, 16);
  b.e('spitter', 105, 16);
  b.e('capsule', 108, 13);
  b.e('checkpoint', 112, 16);

  // narrow islands
  b.hazard(116, 17, 9);
  b.platform(117, 14, 2);
  b.platform(121, 14, 2);
  b.platform(124, 11, 2);
  b.e('shard', 117, 10);
  b.e('shard', 121, 12);
  b.e('shard', 124, 9);
  b.e('drone', 119, 8);
  b.e('crawler', 128, 16);
  b.e('crate', 131, 16);
  b.e('spitter', 135, 16);
  b.e('memory', 139, 13);
  b.e('checkpoint', 137, 16);

  // final marsh
  b.hazard(143, 17, 9);
  b.e('movingH', 144, 14, { range: 4 });
  b.e('movingH', 150, 12, { range: 2 });
  b.e('drone', 147, 7);
  b.line(146, 8, 5, 1);
  b.e('crawler', 156, 16);
  b.e('crate', 160, 16);
  b.e('crate', 161, 16);
  b.e('checkpoint', 167, 16);
  b.e('spitter', 171, 16);
  b.hazard(176, 17, 6);
  b.platform(177, 14, 2);
  b.platform(180, 14, 2);
  b.e('shard', 178, 10);
  b.e('shard', 180, 10);
  b.e('crawler', 186, 16);
  b.e('drone', 190, 9);
  b.e('spitter', 194, 16);
  b.e('goal', 203, 16);
  b.arena(182, 209, 17);
  b.e('boss', 198, 16);
  b.e('checkpoint', 183, 16);
  b.e('relic', 28, 15);
  b.e('relic', 128, 15);

  b.d('tree', 7, 17, 0);
  b.d('tree', 20, 17, 1);
  b.d('rubble', 27, 17, 0);
  b.d('pipe', 33, 17, 0);
  b.d('tree', 50, 17, 1);
  b.d('lamp', 55, 17, 0);
  b.d('rubble', 60, 17, 0);
  b.d('tree', 66, 17, 0);
  b.d('banner', 77, 17, 0);
  b.d('tree', 83, 17, 1);
  b.d('lamp', 92, 17, 0);
  b.d('tree', 104, 17, 0);
  b.d('rubble', 110, 17, 1);
  b.d('pipe', 120, 17, 0);
  b.d('tree', 133, 17, 1);
  b.d('fence', 140, 17, 0);
  b.d('tree', 157, 17, 0);
  b.d('rubble', 164, 17, 0);
  b.d('tree', 184, 17, 1);
  b.d('lamp', 197, 17, 0);

  return b.finish(2, 'level.3');
}

/* =========================================================
   ACT IV — VIGIL SPIRE
   Vertical ascent, then the Ash Warden arena.
   ========================================================= */
function level4(): LevelData {
  const b = new LevelBuilder(152, 30, 'spire');
  b.start(3, 26);
  b.ground(0, 82, 27);
  // arena floor
  b.solid(80, 20, 72, 3);
  b.arena(80, 151, 20);

  // ascent
  b.platform(10, 24, 5);
  b.platform(17, 22, 5);
  b.platform(24, 20, 4);
  b.platform(30, 25, 4);
  b.platform(36, 23, 5);
  b.platform(43, 21, 5);
  b.platform(50, 19, 5);
  b.platform(57, 17, 5);
  b.platform(64, 15, 5);
  b.platform(70, 18, 10);
  b.e('crawler', 11, 23);
  b.e('crawler', 25, 19);
  b.e('drone', 33, 21);
  b.e('drone', 46, 17);
  b.e('drone', 60, 13);
  b.e('spitter', 20, 21);
  b.e('spitter', 53, 18);
  b.e('capsule', 27, 17);
  b.shards(12, 22, 3, 1);
  b.shards(38, 20, 4, 1);
  b.shards(58, 14, 4, 1);
  b.e('memory', 46, 18);
  b.e('memory', 67, 12);
  b.e('checkpoint', 66, 14);
  b.e('checkpoint', 77, 17);
  b.e('crawler', 59, 16);

  // arena platforms
  b.platform(90, 17, 5);
  b.platform(102, 15, 5);
  b.platform(114, 17, 5);
  b.platform(126, 15, 5);
  b.e('crate', 95, 19);
  b.e('crate', 96, 19);
  b.e('capsule', 108, 12);
  b.e('memory', 117, 13);
  b.e('heart', 104, 11);
  b.e('boss', 124, 19);
  b.e('goal', 146, 19);
  b.e('relic', 18, 21);
  b.e('relic', 115, 16);

  // decor on the climb
  b.d('banner', 6, 27, 0);
  b.d('chain', 15, 27, 0);
  b.d('tree', 22, 27, 1);
  b.d('rubble', 29, 27, 0);
  b.d('banner', 40, 20, 0);
  b.d('pipe', 48, 27, 0);
  b.d('chain', 56, 27, 0);
  b.d('tree', 62, 27, 0);
  b.d('lamp', 68, 19, 0);
  b.d('banner', 74, 18, 0);
  b.d('banner', 84, 20, 0);
  b.d('chain', 98, 20, 0);
  b.d('rubble', 106, 20, 1);
  b.d('chain', 118, 20, 0);
  b.d('banner', 130, 20, 0);
  b.d('rubble', 144, 20, 0);

  return b.finish(3, 'level.4');
}

export const LEVELS: LevelData[] = [level1(), level2(), level3(), level4()];
// Authored safe checkpoint floors carry growth choices without altering terrain.
for (const level of LEVELS) {
  for (const [index, checkpoint] of level.entities.filter(e => e.type === 'checkpoint').entries()) {
    for (let n = 0; n < 2; n++) level.entities.push({
      type:'scroll',id:`scroll:${level.index}:${index}:${n}`,x:checkpoint.x+n*2,y:checkpoint.y-1,
    });
  }
}

export const LEVEL_THEMES: LevelThemeId[] = ['rust', 'rail', 'marsh', 'spire'];
