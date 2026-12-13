// © 2026 Hublot_Cheung · Non-commercial study and collaborative development only.
import { state, saveState } from './state';
import { bus } from './bus';

export const CODEX_IDS = ['rook', 'crawler', 'drone', 'spitter', 'boss0', 'boss1', 'boss2', 'boss3', 'shard', 'memory', 'heart', 'relic', 'attack', 'invincible'];
export const ACHIEVEMENTS = ['first-light', 'scavenger', 'archivist', 'collector', 'hunter', 'spark', 'aegis', 'relay', 'unbroken', 'dawn'];
export type PowerKind = 'attack' | 'invincible';
export const ATTACK_AMMO = 1; // acquired capability; never consumed
export const INVINCIBLE_SECONDS = 10;

/** One mutually exclusive roll per defeated creature; no guaranteed power. */
export function rollDrop(random: () => number = Math.random): PowerKind | null {
  const roll = random();
  return roll < 0.24 ? 'attack' : roll < 0.36 ? 'invincible' : null;
}
export function discover(id: string): void {
  if (state.journal.discovered.includes(id)) return;
  state.journal.discovered.push(id);
  saveState();
}
export function collect(kind: string, id: string): void {
  discover(kind);
  if (!state.journal.collected.includes(id)) state.journal.collected.push(id);
  checkAchievements();
}
export function recordKill(kind: string): void {
  discover(kind);
  state.journal.kills++;
  checkAchievements();
}
export function recordBoss(index: number): void {
  discover(`boss${index}`);
  if (!state.journal.bosses.includes(index)) state.journal.bosses.push(index);
  checkAchievements();
}
export function countCollected(kind: string): number {
  return state.journal.collected.filter(id => id.startsWith(`${kind}:`)).length;
}
export function checkAchievements(): void {
  const j = state.journal;
  const checks: Record<string, boolean> = {
    'first-light': state.levels.some(l => l.cleared),
    scavenger: countCollected('shard') >= 50,
    archivist: countCollected('memory') >= 12,
    collector: countCollected('relic') >= 8,
    hunter: j.kills >= 25,
    spark: j.shots > 0,
    aegis: j.discovered.includes('invincible'),
    relay: j.bosses.length >= 2,
    unbroken: j.flawless,
    dawn: j.bosses.length === 4 && state.levels.every(l => l.cleared),
  };
  for (const id of ACHIEVEMENTS) {
    if (!checks[id] || j.achievements.includes(id)) continue;
    j.achievements.push(id);
    bus.emit('achievement', { id });
  }
  saveState();
}
