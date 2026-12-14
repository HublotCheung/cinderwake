// © 2026 Hublot_Cheung · Non-commercial study and collaborative development only.
import type { Pickup, Expedition, Checkpoint, Crumble } from './types';
import * as effects from './builders/effects';
import * as entities from './builders/entities';
import * as pickups from './builders/pickups';
import * as simulation from './builders/simulation';
import * as world from './builders/world';
import Phaser from 'phaser';
import { THEMES,Theme } from '../../art/palette';
import { computeDamage } from '../../combat/damage';
import { Rng } from '../../core/rng';
import { EnemyView as Enemy } from '../../entities/enemies/EnemyView';
import { InputAggregator,consumeEdges,queueInput } from '../../input/aggregator';
import { sampleGamepad } from '../../input/gamepad';
import { KeyboardAdapter,keyboardBindings } from '../../input/keyboard';
import { touchAdapter } from '../../input/touch';
import { emptyInput } from '../../input/types';
import { audio } from '../audio';
import { Boss } from '../Boss';
import { bus } from '../bus';
import {
COMBAT,
DEPTH,
SIMULATION,
TILE,
VIEW_H,
VIEW_W
} from '../config';
import { padState } from '../controller';
import { explore } from '../exploration';
import { EntitySpawn,LEVELS } from '../levels';
import { InputState,Player } from '../Player';
import { checkAchievements,discover,recordBoss } from '../progression';
import { markCleared,state } from '../state';
import { CHAPTER_MAPS,type Area,type Passage,type Room } from '../submaps';
import { resetTouch,touchState } from '../touch';

export class GameScene extends Phaser.Scene {
  private simulationContext!: simulation.SimulationContext;
  private bindSimulation(): void {
    const host = this;
    this.simulationContext = {
      get attackAmmo() { return host.attackAmmo; }, set attackAmmo(value: GameScene['attackAmmo']) { host.attackAmmo = value; },
      get attackCooldown() { return host.attackCooldown; }, set attackCooldown(value: GameScene['attackCooldown']) { host.attackCooldown = value; },
      get crumbleObjects() { return host.crumbleObjects; }, set crumbleObjects(value: GameScene['crumbleObjects']) { host.crumbleObjects = value; },
      get dead() { return host.dead; }, set dead(value: GameScene['dead']) { host.dead = value; },
      get debrisEmitter() { return host.debrisEmitter; }, set debrisEmitter(value: GameScene['debrisEmitter']) { host.debrisEmitter = value; },
      defeatEnemy: host.defeatEnemy.bind(host),
      dust: host.dust.bind(host),
      get elapsed() { return host.elapsed; }, set elapsed(value: GameScene['elapsed']) { host.elapsed = value; },
      emitHud: host.emitHud.bind(host),
      get enemies() { return host.enemies; }, set enemies(value: GameScene['enemies']) { host.enemies = value; },
      hitstop: host.hitstop.bind(host),
      hurt: host.hurt.bind(host),
      get level() { return host.level; }, set level(value: GameScene['level']) { host.level = value; },
      get levelIndex() { return host.levelIndex; }, set levelIndex(value: GameScene['levelIndex']) { host.levelIndex = value; },
      get movingPlatforms() { return host.movingPlatforms; }, set movingPlatforms(value: GameScene['movingPlatforms']) { host.movingPlatforms = value; },
      get movingRanges() { return host.movingRanges; }, set movingRanges(value: GameScene['movingRanges']) { host.movingRanges = value; },
      get physics() { return host.physics; }, set physics(value: Phaser.Scene['physics']) { host.physics = value; },
      get platformGlows() { return host.platformGlows; }, set platformGlows(value: GameScene['platformGlows']) { host.platformGlows = value; },
      get player() { return host.player; }, set player(value: GameScene['player']) { host.player = value; },
      get playerShots() { return host.playerShots; }, set playerShots(value: GameScene['playerShots']) { host.playerShots = value; },
      get projectileGroup() { return host.projectileGroup; }, set projectileGroup(value: GameScene['projectileGroup']) { host.projectileGroup = value; },
      ringFx: host.ringFx.bind(host),
      get rng() { return host.rng; }, set rng(value: GameScene['rng']) { host.rng = value; },
      sfx: host.sfx.bind(host),
      shake: host.shake.bind(host),
      get shards() { return host.shards; }, set shards(value: GameScene['shards']) { host.shards = value; },
      get shieldTime() { return host.shieldTime; }, set shieldTime(value: GameScene['shieldTime']) { host.shieldTime = value; },
      solidAtPixel: host.solidAtPixel.bind(host),
      sparks: host.sparks.bind(host),
      spawnPickup: host.spawnPickup.bind(host),
      spitterShoot: host.spitterShoot.bind(host),
      squash: host.squash.bind(host),
      tileAtPixel: host.tileAtPixel.bind(host),
      get time() { return host.time; }, set time(value: Phaser.Scene['time']) { host.time = value; },
      get tweens() { return host.tweens; }, set tweens(value: Phaser.Scene['tweens']) { host.tweens = value; },
    };
  }

