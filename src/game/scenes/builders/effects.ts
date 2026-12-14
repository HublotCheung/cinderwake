// © 2026 Hublot_Cheung · Non-commercial study and collaborative development only.
import Phaser from 'phaser';
import { runtimePools } from '../../../entities/RuntimePools';
import { QUALITY, particleCount, MAX_PARTICLES } from '../../../core/performance';
import { t } from '../../../i18n/runtime';
import { DEPTH, VIEW_H, VIEW_W } from '../../config';
import { state } from '../../state';

import type { GameScene } from '../GameScene';

/** Explicit live view port; no cached scene snapshots or engine globals. */
export interface EffectsContext {
  engine: Phaser.Scene;
  add: Phaser.Scene['add'];
  children: Phaser.Scene['children'];
  debrisEmitter: GameScene['debrisEmitter'];
  dustEmitter: GameScene['dustEmitter'];
  levelIndex: GameScene['levelIndex'];
  player: GameScene['player'];
  poundEmitter: GameScene['poundEmitter'];
  ringFx: GameScene['ringFx'];
  sparkEmitter: GameScene['sparkEmitter'];
  sparks: GameScene['sparks'];
  theme: GameScene['theme'];
  time: Phaser.Scene['time'];
  tweens: Phaser.Scene['tweens'];
}

export function buildFx(this: EffectsContext): void {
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

export function buildAmbience(this: EffectsContext): void {
  const ambient = this.theme.ambient;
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

export function applyMotionSettings(this: EffectsContext): void {
  for (const child of this.children.list) {
    if (child instanceof Phaser.GameObjects.Particles.ParticleEmitter) {
      child.maxParticles = MAX_PARTICLES;
      if(child.getData('baseFrequency') === undefined) child.setData('baseFrequency',child.frequency);
      const ambient = child.depth >= DEPTH.ambient - 1;
      const enabled = state.settings.particles !== 'off' && (!ambient || (!state.settings.reducedMotion && QUALITY[state.settings.quality].ambient));
      child.setVisible(enabled);
      if(!enabled) { child.stop(); child.killAll(); }
      else if(ambient) {
        child.setFrequency(child.getData('baseFrequency') / (QUALITY[state.settings.quality].particles * (state.settings.particles === 'low' ? .5 : 1)));
        child.start();
      }
    }
  }
}

export function dust(this: EffectsContext, x: number, y: number, count: number, _scale = 1): void {
  count = particleCount(count,state.settings);
  this.dustEmitter.explode(count, x, y);
}

export function sparks(
  this: EffectsContext,
  x: number,
  y: number,
  count: number,
  color = 0xffd9a3,
): void {
  count = particleCount(count,state.settings);
  this.sparkEmitter.setParticleTint(color);
  this.sparkEmitter.explode(count, x, y);
}

export function burst(
  this: EffectsContext,
  x: number,
  y: number,
  count: number,
  color: number,
): void {
  this.sparks(x, y, count, color);
}

export function ringFx(
  this: EffectsContext,
  x: number,
  y: number,
  tint: number,
  scale = 0.7,
): void {
  const pool = runtimePools(this.engine);
  const img = pool.image(x, y, 'fx-ring')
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
    onComplete: () => pool.release(img),
  });
}

export function squash(
  this: EffectsContext,
  obj: Phaser.GameObjects.Sprite,
  sx: number,
  sy: number,
): void {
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

export function hitstop(this: EffectsContext, ms: number): void {
  // Keep the simulation responsive; the impact ring supplies the visual accent.
  if (!state.settings.reducedMotion)
    this.ringFx(this.player.x, this.player.y - 10, 0xffd6a0, ms / 140);
}

export function poundTrail(this: EffectsContext, on: boolean): void {
  if (on && state.settings.particles !== 'off') {
    this.poundEmitter.setFrequency(26 / (QUALITY[state.settings.quality].particles * (state.settings.particles === 'low' ? .5 : 1) * (state.settings.reducedMotion ? .5 : 1)));
    this.poundEmitter.startFollow(this.player.sprite, 0, -18);
    this.poundEmitter.start();
  } else {
    this.poundEmitter.stop();
    this.poundEmitter.stopFollow();
  }
}

export function collectionFx(
  this: EffectsContext,
  kind: string,
  x: number,
  y: number,
  texture = '',
): void {
  const reduced = state.settings.reducedMotion;
  const pool = runtimePools(this.engine);
  const color = kind === 'memory' ? 0x9fe5d8 : kind === 'relic' ? 0xa9c9ff : 0xffd384;
  const count = particleCount(kind === 'seal' ? 24 : 16,state.settings);
  for (let i = 0; i < count; i++) {
    const angle = (i / count) * Math.PI * 2;
    const texture =
      kind === 'memory' ? 'fx-glow-sm' : kind === 'relic' ? 'fx-debris-0' : 'fx-spark';
    const img = pool.image(x, y, texture)
      .setTint(color)
      .setDepth(35)
      .setScale(kind === 'memory' ? 0.18 : 1);
    const radius = kind === 'seal' ? 70 : 40;
    this.tweens.add({
      targets: img,
      x: x + Math.cos(angle) * radius,
      y: kind === 'memory' ? y - 55 - i * 2 : y + Math.sin(angle) * radius,
      angle: kind === 'relic' ? 270 : 0,
      alpha: 0,
      duration: reduced ? 350 : 950 + i * 22,
      ease: 'Cubic.easeOut',
      onComplete: () => pool.release(img),
    });
  }
  this.ringFx(x, y, color, kind === 'seal' ? 2 : 1);
  if (kind === 'seal' || kind === 'relic' || kind === 'memory') {
    const emblem = pool.image(x, y, texture || `artifact-seal-${this.levelIndex}`)
      .setDepth(36)
      .setScale(0.8);
    this.tweens.add({
      targets: emblem,
      y: y - 40,
      scale: 1.6,
      duration: 650,
      ease: 'Back.easeOut',
      onComplete: () => {
        this.tweens.add({
          targets: emblem,
          x: this.player.x,
          y: this.player.y - 20,
          scale: 0.15,
          alpha: 0,
          delay: 250,
          duration: 550,
          onComplete: () => pool.release(emblem),
        });
      },
    });
    for (let i = 0; i < particleCount(12,state.settings); i++) {
      const angle = (i * Math.PI * 2) / 12;
      const mote = pool.image(x + Math.cos(angle) * 50, y + Math.sin(angle) * 30, 'fx-glow-sm')
        .setTint(color)
        .setScale(0.18)
        .setDepth(35);
      this.tweens.add({
        targets: mote,
        x,
        y: y - 40,
        scale: 0.03,
        alpha: 0,
        delay: 300 + i * 25,
        duration: 700,
        ease: 'Sine.easeIn',
        onComplete: () => pool.release(mote),
      });
    }
    if (kind === 'seal')
      for (let i = 0; i < 3; i++)
        this.time.delayedCall(i * 180, () => this.ringFx(x, y - 20, color, 1 + i * 0.45));
  }
  const title = this.add
    .text(x, y - 24, t(`journal.${kind}`), {
      fontSize: '12px',
      color: '#fff2ce',
      stroke: '#101820',
      strokeThickness: 3,
    })
    .setOrigin(0.5)
    .setDepth(40);
  this.tweens.add({
    targets: title,
    y: y - 65,
    alpha: 0,
    delay: 400,
    duration: 1500,
    onComplete: () => title.destroy(),
  });
}
