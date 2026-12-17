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
  iframePriority: { roll: 1, hurt: 2, powerup: 3 },
  roll: { durationMs: 280, iframeMs: 180, speed: 260, cooldownMs: 450, recoveryMs: 120 },
  parry: { windowMs: 150, reflectMultiplier: 1.5, stunAmount: 100, stunThreshold: 100,
    stunMs: 900, rewardIframesMs: 180, tint: 0xc8f5ff, sparks: 12, ringScale: 0.7 },
  hurtIframes: 1.35,
  // Existing campaign scene overrides Player.hurtKnockback's duration.
  campaignHurtIframes: 1.4, respawnIframes: 1.6,
  knockbackX: 170, knockbackY: -220, criticalMultiplier: 2,
  guardianHp: 3, guardianStompIframes: 0.18,
  stompHitstopMs: 38,
  growth: { damagePerScroll: 0.22, hpPerScroll: 1, mutationSlots: 3, mutationThreshold: 2,
    lowHpThreshold: 0.5, lowHpBonus: 0.35, parryHeal: 1, poundRadius: 1.5,
    rangedBonus: 0.2, recoveryScale: 0.8, armorReduction: 0.25 },
  weapon: { flashMs: 70, hitY: 16, critTint: 0xffdf84, tint: 0xc8f5ff,
    particleCount: 8, knockbackY: -60, knockbackMs: 120, boltLifetimeMs: 1100 },
} as const;
export const STOMP = { minVelocity: 40, topTolerance: 12 } as const;
export const BOSS_HP_BY_CHAPTER = [12, 16, 18, 24] as const;
export const BOSS_COMBAT = {
  shotDamage: 1, stompDamage: 3, stompIframes: 0.18,
  stompTopOffset: 48, stompHalfWidth: 44,
  bodyWidth: 62, bodyHeight: 66, bodyOffsetX: 25, bodyOffsetY: 30,
} as const;
export const BOSS_VISUAL = {
  sleepTint: 0x8a7f74, sleepAlpha: 0.9, sleepPulseMs: 1200, volleyAnimMs: 220,
  intro: { shake: 0.012, shakeMs: 900, flash: [220, 120, 40, 25], sparkY: 50, sparks: 22, tint: 0xff9a5e },
  launchDust: 8,
  impact: { shake: 0.015, shakeMs: 320, dust: 18, scale: 1.4 },
  volley: { offsetY: 42, phase3Count: 5, count: 3, phase3: 3 },
  summon: { marshChapter: 2, offsetY: 32, count: 3 },
  cue: { offsetY: 34, marshTint: 0xa1d9ac, tint: 0xffb775, scale: 0.55 },
  dash: { offsetY: 40, sparks: 6, tint: 0xffb066 },
  hit: { heavyThreshold: 1, heavyShake: 0.01, shake: 0.0035, heavyShakeMs: 160,
    shakeMs: 65, sparkY: 44, heavySparks: 18, sparks: 8, tint: 0xffd9a3,
    flashTint: 0xffe1b0, flashMs: 90 },
  phase: { shake: 0.01, shakeMs: 600 },
} as const;
export const DROP_CHANCE = { attack: 0.24, invincible: 0.12, none: 0.64 } as const;
export const TOUCH = {
  stickDeadzone: 0.22, downThreshold: 0.5, stickRadius: 0.35, knobTravel: 24,
} as const;
export const SIMULATION = { maxDeltaMs: 50, stepSeconds: 1 / 60 } as const;

/** Campaign collision and progression values; seconds unless suffixed Ms. */
export const CAMPAIGN = {
  initialHp: PLAYER_MAX_HP, heartCap: 5, quickChapterSeconds: 360,
  respawnDelayMs: 1150, resultDelayMs: 1500, fallDeathMargin: 80,
  hudInterval: 0.1, arrivalToastMs: 3300, bossEntryOffset: 8,
  travelFadeMs: 260, travelRestartMs: 270,
  headProbe: { halfWidth: 6, heightFromFeet: 23, width: 12, height: 11 },
  platformDrop: { supportTolerance: 5, clearMargin: 1, minSpeed: 110, platformSpeedMargin: 90 },
  pound: { enemyX: 44, enemyY: 30, crateX: 46, crateY: 34, crateBodyY: 40 },
  camera: { followX: 0.14, followY: 0.12, deadzoneW: 90, deadzoneH: 64,
    fadeInMs: 520, respawnFadeMs: 320, lookDistance: 26, lookLerp: 0.04 },
} as const;

export const PLAYER_VISUAL = {
  hurtPoseMs: 200,
  bounceSquashX: 1.18, bounceSquashY: 0.82,
  jumpDust: 4, jumpDustScale: 0.7, jumpSquashX: 0.84, jumpSquashY: 1.14,
  landMinSpeed: 220, heavyLandSpeed: 380, heavyLandDust: 9, lightLandDust: 5,
  landSeconds: 0.11, landShake: 0.0022, landShakeMs: 90,
  dustMinSpeed: 130, runDustInterval: 0.11, walkDustInterval: 0.17,
  dustOffset: 7, dustScale: 0.55, blinkFrequency: 0.04, blinkAlpha: 0.35,
  runClockBase: 0.4, runClockSpeed: 120, animMinSpeed: 14, animBase: 0.55, animSpeed: 210,
} as const;

