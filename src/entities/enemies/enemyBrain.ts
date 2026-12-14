// © 2026 Hublot_Cheung · Non-commercial study and collaborative development only.
import { Fsm } from '../../core/fsm';
import { accumulateStun } from '../../combat/parry';
import { COMBAT } from '../../game/config';
import { ENEMY_CONFIG, ENEMY_MOTION as M, type EnemyKind, type EnemyConfig } from './types';
type Phase = 'idle' | 'windup' | 'active' | 'recover' | 'stun';
export interface EnemySense {
  x: number; y: number; playerX: number; playerY: number; playerDead: boolean;
  elapsed: number; nowMs: number; blockedLeft: boolean; blockedRight: boolean;
  ledge: boolean; hazard: boolean;
}
export interface EnemyIntent {
  vx?: number; vy?: number; flip: boolean; windup: boolean;
  beganAttack: boolean; fire: boolean; activate?: boolean;
}
/** Pure movement and attack decisions; engine contacts arrive as observations. */
export class EnemyBrain {
  readonly fsm = new Fsm<Phase, Phase>({
    initial: 'idle',
    transitions: {
      idle: { windup: 'windup', stun: 'stun' }, windup: { active: 'active', stun: 'stun' },
      active: { recover: 'recover', stun: 'stun' }, recover: { idle: 'idle', stun: 'stun' },
      stun: { idle: 'idle', stun: 'stun' },
    },
  });
  dir: number;
  shootTimer: number;
  charging = 0;
  private attackTime = 0;
  private stunUntil = 0;
  private stunValue = 0;
  targetX = 0;
  targetY = 0;
  stunned(now: number): boolean { return now < this.stunUntil; }
  addStun(amount: number, now: number): void {
    const result = accumulateStun(this.stunValue, amount, COMBAT.parry.stunThreshold);
    this.stunValue = result.value;
    if (result.stunned) {
      this.stunUntil = now + COMBAT.parry.stunMs;
      this.fsm.send('stun');
      this.charging = 0;
      this.shootTimer = COMBAT.parry.stunMs / 1000;
    }
  }
  constructor(
    readonly kind: EnemyKind, readonly chapter: number,
    readonly baseX: number, readonly baseY: number,
    readonly phase: number, private readonly random: () => number,
    public config: EnemyConfig = ENEMY_CONFIG[kind],
  ) {
    this.dir = kind === 'drone' ? 1 : -1;
    this.shootTimer = kind === 'guardian' ? M.guardianInitial + phase * M.guardianOrdinalDelay
      : kind === 'spitter' ? M.spitterInitial + random() : 0;
  }
  update(dt: number, s: EnemySense): EnemyIntent {
    const out: EnemyIntent = { flip: s.playerX < s.x, windup: false, beganAttack: false, fire: false };
    if (this.stunned(s.nowMs)) return { ...out, vx: 0, vy: 0 };
    if (this.fsm.state === 'stun') this.fsm.send('idle');
    if (this.kind === 'crawler') {
      const pulse = this.chapter === 3 && Math.sin(s.elapsed * 2 + this.phase) > M.pulseThreshold ? M.pulseMultiplier : 1;
      out.vx = this.dir * M.crawlerSpeed[this.chapter] * pulse;
      out.flip = this.dir < 0;
      if (s.blockedLeft) this.dir = 1;
      if (s.blockedRight) this.dir = -1;
      if (s.ledge) this.dir *= -1;
      if (s.hazard) this.dir *= -1;
    } else if (this.kind === 'drone') {
      const t = s.nowMs * M.droneTimeScale + this.phase;
      out.vx = (this.baseX + Math.sin(t) * M.droneX[this.chapter] - s.x) * M.followGain;
      out.vy = (this.baseY + Math.sin(t * M.droneYFrequency[this.chapter]) * M.droneY[this.chapter] - s.y) * M.followGain;
    }
    {
      const cfg = this.config;
      this.shootTimer -= dt;
      const distance = Math.hypot(s.x - s.playerX, s.y - s.playerY);
      const inRange = distance < cfg.range;
      if (this.fsm.state === 'recover' && this.shootTimer <= 0) this.fsm.send('idle');
      if (this.shootTimer <= 0 && this.fsm.state === 'idle') {
        if (inRange && !s.playerDead) {
          this.fsm.send('windup');
          this.attackTime = 0;
          this.shootTimer = this.kind === 'spitter'
            ? M.spitterCooldown[this.chapter] + this.random() * M.spitterVariance +
              (cfg.recoverMs - ENEMY_CONFIG.spitter.recoverMs + cfg.windupMs - ENEMY_CONFIG.spitter.windupMs) / 1000
            : (cfg.windupMs + cfg.activeMs + cfg.recoverMs) / 1000;
          this.dir = s.playerX < s.x ? -1 : 1;
          this.targetX = s.playerX;
          this.targetY = s.playerY;
          out.beganAttack = true;
        } else if (this.kind === 'spitter') this.shootTimer = M.spitterRetry;
      }
      // Guardian's original timer decrements on the trigger step; spitter starts
      // its delayed windup on the following step.
      if (!out.beganAttack || this.kind === 'guardian') this.attackTime += dt;
      if (this.fsm.state === 'windup' && this.attackTime >= cfg.windupMs / 1000) {
        this.fsm.send('active');
        out.activate = true;
        out.fire = cfg.attack === 'projectile';
      }
      if (this.fsm.state === 'active' && this.attackTime >= (cfg.windupMs + cfg.activeMs) / 1000) this.fsm.send('recover');
      this.charging = this.fsm.state === 'windup' || this.fsm.state === 'active'
        ? Math.max(0, (cfg.windupMs + cfg.activeMs) / 1000 - this.attackTime) : 0;
      out.windup = this.fsm.state === 'windup';
      if (this.kind === 'guardian') {
        out.vx = this.fsm.state === 'active' ? this.dir * cfg.speed : (this.baseX - s.x) * M.guardianReturnGain;
        out.vy = (this.baseY + Math.sin(s.elapsed * 2 + this.phase) * M.guardianBobHeight - s.y) * M.followGain;
        out.flip = this.dir < 0;
      } else if (this.fsm.state === 'windup' || this.fsm.state === 'recover') {
        out.vx = 0;
        if (cfg.flying) out.vy = 0;
      } else if (this.fsm.state === 'active' && cfg.attack === 'charge') {
        out.vx = this.dir * cfg.speed;
        out.flip = this.dir < 0;
        if (cfg.flying) out.vy = (this.targetY - s.y) * M.followGain;
      } else if (this.kind === 'bomber') {
        out.vx = inRange ? 0 : this.dir * cfg.speed;
        if (s.blockedLeft || s.blockedRight || s.ledge || s.hazard) this.dir *= -1;
      }
    }
    return out;
  }
}
