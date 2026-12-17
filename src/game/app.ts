// © 2026 Hublot_Cheung · Non-commercial study and collaborative development only.
import Phaser from 'phaser';
import type { GameScene } from './scenes/GameScene';
import { bus } from './bus';
import type { LevelRequest } from '../level/provider';
import { state, saveState } from './state';
import { startRun, RunState } from '../progression/runState';
import { unlock, unlockRune, upgradeFlask } from '../progression/meta';
import { clampCell } from '../progression/difficulty';

let game: Phaser.Game | null = null;
let activeRequest: LevelRequest | undefined;

export function setGame(g: Phaser.Game): void {
  game = g;
  const unbind = [
    bus.on('command:start', (payload) => {
      const { index, request } = (payload ?? {}) as { index?: unknown; request?: LevelRequest };
      if (typeof index === 'number' && Number.isInteger(index)) startLevel(index, request);
    }),
    bus.on('command:pause', () => pauseGame()),
    bus.on('command:resume', () => resumeGame()),
    bus.on('command:restart', () => restartCurrentLevel()),
    bus.on('command:resumeRun', () => {
      const r = state.runState;
      if (r) {
        if (r.phase === 'cleared') {
          const next = new RunState(r);
          if (next.send('next')) state.runState = next.snapshot();
        }
        const run = state.runState!;
        startLevel(run.chapter, { mode: 'seeded', seed: run.seed, cell: run.difficultyCell }, true);
      }
    }),
    bus.on('command:purchase', payload => {
      const p = payload as { kind?: string; id?: string };
      if (!p || getGameScene()?.scene.isActive()) return;
      const meta = state.metaProgression;
      const success = p.kind === 'weapon' ? unlock(meta, p.id ?? '') :
        p.kind === 'rune' && (p.id === 'vine' || p.id === 'ram') ? unlockRune(meta, p.id) :
        p.kind === 'flask' ? upgradeFlask(meta) : false;
      if (success) saveState();
      bus.emit('meta:changed', { success });
    }),
    bus.on('command:title', () => showTitle()),
    bus.on('command:portrait', (payload) => {
      const { canvas, key } = payload as { canvas: HTMLCanvasElement; key: string };
      if (!g.textures.exists(key)) return;
      const source = g.textures.get(key).getSourceImage() as HTMLCanvasElement;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      ctx.imageSmoothingEnabled = false;
      const scale = Math.min(2, 72 / source.width, 64 / source.height);
      const width = Math.round(source.width * scale),
        height = Math.round(source.height * scale);
      ctx.drawImage(
        source,
        Math.round((78 - width) / 2),
        Math.round((66 - height) / 2),
        width,
        height,
      );
    }),
  ];
  g.events.once(Phaser.Core.Events.DESTROY, () => unbind.forEach((off) => off()));
  // Expose for QA / debug only.
  (window as unknown as { __CINDERWAKE__: { game: Phaser.Game } }).__CINDERWAKE__ = { game: g };
}

export function getGame(): Phaser.Game | null {
  return game;
}

export function getGameScene(): GameScene | null {
  if (!game) return null;
  const scene = game.scene.getScene('Game');
  return (scene as GameScene) ?? null;
}

export function startLevel(index: number, request?: LevelRequest, resume = false): void {
  if (!game) return;
  getGameScene()?.runView?.sync(true);
  activeRequest = request?.mode === 'seeded' && typeof request.seed === 'string'
    ? { mode: 'seeded', seed: request.seed.trim().slice(0, 64) || Date.now().toString(36), cell: clampCell(request.cell ?? 0) } : undefined;
  if (activeRequest && !resume) {
    state.runState = startRun(activeRequest.seed, index, activeRequest.cell);
    // Purchased weapon knowledge is useful at departure, even before a lucky cache.
    state.runState.inventory = [...state.metaProgression.unlockPool];
    state.runState.flasks = 1 + state.metaProgression.flaskLevel;
    state.metaProgression.difficultyCell = activeRequest.cell!;
  }
  saveState();
  bus.emit('level:start', { index });
  const title = game.scene.getScene('Title');
  if (title?.scene.isActive()) game.scene.stop('Title');
  const gameScene = game.scene.getScene('Game');
  if (gameScene?.scene.isActive() || gameScene?.scene.isPaused()) game.scene.stop('Game');
  const savedArea = resume ? state.runState?.sceneId.split(':')[1] : 'main';
  const area = savedArea === 'upper' || savedArea === 'depths' ? savedArea : 'main';
  game.scene.start('Game', { levelIndex: index, area, request: activeRequest });
}

export function showTitle(): void {
  if (!game) return;
  const gs = game.scene.getScene('Game');
  if (gs?.scene.isActive() || gs?.scene.isPaused()) game.scene.stop('Game');
  const title = game.scene.getScene('Title');
  if (!title?.scene.isActive()) game.scene.start('Title');
}

export function pauseGame(): void {
  const s = getGameScene();
  if (!s) return;
  if (s.scene.isActive()) s.pauseGame();
  else if (s.scene.isPaused()) {
    // A DOM resume and a controller disconnect can occur before Phaser flushes
    // its scene queue. Preserve the pause request until that transition finishes.
    game?.events.once(Phaser.Core.Events.POST_STEP, () => {
      if (s.scene.isActive()) s.pauseGame();
    });
  }
}

export function resumeGame(): void {
  const s = getGameScene();
  if (s && s.scene.isPaused()) s.resumeGame();
}

export function restartCurrentLevel(): void {
  const s = getGameScene();
  if (!s) return;
  const index = s.levelIndex;
  candidatePauseCleanup();
  startLevel(index, activeRequest);
}

function candidatePauseCleanup(): void {
  const s = getGameScene();
  if (s && s.scene.isPaused()) s.scene.resume();
}
