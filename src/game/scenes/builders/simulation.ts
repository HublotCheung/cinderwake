// © 2026 Hublot_Cheung · Non-commercial study and collaborative development only.
import Phaser from 'phaser';
import { runtimePools, releaseSprite } from '../../../entities/RuntimePools';
import { particleCount } from '../../../core/performance';
import { computeDamage, isStomp, type DamageInfo } from '../../../combat/damage';
import { EnemyView as Enemy } from '../../../entities/enemies/EnemyView';
import { ENEMY_MOTION } from '../../../entities/enemies/types';
import { ENCOUNTER } from '../../../combat/enemies';
import { blockedByShield } from '../../../combat/affixes';
import { COMBAT, DEPTH, MOVE, PROJECTILES, WORLD_INTERACTION, TILE } from '../../config';
import { checkAchievements, discover, recordKill, rollDrop } from '../../progression';
import { state } from '../../state';

import type { GameScene } from '../GameScene';
import { parryEnemy } from '../../../entities/player/defense';
import { WEAPONS, equip } from '../../../combat/loadout';
import { dropPool } from '../../../progression/meta';
import { bus } from '../../bus';
import { t } from '../../../i18n/runtime';

/** Explicit live view port; no cached scene snapshots or engine globals. */
export interface SimulationContext {
  runView: GameScene['runView'];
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
  this.enemies = this.enemies.filter(enemy => enemy.alive || !enemy.summoned);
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
      nowMs: this.elapsed * 1000,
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
    if (intent.activate) {
      const cfg=enemy.config;
      if(cfg.attack==='blast') {
        this.ringFx(enemy.sprite.x,enemy.body.center.y,ENCOUNTER.cueTint,ENCOUNTER.blastRadius / TILE);
        if(Math.hypot(this.player.x-enemy.sprite.x,this.player.body.center.y-enemy.body.center.y)<ENCOUNTER.blastRadius && !parryEnemy(this,enemy))
          this.hurt(cfg.contactDamage,enemy.sprite.x);
        enemy.retire();
      } else if(cfg.attack==='summon') {
        const child=enemy.summon(()=>this.rng.next());
        if(child) this.enemies.push(child);
      }
    }
    if(enemy.kind==='spiker' && enemy.brain.fsm.state==='active' &&
      Math.abs(this.player.x-enemy.brain.targetX)<ENCOUNTER.spikeWidth/2 &&
      this.player.body.bottom>enemy.brain.targetY-ENCOUNTER.spikeHeight &&
      this.player.body.top<enemy.brain.targetY && !parryEnemy(this,enemy))
        this.hurt(enemy.config.contactDamage,enemy.brain.targetX);
  }
}

export function spitterShoot(this: SimulationContext, enemy: Enemy): void {
  const cfg = PROJECTILES.spit;
  const sx = enemy.sprite.x + (enemy.sprite.flipX ? -cfg.offsetX : cfg.offsetX);
  const sy = enemy.sprite.y - cfg.offsetY;
  const proj = runtimePools(this.physics.scene).sprite(this.projectileGroup,sx,sy,'spit');
  proj.setData('damage',enemy.config.contactDamage);
  proj.setDepth(DEPTH.projectile);
  const body = proj.body as Phaser.Physics.Arcade.Body;
  body.setSize(cfg.body, cfg.body);
  body.setAllowGravity(true);
  body.setGravityY(cfg.gravity[this.levelIndex]);
  const dx = this.player.x - sx;
  const vx = Phaser.Math.Clamp(dx * cfg.aimScale, -cfg.maxSpeedX, cfg.maxSpeedX);
  body.setVelocity(vx, this.levelIndex === cfg.marshChapter ? cfg.marshSpeedY : cfg.speedY);
  proj.setTint(cfg.tint[this.levelIndex]);
  runtimePools(this.physics.scene).expire(proj,cfg.lifetimeMs);
  this.sparks(sx, sy, 5, 0xffb066);
  this.sfx('bossHit');
}

