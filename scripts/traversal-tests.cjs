// © 2026 Hublot_Cheung · Controlled entry positioning, then real keyboard traversal.
const { chromium } = require('playwright-core');
const assert = require('node:assert/strict');
(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: true, args: ['--mute-audio'] });
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  const base = process.env.GAME_URL || 'http://localhost:4173/';
  try {
    await page.goto(`${base}?lang=en`);
    await page.waitForFunction(() => document.querySelector('#boot')?.style.display === 'none');
    for (let chapter = 0; chapter < 4; chapter++) {
      await page.evaluate(i => window.__CINDERWAKE__.startLevel(i), chapter);
      await page.waitForFunction(i => window.__CINDERWAKE__.game.scene.getScene('Game').levelIndex === i && !!window.__CINDERWAKE__.game.scene.getScene('Game').player, chapter);
      for (let vault = 0; vault < 2; vault++) {
        const path = await page.evaluate(v => {
          const g = window.__CINDERWAKE__.game.scene.getScene('Game'), vault = g.level.vaults[v];
          g.player.setPosition(vault.switches[0].x * 16 + 8, (vault.switches[0].y + 1) * 16);
          g.player.invuln = 99;
          return vault.switches.map(s => ({ x: s.x * 16 + 8, feet: (s.y + 1) * 16 }));
        }, vault);
        await page.waitForFunction(() => window.__CINDERWAKE__.game.scene.getScene('Game').player.onGround);
        await page.keyboard.press('e');
        for (const point of path.slice(1)) {
          await page.keyboard.down('Space'); await page.keyboard.down('ArrowRight');
          await page.waitForFunction(x => window.__CINDERWAKE__.game.scene.getScene('Game').player.x >= x - 3, point.x, { timeout: 2200 });
          await page.keyboard.up('ArrowRight'); await page.keyboard.up('Space');
          await page.waitForFunction(p => {
            const g = window.__CINDERWAKE__.game.scene.getScene('Game');
            return g.player.onGround && Math.abs(g.player.y - p.feet) < 3;
          }, point, { timeout: 2500 });
          await page.keyboard.press('e');
        }
        await page.waitForFunction(v => { const g = window.__CINDERWAKE__.game.scene.getScene('Game'); return g.vaultProgress.get(g.level.vaults[v].id) === 3; }, vault, { timeout: 1500 });
        console.log(`PASS chapter ${chapter + 1} vault ${vault + 1}: actual jumps and ordered keyboard interaction`);
      }
      // Land on each real memory ledge and hold the keyboard action in real time.
      for (let index = 0; index < 3; index++) {
        await page.evaluate(i => {
          const g = window.__CINDERWAKE__.game.scene.getScene('Game'), e = g.level.entities.filter(e => e.type === 'memory')[i];
          g.player.setPosition(e.x * 16 + 8, (e.y + 2) * 16);
        }, index);
        await page.waitForFunction(() => window.__CINDERWAKE__.game.scene.getScene('Game').player.onGround);
        await page.keyboard.down('e');
        await page.waitForFunction(i => window.__CINDERWAKE__.game.scene.getScene('Game').pickups.filter(p => p.kind === 'memory')[i].collected, index, { timeout: 3000 });
        await page.keyboard.up('e');
      }
      console.log(`PASS chapter ${chapter + 1}: all three memory ledges support real-time resonance`);
    }
    await page.evaluate(() => window.__CINDERWAKE__.startLevel(0));
    await page.waitForFunction(() => window.__CINDERWAKE__.game.scene.getScene('Game').levelIndex === 0);
    await page.evaluate(() => {
      const g = window.__CINDERWAKE__.game.scene.getScene('Game');
      g.player.setPosition(56, 224); g.player.facing = 1; g.attackAmmo = 1; g.player.invuln = 99;
      g.spawnCrawler({ type: 'crawler', x: 8, y: 13 });
      window.qaLowEnemy = g.enemies.at(-1); window.qaShotTime = g.elapsed;
    });
    await page.waitForFunction(() => window.__CINDERWAKE__.game.scene.getScene('Game').player.onGround);
    await page.keyboard.press('j');
    await page.waitForFunction(() => window.__CINDERWAKE__.game.scene.getScene('Game').elapsed > window.qaShotTime + 0.4);
    assert(await page.evaluate(() => window.qaLowEnemy.alive), 'standing fire should pass over the short crawler');
    await page.keyboard.down('ArrowDown');
    await page.waitForFunction(() => window.__CINDERWAKE__.game.scene.getScene('Game').player.crouching);
    await page.keyboard.down('j');
    await page.waitForFunction(() => !window.qaLowEnemy.alive);
    await page.keyboard.up('j'); await page.keyboard.up('ArrowDown');
    console.log('PASS standing shot misses low crawler; actual crouching projectile defeats it');
    const visited = await page.evaluate(() => window.__CINDERWAKE__.state.exploration.length);
    await page.reload();
    await page.waitForFunction(() => document.querySelector('#boot')?.style.display === 'none');
    assert.equal(await page.evaluate(() => window.__CINDERWAKE__.state.exploration.length), visited);
    console.log('PASS explored region IDs survive reload');
    for (const lang of ['en', 'zh-CN', 'zh-TW']) {
      await page.evaluate(lang => { window.__CINDERWAKE__.setLang(lang); window.__CINDERWAKE__.ui.openAtlas(); }, lang);
      await page.waitForFunction(() => [...document.querySelectorAll('.screen.is-active')].every(e => Number(getComputedStyle(e).opacity) > 0.99));
      const content = await page.locator('.atlas-panel').innerText();
      assert(!/map\.|collect\.|chapter\./.test(content));
      await page.setViewportSize({ width: 390, height: 844 });
      assert(await page.locator('.atlas-panel').evaluate(e => e.getBoundingClientRect().width <= innerWidth));
      await page.setViewportSize({ width: 1440, height: 900 });
    }
    console.log('PASS trilingual atlas and narrow viewport containment');
  } catch (error) {
    console.error(await page.evaluate(() => {
      const g = window.__CINDERWAKE__.game.scene.getScene('Game');
      return { chapter: g.levelIndex, x: g.player.x, y: g.player.y, grounded: g.player.onGround, vaults: [...g.vaultProgress] };
    }));
    await page.screenshot({ path: '/tmp/cinderwake-v3-traversal-failure.png' });
    throw error;
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
