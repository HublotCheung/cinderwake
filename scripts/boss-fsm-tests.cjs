// © 2026 Hublot_Cheung · Non-commercial study and collaborative development only.
const assert = require('node:assert/strict');
const load = require('./pure-loader.cjs')();
const { BossFsm } = load('src/entities/boss/bossFsm.ts');
const { bossPhase, choosePattern } = load('src/entities/boss/bossPatterns.ts');
for (let chapter=0;chapter<4;chapter++) {
  const b = new BossFsm(chapter,200,200,0,400,()=>.5);
  assert(!b.shot()); b.start(); assert.equal(b.state,'intro');
  b.update(1.5,100,200,200); assert.equal(b.state,'walk');
  b.update(1.1,100,200,200); assert.equal(b.state,'idle');
  b.update(.35,100,200,200);
  assert.equal(b.state,['windup','volley','summon','windup'][chapter]);
  b.drain();
  for(let i=0;i<300;i++) b.update(1/60,100,b.x,b.y);
  const events=b.drain();
  assert(events.some(e=>e.kind===['impact','volley','summon','impact'][chapter]));
  const hp=b.hp;
  assert(b.stomp(b.x,b.y-48,1));
  assert.equal(b.hp,hp-3);
  assert(!b.stomp(b.x,b.y-48,1));
  assert(b.shot()); // Independent projectiles keep their existing vulnerability.
  while(!b.dead) b.shot();
  assert.equal(b.hp,0); assert(!b.shot());
  assert(!b.fsm.can('walk'));
}
assert.equal(bossPhase(9,12),1);
assert.equal(bossPhase(8,12),2);
assert.equal(bossPhase(4,12),3);
assert.equal(choosePattern(1,1,2,true,0).state,'dashwindup');
assert.equal(choosePattern(2,1,2,true,0).state,'volley');
assert.equal(choosePattern(3,3,1,true,.7).state,'dashwindup');
assert.equal(choosePattern(3,3,1,false,.7).state,'summon');
console.log('PASS four boss cycles, phase boundaries, patterns, stomp gating and terminal death');
