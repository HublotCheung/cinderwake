// © 2026 Hublot_Cheung · Non-commercial study and collaborative development only.
import Phaser from 'phaser';
import { bakeAll } from '../../art/bake';
import { bus } from '../bus';
import { preloadCinderwakeArt } from '../../art/cinderwakeArt';

export class BootScene extends Phaser.Scene {
  constructor() {
    super('Boot');
  }

  create(): void {
    this.cameras.main.setBackgroundColor('#060708');
    void preloadCinderwakeArt(this).catch(error => {
      console.warn('Using procedural artwork fallback', error);
    }).then(() => bakeAll(this, (p, label) => {
      bus.emit('boot:progress', { p, label });
    })).then(() => {
      bus.emit('boot:ready');
      this.scene.start('Title');
    });
  }
}