  private worldContext!: world.WorldContext;
  private bindWorld(): void {
    const host = this;
    this.worldContext = {
      get add() { return host.add; }, set add(value: Phaser.Scene['add']) { host.add = value; },
      get area() { return host.area; }, set area(value: GameScene['area']) { host.area = value; },
      get bgFar() { return host.bgFar; }, set bgFar(value: GameScene['bgFar']) { host.bgFar = value; },
      get bgFog() { return host.bgFog; }, set bgFog(value: GameScene['bgFog']) { host.bgFog = value; },
      get bgFore() { return host.bgFore; }, set bgFore(value: GameScene['bgFore']) { host.bgFore = value; },
      get bgMid() { return host.bgMid; }, set bgMid(value: GameScene['bgMid']) { host.bgMid = value; },
      get bgNear() { return host.bgNear; }, set bgNear(value: GameScene['bgNear']) { host.bgNear = value; },
      get cameras() { return host.cameras; }, set cameras(value: Phaser.Scene['cameras']) { host.cameras = value; },
      get crumbleObjects() { return host.crumbleObjects; }, set crumbleObjects(value: GameScene['crumbleObjects']) { host.crumbleObjects = value; },
      groundTopAt: host.groundTopAt.bind(host),
      isSolid: host.isSolid.bind(host),
      get level() { return host.level; }, set level(value: GameScene['level']) { host.level = value; },
      get levelIndex() { return host.levelIndex; }, set levelIndex(value: GameScene['levelIndex']) { host.levelIndex = value; },
      get make() { return host.make; }, set make(value: Phaser.Scene['make']) { host.make = value; },
      get movingPlatforms() { return host.movingPlatforms; }, set movingPlatforms(value: GameScene['movingPlatforms']) { host.movingPlatforms = value; },
      get movingRanges() { return host.movingRanges; }, set movingRanges(value: GameScene['movingRanges']) { host.movingRanges = value; },
      get oneWayObjects() { return host.oneWayObjects; }, set oneWayObjects(value: GameScene['oneWayObjects']) { host.oneWayObjects = value; },
      get physics() { return host.physics; }, set physics(value: Phaser.Scene['physics']) { host.physics = value; },
      get platformGlows() { return host.platformGlows; }, set platformGlows(value: GameScene['platformGlows']) { host.platformGlows = value; },
      get reactiveDecor() { return host.reactiveDecor; }, set reactiveDecor(value: GameScene['reactiveDecor']) { host.reactiveDecor = value; },
      get textures() { return host.textures; }, set textures(value: Phaser.Scene['textures']) { host.textures = value; },
      get theme() { return host.theme; }, set theme(value: GameScene['theme']) { host.theme = value; },
      tileAtPixel: host.tileAtPixel.bind(host),
      get tileLayer() { return host.tileLayer; }, set tileLayer(value: GameScene['tileLayer']) { host.tileLayer = value; },
      get time() { return host.time; }, set time(value: Phaser.Scene['time']) { host.time = value; },
    };
  }
  private entitiesContext!: entities.EntitiesContext;
  private bindEntities(): void {
    const host = this;
    this.entitiesContext = {
      engine: this,
      createBoss: (x, y, x1, x2) => new Boss(this, x, y, x1, x2),
      get add() { return host.add; }, set add(value: Phaser.Scene['add']) { host.add = value; },
      get area() { return host.area; }, set area(value: GameScene['area']) { host.area = value; },
      get boss() { return host.boss; }, set boss(value: GameScene['boss']) { host.boss = value; },
      get bossDefeated() { return host.bossDefeated; }, set bossDefeated(value: GameScene['bossDefeated']) { host.bossDefeated = value; },
      get capsuleGroup() { return host.capsuleGroup; }, set capsuleGroup(value: GameScene['capsuleGroup']) { host.capsuleGroup = value; },
      get checkpoints() { return host.checkpoints; }, set checkpoints(value: GameScene['checkpoints']) { host.checkpoints = value; },
      get crateGroup() { return host.crateGroup; }, set crateGroup(value: GameScene['crateGroup']) { host.crateGroup = value; },
      die: host.die.bind(host),
      get enemies() { return host.enemies; }, set enemies(value: GameScene['enemies']) { host.enemies = value; },
      get enemyGroup() { return host.enemyGroup; }, set enemyGroup(value: GameScene['enemyGroup']) { host.enemyGroup = value; },
      get expedition() { return host.expedition; }, set expedition(value: GameScene['expedition']) { host.expedition = value; },
      get goalGlow() { return host.goalGlow; }, set goalGlow(value: GameScene['goalGlow']) { host.goalGlow = value; },
      get goalSprite() { return host.goalSprite; }, set goalSprite(value: GameScene['goalSprite']) { host.goalSprite = value; },
      get hazardZones() { return host.hazardZones; }, set hazardZones(value: GameScene['hazardZones']) { host.hazardZones = value; },
      hitstop: host.hitstop.bind(host),
      hurt: host.hurt.bind(host),
      get level() { return host.level; }, set level(value: GameScene['level']) { host.level = value; },
      get levelIndex() { return host.levelIndex; }, set levelIndex(value: GameScene['levelIndex']) { host.levelIndex = value; },
      get physics() { return host.physics; }, set physics(value: Phaser.Scene['physics']) { host.physics = value; },
      get pickups() { return host.pickups; }, set pickups(value: GameScene['pickups']) { host.pickups = value; },
      get player() { return host.player; }, set player(value: GameScene['player']) { host.player = value; },
      get playerShots() { return host.playerShots; }, set playerShots(value: GameScene['playerShots']) { host.playerShots = value; },
      get powerDrops() { return host.powerDrops; }, set powerDrops(value: GameScene['powerDrops']) { host.powerDrops = value; },
      ringFx: host.ringFx.bind(host),
      get rng() { return host.rng; }, set rng(value: GameScene['rng']) { host.rng = value; },
      get sealRecovered() { return host.sealRecovered; }, set sealRecovered(value: GameScene['sealRecovered']) { host.sealRecovered = value; },
      sparks: host.sparks.bind(host),
      spawnBoss: host.spawnBoss.bind(host),
      spawnCapsule: host.spawnCapsule.bind(host),
      spawnCheckpoint: host.spawnCheckpoint.bind(host),
      spawnCrate: host.spawnCrate.bind(host),
      spawnCrawler: host.spawnCrawler.bind(host),
      spawnDrone: host.spawnDrone.bind(host),
      spawnGoal: host.spawnGoal.bind(host),
      spawnGuardian: host.spawnGuardian.bind(host),
      spawnPickup: host.spawnPickup.bind(host),
      spawnSpitter: host.spawnSpitter.bind(host),
      get spikeZones() { return host.spikeZones; }, set spikeZones(value: GameScene['spikeZones']) { host.spikeZones = value; },
      get spikesVisual() { return host.spikesVisual; }, set spikesVisual(value: GameScene['spikesVisual']) { host.spikesVisual = value; },
      squash: host.squash.bind(host),
      get theme() { return host.theme; }, set theme(value: GameScene['theme']) { host.theme = value; },
      get time() { return host.time; }, set time(value: Phaser.Scene['time']) { host.time = value; },
      get tweens() { return host.tweens; }, set tweens(value: Phaser.Scene['tweens']) { host.tweens = value; },
    };
  }
  private effectsContext!: effects.EffectsContext;
  private bindEffects(): void {
    const host = this;
    this.effectsContext = {
      get add() { return host.add; }, set add(value: Phaser.Scene['add']) { host.add = value; },
      get children() { return host.children; }, set children(value: Phaser.Scene['children']) { host.children = value; },
      get debrisEmitter() { return host.debrisEmitter; }, set debrisEmitter(value: GameScene['debrisEmitter']) { host.debrisEmitter = value; },
      get dustEmitter() { return host.dustEmitter; }, set dustEmitter(value: GameScene['dustEmitter']) { host.dustEmitter = value; },
      get levelIndex() { return host.levelIndex; }, set levelIndex(value: GameScene['levelIndex']) { host.levelIndex = value; },
      get player() { return host.player; }, set player(value: GameScene['player']) { host.player = value; },
      get poundEmitter() { return host.poundEmitter; }, set poundEmitter(value: GameScene['poundEmitter']) { host.poundEmitter = value; },
      ringFx: host.ringFx.bind(host),
      get sparkEmitter() { return host.sparkEmitter; }, set sparkEmitter(value: GameScene['sparkEmitter']) { host.sparkEmitter = value; },
      sparks: host.sparks.bind(host),
      get theme() { return host.theme; }, set theme(value: GameScene['theme']) { host.theme = value; },
      get time() { return host.time; }, set time(value: Phaser.Scene['time']) { host.time = value; },
      get tweens() { return host.tweens; }, set tweens(value: Phaser.Scene['tweens']) { host.tweens = value; },
    };
  }
  private pickupsContext!: pickups.PickupsContext;
  private bindPickups(): void {
    const host = this;
    this.pickupsContext = {
      areaName: host.areaName.bind(host),
      get attackAmmo() { return host.attackAmmo; }, set attackAmmo(value: GameScene['attackAmmo']) { host.attackAmmo = value; },
      get boss() { return host.boss; }, set boss(value: GameScene['boss']) { host.boss = value; },
      get cameras() { return host.cameras; }, set cameras(value: Phaser.Scene['cameras']) { host.cameras = value; },
      get checkpoints() { return host.checkpoints; }, set checkpoints(value: GameScene['checkpoints']) { host.checkpoints = value; },
      get clueArt() { return host.clueArt; }, set clueArt(value: GameScene['clueArt']) { host.clueArt = value; },
      collectionFx: host.collectionFx.bind(host),
      completeLevel: host.completeLevel.bind(host),
      drawPassages: host.drawPassages.bind(host),
      get elapsed() { return host.elapsed; }, set elapsed(value: GameScene['elapsed']) { host.elapsed = value; },
      emitHud: host.emitHud.bind(host),
      get enemies() { return host.enemies; }, set enemies(value: GameScene['enemies']) { host.enemies = value; },
      get fragments() { return host.fragments; }, set fragments(value: GameScene['fragments']) { host.fragments = value; },
      get goalSprite() { return host.goalSprite; }, set goalSprite(value: GameScene['goalSprite']) { host.goalSprite = value; },
      get hearts() { return host.hearts; }, set hearts(value: GameScene['hearts']) { host.hearts = value; },
      get hp() { return host.hp; }, set hp(value: GameScene['hp']) { host.hp = value; },
      get interactionHint() { return host.interactionHint; }, set interactionHint(value: GameScene['interactionHint']) { host.interactionHint = value; },
      get level() { return host.level; }, set level(value: GameScene['level']) { host.level = value; },
      get levelComplete() { return host.levelComplete; }, set levelComplete(value: GameScene['levelComplete']) { host.levelComplete = value; },
      get levelIndex() { return host.levelIndex; }, set levelIndex(value: GameScene['levelIndex']) { host.levelIndex = value; },
      get maxHp() { return host.maxHp; }, set maxHp(value: GameScene['maxHp']) { host.maxHp = value; },
      get passageArt() { return host.passageArt; }, set passageArt(value: GameScene['passageArt']) { host.passageArt = value; },
      get pendingInput() { return host.pendingInput; }, set pendingInput(value: GameScene['pendingInput']) { host.pendingInput = value; },
      get pickups() { return host.pickups; }, set pickups(value: GameScene['pickups']) { host.pickups = value; },
      get player() { return host.player; }, set player(value: GameScene['player']) { host.player = value; },
      get respawnPos() { return host.respawnPos; }, set respawnPos(value: GameScene['respawnPos']) { host.respawnPos = value; },
      ringFx: host.ringFx.bind(host),
      get sealRecovered() { return host.sealRecovered; }, set sealRecovered(value: GameScene['sealRecovered']) { host.sealRecovered = value; },
      get sealedToastTimer() { return host.sealedToastTimer; }, set sealedToastTimer(value: GameScene['sealedToastTimer']) { host.sealedToastTimer = value; },
      sfx: host.sfx.bind(host),
      get shards() { return host.shards; }, set shards(value: GameScene['shards']) { host.shards = value; },
      get shieldTime() { return host.shieldTime; }, set shieldTime(value: GameScene['shieldTime']) { host.shieldTime = value; },
      sparks: host.sparks.bind(host),
      get switchSprites() { return host.switchSprites; }, set switchSprites(value: GameScene['switchSprites']) { host.switchSprites = value; },
      travel: host.travel.bind(host),
      get travelling() { return host.travelling; }, set travelling(value: GameScene['travelling']) { host.travelling = value; },
      get tweens() { return host.tweens; }, set tweens(value: Phaser.Scene['tweens']) { host.tweens = value; },
      get vaultProgress() { return host.vaultProgress; }, set vaultProgress(value: GameScene['vaultProgress']) { host.vaultProgress = value; },
    };
  }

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
  private reactiveDecor: Phaser.GameObjects.Image[] = [];
  private powerDrops = 0;
  private playerShots!: Phaser.Physics.Arcade.Group;

