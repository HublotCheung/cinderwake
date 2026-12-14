// © 2026 Hublot_Cheung · Non-commercial study and collaborative development only.
const assert = require('node:assert/strict');
const load = require('./pure-loader.cjs')();
const {tryParry,accumulateStun} = load('src/combat/parry.ts');
const cfg = {equipped:true,windowMs:150};
assert.equal(tryParry(100,100,cfg),'success');
assert.equal(tryParry(100,250,cfg),'success');
assert.equal(tryParry(100,250.001,cfg),'fail');
assert.equal(tryParry(100,99.999,cfg),'fail');
assert.equal(tryParry(100,120,{...cfg,equipped:false}),'no-charm');
assert.equal(tryParry(-Infinity,120,cfg),'fail');
assert.equal(tryParry(NaN,120,cfg),'fail');
let meter=0;
for(let i=0;i<3;i++){
  const result=accumulateStun(meter,1,3);
  assert.equal(result.stunned,i===2);
  meter=result.value;
}
assert.equal(meter,0);
assert.equal(accumulateStun(0,5,3).stunned,true);
assert.equal(accumulateStun(1,-5,3).value,1);
console.log('PASS parry early/exact/late boundaries, charm gating and stun threshold reset');
