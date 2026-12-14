// © 2026 Hublot_Cheung · Non-commercial study and collaborative development only.
import { defaults } from '../progression/defaults';
import { migrateV1ToV2 } from '../progression/migrate';
import type { SaveData } from '../progression/saveTypes';
export type { SaveData, Settings, LevelRecord } from '../progression/saveTypes';
const KEY = 'cinderwake.save.v2';
const LEGACY_KEY = 'cinderwake.save.v1';
const LANG_KEY = 'cinderwake.lang';
export const state: SaveData = defaults();
export function loadState(): void {
  try {
    const raw = localStorage.getItem(KEY);
    let parsed: unknown;
    try { parsed = raw ? JSON.parse(raw) : null; } catch { parsed = null; }
    // The original v1 key is retained as a migration backup.
    if (!parsed || typeof parsed !== 'object' || (parsed as { version?: unknown }).version !== 2) {
      const legacy = localStorage.getItem(LEGACY_KEY);
      parsed = legacy ? JSON.parse(legacy) : null;
    }
    Object.assign(state, migrateV1ToV2(parsed));
    saveState();
  } catch { Object.assign(state, defaults()); }
}
export function saveState(): void {
  try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* storage may be unavailable */ }
}
export function saveLang(lang: string): void {
  try { localStorage.setItem(LANG_KEY, lang); } catch { /* unavailable storage */ }
}
export function getStoredLang(): string | null {
  try { return localStorage.getItem(LANG_KEY); } catch { return null; }
}
export function clamp01(v: number): number { return Math.max(0, Math.min(1, Number.isFinite(v) ? v : 0)); }
export function resetProgress(): void {
  const settings = state.settings;
  Object.assign(state, defaults(), { settings });
  // An explicit reset must not resurrect the backup on a later corrupt v2 load.
  try { localStorage.setItem(LEGACY_KEY, JSON.stringify(state)); } catch { /* unavailable storage */ }
  saveState();
}
export function markCleared(index: number, stats: { time: number; shards: number; fragments: number; deaths: number }): { newBest: boolean; unlockedNext: boolean } {
  const rec = state.levels[index];
  const newBest = rec.bestTime === 0 || stats.time < rec.bestTime;
  rec.cleared = true;
  if (newBest) rec.bestTime = stats.time;
  rec.shards = Math.max(rec.shards, stats.shards);
  rec.fragments = Math.max(rec.fragments, stats.fragments);
  rec.deaths = Math.max(rec.deaths, stats.deaths);
  let unlockedNext = false;
  if (index + 1 < 4 && state.unlocked < index + 2) { state.unlocked = index + 2; unlockedNext = true; }
  saveState();
  return { newBest, unlockedNext };
}
export function totalCleared(): number { return state.levels.filter(l => l.cleared).length; }
export function totalFragments(): number { return state.levels.reduce((sum, l) => sum + l.fragments, 0); }
export function urlParams(): URLSearchParams { return new URLSearchParams(window.location.search); }
