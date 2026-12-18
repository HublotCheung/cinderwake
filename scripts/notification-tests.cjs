// © 2026 Hublot_Cheung · Native entry and relay; controlled pickup/layout regressions.
const { chromium } = require('playwright-core');
const assert = require('node:assert/strict');
const fs = require('node:fs');

const base = process.env.GAME_URL || 'http://localhost:4173/';
const evidence = { owner: 'Hublot_Cheung', version: '5.2.3', checks: [], captures: [] };
(async () => {
  const browser = await chromium.launch({
    executablePath: process.env.CHROME_PATH || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    headless: true, args: ['--mute-audio'],
  });
  const errors = [];
  try {
    for (const lang of ['en', 'zh-CN', 'zh-TW']) {
      const page = await browser.newPage({ viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true });
      page.on('pageerror', e => errors.push(e.message));
      await page.goto(`${base}?lang=${lang}`);
      await page.waitForFunction(() => document.querySelector('#boot')?.style.display === 'none');
      await page.click('[data-action=seeded]');
      await page.fill('#run-seed', 'accord-audit');
      await page.click('[data-action=beginRun]');
      await page.waitForFunction(() => {
        const g = window.__CINDERWAKE__.game.scene.getScene('Game');
        return g.player?.onGround && !g.frozen;
      });
      await page.locator('.act-card-layer').waitFor({ state: 'detached' });
      // Normal player entry, walking and interaction; no state edits.
      await page.keyboard.down('ArrowRight');
      await page.waitForFunction(() => window.__CINDERWAKE__.game.scene.getScene('Game').player.x >= 190);
      await page.keyboard.up('ArrowRight');
      await page.keyboard.press('e');
      await page.waitForFunction(() => window.__CINDERWAKE__.state.runState?.scenes['0:main']?.taken.includes('relay:0:main'));
      await page.locator('.toast').waitFor();
      evidence.checks.push({ lang, check: 'Native title → seeded run → walk → restore relay', result: 'pass' });

      // Controlled drops test the actual collection event and UI together.
      // Spawn on a safe entry floor; do not claim these are naturally rolled drops.
      const collect = async kind => {
        await page.evaluate(kind => {
          const g = window.__CINDERWAKE__.game.scene.getScene('Game');
          g.spawnPickup(kind, (g.player.x + 22 - 8) / 16, (g.player.y - 10) / 16);
        }, kind);
        await page.keyboard.down('ArrowRight');
        try {
          await page.waitForFunction(kind => {
            const g = window.__CINDERWAKE__.game.scene.getScene('Game');
            return g.pickups.filter(p => p.kind === kind).at(-1)?.collected;
          }, kind, { timeout: 3000 });
        } finally { await page.keyboard.up('ArrowRight'); }
        await page.locator('.toast:not(.is-out)').waitFor();
      };
      await collect('attack');
      assert.equal(await page.evaluate(() => window.__CINDERWAKE__.game.scene.getScene('Game').attackAmmo), 1);
      const weaponText = await page.locator('.toast').getAttribute('aria-label');
      assert(weaponText.length > (await page.locator('.toast-label').textContent()).length,
        `Full instructions retained: ${weaponText}`);
      await collect('invincible');
      assert(await page.evaluate(() => window.__CINDERWAKE__.game.scene.getScene('Game').shieldTime > 8));
      await collect('scroll');
      await collect('scroll');
      assert.equal(await page.locator('.toast').count(), 1);
      assert.equal(await page.locator('.toast-count').textContent(), '×2');
      evidence.checks.push({ lang, check: 'Controlled cartridge / aegis / two scroll drops, real keyboard collection', result: 'pass' });

      for (const [width, height] of [[320,568], [390,844], [844,390], [1440,900]]) {
        await page.setViewportSize({ width, height });
        // Re-present the real pickup wording for deterministic layout capture.
        await page.evaluate(() => {
          const ui = window.__CINDERWAKE__.ui;
          ui.toast(ui.toastHistory.find(x => x.text.includes('10')).text, true, 2400,
            document.documentElement.lang === 'en' ? 'Aegis · invincible 10s' :
            document.documentElement.lang === 'zh-CN' ? '灯火护佑 · 无敌 10 秒' : '燈火護佑 · 無敵 10 秒');
        });
        await page.waitForFunction(() => Number(getComputedStyle(document.querySelector('.toast')).opacity) >= 0.99);
        const geometry = await page.evaluate(() => {
          const box = s => {
            const r = document.querySelector(s).getBoundingClientRect();
            return { x:r.x, y:r.y, right:r.right, bottom:r.bottom, width:r.width, height:r.height };
          };
          return { toast:box('.toast'), vitals:box('.hud-vitals'), actions:box('.hud-actions'),
            pointer:getComputedStyle(document.querySelector('.toast')).pointerEvents,
            count:document.querySelectorAll('.toast').length, scroll:document.documentElement.scrollWidth };
        });
        assert.equal(geometry.count, 1);
        assert(geometry.toast.height <= 28 && geometry.toast.y <= 8);
        assert(geometry.toast.x >= 0 && geometry.toast.right <= width);
        assert(geometry.toast.bottom <= geometry.vitals.y && geometry.toast.bottom <= geometry.actions.y);
        assert.equal(geometry.pointer, 'none');
        assert(geometry.scroll <= width);
        evidence.checks.push({ lang, viewport:[width,height], check:'Single edge row, below 28px, outside HUD controls', geometry });
        if (lang !== 'zh-TW' && [390,844].includes(width)) {
          const file = `docs/screenshots/notification-${width === 390 ? 'portrait' : 'landscape'}-${lang}.png`;
          await page.screenshot({ path:file });
          evidence.captures.push({ file, method:'Controlled pickup feedback after native entry; viewport resized for layout capture' });
        }
      }
      await page.evaluate(() => window.__CINDERWAKE__.ui.toast('A long reward explanation '.repeat(24)));
      const longNotice = await page.locator('.toast-label').evaluate(el => ({
        clipped: el.scrollWidth > el.clientWidth,
        height: el.parentElement.getBoundingClientRect().height,
      }));
      assert(longNotice.clipped && longNotice.height === 26, 'Long descriptions stay on one row');
      // A replacement must survive its predecessor's expiry; then vanish itself.
      await page.evaluate(() => window.__CINDERWAKE__.ui.toast('old notice', false, 500));
      await page.waitForTimeout(300);
      await page.evaluate(() => window.__CINDERWAKE__.ui.toast('replacement notice', true, 2000));
      await page.waitForTimeout(600);
      assert.equal(await page.locator('.toast-label').textContent(), 'replacement notice');
      await page.locator('.toast').waitFor({ state:'detached', timeout:3000 });
      await page.click('#btn-hud-pause');
      await page.locator('.notification-history summary').click();
      const history = await page.locator('.notification-history').textContent();
      assert(history.includes(weaponText), 'Full weapon instructions available after compact toast expires');
      assert(history.includes('×2'), 'Repeated pickup count retained');
      assert.equal(await page.locator('.toast').count(), 0);
      await page.locator('.close-btn[data-action=resume]').click();
      await page.evaluate(() => {
        for (let n = 0; n < 20; n++) window.__CINDERWAKE__.ui.toast(`burst ${n}`, false, 1000);
      });
      assert.equal(await page.locator('.toast').count(), 1);
      assert.equal(await page.evaluate(() => window.__CINDERWAKE__.ui.toastHistory.length), 12);
      await page.emulateMedia({ reducedMotion:'reduce' });
      assert.equal(await page.locator('.toast').evaluate(el => getComputedStyle(el).animationName), 'none');
      await page.click('#btn-hud-pause');
      await page.locator('[data-action=quit]').click();
      await page.locator('.screen-title.is-active').waitFor();
      assert.equal(await page.locator('.toast').count(), 0);
      assert.equal(await page.evaluate(() => window.__CINDERWAKE__.ui.toastHistory.length), 0);
      evidence.checks.push({ lang, check:'Replacement timers, expiry, pause history, burst cap, reduced motion and title cleanup', result:'pass' });
      await page.close();
    }
    assert.deepEqual(errors, []);
    evidence.runtimeErrors = errors;
    fs.writeFileSync('docs/notification-evidence.json', `${JSON.stringify(evidence,null,2)}\n`);
    console.log('PASS native relay feedback; controlled pickup events; 12 language/viewport layouts; notification lifecycle');
  } finally { await browser.close(); }
})().catch(e => { console.error(e); process.exitCode = 1; });
