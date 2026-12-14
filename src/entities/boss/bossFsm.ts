// © 2026 Hublot_Cheung · Non-commercial study and collaborative development only.
import { Fsm } from '../../core/fsm';
import { computeDamage } from '../../combat/damage';
import { BOSS_HP_BY_CHAPTER, BOSS_COMBAT } from '../../game/config';
import { BOSS_TIMING as T, choosePattern, bossPhase, type BossState } from './bossPatterns';
import { rulesForCell } from '../../progression/difficulty';
export type BossEvent =
  | { kind: 'state'; state: BossState; releasedVolley: boolean }
  | { kind: 'intro' | 'launch' | 'impact' | 'volley' | 'summon' | 'cue' | 'dashCue' | 'roar' | 'dead' }
  | { kind: 'damage'; amount: number }
  | { kind: 'phase'; phase: number };
export class BossFsm {
  readonly fsm = new Fsm<BossState, BossState>({
    initial: 'sleep',
    transitions: {
      sleep: { intro: 'intro' }, intro: { walk: 'walk', dead: 'dead' },
      idle: { windup: 'windup', volley: 'volley', dashwindup: 'dashwindup', summon: 'summon', dead: 'dead' },
      walk: { idle: 'idle', dead: 'dead' }, windup: { slam: 'slam', dead: 'dead' },
      slam: { recover: 'recover', dead: 'dead' }, recover: { walk: 'walk', dead: 'dead' },
      volley: { recover: 'recover', dead: 'dead' }, dashwindup: { charge: 'charge', dead: 'dead' },
      charge: { recover: 'recover', dead: 'dead' }, summon: { recover: 'recover', dead: 'dead' },
      hurt: { walk: 'walk', recover: 'recover', dead: 'dead' }, dead: {},
    },
  });
  readonly maxHp: number;
  hp: number;
  phase = 1;
  invuln = 0;
  x: number; y: number;
  vx = 0; flip = false;
  private timer = 1.2;
  private attackCount = 0;
  private vy = 0;
  private chargeDir = 1;
  private events: BossEvent[] = [];
  constructor(readonly chapter: number, x: number, readonly floorY: number,
    readonly arenaX1: number, readonly arenaX2: number, private readonly random: () => number, readonly cell = 0) {
    this.x = x; this.y = floorY;
    this.maxHp = BOSS_HP_BY_CHAPTER[chapter] * rulesForCell(cell).hp; this.hp = this.maxHp;
  }
  get state() { return this.fsm.state; }
  get awake() { return this.state !== 'sleep'; }
  get dead() { return this.state === 'dead'; }
  drain(): BossEvent[] { const result = this.events; this.events = []; return result; }
  start(): void {
    if (this.awake) return;
    this.transition('intro', T.intro);
    this.events.push({ kind: 'intro' });
  }
  private transition(state: BossState, duration: number): void {
    const releasedVolley = state === 'recover' && (this.state === 'volley' || this.state === 'summon');
    if (!this.fsm.send(state)) throw new Error(`Illegal boss transition to ${state}`);
    this.timer = duration;
    this.events.push({ kind: 'state', state, releasedVolley });
  }
  update(dt: number, playerX: number, x: number, y: number): void {
    if (this.dead || !this.awake) return;
    this.x = x; this.y = y;
    this.invuln = Math.max(0, this.invuln - dt);
    this.timer -= dt;
    const dir = playerX < this.x ? -1 : 1;
    if (!['charge', 'slam', 'hurt'].includes(this.state)) this.flip = dir < 0;
    switch (this.state) {
      case 'intro': if (this.timer <= 0) this.transition('walk', T.firstWalk); break;
      case 'idle':
        if (this.timer <= 0) {
          const pattern = choosePattern(this.chapter, this.phase, ++this.attackCount, Math.abs(playerX - x) < T.closeDistance, this.random());
          if (this.chapter < 3 || this.phase === 1) this.vx = 0;
          if (pattern.state === 'dashwindup') {
            this.chargeDir = dir;
            if (this.chapter === 3) { this.flip = dir < 0; this.events.push({ kind: 'dashCue' }); }
          }
          this.transition(pattern.state, pattern.duration);
          if (pattern.chapterCue) this.events.push({ kind: 'cue' });
          if (pattern.roar) this.events.push({ kind: 'roar' });
        }
        break;
      case 'walk':
        this.vx = dir * T.walkSpeed[this.phase - 1];
        if (this.timer <= 0) { this.vx = 0; this.transition('idle', T.idle); }
        break;
      case 'windup':
        if (this.timer <= 0) {
          this.vy = T.slamVelocity; this.transition('slam', T.slam); this.events.push({ kind: 'launch' });
        }
        break;
      case 'slam':
        this.vy += T.slamGravity * dt; this.y += this.vy * dt;
        if (this.y >= this.floorY) {
          this.y = this.floorY; this.vy = 0; this.events.push({ kind: 'impact' });
          this.transition('recover', T.slamRecover + this.random() * T.slamRecoverVariance);
        }
        break;
      case 'recover': if (this.timer <= 0) this.transition('walk', T.walk); break;
      case 'volley':
        if (this.timer <= 0) { this.events.push({ kind: 'volley' }); this.transition('recover', T.volleyRecover); }
        break;
      case 'dashwindup':
        this.vx = 0;
        if (this.timer <= 0) this.transition('charge', T.charge);
        break;
      case 'charge':
        this.vx = this.chargeDir * T.chargeSpeed[this.phase - 1];
        if (this.timer <= 0) { this.vx = 0; this.transition('recover', T.chargeRecover); }
        break;
      case 'summon':
        if (this.timer <= 0) { this.events.push({ kind: 'summon' }); this.transition('recover', T.summonRecover); }
        break;
      case 'hurt':
        this.vx = 0;
        if (this.timer <= 0) this.transition(this.phase >= 2 ? 'walk' : 'recover', T.hurtRecover);
        break;
    }
    const min = this.arenaX1 + T.arenaMargin, max = this.arenaX2 - T.arenaMargin;
    if (this.x < min || this.x > max) {
      this.x = Math.max(min, Math.min(max, this.x)); this.vx = 0;
      if (this.state === 'charge') this.transition('recover', T.edgeRecover);
    }
  }
  shot(amount: number = BOSS_COMBAT.shotDamage): boolean {
    if (this.dead || !this.awake) return false;
    this.damage(amount); return true;
  }
  stomp(playerX: number, bottom: number, vy: number): boolean {
    if (this.dead || !this.awake || this.invuln > 0 || vy <= 0 ||
        bottom > this.y - BOSS_COMBAT.stompTopOffset || Math.abs(playerX - this.x) >= BOSS_COMBAT.stompHalfWidth) return false;
    this.invuln = BOSS_COMBAT.stompIframes;
    this.damage(BOSS_COMBAT.stompDamage); return true;
  }
  private damage(amount: number): void {
    const result = computeDamage({ hp: this.hp, iframes: 0, invulnSource: null },
      { amount, sourceX: 0, sourceY: 0 }, 0);
    this.hp -= result.dealt;
    this.events.push({ kind: 'damage', amount });
    if (!this.hp) { this.transition('dead', 0); this.vx = 0; this.events.push({ kind: 'dead' }); return; }
    const next = bossPhase(this.hp, this.maxHp);
    if (next !== this.phase) { this.phase = next; this.events.push({ kind: 'phase', phase: next }); }
  }
}
