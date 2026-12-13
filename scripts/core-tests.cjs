// © 2026 Hublot_Cheung · Non-commercial study and collaborative development only.
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const ts = require('typescript');
const cache = new Map();
const storage = new Map();
const localStorage = { getItem: key => storage.get(key) ?? null, setItem: (key, value) => storage.set(key, value) };
function load(file) {
  file = path.resolve(file);
  if (cache.has(file)) return cache.get(file);
  const module = { exports: {} };
  cache.set(file, module.exports);
  const code = ts.transpileModule(fs.readFileSync(file, 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } }).outputText;
  const context = vm.createContext({ module, exports: module.exports, console, localStorage, require: name => load(path.resolve(path.dirname(file), `${name}.ts`)) });
  vm.runInContext(code, context, { filename: file });
  return module.exports;
}
const saves = load('src/game/state.ts');
localStorage.setItem('cinderwake.save.v1', JSON.stringify({
  unlocked: 3, levels: [{ cleared: true, bestTime: 120, shards: 32, fragments: 2, deaths: 1 }],
  settings: { music: 0.4, shake: false },
}));
saves.loadState();
assert.equal(saves.state.unlocked, 3);
assert.equal(saves.state.levels[0].bestTime, 120);
assert.equal(saves.state.journal.discovered[0], 'rook');
assert.equal(saves.state.settings.music, 0.4);
console.log('PASS v1 progress/settings migrate without losing records');

const progress = load('src/game/progression.ts');
const counts = { attack: 0, invincible: 0, none: 0 };
for (let i = 0; i < 10000; i++) counts[progress.rollDrop(() => (i + 0.5) / 10000) || 'none']++;
assert.deepEqual(counts, { attack: 2400, invincible: 1200, none: 6400 });
console.log('PASS drop boundaries: 24% attack, 12% aegis, 64% none');
saves.resetProgress();
for (let i = 0; i < 12; i++) {
  progress.collect('memory', `memory:${i}`);
  progress.collect('memory', `memory:${i}`);
}
assert.equal(progress.countCollected('memory'), 12);
assert(saves.state.journal.achievements.includes('archivist'));
assert.equal(saves.state.journal.achievements.filter(id => id === 'archivist').length, 1);
for (let i = 0; i < 8; i++) progress.collect('relic', `relic:${i}`);
assert(saves.state.journal.achievements.includes('collector'));
for (let i = 0; i < 4; i++) {
  progress.recordBoss(i);
  assert(!saves.state.journal.collected.includes(`seal:${i}`), 'boss kills must not auto-collect seals');
  progress.collect('seal', `seal:${i}`);
  saves.markCleared(i, { time: 90, shards: 1, fragments: 3, deaths: 0 });
}
progress.checkAchievements();
assert.equal(progress.countCollected('seal'), 4);
assert(saves.state.journal.achievements.includes('dawn'));
console.log('PASS distinct collection, achievement deduplication, four seals and finale');

const { dicts } = load('src/i18n/index.ts');
for (const lang of ['en', 'zh-CN', 'zh-TW']) {
  for (const key of Object.keys(dicts.en)) assert(dicts[lang][key]?.length, `${lang} missing ${key}`);
  assert(dicts[lang]['about.ownership'].includes('Hublot_Cheung'));
  for (const id of progress.CODEX_IDS) assert(dicts[lang][`codex.${id}.body`]);
  for (const id of progress.ACHIEVEMENTS) assert(dicts[lang][`achievement.${id}.body`]);
}
console.log('PASS complete localization keys and ownership in all three languages');

const { LEVELS } = load('src/game/levels.ts');
const exploration = load('src/game/exploration.ts');
for (const level of LEVELS) {
  assert.equal(level.vaults.length, 2);
  const memories = level.entities.filter(e => e.type === 'memory');
  assert.equal(memories.length, 3);
  for (const relic of level.entities.filter(e => e.type === 'relic')) {
    assert(relic.id && relic.id !== `relic:${level.index}:${relic.x}:${relic.y}`, 'legacy IDs preserved across relocation');
    assert.equal(level.tiles[(relic.y + 1) * level.width + relic.x], 2, 'vault has a landing platform');
  }
  for (const memory of memories) assert.equal(level.tiles[(memory.y + 2) * level.width + memory.x], 2);
  assert(exploration.REGION_SETS[level.index].size > 20);
}
saves.resetProgress();
exploration.explore(0, 56, 224);
const first = exploration.explored(0);
assert(first > 0 && first < 100);
exploration.explore(0, 56, 224);
assert.equal(exploration.explored(0), first);
for (const lang of ['en', 'zh-CN', 'zh-TW']) {
  assert(!/Nintendo|任天堂|homage|致敬/.test(dicts[lang]['about.body.1'] + dicts[lang]['about.body.2']));
  assert(dicts[lang]['power.ammo'].includes('∞'));
}
console.log('PASS vault routes, stable IDs, map denominator, no duplicate exploration and v3 copy');
const {CHAPTER_MAPS, AREAS, fragmentId} = load('src/game/submaps.ts');
const allFragments=new Set();
for(const [chapter,rooms] of CHAPTER_MAPS.entries()) for(const area of AREAS) {
  const room=rooms[area];
  assert.equal(room.entities.filter(e=>e.type==='memory').length,3);
  if(area!=='main') {
    assert(room.height>=60);
    assert.equal(room.vaults.length,1);
    assert.equal(room.tiles[(room.vaults[0].y+1)*room.width+room.vaults[0].x],2);
  }
  for(const p of room.passages) {
    const target=rooms[p.to].passages.find(q=>q.id===p.entry);
    assert(target && target.to===area,'every passage has a return edge');
    assert.equal(room.tiles[(p.y+1)*room.width+p.x], area==='main'||p.y===57?1:2,'passage has safe standing surface');
  }
  for(let i=0;i<3;i++) allFragments.add(fragmentId(chapter,i,area));
}
assert.equal(allFragments.size,36);
saves.resetProgress();
progress.discover('invincible');saves.state.journal.shots=100;
progress.checkAchievements();
assert(!saves.state.journal.achievements.includes('spark'));
assert(!saves.state.journal.achievements.includes('aegis'));
saves.state.journal.kills=149;progress.checkAchievements();
assert(!saves.state.journal.achievements.includes('hunter'));
progress.recordKill('crawler');assert(saves.state.journal.achievements.includes('hunter'));
assert.equal(progress.ACHIEVEMENTS.length,17);
console.log('PASS 12 reciprocal regions, safe entrances, 36 unique echoes and harder achievement boundaries');
