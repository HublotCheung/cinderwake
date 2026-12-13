// © 2026 Hublot_Cheung · Non-commercial study and collaborative development only.
import Phaser from 'phaser';
import type { GameScene } from './scenes/GameScene';
import { bus } from './bus';

let game: Phaser.Game | null = null;

export function setGame(g: Phaser.Game): void {
  game = g;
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

export function startLevel(index: number): void {
  if (!game) return;
  bus.emit('level:start', { index });
  const title = game.scene.getScene('Title');
  if (title?.scene.isActive()) game.scene.stop('Title');
  const gameScene = game.scene.getScene('Game');
  if (gameScene?.scene.isActive() || gameScene?.scene.isPaused()) game.scene.stop('Game');
  game.scene.start('Game', { levelIndex: index });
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
  startLevel(index);
}

function candidatePauseCleanup(): void {
  const s = getGameScene();
  if (s && s.scene.isPaused()) s.scene.resume();
}
