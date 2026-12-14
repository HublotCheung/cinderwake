// © 2026 Hublot_Cheung · Non-commercial study and collaborative development only.
const assert=require('node:assert/strict');
const load=require('./pure-loader.cjs')();
const {Rng}=load('src/core/rng.ts');
const {ENEMY_CONFIG,ENCOUNTER}=load('src/combat/enemies.ts');
const {applyAffixes,blockedByShield,AFFIX_IDS,ELITE}=load('src/combat/affixes.ts');
const base=ENEMY_CONFIG.guardian,snapshot=JSON.stringify(base);
const all=applyAffixes(base,[...AFFIX_IDS,'rage'],new Rng(1));
assert.equal(all.hp,base.hp*ELITE.rageHp);
assert.equal(all.contactDamage,base.contactDamage*ELITE.rageDamage);
assert.equal(all.speed,base.speed*ELITE.hasteSpeed);
assert.equal(all.recoverMs,base.recoverMs*ELITE.hasteRecovery);
assert.equal(all.thorns,ELITE.thornsDamage);
assert.equal(all.dropMultiplier,2);
assert(all.ward);
assert.equal(JSON.stringify(base),snapshot);
assert(blockedByShield(true,all,100,ENCOUNTER.shieldBreakDamage));
assert(!blockedByShield(false,all,1,ENCOUNTER.shieldBreakDamage),'parry removes ward');
assert(blockedByShield(true,base,1,ENCOUNTER.shieldBreakDamage));
assert(!blockedByShield(true,base,3,ENCOUNTER.shieldBreakDamage),'ordinary armor allows heavy break');
for(const cfg of Object.values(ENEMY_CONFIG)){
  const rage=applyAffixes(cfg,['rage'],new Rng(9));
  assert(rage.windupMs>=cfg.windupMs);
  assert(rage.windupMs>=rage.contactDamage*ELITE.minimumWarningPerDamage);
}
console.log('PASS five composable affixes, no base mutation or double stack, ward/parry and armor rules');
const {CELLS,clampCell,scaleForCell,healingPointCount}=load('src/progression/difficulty.ts');
const {SeededLevelProvider}=load('src/level/provider.ts');
const {startRun}=load('src/progression/runState.ts');
const {restoreRun}=load('src/progression/migrate.ts');
const {BossFsm}=load('src/entities/boss/bossFsm.ts');
const {BOSS_HP_BY_CHAPTER}=load('src/game/config.ts');
assert.equal(clampCell(-2),0);assert.equal(clampCell(10),4);assert.equal(clampCell(NaN),0);
let previousHealing=Infinity;
for(let cell=0;cell<=4;cell++){
  const scaled=scaleForCell(base,cell);
  assert.equal(scaled.hp,base.hp*CELLS[cell].hp);
  assert.equal(scaled.contactDamage,base.contactDamage*CELLS[cell].damage);
  assert(healingPointCount(8,cell)<=healingPointCount(8,Math.max(0,cell-1)));
  assert.equal(startRun('difficulty',0,cell).difficultyCell,cell);
  assert.equal(restoreRun({...startRun('difficulty',0,cell),phase:'inChapter'}).difficultyCell,cell);
  const generated=new SeededLevelProvider('difficulty',cell).get(0,'main');
  assert(generated.report.reachable);
  assert(generated.report.healPoints<=previousHealing);
  previousHealing=generated.report.healPoints;
  for(let chapter=0;chapter<4;chapter++){
    const boss=new BossFsm(chapter,200,200,0,400,()=>.5,cell);
    assert.equal(boss.maxHp,BOSS_HP_BY_CHAPTER[chapter]*CELLS[cell].hp);
    boss.start();boss.shot(boss.maxHp*.4);assert.equal(boss.phase,2);
    boss.shot(boss.maxHp*.35);assert.equal(boss.phase,3);
    boss.shot(boss.maxHp);assert(boss.dead);
  }
}
assert.equal(previousHealing,0);
assert.equal(restoreRun({...startRun('old'),difficultyCell:undefined,phase:'inChapter'}).difficultyCell,0);
assert.equal(JSON.stringify(base),snapshot);
console.log('PASS cell 0–4 scaling, clamping, reduced healing, persistence and all boss phase thresholds');
