// © 2026 Hublot_Cheung · Non-commercial study and collaborative development only.
const assert = require('node:assert/strict');
const load = require('./pure-loader.cjs')();
const cfg = load('src/game/config.ts');
const plain = value => JSON.parse(JSON.stringify(value));
assert.deepEqual(plain(cfg.MOVE), {
  gravityRise: 980, gravityFall: 1680, gravityApex: .5, jumpVelocity: -337,
  jumpCut: .44, maxFall: 430, runSpeed: 205, walkSpeed: 138, groundAccel: 3200,
  airAccel: 2200, groundDecel: 2600, airDecel: 1000, coyoteTime: .12,
  jumpBuffer: .16, crouchSpeed: 58, bounceSpeed: 290, stompBounce: 315,
  jumpLock: .1, dropLock: .08, jumpCutThreshold: -60, apexThreshold: 118,
  turnDecelMultiplier: 1.2, poundHorizontalMultiplier: .4, poundGravityMultiplier: 1.3,
  fallMargin: 40, bodyMaxX: 400, bodyMaxYMargin: 200,
  bodyWidth: 12, bodyHeight: 22, crouchHeight: 12, bodyOffsetX: 10,
  bodyOffsetY: 18, crouchOffsetY: 28,
});
assert.deepEqual(plain(cfg.COMBAT), {
  iframePriority: {roll:1,hurt:2,powerup:3},
  roll: {durationMs:280,iframeMs:180,speed:260,cooldownMs:450,recoveryMs:120},
  parry: {windowMs:150,reflectMultiplier:1.5,stunAmount:100,stunThreshold:100,
    stunMs:900,rewardIframesMs:180,tint:0xc8f5ff,sparks:12,ringScale:.7},
  hurtIframes: 1.35, campaignHurtIframes: 1.4, respawnIframes: 1.6,
  knockbackX: 170, knockbackY: -220, criticalMultiplier: 2,
  guardianHp: 3, guardianStompIframes: .18, stompHitstopMs: 38,
  growth: { damagePerScroll:.22,hpPerScroll:1,mutationSlots:3,mutationThreshold:2,
    lowHpThreshold:.5,lowHpBonus:.35,parryHeal:1,poundRadius:1.5,rangedBonus:.2,
    recoveryScale:.8,armorReduction:.25 },
  weapon: {flashMs:70,hitY:16,critTint:0xffdf84,tint:0xc8f5ff,particleCount:8,
    knockbackY:-60,knockbackMs:120,boltLifetimeMs:1100},
});
assert.deepEqual(plain(cfg.BOSS_HP_BY_CHAPTER), [12,16,18,24]);
assert.deepEqual(plain(cfg.STOMP), {minVelocity:40,topTolerance:12});
assert.deepEqual(plain(cfg.DROP_CHANCE), {attack:.24,invincible:.12,none:.64});
assert.equal(cfg.DROP_CHANCE.attack + cfg.DROP_CHANCE.invincible, .36);
assert.deepEqual(plain(cfg.CAMPAIGN), {
  initialHp: 3, heartCap: 5, quickChapterSeconds: 360, respawnDelayMs: 1150,
  resultDelayMs: 1500, fallDeathMargin: 80, hudInterval: .1, arrivalToastMs: 3300,
  bossEntryOffset: 8, travelFadeMs: 260, travelRestartMs: 270,
  headProbe: {halfWidth: 6, heightFromFeet: 23, width: 12, height: 11},
  platformDrop: {supportTolerance: 5, clearMargin: 1, minSpeed: 110, platformSpeedMargin: 90},
  pound: {enemyX: 44, enemyY: 30, crateX: 46, crateY: 34, crateBodyY: 40},
  camera: {followX: .14, followY: .12, deadzoneW: 90, deadzoneH: 64,
    fadeInMs: 520, respawnFadeMs: 320, lookDistance: 26, lookLerp: .04},
});
assert.deepEqual(plain(cfg.PROJECTILES), {
  cullMargin: 40,
  spit: {offsetX:10, offsetY:14, body:8, gravity:[460,280,190,520], aimScale:.75,
    maxSpeedX:160, marshChapter:2, marshSpeedY:-130, speedY:-190,
    tint:[0xffb066,0x9bdae9,0xc1e296,0xe6b6d0], lifetimeMs:5000},
  bolt: {cooldown:.26, offsetX:13, crouchY:7, standingY:16, width:14, height:6,
    bodyX:3, bodyY:7, speed:380, lifetimeMs:1100},
  shockwave: {offsetY:10, tint:0xffb066, scale:3.2, width:14, height:18,
    speed:250, pulseScale:4.2, pulseMs:160, lifetimeMs:900},
  volley: {targetY:12, spacing:34, offsetY:6, scale:1.4, tint:0xffc27a, body:8,
    gravity:490, spread:1.6, speed:190, lift:60, lifetimeMs:5000},
});
assert.deepEqual(plain(cfg.WORLD_INTERACTION), {
  crumble: {topOffset:4,tolerance:8,delay:.55,fallY:30,fadeMs:320,respawnMs:3000,
    shakeX:1,shakeMs:40,shakeRepeats:5},
  crateShards:1,capsuleShards:3,droneShards:2,enemyShards:1,discoverX:190,discoverY:130,
  summon: {maxAlive:5,edgeTiles:6,tileOffset:.5,floorTiles:2},
  bossReward: {delayMs:1200,pickupX:8,pickupY:28,effectY:24,toastMs:4500,
    resolvedToastMs:5200,musicDelayMs:1600,endingChapter:3},
});
assert.deepEqual(plain(cfg.BOSS_COMBAT), {
  shotDamage:1,stompDamage:3,stompIframes:.18,stompTopOffset:48,stompHalfWidth:44,
  bodyWidth:62,bodyHeight:66,bodyOffsetX:25,bodyOffsetY:30,
});
// Structural literals: flags, half origins, pair arithmetic and ms/second conversion.
// Tuning, collision sizes, lifetimes and presentation parameters must be named.
const ts = require('typescript'), fs = require('node:fs');
for (const file of ['src/game/scenes/GameScene.ts','src/game/Player.ts','src/entities/boss/BossView.ts']) {
  const ast = ts.createSourceFile(file, fs.readFileSync(file,'utf8'), ts.ScriptTarget.Latest, true);
  const visit = node => {
    if (ts.isNumericLiteral(node)) assert([0,1,2,.5,1000].includes(Number(node.text)),
      `${file}:${ast.getLineAndCharacterOfPosition(node.getStart()).line+1}: unnamed numeric parameter ${node.text}`);
    ts.forEachChild(node,visit);
  };
  visit(ast);
}
console.log('PASS movement, combat, camera, collision, projectile and interaction snapshots; numeric boundary guard');
