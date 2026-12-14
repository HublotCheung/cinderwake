// © 2026 Hublot_Cheung · Non-commercial study and collaborative development only.
const { chromium } = require('playwright-core');
const assert = require('node:assert/strict');
const load = require('./pure-loader.cjs')();
const { defaults } = load('src/progression/defaults.ts');
(async () => {
  const browser = await chromium.launch({executablePath:process.env.CHROME_PATH || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true,args:['--mute-audio']});
  try {
    for(const unlocked of [false,true]) {
      const context=await browser.newContext({viewport:{width:1440,height:900}});
      const page=await context.newPage(), errors=[];
      page.on('pageerror',e=>errors.push(e.message));
      const save=defaults();save.metaProgression.runes=unlocked?['vine','ram']:[];
      await page.addInitScript(save=>{if(!localStorage.getItem('cinderwake.save.v2'))localStorage.setItem('cinderwake.save.v2',JSON.stringify(save));},save);
      await page.goto(process.env.GAME_URL || 'http://localhost:4173/?lang=en');
      await page.waitForFunction(()=>document.querySelector('#boot')?.style.display==='none');
      await page.locator('[data-action="seeded"]').click();
      await page.locator('#run-seed').fill('Rune optional routes');
      await page.locator('[data-action="beginRun"]').click();
      await page.waitForFunction(()=>window.__CINDERWAKE__.game.scene.getScene('Game').player?.onGround);
      await page.locator('.act-card-layer.is-active').waitFor({state:'detached'});
      await page.evaluate(()=>{
        const s=window.__CINDERWAKE__.game.scene.getScene('Game');
        const g=s.runeView.gates.find(v=>v.gate.kind==='vine').gate;
        window.vine=g;
        s.player.setPosition((g.x+1.5)*16,256);
      });
      await page.keyboard.down('Space');
      if(unlocked) {
        await page.waitForFunction(()=>window.__CINDERWAKE__.game.scene.getScene('Game').player.y<123);
        await page.keyboard.down('d');
        await page.waitForFunction(()=>window.__CINDERWAKE__.game.scene.getScene('Game').player.x>(window.vine.x+3.5)*16);
        await page.keyboard.up('d');await page.keyboard.up('Space');
        await page.waitForFunction(()=>window.__CINDERWAKE__.game.scene.getScene('Game').player.onGround);
        assert(await page.evaluate(()=>window.__CINDERWAKE__.game.scene.getScene('Game').player.y<=129), 'climb reaches upper reward room');
      } else {
        await page.waitForFunction(()=>window.__CINDERWAKE__.game.scene.getScene('Game').player.body.velocity.y>0);
        assert(await page.evaluate(()=>window.__CINDERWAKE__.game.scene.getScene('Game').player.y>128),'locked vine cannot reach reward ledge');
        await page.keyboard.up('Space');
      }
      // Isolate the second gate and exercise its real static collision.
      const wall=await page.evaluate(()=>{
        const s=window.__CINDERWAKE__.game.scene.getScene('Game'), v=s.runeView.gates.find(v=>v.gate.kind==='ram');
        window.ram=v;
        const x=v.gate.x*16;
        s.player.setPosition(x-28,128);s.player.facing=1;
        return x;
      });
      await page.keyboard.down('d'); await page.keyboard.press('k');
      if(unlocked) {
        await page.waitForFunction(()=>window.ram.broken);
        await page.waitForFunction(x=>window.__CINDERWAKE__.game.scene.getScene('Game').player.x>x+24,wall);
      } else {
        await page.waitForFunction(()=>window.__CINDERWAKE__.game.scene.getScene('Game').player.body.blocked.right);
        assert(await page.evaluate(()=>!window.ram.broken));
      }
      await page.keyboard.up('d');
      if(unlocked) {
        await page.locator('#btn-hud-pause').click();
        const gateId=await page.evaluate(()=>window.ram.gate.id);
        assert(await page.evaluate(id=>Object.values(JSON.parse(localStorage.getItem('cinderwake.save.v2')).runState.scenes).some(s=>s.taken.includes(id)),gateId));
        await page.reload();
        await page.locator('[data-action="resumeRun"]').click();
        await page.waitForFunction(id=>window.__CINDERWAKE__.game.scene.getScene('Game').runeView?.gates.some(v=>v.gate.id===id&&v.broken),gateId);
      }
      assert.deepEqual(errors,[]);
      console.log(`PASS ${unlocked?'unlocked native climb, ram collision passage and saved break':'locked vine height and solid ram collision'}`);
      await context.close();
    }
  } finally {await browser.close();}
})().catch(e=>{console.error(e);process.exit(1);});
