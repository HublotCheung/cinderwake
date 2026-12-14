// © 2026 Hublot_Cheung · Non-commercial study and collaborative development only.
const assert = require('node:assert/strict');
const load = require('./pure-loader.cjs')();
const { RollAction } = load('src/combat/roll.ts');
const cfg = {durationMs:280,iframeMs:180,speed:260,cooldownMs:450,recoveryMs:120};
const roll = new RollAction(cfg);
assert.equal(roll.phase(0),'idle');
assert(roll.begin(0,-1));
assert.equal(roll.iframeUntil(),180);
assert.equal(roll.facing(),-1);
assert.equal(roll.phase(279.999),'roll');
assert.equal(roll.phase(280),'recover');
assert.equal(roll.phase(399.999),'recover');
assert.equal(roll.phase(400),'idle');
assert.equal(roll.begin(449.999,1),false);
assert(roll.begin(450,1));
assert.equal(roll.begin(451,-1),false);
assert.equal(roll.facing(),1);
for(const step of [1000/30,1000/60,1000/144,7]) {
  roll.reset(); assert(roll.begin(0,-1));
  let x=0;
  for(let t=0;t<400;t+=step)x+=roll.velocity(t,step)*step/1000;
  assert(Math.abs(x+72.8)<1e-8,`fixed displacement at ${step}ms: ${x}`);
}
roll.reset();
assert.equal(roll.cooldown(0),0);
assert.equal(roll.begin(NaN,1),false);
console.log('PASS roll direction lock, timing boundaries, cooldown, reset and frame-independent distance');
