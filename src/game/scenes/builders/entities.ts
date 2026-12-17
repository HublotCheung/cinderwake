// © 2026 Hublot_Cheung · Non-commercial study and collaborative development only.
import Phaser from 'phaser';
import { releaseSprite } from '../../../entities/RuntimePools';
import { collectibleTexture } from '../../../art/collectibles';
import { EnemyView as Enemy } from '../../../entities/enemies/EnemyView';
import { Boss } from '../../Boss';
import { DEPTH, TILE } from '../../config';
import { EntitySpawn } from '../../levels';
import { state } from '../../state';
import { fragmentId } from '../../submaps';
import { Rng, hashSeed } from '../../../core/rng';
import { applyAffixes, AFFIX_IDS } from '../../../combat/affixes';
import { rulesForCell, scaleEnemy } from '../../../progression/difficulty';

import type { GameScene } from '../GameScene';
import type { Pickup } from '../types';

/** Explicit live view port; no cached scene snapshots or engine globals. */
export interface EntitiesContext {
  runRequest: GameScene['runRequest'];
  engine: Phaser.Scene;
  createBoss: (x: number, y: number, x1: number, x2: number) => Boss;
  add: Phaser.Scene['add'];
  area: GameScene['area'];
  boss: GameScene['boss'];
  bossDefeated: GameScene['bossDefeated'];
  capsuleGroup: GameScene['capsuleGroup'];
  checkpoints: GameScene['checkpoints'];
  crateGroup: GameScene['crateGroup'];
  die: GameScene['die'];
  enemies: GameScene['enemies'];
  enemyGroup: GameScene['enemyGroup'];
  expedition: GameScene['expedition'];
  goalGlow: GameScene['goalGlow'];
  goalSprite: GameScene['goalSprite'];
  hazardZones: GameScene['hazardZones'];
  hitstop: GameScene['hitstop'];
  hurt: GameScene['hurt'];
  level: GameScene['level'];
  levelIndex: GameScene['levelIndex'];
  physics: Phaser.Scene['physics'];
  pickups: GameScene['pickups'];
  player: GameScene['player'];
  playerShots: GameScene['playerShots'];
  powerDrops: GameScene['powerDrops'];
  ringFx: GameScene['ringFx'];
  rng: GameScene['rng'];
  sealRecovered: GameScene['sealRecovered'];
  sparks: GameScene['sparks'];
  spawnBoss: GameScene['spawnBoss'];
  spawnCapsule: GameScene['spawnCapsule'];
  spawnCheckpoint: GameScene['spawnCheckpoint'];
  spawnCrate: GameScene['spawnCrate'];
  spawnCrawler: GameScene['spawnCrawler'];
  spawnDrone: GameScene['spawnDrone'];
  spawnGoal: GameScene['spawnGoal'];
  spawnGuardian: GameScene['spawnGuardian'];
  spawnPickup: GameScene['spawnPickup'];
  spawnSpitter: GameScene['spawnSpitter'];
  spikeZones: GameScene['spikeZones'];
  spikesVisual: GameScene['spikesVisual'];
  squash: GameScene['squash'];
  theme: GameScene['theme'];
  tileAtPixel: (px: number, py: number) => number;
  time: Phaser.Scene['time'];
  tweens: Phaser.Scene['tweens'];
}

