// © 2026 Hublot_Cheung · Non-commercial study and collaborative development only.
export interface Settings {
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
    journal: { collected: [], discovered: ['rook'], achievements: [], kills: 0, shots: 0, bosses: [], flawless: false },
    settings: {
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
      state.settings = { ...state.settings, ...parsed.settings };
      state.settings.music = clamp01(state.settings.music);
      state.settings.sfx = clamp01(state.settings.sfx);
    }
    if (parsed.journal) {
      const j = parsed.journal;
      const strings = (v: unknown): string[] => Array.isArray(v) ? [...new Set(v.filter((s): s is string => typeof s === 'string'))].slice(0, 10000) : [];
      state.journal.collected = strings(j.collected);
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
