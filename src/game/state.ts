// © 2026 Hublot_Cheung · Non-commercial study and collaborative development only.
export interface Settings {
  touchMode: 'auto' | 'on' | 'off';
  touchLayout: Record<'stick' | 'jump' | 'attack' | 'interact' | 'run' | 'roll' | 'guard' | 'skill1' | 'skill2', { x: number; y: number; size: number }>;
  music: number;
  sfx: number;
  shake: boolean;
  reducedMotion: boolean;
  scanlines: boolean;
}

export interface LevelRecord {
  cleared: boolean;
  bestTime: number;
  shards: number;
  fragments: number;
  deaths: number;
}

export interface SaveData {
  exploration: string[];
  unlocked: number;
  levels: LevelRecord[];
  settings: Settings;
  journal: {
    fragments: string[];
    rooms: string[];
    elites: string[];
    cleanBosses: number[];
    quickChapters: number[];
    shieldKills: number;
    crouchKills: number;
    collected: string[];
    discovered: string[];
    achievements: string[];
    kills: number;
    shots: number;
    bosses: number[];
    flawless: boolean;
  };
}

const KEY = 'cinderwake.save.v1';
const LANG_KEY = 'cinderwake.lang';

const DEFAULT_LEVELS: LevelRecord[] = Array.from({ length: 4 }, () => ({
  cleared: false,
  bestTime: 0,
  shards: 0,
  fragments: 0,
  deaths: 0,
}));

function defaults(): SaveData {
  return {
    exploration: [],
    unlocked: 1,
    levels: DEFAULT_LEVELS.map((l) => ({ ...l })),
    journal: { fragments: [], rooms: [], elites: [], cleanBosses: [], quickChapters: [], shieldKills: 0, crouchKills: 0, collected: [], discovered: ['rook'], achievements: [], kills: 0, shots: 0, bosses: [], flawless: false },
    settings: {
      touchMode: 'auto',
      touchLayout: {
        stick: { x: 15, y: 74, size: 112 }, jump: { x: 88, y: 72, size: 66 },
        attack: { x: 76, y: 82, size: 58 }, interact: { x: 88, y: 46, size: 48 }, run: { x: 38, y: 83, size: 46 },
        roll: { x: 64, y: 83, size: 50 }, guard: { x: 76, y: 54, size: 46 },
        skill1: { x: 50, y: 64, size: 42 }, skill2: { x: 60, y: 49, size: 42 },
      },
      music: 0.62,
      sfx: 0.75,
      shake: true,
      reducedMotion: false,
      scanlines: true,
    },
  };
}

export const state: SaveData = defaults();

export function loadState(): void {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return;
    const parsed = JSON.parse(raw) as Partial<SaveData>;
    if (Array.isArray(parsed.exploration)) state.exploration = [...new Set(parsed.exploration.filter(s => typeof s === 'string'))].slice(0, 10000);
    if (typeof parsed.unlocked === 'number') {
      state.unlocked = Math.max(1, Math.min(4, parsed.unlocked));
    }
    if (Array.isArray(parsed.levels)) {
      parsed.levels.forEach((l, i) => {
        if (i < state.levels.length && l) state.levels[i] = { ...state.levels[i], ...l };
      });
    }
    if (parsed.settings) {
      const layout = defaults().settings.touchLayout;
      state.settings = { ...state.settings, ...parsed.settings };
      for (const key of Object.keys(layout) as (keyof typeof layout)[]) {
        const p = parsed.settings.touchLayout?.[key];
        if (p) for (const axis of ['x', 'y', 'size'] as const) {
          const v = Number(p[axis]);
          if (Number.isFinite(v)) layout[key][axis] = Math.max(axis === 'size' ? 40 : 8, Math.min(axis === 'size' ? 150 : 92, v));
        }
      }
      state.settings.touchLayout = layout;
      if (!parsed.settings.touchLayout?.roll && layout.run.x === 64 && layout.run.y === 83)
        layout.run = { x: 38, y: 83, size: 46 };
      if (!['auto', 'on', 'off'].includes(state.settings.touchMode)) state.settings.touchMode = 'auto';
      state.settings.music = clamp01(state.settings.music);
      state.settings.sfx = clamp01(state.settings.sfx);
    }
    if (parsed.journal) {
      const j = parsed.journal;
      const strings = (v: unknown): string[] => Array.isArray(v) ? [...new Set(v.filter((s): s is string => typeof s === 'string'))].slice(0, 10000) : [];
      state.journal.collected = strings(j.collected);
      state.journal.fragments = strings(j.fragments);
      state.journal.rooms = strings(j.rooms);
      state.journal.elites = strings(j.elites);
      state.journal.cleanBosses = Array.isArray(j.cleanBosses) ? j.cleanBosses.filter(n => Number.isInteger(n) && n >= 0 && n < 4) : [];
      state.journal.quickChapters = Array.isArray(j.quickChapters) ? j.quickChapters.filter(n => Number.isInteger(n) && n >= 0 && n < 4) : [];
      state.journal.shieldKills = Math.max(0, Number(j.shieldKills) || 0);
      state.journal.crouchKills = Math.max(0, Number(j.crouchKills) || 0);
      state.journal.discovered = [...new Set(['rook', ...strings(j.discovered)])];
      state.journal.achievements = strings(j.achievements);
      state.journal.kills = Math.max(0, Math.floor(Number(j.kills) || 0));
      state.journal.shots = Math.max(0, Math.floor(Number(j.shots) || 0));
      state.journal.bosses = Array.isArray(j.bosses) ? [...new Set(j.bosses.filter(n => Number.isInteger(n) && n >= 0 && n < 4))] : [];
      state.journal.flawless = j.flawless === true;
    }
  } catch {
    // corrupted save: keep defaults
  }
}

export function saveState(): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    // storage may be unavailable in private mode
  }
}

export function saveLang(lang: string): void {
  try {
    localStorage.setItem(LANG_KEY, lang);
  } catch {
    /* ignore */
  }
}

export function getStoredLang(): string | null {
  try {
    return localStorage.getItem(LANG_KEY);
  } catch {
    return null;
  }
}

export function clamp01(v: number): number {
  return Math.max(0, Math.min(1, Number.isFinite(v) ? v : 0));
}

export function resetProgress(): void {
  const s = state.settings;
  const fresh = defaults();
  state.unlocked = fresh.unlocked;
  state.levels = fresh.levels;
  state.journal = fresh.journal;
  state.exploration = [];
  state.settings = s;
  saveState();
}

export function markCleared(
  index: number,
  stats: { time: number; shards: number; fragments: number; deaths: number },
): { newBest: boolean; unlockedNext: boolean } {
  const rec = state.levels[index];
  const newBest = rec.bestTime === 0 || stats.time < rec.bestTime;
  rec.cleared = true;
  if (newBest) rec.bestTime = stats.time;
  rec.shards = Math.max(rec.shards, stats.shards);
  rec.fragments = Math.max(rec.fragments, stats.fragments);
  rec.deaths = Math.max(rec.deaths, stats.deaths);
  let unlockedNext = false;
  if (index + 1 < 4 && state.unlocked < index + 2) {
    state.unlocked = index + 2;
    unlockedNext = true;
  }
  saveState();
  return { newBest, unlockedNext };
}

export function totalCleared(): number {
  return state.levels.filter((l) => l.cleared).length;
}

export function totalFragments(): number {
  return state.levels.reduce((sum, l) => sum + l.fragments, 0);
}

export function urlParams(): URLSearchParams {
  return new URLSearchParams(window.location.search);
}
