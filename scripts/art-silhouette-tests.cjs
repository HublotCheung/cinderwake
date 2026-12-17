// © 2026 Hublot_Cheung · Native menu/keyboard art regressions; read-only observation.
const { chromium } = require('playwright-core');
const fs = require('node:fs');
const assert = require('node:assert/strict');

(async () => {
  const browser = await chromium.launch({executablePath: process.env.CHROME_PATH ||
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: true, args: ['--mute-audio']});
  const base = process.env.GAME_URL || 'http://localhost:4173/';
  const report = {owner: 'Hublot_Cheung', version: '5.2.1', base,
    method: 'Fresh browser contexts; title menus and native keyboard only. Evaluation observes state and texture pixels; no game-state fixtures.', languages: []};
  try {
    for (const lang of ['en', 'zh-CN']) {
      const context = await browser.newContext({viewport: {width: 1440, height: 960}});
      const page = await context.newPage(), errors = [];
      page.on('pageerror', e => errors.push(e.message));
      page.on('response', r => {if (r.status() >= 400) errors.push(`${r.status()} ${r.url()}`);});
      const shot = async name => {
        await page.waitForTimeout(450); // Finish panel CSS transitions before evidence capture.
        await page.waitForFunction(() => document.querySelectorAll('.toast').length===0);
        await page.screenshot({path: `docs/screenshots/art-521-${name}-${lang}.png`});
      };
      const read = () => page.evaluate(() => {
        const g = window.__CINDERWAKE__.game.scene.getScene('Game'), h = g.combatView.held;
        return {x: g.player.x, facing: g.player.facing, dead: g.dead,
          held: {key:h.texture.key,visible:h.visible,flipX:h.flipX,originX:h.originX,originY:h.originY},
          hint: {text:g.interactionHint.text,visible:g.interactionHint.visible}};
      });
      const walk = async x => {
        const right = x > (await read()).x, key = right ? 'ArrowRight' : 'ArrowLeft';
        await page.keyboard.down(key);
        try {
          await page.waitForFunction(({x,right}) => {
            const g = window.__CINDERWAKE__.game.scene.getScene('Game');
            return g.dead || (right ? g.player.x >= x : g.player.x <= x);
          }, {x,right}, {timeout: 8000});
        } finally {await page.keyboard.up(key);}
        await page.waitForFunction(() => Math.abs(window.__CINDERWAKE__.game.scene.getScene('Game').player.body.velocity.x) < 1);
        assert.equal((await read()).dead, false);
      };
      const active = async () => {
        await page.waitForFunction(() => {
          const g = window.__CINDERWAKE__.game.scene.getScene('Game');
          return g.player?.onGround && g.scene.isActive() && !g.frozen;
        });
        await page.locator('.act-card-layer').waitFor({state: 'detached'});
      };
      await page.goto(`${base}?lang=${lang}`);
      await page.waitForFunction(() => document.querySelector('#boot')?.style.display === 'none');
      await shot('title');
      const textures = await page.evaluate(async () => {
        const manifest = await (await fetch(new URL('art/cinderwake/art-manifest.json',document.baseURI))).json();
        const tm = window.__CINDERWAKE__.game.textures;
        return manifest.assets.filter(a => a.category === 'world').map(a => {
          const image = tm.get(a.key).getSourceImage(), c = document.createElement('canvas');
          c.width=image.width; c.height=image.height; const ctx=c.getContext('2d'); ctx.drawImage(image,0,0);
          const data=ctx.getImageData(0,0,c.width,c.height).data;
          const alpha=(x,y)=>data[(y*c.width+x)*4+3];
          return {key:a.key,png:image instanceof HTMLImageElement,
            opaque:Array.from(data).filter((_,i)=>i%4===3&&data[i]>0).length,
            cardCorners:[[2,2],[29,2],[2,29],[29,29]].map(([x,y])=>alpha(x,y))};
        });
      });
      assert.equal(textures.length,34);
      for(const t of textures) {
        assert(t.png && t.opaque > 20 && t.opaque < 650, JSON.stringify(t));
        assert(t.cardCorners.every(a=>a===0), `${t.key}: card corners survived`);
      }
      await page.click('[data-action=seeded]');
      await page.fill('#run-seed','accord-audit');
      await page.click('[data-action=beginRun]');
      await active();
      const entry = await read();
      assert.equal(entry.held.key,'held-cinderblade');
      assert.deepEqual(entry.hint,{text:'',visible:false});
      await shot('entry');
      await walk(104);
      assert((await read()).hint.visible && (await read()).hint.text.length > 0);
      await shot('hint');
      await walk(56);
      assert.deepEqual((await read()).hint,{text:'',visible:false});
      assert.equal((await read()).held.flipX,true);
      await page.keyboard.press('v',{delay:60});
      await page.waitForFunction(() => window.__CINDERWAKE__.game.scene.getScene('Game').combatView.held.texture.key==='held-emberwand');
      await page.keyboard.down('j');
      await page.waitForFunction(() => window.__CINDERWAKE__.game.scene.getScene('Game').player.combat.attack.fsm.state==='active');
      await page.keyboard.up('j');
      await page.waitForFunction(() => window.__CINDERWAKE__.game.scene.getScene('Game').player.combat.attack.fsm.state==='idle');
      await walk(240);
      assert.equal((await read()).held.flipX,false);
      assert.deepEqual((await read()).hint,{text:'',visible:false});
      await shot('wand');
      await page.keyboard.press('k',{delay:60});
      assert.equal((await read()).held.visible,false,'held art hidden during roll');
      await page.waitForFunction(() => window.__CINDERWAKE__.game.scene.getScene('Game').combatView.held.visible);
      await page.locator('#btn-hud-pause').click();
      await page.locator('[data-texture=equipment-cinderblade]').waitFor();
      await shot('inventory');
      await page.locator('[data-action=resume].is-primary').click();
      await active();
      report.languages.push({lang,entry,textures,afterNativeSwapAndRoll:await read(),errors});
      assert.deepEqual(errors,[]);
      await context.close();
      const mobile = await browser.newContext({viewport:{width:844,height:390},hasTouch:true,isMobile:true});
      const mp = await mobile.newPage();
      await mp.goto(`${base}?lang=${lang}`);
      await mp.waitForFunction(() => document.querySelector('#boot')?.style.display==='none');
      await mp.click('[data-action=seeded]'); await mp.fill('#run-seed','accord-audit');
      await mp.click('[data-action=beginRun]');
      await mp.locator('.act-card-layer').waitFor({state:'detached'});
      await mp.waitForFunction(() => {
        const g=window.__CINDERWAKE__.game.scene.getScene('Game');
        return g.player?.onGround && !g.frozen && !g.cameras.main.fadeEffect.isRunning;
      });
      await mp.waitForFunction(() => document.querySelectorAll('.toast').length===0);
      await mp.screenshot({path:`docs/screenshots/art-521-mobile-${lang}.png`});
      await mobile.close();
      console.log(`PASS ${lang}: native gameplay, hint visibility, swap, roll and desktop/mobile captures`);
    }
    // The fixed campaign exposes all six hand weapons through its normal loadout UI.
    const context = await browser.newContext({viewport:{width:1440,height:960}});
    const page = await context.newPage();
    await page.goto(`${base}?lang=en`);
    await page.waitForFunction(() => document.querySelector('#boot')?.style.display==='none');
    await page.click('[data-action=newGame]');
    await page.click('[data-action=storySkip]');
    await page.click('[data-action=enterChapter]');
    await page.waitForFunction(() => window.__CINDERWAKE__.game.scene.getScene('Game').player?.onGround);
    await page.locator('.act-card-layer').waitFor({state:'detached'});
    report.campaignWeapons=[];
    for(const [id,slot] of [['cinderblade','primary'],['maul','primary'],['thorn','primary'],
      ['emberwand','secondary'],['frostbow','secondary'],['rotorb','secondary']]) {
      await page.locator('#btn-hud-pause').click();
      await page.locator(`[data-action=combatEquip][data-id=${id}]`).click();
      await page.locator(`[data-action=combatActive][data-slot=${slot}]`).click();
      await page.locator('[data-action=resume].is-primary').click();
      await page.waitForFunction(id => window.__CINDERWAKE__.game.scene.getScene('Game').combatView.held.texture.key===`held-${id}`,id);
      for (const direction of ['ArrowRight','ArrowLeft']) {
        await page.keyboard.press(direction,{delay:60});
        await page.keyboard.down('j');
        await page.waitForFunction(() => window.__CINDERWAKE__.game.scene.getScene('Game').player.combat.attack.fsm.state==='active');
        await page.keyboard.up('j');
        const held = await page.evaluate(() => {
          const g=window.__CINDERWAKE__.game.scene.getScene('Game'),h=g.combatView.held;
          return {key:h.texture.key,flip:h.flipX,originX:h.originX,originY:h.originY,
            handOffsetX:h.x-g.player.x,handOffsetY:h.y-g.player.y};
        });
        assert.equal(held.flip,direction==='ArrowLeft');
        assert.equal(held.originX,id==='frostbow'?(held.flip?.75:.25):.5);
        report.campaignWeapons.push({id,direction,...held});
        await page.waitForFunction(() => window.__CINDERWAKE__.game.scene.getScene('Game').player.combat.attack.fsm.state==='idle');
      }
    }
    await context.close();
    fs.writeFileSync('docs/art-silhouette-evidence-5.2.1.json',JSON.stringify(report,null,2)+'\n');
    console.log('PASS 34 PNG silhouettes; EN/CN native hint enter/leave, swap, ranged attack, roll; 6 campaign weapons facing/attacking both ways; bilingual captures.');
  } finally {await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
