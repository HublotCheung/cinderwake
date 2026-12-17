// © 2026 Hublot_Cheung · Non-commercial study and collaborative development only.
const { chromium } = require('playwright-core');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const base = process.env.GAME_URL || 'https://hublotcheung.github.io/cinderwake/';
const expectedScript = fs.readFileSync('dist/index.html', 'utf8').match(/<script[^>]+src="([^"]+)"/)[1];
const expectedStyle = fs.readFileSync('dist/index.html', 'utf8').match(/<link[^>]+rel="stylesheet"[^>]+href="([^"]+)"/)[1];
(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: true, args: ['--mute-audio'] });
  const page = await browser.newPage({ viewport: { width: 1365, height: 900 } });
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  page.on('response', r => { if(r.status()>=400) errors.push(`HTTP ${r.status()} ${r.url()}`); });
  page.on('console', message => { if (message.type() === 'error') errors.push(message.text()); });
  try {
    for (const lang of ['en', 'zh-CN', 'zh-TW']) {
      const response = await page.goto(`${base}?lang=${lang}&release=5.2`);
      assert.equal(response.status(), 200);
      await page.waitForFunction(() => document.querySelector('#boot')?.style.display === 'none');
      await page.locator('.screen-title.is-active').waitFor();
      assert.equal(await page.locator('.title-menu button').first().getAttribute('data-action'),'seeded');
      assert.equal(await page.locator('script[type="module"]').getAttribute('src'), expectedScript);
      assert.equal(await page.locator('link[rel="stylesheet"]').getAttribute('href'), expectedStyle);
      assert.equal(await page.locator('html').getAttribute('lang'), lang);
      assert((await page.locator('.title-rail').innerText()).includes('5.2'));
      assert.equal(await page.locator('#cinderwake-dev-panel').count(),0);
      await page.click('[data-action="about"]');
      await page.locator('.screen-about.is-active').waitFor();
      assert(!/Nintendo|任天堂|homage|致敬/.test(await page.locator('.screen-about').innerText()));
      await page.click('.close-btn');
      await page.click('[data-action="newGame"]');
      await page.click('[data-action="storySkip"]');
      await page.locator('.screen-briefing.is-active').waitFor();
      assert((await page.locator('.briefing-panel').innerText()).includes(lang === 'en' ? 'WARMTH' : lang === 'zh-CN' ? '温暖' : '溫暖'));
      await page.click('[data-action="enterChapter"]');
      await page.waitForFunction(() => window.__CINDERWAKE__.game.scene.getScene('Game').player?.onGround);
      await page.locator('.act-card-layer.is-active').waitFor({state:'detached'});
      const before = await page.evaluate(() => { const p = window.__CINDERWAKE__.game.scene.getScene('Game').player; return { x: p.x, y: p.y }; });
      await page.keyboard.down('ArrowRight'); await page.keyboard.down('Space');
      await page.waitForTimeout(160);
      const after = await page.evaluate(() => { const p = window.__CINDERWAKE__.game.scene.getScene('Game').player; return { x: p.x, y: p.y }; });
      await page.keyboard.up('Space'); await page.keyboard.up('ArrowRight');
      assert(after.x > before.x + 5 && after.y < before.y - 15);
      await page.keyboard.press('Escape');
      await page.locator('.screen-pause.is-active').waitFor();
      await page.click('[data-action="atlas"]');
      await page.locator('.screen-atlas.is-active').waitFor();
      assert(!/map\./.test(await page.locator('.atlas-panel').innerText()));
      assert.equal(await page.locator('.atlas-chapters button').count(), 4);
      await page.click('.close-btn');
      await page.click('[data-action="journal"]');
      await page.click('[data-tab="codex"]');
      await page.locator('.screen-journal.is-active').waitFor();
      assert.equal(await page.locator('.journal-card').count(), 19);
      assert(await page.locator('.codex-portrait').count() >= 1);
      await page.click('.close-btn'); await page.click('[data-action="settings"]');
      const nextLang = lang === 'en' ? 'zh-CN' : 'en';
      await page.click(`[data-lang="${nextLang}"]`);
      assert.equal(await page.locator('html').getAttribute('lang'), nextLang);
      assert(new URL(page.url()).searchParams.get('lang') === nextLang);
      await page.click('.close-btn'); await page.click('.btn[data-action="resume"].is-primary');
      await page.waitForFunction(() => window.__CINDERWAKE__.game.scene.getScene('Game').scene.isActive());
      await page.evaluate(()=>window.__CINDERWAKE__.game.scene.getScene('Game').player.setPosition(240,174));
      await page.waitForFunction(()=>window.__CINDERWAKE__.game.scene.getScene('Game').player.onGround);
      await page.keyboard.down('ArrowDown');await page.keyboard.down('Space');
      await page.waitForFunction(()=>window.__CINDERWAKE__.game.scene.getScene('Game').player.y>204);
      await page.keyboard.up('Space');await page.keyboard.up('ArrowDown');
      await page.evaluate(()=>{
        const g=window.__CINDERWAKE__.game.scene.getScene('Game'), gate=g.level.passages.find(p=>p.to==='upper');
        g.player.setPosition(gate.x*16+8,(gate.y+1)*16);
      });
      await page.keyboard.press('e');
      await page.waitForFunction(()=>{
        const g=window.__CINDERWAKE__.game.scene.getScene('Game');
        return g.area==='upper'&&g.level.height===62&&g.enemies.filter(e=>e.kind==='guardian').length===3;
      });
      await page.evaluate(()=>window.__CINDERWAKE__.startLevel(0,{mode:'seeded',seed:'public-v5',cell:4}));
      await page.waitForFunction(()=>window.__CINDERWAKE__.game.scene.getScene('Game').runView?.active);
      assert.equal(await page.evaluate(()=>window.__CINDERWAKE__.state.runState.difficultyCell),4);
      await page.locator('.act-card-layer.is-active').waitFor({state:'detached'});
      assert.equal(await page.evaluate(()=>window.__CINDERWAKE__.game.scene.getScene('Game').level.passages.length),2);
      assert.equal(await page.evaluate(()=>window.__CINDERWAKE__.state.runState.flasks),1);
      assert((await page.locator('.hud-powers [data-action=heal]').boundingBox()).height>=44);
      await page.keyboard.down('ArrowRight');
      await page.waitForFunction(()=>window.__CINDERWAKE__.game.scene.getScene('Game').player.x>=190);
      await page.keyboard.up('ArrowRight'); await page.keyboard.press('e');
      await page.waitForFunction(()=>window.__CINDERWAKE__.state.runState.scenes['0:main']?.taken.includes('relay:0:main'));
      await page.click('.hud-powers [data-action=build]');
      await page.locator('.screen-pause.is-active').waitFor();
      assert.equal(await page.locator('[data-action=combatScroll][data-school=ember]').isEnabled(),true);
      await page.click('.btn[data-action=resume].is-primary');
      await page.waitForFunction(()=>window.__CINDERWAKE__.game.scene.getScene('Game').scene.isActive());
      await page.locator('#btn-hud-pause').click();
      await page.locator('.btn[data-action="settings"]').click();
      for(const action of ['quality','frameRate','particles','toggleTelemetry','toggleAutoHit'])
        assert(await page.locator(`[data-action="${action}"]`).count()>0);
      assert.equal(await page.evaluate(()=>window.__CINDERWAKE__.state.settings.localTelemetry),false);
      console.log(`PASS public ${lang}: exact 5.2 build, story, jump, drop, atlas, 19-entry journal, language, submap, seeded cell 4 and performance/telemetry controls`);
    }
    assert.deepEqual(errors, []);
    const evidence = { base, version:'5.2', expectedScript, expectedStyle, languages:['en','zh-CN','zh-TW'],
      method:'Publication smoke: native menu and input checks plus explicit teleports, cell selection and traversal fixtures. Full native gameplay is recorded separately in accord-native and accord-full evidence.',
      checks:['exact asset','native jump/drop','story','atlas/codex','seeded relay','build access','flask count','branch entrances','settings'],
      runtimeErrors: errors, copyright: 'Hublot_Cheung' };
    fs.writeFileSync('docs/public-release-evidence-5.2.json',JSON.stringify(evidence,null,2)+'\n');
    console.log(JSON.stringify(evidence, null, 2));
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