  private keys!: Record<string, Phaser.Input.Keyboard.Key>;
  private inputAggregator = new InputAggregator();
  private keyboardAdapter = new KeyboardAdapter();
  private accumulator = 0;
  private pendingInput: InputState = emptyInput();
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
    this.inputAggregator.reset();
    this.keyboardAdapter.reset();
    touchAdapter.reset();
    this.pendingInput = emptyInput();
    if (this.expedition) {
      const s = this.expedition;
      this.hp=s.hp; this.maxHp=s.maxHp; this.hearts=s.hearts; this.shards=s.shards;
      this.fragments=s.fragments; this.deaths=s.deaths; this.elapsed=s.elapsed; this.attackAmmo=s.attackAmmo; this.shieldTime=s.shieldTime;
      this.bossDefeated=s.bossDefeated;
    }
    this.fragments = LEVELS[this.levelIndex].entities.filter(e => e.type === 'memory' && state.journal.collected.includes(e.id!)).length;
  }

  create(): void {
    this.bindSimulation();
    this.bindWorld();
    this.bindEntities();
    this.bindEffects();
    this.bindPickups();
    this.sealRecovered = this.expedition?.sealRecovered ?? false;
    this.vaultProgress.clear();
    for (const [id, n] of this.expedition?.vaults ?? []) this.vaultProgress.set(id, n);
    this.switchSprites = [];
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

    this.keys = this.input.keyboard!.addKeys(keyboardBindings) as Record<string, Phaser.Input.Keyboard.Key>;

    // Preserve taps that begin and end between rendered frames.
    const onKeyDown = (event: KeyboardEvent) => {
      this.keyboardAdapter.record(event.code, true, event.repeat,
        this.keys.down.isDown || this.keys.s.isDown || padState.down || touchState.down);
    };
    const onKeyUp = (event: KeyboardEvent) => {
      this.keyboardAdapter.record(event.code, false, false, false);
    };
    this.input.keyboard!.on('keydown', onKeyDown);
    this.input.keyboard!.on('keyup', onKeyUp);
    this.events.once('shutdown', () => {
      bus.emit('game:location', { chapter: this.levelIndex, area: this.area, x: 0, y: 0, active: false });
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

    private buildBackground(): void { return world.buildBackground.call(this.worldContext, ); }

  // ---------------- terrain ----------------

    private isSolid(x: number, y: number): boolean { return world.isSolid.call(this.worldContext, x, y); }

    private tileAtPixel(px: number, py: number): number { return world.tileAtPixel.call(this.worldContext, px, py); }

    private solidAtPixel(px: number, py: number): boolean { return world.solidAtPixel.call(this.worldContext, px, py); }

    private buildTerrain(): void { return world.buildTerrain.call(this.worldContext, ); }

  // ---------------- decor ----------------

    private buildDecor(): void { return world.buildDecor.call(this.worldContext, ); }

    private groundTopAt(tx: number): number { return world.groundTopAt.call(this.worldContext, tx); }

  // ---------------- platforms ----------------

    private buildOneWayAndMoving(): void { return world.buildOneWayAndMoving.call(this.worldContext, ); }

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

    private buildEntities(): void { return entities.buildEntities.call(this.entitiesContext, ); }

    private spawnGuardian(e: EntitySpawn, ordinal: number): void { return entities.spawnGuardian.call(this.entitiesContext, e, ordinal); }

    private spawnCrawler(e: EntitySpawn): void { return entities.spawnCrawler.call(this.entitiesContext, e); }

    private spawnDrone(e: EntitySpawn): void { return entities.spawnDrone.call(this.entitiesContext, e); }

    private spawnSpitter(e: EntitySpawn): void { return entities.spawnSpitter.call(this.entitiesContext, e); }

    private spawnCrate(e: EntitySpawn): void { return entities.spawnCrate.call(this.entitiesContext, e); }

    private spawnCapsule(e: EntitySpawn): void { return entities.spawnCapsule.call(this.entitiesContext, e); }

    private spawnPickup(kind: Pickup['kind'], tx: number, ty: number, id?: string): void { return entities.spawnPickup.call(this.entitiesContext, kind, tx, ty, id); }

    private spawnCheckpoint(e: EntitySpawn): void { return entities.spawnCheckpoint.call(this.entitiesContext, e); }

    private spawnGoal(e: EntitySpawn): void { return entities.spawnGoal.call(this.entitiesContext, e); }

    private spawnBoss(e: EntitySpawn): void { return entities.spawnBoss.call(this.entitiesContext, e); }

  // ---------------- fx ----------------

    private buildFx(): void { return effects.buildFx.call(this.effectsContext, ); }

    private buildAmbience(): void { return effects.buildAmbience.call(this.effectsContext, ); }

    private applyMotionSettings(): void { return effects.applyMotionSettings.call(this.effectsContext, ); }

  // ---------------- public fx API (also used by Boss) ----------------

  sfx(name: string): void {
    audio.sfx(name);
  }

  shake(intensity: number, duration: number): void {
    if (state.settings.shake && !state.settings.reducedMotion) {
      this.cameras.main.shake(duration, intensity);
    }
  }

    dust(x: number, y: number, count: number, scale = 1): void { return effects.dust.call(this.effectsContext, x, y, count, scale); }

    sparks(x: number, y: number, count: number, color = 0xffd9a3): void { return effects.sparks.call(this.effectsContext, x, y, count, color); }

    private burst(x: number, y: number, count: number, color: number): void { return effects.burst.call(this.effectsContext, x, y, count, color); }

    ringFx(x: number, y: number, tint: number, scale = 0.7): void { return effects.ringFx.call(this.effectsContext, x, y, tint, scale); }

    squash(obj: Phaser.GameObjects.Sprite, sx: number, sy: number): void { return effects.squash.call(this.effectsContext, obj, sx, sy); }

    hitstop(ms: number): void { return effects.hitstop.call(this.effectsContext, ms); }

    poundTrail(on: boolean): void { return effects.poundTrail.call(this.effectsContext, on); }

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
    const enemy = new Enemy(this, this.enemyGroup, 'crawler', this.levelIndex, spawnX - .5, arena.floor - 2, () => 0);
    enemy.body.setCollideWorldBounds(false);
    this.enemies.push(enemy);
    const spr = enemy.sprite;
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

    private touchCrumble(obj: Phaser.GameObjects.Image): void { return simulation.touchCrumble.call(this.simulationContext, obj); }

    private breakCrate(spr: Phaser.Physics.Arcade.Sprite): void { return simulation.breakCrate.call(this.simulationContext, spr); }

    private hitCapsule(spr: Phaser.Physics.Arcade.Sprite): void { return simulation.hitCapsule.call(this.simulationContext, spr); }

    private onEnemyOverlap(spr: Phaser.Physics.Arcade.Sprite): void { return simulation.onEnemyOverlap.call(this.simulationContext, spr); }

    private defeatEnemy(enemy: Enemy, stomped: boolean): void { return simulation.defeatEnemy.call(this.simulationContext, enemy, stomped); }

  hurt(amount: number, fromX: number): void {
    if (this.dead || this.levelComplete) return;
    const now = this.elapsed * 1000;
    const damage = computeDamage({
      hp: this.hp, x: this.player.x,
      iframes: now + Math.max(this.player.invuln, this.shieldTime) * 1000,
      invulnSource: this.shieldTime > 0 ? 'powerup' : 'hurt',
    }, { amount, sourceX: fromX, sourceY: this.player.y }, now);
    if (!damage.dealt) return;
    this.hp -= damage.dealt;
    this.damageTaken += damage.dealt;
    if (this.bossStarted) this.bossDamage += damage.dealt;
    this.emitHud();
    this.sfx('hurt');
    this.cameras.main.flash(120, 190, 70, 50);
    this.shake(0.008, 180);
    this.sparks(this.player.x, this.player.y - 12, 10, 0xff8a6a);
    if (damage.died) {
      this.die('hp');
      return;
    }
    this.player.hurtKnockback(fromX);
    this.player.invuln = COMBAT.campaignHurtIframes;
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
    this.player.invuln = COMBAT.respawnIframes;
    this.hp = this.maxHp;
    this.cameras.main.fadeIn(320, 0, 0, 0);
    this.ringFx(this.player.x, this.player.y - 10, 0xffc27a, 0.8);
    this.emitHud();
  }

  // ---------------- update ----------------

  update(time: number, delta: number): void {
    const dt = Math.min(delta, SIMULATION.maxDeltaMs) / 1000;

    if (this.scene.isPaused()) return;
    const input = this.readInput();
    this.pendingInput = queueInput(this.pendingInput, input);
    this.accumulator += dt;
    const step = SIMULATION.stepSeconds;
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
      this.updatePowers(step, this.pendingInput.attackHeld || this.pendingInput.attackPressed);
      this.updateEnemies(step);
      this.updateProjectiles(step);
      this.updateCrumble(step);
      this.updateBoss(step);
      }
      this.physics.world.update(time, step * 1000);
      this.physics.world.postUpdate();
      if (!this.dead && !this.levelComplete) {
      this.updatePickups();
      if (explore(this.levelIndex, this.player.x, this.player.y, this.area)) checkAchievements();
      this.updateCheckpoints();
      this.updateGoal();
      this.checkFallen();
      }
      consumeEdges(this.pendingInput);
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
    return this.inputAggregator.sample(
      this.keyboardAdapter.sample(this.keys), sampleGamepad(padState), touchAdapter.sample(touchState));
  }

    private updateMovingPlatforms(): void { return simulation.updateMovingPlatforms.call(this.simulationContext, ); }

    private updateEnemies(dt: number): void { return simulation.updateEnemies.call(this.simulationContext, dt); }

    private spitterShoot(enemy: Enemy): void { return simulation.spitterShoot.call(this.simulationContext, enemy); }

    private updateProjectiles(_dt: number): void { return simulation.updateProjectiles.call(this.simulationContext, _dt); }

    private updateCrumble(dt: number): void { return simulation.updateCrumble.call(this.simulationContext, dt); }

    private updatePickups(): void { return pickups.updatePickups.call(this.pickupsContext, ); }

    private updateCheckpoints(): void { return pickups.updateCheckpoints.call(this.pickupsContext, ); }

    private updateGoal(): void { return pickups.updateGoal.call(this.pickupsContext, ); }

  private completeLevel(): void {
    if (this.levelComplete) return;
    this.levelComplete = true;
    this.frozen = true;
    this.player.body.setVelocity(0, 0);
    this.player.update(0, emptyInput(), true);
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

    private updateParallax(): void { return world.updateParallax.call(this.worldContext, ); }

  private updateCameraLook(input: InputState): void {
    const cam = this.cameras.main;
    const target = (input.right ? 1 : 0) - (input.left ? 1 : 0);
    const current = cam.followOffset.x;
    cam.setFollowOffset(Phaser.Math.Linear(current, -target * 26, 0.04), 0);
  }

  private emitHud(): void {
    bus.emit('game:location', {
      chapter: this.levelIndex, area: this.area,
      x: this.player?.x ?? 0, y: this.player?.y ?? 0, active: true,
    });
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

    private updatePowers(dt: number, firing: boolean): void { return simulation.updatePowers.call(this.simulationContext, dt, firing); }

  pauseGame(): void {
    if (this.levelComplete) return;
    if (!this.scene.isPaused()) {
      this.emitHud();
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

    private areaName(area: Area): string { return pickups.areaName.call(this.pickupsContext, area); }

    private drawPassages(pressed: boolean): void { return pickups.drawPassages.call(this.pickupsContext, pressed); }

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

    private collectionFx(kind: string, x: number, y: number, texture = ''): void { return effects.collectionFx.call(this.effectsContext, kind, x, y, texture); }

  resumeGame(): void {
    if (this.scene.isPaused()) {
      this.accumulator = 0;
      this.input.keyboard?.resetKeys();
      this.pendingInput = emptyInput();
      this.inputAggregator.reset();
      this.keyboardAdapter.reset();
      resetTouch();
      this.scene.resume();
      bus.emit('game:resume');
    }
  }
}