export function buildEntities(this: EntitiesContext): void {
  let memoryOrdinal = 0;
  for (const e of this.level.entities) {
    if (e.id && this.expedition?.taken.includes(e.id) && (e.type === 'crate' || e.type === 'capsule')) continue;
    if (e.type !== 'memory' && this.expedition?.defeated.includes(e.id!)) continue;
    const enemyCount = this.enemies.length;
    switch (e.type) {
      case 'guardian':
      case 'bomber':
      case 'shield':
      case 'summoner':
      case 'spiker':
        this.enemies.push(new Enemy(this.engine, this.enemyGroup, e.type,
          this.levelIndex, e.x, e.y, () => this.rng.next()));
        break;
      case 'crawler':
        this.spawnCrawler(e);
        break;
      case 'drone':
        this.spawnDrone(e);
        break;
      case 'spitter':
        this.spawnSpitter(e);
        break;
      case 'crate':
        this.spawnCrate(e);
        break;
      case 'capsule':
        this.spawnCapsule(e);
        break;
      case 'shard':
        this.spawnPickup('shard', e.x, e.y, e.id);
        break;
      case 'scroll':
        this.spawnPickup('scroll', e.x, e.y, e.id);
        break;
      case 'memory':
        this.spawnGuardian(e, memoryOrdinal++);
        break;
      case 'heart':
        this.spawnPickup('heart', e.x, e.y, e.id);
        break;
      case 'relic':
        this.spawnPickup('relic', e.x, e.y, e.id);
        break;
      case 'checkpoint':
        this.spawnCheckpoint(e);
        break;
      case 'goal':
        this.spawnGoal(e);
        break;
      case 'boss':
        if (!this.bossDefeated) this.spawnBoss(e);
        else {
          this.goalSprite?.setTexture('beacon-on');
          if (!this.sealRecovered)
            this.spawnPickup('seal', e.x, e.y - 0.75, `seal:${this.levelIndex}`);
        }
        break;
      default:
        break;
    }
    if (this.enemies.length > enemyCount) {
      const enemy=this.enemies[this.enemies.length-1];
      enemy.spawnId ??= e.id;
      // Stable spawn-local RNG keeps affixes identical after saved-run reload.
      const rng=new Rng(hashSeed(e.id ?? `${this.levelIndex}:${e.type}:${e.x}:${e.y}`));
      const seeded = this.runRequest?.mode === 'seeded', cell = seeded ? this.runRequest?.cell ?? 0 : 0;
      const rules = rulesForCell(cell);
      const affixes = seeded && (enemy.kind==='guardian' || rng.chance(rules.eliteChance))
        ? rng.shuffle([...AFFIX_IDS]).slice(0, rules.affixes) : [];
      enemy.difficultyCell = cell;
      enemy.configure(applyAffixes(seeded ? scaleEnemy(enemy.config, cell) : enemy.config,affixes,rng),affixes);
    }
  }

  // hazard + spike geometry
  for (let y = 0; y < this.level.height; y++) {
    let run = -1;
    for (let x = 0; x <= this.level.width; x++) {
      const kind = x < this.level.width ? this.level.tiles[y * this.level.width + x] : 0;
      if (kind === 3 && run < 0) run = x;
      if ((kind !== 3 || x === this.level.width) && run >= 0) {
        const w = x - run;
        for (let i = 0; i < w; i++) {
          const spr = this.add
            .sprite((run + i) * TILE, y * TILE, `hazard-${this.theme.id}-0`)
            .setOrigin(0, 0)
            .setDepth(DEPTH.hazard)
            .setAlpha(0.92);
          spr.play(`hazard-${this.theme.id}`);
        }
        const zone = this.add.zone(run * TILE + (w * TILE) / 2, y * TILE + 5, w * TILE, 12);
        this.physics.add.existing(zone, true);
        this.hazardZones.push(zone);
        run = -1;
      }
    }
    run = -1;
    for (let x = 0; x <= this.level.width; x++) {
      const kind = x < this.level.width ? this.level.tiles[y * this.level.width + x] : 0;
      if (kind === 4 && run < 0) run = x;
      if ((kind !== 4 || x === this.level.width) && run >= 0) {
        const w = x - run;
        const img = this.add
          .image(run * TILE, y * TILE + TILE, 'spikes')
          .setOrigin(0, 1)
          .setDepth(DEPTH.platform + 1);
        this.spikesVisual.push(img);
        const zone = this.add.zone(run * TILE + (w * TILE) / 2, y * TILE + TILE - 3, w * TILE, 6);
        this.physics.add.existing(zone, true);
        this.spikeZones.push(zone);
        run = -1;
      }
    }
  }

  if (this.hazardZones.length) {
    this.physics.add.overlap(this.player.sprite, this.hazardZones, () => this.die('hazard'));
  }
  if (this.spikeZones.length) {
    this.physics.add.overlap(this.player.sprite, this.spikeZones, (_p, zone) => {
      const z = zone as Phaser.GameObjects.Zone;
      this.hurt(1, z.x);
    });
  }
}

export function spawnGuardian(this: EntitiesContext, e: EntitySpawn, ordinal: number): void {
  const echo = fragmentId(this.levelIndex, ordinal, this.area);
  if (state.journal.fragments.includes(echo)) return;
  if (state.journal.elites.includes(echo)) {
    this.spawnPickup('fragment', e.x, e.y, echo);
    return;
  }
  this.enemies.push(
    new Enemy(
      this.engine,
      this.enemyGroup,
      'guardian',
      this.levelIndex,
      e.x,
      e.y,
      () => this.rng.next(),
      ordinal,
      echo,
    ),
  );
}

export function spawnCrawler(this: EntitiesContext, e: EntitySpawn): void {
  this.enemies.push(
    new Enemy(this.engine, this.enemyGroup, 'crawler', this.levelIndex, e.x, e.y, () =>
      this.rng.next(),
    ),
  );
}