export function updateProjectiles(this: SimulationContext, _dt: number): void {
  for (const obj of this.projectileGroup.getChildren()) {
    const spr = obj as Phaser.Physics.Arcade.Sprite;
    if (!spr.active) continue;
    if (
      spr.y > this.level.height * TILE + PROJECTILES.cullMargin ||
      spr.x < -PROJECTILES.cullMargin ||
      spr.x > this.level.width * TILE + PROJECTILES.cullMargin
    ) {
      releaseSprite(spr);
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
        y: baseY + WORLD_INTERACTION.crumble.fallY,
        duration: WORLD_INTERACTION.crumble.fadeMs,
        ease: 'Quad.easeIn',
        onComplete: () => {
          c.sprite.setVisible(false);
          c.sprite.setY(baseY);
        },
      });
      this.debrisEmitter.explode(particleCount(8,state.settings), c.sprite.x + 16, c.sprite.y + 4);
      this.dust(c.sprite.x + 16, c.sprite.y + 6, 4, 0.8);
      this.sfx('crate');
      this.time.delayedCall(WORLD_INTERACTION.crumble.respawnMs, () => {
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
  if (Math.abs(this.player.body.bottom - (obj.y + WORLD_INTERACTION.crumble.topOffset)) > WORLD_INTERACTION.crumble.tolerance) return;
  c.state = 'shaking';
  c.timer = WORLD_INTERACTION.crumble.delay;
  c.sprite.setTexture('crumble-1');
  this.tweens.add({ targets: obj, x: obj.x + WORLD_INTERACTION.crumble.shakeX, duration: WORLD_INTERACTION.crumble.shakeMs, yoyo: true, repeat: WORLD_INTERACTION.crumble.shakeRepeats });
}

export function breakCrate(this: SimulationContext, spr: Phaser.Physics.Arcade.Sprite): void {
  if (!spr.getData('alive') || !spr.active) return;
  spr.setData('alive', false);
  this.shards += WORLD_INTERACTION.crateShards;
  if (spr.getData('weaponCache')) {
    const reward = this.rng.pick((this.runView?.active ? dropPool(state.metaProgression) : WEAPONS).filter(w => w.weaponClass !== 'skill'));
    const duplicate = this.runView?.active && state.runState?.inventory.includes(reward.id);
    if (!this.runView?.active) equip(this.player.combat.loadout, reward.slot, reward.id);
    if (this.runView?.active && state.runState && !duplicate) state.runState.inventory.push(reward.id);
    if (duplicate) this.shards += 3;
    bus.emit('toast', { key: duplicate ? 'run.salvaged' : 'run.weapon', vars: { weapon: t(reward.nameKey) }, teal: true });
  }
  this.sfx('crate');
  this.debrisEmitter.explode(particleCount(10,state.settings), spr.x, spr.y - 8);
  this.dust(spr.x, spr.y, 4, 0.8);
  this.shake(0.003, 80);
  this.ringFx(spr.x, spr.y - 8, 0xd9a05e, 0.4);
  if (spr.getData('spawnId')) bus.emit('run:consumed', spr.getData('spawnId'));
  spr.destroy();
  this.emitHud();
}

export function hitCapsule(this: SimulationContext, spr: Phaser.Physics.Arcade.Sprite): void {
  if (!spr.getData('alive') || !spr.active) return;
  spr.setData('alive', false);
  spr.setTexture('capsule-used-0');
  spr.stop();
  this.sfx('shard');
  this.shards += WORLD_INTERACTION.capsuleShards;
  if (spr.getData('spawnId')) bus.emit('run:consumed', spr.getData('spawnId'));
  this.tweens.add({ targets: spr, y: spr.y - 5, duration: 80, yoyo: true });
  this.sparks(spr.x, spr.y - 8, 12, 0xffd9a3);
  this.ringFx(spr.x, spr.y - 8, 0xffc27a, 0.5);
  this.emitHud();
}

export function onEnemyOverlap(this: SimulationContext, spr: Phaser.Physics.Arcade.Sprite): void {
  const enemy = this.enemies.find((e) => e.sprite === spr && e.alive);
  if (!enemy || !enemy.alive) return;
  if (parryEnemy(this, enemy)) return;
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
    if (enemy.brain.fsm.state === 'active') this.hurt(enemy.config.contactDamage, enemy.sprite.x);
  }
}

export function defeatEnemy(this: SimulationContext, enemy: Enemy, stomped: boolean, info?: DamageInfo): void {
  if (!enemy.alive) return;
  if (enemy.shielded) {
    if (blockedByShield(true,enemy.config,info?.amount ?? 1,ENCOUNTER.shieldBreakDamage)) {
      this.ringFx(enemy.sprite.x,enemy.body.center.y,ENCOUNTER.shieldTint,.5);
      return;
    }
    enemy.breakShield();
  }
  const damage = computeDamage(
    {
      hp: enemy.hp,
      x: enemy.sprite.x,
      iframes: stomped ? enemy.hitUntil * 1000 : 0,
      invulnSource: 'hurt',
    },
    info ?? { amount: 1, sourceX: this.player.x, sourceY: this.player.y },
    this.elapsed * 1000,
  );
  if (!damage.dealt) return;
  enemy.hp -= damage.dealt;
  if(enemy.config.thorns && Math.hypot(enemy.sprite.x-this.player.x,enemy.sprite.y-this.player.y)<ENCOUNTER.blastRadius)
    this.hurt(enemy.config.thorns,enemy.sprite.x);
  if (enemy.kind === 'guardian') {
    enemy.hitUntil = this.elapsed + COMBAT.guardianStompIframes;
    this.ringFx(enemy.sprite.x, enemy.sprite.y - 20, 0xc8e9d4, 0.5);
    this.sfx('bossHit');
    if (!damage.died) return;
    if (enemy.echo) {
      if (!state.journal.elites.includes(enemy.echo)) state.journal.elites.push(enemy.echo);
      this.spawnPickup('fragment', (enemy.baseX - 8) / TILE, (enemy.baseY - 16) / TILE, enemy.echo);
    }
  }
  if (!damage.died) return;
  enemy.alive = false;
  enemy.cue.clear();
  if(enemy.summoned) { enemy.retire(); return; }
  if (this.shieldTime > 0) state.journal.shieldKills++;
  if (this.attackAmmo && this.player.crouching) state.journal.crouchKills++;
  recordKill(enemy.kind);
  bus.emit('combat:kill', { kind: enemy.kind });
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
      onComplete: () => enemy.retire(),
    });
    this.debrisEmitter.explode(particleCount(6,state.settings), x, y - 4);
  } else {
    this.sparks(x, y - 8, state.settings.reducedMotion ? 6 : 18, 0xffb066);
    this.ringFx(x, y - 8, 0xffc27a, 0.5);
    this.dust(x, y - 6, 6, 0.8);
    enemy.retire();
  }
  const reward = enemy.kind === 'drone' ? WORLD_INTERACTION.droneShards : WORLD_INTERACTION.enemyShards;
  this.shards += reward * (enemy.config.dropMultiplier ?? 1);
  const drop = rollDrop(() => this.rng.next());
  if (drop) this.spawnPickup(drop, (x - 8) / TILE, (y - 26) / TILE);
  this.emitHud();
  if (stomped) this.sfx('shard');
}

