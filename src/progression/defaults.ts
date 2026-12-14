// © 2026 Hublot_Cheung · Non-commercial study and collaborative development only.
import { freshMeta } from './meta';
import type { SaveData } from './saveTypes';
export function defaults(): SaveData {
  return {
    version: 2,
    metaProgression: freshMeta(),
    runState: null,
    lastSettlement: null,
    exploration: [],
    unlocked: 1,
    levels: Array.from({ length: 4 }, () => ({
      cleared: false,
      bestTime: 0,
      shards: 0,
      fragments: 0,
      deaths: 0,
    })),
    journal: {
      fragments: [],
      rooms: [],
      elites: [],
      cleanBosses: [],
      quickChapters: [],
      shieldKills: 0,
      crouchKills: 0,
      collected: [],
      discovered: ['rook'],
      achievements: [],
      kills: 0,
      shots: 0,
      bosses: [],
      flawless: false,
    },
    settings: {
      touchMode: 'auto',
      autoHit: false,
      touchLayout: {
        stick: { x: 15, y: 74, size: 112 },
        jump: { x: 88, y: 72, size: 66 },
        attack: { x: 76, y: 82, size: 58 },
        interact: { x: 88, y: 46, size: 48 },
        run: { x: 38, y: 83, size: 46 },
        roll: { x: 64, y: 83, size: 50 },
        guard: { x: 76, y: 54, size: 46 },
        skill1: { x: 50, y: 64, size: 42 },
        skill2: { x: 60, y: 49, size: 42 },
      },
      music: 0.62,
      sfx: 0.75,
      shake: true,
      reducedMotion: false,
      scanlines: true,
    },
  };
}
