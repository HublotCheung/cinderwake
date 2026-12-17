// © 2026 Hublot_Cheung · Non-commercial study and collaborative development only.
import Phaser from 'phaser';
import type { GameScene } from '../../game/scenes/GameScene';
import type { EnemyView } from '../enemies/EnemyView';
import type { DamageInfo } from '../../combat/damage';
import { equip, isCritical, weapon, WEAPONS, DEFAULT_LOADOUT, type Slot, type WeaponDef } from '../../combat/loadout';
import { canEquipMutation } from '../../combat/modifiers';
import { weaponScaling, addScroll, SCHOOLS, type School } from '../../combat/scrolls';
import type { PlayerCombat } from './PlayerCombat';
import { TimeScaler } from '../../core/time-scale';
import { COMBAT, DEPTH, PROJECTILES, AUTO_HIT } from '../../game/config';
import { nearestTarget } from '../../combat/targeting';
import { bus } from '../../game/bus';
import { state } from '../../game/state';
import type { InputState } from '../../input/types';
import { blockedByShield } from '../../combat/affixes';
import { ENCOUNTER } from '../../combat/enemies';
import { runtimePools, releaseSprite } from '../RuntimePools';
import { bakeExperience } from '../../art/experience';

export interface CombatPorts {
  solid(x: number, y: number): boolean;
  enemies(): EnemyView[];
  shots(): Phaser.Physics.Arcade.Group;
  damage(enemy: EnemyView, stomped: boolean, info?: DamageInfo): void;
  hud(): void;
  build?: ReturnType<PlayerCombat['buildSnapshot']>;
}
/** Engine adapter: the pure executor owns timings, this owns collision and feedback. */
export class CombatView {
  readonly scaler = new TimeScaler();
  private realNow = 0;
  private active: {def: WeaponDef; until: number; facing: number; hit: Set<object>} | null = null;
  private held: Phaser.GameObjects.Image;
  constructor(readonly scene: GameScene, readonly ports: CombatPorts) {
    bakeExperience(scene);
    this.held = scene.add.image(0,0,'held-cinderblade').setDepth(22).setScale(.8);
    if(ports.build) scene.player.combat.restoreBuild(ports.build);
    const unbindParry = bus.on('combat:parried', () => {
      const c=scene.player.combat;
      scene.hp=Math.min(scene.maxHp,scene.hp+c.modifiers(scene.hp,scene.maxHp).parryHeal);
      ports.hud();
    });
    const unsub = bus.on('command:equipment', payload => {
      if (!scene.scene.isPaused() || !payload || typeof payload !== 'object') return;
      const data = payload as {slot?: Slot; id?: string | null; active?: 'primary'|'secondary'; mutation?: string;school?:School};
      const c = scene.player.combat;
      if (data.slot && ['primary','secondary','skill1','skill2','charm'].includes(data.slot) &&
        (!scene.runView?.active || data.slot === 'charm' || data.id === null || state.runState?.inventory.includes(data.id ?? '')))
        equip(c.loadout,data.slot,data.id ?? null);
      if (data.active === 'primary' || data.active === 'secondary') c.activeSlot = data.active;
      if (data.mutation) {
        if (c.mutations.includes(data.mutation)) c.mutations = c.mutations.filter(id => id !== data.mutation);
        else if (canEquipMutation(data.mutation,c.mutations,c.scrolls)) c.mutations.push(data.mutation);
      }
      if(data.school && SCHOOLS.includes(data.school) && c.unspentScrolls>0) {
        c.unspentScrolls--; addScroll(c.scrolls,data.school);
        if(data.school==='bulwark') {scene.maxHp+=COMBAT.growth.hpPerScroll;scene.hp+=COMBAT.growth.hpPerScroll;}
      }
      ports.hud();
      scene.runView?.sync(true);
    });
    const unbindSwap = bus.on('command:swap', () => {
      if (scene.dead || scene.frozen || !scene.scene.isActive()) return;
      const c = scene.player.combat;
      c.activeSlot = c.activeSlot === 'primary' ? 'secondary' : 'primary';
      ports.hud(); scene.runView?.sync(true);
    });
    scene.events.once('shutdown', () => { unsub(); unbindSwap(); unbindParry(); this.scaler.clear(); this.restore(); });
  }
  restore(): void {
    this.scene.time.timeScale = 1;
    this.scene.tweens.timeScale = 1;
    this.scene.anims.globalTimeScale = 1;
  }
  /** Wall clock keeps advancing while every game simulation and presentation clock stops. */
  tick(time: number): boolean {
    this.realNow = time;
    const scale = state.settings.reducedMotion ? 1 : this.scaler.scale(time);
    this.scene.time.timeScale = scale;
    this.scene.tweens.timeScale = scale;
    this.scene.anims.globalTimeScale = scale;
    return scale === 1;
  }
  hitstop(ms: number): void {
    if (ms > 0 && this.scaler.scale(this.realNow) === 1) this.scene.sfx('hitstop');
    if (!state.settings.reducedMotion) this.scaler.hitstop(ms,this.realNow);
  }
  update(input: InputState): void {
    const s=this.scene,p=s.player,c=p.combat,now=p.now;
    const selected = WEAPONS.find(w=>w.id===c.loadout[c.activeSlot]) ?? weapon(DEFAULT_LOADOUT[c.activeSlot]);
    // Mirror the off-centre bow grip as well as its pixels when facing left.
    const bow = selected.id === 'frostbow';
    const gripX = bow ? .25 : .5;
    this.held.setTexture(`held-${selected.id}`).setOrigin(p.facing<0?1-gripX:gripX,bow?.5:.8)
      .setPosition(p.x+p.facing*8,p.y-13)
      .setFlipX(p.facing<0).setRotation(selected.weaponClass==='ranged'?0:c.attack.fsm.state==='active'?p.facing*1.2:p.facing*.25)
      .setVisible(!s.dead && p.active && c.rollAction.phase(now)==='idle');
    if (!p.active || s.frozen) return;
    if (c.rollAction.phase(now)==='idle') {
      const id = input.skill1Pressed ? c.loadout.skill1 : input.skill2Pressed ? c.loadout.skill2 :
        input.attackHeld || input.attackPressed ? c.loadout[c.activeSlot] : null;
      if (id) {
        const def=weapon(id);
        if(c.attack.begin(def,now,c.modifiers(s.hp,s.maxHp,def.weaponClass).recovery)) this.assist(def);
      }
    }
    const activated=c.attack.update(now);
    if (activated) {
      this.assist(activated);
      if (activated.weaponClass==='ranged') this.projectile(activated);
      else {
        this.active={def:activated,until:now+activated.activeMs,facing:p.facing,hit:new Set()};
        s.ringFx(p.x+p.facing*activated.range/2,p.body.center.y,
          activated.element==='frost'?COMBAT.weapon.tint:COMBAT.weapon.critTint,activated.range/100);
        const fx = s.add.graphics().setDepth(24);
        const color = activated.school === 'ember' ? 0xf6ad70 : activated.school === 'echo' ? 0xc79be9 : 0xa6d7c0;
        fx.lineStyle(activated.id==='maul'?5:2,color,.9);
        const x=p.x+p.facing*activated.range/2,y=p.body.center.y;
        if(activated.id==='maul') fx.strokeRect(x-12,y-14,24,28);
        else if(activated.id==='thorn') for(let i=-1;i<=1;i++) fx.lineBetween(p.x,y+i*8,x+p.facing*20,y+i*8);
        else if(activated.weaponClass==='skill') for(let i=0;i<8;i++) {
          const a=i*Math.PI/4; fx.lineBetween(p.x+Math.cos(a)*15,y+Math.sin(a)*15,p.x+Math.cos(a)*activated.range,y+Math.sin(a)*activated.range);
        } else fx.beginPath().arc(p.x,y,activated.range,-1.2+(p.facing<0?Math.PI:0),1.2+(p.facing<0?Math.PI:0)).strokePath();
        s.tweens.add({targets:fx,alpha:0,duration:activated.activeMs+120,onComplete:()=>fx.destroy()});
        s.sfx(activated.weaponClass==='skill' ? activated.element==='frost'?'skillFrost':'skillEmber' : 'pound');
      }
    }
    if (!this.active) return;
    if (now>=this.active.until || c.attack.fsm.state!=='active') {this.active=null;return;}
    const a=this.active;
    for(const enemy of this.ports.enemies()) {
      if(!enemy.alive || a.hit.has(enemy) || !this.inRange(enemy.body,a.def,a.facing)) continue;
      a.hit.add(enemy);
      this.strike(enemy,a.def);
    }
    const boss=s.boss;
    if(boss?.awake && !boss.dead && !a.hit.has(boss) && this.inRange(boss.body,a.def,a.facing)) {
      a.hit.add(boss);
      const info=this.info(a.def,false);
      if(boss.tryShot(info.amount*(info.crit?COMBAT.criticalMultiplier:1)))
        this.feedback(boss.sprite,a.def,!!info.crit,info.amount);
    }
  }
  private inRange(body: Phaser.Physics.Arcade.Body, def: WeaponDef, facing: number): boolean {
    const p=this.scene.player,dx=body.center.x-p.x,dy=body.center.y-p.body.center.y;
    // The drawn arc spans the weapon's full range, so an airborne swing should
    // connect anywhere inside that arc rather than only a thin waist-high band.
    if(Math.abs(dy)>=def.range || Math.abs(dx)>=def.range+body.halfWidth ||
      (def.weaponClass!=='skill'&&dx*facing<-body.halfWidth)) return false;
    // Keep the generous vertical reach from striking through floors or walls.
    if(def.weaponClass!=='skill') {
      const steps=Math.max(1,Math.ceil(Math.abs(dx)/AUTO_HIT.rayStep));
      for(let i=1;i<steps;i++)
        if(this.ports.solid(p.x+dx*i/steps,p.body.center.y+dy*i/steps)) return false;
    }
    return true;
  }
  private assist(def: WeaponDef): void {
    if(!state.settings.autoHit || def.weaponClass==='skill') return;
    const s=this.scene,p=s.player;
    const targets=this.ports.enemies().map(e=>({x:e.body.center.x,y:e.body.center.y,alive:e.alive}));
    if(s.boss) targets.push({x:s.boss.body.center.x,y:s.boss.body.center.y,alive:s.boss.awake&&!s.boss.dead});
    const origin={x:p.x,y:p.body.center.y};
    const target=nearestTarget(origin,targets,Math.min(def.range,AUTO_HIT.maxRange),AUTO_HIT.vertical,t=>{
      const steps=Math.ceil(Math.hypot(t.x-origin.x,t.y-origin.y)/AUTO_HIT.rayStep);
      for(let i=1;i<steps;i++) if(this.ports.solid(origin.x+(t.x-origin.x)*i/steps,origin.y+(t.y-origin.y)*i/steps)) return false;
      return true;
    });
    if(target && target.x!==p.x) {
      p.facing=Math.sign(target.x-p.x);
      p.sprite.setFlipX(p.facing<0);
    }
  }
  private info(def: WeaponDef, bleeding: boolean): DamageInfo {
    const s=this.scene,c=s.player.combat;
    return {amount:def.baseDamage*weaponScaling(def,c.scrolls)*c.modifiers(s.hp,s.maxHp,def.weaponClass).damage,
      sourceX:s.player.x,sourceY:s.player.y,element:def.element==='none'?undefined:def.element,
      crit:isCritical(def.critRule,{hp:s.hp,maxHp:s.maxHp,now:s.player.now,lastParryAt:c.lastParryAt,bleeding})};
  }
  private strike(enemy: EnemyView, def: WeaponDef): void {
    const info=this.info(def,!!enemy.sprite.getData('bleeding'));
    if(blockedByShield(enemy.shielded,enemy.config,info.amount,ENCOUNTER.shieldBreakDamage)) {
      this.ports.damage(enemy,false,info);
      return;
    }
    this.feedback(enemy.sprite,def,!!info.crit,info.amount);
    if(def.element==='rot') enemy.sprite.setData('bleeding',true);
    if(def.element==='frost') enemy.brain.addStun(COMBAT.parry.stunAmount,this.scene.player.now);
    this.ports.damage(enemy,false,info);
    if(enemy.alive) enemy.knockback((enemy.sprite.x<this.scene.player.x?-1:1)*def.knockback,
      COMBAT.weapon.knockbackY,this.scene.player.now+COMBAT.weapon.knockbackMs);
  }
  hitShot(shot: Phaser.Physics.Arcade.Sprite, enemy: EnemyView): void {
    if(shot.getData('reflected')) enemy.breakShield();
    const id=shot.getData('weapon') as string | undefined;
    if(id) this.strike(enemy,weapon(id));
    else this.ports.damage(enemy,false,{amount:shot.getData('damage') ?? 1,sourceX:shot.x,sourceY:shot.y});
    releaseSprite(shot);
  }
  private projectile(def: WeaponDef): void {
    const s=this.scene,p=s.player,cfg=PROJECTILES.bolt;
    const shot=runtimePools(s).sprite(this.ports.shots(),p.x+p.facing*cfg.offsetX,p.y-(p.crouching?cfg.crouchY:cfg.standingY),'power-bolt');
    shot.setDepth(DEPTH.projectile).setFlipX(p.facing<0).setData('weapon',def.id);
    const info=this.info(def,false);
    shot.setData('damage',info.amount*(info.crit?COMBAT.criticalMultiplier:1)).setData('hitstop',def.hitstopMs);
    (shot.body as Phaser.Physics.Arcade.Body).setAllowGravity(false).setSize(cfg.width,cfg.height)
      .setOffset(cfg.bodyX,cfg.bodyY).setVelocityX(p.facing*def.speed);
    shot.setTint(def.element==='frost'?COMBAT.weapon.tint:def.element==='rot'?0xb6d986:COMBAT.weapon.critTint);
    if(def.id==='rotorb') shot.setScale(1.5).setAngle(45);
    if(def.id==='frostbow') shot.setScale(1.7,.6);
    runtimePools(s).expire(shot,Math.min(COMBAT.weapon.boltLifetimeMs,def.range/def.speed*1000));
    state.journal.shots++;
    s.sfx('shard');
  }
  private feedback(sprite: Phaser.GameObjects.Sprite,def: WeaponDef,crit: boolean,amount: number): void {
    const s=this.scene,cfg=COMBAT.weapon;
    this.hitstop(def.hitstopMs);
    s.sparks(sprite.x,sprite.y-cfg.hitY,cfg.particleCount,crit?cfg.critTint:cfg.tint);
    s.sfx(crit?'critical':'boltHit');
    if(!state.settings.reducedMotion) {
      sprite.setTintFill(0xffffff);
      s.time.delayedCall(cfg.flashMs,()=>{if(sprite.active)sprite.clearTint();});
    }
    const label=s.add.text(sprite.x,sprite.y-cfg.hitY,
      `${crit?'✦ ':''}${(amount*(crit?COMBAT.criticalMultiplier:1)).toFixed(1)}`,
      {fontSize:crit?'12px':'9px',color:crit?'#ffdf84':'#c8f5ff'}).setDepth(DEPTH.fx);
    s.tweens.add({targets:label,y:label.y-(state.settings.reducedMotion?0:18),alpha:0,duration:500,onComplete:()=>label.destroy()});
  }
  snapshot() {
    const c=this.scene.player.combat,now=this.scene.player.now;
    return {loadout:{...c.loadout},active:c.activeSlot,scrolls:{...c.scrolls},mutations:[...c.mutations],unspentScrolls:c.unspentScrolls,
      hp:this.scene.hp,maxHp:this.scene.maxHp,
      modifiers:c.modifiers(this.scene.hp,this.scene.maxHp,
        (WEAPONS.find(w=>w.id===c.loadout[c.activeSlot]) ?? weapon(DEFAULT_LOADOUT[c.activeSlot])).weaponClass),
      phase:c.attack.fsm.state,cooldowns:[c.loadout.skill1,c.loadout.skill2].map(id=>id?c.attack.remaining(id,now):0)};
  }
}
