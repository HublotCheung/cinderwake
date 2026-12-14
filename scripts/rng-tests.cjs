// © 2026 Hublot_Cheung · Non-commercial study and collaborative development only.
const assert = require('node:assert/strict');
const load = require('./pure-loader.cjs')();
const { Rng, hashSeed } = load('src/core/rng.ts');
const sequence = seed => { const rng = new Rng(seed); return Array.from({ length: 1000 }, () => rng.next()); };
assert.deepEqual(sequence(42), sequence(42));
assert.notDeepEqual(sequence(42), sequence(43));
assert.deepEqual(sequence(1).slice(0, 3), [0.6270739405881613, 0.002735721180215478, 0.5274470399599522]);
assert(sequence(0).every(n => n >= 0 && n < 1));
const rng = new Rng(42);
for (let i = 0; i < 10000; i++) {
  const n = rng.int(-3, 7);
  assert(n >= -3 && n < 7 && Number.isInteger(n));
}
assert.equal(rng.seed, 42);
assert.deepEqual(rng.shuffle([1, 2, 2, 3, 4]).sort(), [1, 2, 2, 3, 4]);
assert.equal(rng.pick(['only']), 'only');
assert.throws(() => rng.pick([]), /nonempty/);
assert.throws(() => rng.int(5, 5), /nonempty/);
assert.equal(rng.chance(0), false);
assert.equal(rng.chance(1), true);
assert.equal(hashSeed('hello'), 1335831723);
assert.equal(hashSeed('烬醒'), hashSeed('烬醒'));
console.log('PASS stable RNG vectors, seed replay, integer bounds, shuffle, hash and invalid input');
