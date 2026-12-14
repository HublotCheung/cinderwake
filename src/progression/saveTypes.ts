// © 2026 Hublot_Cheung · Non-commercial study and collaborative development only.
import type { Loadout } from '../combat/loadout';
import type { ScrollState } from '../combat/scrolls';
import type { CurseSnapshot } from './curse';

export type RuneId = 'vine' | 'ram';
export interface MetaProgression {
  ember: number;
  unlockPool: string[];
  runes: RuneId[];
  flaskLevel: number;
  difficultyCell: number;
}
export interface BuildSnapshot {
  loadout: Loadout;
  scrolls: ScrollState;
  mutations: string[];
  unspentScrolls: number;
  activeSlot: 'primary' | 'secondary';
  cooldowns: Record<string, number>;
}
export interface SceneSnapshot {
  taken: string[];
  defeated: string[];
  vaults: [string, number][];
  bossDefeated: boolean;
  sealRecovered: boolean;
  position: { x: number; y: number } | null;
}
export type RunPhase = 'ready' | 'inChapter' | 'rest' | 'boss' | 'cleared' | 'dead';
export interface RunSnapshot {
  flasks: number;
  curse: CurseSnapshot | null;
  difficultyCell: number;
  rngState?: number;
  seed: string;
  phase: RunPhase;
  chapter: number;
  hp: number;
  maxHp: number;
  elapsed: number;
  kills: number;
  shards: number;
  chaptersCleared: number;
  build: BuildSnapshot;
  inventory: string[];
  scenes: Record<string, SceneSnapshot>;
  sceneId: string;
  temporary: { ammo: number; shield: number };
}
export interface Settlement {
  seed: string;
  chapter: number;
  kills: number;
  elapsed: number;
  ember: number;
  cleared: boolean;
}
export interface Settings {
  localTelemetry: boolean;
  quality: 'low' | 'medium' | 'high';
  frameRate: 30 | 60;
  particles: 'off' | 'low' | 'full';
  touchMode: 'auto' | 'on' | 'off';
  touchOpacity: number;
  autoHit: boolean;
  touchLayout: Record<
    'stick' | 'jump' | 'attack' | 'interact' | 'run' | 'roll' | 'guard' | 'skill1' | 'skill2',
    { x: number; y: number; size: number }
  >;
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
  version: 2;
  metaProgression: MetaProgression;
  runState: RunSnapshot | null;
  lastSettlement: Settlement | null;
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
