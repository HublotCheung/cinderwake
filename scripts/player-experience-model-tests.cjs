// © 2026 Hublot_Cheung · Non-commercial study and collaborative development only.
const assert=require('node:assert/strict');
const load=require('./pure-loader.cjs')();
const {SeededLevelProvider}=load('src/level/provider.ts');
const {RunState,startRun}=load('src/progression/runState.ts');
const {restoreRun}=load('src/progression/migrate.ts');
const serial=v=>JSON.stringify(v);
for(let chapter=0;chapter<4;chapter++) {
  const a=new SeededLevelProvider('player-loop'),b=new SeededLevelProvider('player-loop');
  const main=a.get(chapter,'main').room;
  assert.equal(main.passages.length,2);
  assert(main.regions.some(r=>r.role==='shop'));
  assert(main.regions.some(r=>r.role==='rest'));
  assert(main.regions.slice(1).every((r,i)=>r.role!=='combat'||main.regions[i].role!=='combat'));
  for(const area of ['upper','depths']){
    const room=a.get(chapter,area).room;
    assert.equal(room.area,area);assert.equal(room.height,62);
    assert.equal(serial(room),serial(b.get(chapter,area).room));
    assert.equal(room.entities.filter(e=>e.type==='scroll').length,3);
    assert(room.passages.some(p=>p.to==='main'));
    assert.equal(new SeededLevelProvider('player-loop',4).get(chapter,area).room.entities
      .filter(e=>e.type==='heart'||e.type==='checkpoint').length,0);
  }
}
const r=new RunState(startRun('separate-areas'));
const snapshot=taken=>({taken:[taken],defeated:[],vaults:[],bossDefeated:false,sealRecovered:false,position:{x:88,y:256}});
r.enterScene('0:main');r.exitScene(snapshot('relay:0:main'));
assert.equal(r.enterScene('0:upper'),null);r.exitScene(snapshot('upper-scroll'));
assert.equal(r.enterScene('0:main').taken[0],'relay:0:main');
const old=r.snapshot();delete old.flasks;
assert.equal(restoreRun(old).flasks,1);
for(const [value,expected] of [[NaN,1],[Infinity,1],[-2,0],[100,4],[0,0]]) {
  assert.equal(restoreRun({...r.snapshot(),flasks:value}).flasks,expected);
}
assert.equal(restoreRun({...r.snapshot(),flasks:0,sceneId:'0:upper'}).sceneId,'0:upper');
console.log('PASS four chapter branch access, cell-4 branch healing removal, deterministic maps, room rhythm, independent scene snapshots, depleted/legacy/corrupt flask migration.');
