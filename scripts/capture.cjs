// © 2026 Hublot_Cheung · Non-commercial study and collaborative development only.
// Real rendered game views, with staged combat/collection states for documentation.
const { chromium } = require('playwright-core');
const fs = require('node:fs');
const target = process.env.GAME_URL || 'http://localhost:4173/';
const directory = 'docs/screenshots';
fs.mkdirSync(directory, { recursive: true });
(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: true, args: ['--mute-audio'] });
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  page.on('pageerror', error => { throw error; });
  const capture = async name => {
    await page.waitForFunction(() => {
      const elements = document.querySelectorAll('.screen.is-active, .hud.is-visible, .boss-bar.is-visible');
      return [...elements].every(el => Number(getComputedStyle(el).opacity) >= 0.99);
    });
    await page.screenshot({ path: `${directory}/${name}.png` });
    console.log(`Captured ${name}`);
  };
  try {
    for (const lang of ['en', 'zh-CN']) {
      await page.goto(`${target}?lang=${lang}`);
      await page.waitForFunction(() => document.querySelector('#boot')?.style.display === 'none');
      await capture(`title-${lang}`);
      for (let chapter = 0; chapter < 4; chapter++) {
        await page.evaluate(chapter => window.__CINDERWAKE__.startLevel(chapter), chapter);
        await page.waitForFunction(chapter => {
          const g = window.__CINDERWAKE__.game.scene.getScene('Game'); return g.levelIndex === chapter && !!g.boss;
        }, chapter);
        await page.locator('.act-card-layer.is-active').waitFor({ state: 'detached' });
        await page.evaluate(() => {
          const g = window.__CINDERWAKE__.game.scene.getScene('Game');
          const b = g.boss;
          g.player.setPosition(b.sprite.x - 100, b.sprite.y);
          g.player.facing = 1;
          g.player.invuln = 0; g.shieldTime = 8.6; g.attackAmmo = 9;
          b.startFight();
          g.cameras.main.stopFollow().centerOn(b.sprite.x - 25, b.sprite.y - 100);
          g.cameras.main.resetFX();
          g.sparks(b.sprite.x, b.sprite.y - 40, 14, g.levelIndex === 2 ? 0xa1d9ac : 0xffba77);
          g.emitHud();
          // Leave enough simulation time to render the staged posture and HUD.
        });
        await page.waitForFunction(() => document.querySelector('.boss-bar')?.classList.contains('is-visible'));
        await page.waitForFunction(() => window.__CINDERWAKE__.game.scene.getScene('Game').shieldRing.visible);
        await page.evaluate(() => {
          const g = window.__CINDERWAKE__.game.scene.getScene('Game'); g.scene.pause();
        });
        await page.waitForFunction(() => window.__CINDERWAKE__.game.scene.getScene('Game').scene.isPaused());
        await capture(chapter === 3 && lang === 'en' ? 'boss-en' : `warden-${chapter + 1}-${lang}`);
      }
      await page.evaluate(lang => window.__CINDERWAKE__.startLevel(lang === 'en' ? 0 : 1), lang);
      await page.waitForFunction(() => window.__CINDERWAKE__.game.scene.getScene('Game').scene.isActive());
      await page.locator('.act-card-layer.is-active').waitFor({ state: 'detached' });
      await page.evaluate(() => {
        const g = window.__CINDERWAKE__.game.scene.getScene('Game');
        g.player.setPosition(285, 176); g.attackAmmo = 12; g.shieldTime = 9.3;
        g.cameras.main.stopFollow().centerOn(300, 135);
        g.emitHud();
      });
      await page.waitForFunction(() => document.querySelector('.power-shield'));
      await page.waitForFunction(() => window.__CINDERWAKE__.game.scene.getScene('Game').shieldRing.visible);
      await page.evaluate(() => window.__CINDERWAKE__.game.scene.getScene('Game').scene.pause());
      await page.waitForFunction(() => window.__CINDERWAKE__.game.scene.getScene('Game').scene.isPaused());
      await capture(`gameplay-${lang}`);
      await page.evaluate(() => {
        const api = window.__CINDERWAKE__;
        api.ui.navigateToTitle();
        const j = api.state.journal;
        j.discovered = ['rook', 'crawler', 'drone', 'spitter', 'boss0', 'boss1', 'boss2', 'boss3', 'shard', 'memory', 'heart', 'relic', 'attack', 'invincible'];
        j.achievements = ['first-light', 'archivist', 'collector', 'spark', 'aegis', 'relay'];
        // Source IDs come from the real scene data, collected across the screenshot run.
        j.collected = window.qaCollection || [];
      });
      // Read authored IDs by loading each real chapter, then restore the title.
      for (let index = 0; index < 4; index++) {
        await page.evaluate(index => window.__CINDERWAKE__.startLevel(index), index);
        await page.waitForFunction(index => window.__CINDERWAKE__.game.scene.getScene('Game').levelIndex === index, index);
        await page.evaluate(index => {
          const api = window.__CINDERWAKE__, g = api.game.scene.getScene('Game');
          api.state.journal.collected.push(...g.pickups.filter(p => p.kind === 'memory' || p.kind === 'relic').map(p => p.id), `seal:${index}`);
        }, index);
      }
      await page.evaluate(() => window.__CINDERWAKE__.ui.navigateToTitle());
      await page.locator('.act-card-layer.is-active').waitFor({ state: 'detached' });
      await page.click('[data-action="journal"]');
      await page.locator('.screen-journal.is-active').waitFor();
      await capture(`journal-${lang}`);
      await page.click('[data-tab="codex"]'); await page.locator('.screen-journal.is-active').waitFor();
      await capture(`codex-${lang}`);
      await page.click('[data-tab="achievements"]'); await page.locator('.screen-journal.is-active').waitFor();
      await capture(`achievements-${lang}`);
      await page.click('.close-btn');
      await page.click('[data-action="settings"]');
      await page.locator('.screen-settings.is-active').waitFor();
      await capture(`settings-${lang}`);
    }
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
