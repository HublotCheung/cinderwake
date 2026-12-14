// © 2026 Hublot_Cheung · Non-commercial study and collaborative development only.
import { defaults } from './defaults';
import { META, STARTER_POOL } from './meta';
import { startRun } from './runState';
import { restoreCurse } from './curse';
import { equip, WEAPONS, type Slot } from '../combat/loadout';
import { canEquipMutation } from '../combat/modifiers';
import { SCHOOLS } from '../combat/scrolls';
import { clampTouchOpacity, TOUCH_LAYOUT } from '../input/touchLayout';
import type { RunPhase, RunSnapshot, SaveData, SceneSnapshot } from './saveTypes';

const object = (v: unknown): Record<string, unknown> =>
  v !== null && typeof v === 'object' && !Array.isArray(v) ? (v as Record<string, unknown>) : {};
const number = (v: unknown, fallback = 0, max = Number.MAX_SAFE_INTEGER): number =>
  typeof v === 'number' && Number.isFinite(v) ? Math.max(0, Math.min(max, v)) : fallback;
const integer = (v: unknown, fallback = 0, max = Number.MAX_SAFE_INTEGER) =>
  Math.floor(number(v, fallback, max));
const strings = (v: unknown): string[] =>
  Array.isArray(v)
    ? [...new Set(v.filter((s): s is string => typeof s === 'string'))].slice(0, 10000)
    : [];
const chapters = (v: unknown): number[] =>
  Array.isArray(v)
    ? [...new Set(v.filter((n): n is number => Number.isInteger(n) && n >= 0 && n < 4))]
    : [];
