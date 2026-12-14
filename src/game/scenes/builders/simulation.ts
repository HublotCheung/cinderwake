// © 2026 Hublot_Cheung · Non-commercial study and collaborative development only.
import Phaser from 'phaser';
import { computeDamage, isStomp } from '../../../combat/damage';
import { EnemyView as Enemy } from '../../../entities/enemies/EnemyView';
import { ENEMY_MOTION } from '../../../entities/enemies/types';
import { COMBAT, DEPTH, MOVE, TILE } from '../../config';
import { checkAchievements, discover, recordKill, rollDrop } from '../../progression';
import { state } from '../../state';

import type { GameScene } from '../GameScene';

/** Explicit live view port; no cached scene snapshots or engine globals. */
export interface SimulationContext {
  attackAmmo: GameScene['attackAmmo'];
  attackCooldown: GameScene['attackCooldown'];
  crumbleObjects: GameScene['crumbleObjects'];
  dead: GameScene['dead'];
  debrisEmitter: GameScene['debrisEmitter'];
  defeatEnemy: GameScene['defeatEnemy'];
  dust: GameScene['dust'];
  elapsed: GameScene['elapsed'];
  emitHud: GameScene['emitHud'];
  enemies: GameScene['enemies'];
  hitstop: GameScene['hitstop'];
  hurt: GameScene['hurt'];
  level: GameScene['level'];
  levelIndex: GameScene['levelIndex'];
  movingPlatforms: GameScene['movingPlatforms'];
  movingRanges: GameScene['movingRanges'];
  physics: Phaser.Scene['physics'];
  platformGlows: GameScene['platformGlows'];
  player: GameScene['player'];
  playerShots: GameScene['playerShots'];
  projectileGroup: GameScene['projectileGroup'];
  ringFx: GameScene['ringFx'];
  rng: GameScene['rng'];
  sfx: GameScene['sfx'];
  shake: GameScene['shake'];
  shards: GameScene['shards'];
  shieldTime: GameScene['shieldTime'];
  solidAtPixel: GameScene['solidAtPixel'];
  sparks: GameScene['sparks'];
  spawnPickup: GameScene['spawnPickup'];
  spitterShoot: GameScene['spitterShoot'];
  squash: GameScene['squash'];
  tileAtPixel: GameScene['tileAtPixel'];
  time: Phaser.Scene['time'];
  tweens: Phaser.Scene['tweens'];
}

export function updateMovingPlatforms(this: SimulationContext): void {
  for (let i = 0; i < this.movingPlatforms.length; i++) {
    const p = this.movingPlatforms[i];
    const r = this.movingRanges[i];
    const body = p.body as Phaser.Physics.Arcade.Body;
    this.platformGlows[i]?.setPosition(p.x + 24, p.y + 15);
    if (r.horizontal) {
      if (p.x <= r.minX) body.setVelocityX(Math.abs(body.velocity.x));
      if (p.x >= r.maxX) body.setVelocityX(-Math.abs(body.velocity.x));
    } else {
      if (p.y <= r.minY) body.setVelocityY(Math.abs(body.velocity.y));
      if (p.y >= r.maxY) body.setVelocityY(-Math.abs(body.velocity.y));
    }
    // Arcade separation already transfers an immovable platform's motion.
  }
}

export function updateEnemies(this: SimulationContext, dt: number): void {
  for (const enemy of this.enemies) {
    if (!enemy.alive) continue;
    const b = enemy.body;
    const probeDir = b.blocked.right ? -1 : b.blocked.left ? 1 : enemy.dir;
    const aheadX = b.center.x + probeDir * ENEMY_MOTION.ledgeProbeX;
    const footY = b.bottom + ENEMY_MOTION.ledgeProbeY;
    const intent = enemy.update(dt, {
      x: enemy.sprite.x,
      y: enemy.sprite.y,
      playerX: this.player.x,
      playerY: this.player.y,
      playerDead: this.dead,
      elapsed: this.elapsed,
      nowMs: this.time.now,
      blockedLeft: b.blocked.left,
      blockedRight: b.blocked.right,
      ledge:
        (b.blocked.down || b.touching.down) &&
        !this.solidAtPixel(aheadX, footY) &&
        this.tileAtPixel(aheadX, footY) !== 2,
      hazard:
        b.blocked.down && this.tileAtPixel(b.center.x, b.bottom + ENEMY_MOTION.hazardProbeY) === 3,
    });
    if (
      enemy.kind === 'guardian' &&
      intent.windup &&
      Math.hypot(enemy.sprite.x - this.player.x, enemy.sprite.y - this.player.y) <
        ENEMY_MOTION.guardianRange &&
      Math.floor(this.elapsed * 8) !== Math.floor((this.elapsed - dt) * 8)
    )
      this.sparks(enemy.sprite.x, enemy.sprite.y - 24, 2, 0xcbe9d5);
    if (enemy.kind === 'spitter' && intent.beganAttack) this.sfx('pound');
    if (intent.fire) this.spitterShoot(enemy);
  }
}

