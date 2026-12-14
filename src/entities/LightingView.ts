// © 2026 Hublot_Cheung · Non-commercial study and collaborative development only.
import Phaser from 'phaser';
import type { GameScene } from '../game/scenes/GameScene';
import { LIGHTING, DEPTH, TILE } from '../game/config';
import { state } from '../game/state';
import { QUALITY } from '../core/performance';

/** Bounded additive light sprites preserve pixel silhouettes on WebGL and Canvas. */
export class LightingView {
  readonly lights: Phaser.GameObjects.Image[] = [];
  private clock = 0;
  constructor(readonly scene: GameScene, readonly playerGlow: Phaser.GameObjects.Image) {
    for (const prop of scene.level.decor.filter(p=>p.type==='lamp').slice(0,LIGHTING.maxLamps)) {
      const light=scene.add.image(prop.x*TILE+TILE/2,prop.y*TILE-LIGHTING.lampY,'fx-glow')
        .setTint(LIGHTING.tint).setDepth(DEPTH.decor+1).setBlendMode(Phaser.BlendModes.ADD)
        .setScale(LIGHTING.lampScale).setAlpha(LIGHTING.lampAlpha);
      light.setData('ambientLight',true);
      this.lights.push(light);
    }
    const update=(_time: number,delta: number)=>this.update(delta);
    scene.events.on('postupdate',update);
    scene.events.once('shutdown',()=>{scene.events.off('postupdate',update);this.lights.length=0;});
  }
  update(delta: number): void {
    const reduced=state.settings.reducedMotion;
    if(!reduced) this.clock+=delta;
    const cam=this.scene.cameras.main.worldView;
    this.lights.forEach((light,i)=>{
      light.setVisible(i < QUALITY[state.settings.quality].lights && cam.contains(light.x,light.y));
      light.setAlpha(LIGHTING.lampAlpha*(reduced?1:1+Math.sin(this.clock/LIGHTING.periodMs+i)*LIGHTING.pulse));
    });
    this.playerGlow.setScale(LIGHTING.playerScale*(reduced?1:1+Math.sin(this.clock/LIGHTING.periodMs)*LIGHTING.pulse));
  }
}
