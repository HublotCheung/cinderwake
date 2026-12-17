// © 2026 Hublot_Cheung · Non-commercial study and collaborative development only.
const { chromium } = require('playwright-core');
const assert = require('node:assert/strict');
(async () => {
  const browser = await chromium.launch({
    executablePath: process.env.CHROME_PATH || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    headless: true, args: ['--mute-audio'],
  });
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, permissions: ['clipboard-read','clipboard-write'] });
  const page = await context.newPage();
  const errors = []; page.on('pageerror', e => errors.push(e.message));
  const signature = () => page.evaluate(() => {
    const s = window.__CINDERWAKE__.game.scene.getScene('Game');
    return { tiles: Array.from(s.level.tiles), entities: s.level.entities, seed: s.rng.seed, width: s.level.width,
      enemies:s.enemies.filter(e=>!e.summoned).map(e=>({id:e.spawnId,kind:e.kind,affixes:e.affixes,config:e.config})) };
  });
  async function ready() {
    await page.waitForFunction(() => {
      const s = window.__CINDERWAKE__.game.scene.getScene('Game');
      return s.scene.isActive() && s.player?.onGround;
    });
    await page.locator('.act-card-layer.is-active').waitFor({ state: 'detached' });
  }
  async function begin(seed, chapter) {
    await page.locator('[data-action="seeded"]').click();
    await page.locator('#run-seed').fill(seed);
    await page.locator('#run-chapter').selectOption(String(chapter));
    await page.locator('[data-action="beginRun"]').click();
    await ready();
  }
  try {
    await page.addInitScript(() => localStorage.setItem('cinderwake.save.v1', JSON.stringify({ unlocked: 4 })));
    await page.goto(process.env.GAME_URL || 'http://localhost:4173/?lang=en');
    await page.waitForFunction(() => document.querySelector('#boot')?.style.display === 'none');
    await begin('Lantern M3 / 烬醒', 0);
    const first = await signature();
    assert(first.width > 220);
    const before = await page.evaluate(() => window.__CINDERWAKE__.game.scene.getScene('Game').player.x);
    await page.keyboard.down('d');
    await page.waitForFunction(x => window.__CINDERWAKE__.game.scene.getScene('Game').player.x > x + 65, before);
    await page.keyboard.up('d');
    await page.locator('#btn-hud-pause').click();
    await page.locator('.run-label').waitFor({ state: 'visible' });
    const label = await page.locator('.run-label').innerText();
    assert(label.includes('Lantern M3 / 烬醒'), `Seed label: ${label}`);
    await page.locator('[data-action="copySeed"]').click();
    const copied = await page.evaluate(() => navigator.clipboard.readText());
    assert.equal(new URL(copied).searchParams.get('seed'), 'Lantern M3 / 烬醒');
    await page.locator('[data-action="restart"]').click();
    await ready();
    assert.deepEqual(await signature(), first);
    console.log('PASS native seed UI, Unicode seed sharing, movement and byte-identical restart');
    // Cross two real stitched seams using native controls; no pickups or enemies
    // exist across the entry room's first edge to block this local traversal.
    await page.evaluate(() => {
      const s = window.__CINDERWAKE__.game.scene.getScene('Game');
      s.player.setPosition(26 * 16, 16 * 16); s.player.invuln = 99;
    });
    await page.keyboard.down('d');
    await page.waitForFunction(() => window.__CINDERWAKE__.game.scene.getScene('Game').player.x > 31 * 16);
    await page.keyboard.up('d');
    assert(await page.evaluate(() => window.__CINDERWAKE__.game.scene.getScene('Game').player.y < 260));
    console.log('PASS real physics at aligned chunk seam');
    // A teal cache is opened through the existing Down+Jump ground-pound action.
    await page.evaluate(() => {
      const s = window.__CINDERWAKE__.game.scene.getScene('Game');
      // Pick the guaranteed ground-floor cache, not the optional upper rune cache.
      const c = s.crateGroup.getChildren().find(c => c.getData('weaponCache') && c.y >= s.level.spawn.y * 16);
      window.qaCache = c;
      window.qaCacheBefore = {loadout:JSON.stringify(s.player.combat.loadout),shards:s.shards};
      s.player.setPosition(c.x, c.y - 100); s.player.body.setVelocity(0, 0);
    });
    await page.keyboard.down('s');
    await page.keyboard.press('Space');
    await page.waitForFunction(() => !window.qaCache.active);
    await page.keyboard.up('s');
    assert(await page.evaluate(() => {
      const s = window.__CINDERWAKE__.game.scene.getScene('Game');
      return JSON.stringify(s.player.combat.loadout)===window.qaCacheBefore.loadout &&
        s.shards>=window.qaCacheBefore.shards+3;
    }));
    console.log('PASS positioned cache fixture opens through native pound; duplicate salvages shards without replacing loadout');
    await page.locator('#btn-hud-pause').click();
    await page.locator('[data-action="quit"]').click();
    await begin('Another route', 0);
    assert.notDeepEqual(await signature(), first);
    for (let chapter = 0; chapter < 4; chapter++) {
      if (chapter > 0) {
        await page.locator('#btn-hud-pause').click();
        await page.locator('[data-action="quit"]').click();
        await begin('Four wardens', chapter);
      }
      const arena = await page.evaluate(() => {
        const s = window.__CINDERWAKE__.game.scene.getScene('Game');
        const a = s.level.bossArena;
        s.player.setPosition((a.x1 + 6) * 16, a.floor * 16); s.player.invuln = 99;
        return { x1: a.x1, x2: a.x2, floor: a.floor };
      });
      await page.waitForFunction(() => window.__CINDERWAKE__.game.scene.getScene('Game').bossStarted);
      assert(arena.x2 > arena.x1);
      assert(await page.evaluate(() => {
        const s = window.__CINDERWAKE__.game.scene.getScene('Game');
        return s.boss.sprite.x >= s.level.bossArena.x1 * 16 && s.boss.sprite.x <= s.level.bossArena.x2 * 16;
      }));
    }
    console.log('PASS all four generated theme arenas enter real boss fights');
    await page.locator('#btn-hud-pause').click();
    await page.locator('[data-action="quit"]').click();
    await page.locator('[data-action="levels"]').click();
    await page.locator('[data-action="level"][data-index="0"]').click();
    await page.locator('[data-action="enterChapter"]').click();
    await ready();
    assert.equal(await page.evaluate(() => window.__CINDERWAKE__.game.scene.getScene('Game').level.passages.length), 2);
    await page.locator('#btn-hud-pause').click();
    assert.equal(await page.locator('.run-label').count(), 0);
    assert.deepEqual(errors, []);
    console.log('PASS fixed campaign retains both branch passages and has no seeded label; no page errors');
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exit(1); });
