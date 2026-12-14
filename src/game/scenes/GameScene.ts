// © 2026 Hublot_Cheung · Non-commercial study and collaborative development only.
import Phaser from 'phaser';
import { Rng } from '../../core/rng';
import {
  DEPTH,
  TILE,
  VIEW_H,
  VIEW_W,
} from '../config';
import { LEVELS, LevelData, EntitySpawn } from '../levels';
import { LevelThemeId, THEMES, Theme } from '../../art/palette';
import { Player, InputState } from '../Player';
import { Boss } from '../Boss';
import { bus } from '../bus';
import { markCleared, state, saveState } from '../state';
import { audio } from '../audio';
import { padState } from '../controller';
import { touchState, resetTouch } from '../touch';
import { CHAPTER_MAPS, type Area, type Room, type Passage, fragmentId } from '../submaps';
import { collectibleTexture } from '../../art/collectibles';
import { explore } from '../exploration';
import { t } from '../../i18n/runtime';
import { ATTACK_AMMO, INVINCIBLE_SECONDS, collect, discover, recordKill, recordBoss, rollDrop, checkAchievements } from '../progression';

type EnemyKind = 'crawler' | 'drone' | 'spitter' | 'guardian';

const PLATFORM_TINT: Record<LevelThemeId, number> = {
  rust: 0xf3cfae,
  rail: 0xd8ebe8,
  marsh: 0xeadfb6,
  spire: 0xf0c0ac,
};

interface Enemy {
  spawnId?: string;
  echo?: string;
  hp?: number;
  hitUntil?: number;
  kind: EnemyKind;
  sprite: Phaser.Physics.Arcade.Sprite;
  body: Phaser.Physics.Arcade.Body;
  dir: number;
  baseX: number;
  baseY: number;
  phase: number;
  alive: boolean;
  shootTimer: number;
  charging: number;
}

interface Pickup {
  kind: 'shard' | 'memory' | 'fragment' | 'heart' | 'relic' | 'seal' | 'attack' | 'invincible';
  id: string;
  sprite: Phaser.GameObjects.Sprite;
  glow: Phaser.GameObjects.Image;
  baseY: number;
  collected: boolean;
  resonance: number;
}
interface Expedition {
  taken: string[];
  defeated: string[];
  vaults: [string, number][];
  bossDefeated: boolean;
  sealRecovered: boolean;
  hp: number; maxHp: number; hearts: number; shards: number; fragments: number;
  deaths: number; elapsed: number; attackAmmo: number; shieldTime: number; damage: number;
}

interface Checkpoint {
  sprite: Phaser.GameObjects.Image;
  glow: Phaser.GameObjects.Image;
  active: boolean;
  x: number;
  y: number;
}

interface Crumble {
  sprite: Phaser.GameObjects.Image;
  body: Phaser.Physics.Arcade.StaticBody;
  state: 'idle' | 'shaking' | 'gone';
  timer: number;
}

export class GameScene extends Phaser.Scene {
  rng = new Rng(Date.now());
  levelIndex = 0;
  level!: Room;
  area: Area = 'main';
  private expedition: Expedition | null = null;
  private arrival = '';
  private travelling = false;
  private damageTaken = 0;
  private bossDamage = 0;
  private passageArt!: Phaser.GameObjects.Graphics;
  private clueArt!: Phaser.GameObjects.Graphics;
  theme!: Theme;

  player!: Player;
  boss: Boss | null = null;
  bossStarted = false;
  bossDefeated = false;

  hp = 3;
  maxHp = 3;
  hearts = 0;
  shards = 0;
  fragments = 0;
  deaths = 0;
  elapsed = 0;
  levelComplete = false;
  frozen = false;
  dead = false;
  attackAmmo = 0;
  shieldTime = 0;
  private attackCooldown = 0;
  sealRecovered = false;
  private vaultProgress = new Map<string, number>();
  private switchSprites: { id: string; ordinal: number; sprite: Phaser.GameObjects.Image }[] = [];
  private interactionHint!: Phaser.GameObjects.Text;
  private interactWas = false;
  private interactQueued = false;
  private reactiveDecor: Phaser.GameObjects.Image[] = [];
  private powerDrops = 0;
  private playerShots!: Phaser.Physics.Arcade.Group;

  private keys!: Record<string, Phaser.Input.Keyboard.Key>;
  private jumpWasDown = false;
  private padJumpWasDown = false;
  private padDownWas = false;
  private accumulator = 0;
  private pendingInput: InputState = { left: false, right: false, down: false, jumpDown: false, jumpPressed: false, jumpReleased: false, run: false };
  private hudTimer = 0;
  private sealedToastTimer = 0;
  private checkpointPos = { x: 0, y: 0 };
  private respawnPos = { x: 0, y: 0 };

  private tileLayer!: Phaser.Tilemaps.TilemapLayer;
  private oneWayObjects: Phaser.GameObjects.TileSprite[] = [];
  private crumbleObjects: Crumble[] = [];
  private crateGroup!: Phaser.Physics.Arcade.StaticGroup;
  private capsuleGroup!: Phaser.Physics.Arcade.StaticGroup;
  private enemyGroup!: Phaser.Physics.Arcade.Group;
  private projectileGroup!: Phaser.Physics.Arcade.Group;
  private movingPlatforms: Phaser.GameObjects.TileSprite[] = [];
  private droppedPlatforms = new Set<Phaser.Physics.Arcade.Body | Phaser.Physics.Arcade.StaticBody>();
  private platformGlows: Phaser.GameObjects.Image[] = [];
  private movingRanges: { minX: number; maxX: number; minY: number; maxY: number; horizontal: boolean }[] = [];
  private hazardZones: Phaser.GameObjects.Zone[] = [];
  private spikeZones: Phaser.GameObjects.Zone[] = [];
  private spikesVisual: Phaser.GameObjects.Image[] = [];

  private enemies: Enemy[] = [];
  private pickups: Pickup[] = [];
  private checkpoints: Checkpoint[] = [];
  private goalSprite: Phaser.GameObjects.Image | null = null;
  private goalGlow: Phaser.GameObjects.Image | null = null;
  private playerGlow!: Phaser.GameObjects.Image;
  private shieldRing!: Phaser.GameObjects.Image;

  private bgFar!: Phaser.GameObjects.TileSprite;
  private bgMid!: Phaser.GameObjects.TileSprite;
  private bgNear!: Phaser.GameObjects.TileSprite;
  private bgFog!: Phaser.GameObjects.TileSprite;
  private bgFore!: Phaser.GameObjects.TileSprite;

  private dustEmitter!: Phaser.GameObjects.Particles.ParticleEmitter;
  private sparkEmitter!: Phaser.GameObjects.Particles.ParticleEmitter;
  private debrisEmitter!: Phaser.GameObjects.Particles.ParticleEmitter;
  private poundEmitter!: Phaser.GameObjects.Particles.ParticleEmitter;
  private portalEmitter?: Phaser.GameObjects.Particles.ParticleEmitter;

  constructor() {
    super('Game');
  }

  init(data: { levelIndex?: number; area?: Area; entry?: string; expedition?: Expedition }): void {
    this.levelIndex = Phaser.Math.Clamp(data?.levelIndex ?? 0, 0, LEVELS.length - 1);
    this.area = data.area ?? 'main';
    this.level = CHAPTER_MAPS[this.levelIndex][this.area];
    this.expedition = data.expedition ?? null;
    this.arrival = data.entry ?? '';
    this.travelling = false;
    this.damageTaken = data.expedition?.damage ?? 0;
    this.bossDamage = 0;
    this.theme = THEMES[this.level.theme];
    this.hp = 3;
    this.maxHp = 3;
    this.hearts = 0;
    this.shards = 0;
    this.fragments = 0;
    this.deaths = 0;
    this.elapsed = 0;
    this.levelComplete = false;
    this.frozen = false;
    this.dead = false;
    this.attackAmmo = 0;
    this.shieldTime = 0;
    this.attackCooldown = 0;
    this.powerDrops = 0;
    this.boss = null;
    this.bossStarted = false;
    this.bossDefeated = false;
    this.enemies = [];
    this.pickups = [];
    this.checkpoints = [];
    this.oneWayObjects = [];
    this.crumbleObjects = [];
    this.movingPlatforms = [];
    this.droppedPlatforms.clear();
    this.platformGlows = [];
    this.movingRanges = [];
    this.hazardZones = [];
    this.spikeZones = [];
    this.spikesVisual = [];
    this.goalSprite = null;
    this.goalGlow = null;
    this.sealedToastTimer = 0;
    this.accumulator = 0;
    this.jumpWasDown = false;
    this.padJumpWasDown = false;
    this.padDownWas = false;
    this.pendingInput = { left: false, right: false, down: false, jumpDown: false, jumpPressed: false, jumpReleased: false, run: false };
    if (this.expedition) {
      const s = this.expedition;
      this.hp=s.hp; this.maxHp=s.maxHp; this.hearts=s.hearts; this.shards=s.shards;
      this.fragments=s.fragments; this.deaths=s.deaths; this.elapsed=s.elapsed; this.attackAmmo=s.attackAmmo; this.shieldTime=s.shieldTime;
      this.bossDefeated=s.bossDefeated;
    }
    this.fragments = LEVELS[this.levelIndex].entities.filter(e => e.type === 'memory' && state.journal.collected.includes(e.id!)).length;
  }

