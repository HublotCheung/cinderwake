// © 2026 Hublot_Cheung · Non-commercial study and collaborative development only.
const assert = require('node:assert/strict');
const { Fsm } = require('./pure-loader.cjs')()('src/core/fsm.ts');
const events = [];
const fsm = new Fsm({
  initial: 'idle',
  transitions: { idle: { start: 'active' }, active: { end: 'idle', repeat: 'active' } },
  onEnter: { idle: () => events.push('enter idle'), active: ctx => events.push(`enter active ${ctx}`) },
  onExit: { idle: ctx => events.push(`exit idle ${ctx}`), active: () => events.push('exit active') },
});
assert.equal(fsm.state, 'idle');
assert.equal(fsm.can('end'), false);
assert.equal(fsm.send('end'), false);
assert.equal(fsm.can('start'), true);
assert.equal(fsm.send('start', 5), true);
assert.equal(fsm.state, 'active');
assert.deepEqual(events, ['enter idle', 'exit idle 5', 'enter active 5']);
assert.equal(fsm.send('repeat', 6), true);
assert.equal(fsm.send('end'), true);
assert.equal(fsm.state, 'idle');
assert.deepEqual(events.slice(-4), ['exit active', 'enter active 6', 'exit active', 'enter idle']);
let nested;
const guarded = new Fsm({
  initial: 'idle', transitions: { idle: { start: 'active' }, active: { stop: 'idle' } },
  onExit: { idle: () => { nested = guarded.send('start'); } },
});
guarded.send('start');
assert.equal(nested, false);
assert.equal(guarded.state, 'active');
console.log('PASS FSM initial entry, legal/illegal transitions, context, callback order and reentry guard');
