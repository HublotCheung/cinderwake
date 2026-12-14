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
