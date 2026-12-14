// © 2026 Hublot_Cheung · Non-commercial study and collaborative development only.
import Phaser from 'phaser';
import type { GameScene } from '../../game/scenes/GameScene';
import { BossFsm } from './bossFsm';
import { bossMood } from './bossPatterns';

export class BossView {
  sprite: Phaser.Physics.Arcade.Sprite;
  body: Phaser.Physics.Arcade.Body;
  readonly brain: BossFsm;
  constructor(readonly scene: GameScene, x: number, feetY: number, arenaX1: number, arenaX2: number) {
    this.brain = new BossFsm(scene.levelIndex, x, feetY, arenaX1, arenaX2, () => scene.rng.next());
    this.sprite = scene.physics.add.sprite(x, feetY, `warden-${scene.levelIndex}-0`);
    this.sprite.setOrigin(.5, 1).setDepth(9).play(`warden-${scene.levelIndex}-idle`);
    this.body = this.sprite.body as Phaser.Physics.Arcade.Body;
    this.body.setSize(62, 66).setOffset(25, 30).setAllowGravity(false).setImmovable(true).setCollideWorldBounds(true);
    this.sprite.setTint(0x8a7f74);
    scene.tweens.add({ targets: this.sprite, alpha: { from: .9, to: 1 }, duration: 1200, yoyo: true, repeat: -1 });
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
  tryShot(): boolean { const result = this.brain.shot(); this.present(); return result; }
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
            s.time.delayedCall(220, () => { if (!this.dead && this.state === 'recover') p.play(`warden-${s.levelIndex}-recover`); });
          }
          break;
        case 'intro':
          p.clearTint(); s.sfx('bossRoar'); s.shake(.012, 900);
          s.cameras.main.flash(220, 120, 40, 25); s.emitBoss(true);
          s.sparks(p.x, p.y - 50, 22, 0xff9a5e); break;
        case 'launch': s.sfx('pound'); s.dust(p.x, this.brain.floorY, 8, 1); break;
        case 'impact':
          s.shake(.015, 320); s.sfx('impact'); s.dust(p.x, this.brain.floorY, 18, 1.4);
          s.bossShockwave(p.x, this.brain.floorY); break;
        case 'volley': s.bossVolley(p.x, p.y - 42, this.phase === 3 ? 5 : 3); s.sfx('bossHit'); break;
        case 'summon':
          s.bossSummon(); if (s.levelIndex === 2) s.bossVolley(p.x, p.y - 32, 3); break;
        case 'cue': s.ringFx(p.x, p.y - 34, s.levelIndex === 2 ? 0xa1d9ac : 0xffb775, .55); break;
        case 'dashCue': s.sparks(p.x, p.y - 40, 6, 0xffb066); break;
        case 'roar': s.sfx('bossRoar'); break;
        case 'damage':
          s.emitBossHp(this.hp, this.maxHp);
          s.shake(event.amount > 1 ? .01 : .0035, event.amount > 1 ? 160 : 65);
          s.sfx(event.amount > 1 ? 'bossHit' : 'boltHit');
          s.sparks(p.x, p.y - 44, event.amount > 1 ? 18 : 8, 0xffd9a3);
          p.setTintFill(0xffe1b0);
          s.time.delayedCall(90, () => { if (!this.dead) p.clearTint(); }); break;
        case 'phase': s.emitBossPhase(event.phase); s.sfx('bossRoar'); s.shake(.01, 600); break;
        case 'dead':
          p.clearTint(); this.body.setVelocity(0, 0); this.body.enable = false;
          p.play(`warden-${s.levelIndex}-dead`).setFlipX(false);
          s.emitBossHp(0, this.maxHp); s.onBossDefeated(p.x, p.y); break;
      }
    }
  }
}
