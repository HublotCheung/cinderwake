// © 2026 Hublot_Cheung · Non-commercial study and collaborative development only.
const assert=require('node:assert/strict'),fs=require('node:fs'),load=require('./pure-loader.cjs')();
const {BALANCE}=load('src/balance/tables.ts'),{simulateBoss}=load('src/balance/simulate.ts');
const matrix=[];
for(const w of BALANCE.weapons)for(let chapter=0;chapter<4;chapter++)for(let cell=0;cell<5;cell++){
  const base=simulateBoss(w.id,chapter,cell),grown=simulateBoss(w.id,chapter,cell,5);
  assert(Number.isFinite(base.idealSeconds)&&base.idealSeconds>0);
  assert(grown.hits<=base.hits&&grown.idealSeconds<=base.idealSeconds);
  if(cell>0)assert(base.hits>=simulateBoss(w.id,chapter,cell-1).hits);
  matrix.push(base);
}
assert.deepEqual(JSON.parse(JSON.stringify(simulateBoss('cinderblade',3,0))),{
  weaponId:'cinderblade',chapter:3,cell:0,scrolls:0,hp:24,damage:1,hits:24,idealSeconds:9.635
});
assert.equal(simulateBoss('cinderblade',3,4).hits,51);
assert.throws(()=>simulateBoss('cinderblade',4,0));
assert.throws(()=>simulateBoss('cinderblade',0,0,-1));
assert.equal(Object.values(BALANCE.drops).reduce((a,b)=>a+b,0),1);
assert.equal(BALANCE.cells[4].healing,0);
const copyright='© 2026 Hublot_Cheung · Non-commercial study and collaborative development only.';
const snapshot={copyright,...JSON.parse(JSON.stringify(BALANCE))};
const simulation={copyright,scenarios:JSON.parse(JSON.stringify(matrix))};
if(process.argv.includes('--write')){
  fs.mkdirSync('balance',{recursive:true});
  fs.writeFileSync('balance/tables.json',JSON.stringify(snapshot,null,2)+'\n');
  fs.writeFileSync('balance/boss-simulation.json',JSON.stringify(simulation,null,2)+'\n');
}
assert.deepEqual(snapshot,JSON.parse(fs.readFileSync('balance/tables.json','utf8')));
assert.deepEqual(simulation,JSON.parse(fs.readFileSync('balance/boss-simulation.json','utf8')));
console.log('PASS 160 weapon/chapter/cell budgets, starter viability, cell challenge and exact balance snapshot');
