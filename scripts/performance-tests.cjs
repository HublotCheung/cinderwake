// © 2026 Hublot_Cheung · Non-commercial study and collaborative development only.
const assert=require('node:assert/strict'),load=require('./pure-loader.cjs')();
const {particleCount}=load('src/core/performance.ts'),{migrateV1ToV2}=load('src/progression/migrate.ts');
const defaults=migrateV1ToV2({}).settings;
assert.equal(defaults.quality,'high');assert.equal(defaults.frameRate,60);assert.equal(defaults.particles,'full');
for(const quality of ['low','medium','high']) {
  let prev=-1;
  for(const particles of ['off','low','full']) {
    const n=particleCount(100,{...defaults,quality,particles});
    assert(n>=prev&&n<=100);prev=n;
    assert(particleCount(100,{...defaults,quality,particles,reducedMotion:true})<=n);
  }
}
assert.equal(particleCount(20,{...defaults,particles:'off'}),0);
assert.equal(migrateV1ToV2({settings:{quality:'ultra',frameRate:0,particles:100}}).settings.quality,'high');
const migrated=migrateV1ToV2({settings:{quality:'low',frameRate:30,particles:'off'}});
assert.equal(migrated.settings.frameRate,30);assert.equal(migrated.settings.particles,'off');
console.log('PASS defensive performance migration, particle budgets and reduced motion');