export function spawnDrone(this: EntitiesContext, e: EntitySpawn): void {
  this.enemies.push(
    new Enemy(this.engine, this.enemyGroup, 'drone', this.levelIndex, e.x, e.y, () =>
      this.rng.next(),
    ),
  );
}

export function spawnSpitter(this: EntitiesContext, e: EntitySpawn): void {
  this.enemies.push(
    new Enemy(this.engine, this.enemyGroup, 'spitter', this.levelIndex, e.x, e.y, () =>
      this.rng.next(),
    ),
  );
}

export function spawnCrate(this: EntitiesContext, e: EntitySpawn): void {
  const spr = this.crateGroup.create(
    e.x * TILE + 8,
    (e.y + 1) * TILE,
    'crate-0',
  ) as Phaser.Physics.Arcade.Sprite;
  spr.setOrigin(0.5, 1);
  spr.refreshBody();
  spr.setDepth(DEPTH.pickup);
  spr.play('crate-idle');
  spr.setData('spawnId', e.id);
  spr.setData('alive', true);
  if (e.variant === 1) {
    spr.setData('weaponCache', true);
    spr.stop().setTexture('accord-cache');
  }
}

export function spawnCapsule(this: EntitiesContext, e: EntitySpawn): void {
  const spr = this.capsuleGroup.create(
    e.x * TILE + 8,
    (e.y + 1) * TILE,
    'capsule-0',
  ) as Phaser.Physics.Arcade.Sprite;
  spr.setOrigin(0.5, 1);
  spr.refreshBody();
  spr.setDepth(DEPTH.pickup);
  spr.play('capsule-pulse');
  spr.setData('spawnId', e.id);
  spr.setData('alive', true);
}

/** Nearest standable tile below a coin, including one-way girders and nearby gap edges. */
function surfaceBelow(ctx: EntitiesContext, x: number, y: number): number | null {
  const limit = y + 12 * TILE;
  const probe = (px: number): number | null => {
    for (let sy = Math.max(0, Math.floor(y)); sy < limit; sy += 4) {
      const tile = ctx.tileAtPixel(px, sy);
      if (tile === 1 || tile === 2) return sy;
    }
    return null;
  };
  const direct = probe(x);
  if (direct !== null) return direct;
  for (const dx of [8, -8, 16, -16, 24, -24, 32, -32, 40, -40, 48, -48, 64, -64]) {
    const nearby = probe(x + dx);
    if (nearby !== null) return nearby;
  }
  return null;
}

/** Authored coin arcs can float past jump reach; settle them into a readable hover. */
function coinHeight(ctx: EntitiesContext, x: number, y: number): number {
  const reach = 34;
  const surface = surfaceBelow(ctx, x, y);
  return surface !== null && surface - y > reach ? surface - reach : y;
}

export function spawnPickup(
  this: EntitiesContext,
  kind: Pickup['kind'],
  tx: number,
  ty: number,
  id?: string,
): void {
  const pickupId = id ?? `${kind}:${this.levelIndex}:${this.area}:${tx}:${ty}`;
  if (this.expedition?.taken.includes(pickupId)) return;
  if (kind === 'relic' && state.journal.collected.includes(pickupId)) return;
  if (kind === 'fragment' && state.journal.fragments.includes(pickupId)) return;
  const x = tx * TILE + 8;
  const y = kind === 'shard' ? coinHeight(this, x, ty * TILE + 8) : ty * TILE + 8;
  const glowColor = kind === 'memory' ? 0x82aca2 : 0xf0a75e;
  const glow = this.add
    .image(x, y, kind === 'shard' ? 'fx-glow-sm' : 'fx-glow')
    .setDepth(DEPTH.pickup - 1)
    .setTint(glowColor)
    .setAlpha(kind === 'shard' ? 0.42 : 0.34)
    .setBlendMode(Phaser.BlendModes.ADD)
    .setScale(kind === 'shard' ? 0.75 : 0.6);
  const unique = collectibleTexture(pickupId, true);
  if(kind === 'scroll' && !this.engine.textures.exists('scroll')) {
    const g=this.add.graphics();
    g.fillStyle(0x302336).fillRect(1,1,14,18);
    g.fillStyle(0xf4dc9d).fillRect(3,2,10,15);
    g.fillStyle(0xe68765).fillRect(5,5,6,2);
    g.fillStyle(0xae8ed5).fillRect(5,9,6,2);
    g.fillStyle(0x89bb91).fillRect(5,13,6,2);
    g.generateTexture('scroll',16,20);g.destroy();
  }
  const power =
    !!unique || kind === 'scroll' || kind === 'attack' || kind === 'invincible' || kind === 'relic' || kind === 'seal';
  const tex =
    (kind === 'scroll' ? 'accord-scroll' : unique) ||
    (power
      ? `power-${kind}`
      : kind === 'shard'
        ? 'shard-0'
        : kind === 'memory'
          ? 'memory-0'
          : 'heart-0');
  const anim = kind === 'shard' ? 'shard-spin' : kind === 'memory' ? 'memory-pulse' : 'heart-pulse';
  const spr = this.add.sprite(x, y, tex).setDepth(DEPTH.pickup);
  if (unique) spr.setScale(kind === 'fragment' ? 0.55 : 0.8);
  if (!power) spr.play(anim);
  if (kind === 'memory') spr.setScale(1.1);
  this.tweens.add({
    targets: [spr, glow],
    y: `-=${kind === 'shard' ? 3 : 5}`,
    duration: 1000 + Math.random() * 600,
    yoyo: true,
    repeat: -1,
    ease: 'Sine.easeInOut',
  });
  const pickup: Pickup = {
    kind,
    id: pickupId,
    sprite: spr,
    glow,
    baseY: y,
    collected: false,
    resonance: 0,
  };
  this.pickups.push(pickup);
  if (kind === 'attack' || kind === 'invincible') {
    pickup.id = `${kind}:drop:${this.levelIndex}:${this.powerDrops++}`;
    this.time.delayedCall(18000, () => {
      if (!pickup.collected) {
        pickup.collected = true;
        spr.destroy();
        glow.destroy();
      }
    });
  }
}

