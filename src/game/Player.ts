// © 2026 Hublot_Cheung · Non-commercial study and collaborative development only.
import Phaser from 'phaser';
import {
  AIR_ACCEL,
  AIR_DECEL,
  COYOTE_TIME,
  GRAVITY_APEX,
  GRAVITY_FALL,
  GRAVITY_RISE,
  GROUND_ACCEL,
  GROUND_DECEL,
  JUMP_BUFFER,
  JUMP_CUT,
  JUMP_VELOCITY,
  MAX_FALL,
  RUN_SPEED,
  WALK_SPEED,
  MOVE,
  COMBAT,
  PLAYER_VISUAL as FX,
  DEPTH,
} from './config';
import type { GameScene } from './scenes/GameScene';
import { PlayerCombat } from '../entities/player/PlayerCombat';

import type { InputState } from '../input/types';
export type { InputState } from '../input/types';

export class Player {
  scene: GameScene;
  sprite: Phaser.Physics.Arcade.Sprite;
  body: Phaser.Physics.Arcade.Body;

  facing = 1;
  onGround = false;
  coyote = 0;
  jumpBuffer = 0;
  jumpHeld = false;
  jumpCutApplied = false;
  pounding = false;
  crouching = false;
  landTimer = 0;
  active = true;
  readonly combat = new PlayerCombat();
  get now(): number { return this.scene.elapsed * 1000; }
  get invuln(): number { return this.combat.iframes.remaining(this.now) / 1000; }
  set invuln(seconds: number) {
    if (seconds <= 0) this.combat.iframes.clear(this.now);
    else this.combat.iframes.grant(this.now + seconds * 1000, 'hurt', this.now, COMBAT.iframePriority.hurt);
  }
  wasOnGround = false;
  fallSpeed = 0;
  private dustTimer = 0;
  private runTime = 0;
  private jumpLock = 0;
  private hurtPoseUntil = 0;

  constructor(scene: GameScene, x: number, y: number) {
    this.scene = scene;
    this.sprite = scene.physics.add.sprite(x, y, 'rook-idle0');
    this.sprite.setOrigin(0.5, 1);
    this.sprite.setDepth(DEPTH.player);
    this.body = this.sprite.body as Phaser.Physics.Arcade.Body;
    this.body.setSize(MOVE.bodyWidth, MOVE.bodyHeight);
    this.body.setOffset(MOVE.bodyOffsetX, MOVE.bodyOffsetY);
    this.body.setAllowGravity(false);
    this.body.setCollideWorldBounds(true);
    this.body.setMaxVelocity(MOVE.bodyMaxX, MAX_FALL + MOVE.bodyMaxYMargin);
    this.sprite.play('rook-idle');
  }

  get x(): number {
    return this.sprite.x;
  }

  get y(): number {
    return this.sprite.y;
  }

  get bottom(): number {
    return this.body.bottom;
  }

  setPosition(x: number, y: number): void {
    this.combat.reset(this.now);
    this.hurtPoseUntil = 0;
    this.scene.clearPlatformDrop();
    this.crouching = false;
    this.body.setSize(MOVE.bodyWidth, MOVE.bodyHeight, false).setOffset(MOVE.bodyOffsetX, MOVE.bodyOffsetY);
    this.sprite.setPosition(x, y);
    this.body.reset(x, y);
    this.coyote = 0;
    this.jumpBuffer = 0;
    this.pounding = false;
    this.landTimer = 0;
    this.jumpLock = 0;
    this.onGround = false;
    this.wasOnGround = false;
    this.jumpHeld = false;
    this.scene.poundTrail(false);
    this.sprite.setAlpha(1);
    this.sprite.setActive(true).setVisible(true);
    this.body.enable = true;
    this.active = true;
  }

  bounce(strength: number = MOVE.bounceSpeed): void {
    this.body.setVelocityY(-strength);
    this.pounding = false;
    this.coyote = 0;
    this.jumpLock = MOVE.jumpLock;
    this.jumpCutApplied = false;
    this.jumpHeld = false;
    this.scene.squash(this.sprite, FX.bounceSquashX, FX.bounceSquashY);
  }

