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
  hurtIframes: 1.35, campaignHurtIframes: 1.4, respawnIframes: 1.6,
  knockbackX: 170, knockbackY: -220, criticalMultiplier: 2,
  guardianHp: 3, guardianStompIframes: .18, stompHitstopMs: 38,
});
assert.deepEqual(plain(cfg.BOSS_HP_BY_CHAPTER), [12,16,18,24]);
assert.deepEqual(plain(cfg.STOMP), {minVelocity:40,topTolerance:12});
assert.deepEqual(plain(cfg.DROP_CHANCE), {attack:.24,invincible:.12,none:.64});
assert.equal(cfg.DROP_CHANCE.attack + cfg.DROP_CHANCE.invincible, .36);
console.log('PASS movement, combat, stomp, boss HP and drop snapshots');
