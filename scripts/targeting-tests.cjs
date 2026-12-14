// © 2026 Hublot_Cheung · Non-commercial study and collaborative development only.
const assert=require('node:assert/strict'),load=require('./pure-loader.cjs')();
const {nearestTarget}=load('src/combat/targeting.ts'),{migrateV1ToV2}=load('src/progression/migrate.ts');
const origin={x:0,y:0},left={x:-20,y:0,alive:true},right={x:30,y:0,alive:true};
assert.equal(nearestTarget(origin,[right,left],44,20,()=>true),left);
assert.equal(nearestTarget(origin,[left,right],44,20,t=>t!==left),right);
assert.equal(nearestTarget(origin,[{...left,alive:false},{...right,y:25}],44,20,()=>true),null);
assert.equal(nearestTarget(origin,[right],29,20,()=>true),null);
assert.equal(nearestTarget(origin,[],44,20,()=>true),null);
assert.equal(migrateV1ToV2({}).settings.autoHit,false);
assert.equal(migrateV1ToV2({settings:{autoHit:true}}).settings.autoHit,true);
assert.equal(migrateV1ToV2({settings:{autoHit:'yes'}}).settings.autoHit,false);
console.log('PASS stable nearest visible target, distance/height/death filtering and opt-in save migration');
