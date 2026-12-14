// © 2026 Hublot_Cheung · Non-commercial study and collaborative development only.
import { freshMeta } from './meta';
import { defaultLayout, TOUCH_LAYOUT } from '../input/touchLayout';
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
      localTelemetry: false,
      quality: 'high',
      frameRate: 60,
      particles: 'full',
      touchMode: 'auto',
      touchOpacity: TOUCH_LAYOUT.defaultOpacity,
      autoHit: false,
      touchLayout: defaultLayout(),
      music: 0.62,
      sfx: 0.75,
      shake: true,
      reducedMotion: false,
      scanlines: true,
    },
  };
}
