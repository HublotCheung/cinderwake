// © 2026 Hublot_Cheung · Non-commercial study and collaborative development only.
const assert = require('node:assert/strict');
const { chromium } = require('playwright-core');

(async () => {
  const browser = await chromium.launch({
    executablePath: process.env.CHROME_PATH || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    headless: true, args: ['--mute-audio'],
  });
  const page = await browser.newPage();
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  try {
    await page.goto(`${process.env.GAME_URL || 'http://localhost:4173/'}?lang=en`);
    await page.waitForFunction(() => document.querySelector('#boot')?.style.display === 'none');
    await page.evaluate(() => window.__CINDERWAKE__.startLevel(0));
    await page.waitForFunction(() => window.__CINDERWAKE__.game.scene.getScene('Game').player?.onGround);
    // Pose immediately before opening: pause must publish the final position,
    // without waiting for the periodic HUD update.
    const expected = await page.evaluate(() => {
      const api = window.__CINDERWAKE__, scene = api.game.scene.getScene('Game');
      scene.player.setPosition(311, 176);
      api.ui.openAtlas();
      return { x: scene.player.x / 16 * 5, y: (scene.player.y - 10) / 16 * 5 };
    });
    await page.click('[data-action="atlasZoom"][data-zoom="1.5"]');
    const marker = page.locator('[data-map-player]');
    await marker.waitFor();
    assert.equal(Number(await marker.getAttribute('cx')), expected.x);
    assert.equal(Number(await marker.getAttribute('cy')), expected.y);
    console.log('PASS atlas consumes the final pause snapshot');
    await page.evaluate(() => {
      const api = window.__CINDERWAKE__;
      api.ui.navigateToTitle();
    });
    await page.waitForFunction(() => {
      const scene = window.__CINDERWAKE__.game.scene.getScene('Game').scene;
      return !scene.isActive() && !scene.isPaused();
    });
    await page.evaluate(() => window.__CINDERWAKE__.ui.openAtlas());
    await page.click('[data-action="atlasZoom"][data-zoom="1.5"]');
    assert.equal(await page.locator('[data-map-player]').count(), 0);
    console.log('PASS stopped scenes remove the player marker');
    assert.deepEqual(errors, []);
  } finally {
    await browser.close();
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
