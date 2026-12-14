// © 2026 Hublot_Cheung · Non-commercial study and collaborative development only.
const assert = require('node:assert/strict');
const load = require('./pure-loader.cjs')();
const {migrateV1ToV2, restoreRun} = load('src/progression/migrate.ts');
const {startRun, RunState, settleRun} = load('src/progression/runState.ts');
const {unlock, unlockRune, hasRune, upgradeFlask, spendEmber, dropPool, META} = load('src/progression/meta.ts');
const json = value => JSON.parse(JSON.stringify(value));
const {Rng}=load('src/core/rng.ts');
const rng=new Rng(42);rng.next();const savedRng=rng.snapshot();const following=rng.next();
rng.restore(savedRng);assert.equal(rng.next(),following);assert.throws(()=>rng.restore(-1));
const old = { unlocked: 4, levels: [{cleared:true,bestTime:123.4,shards:42,fragments:3,deaths:2}], exploration:['0:main:4'],
  journal:{ collected:['seal:0','memory:1'],achievements:['dawn','archivist'],kills:432,rooms:['0:main'], discovered:['boss0'] },
  settings:{music:0.3,sfx:0.9,shake:false,touchMode:'on',touchLayout:{jump:{x:84,y:71,size:75}}} };
const save = migrateV1ToV2(old);
assert.equal(save.version,2);
assert.deepEqual(json(save.journal.collected),old.journal.collected);
assert.deepEqual(json(save.journal.achievements),old.journal.achievements);
assert.deepEqual(json(save.levels[0]),old.levels[0]);
assert.deepEqual(json(save.exploration),old.exploration);
assert.deepEqual(json(save.settings.touchLayout.jump),old.settings.touchLayout.jump);
assert.equal(save.settings.music,.3);assert.equal(save.settings.shake,false);assert.equal(save.unlocked,4);
assert.deepEqual(json(migrateV1ToV2(JSON.stringify(save))),json(save));
for(const dirty of [null, false, 8, [], 'not-json', {levels:[null,{},'x'],settings:{music:Infinity,touchLayout:{jump:null}},journal:{kills:Infinity,achievements:'broken'},version:2,metaProgression:{ember:NaN,runes:['bad','vine'],flaskLevel:99,difficultyCell:-5},runState:{seed:'x',phase:'bad'}}]) {
  const out=migrateV1ToV2(dirty);assert.equal(out.version,2);assert(Number.isFinite(out.metaProgression.ember));assert.equal(out.runState,null);
}
const meta=save.metaProgression;
assert.equal(unlock(meta,'maul'),false);meta.ember=100;
assert(unlock(meta,'maul'));const balance=meta.ember;assert(unlock(meta,'maul'));assert.equal(meta.ember,balance);
assert(dropPool(meta).some(w=>w.id==='maul'));assert(!dropPool(meta).some(w=>w.id==='thorn'));
assert(unlockRune(meta,'vine'));assert(hasRune(meta,'vine'));assert(upgradeFlask(meta));
assert.equal(meta.flaskLevel,1);assert(!spendEmber(meta,-2));assert(!spendEmber(meta,NaN));
assert(hasRune(migrateV1ToV2(save).metaProgression,'vine'));
const run = new RunState(startRun('灯火 seed'));
assert.equal(run.send('clear'),false);assert.equal(run.phase,'ready');
run.enterScene('0:main');assert.equal(run.phase,'inChapter');
const scene={taken:['shard:a'],defeated:['enemy:a'],vaults:[['v',2]],bossDefeated:false,sealRecovered:false,position:{x:12,y:88}};
run.exitScene(scene);assert(run.send('rest'));assert.deepEqual(json(run.enterScene('0:main')),scene);
let snapshot=run.snapshot();snapshot.hp=3;snapshot.build.scrolls.ember=2;snapshot.build.scrolls.order=['ember','ember'];
snapshot.build.mutations=['tempo'];snapshot.temporary={ammo:3,shield:5};snapshot.kills=9;snapshot.shards=16;snapshot.elapsed=87;
const restored=RunState.restore(restoreRun(snapshot));
assert.equal(restored.snapshot().hp,3);assert.equal(restored.snapshot().build.scrolls.ember,2);
assert(restored.send('boss'));assert(restored.send('clear'));assert(restored.send('next'));
assert.equal(restored.snapshot().chapter,1);assert.equal(restored.snapshot().temporary.ammo,0);
assert.equal(restored.snapshot().build.scrolls.ember,2);assert.equal(restored.snapshot().build.mutations[0],'tempo');
assert.deepEqual(json(restored.snapshot().scenes),{});
const before=json(save);save.runState=snapshot;const earned=settleRun(save);
assert.equal(earned.ember,12);assert.equal(save.runState,null);assert.equal(meta.ember,before.metaProgression.ember+12);
assert.deepEqual(json(save.journal),before.journal);assert.deepEqual(json(save.settings),before.settings);
assert.deepEqual(json(save.exploration),before.exploration);assert.deepEqual(json(meta.unlockPool),before.metaProgression.unlockPool);
assert.equal(settleRun(save),null);assert.equal(meta.ember,before.metaProgression.ember+12);
assert(restored.onDeath());assert(!restored.send('enter'));assert.equal(restored.snapshot().temporary.shield,0);
snapshot.inventory.push('thorn');snapshot.build.loadout.primary='thorn';
const repaired=restoreRun({...snapshot,build:{...snapshot.build,loadout:{primary:'unknown'},scrolls:{ember:Infinity,order:['bad']},mutations:['bad','tempo'] }});
assert.equal(repaired.build.loadout.primary,'cinderblade');assert.equal(repaired.build.scrolls.ember,0);assert.equal(repaired.build.mutations.length,0);
console.log('PASS v1/v2 migration, corrupt data, purchases, rune persistence, run transitions, scene/build restoration and idempotent death settlement');