export function updatePowers(this: SimulationContext, dt: number, firing: boolean): void {
  this.shieldTime = Math.max(0, this.shieldTime - dt);
  this.player.combat.syncPowerup(this.elapsed * 1000, this.shieldTime);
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
  if (firing && this.player.combat.rollAction.phase(this.elapsed * 1000) === 'idle' && this.attackAmmo > 0 && this.attackCooldown <= 0) {
    const cfg = PROJECTILES.bolt;
    this.attackCooldown = cfg.cooldown;
    state.journal.shots++;
    if (state.journal.shots === 1) checkAchievements();
    const x = this.player.x + this.player.facing * cfg.offsetX;
    const y = this.player.y - (this.player.crouching ? cfg.crouchY : cfg.standingY);
    const shot = runtimePools(this.physics.scene).sprite(this.playerShots,x,y,'power-bolt').setDepth(DEPTH.projectile);
    shot.setFlipX(this.player.facing < 0);
    const body = shot.body as Phaser.Physics.Arcade.Body;
    body.setAllowGravity(false).setSize(cfg.width, cfg.height).setOffset(cfg.bodyX, cfg.bodyY);
    body.setVelocityX(this.player.facing * cfg.speed);
    this.sparks(x, y, state.settings.reducedMotion ? 2 : 5, 0xffd391);
    this.sfx('shard');
    runtimePools(this.physics.scene).expire(shot,cfg.lifetimeMs);
    this.emitHud();
  }
  for (const enemy of this.enemies) {
    if (
      enemy.alive &&
      Math.abs(enemy.sprite.x - this.player.x) < WORLD_INTERACTION.discoverX &&
      Math.abs(enemy.sprite.y - this.player.y) < WORLD_INTERACTION.discoverY
    )
      discover(enemy.kind);
  }
}
