// © 2026 Hublot_Cheung · Non-commercial study and collaborative development only.
import Phaser from 'phaser';
import type { GameScene } from './scenes/GameScene';
import { BOSS_HP_BY_CHAPTER, BOSS_COMBAT } from './config';

type BossState = 'sleep' | 'intro' | 'idle' | 'walk' | 'windup' | 'slam' | 'recover' | 'volley' | 'dashwindup' | 'charge' | 'summon' | 'hurt' | 'dead';

export class Boss {
  scene: GameScene;
  sprite: Phaser.Physics.Arcade.Sprite;
  body: Phaser.Physics.Arcade.Body;
  hp = 5;
  maxHp = 5;
  phase = 1;
  awake = false;
  dead = false;
  invuln = 0;
  private state: BossState = 'sleep';
  private timer = 1.2;
  private attackCount = 0;
  private vy = 0;
  private floorY: number;
  private arenaX1: number;
  private arenaX2: number;
  private stunTimer = 0;
  private chargeDir = 1;

  constructor(scene: GameScene, x: number, feetY: number, arenaX1: number, arenaX2: number) {
    this.scene = scene;
    this.maxHp = BOSS_HP_BY_CHAPTER[scene.levelIndex];
    this.hp = this.maxHp;
    this.floorY = feetY;
    this.arenaX1 = arenaX1;
    this.arenaX2 = arenaX2;
    this.sprite = scene.physics.add.sprite(x, feetY, `warden-${scene.levelIndex}-0`);
    this.sprite.setOrigin(0.5, 1);
    this.sprite.setDepth(9);
    this.sprite.play(`warden-${scene.levelIndex}-idle`);
    this.body = this.sprite.body as Phaser.Physics.Arcade.Body;
    this.body.setSize(62, 66);
    this.body.setOffset(25, 30);
    this.body.setAllowGravity(false);
    this.body.setImmovable(true);
    this.body.setCollideWorldBounds(true);
    this.sprite.setTint(0x8a7f74);
    scene.tweens.add({
      targets: this.sprite,
      alpha: { from: 0.9, to: 1 },
      duration: 1200,
      yoyo: true,
      repeat: -1,
    });
  }

  startFight(): void {
    if (this.awake || this.dead) return;
    this.awake = true;
    this.state = 'intro';
    this.timer = 1.5;
    this.sprite.clearTint();
    this.scene.sfx('bossRoar');
    this.scene.shake(0.012, 900);
    this.scene.cameras.main.flash(220, 120, 40, 25);
    this.scene.emitBoss(true);
    this.scene.sparks(this.sprite.x, this.sprite.y - 50, 22, 0xff9a5e);
  }

  private setState(state: BossState, timer: number): void {
    const releasedVolley = state === 'recover' && (this.state === 'volley' || this.state === 'summon');
    this.state = state;
    this.timer = timer;
    const mood = state === 'walk' ? 'walk' : ['windup', 'dashwindup', 'volley', 'summon'].includes(state) ? 'windup' : ['slam', 'charge'].includes(state) ? 'attack' : ['recover', 'hurt'].includes(state) ? 'recover' : 'idle';
    this.sprite.play(`warden-${this.scene.levelIndex}-${mood}`, true);
    if (releasedVolley) {
      this.sprite.play(`warden-${this.scene.levelIndex}-attack`);
      this.scene.time.delayedCall(220, () => {
        if (!this.dead && this.state === 'recover') this.sprite.play(`warden-${this.scene.levelIndex}-recover`);
      });
    }
  }

  update(dt: number): void {
    if (this.dead || !this.awake) return;
    this.invuln = Math.max(0, this.invuln - dt);
    this.timer -= dt;
    const player = this.scene.player;
    const px = player.sprite.x;
    const dir = px < this.sprite.x ? -1 : 1;
    if (this.state !== 'charge' && this.state !== 'slam' && this.state !== 'hurt') {
      this.sprite.setFlipX(dir < 0);
    }

    switch (this.state) {
      case 'intro':
        if (this.timer <= 0) {
          this.setState('walk', 1.1);
        }
        break;
      case 'idle':
        if (this.timer <= 0) this.chooseAttack();
        break;
      case 'walk': {
        const speed = this.phase === 3 ? 58 : this.phase === 2 ? 44 : 34;
        this.body.setVelocityX(dir * speed);
        if (this.timer <= 0) {
          this.body.setVelocityX(0);
          this.setState('idle', 0.35);
        }
        break;
      }
      case 'windup':
        if (this.timer <= 0) {
          this.vy = -330;
          this.setState('slam', 3);
          this.scene.sfx('pound');
          this.scene.dust(this.sprite.x, this.floorY, 8, 1);
        }
        break;
      case 'slam':
        this.vy += 1500 * dt;
        this.sprite.y += this.vy * dt;
        if (this.sprite.y >= this.floorY) {
          this.sprite.y = this.floorY;
          this.vy = 0;
          this.scene.shake(0.015, 320);
          this.scene.sfx('impact');
          this.scene.dust(this.sprite.x, this.floorY, 18, 1.4);
          this.scene.bossShockwave(this.sprite.x, this.floorY);
          this.setState('recover', 0.75 + this.scene.rng.next() * 0.3);
        }
        break;
      case 'recover':
        if (this.timer <= 0) this.setState('walk', 0.9);
        break;
      case 'volley':
        if (this.timer <= 0) {
          this.scene.bossVolley(this.sprite.x, this.sprite.y - 42, this.phase === 3 ? 5 : 3);
          this.scene.sfx('bossHit');
          this.setState('recover', 0.9);
        }
        break;
      case 'dashwindup':
        this.body.setVelocityX(0);
        if (this.timer <= 0) this.setState('charge', 0.6);
        break;
      case 'charge':
        this.body.setVelocityX(this.chargeDir * (this.phase === 3 ? 230 : 180));
        if (this.timer <= 0) {
          this.body.setVelocityX(0);
          this.setState('recover', 0.7);
        }
        break;
      case 'summon':
        if (this.timer <= 0) {
          this.scene.bossSummon();
          if (this.scene.levelIndex === 2) this.scene.bossVolley(this.sprite.x, this.sprite.y - 32, 3);
          this.setState('recover', 1);
        }
        break;
      case 'hurt':
        this.body.setVelocityX(0);
        if (this.timer <= 0) {
          this.setState(this.phase >= 2 ? 'walk' : 'recover', 0.8);
        }
        break;
      case 'dead':
        break;
      default:
        break;
    }

    // clamp inside arena
    const minX = this.arenaX1 + 40;
    const maxX = this.arenaX2 - 40;
    if (this.sprite.x < minX || this.sprite.x > maxX) {
      this.sprite.x = Phaser.Math.Clamp(this.sprite.x, minX, maxX);
      this.body.setVelocityX(0);
      if (this.state === 'charge') this.setState('recover', 0.6);
    }
  }

