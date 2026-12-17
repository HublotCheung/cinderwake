// © 2026 Hublot_Cheung · Non-commercial study and collaborative development only.
import type Phaser from 'phaser';
import type { GameScene } from '../../game/scenes/GameScene';
import type { RunSnapshot } from '../../progression/saveTypes';
import type { InputState } from '../../input/types';
import { CURSE, CursedChallenge } from '../../progression/curse';
import { WEAPONS } from '../../combat/loadout';
import { bus } from '../../game/bus';
import { DEPTH, TILE } from '../../game/config';
import { t } from '../../i18n/runtime';
import { EnemyView } from '../enemies/EnemyView';
import { scaleEnemy } from '../../progression/difficulty';

/** One optional, explicitly accepted challenge per expedition chapter. */
export class CursedChestView {
  challenge: CursedChallenge | null;
  private sprite?: Phaser.GameObjects.Sprite;
  private hint: Phaser.GameObjects.Text;
  private status: Phaser.GameObjects.Text;
  constructor(private scene: GameScene, private run: RunSnapshot, private sync: () => void,
    private enemies: () => EnemyView[], private group: Phaser.Physics.Arcade.Group) {
    this.challenge = run.curse ? new CursedChallenge(run.curse) : null;
    const chest = scene.level.entities.find(e => e.type === 'cursed');
    const taken = run.scenes[run.sceneId]?.taken ?? [];
    if (chest?.id && !taken.includes(chest.id)) {
      this.sprite = scene.add.sprite((chest.x + .5) * TILE, (chest.y + 1) * TILE, 'world-accord-curse')
        .setOrigin(.5, 1).setDepth(DEPTH.pickup).setData('id', chest.id);
    }
    this.hint = scene.add.text(0,0,'',{fontSize:'9px',color:'#f4d5ff',backgroundColor:'#171529',
      align:'center',padding:{x:6,y:4}}).setOrigin(.5,1).setDepth(DEPTH.fx).setVisible(false);
    this.status = scene.add.text(0,0,'',{fontSize:'10px',color:'#f4d5ff',backgroundColor:'#171529',
      align:'center',padding:{x:6,y:4}}).setOrigin(.5,1).setDepth(DEPTH.fx).setVisible(false);
    const off = bus.on('combat:kill', () => {
      if (!this.challenge || scene.dead || scene.levelComplete) return;
      this.challenge.kill(scene.elapsed);
      this.resolve();
    });
    scene.events.once('shutdown',off);
    if(this.challenge?.data.phase==='active') this.spawnGuardians();
    this.resolve();
  }
  damage(amount: number): number {
    return this.challenge?.lethalDamage(amount, this.scene.hp, this.scene.elapsed) ?? amount;
  }
  death(): void {
    this.challenge?.hit(this.scene.elapsed);
  }
  update(input: InputState): void {
    const s=this.scene;
    if(s.dead || s.levelComplete) {this.hint.setVisible(false);this.status.setVisible(false);return;}
    this.challenge?.tick(s.elapsed);this.resolve();
    this.hint.setVisible(false);this.status.setVisible(false);
    if(this.challenge?.data.phase==='active') {
      this.status.setText(t('curse.active',{kills:this.challenge.data.kills,goal:CURSE.kills,
        seconds:Math.max(0,Math.ceil(this.challenge.data.until-s.elapsed))}))
        .setPosition(s.player.x,s.player.body.top-CURSE.labelY).setVisible(true);
    }
    const chest=this.sprite;
    if(!chest?.active)return;
    const near=Math.abs(chest.x-s.player.x)<CURSE.interactX && Math.abs(chest.y-s.player.y)<CURSE.interactY;
    if(!near)return;
    this.hint.setText(t('curse.offer',{kills:CURSE.kills,seconds:CURSE.duration}))
      .setPosition(chest.x,chest.y-CURSE.labelY).setVisible(true);
    if(!input.interactPressed)return;
    this.challenge=CursedChallenge.begin(chest.getData('id'),s.elapsed);
    this.run.curse=this.challenge.data;
    this.spawnGuardians();
    bus.emit('run:consumed',chest.getData('id'));
    chest.destroy();this.hint.setVisible(false);this.sync();
    bus.emit('toast',{key:'curse.started'});
  }
  private spawnGuardians(): void {
    const s=this.scene, chest=s.level.entities.find(e=>e.type==='cursed');
    if(!chest?.id)return;
    const defeated=this.run.scenes[this.run.sceneId]?.defeated ?? [];
    CURSE.guardianOffsets.forEach((offset,index)=>{
      const id=`${chest.id}:foe:${index}`;
      if(defeated.includes(id)||this.enemies().some(e=>e.spawnId===id))return;
      const e=new EnemyView(s,this.group,'crawler',s.levelIndex,chest.x+offset,chest.y,()=>s.rng.next());
      e.spawnId=id;e.difficultyCell=this.run.difficultyCell;
      e.configure(scaleEnemy(e.config,this.run.difficultyCell));
      this.enemies().push(e);
    });
  }
  private resolve(): void {
    const c=this.challenge;if(!c)return;
    if(c.claim()) {
      const pool=WEAPONS.filter(w=>w.weaponClass!=='skill');
      const fresh=pool.filter(w=>!this.run.inventory.includes(w.id));
      const reward=fresh.length ? this.scene.rng.pick(fresh) : null;
      if(reward)this.run.inventory.push(reward.id);
      else this.scene.shards+=8;
      this.scene.player.combat.unspentScrolls+=CURSE.rewardScrolls;
      bus.emit('toast',{key:reward?'curse.won':'curse.wonShards',
        vars:{weapon:reward?t(reward.nameKey):'',scrolls:CURSE.rewardScrolls},teal:true});
      this.scene.sfx('powerup');this.sync();
    } else if(c.data.phase==='failed' && this.status.getData('reported')!==c.data.id) {
      this.status.setData('reported',c.data.id);
      bus.emit('toast',{key:'curse.failed'});this.sync();
    }
  }
}