export function spitterShoot(this: SimulationContext, enemy: Enemy): void {
  const sx = enemy.sprite.x + (enemy.sprite.flipX ? -10 : 10);
  const sy = enemy.sprite.y - 14;
  const proj = this.physics.add.sprite(sx, sy, 'spit');
  this.projectileGroup.add(proj);
  proj.setDepth(DEPTH.projectile);
  const body = proj.body as Phaser.Physics.Arcade.Body;
  body.setSize(8, 8);
  body.setAllowGravity(true);
  body.setGravityY([460, 280, 190, 520][this.levelIndex]);
  const dx = this.player.x - sx;
  const vx = Phaser.Math.Clamp(dx * 0.75, -160, 160);
  body.setVelocity(vx, this.levelIndex === 2 ? -130 : -190);
  proj.setTint([0xffb066, 0x9bdae9, 0xc1e296, 0xe6b6d0][this.levelIndex]);
  this.time.delayedCall(5000, () => {
    if (proj.active) proj.destroy();
  });
  this.sparks(sx, sy, 5, 0xffb066);
  this.sfx('bossHit');
}

export function updateProjectiles(this: SimulationContext, _dt: number): void {
  for (const obj of this.projectileGroup.getChildren()) {
    const spr = obj as Phaser.Physics.Arcade.Sprite;
    if (!spr.active) continue;
    if (
      spr.y > this.level.height * TILE + 40 ||
      spr.x < -40 ||
      spr.x > this.level.width * TILE + 40
    ) {
      spr.destroy();
    }
  }
}

export function updateCrumble(this: SimulationContext, dt: number): void {
  for (const c of this.crumbleObjects) {
    if (c.state !== 'shaking') continue;
    c.timer -= dt;
    if (c.timer <= 0) {
      c.state = 'gone';
      c.body.enable = false;
      c.sprite.setTexture('crumble-2');
      const baseY = c.sprite.y;
      this.tweens.add({
        targets: c.sprite,
        alpha: 0,
        y: baseY + 30,
        duration: 320,
        ease: 'Quad.easeIn',
        onComplete: () => {
          c.sprite.setVisible(false);
          c.sprite.setY(baseY);
        },
      });
      this.debrisEmitter.explode(8, c.sprite.x + 16, c.sprite.y + 4);
      this.dust(c.sprite.x + 16, c.sprite.y + 6, 4, 0.8);
      this.sfx('crate');
      this.time.delayedCall(3000, () => {
        if (c.state !== 'gone') return;
        c.state = 'idle';
        c.sprite.setAlpha(1);
        c.sprite.setTexture('crumble-0');
        c.sprite.setVisible(true);
        c.body.enable = true;
        c.body.updateFromGameObject();
      });
    }
  }
}

export function touchCrumble(this: SimulationContext, obj: Phaser.GameObjects.Image): void {
  const c = this.crumbleObjects.find((item) => item.sprite === obj);
  if (!c || c.state !== 'idle') return;
  if (Math.abs(this.player.body.bottom - (obj.y + 4)) > 8) return;
  c.state = 'shaking';
  c.timer = 0.55;
  c.sprite.setTexture('crumble-1');
  this.tweens.add({ targets: obj, x: obj.x + 1, duration: 40, yoyo: true, repeat: 5 });
}

export function breakCrate(this: SimulationContext, spr: Phaser.Physics.Arcade.Sprite): void {
  if (!spr.getData('alive') || !spr.active) return;
  spr.setData('alive', false);
  this.shards += 1;
  this.sfx('crate');
  this.debrisEmitter.explode(10, spr.x, spr.y - 8);
  this.dust(spr.x, spr.y, 4, 0.8);
  this.shake(0.003, 80);
  this.ringFx(spr.x, spr.y - 8, 0xd9a05e, 0.4);
  spr.destroy();
  this.emitHud();
}

export function hitCapsule(this: SimulationContext, spr: Phaser.Physics.Arcade.Sprite): void {
  if (!spr.getData('alive') || !spr.active) return;
  spr.setData('alive', false);
  spr.setTexture('capsule-used-0');
  spr.stop();
  this.sfx('shard');
  this.shards += 3;
  this.tweens.add({ targets: spr, y: spr.y - 5, duration: 80, yoyo: true });
  this.sparks(spr.x, spr.y - 8, 12, 0xffd9a3);
  this.ringFx(spr.x, spr.y - 8, 0xffc27a, 0.5);
  this.emitHud();
}

