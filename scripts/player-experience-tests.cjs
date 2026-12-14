// © 2026 Hublot_Cheung · Non-commercial study and collaborative development only.
// Native entry checks never grant inventory, teleport or disable damage.
// The separately marked fixtures verify late/conditional controls deterministically.
const { chromium } = require('playwright-core');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const base = process.env.GAME_URL || 'http://localhost:4173/';
(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH ||
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: true, args: ['--mute-audio'] });
  const evidence = [];
  try {
    for (const lang of ['en', 'zh-CN', 'zh-TW']) {
      const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
      const errors = []; page.on('pageerror', e => errors.push(e.message));
      const read = () => page.evaluate(() => {
        const g = window.__CINDERWAKE__.game.scene.getScene('Game'), r = window.__CINDERWAKE__.state.runState;
        return { x:g.player.x, y:g.player.y, hp:g.hp, maxHp:g.maxHp, area:g.area, seed:g.runRequest?.seed,
          scrolls:g.player.combat.unspentScrolls, build:g.player.combat.buildSnapshot(), shards:g.shards,
          flask:r?.flasks, taken:r?.scenes[r.sceneId]?.taken, scenes:Object.keys(r?.scenes || {}) };
      });
      const shot = async name => {
        if(name!=='attack') await page.waitForTimeout(650); // Let DOM/camera fades and HUD updates finish.
        if (lang !== 'zh-TW') await page.screenshot({ path:`docs/screenshots/v51-${name}-${lang}.png` });
      };
      const walk = async (x, right=true) => {
        await page.keyboard.down(right ? 'ArrowRight' : 'ArrowLeft');
        try { await page.waitForFunction(({x,right}) => {
          const g=window.__CINDERWAKE__.game.scene.getScene('Game');
          return !g.dead && (right ? g.player.x >= x : g.player.x <= x);
        }, { x,right }, {timeout:12000}); }
        finally { await page.keyboard.up(right ? 'ArrowRight' : 'ArrowLeft'); }
      };
      const active = area => page.waitForFunction(area => {
        const g=window.__CINDERWAKE__.game.scene.getScene('Game');
        return g.area===area && g.scene.isActive() && !g.frozen && g.player.onGround;
      }, area);
      await page.goto(`${base}?lang=${lang}`); await page.waitForFunction(() => document.querySelector('#boot')?.style.display==='none');
      await page.locator('.screen-title.is-active').waitFor();
      assert.equal(await page.locator('.title-menu button').first().getAttribute('data-action'),'seeded');
      await shot('title');
      await page.click('[data-action=seeded]'); await page.fill('#run-seed','GDD-visible-loop');
      await page.click('[data-action=beginRun]'); await active('main');
      await page.locator('.act-card-layer.is-active').waitFor({state:'detached'});
      await shot('entry');
      await walk(182);
      assert((await read()).scrolls >= 1);
      await page.keyboard.press('e');
      await page.waitForFunction(() => window.__CINDERWAKE__.state.runState?.scenes['0:main']?.taken.includes('relay:0:main'));
      const restored = await read(); assert(restored.shards >= 5); await shot('relay');
      await walk(267); assert.equal((await read()).scrolls,2);
      await page.click('.hud-powers [data-action=build]');
      await page.locator('.screen-pause.is-active').waitFor();
      const before = await page.locator('[data-action=combatEquip][data-id=cinderblade]').textContent();
      await page.click('[data-action=combatScroll][data-school=ember]');
      await page.waitForFunction(() => window.__CINDERWAKE__.game.scene.getScene('Game').player.combat.scrolls.ember===1);
      await page.locator('.screen-pause.is-active').waitFor();
      await page.click('[data-action=combatScroll][data-school=ember]');
      await page.locator('.screen-pause.is-active').waitFor();
      await page.click('[data-action=combatMutation][data-id=tempo]');
      await page.locator('.screen-pause.is-active').waitFor();
      assert((await read()).build.mutations.includes('tempo'));
      const after = await page.locator('[data-action=combatEquip][data-id=cinderblade]').textContent();
      assert.notEqual(before,after); assert(after.includes('1.44')); await shot('build');
      await page.locator('[data-action=combatMutation][data-id=tempo]').scrollIntoViewIfNeeded();
      await shot('mutations');
      await page.click('.btn[data-action=resume].is-primary'); await active('main');
      await page.keyboard.down('KeyJ');
      await page.waitForFunction(() => window.__CINDERWAKE__.game.scene.getScene('Game').player.combat.attack.fsm.state==='active');
      await shot('attack'); await page.keyboard.up('KeyJ');
      await walk(102,false); await page.keyboard.press('e'); await active('upper');
      assert.equal((await read()).seed,'GDD-visible-loop'); await shot('sanctuary');
      await page.reload(); await page.waitForFunction(() => document.querySelector('#boot')?.style.display==='none');
      await page.click('[data-action=resumeRun]'); await active('upper');
      await page.keyboard.press('e'); await active('main');
      assert((await read()).taken.includes('relay:0:main'));
      assert.equal((await read()).build.scrolls.ember,2);
      assert((await read()).build.mutations.includes('tempo'));
      await walk(182); await page.keyboard.press('e'); assert.equal((await read()).shards,restored.shards);
      evidence.push({lang, native: { restored, damageBefore:before, damageAfter:after, roundTrip:await read() }});
      // Controlled fixtures: conditional damage/healing, field shop, death.
      const growthBefore = await read();
      await page.evaluate(() => { const g=window.__CINDERWAKE__.game.scene.getScene('Game'); g.player.combat.unspentScrolls=1; });
      await page.keyboard.press('b'); await page.locator('.screen-pause.is-active').waitFor();
      await page.click('[data-action=combatScroll][data-school=bulwark]');
      await page.locator('.screen-pause.is-active').waitFor();
      assert.equal((await read()).maxHp,growthBefore.maxHp+1);
      await page.click('.btn[data-action=resume].is-primary'); await active('main');
      await page.evaluate(() => { const g=window.__CINDERWAKE__.game.scene.getScene('Game'); g.hp=g.maxHp-2; });
      const flaskBefore = await read(); await page.keyboard.press('r');
      await page.waitForFunction(() => window.__CINDERWAKE__.game.scene.getScene('Game').hp===
        window.__CINDERWAKE__.game.scene.getScene('Game').maxHp);
      assert.equal((await read()).flask,flaskBefore.flask-1); await shot('flask');
      await page.keyboard.press('r'); assert.equal((await read()).flask,flaskBefore.flask-1);
      await page.reload(); await page.waitForFunction(() => document.querySelector('#boot')?.style.display==='none');
      await page.click('[data-action=resumeRun]'); await active('main');
      assert.equal((await read()).flask,0);
      // A standard mapped virtual pad checks new L3/R3 paths, not hardware certification.
      await page.evaluate(() => {
        const g=window.__CINDERWAKE__.game.scene.getScene('Game');
        g.hp=g.maxHp-1; window.__CINDERWAKE__.state.runState.flasks=1;
        window.experiencePad={connected:true,index:0,id:'QA standard pad',mapping:'standard',axes:[0,0,0,0],
          buttons:Array.from({length:17},(_,i)=>({pressed:i===10,touched:i===10,value:i===10?1:0}))};
        Object.defineProperty(navigator,'getGamepads',{configurable:true,value:()=>[window.experiencePad]});
      });
      await page.waitForFunction(() => window.__CINDERWAKE__.game.scene.getScene('Game').hp===
        window.__CINDERWAKE__.game.scene.getScene('Game').maxHp);
      assert.equal((await read()).flask,0);
      await page.evaluate(() => {window.experiencePad.buttons[10]={pressed:false,value:0};window.experiencePad.buttons[11]={pressed:true,value:1};});
      await page.locator('.screen-pause.is-active').waitFor();
      await page.evaluate(() => {window.experiencePad.buttons[11]={pressed:false,value:0};});
      await page.click('.btn[data-action=resume].is-primary'); await active('main');
      await page.evaluate(() => {
        const g=window.__CINDERWAKE__.game.scene.getScene('Game');
        const r=g.level.regions.find(r=>r.role==='shop'); g.player.setPosition((r.x+6)*16,256); g.player.body.setVelocity(0,0);
      });
      await page.keyboard.press('e'); await page.locator('.screen-furnace.is-active').waitFor(); await shot('forge');
      await page.click('.btn[data-action=resume].is-primary'); await active('main');
      await page.evaluate(() => {
        const g=window.__CINDERWAKE__.game.scene.getScene('Game'), chest=g.level.entities.find(e=>e.type==='cursed');
        g.player.setPosition((chest.x+.5)*16,(chest.y+1)*16);g.player.body.setVelocity(0,0);
      });
      await page.keyboard.press('e');
      await page.waitForFunction(()=>window.__CINDERWAKE__.state.runState?.curse?.phase==='active');
      await page.evaluate(() => {
        const g=window.__CINDERWAKE__.game.scene.getScene('Game'), door=g.level.passages.find(p=>p.id==='upper');
        g.player.setPosition(door.x*16+8,(door.y+1)*16);g.player.body.setVelocity(0,0);
      });
      await page.keyboard.press('e'); await page.waitForTimeout(120);
      assert.equal((await read()).area,'main');
      assert.equal(await page.evaluate(()=>window.__CINDERWAKE__.game.scene.getScene('Game').travelling),false);
      await page.evaluate(() => window.__CINDERWAKE__.game.scene.getScene('Game').die('fall'));
      await page.locator('.screen-settlement.is-active').waitFor(); await shot('rebirth');
      assert.equal(await page.evaluate(() => window.__CINDERWAKE__.state.runState),null);
      assert((await page.evaluate(() => window.__CINDERWAKE__.state.lastSettlement)).ember>=1);
      if(lang!=='zh-TW') for(let chapter=1;chapter<4;chapter++) {
        await page.evaluate(chapter=>window.__CINDERWAKE__.startLevel(chapter,{mode:'seeded',seed:'GDD-visible-loop',cell:0}),chapter);
        await active('main'); await page.locator('.act-card-layer.is-active').waitFor({state:'detached'});
        await walk(182); await page.keyboard.press('e');
        await page.waitForFunction(chapter=>window.__CINDERWAKE__.state.runState?.scenes[`${chapter}:main`]?.taken.includes(`relay:${chapter}:main`),chapter);
        await shot(`chapter-${chapter+1}`);
      }
      assert.deepEqual(errors,[]); await page.close();
    }
    fs.writeFileSync('docs/player-experience-evidence.json',JSON.stringify({owner:'Hublot_Cheung',nativeEntryNoGrants:true,
      fixtures:['one scroll for Bulwark HP check','healing damage','virtual L3/R3 controller and one charge','field shop position','curse and passage positions','death trigger','later chapter selection'], evidence},null,2)+'\n');
    console.log('PASS native title → scroll → relay → build damage → attack → sanctuary → reload → return; conditional flask / forge / settlement fixtures; EN / 简体 / 繁體.');
  } finally { await browser.close(); }
})().catch(e => { console.error(e); process.exitCode=1; });