export function spawnCheckpoint(this: EntitiesContext, e: EntitySpawn): void {
  const x = e.x * TILE + 8;
  const y = (e.y + 1) * TILE;
  const spr = this.add.image(x, y, 'lantern-off').setOrigin(0.5, 1).setDepth(DEPTH.pickup);
  const glow = this.add
    .image(x, y - 20, 'fx-glow')
    .setDepth(DEPTH.pickup - 1)
    .setTint(0xf0a75e)
    .setBlendMode(Phaser.BlendModes.ADD)
    .setScale(0.9)
    .setAlpha(0)
    .setVisible(false);
  this.checkpoints.push({ sprite: spr, glow, active: false, x, y });
}

export function spawnGoal(this: EntitiesContext, e: EntitySpawn): void {
  const x = e.x * TILE + 8;
  const y = (e.y + 1) * TILE;
  this.goalSprite = this.add.image(x, y, 'beacon-off').setOrigin(0.5, 1).setDepth(DEPTH.pickup);
  this.goalGlow = this.add
    .image(x, y - 76, 'fx-glow')
    .setDepth(DEPTH.pickup - 1)
    .setTint(0xffc27a)
    .setBlendMode(Phaser.BlendModes.ADD)
    .setScale(1.4)
    .setAlpha(0)
    .setVisible(false);
}

export function spawnBoss(this: EntitiesContext, e: EntitySpawn): void {
  const arena = this.level.bossArena;
  const x = e.x * TILE + 8;
  const y = (e.y + 1) * TILE;
  const x1 = arena ? arena.x1 * TILE : 0;
  const x2 = arena ? arena.x2 * TILE : this.level.width * TILE;
  this.boss = this.createBoss(x, y, x1, x2);
  this.physics.add.overlap(this.playerShots, this.boss.sprite, (first, second) => {
    // Arcade normalizes sprite-vs-group callbacks to put the sprite first.
    const shot = (first === this.boss?.sprite ? second : first) as Phaser.Physics.Arcade.Sprite;
    if (!shot.active || !this.boss || this.boss.dead) return;
    if (this.boss.tryShot(shot.getData('damage'))) {
      this.ringFx(shot.x, shot.y, 0xffdda2, 0.45);
      this.hitstop(shot.getData('hitstop') ?? 35);
    }
    else this.sparks(shot.x, shot.y, 3, 0x8bb1b9);
    releaseSprite(shot);
  });
  this.physics.add.overlap(this.player.sprite, this.boss.sprite, () => {
    if (!this.boss || this.boss.dead) return;
    const stomped = this.boss.tryStomp(
      this.player.sprite,
      this.player.body.bottom,
      this.player.body.velocity.y,
    );
    if (stomped) {
      this.player.bounce(345);
      this.squash(this.player.sprite, 1.2, 0.8);
      this.hitstop(55);
      this.ringFx(this.player.x, this.player.y, 0xffd9a3);
    } else if (this.player.invuln <= 0) {
      this.hurt(rulesForCell(this.boss.brain.cell).damage, this.boss.sprite.x);
    }
  });
}
