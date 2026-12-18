// © 2026 Hublot_Cheung · Non-commercial study and collaborative development only.
// 5.2.2 regression: coin height, airborne melee reach, mobile title layout.
const { chromium } = require('playwright-core');
const fs = require('node:fs');
const assert = require('node:assert/strict');

const base = process.env.GAME_URL || 'http://localhost:4173/';
const chrome = process.env.CHROME_PATH || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const evidence = { owner: 'Hublot_Cheung', version: '5.2.2', base, checks: [], captures: [] };

(async () => {
  const browser = await chromium.launch({ executablePath: chrome, headless: true, args: ['--mute-audio'] });
  const errors = [];
  const open = async (lang, viewport, mobile = false) => {
    const page = await browser.newPage({ viewport, isMobile: mobile, hasTouch: mobile, deviceScaleFactor: mobile ? 2 : 1 });
    page.on('pageerror', e => errors.push(e.message));
    await page.goto(`${base}?lang=${lang}`);
    await page.waitForFunction(() => document.querySelector('#boot')?.style.display === 'none');
    return page;
  };

  // 1. Mobile title: content flows above the footer and remains reachable by scrolling.
  // 5.2.4 deliberately allows scrolling instead of shrinking the title and touch targets.
  for (const [w, h, label] of [[320, 568, '320x568'], [360, 640, '360x640'], [375, 667, '375x667'], [390, 844, '390x844'], [844, 390, '844x390']]) {
    const page = await open('zh-CN', { width: w, height: h }, true);
    await page.locator('.screen-title.is-active').waitFor();
    await page.waitForTimeout(300);
    const layout = await page.evaluate(() => {
      const box = s => { const r = document.querySelector(s).getBoundingClientRect(); return { top: r.top, bottom: r.bottom, height: r.height }; };
      const screen = document.querySelector('.screen-title.is-active');
      return {
        menu: box('.title-menu'), foot: box('.title-foot'), eyebrow: box('.title-eyebrow'), lang: box('.title-right'),
        viewport: innerHeight, scrollWidth: document.documentElement.scrollWidth, width: innerWidth,
        scroll: [screen.clientHeight, screen.scrollHeight],
      };
    });
    assert(layout.foot.top >= layout.menu.bottom - 1, `${label}: footer overlaps menu`);
    assert(layout.eyebrow.top >= layout.lang.bottom - 1, `${label}: language row overlaps title`);
    assert(layout.scrollWidth <= layout.width, `${label}: horizontal overflow`);
    await page.locator('.screen-title [data-action=credits]').scrollIntoViewIfNeeded();
    assert(await page.locator('.screen-title [data-action=credits]').evaluate(el => {
      const r = el.getBoundingClientRect();
      return el.contains(document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2));
    }), `${label}: credits unreachable`);
    await page.locator('.title-top').scrollIntoViewIfNeeded();
    evidence.checks.push({ check: `mobile title ${label}`, status: 'pass', layout });
    if (label === '390x844') {
      await page.screenshot({ path: 'docs/screenshots/fix-522-title-mobile-zh-CN.png' });
      evidence.captures.push('docs/screenshots/fix-522-title-mobile-zh-CN.png');
    }
    await page.close();
  }
  const titleEn = await open('en', { width: 390, height: 844 }, true);
  await titleEn.locator('.screen-title.is-active').waitFor();
  await titleEn.waitForTimeout(500);
  await titleEn.screenshot({ path: 'docs/screenshots/fix-522-title-mobile-en.png' });
  evidence.captures.push('docs/screenshots/fix-522-title-mobile-en.png');
  await titleEn.close();

  // 2. Real campaign entry through the title menu, then coin height and native capture.
  for (const lang of ['en', 'zh-CN']) {
    const page = await open(lang, { width: 1440, height: 900 });
    await page.click('[data-action=newGame]');
    await page.click('[data-action=storySkip]');
    await page.click('[data-action=enterChapter]');
    await page.waitForFunction(() => window.__CINDERWAKE__.game.scene.getScene('Game').player?.onGround);
    await page.locator('.act-card-layer.is-active').waitFor({ state: 'detached' });
    await page.waitForTimeout(900);
    const coin = await page.evaluate(() => {
      const g = window.__CINDERWAKE__.game.scene.getScene('Game');
      const surface = (x, y) => {
        for (let sy = Math.floor(y); sy < y + 12 * 16; sy += 4) {
          const t = g.tileAtPixel(x, sy);
          if (t === 1 || t === 2) return sy;
        }
        for (const dx of [8, -8, 16, -16, 24, -24, 32, -32, 40, -40, 48, -48, 64, -64]) {
          for (let sy = Math.floor(y); sy < y + 12 * 16; sy += 4) {
            const t = g.tileAtPixel(x + dx, sy);
            if (t === 1 || t === 2) return sy;
          }
        }
        return null;
      };
      const shards = g.pickups.filter(p => p.kind === 'shard');
      const rows = shards.map(p => ({ x: p.sprite.x, y: p.baseY, drop: (s => s === null ? null : s - p.baseY)(surface(p.sprite.x, p.baseY)) }));
      return { total: rows.length, tooHigh: rows.filter(r => r.drop !== null && r.drop > 40) };
    });
    assert.equal(coin.tooHigh.length, 0, `${lang}: coins above jump reach ${JSON.stringify(coin.tooHigh.slice(0, 4))}`);
    evidence.checks.push({ check: `coin clearance ${lang}`, status: 'pass', total: coin.total });
    await page.screenshot({ path: `docs/screenshots/fix-522-coins-${lang}.png` });
    evidence.captures.push(`docs/screenshots/fix-522-coins-${lang}.png`);
    await page.close();
  }

  // 3. Controlled encounter: rising and falling swings must both damage a crawler.
  const page = await open('en', { width: 960, height: 540 });
  await page.evaluate(() => window.__CINDERWAKE__.startLevel(0));
  await page.waitForFunction(() => window.__CINDERWAKE__.game.scene.getScene('Game').player?.onGround);
  await page.locator('.act-card-layer.is-active').waitFor({ state: 'detached' });
  await page.evaluate(() => {
    const g = window.__CINDERWAKE__.game.scene.getScene('Game'), p = g.player;
    p.setPosition(100, 224); p.facing = 1; p.invuln = 99;
    const e = g.enemies.find(x => x.alive);
    e.body.reset(140, 224); e.hp = 20;
    e.update = () => { e.body.setVelocity(0, 0); return { fire: false }; };
    window.qaEnemy = e;
  });
  const hp = () => page.evaluate(() => window.qaEnemy.hp);
  const state = () => page.evaluate(() => window.__CINDERWAKE__.game.scene.getScene('Game').player.combat.attack.fsm.state);
  const reset = () => page.evaluate(() => {
    const g = window.__CINDERWAKE__.game.scene.getScene('Game');
    g.player.setPosition(100, 224); g.player.combat.attack.reset();
    window.qaEnemy.hp = 20; window.qaEnemy.body.reset(140, 224);
  });
  const swing = async () => {
    await page.waitForFunction(() => window.__CINDERWAKE__.game.scene.getScene('Game').player.combat.attack.fsm.state === 'active', undefined, { timeout: 3000 });
    await page.waitForFunction(() => window.__CINDERWAKE__.game.scene.getScene('Game').player.combat.attack.fsm.state === 'idle', undefined, { timeout: 4000 });
  };
  await page.waitForTimeout(300);
  await page.keyboard.press('j'); await swing();
  assert.equal(await hp(), 19, 'ground swing');
  await reset();
  await page.keyboard.down('Space'); await page.keyboard.press('j'); await swing(); await page.keyboard.up('Space');
  assert.equal(await hp(), 19, 'rising jump swing');
  await page.waitForFunction(() => window.__CINDERWAKE__.game.scene.getScene('Game').player.onGround);
  await reset();
  await page.keyboard.down('Space');
  await page.waitForFunction(() => { const g = window.__CINDERWAKE__.game.scene.getScene('Game'); return !g.player.onGround && g.player.body.velocity.y > 40; });
  await page.keyboard.press('j'); await page.keyboard.up('Space'); await swing();
  assert.equal(await hp(), 19, 'falling jump swing');
  evidence.checks.push({ check: 'ground, rising and falling melee damage', status: 'pass', method: 'Controlled single-crawler encounter; native keyboard swings.' });
  await page.close();

  assert.deepEqual(errors, []);
  evidence.runtimeErrors = errors;
  fs.writeFileSync('docs/fix-522-evidence.json', `${JSON.stringify(evidence, null, 2)}\n`);
  console.log('PASS mobile title layouts, coin clearance and airborne melee damage; bilingual captures written');
  await browser.close();
})().catch(e => { console.error(e); process.exit(1); });
