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