  create(): void {
    this.sealRecovered = this.expedition?.sealRecovered ?? false;
    this.vaultProgress.clear();
    for (const [id, n] of this.expedition?.vaults ?? []) this.vaultProgress.set(id, n);
    this.switchSprites = [];
    this.interactWas = false;
    this.interactQueued = false;
    this.reactiveDecor = [];
    // Sample input before a bounded fixed simulation step, then sync sprites once.
    this.physics.disableUpdate();
    this.physics.world.fixedStep = false;
    this.physics.world.setBounds(0, 0, this.level.width * TILE, this.level.height * TILE);
    this.physics.world.setBoundsCollision(true, true, true, false);
    this.cameras.main.setBounds(0, 0, this.level.width * TILE, this.level.height * TILE);
    this.cameras.main.setBackgroundColor('#07080a');

    this.buildBackground();
    this.buildTerrain();
    this.buildDecor();
    this.buildOneWayAndMoving();
    this.buildPlayer();
    this.buildEntities();
    this.buildFx();
    this.passageArt = this.add.graphics().setDepth(7);
    this.clueArt = this.add.graphics().setDepth(7);
    this.interactionHint = this.add.text(VIEW_W / 2, VIEW_H - 37, '', { fontFamily: 'sans-serif', fontSize: '9px', align: 'center', wordWrap: { width: VIEW_W - 40 }, color: '#f3dfb9', backgroundColor: '#101b24e8', padding: { x: 6, y: 4 } }).setOrigin(0.5, 1).setScrollFactor(0).setDepth(60);
    for (const vault of this.level.vaults) vault.switches.forEach((s, ordinal) => {
      const sprite = this.add.image(s.x * TILE + 8, (s.y + 1) * TILE, 'lantern-off').setOrigin(0.5, 1).setDepth(8).setScale(.7);
      this.switchSprites.push({ id: vault.id, ordinal, sprite });
    });
    this.buildAmbience();
    this.applyMotionSettings();
    const unbindSettings = bus.on('settings:changed', () => this.applyMotionSettings());

    const cam = this.cameras.main;
    cam.startFollow(this.player.sprite, true, 0.14, 0.12);
    cam.setDeadzone(90, 64);
    cam.setFollowOffset(0, 0);
    cam.fadeIn(520, 0, 0, 0);

    this.keys = this.input.keyboard!.addKeys({
      left: 'LEFT',
      right: 'RIGHT',
      up: 'UP',
      down: 'DOWN',
      a: 'A',
      d: 'D',
      w: 'W',
      s: 'S',
      space: 'SPACE',
      z: 'Z',
      k: 'K',
      x: 'X',
      shift: 'SHIFT',
      esc: 'ESC',
      p: 'P',
      m: 'M',
      j: 'J',
      c: 'C',
      e: 'E',
    }) as Record<string, Phaser.Input.Keyboard.Key>;

    // Preserve taps that begin and end between rendered frames.
    const jumpCodes = ['Space', 'KeyZ', 'KeyK', 'KeyW', 'ArrowUp'];
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.repeat) return;
      if (jumpCodes.includes(event.code)) {
        this.pendingInput.jumpPressed = true;
        if (this.keys.down.isDown || this.keys.s.isDown || padState.down || touchState.down) this.pendingInput.dropPressed = true;
      }
      if (event.code === 'KeyJ' || event.code === 'KeyC') this.pendingInput.attack = true;
      if (event.code === 'KeyE') this.interactQueued = true;
      if (event.code === 'ArrowDown' || event.code === 'KeyS') this.pendingInput.down = true;
    };
    const onKeyUp = (event: KeyboardEvent) => {
      if (jumpCodes.includes(event.code)) this.pendingInput.jumpReleased = true;
    };
    this.input.keyboard!.on('keydown', onKeyDown);
    this.input.keyboard!.on('keyup', onKeyUp);
    this.events.once('shutdown', () => {
      unbindSettings();
      this.input.keyboard?.off('keydown', onKeyDown);
      this.input.keyboard?.off('keyup', onKeyUp);
      bus.emit('hud:hide');
      this.tweens.killAll();
    });

    this.hudTimer = 0;
    this.emitHud();
    bus.emit('hud:show');
    if (!this.expedition) bus.emit('level:intro', { index: this.levelIndex });
    else bus.emit('toast', { key: 'area.arrived', vars: { name: this.areaName(this.area) }, duration: 3300 });
    const roomId = `${this.levelIndex}:${this.area}`;
    if (!state.journal.rooms.includes(roomId)) state.journal.rooms.push(roomId);
    checkAchievements();
    bus.emit('boss:end');

    const music = (['rust', 'rail', 'marsh', 'spire'] as const)[this.levelIndex];
    audio.playMusic(music);
  }

  // ---------------- backgrounds ----------------

  private buildBackground(): void {
    const id = this.theme.id;
    this.add
      .image(0, 0, `bg-sky-${id}`)
      .setOrigin(0)
      .setScrollFactor(0)
      .setDepth(DEPTH.sky)
      .setDisplaySize(VIEW_W, VIEW_H);

    const layer = (key: string, depth: number): Phaser.GameObjects.TileSprite =>
      this.add
        .tileSprite(0, 0, VIEW_W, VIEW_H, key)
        .setOrigin(0)
        .setScrollFactor(0)
        .setDepth(depth);

    this.bgFar = layer(`bg-far-${id}`, DEPTH.far);
    this.bgMid = layer(`bg-mid-${id}`, DEPTH.mid);
    this.bgNear = layer(`bg-near-${id}`, DEPTH.near);
    this.bgFog = this.add
      .tileSprite(0, VIEW_H - 120, VIEW_W, 120, `bg-fog-${id}`)
      .setOrigin(0)
      .setScrollFactor(0)
      .setDepth(DEPTH.fog)
      .setAlpha(0.7)
      .setBlendMode(Phaser.BlendModes.SCREEN);
    this.bgFore = this.add
      .tileSprite(0, VIEW_H - 26, VIEW_W, 26, `bg-fore-${id}`)
      .setOrigin(0)
      .setScrollFactor(0)
      .setDepth(DEPTH.foreground)
      .setAlpha(0.16);

    // a shaft of dead light in the distance
    if (this.theme.id !== 'rail') {
      this.add
        .image(VIEW_W * 0.68, 0, `ray-${id}`)
        .setOrigin(0.5, 0)
        .setScrollFactor(0)
        .setDepth(DEPTH.fog + 1)
        .setAlpha(0.35)
        .setBlendMode(Phaser.BlendModes.ADD);
    }
    if (this.area !== 'main') {
      this.bgFar.setTint(this.area === 'depths' ? 0x7b96a5 : 0xc4d4bc);
      this.bgMid.setAlpha(this.area === 'depths' ? .35 : .65);
      const arches = this.add.graphics().setDepth(DEPTH.decor - 2);
      const w = this.level.width*TILE, h = this.level.height*TILE;
      if (this.area === 'depths') {
        arches.fillStyle(0x0c1921,.5).fillRect(0,0,w,h);
        for(let y=60;y<h;y+=170) {
          arches.lineStyle(6,0x39505b,.45).strokeRoundedRect(95,y,w-190,130,55);
          for(let x=105;x<w-80;x+=96) arches.fillStyle(0x45616a,.18).fillRect(x,y+15,12,105);
        }
      } else {
        for(let x=50;x<w;x+=190) {
          arches.lineStyle(5,0x53645a,.3).lineBetween(x,0,x+30,h);
          for(let y=110;y<h;y+=160) arches.fillStyle(0x637769,.16).fillEllipse(x+30,y,130,32);
        }
      }
    }
  }

  // ---------------- terrain ----------------

  private isSolid(x: number, y: number): boolean {
    if (x < 0 || y < 0 || x >= this.level.width || y >= this.level.height) return false;
    return this.level.tiles[y * this.level.width + x] === 1;
  }

  private tileAtPixel(px: number, py: number): number {
    const x = Math.floor(px / TILE);
    const y = Math.floor(py / TILE);
    if (x < 0 || y < 0 || x >= this.level.width || y >= this.level.height) return 0;
    return this.level.tiles[y * this.level.width + x];
  }

  private solidAtPixel(px: number, py: number): boolean {
    return this.tileAtPixel(px, py) === 1;
  }

  private buildTerrain(): void {
    const data: number[][] = [];
    for (let y = 0; y < this.level.height; y++) {
      const row: number[] = [];
      for (let x = 0; x < this.level.width; x++) {
        if (!this.isSolid(x, y)) {
          row.push(-1);
          continue;
        }
        const openTop = !this.isSolid(x, y - 1);
        const openRight = !this.isSolid(x + 1, y);
        const openBottom = !this.isSolid(x, y + 1);
        const openLeft = !this.isSolid(x - 1, y);
        const mask = (openTop ? 1 : 0) | (openRight ? 2 : 0) | (openBottom ? 4 : 0) | (openLeft ? 8 : 0);
        const variant = (x * 7 + y * 13 + ((x * y) % 5)) % 3;
        row.push(mask * 3 + variant);
      }
      data.push(row);
    }

    const map = this.make.tilemap({ data, tileWidth: TILE, tileHeight: TILE });
    const tileset = map.addTilesetImage('tiles', `tiles-${this.theme.id}`, TILE, TILE, 0, 0)!;
    const layer = map.createLayer(0, tileset, 0, 0)!;
    layer.setDepth(DEPTH.terrain);
    layer.setCollisionByExclusion([-1]);
    this.tileLayer = layer;
  }

  // ---------------- decor ----------------

  private buildDecor(): void {
    for (const d of this.level.decor) {
      const key = `prop-${this.theme.id}-${d.type}-${d.variant ?? 0}`;
      if (!this.textures.exists(key)) continue;
      const x = d.x * TILE + TILE / 2;
      const y = d.y * TILE;
      const hanging = d.type === 'banner' || d.type === 'chain';
      const img = this.add.image(x, y, key).setDepth(DEPTH.decor).setAlpha(0.92);
      if (['tree', 'banner', 'chain', 'lamp'].includes(d.type)) this.reactiveDecor.push(img);
      if (hanging) {
        img.setOrigin(0.5, 0);
        img.setAlpha(0.8);
      } else {
        img.setOrigin(0.5, 1);
      }
    }
    const detail = this.add.graphics().setDepth(DEPTH.decor + 1);
    const hue = [0x94724f, 0x648da0, 0x77985e, 0x9d7a76][this.levelIndex];
    for (let x = 3; x < this.level.width - 2; x += 3) {
      const y = this.groundTopAt(x) * TILE;
      if (y <= 0) continue;
      detail.lineStyle(1, hue, 0.48);
      for (let i = 0; i < 3; i++) {
        const px = x * TILE + i * 4, height = 3 + (x * 7 + i * 3) % 11;
        detail.lineBetween(px, y, px + (this.levelIndex === 1 ? 0 : i - 1) * 2, y - height);
        if (this.levelIndex === 2) detail.fillStyle(hue, 0.4).fillEllipse(px, y - height, 5, 2);
      }
      if (this.levelIndex === 1) detail.lineBetween(x * TILE, y - 2, x * TILE + 24, y - 2);
      if (this.levelIndex === 3) detail.strokeCircle(x * TILE, y - 5, 4);
    }

    // additional low-contrast silhouettes behind the playfield
    const extra: { x: number; type: 'tree' | 'rubble' | 'fence' }[] = [];
    for (let x = 18; x < this.level.width - 10; x += 29) {
      extra.push({ x, type: 'tree' });
    }
    for (const e of extra) {
      const key = `prop-${this.theme.id}-${e.type}-0`;
      if (!this.textures.exists(key)) continue;
      const gy = this.groundTopAt(e.x);
      if (gy <= 0) continue;
      this.add
        .image(e.x * TILE + 8, gy * TILE, key)
        .setOrigin(0.5, 1)
        .setDepth(DEPTH.decor - 1)
        .setAlpha(0.34)
        .setTint(0x2a2622);
    }
  }

  private groundTopAt(tx: number): number {
    for (let y = 0; y < this.level.height; y++) {
      if (this.isSolid(tx, y)) return y;
    }
    return 0;
  }

  // ---------------- platforms ----------------

  private buildOneWayAndMoving(): void {
    this.oneWayObjects = [];
    for (let y = 0; y < this.level.height; y++) {
      let runStart = -1;
      for (let x = 0; x <= this.level.width; x++) {
        const kind = x < this.level.width ? this.level.tiles[y * this.level.width + x] : 0;
        if (kind === 2 && runStart < 0) runStart = x;
        if ((kind !== 2 || x === this.level.width) && runStart >= 0) {
          const w = x - runStart;
          const ts = this.add
            .tileSprite(runStart * TILE, y * TILE, w * TILE, 12, 'platform-girder')
            .setOrigin(0, 0)
            .setDepth(DEPTH.platform)
            .setTint(PLATFORM_TINT[this.theme.id]);
          this.physics.add.existing(ts, true);
          const body = ts.body as Phaser.Physics.Arcade.StaticBody;
          body.setSize(w * TILE, 7);
          body.setOffset(0, 0);
          body.checkCollision.down = false;
          body.checkCollision.left = false;
          body.checkCollision.right = false;
          this.oneWayObjects.push(ts);
          runStart = -1;
        }
      }
    }

    for (const e of this.level.entities) {
      if (e.type === 'movingH' || e.type === 'movingV') {
        const x = e.x * TILE;
        const y = e.y * TILE;
        const ts = this.add
          .tileSprite(x, y, 48, 12, 'platform-drift')
          .setOrigin(0, 0)
          .setDepth(DEPTH.platform)
          .setTint(PLATFORM_TINT[this.theme.id]);
        this.physics.add.existing(ts);
        const body = ts.body as Phaser.Physics.Arcade.Body;
        body.setAllowGravity(false);
        body.setImmovable(true);
        body.setSize(48, 8);
        body.setOffset(0, 0);
        body.checkCollision.down = false;
        body.checkCollision.left = false;
        body.checkCollision.right = false;
        const range = (e.range ?? 3) * TILE;
        if (e.type === 'movingH') {
          body.setVelocityX(58);
          this.movingRanges.push({ minX: x - range, maxX: x + range, minY: y, maxY: y, horizontal: true });
        } else {
          body.setVelocityY(48);
          this.movingRanges.push({ minX: x, maxX: x, minY: y - range, maxY: y + range, horizontal: false });
        }
        this.movingPlatforms.push(ts);
        const glow = this.add
          .image(x + 24, y + 14, 'fx-glow-sm')
          .setTint(0xffc27a)
          .setBlendMode(Phaser.BlendModes.ADD)
          .setDepth(DEPTH.platform - 1)
          .setScale(1.1)
          .setAlpha(0.7);
        this.platformGlows.push(glow);
      }
      if (e.type === 'crumble') {
        const sprite = this.add
          .image(e.x * TILE, e.y * TILE, 'crumble-0')
          .setOrigin(0, 0)
          .setDepth(DEPTH.platform);
        this.physics.add.existing(sprite, true);
        const body = sprite.body as Phaser.Physics.Arcade.StaticBody;
        body.setSize(32, 8);
        body.setOffset(0, 0);
        this.crumbleObjects.push({ sprite, body, state: 'idle', timer: 0 });
      }
    }

  }

  // ---------------- player + interactions ----------------

  private buildPlayer(): void {
    const entry = this.level.passages.find(p => p.id === this.arrival);
    const px = (entry?.x ?? this.level.spawn.x) * TILE + TILE / 2;
    const py = ((entry?.y ?? this.level.spawn.y) + 1) * TILE;
    this.player = new Player(this, px, py);
    this.playerGlow = this.add
      .image(px - 8, py - 16, 'fx-glow')
      .setDepth(DEPTH.player - 1)
      .setTint(0xf0a75e)
      .setBlendMode(Phaser.BlendModes.ADD)
      .setScale(0.8)
      .setAlpha(0.3);
    this.checkpointPos = { x: px, y: py };
    this.shieldRing = this.add.image(px, py - 17, 'fx-ring').setDepth(DEPTH.player + 1)
      .setTint(0xa1ead3).setBlendMode(Phaser.BlendModes.ADD).setScale(0.65).setVisible(false);
    this.respawnPos = { x: px, y: py };

    this.enemyGroup = this.physics.add.group();
    this.projectileGroup = this.physics.add.group();
    this.playerShots = this.physics.add.group();
    this.crateGroup = this.physics.add.staticGroup();
    this.capsuleGroup = this.physics.add.staticGroup();

    this.physics.add.collider(this.enemyGroup, this.tileLayer);
    if (this.oneWayObjects.length) {
      this.physics.add.collider(this.enemyGroup, this.oneWayObjects);
    }
    this.physics.add.collider(this.player.sprite, this.tileLayer);
    if (this.oneWayObjects.length) {
      this.physics.add.collider(this.player.sprite, this.oneWayObjects, undefined, (_player, platform) => !this.droppedPlatforms.has((platform as Phaser.GameObjects.TileSprite).body as Phaser.Physics.Arcade.StaticBody));
    }
    if (this.movingPlatforms.length) {
      this.physics.add.collider(this.player.sprite, this.movingPlatforms, undefined, (_player, platform) => !this.droppedPlatforms.has((platform as Phaser.GameObjects.TileSprite).body as Phaser.Physics.Arcade.Body));
    }
    if (this.crumbleObjects.length) {
      this.physics.add.collider(
        this.player.sprite,
        this.crumbleObjects.map((c) => c.sprite),
        (_p, obj) => this.touchCrumble(obj as Phaser.GameObjects.Image),
        (_p, obj) => !this.droppedPlatforms.has((obj as Phaser.GameObjects.Image).body as Phaser.Physics.Arcade.StaticBody),
      );
    }

    this.physics.add.collider(
      this.player.sprite,
      this.crateGroup,
      (_p, obj) => {
        if (
          this.player.body.touching.up ||
          this.player.body.blocked.up ||
          this.player.body.touching.down ||
          this.player.body.blocked.down
        ) {
          this.breakCrate(obj as Phaser.Physics.Arcade.Sprite);
        }
      },
    );
    this.physics.add.collider(
      this.player.sprite,
      this.capsuleGroup,
      (_p, obj) => {
        if (this.player.body.touching.up || this.player.body.blocked.up) {
          this.hitCapsule(obj as Phaser.Physics.Arcade.Sprite);
        }
      },
    );

    this.physics.add.overlap(this.player.sprite, this.enemyGroup, (_p, obj) => {
      this.onEnemyOverlap(obj as Phaser.Physics.Arcade.Sprite);
    });
    this.physics.add.overlap(this.player.sprite, this.projectileGroup, (_p, obj) => {
      const proj = obj as Phaser.Physics.Arcade.Sprite;
      if (!proj.active) return;
      this.hurt(1, proj.x);
      this.burst(proj.x, proj.y, 5, 0xffb066);
      proj.destroy();
    });
    this.physics.add.collider(this.projectileGroup, this.tileLayer, (obj) => {
      const proj = obj as Phaser.Physics.Arcade.Sprite;
      this.sparks(proj.x, proj.y, 4, 0xffb066);
      proj.destroy();
    });
    this.physics.add.collider(this.playerShots, this.tileLayer, (obj) => {
      const shot = obj as Phaser.Physics.Arcade.Sprite;
      this.sparks(shot.x, shot.y, 5, 0xffd391);
      shot.destroy();
    });
    this.physics.add.overlap(this.playerShots, this.enemyGroup, (obj, target) => {
      const shot = obj as Phaser.Physics.Arcade.Sprite;
      const enemy = this.enemies.find(e => e.sprite === target && e.alive);
      if (!shot.active || !enemy) return;
      this.defeatEnemy(enemy, false);
      shot.destroy();
    });
  }

  // ---------------- entities ----------------

  private buildEntities(): void {
    let memoryOrdinal = 0;
    for (const e of this.level.entities) {
      if (e.type !== 'memory' && this.expedition?.defeated.includes(e.id!)) continue;
      const enemyCount = this.enemies.length;
      switch (e.type) {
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
            if (!this.sealRecovered) this.spawnPickup('seal', e.x, e.y - .75, `seal:${this.levelIndex}`);
          }
          break;
        default:
          break;
      }
      if (this.enemies.length > enemyCount) this.enemies[this.enemies.length - 1].spawnId ??= e.id;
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

  private spawnGuardian(e: EntitySpawn, ordinal: number): void {
    const echo = fragmentId(this.levelIndex, ordinal, this.area);
    if (state.journal.fragments.includes(echo)) return;
    if (state.journal.elites.includes(echo)) {
      this.spawnPickup('fragment', e.x, e.y, echo); return;
    }
    const spr = this.physics.add.sprite(e.x * TILE + 8, (e.y + 1) * TILE, `guardian-${this.levelIndex}-0`)
      .setOrigin(.5, 1).setDepth(DEPTH.enemy).play(`guardian-${this.levelIndex}`);
    this.enemyGroup.add(spr);
    const body = spr.body as Phaser.Physics.Arcade.Body;
    body.setAllowGravity(false).setSize(22, 30).setOffset(9, 10);
    this.enemies.push({ kind: 'guardian', sprite: spr, body, dir: -1, baseX: spr.x, baseY: spr.y,
      phase: ordinal, alive: true, shootTimer: 2 + ordinal * .3, charging: 0, hp: 3, echo, spawnId: echo });
  }

  private spawnCrawler(e: EntitySpawn): void {
    const spr = this.physics.add.sprite(e.x * TILE + 8, (e.y + 1) * TILE, `crawler-${this.levelIndex}-0`);
    this.enemyGroup.add(spr);
    spr.setOrigin(0.5, 1).setDepth(DEPTH.enemy).play(`crawler-${this.levelIndex}-walk`);
    const body = spr.body as Phaser.Physics.Arcade.Body;
    body.setSize(18, 12);
    body.setOffset(3, 6);
    body.setCollideWorldBounds(true);
    body.setGravityY(980);
    this.enemies.push({
      kind: 'crawler',
      sprite: spr,
      body,
      dir: -1,
      baseX: spr.x,
      baseY: spr.y,
      phase: this.rng.next() * Math.PI * 2,
      alive: true,
      shootTimer: 0,
      charging: 0,
    });
  }

  private spawnDrone(e: EntitySpawn): void {
    const spr = this.physics.add.sprite(e.x * TILE + 8, (e.y + 1) * TILE - 10, `drone-${this.levelIndex}-0`);
    this.enemyGroup.add(spr);
    spr.setOrigin(0.5, 1).setDepth(DEPTH.enemy).play(`drone-${this.levelIndex}-hover`);
    const body = spr.body as Phaser.Physics.Arcade.Body;
    body.setSize(16, 12);
    body.setOffset(4, 4);
    body.setAllowGravity(false);
    this.enemies.push({
      kind: 'drone',
      sprite: spr,
      body,
      dir: 1,
      baseX: spr.x,
      baseY: spr.y,
      phase: this.rng.next() * Math.PI * 2,
      alive: true,
      shootTimer: 0,
      charging: 0,
    });
  }

  private spawnSpitter(e: EntitySpawn): void {
    const spr = this.physics.add.sprite(e.x * TILE + 8, (e.y + 1) * TILE, `spitter-${this.levelIndex}-0`);
    this.enemyGroup.add(spr);
    spr.setOrigin(0.5, 1).setDepth(DEPTH.enemy).play(`spitter-${this.levelIndex}-idle`);
    const body = spr.body as Phaser.Physics.Arcade.Body;
    body.setSize(18, 16);
    body.setOffset(4, 8);
    body.setGravityY(980);
    this.enemies.push({
      kind: 'spitter',
      sprite: spr,
      body,
      dir: -1,
      baseX: spr.x,
      baseY: spr.y,
      phase: this.rng.next() * Math.PI * 2,
      alive: true,
      shootTimer: 1.2 + this.rng.next(),
      charging: 0,
    });
  }

  private spawnCrate(e: EntitySpawn): void {
    const spr = this.crateGroup.create(e.x * TILE + 8, (e.y + 1) * TILE, 'crate-0') as Phaser.Physics.Arcade.Sprite;
    spr.setOrigin(0.5, 1);
    spr.refreshBody();
    spr.setDepth(DEPTH.pickup);
    spr.play('crate-idle');
    spr.setData('alive', true);
  }

  private spawnCapsule(e: EntitySpawn): void {
    const spr = this.capsuleGroup.create(e.x * TILE + 8, (e.y + 1) * TILE, 'capsule-0') as Phaser.Physics.Arcade.Sprite;
    spr.setOrigin(0.5, 1);
    spr.refreshBody();
    spr.setDepth(DEPTH.pickup);
    spr.play('capsule-pulse');
    spr.setData('alive', true);
  }

  private spawnPickup(kind: Pickup['kind'], tx: number, ty: number, id?: string): void {
    const pickupId = id ?? `${kind}:${this.levelIndex}:${this.area}:${tx}:${ty}`;
    if (this.expedition?.taken.includes(pickupId)) return;
    if (kind === 'relic' && state.journal.collected.includes(pickupId)) return;
    if (kind === 'fragment' && state.journal.fragments.includes(pickupId)) return;
    const x = tx * TILE + 8;
    const y = ty * TILE + 8;
    const glowColor = kind === 'memory' ? 0x82aca2 : 0xf0a75e;
    const glow = this.add
      .image(x, y, kind === 'shard' ? 'fx-glow-sm' : 'fx-glow')
      .setDepth(DEPTH.pickup - 1)
      .setTint(glowColor)
      .setAlpha(kind === 'shard' ? 0.42 : 0.34)
      .setBlendMode(Phaser.BlendModes.ADD)
      .setScale(kind === 'shard' ? 0.75 : 0.6);
    const unique = collectibleTexture(pickupId);
    const power = !!unique || kind === 'attack' || kind === 'invincible' || kind === 'relic' || kind === 'seal';
    const tex = unique || (power ? `power-${kind}` : kind === 'shard' ? 'shard-0' : kind === 'memory' ? 'memory-0' : 'heart-0');
    const anim = kind === 'shard' ? 'shard-spin' : kind === 'memory' ? 'memory-pulse' : 'heart-pulse';
    const spr = this.add.sprite(x, y, tex).setDepth(DEPTH.pickup);
    if (unique) spr.setScale(kind === 'fragment' ? .55 : .8);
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
    const pickup: Pickup = { kind, id: pickupId, sprite: spr, glow, baseY: y, collected: false, resonance: 0 };
    this.pickups.push(pickup);
    if (kind === 'attack' || kind === 'invincible') {
      pickup.id = `${kind}:drop:${this.levelIndex}:${this.powerDrops++}`;
      this.time.delayedCall(18000, () => {
        if (!pickup.collected) { pickup.collected = true; spr.destroy(); glow.destroy(); }
      });
    }
  }

  private spawnCheckpoint(e: EntitySpawn): void {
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

  private spawnGoal(e: EntitySpawn): void {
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

  private spawnBoss(e: EntitySpawn): void {
    const arena = this.level.bossArena;
    const x = e.x * TILE + 8;
    const y = (e.y + 1) * TILE;
    const x1 = arena ? arena.x1 * TILE : 0;
    const x2 = arena ? arena.x2 * TILE : this.level.width * TILE;
    this.boss = new Boss(this, x, y, x1, x2);
    this.physics.add.overlap(this.playerShots, this.boss.sprite, (first, second) => {
      // Arcade normalizes sprite-vs-group callbacks to put the sprite first.
      const shot = (first === this.boss?.sprite ? second : first) as Phaser.Physics.Arcade.Sprite;
      if (!shot.active || !this.boss || this.boss.dead) return;
      if (this.boss.tryShot()) this.ringFx(shot.x, shot.y, 0xffdda2, 0.45);
      else this.sparks(shot.x, shot.y, 3, 0x8bb1b9);
      shot.destroy();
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
        this.hurt(1, this.boss.sprite.x);
      }
    });
  }

  // ---------------- fx ----------------

  private buildFx(): void {
    this.dustEmitter = this.add.particles(0, 0, 'fx-dust', {
      emitting: false,
      lifespan: { min: 280, max: 620 },
      speed: { min: 18, max: 80 },
      angle: { min: 190, max: 350 },
      scale: { start: 1.3, end: 0.1 },
      alpha: { start: 0.5, end: 0 },
      tint: [0xc9b89a, 0x9d8f79, 0x7f7464],
      gravityY: 70,
      quantity: 1,
      maxParticles: 160,
    });
    this.dustEmitter.setDepth(DEPTH.fx);
    this.sparkEmitter = this.add.particles(0, 0, 'fx-spark', {
      emitting: false,
      lifespan: { min: 220, max: 520 },
      speed: { min: 40, max: 200 },
      angle: { min: 0, max: 360 },
      scale: { start: 1, end: 0 },
      alpha: { start: 1, end: 0 },
      tint: [0xffd9a3, 0xffb066, 0xf0a75e],
      blendMode: Phaser.BlendModes.ADD,
      gravityY: 220,
      quantity: 1,
    });
    this.sparkEmitter.setDepth(DEPTH.fx + 1);
    this.debrisEmitter = this.add.particles(0, 0, 'fx-debris-0', {
      emitting: false,
      lifespan: { min: 400, max: 900 },
      speed: { min: 40, max: 150 },
      angle: { min: 200, max: 340 },
      scale: { start: 1.4, end: 0.4 },
      alpha: { start: 1, end: 0 },
      rotate: { min: 0, max: 360 },
      tint: [0x8a5a3a, 0x4a3a30, 0x2a2724],
      gravityY: 420,
      quantity: 1,
    });
    this.debrisEmitter.setDepth(DEPTH.fx + 2);
    this.poundEmitter = this.add.particles(0, 0, 'fx-dust', {
      emitting: false,
      lifespan: 260,
      speed: { min: 5, max: 30 },
      scale: { start: 0.8, end: 0.1 },
      alpha: { start: 0.5, end: 0 },
      tint: 0xd9b98a,
      frequency: 26,
      quantity: 1,
    });
    this.poundEmitter.setDepth(DEPTH.fx);
  }

  private buildAmbience(): void {
    const ambient = this.theme.ambient;
    const ashCount = ambient === 'storm' ? 190 : 160;
    const ashSpeed = ambient === 'storm' ? { min: 50, max: 110 } : { min: 8, max: 26 };
    this.add
      .particles(0, 0, 'fx-ash', {
        x: { min: 0, max: VIEW_W + 60 },
        y: { min: -20, max: VIEW_H },
        lifespan: 9000,
        speedX: { min: -26, max: 4 },
        speedY: ashSpeed,
        scale: { min: 0.5, max: ambient === 'storm' ? 1.5 : 1.1 },
        alpha: { start: 0.4, end: 0 },
        rotate: { min: 0, max: 360 },
        tint: ambient === 'spore' ? [0xa8b07a, 0x7d8a55] : [0xd8c8a8, 0xb9ab92, 0x8d8377],
        frequency: ambient === 'storm' ? 34 : 58,
        quantity: 1,
      })
      .setScrollFactor(0)
      .setDepth(DEPTH.ambient - 1);

    // near ash for parallax depth
    this.add
      .particles(0, 0, 'fx-ash', {
        x: { min: -20, max: VIEW_W + 20 },
        y: { min: -20, max: VIEW_H },
        lifespan: 5000,
        speedX: { min: -40, max: -4 },
        speedY: { min: 18, max: 44 },
        scale: { min: 1.4, max: 2.4 },
        alpha: { start: 0.22, end: 0 },
        tint: 0x9d9284,
        frequency: 150,
        quantity: 1,
      })
      .setScrollFactor(0)
      .setDepth(DEPTH.ambient + 1);

    if (ambient === 'ember' || ambient === 'storm' || ambient === 'spore') {
      this.add
        .particles(0, 0, ambient === 'spore' ? 'fx-dust' : 'fx-ember', {
          x: { min: 0, max: VIEW_W },
          y: { min: VIEW_H * 0.4, max: VIEW_H + 10 },
          lifespan: ambient === 'spore' ? 8000 : 6000,
          speedX: { min: -8, max: 12 },
          speedY: { min: ambient === 'spore' ? -8 : -34, max: ambient === 'spore' ? -2 : -12 },
          scale: { start: ambient === 'spore' ? 0.7 : 1.1, end: 0 },
          alpha: { start: ambient === 'spore' ? 0.22 : 0.5, end: 0 },
          tint: ambient === 'spore' ? [0xc8bd72, 0x8f9a4e] : [0xffb066, 0xf0a75e, 0xd97a3a],
          blendMode: ambient === 'spore' ? Phaser.BlendModes.NORMAL : Phaser.BlendModes.ADD,
          frequency: ambient === 'storm' ? 160 : 280,
          quantity: 1,
        })
        .setScrollFactor(0)
        .setDepth(DEPTH.ambient);
    }
  }

  private applyMotionSettings(): void {
    for (const child of this.children.list) {
      if (child instanceof Phaser.GameObjects.Particles.ParticleEmitter && child.depth >= DEPTH.ambient - 1) {
        child.setVisible(!state.settings.reducedMotion);
        if (state.settings.reducedMotion) child.stop();
        else child.start();
      }
    }
  }

  // ---------------- public fx API (also used by Boss) ----------------

  sfx(name: string): void {
    audio.sfx(name);
  }

  shake(intensity: number, duration: number): void {
    if (state.settings.shake && !state.settings.reducedMotion) {
      this.cameras.main.shake(duration, intensity);
    }
  }

  dust(x: number, y: number, count: number, scale = 1): void {
    if (state.settings.reducedMotion) count = Math.ceil(count / 2);
    this.dustEmitter.explode(count, x, y);
  }

  sparks(x: number, y: number, count: number, color = 0xffd9a3): void {
    if (state.settings.reducedMotion) count = Math.ceil(count / 2);
    this.sparkEmitter.setParticleTint(color);
    this.sparkEmitter.explode(count, x, y);
  }

  private burst(x: number, y: number, count: number, color: number): void {
    this.sparks(x, y, count, color);
  }

  ringFx(x: number, y: number, tint: number, scale = 0.7): void {
    const img = this.add
      .image(x, y, 'fx-ring')
      .setDepth(DEPTH.fx)
      .setTint(tint)
      .setBlendMode(Phaser.BlendModes.ADD)
      .setScale(0.1);
    this.tweens.add({
      targets: img,
      scale,
      alpha: 0,
      duration: 380,
      ease: 'Quad.easeOut',
      onComplete: () => img.destroy(),
    });
  }

  squash(obj: Phaser.GameObjects.Sprite, sx: number, sy: number): void {
    // Scaling a physics sprite changes its hitbox and can detach it from platforms.
    if (obj === this.player?.sprite) return;
    if (state.settings.reducedMotion) return;
    obj.setScale(sx, sy);
    this.tweens.add({
      targets: obj,
      scaleX: 1,
      scaleY: 1,
      duration: 130,
      ease: 'Back.easeOut',
    });
  }

  hitstop(ms: number): void {
    // Keep the simulation responsive; the impact ring supplies the visual accent.
    if (!state.settings.reducedMotion) this.ringFx(this.player.x, this.player.y - 10, 0xffd6a0, ms / 140);
  }

  poundTrail(on: boolean): void {
    if (on) {
      this.poundEmitter.startFollow(this.player.sprite, 0, -18);
      this.poundEmitter.start();
    } else {
      this.poundEmitter.stop();
      this.poundEmitter.stopFollow();
    }
  }

  poundImpact(x: number, y: number): void {
    this.sfx('impact');
    this.shake(0.008, 180);
    this.dust(x, y, 14, 1.25);
    this.ringFx(x, y - 4, 0xffc27a, 0.85);
    for (const enemy of this.enemies) {
      if (!enemy.alive) continue;
      if (Math.abs(enemy.sprite.x - x) < 44 && Math.abs(enemy.sprite.y - y) < 30) {
        this.defeatEnemy(enemy, false);
      }
    }
    for (const e of this.level.entities) {
      if (e.type !== 'crate') continue;
      const cx = e.x * TILE + 8;
      const cy = (e.y + 1) * TILE;
      if (Math.abs(cx - x) < 46 && Math.abs(cy - y) < 34) {
        const children = this.crateGroup.getChildren();
        for (const child of children) {
          const s = child as Phaser.Physics.Arcade.Sprite;
          if (s.getData('alive') && Math.abs(s.x - x) < 46 && Math.abs(s.y - y) < 40) {
            this.breakCrate(s);
          }
        }
      }
    }
  }

  // ---------------- bosses ----------------

  emitBoss(started: boolean): void {
    if (!this.boss) return;
    if (started) {
      this.bossStarted = true;
      bus.emit('boss:start', { hp: this.boss.hp, max: this.boss.maxHp });
      audio.playMusic(this.theme.id);
    }
  }

  emitBossHp(hp: number, max: number): void {
    bus.emit('boss:hp', { hp, max });
  }

  emitBossPhase(phase: number): void {
    bus.emit('boss:phase', { phase });
  }

  bossShockwave(x: number, feetY: number): void {
    for (const dir of [-1, 1]) {
      const spr = this.physics.add.sprite(x, feetY - 10, 'fx-ember');
      this.projectileGroup.add(spr);
      spr.setTint(0xffb066).setScale(3.2).setDepth(DEPTH.projectile).setBlendMode(Phaser.BlendModes.ADD);
      const body = spr.body as Phaser.Physics.Arcade.Body;
      body.setAllowGravity(false);
      body.setSize(14, 18);
      body.setVelocityX(dir * 250);
      this.tweens.add({ targets: spr, scale: 4.2, duration: 160, yoyo: true, repeat: -1 });
      this.time.delayedCall(900, () => {
        if (spr.active) spr.destroy();
      });
    }
    const burst = this.add.particles(x, feetY - 4, 'fx-dust', {
      lifespan: 500,
      speed: { min: 80, max: 190 },
      angle: { min: 200, max: 340 },
      scale: { start: 1.2, end: 0 },
      alpha: { start: 0.5, end: 0 },
      tint: 0xbda98c,
      quantity: 14,
      emitting: false,
    });
    burst.explode(state.settings.reducedMotion ? 4 : 14);
    this.time.delayedCall(650, () => burst.destroy());
  }

  bossVolley(x: number, y: number, count: number): void {
    const px = this.player.sprite.x;
    const py = this.player.sprite.y - 12;
    for (let i = 0; i < count; i++) {
      const spread = (i - (count - 1) / 2) * 34;
      const proj = this.physics.add.sprite(x, y - 6, 'spit');
      this.projectileGroup.add(proj);
      proj.setScale(1.4).setDepth(DEPTH.projectile);
      proj.setTint(0xffc27a);
      const body = proj.body as Phaser.Physics.Arcade.Body;
      body.setSize(8, 8);
      body.setAllowGravity(true);
      body.setGravityY(490);
      const angle = Phaser.Math.Angle.Between(x, y, px + spread * 1.6, py);
      const speed = 190;
      body.setVelocity(Math.cos(angle) * speed, Math.sin(angle) * speed - 60);
      this.time.delayedCall(5000, () => {
        if (proj.active) proj.destroy();
      });
    }
    this.shake(0.005, 120);
  }

  bossSummon(): void {
    const arena = this.level.bossArena;
    if (!arena) return;
    if (this.enemies.filter(e => e.alive && e.sprite.x > arena.x1 * TILE).length >= 5) return;
    const spawnX = this.player.sprite.x < (arena.x1 + arena.x2) / 2 * TILE ? arena.x1 + 6 : arena.x2 - 6;
    const spr = this.physics.add.sprite(spawnX * TILE, (arena.floor - 1) * TILE, `crawler-${this.levelIndex}-0`);
    this.enemyGroup.add(spr);
    spr.setOrigin(0.5, 1).setDepth(DEPTH.enemy).play(`crawler-${this.levelIndex}-walk`);
    const body = spr.body as Phaser.Physics.Arcade.Body;
    body.setSize(18, 12);
    body.setOffset(3, 6);
    body.setGravityY(980);
    this.enemies.push({
      kind: 'crawler',
      sprite: spr,
      body,
      dir: -1,
      baseX: spr.x,
      baseY: spr.y,
      phase: 0,
      alive: true,
      shootTimer: 0,
      charging: 0,
    });
    this.sparks(spr.x, spr.y - 10, 10, 0xffb066);
  }

  onBossDefeated(x: number, y: number): void {
    this.bossDefeated = true;
    recordBoss(this.levelIndex);
    if (this.bossDamage === 0 && !state.journal.cleanBosses.includes(this.levelIndex)) state.journal.cleanBosses.push(this.levelIndex);
    this.time.delayedCall(1200, () => {
      const floor = this.level.bossArena!.floor * TILE;
      this.spawnPickup('seal', (x - 8) / TILE, (floor - 28) / TILE, `seal:${this.levelIndex}`);
      this.collectionFx('seal', x, floor - 24);
      bus.emit('toast', { key: 'collect.sealDrop', duration: 4500 });
    });
    this.sfx('explode');
    this.shake(0.02, 1200);
    this.cameras.main.flash(400, 255, 190, 120);
    for (let i = 0; i < 8; i++) {
      this.time.delayedCall(i * 140, () => {
        const ex = x + Phaser.Math.Between(-50, 50);
        const ey = y - Phaser.Math.Between(10, 60);
        this.sparks(ex, ey, 16, 0xffb066);
        this.dust(ex, ey, 8, 1.3);
        this.sfx('explode');
        this.shake(0.008, 200);
      });
    }
    if (this.goalSprite) {
      this.goalSprite.setTexture('beacon-on');
      this.goalGlow?.setVisible(true);
      this.goalGlow?.setAlpha(0.55);
      this.tweens.add({
        targets: this.goalGlow,
        alpha: { from: 0.3, to: 0.75 },
        scale: { from: 1.2, to: 1.9 },
        duration: 1400,
        yoyo: true,
        repeat: -1,
      });
    }
    bus.emit('boss:end');
    bus.emit('toast', { key: `chapter.${this.levelIndex}.resolved`, duration: 5200 });
    this.time.delayedCall(1600, () => audio.playMusic(this.levelIndex === 3 ? 'ending' : this.theme.id));
  }

  // ---------------- interactions ----------------

  private touchCrumble(obj: Phaser.GameObjects.Image): void {
    const c = this.crumbleObjects.find((item) => item.sprite === obj);
    if (!c || c.state !== 'idle') return;
    if (Math.abs(this.player.body.bottom - (obj.y + 4)) > 8) return;
    c.state = 'shaking';
    c.timer = 0.55;
    c.sprite.setTexture('crumble-1');
    this.tweens.add({ targets: obj, x: obj.x + 1, duration: 40, yoyo: true, repeat: 5 });
  }

  private breakCrate(spr: Phaser.Physics.Arcade.Sprite): void {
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

  private hitCapsule(spr: Phaser.Physics.Arcade.Sprite): void {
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

  private onEnemyOverlap(spr: Phaser.Physics.Arcade.Sprite): void {
    const enemy = this.enemies.find((e) => e.sprite === spr);
    if (!enemy || !enemy.alive) return;
    if (this.shieldTime > 0) { this.defeatEnemy(enemy, false); return; }
    const stomp = this.player.body.velocity.y > 40 && this.player.body.bottom < enemy.body.top + 12;
    if (stomp) {
      this.defeatEnemy(enemy, true);
      this.player.bounce(315);
      this.squash(this.player.sprite, 1.16, 0.86);
      this.hitstop(38);
    } else {
      this.hurt(1, enemy.sprite.x);
    }
  }

  private defeatEnemy(enemy: Enemy, stomped: boolean): void {
    if (!enemy.alive) return;
    if (enemy.kind === 'guardian') {
      if (stomped && this.elapsed < (enemy.hitUntil ?? 0)) return;
      enemy.hp = (enemy.hp ?? 3) - 1;
      enemy.hitUntil = this.elapsed + .18;
      this.ringFx(enemy.sprite.x, enemy.sprite.y - 20, 0xc8e9d4, .5);
      this.sfx('bossHit');
      if (enemy.hp > 0) return;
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

  hurt(amount: number, fromX: number): void {
    if (this.dead || this.levelComplete || this.player.invuln > 0 || this.shieldTime > 0) return;
    this.hp -= amount;
    this.damageTaken += amount;
    if (this.bossStarted) this.bossDamage += amount;
    this.emitHud();
    this.sfx('hurt');
    this.cameras.main.flash(120, 190, 70, 50);
    this.shake(0.008, 180);
    this.sparks(this.player.x, this.player.y - 12, 10, 0xff8a6a);
    if (this.hp <= 0) {
      this.die('hp');
      return;
    }
    this.player.hurtKnockback(fromX);
    this.player.invuln = 1.4;
    this.squash(this.player.sprite, 1.2, 0.85);
  }

  die(reason: string): void {
    if (reason === 'hazard' && this.shieldTime > 0) return;
    if (this.dead || this.levelComplete) return;
    this.dead = true;
    this.attackAmmo = 0;
    this.shieldTime = 0;
    this.deaths++;
    if (this.bossStarted) this.bossDamage++;
    this.hp = 0;
    this.emitHud();
    this.sfx('death');
    this.shake(0.012, 420);
    this.cameras.main.flash(260, 150, 40, 30);
    this.player.body.enable = false;
    this.player.active = false;
    this.player.sprite.stop();
    this.player.sprite.setTexture('rook-dead');
    this.dust(this.player.x, this.player.y, 10, 1.2);
    bus.emit('toast', { key: 'toast.death' });
    this.time.delayedCall(1150, () => this.respawn());
  }

  private respawn(): void {
    this.dead = false;
    this.player.sprite.setTexture('rook-idle0');
    this.player.setPosition(this.respawnPos.x, this.respawnPos.y);
    this.player.invuln = 1.6;
    this.hp = this.maxHp;
    this.cameras.main.fadeIn(320, 0, 0, 0);
    this.ringFx(this.player.x, this.player.y - 10, 0xffc27a, 0.8);
    this.emitHud();
  }

  // ---------------- update ----------------

  update(time: number, delta: number): void {
    const dt = Math.min(delta, 50) / 1000;

    if (this.scene.isPaused()) return;
    const input = this.readInput();
    this.pendingInput = {
      ...input, jumpPressed: input.jumpPressed || this.pendingInput.jumpPressed,
      jumpReleased: input.jumpReleased || this.pendingInput.jumpReleased,
      down: input.down,
      dropPressed: input.dropPressed || this.pendingInput.dropPressed,
      attack: input.attack || this.pendingInput.attack,
    };
    this.accumulator += dt;
    const step = 1 / 60;
    while (this.accumulator >= step) {
      this.accumulator -= step;
      if (!this.dead && !this.levelComplete) {
      this.elapsed += step;
      this.updateMovingPlatforms();
      for (const platform of this.droppedPlatforms) {
        const body = this.player.body;
        if (!platform.enable || body.top >= platform.bottom + 1 ||
          (body.bottom > platform.bottom && (body.right <= platform.left || body.left >= platform.right))) this.droppedPlatforms.delete(platform);
      }
      this.player.update(step, this.pendingInput, this.frozen);
      this.updatePowers(step, !!this.pendingInput.attack);
      this.updateEnemies(step);
      this.updateProjectiles(step);
      this.updateCrumble(step);
      this.updateBoss(step);
      }
      this.physics.world.update(time, step * 1000);
      this.physics.world.postUpdate();
      this.pendingInput.jumpPressed = false;
      this.pendingInput.jumpReleased = false;
      this.pendingInput.dropPressed = false;
      this.pendingInput.attack = false;
      if (!this.dead && !this.levelComplete) {
      this.updatePickups();
      if (explore(this.levelIndex, this.player.x, this.player.y, this.area)) checkAchievements();
      this.updateCheckpoints();
      this.updateGoal();
      this.checkFallen();
      }
    }

    this.updateParallax();
    for (const prop of this.reactiveDecor) {
      const near = Math.abs(prop.x - this.player.x) < 32 && Math.abs(prop.y - this.player.y) < 85;
      const bend = near ? Phaser.Math.Clamp(this.player.body.velocity.x / 1600, -0.12, 0.12) : 0;
      if (!state.settings.reducedMotion) prop.rotation += (bend - prop.rotation) * Math.min(1, dt * 10);
      if (near && this.player.onGround && Math.abs(this.player.body.velocity.x) > 70 && Math.floor(this.elapsed * 4) !== Math.floor((this.elapsed - dt) * 4))
        this.sparks(this.player.x, this.player.y - 3, 2, this.levelIndex === 2 ? 0xb5d88b : 0xd5b88a);
    }
    this.updateCameraLook(input);
    this.playerGlow.setPosition(this.player.x - this.player.facing * 8, this.player.y - 17);
    this.shieldRing.setPosition(this.player.x, this.player.y - 17).setVisible(this.shieldTime > 0)
      .setAlpha(this.shieldTime < 3 ? 0.35 : 0.65);

    this.hudTimer -= dt;
    if (this.hudTimer <= 0) {
      this.hudTimer = 0.1;
      this.emitHud();
    }
    this.sealedToastTimer = Math.max(0, this.sealedToastTimer - dt);
  }

  private readInput(): InputState {
    const k = this.keys;
    const padLeft = padState.left || touchState.left;
    const padRight = padState.right || touchState.right;
    const padDown = padState.down || touchState.down;
    const padJump = padState.jump || touchState.jump;
    const padRun = padState.run || touchState.run;
    const padDownPressed = padDown && !this.padDownWas;
    this.padDownWas = padDown;
    const jumpDown =
      k.space.isDown ||
      k.z.isDown ||
      k.k.isDown ||
      k.w.isDown ||
      k.up.isDown ||
      padJump;
    const jumpPressed =
      Phaser.Input.Keyboard.JustDown(k.space) ||
      Phaser.Input.Keyboard.JustDown(k.z) ||
      Phaser.Input.Keyboard.JustDown(k.k) ||
      Phaser.Input.Keyboard.JustDown(k.w) ||
      Phaser.Input.Keyboard.JustDown(k.up) ||
      (padJump && !this.padJumpWasDown);
    const jumpReleased = this.jumpWasDown && !jumpDown;
    this.jumpWasDown = jumpDown;
    this.padJumpWasDown = padJump;

    return {
      left: k.left.isDown || k.a.isDown || padLeft,
      right: k.right.isDown || k.d.isDown || padRight,
      down: k.down.isDown || k.s.isDown || padDown,
      jumpDown,
      jumpPressed,
      jumpReleased,
      run: k.shift.isDown || k.x.isDown || padRun,
      attack: Phaser.Input.Keyboard.JustDown(k.j) || Phaser.Input.Keyboard.JustDown(k.c) || k.j.isDown || k.c.isDown || padState.attack || touchState.attack,
    };
  }

  private updateMovingPlatforms(): void {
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

  private updateEnemies(dt: number): void {
    for (const enemy of this.enemies) {
      if (!enemy.alive) continue;
      const b = enemy.body;
      if (enemy.kind === 'guardian') {
        const close = Phaser.Math.Distance.Between(enemy.sprite.x, enemy.sprite.y, this.player.x, this.player.y) < 160;
        enemy.shootTimer -= dt;
        if (close && enemy.shootTimer <= 0) {
          enemy.shootTimer = 3.1; enemy.charging = .95;
          enemy.dir = this.player.x < enemy.sprite.x ? -1 : 1;
        }
        enemy.charging = Math.max(0, enemy.charging - dt);
        const lunge = enemy.charging > 0 && enemy.charging < .38;
        b.setVelocityX(lunge ? enemy.dir * 175 : (enemy.baseX - enemy.sprite.x) * 2);
        b.setVelocityY((enemy.baseY + Math.sin(this.elapsed * 2 + enemy.phase) * 5 - enemy.sprite.y) * 4);
        enemy.sprite.setTint(enemy.charging >= .38 ? 0xffd987 : 0xffffff);
        enemy.sprite.setFlipX(enemy.dir < 0);
        if (close && enemy.charging > .38 && Math.floor(this.elapsed * 8) !== Math.floor((this.elapsed - dt) * 8))
          this.sparks(enemy.sprite.x, enemy.sprite.y - 24, 2, 0xcbe9d5);
      } else if (enemy.kind === 'crawler') {
        const speed = [38, 55, 27, 44][this.levelIndex];
        const pulse = this.levelIndex === 3 && Math.sin(this.elapsed * 2 + enemy.phase) > 0.75 ? 1.7 : 1;
        b.setVelocityX(enemy.dir * speed * pulse);
        enemy.sprite.setFlipX(enemy.dir < 0);
        if (b.blocked.left) enemy.dir = 1;
        if (b.blocked.right) enemy.dir = -1;
        const aheadX = b.center.x + enemy.dir * 10;
        const footY = b.bottom + 4;
        if ((b.blocked.down || b.touching.down) && !this.solidAtPixel(aheadX, footY) && this.tileAtPixel(aheadX, footY) !== 2) {
          enemy.dir *= -1;
        }
        if (b.blocked.down && this.tileAtPixel(b.center.x, b.bottom + 2) === 3) {
          enemy.dir *= -1;
        }
      } else if (enemy.kind === 'drone') {
        const t = this.time.now * 0.0015 + enemy.phase;
        const targetX = enemy.baseX + Math.sin(t) * [20, 38, 13, 26][this.levelIndex];
        const targetY = enemy.baseY + Math.sin(t * (this.levelIndex === 2 ? 0.8 : 1.7)) * [9, 5, 16, 20][this.levelIndex];
        b.setVelocityX((targetX - enemy.sprite.x) * 4);
        b.setVelocityY((targetY - enemy.sprite.y) * 4);
        enemy.sprite.setFlipX(this.player.x < enemy.sprite.x);
      } else if (enemy.kind === 'spitter') {
        enemy.sprite.setFlipX(this.player.x < enemy.sprite.x);
        enemy.shootTimer -= dt;
        if (enemy.shootTimer <= 0) {
          const dist = Phaser.Math.Distance.Between(enemy.sprite.x, enemy.sprite.y, this.player.x, this.player.y);
          if (dist < 300 && !this.dead) {
            enemy.shootTimer = [2.6, 2.2, 3.2, 2][this.levelIndex] + this.rng.next() * 1.2;
            enemy.charging = 0.28;
            enemy.sprite.setTexture(`spitter-${this.levelIndex}-2`);
            this.sfx('pound');
            this.time.delayedCall(160, () => {
              if (!enemy.alive) return;
              enemy.sprite.play(`spitter-${this.levelIndex}-idle`);
              this.spitterShoot(enemy);
            });
          } else {
            enemy.shootTimer = 0.8;
          }
        }
      }
    }
  }

  private spitterShoot(enemy: Enemy): void {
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

  private updateProjectiles(_dt: number): void {
    for (const obj of this.projectileGroup.getChildren()) {
      const spr = obj as Phaser.Physics.Arcade.Sprite;
      if (!spr.active) continue;
      if (spr.y > this.level.height * TILE + 40 || spr.x < -40 || spr.x > this.level.width * TILE + 40) {
        spr.destroy();
      }
    }
  }

  private updateCrumble(dt: number): void {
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

  private updatePickups(): void {
    const interacting = this.keys.e.isDown || padState.interact || touchState.interact;
    const pressed = (interacting && !this.interactWas) || this.interactQueued;
    this.interactQueued = false;
    this.interactWas = interacting;
    this.interactionHint.setText('');
    this.drawPassages(pressed);
    this.clueArt.clear();
    for (const enemy of this.enemies) if(enemy.alive && enemy.kind==='guardian' && Math.abs(enemy.sprite.x-this.player.x)<180) {
      for(let i=0;i<3;i++) this.clueArt.fillStyle(i<(enemy.hp??3)?0xd4dfb6:0x3e555d,.9).fillRect(enemy.sprite.x-7+i*6,enemy.sprite.y-48,4,2);
    }
    for (const sw of this.switchSprites) {
      const progress = this.vaultProgress.get(sw.id) ?? 0;
      sw.sprite.setTexture(sw.ordinal < progress ? 'lantern-on' : 'lantern-off');
      sw.sprite.setTint(sw.ordinal === progress ? 0xffe2aa : 0x7fa5b0);
      if (sw.ordinal === progress) {
        const r = 9 + Math.sin(this.elapsed * 3) * 2;
        this.clueArt.lineStyle(1, 0xe2bf78, .55).strokeCircle(sw.sprite.x, sw.sprite.y - 12, r);
      }
      if (progress === 3) continue;
      if (Math.abs(sw.sprite.x - this.player.x) < 26 && Math.abs(sw.sprite.y - this.player.y + 12) < 25) {
        this.interactionHint.setText(t('collect.switch', { n: progress + 1 }));
        if (pressed) {
          const next = sw.ordinal === progress ? progress + 1 : 0;
          this.vaultProgress.set(sw.id, next);
          this.sfx(next ? 'checkpoint' : 'uiBack');
          this.ringFx(sw.sprite.x, sw.sprite.y, next ? 0xf5d393 : 0xbb6258, 0.6);
          if (next === 3) bus.emit('toast', { key: 'collect.unlocked', duration: 3200 });
        }
      }
    }
    for (const p of this.pickups) {
      if (p.collected) continue;
      if (p.kind === 'memory' || p.kind === 'relic') {
        const near = Math.abs(p.sprite.x - this.player.x) < 95 && Math.abs(p.sprite.y - this.player.y + 12) < 70;
        p.sprite.setAlpha(near ? 1 : 0.12);
        p.glow.setAlpha(near ? 0.35 : 0.04);
        if (near && p.kind === 'relic') {
          for (let i = 0; i < 7; i++) {
            const a = this.elapsed * .7 + i * Math.PI * 2 / 7;
            this.clueArt.fillStyle(0xb6d3e5, .65).fillCircle(p.sprite.x + Math.cos(a) * 21, p.sprite.y + Math.sin(a) * 11, 1);
          }
          const next = this.switchSprites.find(s => s.id === p.id && s.ordinal === (this.vaultProgress.get(p.id) ?? 0));
          if (next) for (let i=0;i<8;i++) {
            const q = (i / 8 + this.elapsed * .18) % 1;
            this.clueArt.fillStyle(0xd1b983, .35).fillCircle(Phaser.Math.Linear(p.sprite.x,next.sprite.x,q),Phaser.Math.Linear(p.sprite.y,next.sprite.y-12,q)-Math.sin(q*Math.PI)*20,1);
          }
        }
      }
      const nearby = Math.abs(p.sprite.x - this.player.x) < 20 && Math.abs(p.sprite.y - (this.player.y - 10)) < 26;
      if (p.kind === 'memory') {
        p.resonance = nearby && interacting && this.player.onGround ? Math.min(1.4, p.resonance + 1 / 60) : 0;
        if (nearby) this.interactionHint.setText(t('collect.resonate', { n: Math.floor(p.resonance / 1.4 * 100) }));
        p.glow.setScale(0.6 + p.resonance * 0.3);
        if (p.resonance < 1.4) continue;
      }
      if (p.kind === 'relic' && (this.vaultProgress.get(p.id) ?? 0) < 3) {
        if (nearby) this.interactionHint.setText(t('collect.locked'));
        continue;
      }
      if (p.kind === 'relic') {
        p.resonance = nearby && interacting ? Math.min(1.2, p.resonance + 1 / 60) : 0;
        if (nearby) this.interactionHint.setText(t('collect.relic', { n: Math.floor(p.resonance / 1.2 * 100) }));
        this.clueArt.lineStyle(1.5, 0xcce8ed, .8).beginPath().arc(p.sprite.x,p.sprite.y,20,-Math.PI/2,-Math.PI/2+p.resonance/1.2*Math.PI*2).strokePath();
        if (p.resonance < 1.2) continue;
      }
      if (p.kind === 'seal' && nearby) {
        this.interactionHint.setText(t('collect.seal'));
        if (!pressed) continue;
      }
      if (Math.abs(p.sprite.x - this.player.x) < 16 && Math.abs(p.sprite.y - (this.player.y - 10)) < 22) {
        p.collected = true;
        if (p.kind === 'fragment') {
          if (!state.journal.fragments.includes(p.id)) state.journal.fragments.push(p.id);
          const memory = p.id.slice(9).replace(/:(main|upper|depths)$/, '');
          const n = state.journal.fragments.filter(id => id.startsWith(`fragment:${memory}:`)).length;
          if (n === 3 && !state.journal.collected.includes(memory)) {
            collect('memory', memory); this.fragments++;
            const ordinal = LEVELS[this.levelIndex].entities.filter(e => e.type === 'memory').findIndex(e => e.id === memory);
            bus.emit('toast', { key: 'collect.restored', vars: { name: t(`memory.${this.levelIndex * 3 + ordinal}.name`) }, teal: true, duration: 4800 });
            this.collectionFx('memory', p.sprite.x, p.sprite.y, collectibleTexture(memory));
          } else bus.emit('toast', { key: 'collect.fragment', vars: { n }, teal: true, duration: 3000 });
          checkAchievements();
        } else collect(p.kind, p.id);
        if (['fragment', 'relic', 'seal'].includes(p.kind)) this.collectionFx(p.kind, p.sprite.x, p.sprite.y, p.sprite.texture.key);
        if (p.kind === 'shard') {
          this.shards += 1;
          this.sfx('shard');
          this.sparks(p.sprite.x, p.sprite.y, 5, 0xffd9a3);
        } else if (p.kind === 'fragment') {
          this.sfx('fragment');
          this.sparks(p.sprite.x,p.sprite.y,12,0xa5d9d3);
        } else if (p.kind === 'memory') {
          this.fragments += 1;
          this.sfx('fragment');
          this.ringFx(p.sprite.x, p.sprite.y, 0x82aca2, 0.9);
          this.sparks(p.sprite.x, p.sprite.y, 16, 0x9fd8cc);
          this.cameras.main.flash(160, 110, 170, 160);
          bus.emit('toast', { key: 'toast.fragment', vars: { n: this.fragments }, teal: true, duration: 2600 });
        } else if (p.kind === 'heart') {
          this.hearts += 1;
          this.maxHp = Math.min(5, this.maxHp + 1);
          this.hp = this.maxHp;
          this.sfx('powerup');
          this.ringFx(p.sprite.x, p.sprite.y, 0xffc27a, 1);
          this.sparks(p.sprite.x, p.sprite.y, 22, 0xffd9a3);
          bus.emit('toast', { key: 'toast.emberHeart' });
        } else if (p.kind === 'relic') {
          this.sfx('fragment');
          this.ringFx(p.sprite.x, p.sprite.y, 0xa6cced, 1);
          bus.emit('toast', { key: 'journal.relicFound', teal: true });
        } else if (p.kind === 'attack') {
          this.attackAmmo = ATTACK_AMMO;
          this.sfx('powerup');
          bus.emit('toast', { key: 'power.attackFound', duration: 3600 });
        } else if (p.kind === 'seal') {
          this.sealRecovered = true;
          this.sfx('victory');
          bus.emit('toast', { key: 'collect.sealFound', duration: 4500, teal: true });
        } else if (p.kind === 'invincible') {
          this.shieldTime = INVINCIBLE_SECONDS;
          this.sfx('powerup');
          this.ringFx(this.player.x, this.player.y - 12, 0xa1ead3, 1);
          bus.emit('toast', { key: 'power.shieldFound', duration: 3000 });
        }
        p.glow.destroy();
        p.sprite.destroy();
        this.emitHud();
      }
    }
  }

  private updateCheckpoints(): void {
    for (const c of this.checkpoints) {
      if (c.active) continue;
      if (Math.abs(c.x - this.player.x) < 24 && Math.abs(c.y - 20 - (this.player.y - 10)) < 44) {
        c.active = true;
        c.sprite.setTexture('lantern-on');
        c.glow.setVisible(true);
        this.tweens.add({
          targets: c.glow,
          alpha: { from: 0.2, to: 0.7 },
          scale: { from: 0.7, to: 1.15 },
          duration: 1300,
          yoyo: true,
          repeat: -1,
        });
        this.respawnPos = { x: c.x, y: c.y };
        this.hp = this.maxHp;
        this.sfx('checkpoint');
        this.sparks(c.x, c.y - 24, 14, 0xffd9a3);
        this.ringFx(c.x, c.y - 20, 0xffc27a, 0.8);
        bus.emit('toast', { key: 'toast.checkpoint' });
        this.emitHud();
      }
    }
  }

  private updateGoal(): void {
    if (!this.goalSprite || this.levelComplete) return;
    const dist = Phaser.Math.Distance.Between(
      this.player.x,
      this.player.y - 16,
      this.goalSprite.x,
      this.goalSprite.y - 40,
    );
    if (dist > 58) return;
    if (this.boss?.dead && !this.sealRecovered) {
      if (this.sealedToastTimer <= 0) { this.sealedToastTimer = 3; bus.emit('toast', { key: 'collect.sealDrop' }); }
      return;
    }
    if (this.boss && !this.boss.dead) {
      if (this.sealedToastTimer <= 0) {
        this.sealedToastTimer = 2.5;
        bus.emit('toast', { key: 'toast.sealed' });
      }
      return;
    }
    this.completeLevel();
  }

  private completeLevel(): void {
    if (this.levelComplete) return;
    this.levelComplete = true;
    this.frozen = true;
    this.player.body.setVelocity(0, 0);
    this.player.update(0, {
      left: false,
      right: false,
      down: false,
      jumpDown: false,
      jumpPressed: false,
      jumpReleased: false,
      run: false,
    }, true);
    this.player.play('rook-idle');
    this.sfx('victory');
    this.cameras.main.flash(400, 255, 220, 160);
    this.shake(0.008, 700);
    if (this.goalSprite) this.goalSprite.setTexture('beacon-on');
    this.goalGlow?.setVisible(true);
    this.goalGlow?.setAlpha(0.7);
    this.sparks(this.goalSprite?.x ?? this.player.x, (this.goalSprite?.y ?? this.player.y) - 70, 32, 0xffd9a3);
    this.time.delayedCall(300, () => this.ringFx(this.player.x, this.player.y - 16, 0xffd9a3, 1.2));

    const stats = {
      time: this.elapsed,
      shards: this.shards,
      fragments: this.fragments,
      deaths: this.deaths,
    };
    const { newBest, unlockedNext } = markCleared(this.levelIndex, stats);
    if (this.deaths === 0 && this.damageTaken === 0) state.journal.flawless = true;
    if (this.deaths === 0 && this.elapsed <= 360 && !state.journal.quickChapters.includes(this.levelIndex)) state.journal.quickChapters.push(this.levelIndex);
    checkAchievements();
    bus.emit('hud:hide');
    this.time.delayedCall(1500, () => {
      bus.emit('level:complete', {
        ...stats,
        index: this.levelIndex,
        newBest,
        unlockedNext,
        last: this.levelIndex === LEVELS.length - 1,
      });
    });
  }

  private updateBoss(dt: number): void {
    if (!this.boss) return;
    if (!this.bossStarted && this.level.bossArena && this.player.x > this.level.bossArena.x1 * TILE + 8) {
      discover(`boss${this.levelIndex}`);
      this.boss.startFight();
    }
    if (this.bossStarted) this.boss.update(dt);
  }

  private checkFallen(): void {
    if (this.player.y > this.level.height * TILE + 80) {
      this.die('fall');
    }
  }

  private updateParallax(): void {
    const cam = this.cameras.main;
    this.bgFar.tilePositionX = cam.scrollX * 0.06;
    this.bgFar.tilePositionY = cam.scrollY * 0.04;
    this.bgMid.tilePositionX = cam.scrollX * 0.16;
    this.bgMid.tilePositionY = cam.scrollY * 0.08;
    this.bgNear.tilePositionX = cam.scrollX * 0.34;
    this.bgNear.tilePositionY = cam.scrollY * 0.16;
    this.bgFog.tilePositionX = cam.scrollX * 0.22 + this.time.now * 0.004;
    this.bgFore.tilePositionX = cam.scrollX * 1.12 + this.time.now * 0.003;
  }

  private updateCameraLook(input: InputState): void {
    const cam = this.cameras.main;
    const target = (input.right ? 1 : 0) - (input.left ? 1 : 0);
    const current = cam.followOffset.x;
    cam.setFollowOffset(Phaser.Math.Linear(current, -target * 26, 0.04), 0);
  }

  private emitHud(): void {
    bus.emit('hud', {
      hp: this.hp,
      maxHp: this.maxHp,
      shards: this.shards,
      fragments: this.fragments,
      progress: Phaser.Math.Clamp(this.player ? this.player.x / (this.level.width * TILE) : 0, 0, 1),
      index: this.levelIndex,
      time: this.elapsed,
      deaths: this.deaths,
      attackAmmo: this.attackAmmo,
      shieldTime: this.shieldTime,
    });
  }

  private updatePowers(dt: number, firing: boolean): void {
    this.shieldTime = Math.max(0, this.shieldTime - dt);
    this.attackCooldown = Math.max(0, this.attackCooldown - dt);
    if (this.shieldTime > 0) {
      this.player.sprite.setTint(0xbfffe3);
      if (!state.settings.reducedMotion && Math.floor(this.elapsed * 12) !== Math.floor((this.elapsed - dt) * 12)) {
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
      if (enemy.alive && Math.abs(enemy.sprite.x - this.player.x) < 190 && Math.abs(enemy.sprite.y - this.player.y) < 130) discover(enemy.kind);
    }
  }

  pauseGame(): void {
    if (this.levelComplete) return;
    if (!this.scene.isPaused()) {
      this.scene.pause();
      bus.emit('game:pause', { index: this.levelIndex });
    }
  }

  canStand(x: number, feet: number): boolean {
    return !this.tileLayer.getTilesWithinWorldXY(x - 6, feet - 23, 12, 11).some(tile => tile.collides);
  }

  clearPlatformDrop(): void {
    this.droppedPlatforms.clear();
  }

  dropThroughPlatform(): boolean {
    const body = this.player.body;
    const platforms = [
      ...this.oneWayObjects.map(p => p.body as Phaser.Physics.Arcade.StaticBody),
      ...this.movingPlatforms.map(p => p.body as Phaser.Physics.Arcade.Body),
      ...this.crumbleObjects.map(p => p.body),
    ].filter(p => p.enable && !this.droppedPlatforms.has(p) &&
      body.right > p.left && body.left < p.right && Math.abs(body.bottom - p.top) <= 5);
    if (!platforms.length) return false;
    // Ignore only the supporting surfaces until the entire player clears them.
    // Lower platforms, terrain, hazards and enemy collisions stay active.
    platforms.forEach(p => this.droppedPlatforms.add(p));
    body.blocked.down = false;
    body.touching.down = false;
    body.setVelocityY(Math.max(110, ...platforms.map(p => 'velocity' in p ? p.velocity.y + 90 : 110)));
    this.dust(this.player.x, this.player.y, 4, 0.6);
    return true;
  }

  private areaName(area: Area): string {
    return t(area === 'main' ? 'area.main' : `area.${this.levelIndex}.${area}`);
  }

  private drawPassages(pressed: boolean): void {
    this.passageArt.clear();
    for (const gate of this.level.passages) {
      const x = gate.x * TILE + 8, y = (gate.y + 1) * TILE;
      const g = this.passageArt, hue = gate.to === 'upper' ? 0xc6b88c : 0x8bbdc6;
      g.fillStyle(0x0b1b23,.92).fillRoundedRect(x-15,y-40,30,40,14);
      g.lineStyle(2,hue,.8).strokeRoundedRect(x-15,y-40,30,40,14);
      g.lineStyle(1,hue,.25).strokeRoundedRect(x-20,y-45,40,45,18);
      for(let i=0;i<5;i++){
        const a=this.elapsed*.6+i*Math.PI*2/5;
        g.fillStyle(hue,.75).fillCircle(x+Math.cos(a)*10,y-20+Math.sin(a)*13,1);
      }
      g.lineStyle(1,hue,.8);
      const dy=gate.to==='upper'?-5:5;
      g.lineBetween(x-4,y-21,x,y-21+dy);g.lineBetween(x,y-21+dy,x+4,y-21);
      if (Math.abs(this.player.x-x)<26 && Math.abs(this.player.y-y)<30) {
        this.interactionHint.setText(t('area.enter',{name:this.areaName(gate.to)}));
        if(pressed && !this.travelling) this.travel(gate);
      }
    }
  }

  private travel(gate: Passage): void {
    if(this.dead || this.levelComplete || this.travelling) return;
    this.travelling=true;this.frozen=true;resetTouch();
    this.player.body.setVelocity(0,0);
    const previous=this.expedition;
    const vaults=new Map(previous?.vaults ?? []);
    for(const [id,n] of this.vaultProgress) vaults.set(id,n);
    const expedition: Expedition = {
      taken:[...new Set([...(previous?.taken ?? []),...this.pickups.filter(p=>p.collected).map(p=>p.id)])],
      defeated:[...new Set([...(previous?.defeated ?? []),...this.enemies.filter(e=>!e.alive && e.spawnId).map(e=>e.spawnId!)])],
      vaults:[...vaults],bossDefeated:this.bossDefeated,sealRecovered:this.sealRecovered,
      hp:this.hp,maxHp:this.maxHp,hearts:this.hearts,shards:this.shards,fragments:this.fragments,
      deaths:this.deaths,elapsed:this.elapsed,attackAmmo:this.attackAmmo,shieldTime:this.shieldTime,damage:this.damageTaken,
    };
    this.cameras.main.fadeOut(260,5,12,17);
    this.time.delayedCall(270,()=>this.scene.restart({levelIndex:this.levelIndex,area:gate.to,entry:gate.entry,expedition}));
  }

  private collectionFx(kind: string, x: number, y: number, texture = ''): void {
    const reduced = state.settings.reducedMotion;
    const color = kind === 'memory' ? 0x9fe5d8 : kind === 'relic' ? 0xa9c9ff : 0xffd384;
    const count = reduced ? 5 : kind === 'seal' ? 24 : 16;
    for (let i = 0; i < count; i++) {
      const angle = i / count * Math.PI * 2;
      const texture = kind === 'memory' ? 'fx-glow-sm' : kind === 'relic' ? 'fx-debris-0' : 'fx-spark';
      const img = this.add.image(x, y, texture).setTint(color).setDepth(35).setScale(kind === 'memory' ? 0.18 : 1);
      const radius = kind === 'seal' ? 70 : 40;
      this.tweens.add({ targets: img, x: x + Math.cos(angle) * radius, y: kind === 'memory' ? y - 55 - i * 2 : y + Math.sin(angle) * radius,
        angle: kind === 'relic' ? 270 : 0, alpha: 0, duration: reduced ? 350 : 950 + i * 22, ease: 'Cubic.easeOut', onComplete: () => img.destroy() });
    }
    this.ringFx(x, y, color, kind === 'seal' ? 2 : 1);
    if (kind === 'seal' || kind === 'relic' || kind === 'memory') {
      const emblem = this.add.image(x,y,texture || `artifact-seal-${this.levelIndex}`).setDepth(36).setScale(.8);
      this.tweens.add({targets:emblem,y:y-40,scale:1.6,duration:650,ease:'Back.easeOut',onComplete:()=>{
        this.tweens.add({targets:emblem,x:this.player.x,y:this.player.y-20,scale:.15,alpha:0,delay:250,duration:550,onComplete:()=>emblem.destroy()});
      }});
      for (let i=0;i<(reduced?3:12);i++) {
        const angle=i*Math.PI*2/12;
        const mote=this.add.image(x+Math.cos(angle)*50,y+Math.sin(angle)*30,'fx-glow-sm').setTint(color).setScale(.18).setDepth(35);
        this.tweens.add({targets:mote,x,y:y-40,scale:.03,alpha:0,delay:300+i*25,duration:700,ease:'Sine.easeIn',onComplete:()=>mote.destroy()});
      }
      if(kind==='seal') for(let i=0;i<3;i++) this.time.delayedCall(i*180,()=>this.ringFx(x,y-20,color,1+i*.45));
    }
    const title = this.add.text(x, y - 24, t(`journal.${kind}`), { fontSize: '12px', color: '#fff2ce', stroke: '#101820', strokeThickness: 3 }).setOrigin(0.5).setDepth(40);
    this.tweens.add({ targets: title, y: y - 65, alpha: 0, delay: 400, duration: 1500, onComplete: () => title.destroy() });
  }

  resumeGame(): void {
    if (this.scene.isPaused()) {
      this.accumulator = 0;
      this.input.keyboard?.resetKeys();
      this.pendingInput.jumpPressed = false;
      this.pendingInput.jumpReleased = false;
      this.pendingInput.dropPressed = false;
      this.pendingInput.down = false;
      this.pendingInput.attack = false;
      this.interactQueued = false;
      this.interactWas = false;
      resetTouch();
      this.scene.resume();
      bus.emit('game:resume');
    }
  }
}