  private chooseAttack(): void {
    const playerX = this.scene.player.sprite.x;
    const close = Math.abs(playerX - this.sprite.x) < 120;
    this.attackCount++;
    const roll = this.scene.rng.next();
    const chapter = this.scene.levelIndex;
    if (chapter < 3) {
      this.body.setVelocityX(0);
      if (chapter === 0) this.setState('windup', 0.65);
      if (chapter === 1) {
        if (this.attackCount % 2 === 0) {
          this.chargeDir = playerX < this.sprite.x ? -1 : 1;
          this.setState('dashwindup', 0.7);
        } else this.setState('volley', 0.7);
      }
      if (chapter === 2) this.setState(this.attackCount % 2 ? 'summon' : 'volley', 0.8);
      this.scene.ringFx(this.sprite.x, this.sprite.y - 34, chapter === 2 ? 0xa1d9ac : 0xffb775, 0.55);
      return;
    }
    if (this.phase === 1) {
      this.body.setVelocityX(0);
      this.setState('windup', 0.36);
    } else if (this.phase === 2) {
      if (roll < 0.45) this.setState('windup', 0.32);
      else this.setState('volley', 0.5);
    } else {
      if (roll < 0.3) this.setState('windup', 0.28);
      else if (roll < 0.58) this.setState('volley', 0.4);
      else if (roll < 0.75 && close) {
        this.chargeDir = playerX < this.sprite.x ? -1 : 1;
        this.sprite.setFlipX(this.chargeDir < 0);
        this.scene.sparks(this.sprite.x, this.sprite.y - 40, 6, 0xffb066);
        this.setState('dashwindup', 0.55);
      } else {
        this.setState('summon', 0.5);
      }
    }
    if (this.attackCount % 4 === 0) {
      this.scene.sfx('bossRoar');
    }
  }

  /** Returns true if the hit connected. */
  tryShot(): boolean {
    if (this.dead || !this.awake) return false;
    this.damage(BOSS_COMBAT.shotDamage);
    return true;
  }

  tryStomp(player: Phaser.Physics.Arcade.Sprite, playerBottom: number, vy: number): boolean {
    if (this.dead || !this.awake || this.invuln > 0) return false;
    if (vy <= 0) return false;
    if (playerBottom > this.sprite.y - BOSS_COMBAT.stompTopOffset) return false;
    const horiz = Math.abs(player.x - this.sprite.x) < BOSS_COMBAT.stompHalfWidth;
    if (!horiz) return false;
    this.invuln = BOSS_COMBAT.stompIframes;
    this.damage(BOSS_COMBAT.stompDamage);
    return true;
  }

  private damage(amount: number): void {
    this.hp = Math.max(0, this.hp - amount);
    this.scene.emitBossHp(this.hp, this.maxHp);
    this.scene.shake(amount > 1 ? 0.01 : 0.0035, amount > 1 ? 160 : 65);
    this.scene.sfx(amount > 1 ? 'bossHit' : 'boltHit');
    this.scene.sparks(this.sprite.x, this.sprite.y - 44, amount > 1 ? 18 : 8, 0xffd9a3);
    this.sprite.setTintFill(0xffe1b0);
    this.scene.time.delayedCall(90, () => {
      if (!this.dead) this.sprite.clearTint();
    });
    if (this.hp <= 0) {
      this.die();
      return;
    }
    const nextPhase = this.hp <= Math.ceil(this.maxHp / 3) ? 3 : this.hp <= Math.ceil(this.maxHp * 2 / 3) ? 2 : 1;
    if (nextPhase !== this.phase) {
      this.phase = nextPhase;
      this.scene.emitBossPhase(this.phase);
      this.scene.sfx('bossRoar');
      this.scene.shake(0.01, 600);
    }
  }

  private die(): void {
    this.dead = true;
    this.state = 'dead';
    this.sprite.clearTint();
    this.body.setVelocity(0, 0);
    this.body.enable = false;
    this.sprite.play(`warden-${this.scene.levelIndex}-dead`);
    this.sprite.setFlipX(false);
    this.scene.emitBossHp(0, this.maxHp);
    this.scene.onBossDefeated(this.sprite.x, this.sprite.y);
  }
}
