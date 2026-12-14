// © 2026 Hublot_Cheung · Non-commercial study and collaborative development only.
import { Fsm } from '../core/fsm';
import { DEFAULT_LOADOUT } from '../combat/loadout';
import { freshScrolls } from '../combat/scrolls';
import { CAMPAIGN } from '../game/config';
import { META, STARTER_POOL } from './meta';
import { clampCell } from './difficulty';
import type { RunPhase, RunSnapshot, SaveData, SceneSnapshot, Settlement } from './saveTypes';
type Event = 'enter' | 'rest' | 'boss' | 'clear' | 'die' | 'next';
const transitions: Record<RunPhase, Partial<Record<Event, RunPhase>>> = {
  ready: { enter: 'inChapter', die: 'dead' },
  inChapter: { rest: 'rest', boss: 'boss', die: 'dead' },
  rest: { enter: 'inChapter', boss: 'boss', die: 'dead' },
  boss: { clear: 'cleared', die: 'dead' },
  cleared: { next: 'inChapter' },
  dead: {},
};
const clone = <T>(value: T): T => JSON.parse(JSON.stringify(value)) as T;
export function startRun(seed: string, chapter = 0, cell = 0): RunSnapshot {
  return {
    flasks: 1,
    curse: null,
    difficultyCell: clampCell(cell),
    seed: seed.trim().slice(0, 64) || 'cinderwake',
    phase: 'ready',
    chapter: Math.max(0, Math.min(3, Math.floor(chapter))),
    hp: CAMPAIGN.initialHp,
    maxHp: CAMPAIGN.initialHp,
    elapsed: 0,
    kills: 0,
    shards: 0,
    chaptersCleared: 0,
    inventory: [...STARTER_POOL],
    build: {
      loadout: { ...DEFAULT_LOADOUT },
      scrolls: freshScrolls(),
      mutations: [],
      unspentScrolls: 0,
      activeSlot: 'primary',
      cooldowns: {},
    },
    scenes: {},
    sceneId: '',
    temporary: { ammo: 0, shield: 0 },
  };
}
export class RunState {
  private data: RunSnapshot;
  private fsm: Fsm<RunPhase, Event>;
  constructor(snapshot: RunSnapshot) {
    this.data = clone(snapshot);
    this.fsm = new Fsm({ initial: snapshot.phase, transitions });
  }
  get phase(): RunPhase {
    return this.fsm.state;
  }
  send(event: Event): boolean {
    if (event === 'next' && this.data.chapter >= 3) return false;
    if (!this.fsm.send(event)) return false;
    this.data.phase = this.fsm.state;
    if (event === 'clear') this.data.chaptersCleared++;
    if (event === 'die' || event === 'next') this.data.temporary = { ammo: 0, shield: 0 };
    if (event === 'next') {
      this.data.curse = null;
      delete this.data.rngState;
      this.data.chapter++;
      this.data.scenes = {};
      this.data.sceneId = '';
      this.data.hp = this.data.maxHp;
    }
    return true;
  }
  enterScene(id: string): SceneSnapshot | null {
    this.data.sceneId = id;
    if (this.phase === 'ready' || this.phase === 'rest') this.send('enter');
    return this.data.scenes[id] ? clone(this.data.scenes[id]) : null;
  }
  exitScene(scene: SceneSnapshot): void {
    this.data.scenes[this.data.sceneId] = clone(scene);
  }
  onDeath(): boolean {
    return this.send('die');
  }
  snapshot(): RunSnapshot {
    return clone(this.data);
  }
  static restore(snapshot: RunSnapshot): RunState {
    return new RunState(snapshot);
  }
}
/** Idempotency comes from clearing the pending run in the same saved object. */
export function settleRun(save: SaveData, cleared = false): Settlement | null {
  const run = save.runState;
  if (!run) return null;
  const ember = Math.min(
    META.maxEmber,
    Math.floor(
      run.kills * META.killEmber +
        run.shards / META.shardDivisor +
        run.chaptersCleared * META.chapterEmber +
        (cleared ? META.clearEmber : 0),
    ),
  );
  const result = {
    seed: run.seed,
    chapter: run.chapter,
    kills: run.kills,
    elapsed: run.elapsed,
    ember,
    cleared,
  };
  save.metaProgression.ember = Math.min(META.maxEmber, save.metaProgression.ember + ember);
  save.runState = null;
  save.lastSettlement = result;
  return result;
}
