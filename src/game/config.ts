// © 2026 Hublot_Cheung · Non-commercial study and collaborative development only.
export const TILE = 16;
export const VIEW_W = 480;
export const VIEW_H = 270;

export const GRAVITY_RISE = 980;
export const GRAVITY_FALL = 1680;
export const GRAVITY_APEX = 0.5;
export const JUMP_VELOCITY = -337;
export const JUMP_CUT = 0.44;
export const MAX_FALL = 430;
export const RUN_SPEED = 205;
export const WALK_SPEED = 138;
export const GROUND_ACCEL = 3200;
export const AIR_ACCEL = 2200;
export const GROUND_DECEL = 2600;
export const AIR_DECEL = 1000;
export const COYOTE_TIME = 0.12;
export const JUMP_BUFFER = 0.16;
export const POUND_SPEED = 560;
export const PLAYER_MAX_HP = 3;

/** Baseline values: preserve campaign feel while new combat is introduced. */
export const MOVE = {
  gravityRise: GRAVITY_RISE, gravityFall: GRAVITY_FALL, gravityApex: GRAVITY_APEX,
  jumpVelocity: JUMP_VELOCITY, jumpCut: JUMP_CUT, maxFall: MAX_FALL,
  runSpeed: RUN_SPEED, walkSpeed: WALK_SPEED, groundAccel: GROUND_ACCEL,
  airAccel: AIR_ACCEL, groundDecel: GROUND_DECEL, airDecel: AIR_DECEL,
  coyoteTime: COYOTE_TIME, jumpBuffer: JUMP_BUFFER, crouchSpeed: 58,
  bounceSpeed: 290, stompBounce: 315, jumpLock: 0.1, dropLock: 0.08,
  jumpCutThreshold: -60, apexThreshold: 118, turnDecelMultiplier: 1.2,
  poundHorizontalMultiplier: 0.4, poundGravityMultiplier: 1.3,
  fallMargin: 40, bodyMaxX: 400, bodyMaxYMargin: 200,
  bodyWidth: 12, bodyHeight: 22, crouchHeight: 12,
  bodyOffsetX: 10, bodyOffsetY: 18, crouchOffsetY: 28,
} as const;
export const COMBAT = {
  hurtIframes: 1.35,
  // Existing campaign scene overrides Player.hurtKnockback's duration.
  campaignHurtIframes: 1.4, respawnIframes: 1.6,
  knockbackX: 170, knockbackY: -220, criticalMultiplier: 2,
  guardianHp: 3, guardianStompIframes: 0.18,
  stompHitstopMs: 38,
} as const;
export const STOMP = { minVelocity: 40, topTolerance: 12 } as const;
export const BOSS_HP_BY_CHAPTER = [12, 16, 18, 24] as const;
export const BOSS_COMBAT = {
  shotDamage: 1, stompDamage: 3, stompIframes: 0.18,
  stompTopOffset: 48, stompHalfWidth: 44,
} as const;
export const DROP_CHANCE = { attack: 0.24, invincible: 0.12, none: 0.64 } as const;
export const TOUCH = {
  stickDeadzone: 0.22, downThreshold: 0.5, stickRadius: 0.35, knobTravel: 24,
} as const;
export const SIMULATION = { maxDeltaMs: 50, stepSeconds: 1 / 60 } as const;

export const DEPTH = {
  sky: -120,
  far: -110,
  mid: -100,
  near: -90,
  fog: -85,
  backwall: -60,
  decor: -40,
  hazard: -10,
  terrain: 0,
  platform: 2,
  pickup: 6,
  enemy: 8,
  boss: 9,
  player: 10,
  projectile: 12,
  fx: 30,
  foreground: 40,
  ambient: 45,
} as const;
