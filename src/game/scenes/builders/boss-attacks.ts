// © 2026 Hublot_Cheung · Non-commercial study and collaborative development only.
import Phaser from 'phaser';
import type { GameScene } from '../GameScene';
import { EnemyView as Enemy } from '../../../entities/enemies/EnemyView';
import { rulesForCell, scaleEnemy } from '../../../progression/difficulty';
import { PROJECTILES, SCENE_VISUAL as FX, DEPTH, WORLD_INTERACTION, TILE } from '../../config';
import { state } from '../../state';

export function shockwave(this: GameScene, group: Phaser.Physics.Arcade.Group, x: number, feetY: number): void {
  const cfg = PROJECTILES.shockwave, fx = FX.shockwaveDust;
  for (const dir of [-1, 1]) {
    const spr = this.physics.add.sprite(x, feetY - cfg.offsetY, 'fx-ember');
    group.add(spr); spr.setData('damage', rulesForCell(this.boss?.brain.cell ?? 0).damage);
    spr.setTint(cfg.tint).setScale(cfg.scale).setDepth(DEPTH.projectile).setBlendMode(Phaser.BlendModes.ADD);
    const body = spr.body as Phaser.Physics.Arcade.Body;
    body.setAllowGravity(false);
    body.setSize(cfg.width, cfg.height);
    body.setVelocityX(dir * cfg.speed);
    this.tweens.add({ targets: spr, scale: cfg.pulseScale, duration: cfg.pulseMs, yoyo: true, repeat: -1 });
    this.time.delayedCall(cfg.lifetimeMs, () => {
      if (spr.active) spr.destroy();
    });
  }
  const burst = this.add.particles(x, feetY - fx.offsetY, 'fx-dust', {
    lifespan: fx.lifespan, speed: { ...fx.speed }, angle: { ...fx.angle },
    scale: { ...fx.scale }, alpha: { ...fx.alpha }, tint: fx.tint, quantity: fx.quantity,
    emitting: false,
  });
  burst.explode(state.settings.reducedMotion ? fx.reducedCount : fx.quantity);
  this.time.delayedCall(fx.cleanupMs, () => burst.destroy());
}

export function volley(this: GameScene, group: Phaser.Physics.Arcade.Group, x: number, y: number, count: number): void {
  const cfg = PROJECTILES.volley;
  count += rulesForCell(this.boss?.brain.cell ?? 0).extraVolley;
  const px = this.player.sprite.x;
  const py = this.player.sprite.y - cfg.targetY;
  for (let i = 0; i < count; i++) {
    const spread = (i - (count - 1) / 2) * cfg.spacing;
    const proj = this.physics.add.sprite(x, y - cfg.offsetY, 'spit');
    group.add(proj); proj.setData('damage', rulesForCell(this.boss?.brain.cell ?? 0).damage);
    proj.setScale(cfg.scale).setDepth(DEPTH.projectile);
    proj.setTint(cfg.tint);
    const body = proj.body as Phaser.Physics.Arcade.Body;
    body.setSize(cfg.body, cfg.body);
    body.setAllowGravity(true);
    body.setGravityY(cfg.gravity);
    const angle = Phaser.Math.Angle.Between(x, y, px + spread * cfg.spread, py);
    body.setVelocity(Math.cos(angle) * cfg.speed, Math.sin(angle) * cfg.speed - cfg.lift);
    this.time.delayedCall(cfg.lifetimeMs, () => {
      if (proj.active) proj.destroy();
    });
  }
  this.shake(FX.volley.shake, FX.volley.shakeMs);
}

export function summon(this: GameScene, group: Phaser.Physics.Arcade.Group, enemies: Enemy[]): void {
  const arena = this.level.bossArena;
  if (!arena) return;
  const cfg = WORLD_INTERACTION.summon;
  if (enemies.filter(e => e.alive && e.sprite.x > arena.x1 * TILE).length >= cfg.maxAlive) return;
  const spawnX = this.player.sprite.x < (arena.x1 + arena.x2) / 2 * TILE ? arena.x1 + cfg.edgeTiles : arena.x2 - cfg.edgeTiles;
  const enemy = new Enemy(this, group, 'crawler', this.levelIndex, spawnX - cfg.tileOffset, arena.floor - cfg.floorTiles, () => 0);
  enemy.body.setCollideWorldBounds(false); enemy.summoned = true; enemy.configure(scaleEnemy(enemy.config, this.boss?.brain.cell ?? 0));
  enemies.push(enemy);
  const spr = enemy.sprite;
  this.sparks(spr.x, spr.y - FX.summon.sparkY, FX.summon.sparks, FX.emberTint);
}
