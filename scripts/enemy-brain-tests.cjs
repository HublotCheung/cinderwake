// © 2026 Hublot_Cheung · Non-commercial study and collaborative development only.
const assert = require('node:assert/strict');
const { EnemyBrain } = require('./pure-loader.cjs')()('src/entities/enemies/enemyBrain.ts');
const sense = {x:0,y:0,playerX:50,playerY:0,playerDead:false,elapsed:0,nowMs:0,blockedLeft:false,blockedRight:false,ledge:false,hazard:false};
const guardian = new EnemyBrain('guardian',0,0,0,0,()=>0);
guardian.shootTimer = 0;
assert(guardian.update(.01,sense).beganAttack);
assert.equal(guardian.fsm.state,'windup');
assert.equal(guardian.update(.55,sense).vx,0);
assert.equal(guardian.update(.011,sense).vx,175);
assert.equal(guardian.fsm.state,'active');
assert.equal(guardian.update(.38,sense).vx,0);
assert.equal(guardian.fsm.state,'recover');
guardian.update(2.2,{...sense,playerX:500});
assert.equal(guardian.fsm.state,'idle');
const spitter = new EnemyBrain('spitter',0,0,0,0,()=>.5);
spitter.shootTimer = 0;
assert(spitter.update(.01,sense).beganAttack);
assert(!spitter.update(.159,sense).fire);
assert(spitter.update(.002,sense).fire);
assert(!spitter.update(.01,sense).fire);
spitter.update(.12,sense);
assert.equal(spitter.fsm.state,'recover');
const crawler = new EnemyBrain('crawler',0,0,0,0,()=>0);
assert.equal(crawler.update(.016,sense).vx,-38);
crawler.update(.016,{...sense,blockedLeft:true});
assert.equal(crawler.dir,1);
crawler.update(.016,{...sense,ledge:true});
assert.equal(crawler.dir,-1);
const drone = new EnemyBrain('drone',2,0,0,0,()=>0);
const first=drone.update(.016,{...sense,nowMs:1000});
assert(Math.abs(first.vx- Math.sin(1.5)*13*4)<1e-9);
assert(Math.abs(first.vy- Math.sin(1.5*.8)*16*4)<1e-9);
console.log('PASS guardian/spitter phases, one-shot emission, crawler ledges and theme drone motion');
const load = require('./pure-loader.cjs')();
const { ENEMY_CONFIG, THEME_ENEMIES } = load('src/combat/enemies.ts');
for (const cfg of Object.values(ENEMY_CONFIG)) {
  assert(cfg.windupMs > 0);
  if(cfg.contactDamage>1) assert(cfg.windupMs>=600, `${cfg.kind}: stronger hit must grant longer warning`);
  const brain=new EnemyBrain(cfg.kind,0,0,0,0,()=>0);
  brain.shootTimer=0;
  const near={...sense,playerX:20,playerY:0};
  const cue=brain.update(.001,near);
  assert(cue.beganAttack && cue.windup && !cue.activate,cfg.kind);
  // Keep native guardian trigger-step accounting.
  brain.update((cfg.windupMs-2)/1000,{...near,playerX:300});
  assert.equal(brain.fsm.state,'windup',cfg.kind);
  assert.equal(brain.targetX,20,'target locks at warning');
  assert(brain.update(.003,near).activate,cfg.kind);
  assert(!brain.update(.001,near).activate,'one activation per attack');
  brain.addStun(100,10);
  assert(brain.stunned(11));
  assert(!brain.update(.016,{...near,nowMs:11}).activate,'stun cancels attacks');
}
for(const pool of THEME_ENEMIES) assert.equal(new Set(pool).size,8);
const { generateLevel }=load('src/level/guarantee.ts');
for(let chapter=0;chapter<4;chapter++){
  const seen=new Set();
  for(let seed=1;seed<=100;seed++) for(const e of generateLevel(seed,chapter).level.entities)
    if(ENEMY_CONFIG[e.type]) seen.add(e.type);
  assert.equal(seen.size,8,`theme ${chapter} has eight generated enemy types`);
}
console.log('PASS eight theme enemies, deterministic population, locked targets, damage-scaled warnings and stun cancellation');
