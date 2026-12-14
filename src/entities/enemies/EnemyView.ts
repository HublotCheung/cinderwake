// © 2026 Hublot_Cheung · Non-commercial study and collaborative development only.
import Phaser from 'phaser';
import { DEPTH, TILE } from '../../game/config';
import { EnemyBrain, type EnemySense } from './enemyBrain';
import { ENEMY_CONFIG, ENEMY_MOTION as M, type EnemyKind, type EnemyConfig } from './types';
import { ENCOUNTER } from '../../combat/enemies';
import type { AffixId } from '../../combat/affixes';
import { t } from '../../i18n/runtime';
import { scaleEnemy } from '../../progression/difficulty';
import { runtimePools, releaseSprite } from '../RuntimePools';

export class EnemyView {
  sprite: Phaser.Physics.Arcade.Sprite;
  body: Phaser.Physics.Arcade.Body;
  brain: EnemyBrain;
  alive = true;
  hp: number;
  hitUntil = 0;
  spawnId?: string;
  echo?: string;
  shielded = false;
  summoned = false;
  difficultyCell = 0;
  readonly children: EnemyView[] = [];
  readonly cue: Phaser.GameObjects.Graphics;
  config: EnemyConfig;
  affixes: readonly AffixId[] = [];
  private eliteLabel?: Phaser.GameObjects.Text;
  configure(config: EnemyConfig, affixes: readonly AffixId[] = []): void {
    this.eliteLabel?.destroy(); this.eliteLabel=undefined;
    this.config=config;this.brain.config=config;this.hp=config.hp;
    this.affixes=affixes;this.shielded=this.kind==='shield'||!!config.ward;
    if(affixes.length) this.eliteLabel=this.scene.add.text(this.sprite.x,this.body.top-24,
      affixes.map(id=>t(`affix.${id}`)).join(' · '),{fontSize:'9px',color:'#ffe4aa'}).setOrigin(.5,1).setDepth(DEPTH.enemy+1);
  }
  private knockbackUntil = 0;
  private retired = false;
  private knockbackX = 0;
  knockback(vx: number, vy: number, until: number): void {
    this.knockbackX = vx; this.knockbackUntil = until; this.body.setVelocity(vx, vy);
  }
  constructor(readonly scene: Phaser.Scene, readonly group: Phaser.Physics.Arcade.Group,
    readonly kind: EnemyKind, readonly chapter: number, x: number, y: number,
    random: () => number, ordinal = 0, echo?: string) {
    const cfg = ENEMY_CONFIG[kind];
    this.config = cfg;
    this.shielded = kind === 'shield';
    this.cue = scene.add.graphics().setDepth(DEPTH.enemy + 1);
    this.sprite = runtimePools(scene).sprite(group, x * TILE + TILE / 2,
      (y + 1) * TILE - (kind === 'drone' ? M.droneSpawnOffset : 0), `${kind}-${chapter}-0`, 'enemy');
    this.sprite.setOrigin(.5, 1).setDepth(DEPTH.enemy);
    this.sprite.play(kind === 'guardian' ? `guardian-${chapter}` : `${kind}-${chapter}-${kind === 'crawler' ? 'walk' : kind === 'drone' ? 'hover' : 'idle'}`);
    this.body = this.sprite.body as Phaser.Physics.Arcade.Body;
    this.body.setSize(cfg.body[0], cfg.body[1]).setOffset(cfg.body[2], cfg.body[3]);
    if (cfg.flying) this.body.setAllowGravity(false);
    else this.body.setGravityY(M.gravity);
    if (kind === 'crawler') this.body.setCollideWorldBounds(true);
    this.hp = cfg.hp;
    this.echo = echo;
    this.spawnId = echo;
    this.brain = new EnemyBrain(kind, chapter, this.sprite.x, this.sprite.y,
      kind === 'guardian' ? ordinal : random() * Math.PI * 2, random, cfg);
  }
  get dir() { return this.brain.dir; }
  get baseX() { return this.brain.baseX; }
  get baseY() { return this.brain.baseY; }
  get phase() { return this.brain.phase; }
  get shootTimer() { return this.brain.shootTimer; }
  get charging() { return this.brain.charging; }
  breakShield(): void { this.shielded = false; }
  retire(): void {
    if (this.retired) return;
    this.retired = true; this.alive = false; this.cue.destroy(); this.eliteLabel?.destroy();
    releaseSprite(this.sprite);
  }
  summon(random: () => number): EnemyView | null {
    if (this.children.filter(e=>e.alive).length >= ENCOUNTER.summonCap) return null;
    const child = new EnemyView(this.scene,this.group,'crawler',this.chapter,
      (this.sprite.x + this.dir * ENCOUNTER.summonOffset - TILE/2)/TILE,this.sprite.y/TILE-1,random);
    child.difficultyCell = this.difficultyCell;
    child.configure(scaleEnemy(child.config, this.difficultyCell));
    child.summoned = true;
    for (let i=this.children.length-1;i>=0;i--) if(!this.children[i].alive) this.children.splice(i,1);
    this.children.push(child);
    return child;
  }
  update(dt: number, sense: EnemySense) {
    const intent = this.brain.update(dt, sense);
    if (intent.vx !== undefined) this.body.setVelocityX(intent.vx);
    if (intent.vy !== undefined) this.body.setVelocityY(intent.vy);
    if (sense.nowMs < this.knockbackUntil && !this.brain.stunned(sense.nowMs))
      this.body.setVelocityX(this.knockbackX);
    this.sprite.setFlipX(intent.flip);
    this.sprite.setTint(intent.windup ? ENCOUNTER.cueTint : this.shielded ? ENCOUNTER.shieldTint : 0xffffff);
    this.cue.clear();
    this.eliteLabel?.setPosition(this.sprite.x,this.body.top-24);
    if (this.shielded) this.cue.lineStyle(1,ENCOUNTER.shieldTint,.85).strokeEllipse(this.sprite.x,this.body.center.y,34,38);
    if (intent.windup) {
      const x=this.sprite.x,y=this.body.top-ENCOUNTER.cueOffset;
      this.cue.fillStyle(ENCOUNTER.cueTint).fillRect(x-1,y-ENCOUNTER.cueSize,3,7).fillRect(x-1,y-2,3,2);
    }
    if (this.kind === 'spiker' && (intent.windup || this.brain.fsm.state==='active')) {
      const x=this.brain.targetX,y=this.brain.targetY,active=this.brain.fsm.state==='active';
      this.cue.lineStyle(2,ENCOUNTER.cueTint).strokeEllipse(x,y,ENCOUNTER.spikeWidth,6);
      if(active) this.cue.fillStyle(ENCOUNTER.cueTint).fillTriangle(x-ENCOUNTER.spikeWidth/2,y,x,y-ENCOUNTER.spikeHeight,x+ENCOUNTER.spikeWidth/2,y);
    }
    if (this.kind==='bomber' && intent.windup)
      this.cue.lineStyle(1,ENCOUNTER.cueTint,.7).strokeCircle(this.sprite.x,this.body.center.y,ENCOUNTER.blastRadius);
    if (this.kind === 'spitter') {
      if (intent.beganAttack) this.sprite.setTexture(`spitter-${this.chapter}-2`);
      if (intent.fire) this.sprite.play(`spitter-${this.chapter}-idle`);
    }
    return intent;
  }
  drawHealth(art: Phaser.GameObjects.Graphics): void {
    for (let i = 0; i < this.config.hp; i++)
      art.fillStyle(i < this.hp ? 0xd4dfb6 : 0x3e555d, .9).fillRect(this.sprite.x - Math.ceil(this.config.hp) * 3 + i * 6, this.body.top - 6, 4, 2);
  }
}