export const LIGHTING = {
  maxLamps: 48, lampY: 24, tint: 0xffbe78, lampScale: 1.6,
  lampAlpha: 0.32, playerScale: 0.8, periodMs: 680, pulse: 0.08,
  backgroundTint: 0xa3acb2, farAlpha: 0.8, nearAlpha: 0.78,
} as const;

export const AUTO_HIT = { maxRange: 220, vertical: 36, rayStep: 8 } as const;

export const PROJECTILES = {
  cullMargin: 40,
  spit: { offsetX: 10, offsetY: 14, body: 8, gravity: [460, 280, 190, 520],
    aimScale: 0.75, maxSpeedX: 160, marshChapter: 2, marshSpeedY: -130, speedY: -190,
    tint: [0xffb066, 0x9bdae9, 0xc1e296, 0xe6b6d0], lifetimeMs: 5000 },
  bolt: { cooldown: 0.26, offsetX: 13, crouchY: 7, standingY: 16, width: 14,
    height: 6, bodyX: 3, bodyY: 7, speed: 380, lifetimeMs: 1100 },
  shockwave: { offsetY: 10, tint: 0xffb066, scale: 3.2, width: 14, height: 18,
    speed: 250, pulseScale: 4.2, pulseMs: 160, lifetimeMs: 900 },
  volley: { targetY: 12, spacing: 34, offsetY: 6, scale: 1.4, tint: 0xffc27a,
    body: 8, gravity: 490, spread: 1.6, speed: 190, lift: 60, lifetimeMs: 5000 },
} as const;

export const WORLD_INTERACTION = {
  crumble: { topOffset: 4, tolerance: 8, delay: 0.55, fallY: 30, fadeMs: 320,
    respawnMs: 3000, shakeX: 1, shakeMs: 40, shakeRepeats: 5 },
  crateShards: 1, capsuleShards: 3, droneShards: 2, enemyShards: 1,
  discoverX: 190, discoverY: 130,
  summon: { maxAlive: 5, edgeTiles: 6, tileOffset: 0.5, floorTiles: 2 },
  bossReward: { delayMs: 1200, pickupX: 8, pickupY: 28, effectY: 24, toastMs: 4500,
    resolvedToastMs: 5200, musicDelayMs: 1600, endingChapter: 3 },
} as const;

/** Presentation parameters are separate from simulation tuning. */
export const SCENE_VISUAL = {
  artDepth: 7, hintBottom: 37, hintMargin: 40, hintPaddingX: 6, hintPaddingY: 4, hintDepth: 60,
  switchDepth: 8, switchScale: 0.7,
  glow: { initialX: 8, initialY: 16, followY: 17, tint: 0xf0a75e, scale: 0.8, alpha: 0.3 },
  shield: { tint: 0xa1ead3, scale: 0.65, warningSeconds: 3, warningAlpha: 0.35, alpha: 0.65 },
  decor: { nearX: 32, nearY: 85, bendSpeed: 1600, maxBend: 0.12, lerp: 10,
    dustSpeed: 70, dustHz: 4, dustY: 3, dustCount: 2, marshTint: 0xb5d88b, tint: 0xd5b88a },
  sparkTint: 0xffd9a3, emberTint: 0xffb066, boltTint: 0xffd391,
  projectileHitCount: 5, projectileWallCount: 4, ringScale: 0.7,
  pound: { shake: 0.008, shakeMs: 180, dust: 14, dustScale: 1.25,
    ringY: 4, ringTint: 0xffc27a, ringScale: 0.85 },
  shockwaveDust: { offsetY: 4, lifespan: 500, speed: { min: 80, max: 190 },
    angle: { min: 200, max: 340 }, scale: { start: 1.2, end: 0 },
    alpha: { start: 0.5, end: 0 }, tint: 0xbda98c, quantity: 14, reducedCount: 4, cleanupMs: 650 },
  volley: { shake: 0.005, shakeMs: 120 },
  summon: { sparkY: 10, sparks: 10 },
  bossDeath: { shake: 0.02, shakeMs: 1200, flash: [400, 255, 190, 120],
    bursts: 8, intervalMs: 140, spreadX: 50, minY: 10, maxY: 60, sparks: 16,
    dust: 8, dustScale: 1.3, burstShake: 0.008, burstShakeMs: 200,
    glowAlpha: 0.55, glowFrom: 0.3, glowTo: 0.75, scaleFrom: 1.2, scaleTo: 1.9, pulseMs: 1400 },
  hurt: { flash: [120, 190, 70, 50], shake: 0.008, shakeMs: 180, sparkY: 12,
    sparks: 10, tint: 0xff8a6a, squashX: 1.2, squashY: 0.85 },
  death: { shake: 0.012, shakeMs: 420, flash: [260, 150, 40, 30], dust: 10, dustScale: 1.2 },
  respawn: { ringY: 10, tint: 0xffc27a, scale: 0.8 },
  complete: { flash: [400, 255, 220, 160], shake: 0.008, shakeMs: 700,
    glowAlpha: 0.7, sparkY: 70, sparks: 32, ringDelayMs: 300, ringY: 16, ringScale: 1.2 },
  drop: { dust: 4, scale: 0.6 },
  travelColor: [5, 12, 17],
} as const;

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
