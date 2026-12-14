// © 2026 Hublot_Cheung · Non-commercial study and collaborative development only.
import Phaser from 'phaser';
import { runtimePools } from '../../../entities/RuntimePools';
import type { GameScene } from '../GameScene';
import { EnemyView as Enemy } from '../../../entities/enemies/EnemyView';
import { rulesForCell, scaleEnemy } from '../../../progression/difficulty';
import { PROJECTILES, SCENE_VISUAL as FX, DEPTH, WORLD_INTERACTION, TILE } from '../../config';

export function shockwave(this: GameScene, group: Phaser.Physics.Arcade.Group, x: number, feetY: number): void {
  const cfg = PROJECTILES.shockwave, fx = FX.shockwaveDust;
  for (const dir of [-1, 1]) {
    const spr = runtimePools(this).sprite(group,x,feetY-cfg.offsetY,'fx-ember');
    spr.setData('damage', rulesForCell(this.boss?.brain.cell ?? 0).damage);
    spr.setTint(cfg.tint).setScale(cfg.scale).setDepth(DEPTH.projectile).setBlendMode(Phaser.BlendModes.ADD);
    const body = spr.body as Phaser.Physics.Arcade.Body;
    body.setAllowGravity(false);
    body.setSize(cfg.width, cfg.height);
    body.setVelocityX(dir * cfg.speed);
    this.tweens.add({ targets: spr, scale: cfg.pulseScale, duration: cfg.pulseMs, yoyo: true, repeat: -1 });
    runtimePools(this).expire(spr,cfg.lifetimeMs);
  }
  this.dust(x,feetY-fx.offsetY,fx.quantity);
}

export function volley(this: GameScene, group: Phaser.Physics.Arcade.Group, x: number, y: number, count: number): void {
  const cfg = PROJECTILES.volley;
  count += rulesForCell(this.boss?.brain.cell ?? 0).extraVolley;
  const px = this.player.sprite.x;
  const py = this.player.sprite.y - cfg.targetY;
  for (let i = 0; i < count; i++) {
    const spread = (i - (count - 1) / 2) * cfg.spacing;
    const proj = runtimePools(this).sprite(group,x,y-cfg.offsetY,'spit');
    proj.setData('damage', rulesForCell(this.boss?.brain.cell ?? 0).damage);
    proj.setScale(cfg.scale).setDepth(DEPTH.projectile);
    proj.setTint(cfg.tint);
    const body = proj.body as Phaser.Physics.Arcade.Body;
    body.setSize(cfg.body, cfg.body);
    body.setAllowGravity(true);
    body.setGravityY(cfg.gravity);
    const angle = Phaser.Math.Angle.Between(x, y, px + spread * cfg.spread, py);
    body.setVelocity(Math.cos(angle) * cfg.speed, Math.sin(angle) * cfg.speed - cfg.lift);
    runtimePools(this).expire(proj,cfg.lifetimeMs);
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
