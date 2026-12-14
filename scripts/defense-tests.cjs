// © 2026 Hublot_Cheung · Non-commercial study and collaborative development only.
const assert = require('node:assert/strict');
const load = require('./pure-loader.cjs')();
const {PlayerCombat} = load('src/entities/player/PlayerCombat.ts');
const {EnemyBrain} = load('src/entities/enemies/enemyBrain.ts');
const {samplePad} = load('src/game/controller.ts');
const {KeyboardAdapter} = load('src/input/keyboard.ts');
const c = new PlayerCombat();
assert(c.roll(0,1));
c.guard(10);
assert.equal(c.parry(10),false,'guard cannot cancel roll');
c.iframes.grant(1510,'hurt',160,2);
assert.equal(c.iframes.current(170),'hurt');
c.syncPowerup(170,2);
assert.equal(c.iframes.current(180),'powerup');
c.syncPowerup(190,0);
assert.equal(c.iframes.active(190),false);
c.reset(500); c.guard(500); c.charm=null;
assert.equal(c.parry(500),false);
c.charm='lantern';
assert(c.parry(650));
assert.equal(c.parry(650),false,'one press is consumed once');
c.guard(700);assert.equal(c.parry(851),false);
c.reset(900);assert.equal(c.parry(900),false);
const brain = new EnemyBrain('guardian',0,0,0,0,()=>.5);
brain.fsm.send('windup'); brain.fsm.send('active');
brain.addStun(50,0); assert.equal(brain.fsm.state,'active');
brain.addStun(50,10); assert.equal(brain.fsm.state,'stun');
const sense={x:0,y:0,playerX:10,playerY:0,playerDead:false,elapsed:0,
  nowMs:909,blockedLeft:false,blockedRight:false,ledge:false,hazard:false};
assert.equal(brain.update(.016,sense).vx,0);
brain.update(.016,{...sense,nowMs:910});
assert.equal(brain.fsm.state,'idle');
const keyboard=new KeyboardAdapter();
for(const code of ['KeyK','KeyL']){
  keyboard.record(code,true,false,false);
  const sampled=keyboard.sample({});assert(sampled.rollPressed&&!sampled.jumpPressed);
}
keyboard.record('KeyF',true,false,false);assert(keyboard.sample({}).guardPressed);
const pad=samplePad({id:'Xbox',axes:[],buttons:Array.from({length:17},(_,i)=>({pressed:i===1||i===4}))});
assert(pad.roll&&pad.guard&&!pad.run&&!pad.attack);
console.log('PASS defense runtime state, consumed parry, equipment gate, stun recovery and device mappings');
