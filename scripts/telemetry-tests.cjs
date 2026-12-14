// © 2026 Hublot_Cheung · Non-commercial study and collaborative development only.
const assert=require('node:assert/strict'),load=require('./pure-loader.cjs')();
const {LocalEvents,sanitizeEvent}=load('src/core/telemetry.ts'),{defaults}=load('src/progression/defaults.ts');
assert.equal(defaults().settings.localTelemetry,false);
const events=new LocalEvents(),value={kind:'death',chapter:1,cell:4,x:100,y:200,elapsed:30,build:['maul','private-user','maul'],email:'secret',seed:'my private seed'};
assert.equal(events.record(false,value),false);assert.equal(events.snapshot.length,0);
for(let i=0;i<210;i++)events.record(true,{...value,x:i});
assert.equal(events.snapshot.length,200);assert.equal(events.snapshot[0].x,10);
assert(!JSON.stringify(events.snapshot).includes('secret'));
assert(!JSON.stringify(events.snapshot).includes('private'));
assert.equal(sanitizeEvent({kind:'invalid'}),null);
assert.equal(sanitizeEvent({...value,x:Infinity,cell:99,chapter:-1}).x,0);
const copy=events.snapshot;copy[0].build.push('thorn');
assert.equal(events.snapshot[0].build.length,1);
events.restore([null,value,{kind:'invalid'}]);assert.equal(events.snapshot.length,1);
events.clear();assert.equal(events.snapshot.length,0);
console.log('PASS default off, strict allow-list, capacity, bounds, defensive restore and clear');