export function onEnemyOverlap(this: SimulationContext, spr: Phaser.Physics.Arcade.Sprite): void {
  const enemy = this.enemies.find((e) => e.sprite === spr);
  if (!enemy || !enemy.alive) return;
  if (this.shieldTime > 0) {
    this.defeatEnemy(enemy, false);
    return;
  }
  const stomp = isStomp(this.player.body.velocity.y, this.player.body.bottom, enemy.body.top);
  if (stomp) {
    this.defeatEnemy(enemy, true);
    this.player.bounce(MOVE.stompBounce);
    this.squash(this.player.sprite, 1.16, 0.86);
    this.hitstop(COMBAT.stompHitstopMs);
  } else {
    this.hurt(1, enemy.sprite.x);
  }
}

export function defeatEnemy(this: SimulationContext, enemy: Enemy, stomped: boolean): void {
  if (!enemy.alive) return;
  const damage = computeDamage(
    {
      hp: enemy.hp,
      x: enemy.sprite.x,
      iframes: stomped ? enemy.hitUntil * 1000 : 0,
      invulnSource: 'hurt',
    },
    { amount: 1, sourceX: this.player.x, sourceY: this.player.y },
    this.elapsed * 1000,
  );
  if (!damage.dealt) return;
  enemy.hp -= damage.dealt;
  if (enemy.kind === 'guardian') {
    enemy.hitUntil = this.elapsed + COMBAT.guardianStompIframes;
    this.ringFx(enemy.sprite.x, enemy.sprite.y - 20, 0xc8e9d4, 0.5);
    this.sfx('bossHit');
    if (!damage.died) return;
    if (!state.journal.elites.includes(enemy.echo!)) state.journal.elites.push(enemy.echo!);
    this.spawnPickup('fragment', (enemy.baseX - 8) / TILE, (enemy.baseY - 16) / TILE, enemy.echo);
  }
  enemy.alive = false;
  if (this.shieldTime > 0) state.journal.shieldKills++;
  if (this.attackAmmo && this.player.crouching) state.journal.crouchKills++;
  recordKill(enemy.kind);
  enemy.body.enable = false;
  this.sfx('stomp');
  this.shake(0.004, 90);
  const x = enemy.sprite.x;
  const y = enemy.sprite.y;
  if (enemy.kind === 'crawler') {
    enemy.sprite.setTexture('crawler-squash');
    enemy.sprite.stop();
    this.tweens.add({
      targets: enemy.sprite,
      alpha: 0,
      delay: 280,
      duration: 220,
      onComplete: () => enemy.sprite.destroy(),
    });
    this.debrisEmitter.explode(6, x, y - 4);
  } else {
    this.sparks(x, y - 8, state.settings.reducedMotion ? 6 : 18, 0xffb066);
    this.ringFx(x, y - 8, 0xffc27a, 0.5);
    this.dust(x, y - 6, 6, 0.8);
    enemy.sprite.destroy();
  }
  const reward = enemy.kind === 'drone' ? 2 : 1;
  this.shards += reward;
  const drop = rollDrop(() => this.rng.next());
  if (drop) this.spawnPickup(drop, (x - 8) / TILE, (y - 26) / TILE);
  this.emitHud();
  if (stomped) this.sfx('shard');
}

export function updatePowers(this: SimulationContext, dt: number, firing: boolean): void {
  this.shieldTime = Math.max(0, this.shieldTime - dt);
  this.attackCooldown = Math.max(0, this.attackCooldown - dt);
  if (this.shieldTime > 0) {
    this.player.sprite.setTint(0xbfffe3);
    if (
      !state.settings.reducedMotion &&
      Math.floor(this.elapsed * 12) !== Math.floor((this.elapsed - dt) * 12)
    ) {
      this.sparks(this.player.x, this.player.y - 12, 1, 0xa1ead3);
    }
  } else this.player.sprite.clearTint();
  if (firing && this.attackAmmo > 0 && this.attackCooldown <= 0) {
    this.attackCooldown = 0.26;
    state.journal.shots++;
    if (state.journal.shots === 1) checkAchievements();
    const x = this.player.x + this.player.facing * 13;
    const y = this.player.y - (this.player.crouching ? 7 : 16);
    const shot = this.physics.add.sprite(x, y, 'power-bolt').setDepth(DEPTH.projectile);
    this.playerShots.add(shot);
    shot.setFlipX(this.player.facing < 0);
    const body = shot.body as Phaser.Physics.Arcade.Body;
    body.setAllowGravity(false).setSize(14, 6).setOffset(3, 7);
    body.setVelocityX(this.player.facing * 380);
    this.sparks(x, y, state.settings.reducedMotion ? 2 : 5, 0xffd391);
    this.sfx('shard');
    this.time.delayedCall(1100, () => shot.active && shot.destroy());
    this.emitHud();
  }
  for (const enemy of this.enemies) {
    if (
      enemy.alive &&
      Math.abs(enemy.sprite.x - this.player.x) < 190 &&
      Math.abs(enemy.sprite.y - this.player.y) < 130
    )
      discover(enemy.kind);
  }
}
