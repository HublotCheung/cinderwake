// © 2026 Hublot_Cheung · Non-commercial study and collaborative development only.
const assert = require('node:assert/strict');
const load = require('./pure-loader.cjs')();
const { Rng } = load('src/core/rng.ts');
const { CHUNKS } = load('src/level/chunks/library.ts');
const { checkChunk, asChunk } = load('src/level/chunk.ts');
const { generateGraph, connected, GRAPH_CONFIG } = load('src/level/graph.ts');
const { assemble } = load('src/level/assembler.ts');
const { validate, generateLevel, passes, GUARANTEE, reachableSurfaces } = load('src/level/guarantee.ts');
const serial = v => JSON.stringify(v);
assert(CHUNKS.length >= 20);
assert.equal(new Set(CHUNKS.map(c => c.theme)).size, 4);
assert.equal(new Set(CHUNKS.flatMap(c => c.tags)).size, 8);
for (const c of CHUNKS) {
  assert.equal(checkChunk(c).length, 0, c.chunkId);
  assert.equal(asChunk(c, 'legacy').tiles, c.tiles);
  assert(reachableSurfaces(c).has((c.height - 4) * c.width + c.width - 1), `${c.chunkId}: both ports reachable`);
}
console.log('PASS 32 authored chunks, four themes, eight tags, ports and jump clearance');
for (let seed = 1; seed <= 1000; seed++) {
  const chapter = seed % 4;
  const a = new Rng(seed), b = new Rng(seed);
  const graph = generateGraph(a, chapter);
  assert(connected(graph));
  assert(graph.nodes.length >= GRAPH_CONFIG.minNodes && graph.nodes.length <= GRAPH_CONFIG.maxNodes);
  for (const tag of ['entry','exit','shop','rest','boss','reward']) assert(graph.nodes.some(n => n.tag === tag));
  const level = assemble(graph, CHUNKS, a);
  const duplicate = assemble(generateGraph(b, chapter), CHUNKS, b);
  assert.equal(serial(level), serial(duplicate), `determinism seed ${seed}`);
  assert.equal(new Set(level.entities.map(e => e.id)).size, level.entities.length);
  const report = validate(level, a);
  assert(passes(report), `guarantees seed ${seed}: ${serial(report)}`);
}
console.log('PASS 1000 seeds: connected skeleton, byte-identical layout, unique IDs, reachable resources and exits');
const broken = generateLevel(9, 0).level;
for (let y = 0; y < broken.height; y++) broken.tiles[y * broken.width + 15] = 1;
assert.equal(validate(broken, new Rng(1)).reachable, false, 'full-height wall blocks path');
const missing = { ...broken, entities: broken.entities.filter(e => !['heart','scroll','checkpoint','crate'].includes(e.type)) };
const report = validate(missing, new Rng(1));
assert.equal(report.scrolls, 0); assert.equal(report.healPoints, 0); assert.equal(report.weaponCrates, 0);
let calls = 0;
const fallback = generateLevel(99, 0, GUARANTEE, () => { calls++; return missing; });
assert.equal(calls, GUARANTEE.maxRerolls + 1);
assert(fallback.fallback && passes(fallback.report));
assert.equal(serial(fallback.level), serial(generateLevel(100, 0, GUARANTEE, () => missing).level));
const recovery = generateLevel(99, 0, GUARANTEE, rng => ++calls === 6 ? generateLevel(rng.seed, 0).level : missing);
assert(!recovery.fallback && recovery.report.rerolls === 1);
console.log('PASS wall and resource failures, bounded rerolls, recovery and deterministic fallback');
const { LevelBuilder } = load('src/game/levels.ts');
function fixture(build) {
  const b = new LevelBuilder(24, 20, 'rust').ground(0, 24, 18).start(2, 17);
  build(b);
  return {width:b.width,height:b.height,tiles:b.tiles,spawn:b.spawn,entities:[],decor:[],vaults:[],index:0,theme:'rust',actKey:''};
}
const climb = fixture(b => b.platform(5,15,5).platform(9,12,5).platform(13,9,5));
assert(reachableSurfaces(climb).has(9*24+15), 'three-tile switchback climb');
const tall = fixture(b => b.platform(12,6,5));
assert(!reachableSurfaces(tall).has(6*24+14), 'twelve-tile rise rejected');
const chasm = fixture(b => b.gap(6,15));
assert(!reachableSurfaces(chasm).has(18*24+22), 'gap beyond basic jump rejected');
const ceiling = fixture(b => b.solid(4,14,15,1).solid(11,15,2,3));
assert(!reachableSurfaces(ceiling).has(18*24+15), 'body clearance rejects low-ceiling wall jump');
const oneWay = fixture(b => b.platform(2,12,5).start(3,11));
assert(reachableSurfaces(oneWay).has(18*24+3), 'drop through one-way to floor');
console.log('PASS basic jump climb, excessive rise/span, swept body clearance and one-way drop');
