// © 2026 Hublot_Cheung · Non-commercial study and collaborative development only.
import Phaser from 'phaser';
import { BootScene } from './game/scenes/BootScene';
import { TitleScene } from './game/scenes/TitleScene';
import { GameScene } from './game/scenes/GameScene';
import { VIEW_H, VIEW_W } from './game/config';
import { UI } from './ui/UI';
import { loadState, state } from './game/state';
import { initI18n, setLang } from './i18n/runtime';
import { setGame, startLevel } from './game/app';
import { audio } from './game/audio';
import { initControllers } from './game/controller';
import { initTouch } from './game/touch';
import { installFrameLimiter } from './entities/FrameLimiter';
import { initLocalTelemetry } from './ui/LocalTelemetry';
import './expedition.css';

loadState();
initLocalTelemetry();
initI18n();
document.body.classList.toggle('no-scanlines', !state.settings.scanlines);
document.body.classList.toggle('reduced-motion', state.settings.reducedMotion);

const ui = new UI();
initControllers();
initTouch();

const config: Phaser.Types.Core.GameConfig = {
  type: Phaser.AUTO,
  parent: 'game-root',
  width: VIEW_W,
  height: VIEW_H,
  backgroundColor: '#07080a',
  pixelArt: true,
  roundPixels: true,
  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH,
  },
  render: {
    antialias: false,
    pixelArt: true,
    roundPixels: true,
  },
  physics: {
    default: 'arcade',
    arcade: {
      gravity: { x: 0, y: 0 },
      fixedStep: true,
      fps: 60,
      debug: false,
      tileBias: 16,
    },
  },
  audio: { noAudio: true },
  fps: { smoothStep: false },
  callbacks: { postBoot: installFrameLimiter },
  input: { gamepad: true },
  scene: [BootScene, TitleScene, GameScene],
};

const game = new Phaser.Game(config);
setGame(game);
if (import.meta.env.DEV && new URLSearchParams(location.search).get('debug') === '1')
  void import('./dev/DebugPanel').then(({ mountDebugPanel }) => mountDebugPanel(game));
// Parent dimensions also change when touch settings or orientation change.
new ResizeObserver(() => game.scale.refresh()).observe(document.getElementById('game-root')!);

// Expose a tiny QA surface (used by automated playtests and screenshots).
(window as unknown as {
  __CINDERWAKE__: {
    game: Phaser.Game;
    startLevel: (i: number) => void;
    setLang: (l: string) => void;
    ui: UI;
    audio: typeof audio;
    state: typeof state;
  };
}).__CINDERWAKE__ = {
  game,
  startLevel,
  setLang: (l: string) => setLang(l as 'zh-CN' | 'zh-TW' | 'en'),
  ui,
  audio,
  state,
};

const unlock = (): void => {
  audio.unlock();
  audio.setMusicVolume(state.settings.music);
  audio.setSfxVolume(state.settings.sfx);
};
window.addEventListener('pointerdown', unlock, { once: true });
window.addEventListener('keydown', unlock, { once: true });
window.addEventListener('touchstart', unlock, { once: true, passive: true });

document.addEventListener('visibilitychange', () => {
  if (!document.hidden) return;
  const scene = game.scene.getScene('Game');
  if (scene?.scene.isActive() && !scene.scene.isPaused()) {
    (scene as GameScene).pauseGame();
  }
});
