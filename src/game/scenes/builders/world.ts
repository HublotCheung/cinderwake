// © 2026 Hublot_Cheung · Non-commercial study and collaborative development only.
import Phaser from 'phaser';
import { LevelThemeId } from '../../../art/palette';
import { CAMPAIGN, DEPTH, TILE, VIEW_H, VIEW_W, LIGHTING } from '../../config';
import { state } from '../../state';

import type { GameScene } from '../GameScene';

export function configureCamera(cam: Phaser.Cameras.Scene2D.Camera, player: Phaser.GameObjects.Sprite): void {
  cam.startFollow(player, true, CAMPAIGN.camera.followX, CAMPAIGN.camera.followY);
  cam.setDeadzone(CAMPAIGN.camera.deadzoneW, CAMPAIGN.camera.deadzoneH);
  cam.setFollowOffset(0, 0);
  cam.fadeIn(CAMPAIGN.camera.fadeInMs, 0, 0, 0);
}

const PLATFORM_TINT: Record<LevelThemeId, number> = {
  rust: 0xf3cfae,
  rail: 0xd8ebe8,
  marsh: 0xeadfb6,
  spire: 0xf0c0ac,
};

/** Scaffold steel per theme: [shaft, lit edge]. Supports are scenery only. */
const SUPPORT: Record<LevelThemeId, [number, number]> = {
  rust: [0x3b2a22, 0x9a6440],
  rail: [0x26373b, 0x7fa3a0],
  marsh: [0x2a3328, 0x7f9a62],
  spire: [0x3a282c, 0xa97070],
};
const MAX_SCAFFOLD_TILES = 9;

/** Give girders physical mass: a darker underside, poles down to the nearest
 * surface below each end, or short angled brackets when nothing is below. */
function drawSupports(ctx: WorldContext, g: Phaser.GameObjects.Graphics, x0: number, x1: number, y: number): void {
  const [shaft, edge] = SUPPORT[ctx.theme.id];
  const top = y * TILE + 12;
  g.fillStyle(shaft, 0.9).fillRect(x0 * TILE, top, (x1 - x0) * TILE, 2);
  for (const tx of [x0, x1 - 1]) {
    const px = tx * TILE + 7;
    let bottom = -1;
    for (let ty = y + 1; ty < Math.min(ctx.level.height, y + 1 + MAX_SCAFFOLD_TILES); ty++) {
      if (ctx.level.tiles[ty * ctx.level.width + tx] !== 0) { bottom = ty * TILE; break; }
    }
    if (bottom >= 0) {
      g.fillStyle(shaft, 0.92).fillRect(px, top, 2, bottom - top);
      g.fillStyle(edge, 0.55).fillRect(px, top, 1, bottom - top);
      for (let ry = top + 8; ry < bottom - 4; ry += 16) g.fillStyle(edge, 0.6).fillRect(px - 2, ry, 6, 1);
      g.fillStyle(edge, 0.8).fillRect(px - 2, top, 6, 2);
    } else {
      const dir = tx === x0 ? 1 : -1;
      for (let i = 0; i < 11; i++) {
        g.fillStyle(shaft, 0.9).fillRect(px + dir * i, top + i, 2, 1);
        if (i % 4 === 0) g.fillStyle(edge, 0.6).fillRect(px + dir * i, top + i, 1, 1);
      }
    }
  }
}

/** Explicit live view port; no cached scene snapshots or engine globals. */
export interface WorldContext {
  add: Phaser.Scene['add'];
  area: GameScene['area'];
  bgFar: GameScene['bgFar'];
  bgFog: GameScene['bgFog'];
  bgFore: GameScene['bgFore'];
  bgMid: GameScene['bgMid'];
  bgNear: GameScene['bgNear'];
  cameras: Phaser.Scene['cameras'];
  crumbleObjects: GameScene['crumbleObjects'];
  groundTopAt: GameScene['groundTopAt'];
  isSolid: GameScene['isSolid'];
  level: GameScene['level'];
  levelIndex: GameScene['levelIndex'];
  make: Phaser.Scene['make'];
  movingPlatforms: GameScene['movingPlatforms'];
  movingRanges: GameScene['movingRanges'];
  oneWayObjects: GameScene['oneWayObjects'];
  physics: Phaser.Scene['physics'];
  platformGlows: GameScene['platformGlows'];
  reactiveDecor: GameScene['reactiveDecor'];
  textures: Phaser.Scene['textures'];
  theme: GameScene['theme'];
  tileAtPixel: GameScene['tileAtPixel'];
  tileLayer: GameScene['tileLayer'];
  time: Phaser.Scene['time'];
}

