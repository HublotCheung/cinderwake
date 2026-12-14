// © 2026 Hublot_Cheung · Non-commercial study and collaborative development only.
import type Phaser from 'phaser';
import { state } from '../game/state';

/** Preserve fractional frame budget; Phaser's built-in limit discards it. */
export function installFrameLimiter(game: Phaser.Game): void {
  const step = game.step.bind(game);
  let budget = 0, elapsed = 0;
  game.step = (time: number, delta: number) => {
    budget += delta; elapsed += delta;
    const interval = 1000 / state.settings.frameRate;
    if (budget + 0.5 < interval) return;
    budget = Math.max(0, budget - interval) % interval;
    step(time, elapsed);
    elapsed = 0;
  };
}
