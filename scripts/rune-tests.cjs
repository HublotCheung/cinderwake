// © 2026 Hublot_Cheung · Non-commercial study and collaborative development only.
const assert = require('node:assert/strict');
const load = require('./pure-loader.cjs')();
const { canClimb, canBreak } = load('src/level/runes.ts');
const { CHUNKS } = load('src/level/chunks/library.ts');
const { reachableSurfaces, validate, passes } = load('src/level/guarantee.ts');
const { Rng } = load('src/core/rng.ts');
const { generateGraph } = load('src/level/graph.ts');
const { assemble } = load('src/level/assembler.ts');
assert(!canClimb([], true, false, 'idle'));
assert(canClimb(['vine'], true, false, 'idle'));
assert(!canClimb(['vine'], true, true, 'idle'), 'down-drop keeps priority');
assert(!canClimb(['vine'], true, false, 'roll'));
assert(!canBreak([], 'roll'));
assert(!canBreak(['ram'], 'recovery'));
assert(canBreak(['ram'], 'roll'));
for (const c of CHUNKS.filter(c => c.tags.includes('reward'))) {
  const reached = reachableSurfaces(c);
  assert(reached.has(16*c.width+27), 'floor remains traversable');
  assert(!reached.has(8*c.width+12), 'vine reward exceeds baseline jump');
  assert(!reached.has(8*c.width+21), 'ram reward excluded from guarantees');
}
for(let seed=0;seed<20;seed++) {
  const rng = new Rng(seed), graph = generateGraph(rng, seed%4), level = assemble(graph,CHUNKS,rng);
  assert(graph.nodes.some(n => n.optionalRunes?.length === 2));
  assert.equal(new Set(level.runeGates.map(g => g.id)).size, level.runeGates.length);
  assert(passes(validate(level,rng)), 'closed gates cannot invalidate main route guarantees');
}
console.log('PASS rune permissions, roll/drop priorities, unreachable optional rewards, graph markers and gated guarantees');
