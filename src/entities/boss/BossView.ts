// © 2026 Hublot_Cheung · Non-commercial study and collaborative development only.
import Phaser from 'phaser';
import type { GameScene } from '../../game/scenes/GameScene';
import { BossFsm } from './bossFsm';
import { bossMood } from './bossPatterns';
import { BOSS_COMBAT, BOSS_VISUAL as FX, DEPTH } from '../../game/config';
import { state } from '../../game/state';

export class BossView {
  sprite: Phaser.Physics.Arcade.Sprite;
  body: Phaser.Physics.Arcade.Body;
  readonly brain: BossFsm;
  constructor(readonly scene: GameScene, x: number, feetY: number, arenaX1: number, arenaX2: number) {
    this.brain = new BossFsm(scene.levelIndex, x, feetY, arenaX1, arenaX2, () => scene.rng.next(), scene.runRequest?.mode === 'seeded' ? scene.runRequest.cell : 0);
    this.sprite = scene.physics.add.sprite(x, feetY, `warden-${scene.levelIndex}-0`);
    this.sprite.setOrigin(.5, 1).setDepth(DEPTH.boss).play(`warden-${scene.levelIndex}-idle`);
    this.body = this.sprite.body as Phaser.Physics.Arcade.Body;
    this.body.setSize(BOSS_COMBAT.bodyWidth, BOSS_COMBAT.bodyHeight).setOffset(BOSS_COMBAT.bodyOffsetX, BOSS_COMBAT.bodyOffsetY).setAllowGravity(false).setImmovable(true).setCollideWorldBounds(true);
    this.sprite.setTint(FX.sleepTint);
    scene.tweens.add({ targets: this.sprite, alpha: { from: FX.sleepAlpha, to: 1 }, duration: FX.sleepPulseMs, yoyo: true, repeat: -1 });
  }
  get hp() { return this.brain.hp; }
  get maxHp() { return this.brain.maxHp; }
  get phase() { return this.brain.phase; }
  get awake() { return this.brain.awake; }
  get dead() { return this.brain.dead; }
  get invuln() { return this.brain.invuln; }
  set invuln(value: number) { this.brain.invuln = value; }
  get state() { return this.brain.state; }
  startFight(): void { this.brain.start(); this.present(); }
  update(dt: number): void {
    if (this.dead || !this.awake) return;
    this.brain.update(dt, this.scene.player.x, this.sprite.x, this.sprite.y);
    this.sprite.setPosition(this.brain.x, this.brain.y).setFlipX(this.brain.flip);
    this.body.setVelocityX(this.brain.vx);
    this.present();
  }
  tryShot(amount: number = BOSS_COMBAT.shotDamage): boolean { const result = this.brain.shot(amount); this.present(); return result; }
  tryStomp(player: Phaser.Physics.Arcade.Sprite, bottom: number, vy: number): boolean {
    this.brain.x = this.sprite.x; this.brain.y = this.sprite.y;
    const result = this.brain.stomp(player.x, bottom, vy); this.present(); return result;
  }
  private present(): void {
    const s = this.scene, p = this.sprite;
    for (const event of this.brain.drain()) {
      switch (event.kind) {
        case 'state':
          if (event.state === 'dead') break;
          p.play(`warden-${s.levelIndex}-${bossMood(event.state)}`, true);
          if (event.releasedVolley) {
            p.play(`warden-${s.levelIndex}-attack`);
            s.time.delayedCall(FX.volleyAnimMs, () => { if (!this.dead && this.state === 'recover') p.play(`warden-${s.levelIndex}-recover`); });
          }
          break;
        case 'intro':
          p.clearTint(); s.sfx('bossRoar'); s.shake(FX.intro.shake, FX.intro.shakeMs);
          if (!state.settings.reducedMotion) s.cameras.main.flash(...FX.intro.flash); s.emitBoss(true);
          s.sparks(p.x, p.y - FX.intro.sparkY, FX.intro.sparks, FX.intro.tint); break;
        case 'launch': s.sfx('pound'); s.dust(p.x, this.brain.floorY, FX.launchDust, 1); break;
        case 'impact':
          s.shake(FX.impact.shake, FX.impact.shakeMs); s.sfx('impact'); s.dust(p.x, this.brain.floorY, FX.impact.dust, FX.impact.scale);
          s.bossShockwave(p.x, this.brain.floorY); break;
        case 'volley': s.bossVolley(p.x, p.y - FX.volley.offsetY, this.phase === FX.volley.phase3 ? FX.volley.phase3Count : FX.volley.count); s.sfx('bossHit'); break;
        case 'summon':
          s.bossSummon(); if (s.levelIndex === FX.summon.marshChapter) s.bossVolley(p.x, p.y - FX.summon.offsetY, FX.summon.count); break;
        case 'cue': s.ringFx(p.x, p.y - FX.cue.offsetY, s.levelIndex === FX.summon.marshChapter ? FX.cue.marshTint : FX.cue.tint, FX.cue.scale); break;
        case 'dashCue': s.sparks(p.x, p.y - FX.dash.offsetY, FX.dash.sparks, FX.dash.tint); break;
        case 'roar': s.sfx('bossRoar'); break;
        case 'damage':
          s.emitBossHp(this.hp, this.maxHp);
          s.shake(event.amount > FX.hit.heavyThreshold ? FX.hit.heavyShake : FX.hit.shake, event.amount > FX.hit.heavyThreshold ? FX.hit.heavyShakeMs : FX.hit.shakeMs);
          s.sfx(event.amount > FX.hit.heavyThreshold ? 'bossHit' : 'boltHit');
          s.sparks(p.x, p.y - FX.hit.sparkY, event.amount > FX.hit.heavyThreshold ? FX.hit.heavySparks : FX.hit.sparks, FX.hit.tint);
          if (!state.settings.reducedMotion) p.setTintFill(FX.hit.flashTint);
          s.time.delayedCall(FX.hit.flashMs, () => { if (!this.dead) p.clearTint(); }); break;
        case 'phase': s.emitBossPhase(event.phase); s.sfx('bossRoar'); s.shake(FX.phase.shake, FX.phase.shakeMs); break;
        case 'dead':
          p.clearTint(); this.body.setVelocity(0, 0); this.body.enable = false;
          p.play(`warden-${s.levelIndex}-dead`).setFlipX(false);
          s.emitBossHp(0, this.maxHp); s.onBossDefeated(p.x, p.y); break;
      }
    }
  }
}