  update(dt: number, input: InputState, frozen: boolean): void {
    if (!this.active) return;
    const body = this.body;
    this.jumpLock = Math.max(0, this.jumpLock - dt);

    if (!frozen) {
      if (input.rollPressed && this.combat.roll(this.now, this.facing)) {
        this.pounding = false;
        this.jumpBuffer = 0;
        this.scene.poundTrail(false);
        this.scene.sfx('roll');
      }
      if (input.guardPressed) this.combat.guard(this.now);
      const rolling = this.combat.rollAction.phase(this.now) !== 'idle';
      if (input.jumpPressed && !this.combat.attack.cancel(input.down ? 'pound' : 'jump'))
        input = { ...input, jumpPressed: false, dropPressed: false };
      if (rolling) input = { ...input, left: false, right: false, jumpPressed: false,
        dropPressed: false, down: false };
      let onGroundNow = this.jumpLock <= 0 && (body.blocked.down || body.touching.down);
      if (onGroundNow) {
        this.coyote = COYOTE_TIME;
      } else {
        this.coyote = Math.max(0, this.coyote - dt);
      }

      if (input.dropPressed || (input.jumpPressed && input.down)) {
        this.jumpBuffer = 0;
        this.jumpHeld = false;
        this.coyote = 0;
        if (onGroundNow && this.scene.dropThroughPlatform()) {
          onGroundNow = false;
          this.jumpLock = MOVE.dropLock;
          this.onGround = this.wasOnGround = false;
          this.landTimer = 0;
        }
      } else if (input.jumpPressed) {
        this.jumpBuffer = JUMP_BUFFER;
        this.jumpHeld = true;
        this.jumpCutApplied = false;
      }
      if (input.jumpReleased) {
        this.jumpHeld = false;
      }
      this.jumpBuffer = Math.max(0, this.jumpBuffer - dt);

      const wantsCrouch = input.down && onGroundNow;
      const headBlocked = this.crouching && !this.scene.canStand(this.x, this.y);
      this.crouching = wantsCrouch || headBlocked;
      body.setSize(MOVE.bodyWidth, this.crouching ? MOVE.crouchHeight : MOVE.bodyHeight, false);
      body.setOffset(MOVE.bodyOffsetX, this.crouching ? MOVE.crouchOffsetY : MOVE.bodyOffsetY);
      const canJump = this.jumpBuffer > 0 && this.coyote > 0 && !headBlocked;
      if (canJump) {
        this.jumpBuffer = 0;
        this.coyote = 0;
        body.setVelocityY(JUMP_VELOCITY);
        this.jumpLock = MOVE.jumpLock;
        this.scene.sfx('jump');
        this.scene.dust(this.sprite.x, this.sprite.y, FX.jumpDust, FX.jumpDustScale);
        this.scene.squash(this.sprite, FX.jumpSquashX, FX.jumpSquashY);
        this.landTimer = 0;
      }

      // variable height
      if (input.jumpReleased && body.velocity.y < MOVE.jumpCutThreshold && !this.jumpCutApplied) {
        body.setVelocityY(body.velocity.y * JUMP_CUT);
        this.jumpCutApplied = true;
      }

      const dir = (input.right ? 1 : 0) - (input.left ? 1 : 0);
      if (dir !== 0) this.facing = dir;
      const target = dir * (this.crouching ? MOVE.crouchSpeed : input.run ? RUN_SPEED : WALK_SPEED);
      const current = body.velocity.x;
      let accel: number;
      if (dir === 0) {
        accel = onGroundNow ? GROUND_DECEL : AIR_DECEL;
      } else if (Math.sign(current) !== 0 && Math.sign(current) !== dir && onGroundNow) {
        accel = GROUND_DECEL * MOVE.turnDecelMultiplier;
      } else {
        accel = onGroundNow ? GROUND_ACCEL : AIR_ACCEL;
      }
      const maxDelta = accel * dt;
      let next = current;
      if (next < target) next = Math.min(target, next + maxDelta);
      else if (next > target) next = Math.max(target, next - maxDelta);
      if (this.pounding) next *= MOVE.poundHorizontalMultiplier;
      body.setVelocityX(rolling ? this.combat.rollAction.velocity(this.now, dt * 1000) : next);

      // gravity
      let gravity = body.velocity.y < 0 ? GRAVITY_RISE : GRAVITY_FALL;
      if (this.jumpHeld && Math.abs(body.velocity.y) < MOVE.apexThreshold) gravity *= GRAVITY_APEX;
      if (this.pounding) gravity = GRAVITY_FALL * MOVE.poundGravityMultiplier;
      body.setVelocityY(Math.min(body.velocity.y + gravity * dt, MAX_FALL + MOVE.fallMargin));
    }

    // landing
    const onGround = this.jumpLock <= 0 && (body.blocked.down || body.touching.down);
    if (onGround && !this.wasOnGround && this.fallSpeed > FX.landMinSpeed) {
      this.scene.dust(this.sprite.x, this.sprite.y, this.fallSpeed > FX.heavyLandSpeed ? FX.heavyLandDust : FX.lightLandDust, 1);
      this.scene.sfx('land');
      this.landTimer = FX.landSeconds;
      this.scene.shake(FX.landShake, FX.landShakeMs);
      if (this.pounding) {
        this.scene.poundImpact(this.sprite.x, this.sprite.y);
        this.pounding = false;
        this.scene.poundTrail(false);
      }
    }
    if (onGround && this.pounding) {
      this.scene.poundImpact(this.sprite.x, this.sprite.y);
      this.pounding = false;
      this.scene.poundTrail(false);
    }
    if (!onGround) this.fallSpeed = Math.max(0, body.velocity.y);
    else this.fallSpeed = 0;
    this.onGround = onGround;
    this.wasOnGround = onGround;

    // run dust
    if (onGround && Math.abs(body.velocity.x) > FX.dustMinSpeed && !frozen) {
      this.dustTimer -= dt;
      if (this.dustTimer <= 0) {
        this.dustTimer = input.run ? FX.runDustInterval : FX.walkDustInterval;
        this.scene.dust(this.sprite.x - this.facing * FX.dustOffset, this.sprite.y, 1, FX.dustScale);
      }
    }

    // animation state
    this.updateAnim(dt, onGround, input);
    this.sprite.setFlipX(this.facing < 0);

    // invulnerability blink
    if (this.invuln > 0) {
      this.sprite.setAlpha(Math.sin(this.scene.time.now * FX.blinkFrequency) > 0 ? FX.blinkAlpha : 1);
    } else {
      this.sprite.setAlpha(1);
    }
  }

