// © 2026 Hublot_Cheung · Non-commercial study and collaborative development only.
import Phaser from 'phaser';
import { DEPTH, VIEW_H, VIEW_W } from '../config';
import { audio } from '../audio';
import { bus } from '../bus';
import { state } from '../state';

export class TitleScene extends Phaser.Scene {
  constructor() {
    super('Title');
  }

  create(): void {
    const cam = this.cameras.main;
    cam.setBackgroundColor('#07080a');
    cam.fadeIn(700, 0, 0, 0);

    const backdrop = this.add
      .image(-8, -6, 'bg-title')
      .setOrigin(0)
      .setDisplaySize(VIEW_W + 16, VIEW_H + 16)
      .setDepth(-100);
    this.tweens.add({
      targets: backdrop,
      x: -18,
      y: -10,
      duration: 24000,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });

    // distant beacon light
    const glow = this.add
      .image(378, 46, 'fx-glow')
      .setDepth(-60)
      .setTint(0xffb066)
      .setBlendMode(Phaser.BlendModes.ADD)
      .setScale(2.6)
      .setAlpha(0.3);
    this.tweens.add({
      targets: glow,
      alpha: { from: 0.18, to: 0.5 },
      scale: { from: 2.2, to: 3.1 },
      duration: 2600,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });

    // ledge + Rook
    this.add
      .tileSprite(276, 232, 132, 12, 'platform-girder')
      .setOrigin(0, 0)
      .setDepth(4)
      .setAlpha(0.9);
    const rook = this.add.sprite(336, 232, 'rook-idle0').setOrigin(0.5, 1).setScale(1.55).setDepth(6);
    rook.play('rook-idle');
    const lamp = this.add
      .image(304, 216, 'fx-glow')
      .setDepth(5)
      .setTint(0xf0a75e)
      .setBlendMode(Phaser.BlendModes.ADD)
      .setScale(0.9)
      .setAlpha(0.35);
    this.tweens.add({
      targets: lamp,
      alpha: { from: 0.22, to: 0.5 },
      duration: 1800,
      yoyo: true,
      repeat: -1,
    });

    // ambient ash + embers, screen space
    this.add
      .particles(0, 0, 'fx-ash', {
        x: { min: 0, max: VIEW_W + 40 },
        y: { min: -20, max: VIEW_H },
        lifespan: 9000,
        speedX: { min: -24, max: 6 },
        speedY: { min: 8, max: 26 },
        scale: { min: 0.5, max: 1.2 },
        alpha: { start: 0.38, end: 0 },
        tint: [0xd8c8a8, 0xb9ab92, 0x8d8377],
        frequency: 90,
        quantity: 1,
      })
      .setScrollFactor(0)
      .setDepth(30);
    this.add
      .particles(0, 0, 'fx-ember', {
        x: { min: 200, max: VIEW_W + 20 },
        y: { min: VIEW_H * 0.55, max: VIEW_H + 10 },
        lifespan: 7000,
        speedX: { min: -10, max: 14 },
        speedY: { min: -26, max: -8 },
        scale: { start: 1, end: 0 },
        alpha: { start: 0.42, end: 0 },
        tint: [0xffb066, 0xf0a75e, 0xd97a3a],
        blendMode: Phaser.BlendModes.ADD,
        frequency: 240,
        quantity: 1,
      })
      .setScrollFactor(0)
      .setDepth(31);

    audio.playMusic('title');
    const applyMotion = () => {
      if (state.settings.reducedMotion) this.tweens.pauseAll();
      else this.tweens.resumeAll();
      for (const child of this.children.list) {
        if (child instanceof Phaser.GameObjects.Particles.ParticleEmitter) {
          child.setVisible(!state.settings.reducedMotion);
          if (state.settings.reducedMotion) child.stop(); else child.start();
        }
      }
    };
    applyMotion();
    const unbind = bus.on('settings:changed', applyMotion);
    this.events.once('shutdown', unbind);
    bus.emit('title:ready');
  }
}
