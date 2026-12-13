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
  unlocked: number;
  levels: LevelRecord[];
  settings: Settings;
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
    unlocked: 1,
    levels: DEFAULT_LEVELS.map((l) => ({ ...l })),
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
