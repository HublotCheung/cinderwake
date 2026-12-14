// © 2026 Hublot_Cheung · Non-commercial study and collaborative development only.
import type { GameScene } from '../../game/scenes/GameScene';
import type { Expedition, Pickup, Checkpoint } from '../../game/scenes/types';
import type { EnemyView } from '../enemies/EnemyView';
import type { LevelRequest } from '../../level/provider';
import { RunState, settleRun } from '../../progression/runState';
import type { RunSnapshot } from '../../progression/saveTypes';
import { state, saveState } from '../../game/state';
import { bus } from '../../game/bus';
import { CAMPAIGN, TILE } from '../../game/config';
import { CursedChestView } from './CursedChestView';
import { META } from '../../progression/meta';

const SAVE_INTERVAL = 3;
export function savedExpedition(request: LevelRequest | undefined, chapter: number, area = 'main'): Expedition | undefined {
  const r = state.runState;
  if (request?.mode !== 'seeded' || !r || r.seed !== request.seed || r.chapter !== chapter || r.difficultyCell !== (request.cell ?? 0)) return;
  const scene = r.scenes[`${chapter}:${area}`];
  return {
    taken: scene?.taken ?? [], defeated: scene?.defeated ?? [], vaults: scene?.vaults ?? [],
    bossDefeated: scene?.bossDefeated ?? false, sealRecovered: scene?.sealRecovered ?? false,
    hp: r.hp, maxHp: r.maxHp, shards: r.shards, elapsed: r.elapsed, combat: r.build,
    hearts: 0, fragments: 0, deaths: 0, damage: 0, attackAmmo: r.temporary.ammo, shieldTime: r.temporary.shield,
  };
}
interface Ports {
  enemyGroup(): import('phaser').Physics.Arcade.Group;
  pickups(): Pickup[];
  enemies(): EnemyView[];
  vaults(): Map<string, number>;
  checkpoints(): Checkpoint[];
}
/** Persists only logical snapshots. Engine bodies/tweens never enter a save. */
export class RunView {
  readonly curse?: CursedChestView;
  private run: RunSnapshot | null;
  private lastSaved = -Infinity;
  readonly active: boolean;
  constructor(private scene: GameScene, request: LevelRequest | undefined, private ports: Ports, arrival = false) {
    this.active = request?.mode === 'seeded';
    this.run = this.active ? state.runState : null;
    if (!this.run) return;
    const fsm = new RunState(this.run);
    const old = fsm.enterScene(`${scene.levelIndex}:${scene.area}`);
    Object.assign(this.run, fsm.snapshot());
    if (this.run.rngState !== undefined) scene.rng.restore(this.run.rngState);
    if (old?.position && !arrival) {
      const { x, y } = old.position;
      if (x > 0 && x < scene.level.width * TILE && y > 0 && y < scene.level.height * TILE) scene.player.setPosition(x, y);
    }
    for (const c of ports.checkpoints()) if (old?.taken.includes(this.checkpointId(c))) {
      c.active = true; c.sprite.setTexture('lantern-on'); c.glow.setVisible(true);
    }
    const unbind = [
      bus.on('combat:kill', () => { if (this.ownsRun()) this.run!.kills++; }),
      bus.on('run:consumed', payload => {
        if (!this.ownsRun() || typeof payload !== 'string') return;
        this.sync(true);
        const snapshot = this.run!.scenes[this.run!.sceneId];
        if (!snapshot.taken.includes(payload)) snapshot.taken.push(payload);
        saveState();
      }),
      bus.on('boss:start', () => this.transition('boss')),
      bus.on('run:rest', () => {
        if (!this.ownsRun()) return;
        this.run!.flasks = 1 + state.metaProgression.flaskLevel;
        this.transition('rest'); this.sync(true);
      }),
      bus.on('command:heal', () => this.heal()),
    ];
    const onHidden = () => { if (document.hidden) this.sync(true); };
    const onExit = () => this.sync(true);
    document.addEventListener('visibilitychange', onHidden);
    window.addEventListener('pagehide', onExit);
    scene.events.once('shutdown', () => {
      this.sync(true); unbind.forEach(off => off());
      document.removeEventListener('visibilitychange', onHidden);
      window.removeEventListener('pagehide', onExit);
    });
    this.sync(true);
    if (scene.area === 'main') this.curse = new CursedChestView(scene, this.run, () => this.sync(true), ports.enemies, ports.enemyGroup());
  }
  heal(): boolean {
    if (!this.ownsRun() || this.scene.dead || this.scene.frozen || this.scene.scene.isPaused() ||
      this.run!.flasks <= 0 || this.scene.hp >= this.scene.maxHp) return false;
    this.run!.flasks--;
    this.scene.hp = Math.min(this.scene.maxHp, this.scene.hp + META.flaskHealing);
    this.scene.ringFx(this.scene.player.x, this.scene.player.y - 12, 0x9ee5c2, 0.7);
    this.scene.sfx('heart');
    this.sync(true);
    return true;
  }
  private checkpointId(c: Checkpoint): string { return `checkpoint:${c.x}:${c.y}`; }
  private ownsRun(): boolean { return !!this.run && state.runState === this.run; }
  private transition(event: 'rest' | 'boss' | 'clear'): void {
    if (!this.ownsRun()) return;
    const fsm = new RunState(this.run!);
    if (fsm.send(event)) Object.assign(this.run!, fsm.snapshot());
  }
  sync(force = false): void {
    if (!this.ownsRun() || !this.scene.player || this.scene.dead) return;
    const s = this.scene, r = this.run!;
    r.curse = this.curse?.challenge?.data ?? r.curse;
    const previous = r.scenes[r.sceneId];
    r.hp = s.hp; r.maxHp = s.maxHp; r.elapsed = s.elapsed; r.shards = s.shards;
    r.build = s.player.combat.buildSnapshot();
    r.rngState = s.rng.snapshot();
    r.temporary = { ammo: s.attackAmmo, shield: s.shieldTime };
    r.scenes[r.sceneId] = {
      taken: [...new Set([...(previous?.taken ?? []), ...this.ports.pickups().filter(p => p.collected).map(p => p.id), ...this.ports.checkpoints().filter(c => c.active).map(c => this.checkpointId(c))])],
      defeated: [...new Set([...(previous?.defeated ?? []), ...this.ports.enemies().filter(e => !e.alive && e.spawnId).map(e => e.spawnId!)])],
      vaults: [...this.ports.vaults()], bossDefeated: s.bossDefeated, sealRecovered: s.sealRecovered,
      position: { x: s.player.x, y: s.player.y },
    };
    if (force || s.elapsed - this.lastSaved >= SAVE_INTERVAL) { this.lastSaved = s.elapsed; saveState(); }
  }
  death(): boolean {
    if (!this.active || !this.ownsRun()) return false;
    this.curse?.death();
    const r = this.run!, s = this.scene;
    r.hp = 0; r.elapsed = s.elapsed; r.shards = s.shards;
    const fsm = new RunState(r); fsm.onDeath(); Object.assign(r, fsm.snapshot());
    const settlement = settleRun(state);
    saveState();
    s.time.delayedCall(CAMPAIGN.respawnDelayMs, () => {
      s.scene.pause(); bus.emit('hud:hide'); bus.emit('boss:end'); bus.emit('run:settled', settlement);
    });
    return true;
  }
  complete(): boolean {
    if (!this.active || !this.ownsRun()) return false;
    this.sync(true); this.transition('clear'); this.sync(true);
    if (this.scene.levelIndex === state.levels.length - 1) {
      const settlement = settleRun(state, true); saveState();
      this.scene.time.delayedCall(CAMPAIGN.resultDelayMs, () => {
        this.scene.scene.pause(); bus.emit('boss:end'); bus.emit('run:settled', settlement);
      });
      return true;
    }
    return false;
  }
}