export function buildBackground(this: WorldContext): void {
  const id = this.theme.id;
  this.add
    .image(0, 0, `bg-sky-${id}`)
    .setOrigin(0)
    .setScrollFactor(0)
    .setDepth(DEPTH.sky)
    .setDisplaySize(VIEW_W, VIEW_H);

  const layer = (key: string, depth: number): Phaser.GameObjects.TileSprite =>
    this.add.tileSprite(0, 0, VIEW_W, VIEW_H, key).setOrigin(0).setScrollFactor(0).setDepth(depth);

  this.bgFar = layer(`bg-far-${id}`, DEPTH.far);
  this.bgMid = layer(`bg-mid-${id}`, DEPTH.mid);
  this.bgNear = layer(`bg-near-${id}`, DEPTH.near);
  this.bgFar.setTint(LIGHTING.backgroundTint).setAlpha(LIGHTING.farAlpha);
  this.bgMid.setTint(LIGHTING.backgroundTint);
  this.bgNear.setTint(LIGHTING.backgroundTint).setAlpha(LIGHTING.nearAlpha);
  this.bgFog = this.add
    .tileSprite(0, VIEW_H - 120, VIEW_W, 120, `bg-fog-${id}`)
    .setOrigin(0)
    .setScrollFactor(0)
    .setDepth(DEPTH.fog)
    .setAlpha(0.7)
    .setBlendMode(Phaser.BlendModes.SCREEN);
  this.bgFore = this.add
    .tileSprite(0, VIEW_H - 34, VIEW_W, 34, `bg-fore-${id}`)
    .setOrigin(0)
    .setScrollFactor(0)
    .setDepth(DEPTH.foreground)
    .setAlpha(0.46);
  this.bgFore.tilePositionY = 86;

  // a shaft of dead light in the distance, with a fainter answering shaft
  if (this.theme.id !== 'rail') {
    this.add
      .image(VIEW_W * 0.68, 0, `ray-${id}`)
      .setOrigin(0.5, 0)
      .setScrollFactor(0)
      .setDepth(DEPTH.fog + 1)
      .setAlpha(0.35)
      .setBlendMode(Phaser.BlendModes.ADD);
    this.add
      .image(VIEW_W * 0.2, 0, `ray-${id}`)
      .setOrigin(0.5, 0)
      .setFlipX(true)
      .setScale(0.7, 1.1)
      .setScrollFactor(0)
      .setDepth(DEPTH.fog + 1)
      .setAlpha(0.16)
      .setBlendMode(Phaser.BlendModes.ADD);
  }
  if (this.area !== 'main') {
    this.bgFar.setTint(this.area === 'depths' ? 0x7b96a5 : 0xc4d4bc);
    this.bgMid.setAlpha(this.area === 'depths' ? 0.35 : 0.65);
    const arches = this.add.graphics().setDepth(DEPTH.decor - 2);
    const w = this.level.width * TILE,
      h = this.level.height * TILE;
    if (this.area === 'depths') {
      arches.fillStyle(0x0c1921, 0.5).fillRect(0, 0, w, h);
      for (let y = 60; y < h; y += 170) {
        arches.lineStyle(6, 0x39505b, 0.45).strokeRoundedRect(95, y, w - 190, 130, 55);
        for (let x = 105; x < w - 80; x += 96)
          arches.fillStyle(0x45616a, 0.18).fillRect(x, y + 15, 12, 105);
      }
    } else {
      for (let x = 50; x < w; x += 190) {
        arches.lineStyle(5, 0x53645a, 0.3).lineBetween(x, 0, x + 30, h);
        for (let y = 110; y < h; y += 160)
          arches.fillStyle(0x637769, 0.16).fillEllipse(x + 30, y, 130, 32);
      }
    }
  }
}

export function isSolid(this: WorldContext, x: number, y: number): boolean {
  if (x < 0 || y < 0 || x >= this.level.width || y >= this.level.height) return false;
  return this.level.tiles[y * this.level.width + x] === 1;
}

export function tileAtPixel(this: WorldContext, px: number, py: number): number {
  const x = Math.floor(px / TILE);
  const y = Math.floor(py / TILE);
  if (x < 0 || y < 0 || x >= this.level.width || y >= this.level.height) return 0;
  return this.level.tiles[y * this.level.width + x];
}

export function solidAtPixel(this: WorldContext, px: number, py: number): boolean {
  return this.tileAtPixel(px, py) === 1;
}

export function buildTerrain(this: WorldContext): void {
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
      const mask =
        (openTop ? 1 : 0) | (openRight ? 2 : 0) | (openBottom ? 4 : 0) | (openLeft ? 8 : 0);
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

export function buildDecor(this: WorldContext): void {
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
      const px = x * TILE + i * 4,
        height = 3 + ((x * 7 + i * 3) % 11);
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

export function groundTopAt(this: WorldContext, tx: number): number {
  for (let y = 0; y < this.level.height; y++) {
    if (this.isSolid(tx, y)) return y;
  }
  return 0;
}

export function buildOneWayAndMoving(this: WorldContext): void {
  this.oneWayObjects = [];
  const supports = this.add.graphics().setDepth(DEPTH.platform - 1);
  for (let y = 0; y < this.level.height; y++) {
    let runStart = -1;
    for (let x = 0; x <= this.level.width; x++) {
      const kind = x < this.level.width ? this.level.tiles[y * this.level.width + x] : 0;
      if (kind === 2 && runStart < 0) runStart = x;
      if ((kind !== 2 || x === this.level.width) && runStart >= 0) {
        const w = x - runStart;
        drawSupports(this, supports, runStart, x, y);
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
        this.movingRanges.push({
          minX: x - range,
          maxX: x + range,
          minY: y,
          maxY: y,
          horizontal: true,
        });
      } else {
        body.setVelocityY(48);
        this.movingRanges.push({
          minX: x,
          maxX: x,
          minY: y - range,
          maxY: y + range,
          horizontal: false,
        });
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

export function updateParallax(this: WorldContext): void {
  const cam = this.cameras.main;
  if (state.settings.reducedMotion) return;
  this.bgFar.tilePositionX = cam.scrollX * 0.06;
  this.bgFar.tilePositionY = cam.scrollY * 0.04;
  this.bgMid.tilePositionX = cam.scrollX * 0.16;
  this.bgMid.tilePositionY = cam.scrollY * 0.08;
  this.bgNear.tilePositionX = cam.scrollX * 0.34;
  this.bgNear.tilePositionY = cam.scrollY * 0.16;
  this.bgFog.tilePositionX = cam.scrollX * 0.22 + this.time.now * 0.004;
  this.bgFore.tilePositionX = cam.scrollX * 1.12 + this.time.now * 0.003;
}