const knownWeapons = (v: unknown) => strings(v).filter((id) => WEAPONS.some((w) => w.id === id));
function sceneSnapshot(raw: unknown): SceneSnapshot {
  const s = object(raw),
    p = object(s.position);
  return {
    taken: strings(s.taken),
    defeated: strings(s.defeated),
    vaults: Array.isArray(s.vaults)
      ? s.vaults
          .filter(
            (v): v is [string, number] =>
              Array.isArray(v) &&
              typeof v[0] === 'string' &&
              Number.isInteger(v[1]) &&
              v[1] >= 0 &&
              v[1] <= 3,
          )
          .slice(0, 1000)
      : [],
    bossDefeated: s.bossDefeated === true,
    sealRecovered: s.sealRecovered === true,
    position:
      typeof p.x === 'number' &&
      typeof p.y === 'number' &&
      Number.isFinite(p.x) &&
      Number.isFinite(p.y)
        ? { x: number(p.x), y: number(p.y) }
        : null,
  };
}
export function restoreRun(raw: unknown): RunSnapshot | null {
  const v = object(raw);
  const phases: RunPhase[] = ['ready', 'inChapter', 'rest', 'boss', 'cleared'];
  if (typeof v.seed !== 'string' || !v.seed.trim() || !phases.includes(v.phase as RunPhase))
    return null;
  const r = startRun(v.seed, integer(v.chapter, 0, 3), integer(v.difficultyCell, 0, 4));
  r.curse = restoreCurse(v.curse);
  r.flasks = integer(v.flasks, 1, 4);
  if (
    typeof v.rngState === 'number' &&
    Number.isInteger(v.rngState) &&
    v.rngState >= 0 &&
    v.rngState <= 0xffffffff
  )
    r.rngState = v.rngState;
  r.phase = v.phase as RunPhase;
  r.maxHp = Math.max(1, number(v.maxHp, r.maxHp, 1000));
  r.hp = number(v.hp, r.maxHp, r.maxHp);
  if (r.hp <= 0) return null;
  r.elapsed = number(v.elapsed);
  r.kills = integer(v.kills);
  r.shards = integer(v.shards);
  r.chaptersCleared = integer(v.chaptersCleared, 0, 4);
  r.inventory = [...new Set([...STARTER_POOL, ...knownWeapons(v.inventory)])];
  const b = object(v.build),
    loadout = object(b.loadout),
    scrolls = object(b.scrolls);
  for (const slot of Object.keys(r.build.loadout) as Slot[]) {
    const id = loadout[slot];
    if (id === null || (typeof id === 'string' && (slot === 'charm' || r.inventory.includes(id))))
      equip(r.build.loadout, slot, id);
  }
  for (const school of SCHOOLS) r.build.scrolls[school] = integer(scrolls[school], 0, 100);
  r.build.scrolls.order = Array.isArray(scrolls.order)
    ? scrolls.order.filter((s): s is (typeof SCHOOLS)[number] => SCHOOLS.includes(s)).slice(0, 300)
    : [];
  for (const id of strings(b.mutations))
    if (canEquipMutation(id, r.build.mutations, r.build.scrolls)) r.build.mutations.push(id);
  r.build.unspentScrolls = integer(b.unspentScrolls, 0, 300);
  r.build.activeSlot = b.activeSlot === 'secondary' ? 'secondary' : 'primary';
  for (const w of WEAPONS)
    r.build.cooldowns[w.id] = number(object(b.cooldowns)[w.id], 0, r.elapsed * 1000 + w.cooldownMs);
  r.sceneId = typeof v.sceneId === 'string' ? v.sceneId.slice(0, 80) : '';
  for (const [id, scene] of Object.entries(object(v.scenes)).slice(0, 100)) {
    if (id !== '__proto__' && id !== 'constructor' && id !== 'prototype')
      r.scenes[id] = sceneSnapshot(scene);
  }
  r.temporary = {
    ammo: integer(object(v.temporary).ammo, 0, 1000),
    shield: number(object(v.temporary).shield, 0, 60),
  };
  return r;
}
/** Both versions are normalized field by field; no untrusted object spreading. */
export function migrateV1ToV2(raw: unknown): SaveData {
  const s = defaults();
  let input: unknown = raw;
  if (typeof raw === 'string') {
    try {
      input = JSON.parse(raw);
    } catch {
      return s;
    }
  }
  const p = object(input);
  s.exploration = strings(p.exploration);
  s.unlocked = Math.max(1, integer(p.unlocked, 1, 4));
  if (Array.isArray(p.levels))
    p.levels.slice(0, 4).forEach((item, i) => {
      const l = object(item);
      s.levels[i] = {
        cleared: l.cleared === true,
        bestTime: number(l.bestTime),
        shards: integer(l.shards),
        fragments: integer(l.fragments),
        deaths: integer(l.deaths),
      };
    });
  const j = object(p.journal);
  for (const key of [
    'fragments',
    'rooms',
    'elites',
    'collected',
    'discovered',
    'achievements',
  ] as const)
    s.journal[key] = strings(j[key]);
  s.journal.discovered = [...new Set(['rook', ...s.journal.discovered])];
  for (const key of ['kills', 'shots', 'shieldKills', 'crouchKills'] as const)
    s.journal[key] = integer(j[key]);
  for (const key of ['bosses', 'cleanBosses', 'quickChapters'] as const)
    s.journal[key] = chapters(j[key]);
  s.journal.flawless = j.flawless === true;
  const settings = object(p.settings);
  if (settings.quality === 'low' || settings.quality === 'medium' || settings.quality === 'high')
    s.settings.quality = settings.quality;
  if (settings.frameRate === 30 || settings.frameRate === 60)
    s.settings.frameRate = settings.frameRate;
  if (settings.particles === 'off' || settings.particles === 'low' || settings.particles === 'full')
    s.settings.particles = settings.particles;
  for (const key of ['shake', 'reducedMotion', 'scanlines', 'autoHit', 'localTelemetry'] as const)
    if (typeof settings[key] === 'boolean') s.settings[key] = settings[key];
  for (const key of ['music', 'sfx'] as const)
    s.settings[key] = number(settings[key], s.settings[key], 1);
  if (settings.touchMode === 'auto' || settings.touchMode === 'on' || settings.touchMode === 'off')
    s.settings.touchMode = settings.touchMode;
  s.settings.touchOpacity = clampTouchOpacity(
    number(settings.touchOpacity, s.settings.touchOpacity, 1),
  );
  const layout = object(settings.touchLayout);
  for (const key of Object.keys(
    s.settings.touchLayout,
  ) as (keyof typeof s.settings.touchLayout)[]) {
    for (const axis of ['x', 'y', 'size'] as const) {
      const value = object(layout[key])[axis];
      if (typeof value === 'number' && Number.isFinite(value))
        s.settings.touchLayout[key][axis] = Math.max(
          axis === 'size' ? TOUCH_LAYOUT.minSize : TOUCH_LAYOUT.minPercent,
          Math.min(axis === 'size' ? TOUCH_LAYOUT.maxSize : TOUCH_LAYOUT.maxPercent, value),
        );
    }
  }
  if (!layout.roll && s.settings.touchLayout.run.x === 64 && s.settings.touchLayout.run.y === 83)
    s.settings.touchLayout.run = { x: 38, y: 83, size: 46 };
  if (p.version === 2) {
    const m = object(p.metaProgression);
    s.metaProgression.ember = integer(m.ember, 0, META.maxEmber);
    s.metaProgression.unlockPool = [...new Set([...STARTER_POOL, ...knownWeapons(m.unlockPool)])];
    s.metaProgression.runes = strings(m.runes).filter(
      (id): id is 'vine' | 'ram' => id === 'vine' || id === 'ram',
    );
    s.metaProgression.flaskLevel = integer(m.flaskLevel, 0, META.flaskCosts.length);
    s.metaProgression.difficultyCell = integer(m.difficultyCell, 0, 4);
    s.runState = restoreRun(p.runState);
    const last = object(p.lastSettlement);
    if (typeof last.seed === 'string')
      s.lastSettlement = {
        seed: last.seed.slice(0, 64),
        chapter: integer(last.chapter, 0, 3),
        kills: integer(last.kills),
        elapsed: number(last.elapsed),
        ember: integer(last.ember, 0, META.maxEmber),
        cleared: last.cleared === true,
      };
  }
  return s;
}
