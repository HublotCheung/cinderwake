// © 2026 Hublot_Cheung · Non-commercial study and collaborative development only.
const fs=require('node:fs'),assert=require('node:assert/strict');
const js=fs.readdirSync('dist/assets').filter(f=>f.endsWith('.js')).map(f=>fs.readFileSync(`dist/assets/${f}`,'utf8')).join('\n');
for(const forbidden of ['cinderwake-dev-panel','data-debug','debug:command','debug:layout','mountDebugPanel'])
  assert(!js.includes(forbidden),`Production contains ${forbidden}`);
console.log('PASS production excludes development module, panel and command handlers');