  private updateAnim(dt: number, onGround: boolean, input: InputState): void {
    this.sprite.anims.timeScale = 1;
    if (this.combat.rollAction.phase(this.now) === 'roll') { this.play('rook-roll'); return; }
    if (this.now < this.hurtPoseUntil) { this.play('rook-hurt'); return; }
    const attackPhase = this.combat.attack.fsm.state;
    if (attackPhase !== 'idle') { this.play(`rook-attack-${attackPhase}`); return; }
    this.landTimer = Math.max(0, this.landTimer - dt);
    const speed = Math.abs(this.body.velocity.x);
    this.runTime += dt * (FX.runClockBase + speed / FX.runClockSpeed);
    if (this.crouching) { this.play('rook-crouch'); return; }

    if (this.pounding) {
      this.play('rook-pound');
      this.sprite.setRotation(0);
      return;
    }
    this.sprite.setRotation(0);
    if (this.landTimer > 0) {
      this.play('rook-land');
      return;
    }
    if (!onGround) {
      this.play(this.body.velocity.y < 0 ? 'rook-jump' : 'rook-fall');
      return;
    }
    if (speed > FX.animMinSpeed) {
      this.play('rook-run');
      this.sprite.anims.timeScale = FX.animBase + speed / FX.animSpeed;
      return;
    }
    this.sprite.anims.timeScale = 1;
    this.play('rook-idle');
  }

  play(key: string): void {
    if (this.sprite.anims.currentAnim?.key !== key) {
      this.sprite.play(key, true);
    }
  }

  hurtKnockback(fromX: number): void {
    const dir = this.sprite.x < fromX ? -1 : 1;
    this.body.setVelocity(dir * COMBAT.knockbackX, COMBAT.knockbackY);
    this.invuln = COMBAT.hurtIframes;
    this.hurtPoseUntil = this.now + FX.hurtPoseMs;
  }
}
