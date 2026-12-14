// © 2026 Hublot_Cheung · Non-commercial study and collaborative development only.
import { DROP_CHANCE } from './config';
import { state, saveState } from './state';
import { bus } from './bus';
import { totalExplored } from './exploration';

export const CODEX_IDS = ['rook', 'crawler', 'drone', 'spitter', 'guardian', 'bomber', 'shield', 'summoner', 'spiker', 'boss0', 'boss1', 'boss2', 'boss3', 'shard', 'memory', 'heart', 'relic', 'attack', 'invincible'];
export const ACHIEVEMENTS = ['first-light', 'scavenger', 'archivist', 'collector', 'hunter', 'spark', 'aegis', 'relay', 'unbroken', 'dawn', 'echo-hunter', 'echo-master', 'wayfarer', 'cartographer', 'untouched', 'courier', 'full-accord'];
export type PowerKind = 'attack' | 'invincible';
export const ATTACK_AMMO = 1; // acquired capability; never consumed
export const INVINCIBLE_SECONDS = 10;

/** One mutually exclusive roll per defeated creature; no guaranteed power. */
export function rollDrop(random: () => number): PowerKind | null {
  const roll = random();
  return roll < DROP_CHANCE.attack ? 'attack' : roll < DROP_CHANCE.attack + DROP_CHANCE.invincible ? 'invincible' : null;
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
    scavenger: countCollected('shard') >= 180,
    archivist: countCollected('memory') >= 12,
    collector: countCollected('relic') >= 8,
    hunter: j.kills >= 150,
    spark: j.crouchKills >= 20,
    aegis: j.shieldKills >= 20,
    relay: countCollected('seal') === 4,
    unbroken: j.flawless,
    dawn: j.bosses.length === 4 && state.levels.every(l => l.cleared),
    'echo-hunter': j.elites.length >= 18,
    'echo-master': j.fragments.length >= 36,
    wayfarer: j.rooms.length >= 12,
    cartographer: totalExplored() >= 80,
    untouched: new Set(j.cleanBosses).size === 4,
    courier: new Set(j.quickChapters).size >= 3,
    'full-accord': countCollected('memory') >= 12 && countCollected('relic') >= 8 && countCollected('seal') >= 4 && j.rooms.length >= 12,
  };
  for (const id of ACHIEVEMENTS) {
    if (!checks[id] || j.achievements.includes(id)) continue;
    j.achievements.push(id);
    bus.emit('achievement', { id });
  }
  saveState();
}
