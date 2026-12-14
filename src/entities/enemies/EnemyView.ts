// © 2026 Hublot_Cheung · Non-commercial study and collaborative development only.
import Phaser from 'phaser';
import { DEPTH, TILE } from '../../game/config';
import { EnemyBrain, type EnemySense } from './enemyBrain';
import { ENEMY_CONFIG, ENEMY_MOTION as M, type EnemyKind } from './types';

export class EnemyView {
  sprite: Phaser.Physics.Arcade.Sprite;
  body: Phaser.Physics.Arcade.Body;
  brain: EnemyBrain;
  alive = true;
  hp: number;
  hitUntil = 0;
  spawnId?: string;
  echo?: string;
  private knockbackUntil = 0;
  private knockbackX = 0;
  knockback(vx: number, vy: number, until: number): void {
    this.knockbackX = vx; this.knockbackUntil = until; this.body.setVelocity(vx, vy);
  }
  constructor(scene: Phaser.Scene, group: Phaser.Physics.Arcade.Group,
    readonly kind: EnemyKind, readonly chapter: number, x: number, y: number,
    random: () => number, ordinal = 0, echo?: string) {
    const cfg = ENEMY_CONFIG[kind];
    this.sprite = scene.physics.add.sprite(x * TILE + TILE / 2,
      (y + 1) * TILE - (kind === 'drone' ? M.droneSpawnOffset : 0), `${kind}-${chapter}-0`);
    group.add(this.sprite);
    this.sprite.setOrigin(.5, 1).setDepth(DEPTH.enemy);
    this.sprite.play(kind === 'guardian' ? `guardian-${chapter}` : `${kind}-${chapter}-${kind === 'crawler' ? 'walk' : kind === 'drone' ? 'hover' : 'idle'}`);
    this.body = this.sprite.body as Phaser.Physics.Arcade.Body;
    this.body.setSize(cfg.body[0], cfg.body[1]).setOffset(cfg.body[2], cfg.body[3]);
    if (kind === 'guardian' || kind === 'drone') this.body.setAllowGravity(false);
    else this.body.setGravityY(M.gravity);
    if (kind === 'crawler') this.body.setCollideWorldBounds(true);
    this.hp = cfg.hp;
    this.echo = echo;
    this.spawnId = echo;
    this.brain = new EnemyBrain(kind, chapter, this.sprite.x, this.sprite.y,
      kind === 'guardian' ? ordinal : random() * Math.PI * 2, random);
  }
  get dir() { return this.brain.dir; }
  get baseX() { return this.brain.baseX; }
  get baseY() { return this.brain.baseY; }
  get phase() { return this.brain.phase; }
  get shootTimer() { return this.brain.shootTimer; }
  get charging() { return this.brain.charging; }
  update(dt: number, sense: EnemySense) {
    const intent = this.brain.update(dt, sense);
    if (intent.vx !== undefined) this.body.setVelocityX(intent.vx);
    if (intent.vy !== undefined) this.body.setVelocityY(intent.vy);
    if (sense.nowMs < this.knockbackUntil && !this.brain.stunned(sense.nowMs))
      this.body.setVelocityX(this.knockbackX);
    this.sprite.setFlipX(intent.flip);
    if (this.kind === 'guardian') this.sprite.setTint(intent.windup ? 0xffd987 : 0xffffff);
    if (this.kind === 'spitter') {
      if (intent.beganAttack) this.sprite.setTexture(`spitter-${this.chapter}-2`);
      if (intent.fire) this.sprite.play(`spitter-${this.chapter}-idle`);
    }
    return intent;
  }
  drawHealth(art: Phaser.GameObjects.Graphics): void {
    for (let i = 0; i < ENEMY_CONFIG[this.kind].hp; i++)
      art.fillStyle(i < this.hp ? 0xd4dfb6 : 0x3e555d, .9).fillRect(this.sprite.x - 7 + i * 6, this.sprite.y - 48, 4, 2);
  }
}
