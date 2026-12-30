// © 2026 Hublot_Cheung · Non-commercial study and collaborative development only.
// 6.0 regression: loadout dock, world dressing, room extras and the route map.
const { chromium } = require('playwright-core');
const fs = require('node:fs');
const assert = require('node:assert/strict');
const load = require('./pure-loader.cjs')();

const base = process.env.GAME_URL || 'http://localhost:4173/';
const chrome = process.env.CHROME_PATH || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const evidence = { owner: 'Hublot_Cheung', version: '6.0.0', base, checks: [], captures: [] };
const record = (check, detail = {}) => { evidence.checks.push({ check, status: 'pass', ...detail }); console.log(`PASS ${check}`); };
const game = () => window.__CINDERWAKE__.game.scene.getScene('Game');

(async () => {
  // 1. Pure layer: every appended platform in every theme is reachable with the basic jump.
  const { CHUNKS } = load('src/level/chunks/library.ts');
  const { reachableSurfaces } = load('src/level/guarantee.ts');
  const W = 28;
  const expected = {
    entry: [[13, 2], [10, 5], [13, 24], [10, 22], [7, 20]],
    combat: [[10, 4], [10, 23], [7, 10], [7, 19], [7, 11]],
    platforming: [[10, 23], [7, 22]],
    shop: [[13, 5], [13, 22]],
    rest: [[13, 5], [13, 21]],
    boss: [[13, 2], [13, 24]],
    exit: [[13, 4], [13, 22]],
    reward: [],
  };
  for (const c of CHUNKS) {
    const reach = reachableSurfaces(c);
    for (const [y, x] of expected[c.tags[0]]) assert(reach.has(y * W + x), `${c.chunkId}: ${x},${y} reachable`);
  }
  record('appended platforms are jump-reachable in all four themes', { chunks: CHUNKS.length });

  // 2. Browser: dock, dressing and captions through the normal title menu.
  const browser = await chromium.launch({ executablePath: chrome, headless: true, args: ['--mute-audio'] });
  const errors = [];
  const open = async (lang, viewport, mobile = false) => {
    const ctx = await browser.newContext({ viewport, isMobile: mobile, hasTouch: mobile, deviceScaleFactor: mobile ? 2 : 1 });
    const page = await ctx.newPage();
    page.on('pageerror', e => errors.push(e.message));
    await page.goto(`${base}?lang=${lang}`);
    await page.waitForFunction(() => document.querySelector('#boot')?.style.display === 'none');
    return { ctx, page };
  };
  const ready = async page => {
    await page.waitForFunction(() => { const g = window.__CINDERWAKE__.game.scene.getScene('Game'); return g.player?.onGround && g.scene.isActive(); }, null, { timeout: 20000 });
    await page.locator('.act-card-layer.is-active').waitFor({ state: 'detached' });
    await page.waitForTimeout(800);
  };
  const shot = async (page, name) => {
    const file = `docs/screenshots/overhaul-60-${name}.png`;
    await page.screenshot({ path: file });
    evidence.captures.push(file);
  };
  // The map returns to the pause panel; resume from there like a player would.
  const closeAtlas = async page => {
    await page.keyboard.press('Escape');
    await page.waitForFunction(() => !document.querySelector('.screen-atlas.is-active'));
    await page.locator('.screen-pause.is-active').waitFor({ timeout: 5000 });
    await page.click('.btn[data-action=resume]');
    await page.waitForFunction(() => { const g = window.__CINDERWAKE__.game.scene.getScene('Game'); return g.scene.isActive() && !g.frozen; });
  };
  for (const lang of ['en', 'zh-CN']) {
    const { ctx, page } = await open(lang, { width: 1440, height: 900 });
    await page.click('[data-action=newGame]'); await page.click('[data-action=storySkip]'); await page.click('[data-action=enterChapter]');
    await ready(page);
    const dock = await page.evaluate(() => {
      const slots = [...document.querySelectorAll('.dock-slot')];
      const blit = canvas => { const d = canvas.getContext('2d').getImageData(0, 0, 78, 66).data; let n = 0; for (let i = 3; i < d.length; i += 4) if (d[i] > 40) n++; return n; };
      return { slots: slots.length, weapons: document.querySelectorAll('.dock-slot[data-action=swap]').length,
        active: document.querySelector('.dock-slot.is-active')?.getAttribute('aria-pressed'),
        icons: slots.map(s => blit(s.querySelector('canvas'))), build: !!document.querySelector('.hud-powers [data-action=build]'),
        text: document.querySelector('.hud-powers').textContent.replace(/\s+/g, ' ').trim() };
    });
    assert.equal(dock.slots, 4); assert.equal(dock.weapons, 2); assert.equal(dock.active, 'true');
    assert(dock.icons.every(n => n > 300), `icons blitted ${dock.icons}`);
    assert(dock.build && dock.text.length < 120, 'dock is compact');
    record(`loadout dock ${lang}`, { icons: dock.icons, text: dock.text });
    const world = await page.evaluate(() => {
      const g = window.__CINDERWAKE__.game.scene.getScene('Game');
      const caption = g.children.list.find(c => c.type === 'Text' && c.depth === 7 && c.style.stroke);
      return { supports: g.children.list.filter(c => c.type === 'Graphics' && c.depth === 1).length,
        boxes: g.children.list.filter(c => c.type === 'Text' && /21, 32, 42/.test(c.style.backgroundColor || '')).length,
        captionStroke: caption ? caption.style.strokeThickness : 0, captionBox: caption ? caption.style.backgroundColor : 'none' };
    });
    assert(world.supports > 0 && world.boxes === 0, JSON.stringify(world));
    assert(world.captionStroke >= 2 && !world.captionBox, 'captions are outlined, not boxed');
    record(`world dressing ${lang}`, world);
    await shot(page, `campaign-${lang}`);
    await ctx.close();
  }

  // 3. Expedition: native travel, dock updates, route map states.
  for (const lang of ['en', 'zh-CN']) {
    const { ctx, page } = await open(lang, { width: 1440, height: 900 });
    await page.click('[data-action=seeded]'); await page.fill('#run-seed', 'accord-audit'); await page.click('[data-action=beginRun]');
    await ready(page);
    const before = await page.evaluate(() => document.querySelector('.dock-slot.is-active .dock-name').textContent);
    await page.keyboard.press('KeyV', { delay: 60 });
    await page.waitForFunction(() => document.querySelector('.dock-slot.is-active .dock-key').textContent === 'J' && document.querySelectorAll('.dock-slot.is-active').length === 1);
    const after = await page.evaluate(() => document.querySelector('.dock-slot.is-active .dock-name').textContent);
    assert.notEqual(before, after, 'swap selects the other weapon slot');
    const flasks = await page.evaluate(() => document.querySelector('.hud-powers [data-action=heal]')?.textContent);
    assert(flasks && /\d/.test(flasks), `flask pill ${flasks}`);
    record(`dock swap and flask ${lang}`, { before, after, flasks });
    // Navigation aid only: invulnerability keeps this route-state check about rooms, not combat.
    await page.evaluate(() => { window.__CINDERWAKE__.game.scene.getScene('Game').player.invuln = 99; });
    await page.keyboard.press('KeyQ'); await page.waitForTimeout(600);
    const first = await page.evaluate(() => ({ rooms: document.querySelectorAll('.route-room').length, current: document.querySelector('.route-room.is-current')?.dataset.routeIndex,
      visited: document.querySelectorAll('.route-room.is-visited').length, branches: [...document.querySelectorAll('[data-route-branch]')].map(b => b.dataset.routeBranch) }));
    assert.equal(first.rooms, 10); assert.equal(first.current, '0'); assert.deepEqual(first.branches.sort(), ['depths', 'upper']);
    await closeAtlas(page);
    await page.keyboard.down('ArrowRight');
    try { await page.waitForFunction(() => window.__CINDERWAKE__.game.scene.getScene('Game').player.x >= 28 * 16 + 40, null, { timeout: 30000 }); }
    finally { await page.keyboard.up('ArrowRight'); }
    await page.waitForTimeout(500);
    await page.keyboard.press('KeyQ'); await page.waitForTimeout(600);
    const second = await page.evaluate(() => ({ current: document.querySelector('.route-room.is-current')?.dataset.routeIndex,
      visited: document.querySelectorAll('.route-room.is-visited, .route-room.is-current').length, name: document.querySelector('.route-room.is-current .route-name').textContent }));
    assert.equal(second.current, '1'); assert(second.visited >= 2, `visited ${second.visited}`);
    assert(second.name.length > 0);
    await shot(page, `route-${lang}`);
    record(`route map ${lang}`, { first, second });
    await closeAtlas(page);
    // Park the pointer in the far corner so a lingering native tooltip never lands in the capture.
    await page.mouse.move(1438, 898);
    await page.waitForTimeout(1600);
    await shot(page, `expedition-${lang}`);
    await ctx.close();
  }

  // 4. Touch layouts: the dock clears every on-screen control and keeps 44px targets.
  for (const [w, h, label] of [[844, 390, 'landscape'], [390, 844, 'portrait']]) {
    const { ctx, page } = await open('zh-CN', { width: w, height: h }, true);
    await page.click('[data-action=newGame]'); await page.click('[data-action=storySkip]'); await page.click('[data-action=enterChapter]');
    await ready(page);
    const layout = await page.evaluate(() => {
      const r = el => el.getBoundingClientRect().toJSON();
      const dock = r(document.querySelector('.dock'));
      const hits = [...document.querySelectorAll('[data-control]')].filter(c => { const b = r(c); return b.width && !(b.right <= dock.left || b.left >= dock.right || b.bottom <= dock.top || b.top >= dock.bottom); }).map(c => c.dataset.control);
      return { dock, hits, inside: dock.left >= 0 && dock.top >= 0 && dock.right <= innerWidth && dock.bottom <= innerHeight,
        targets: ['[data-action=heal]', '[data-action=build]', '[data-action=swap]'].map(s => Math.round(document.querySelector(`.hud-powers ${s}`)?.getBoundingClientRect().height ?? 0)).filter(n => n > 0) };
    });
    assert.deepEqual(layout.hits, [], `${label}: dock overlaps ${layout.hits}`);
    assert(layout.inside, `${label}: dock inside viewport`);
    assert(layout.targets.every(n => n >= 44), `${label}: targets ${layout.targets}`);
    await shot(page, `mobile-${label}-zh-CN`);
    record(`touch dock ${label}`, { dock: layout.dock, targets: layout.targets });
    await ctx.close();
  }

  assert.deepEqual(errors, []);
  evidence.runtimeErrors = errors;
  fs.writeFileSync('docs/overhaul-60-evidence.json', `${JSON.stringify(evidence, null, 2)}\n`);
  console.log(`PASS ${evidence.checks.length} checks; ${evidence.captures.length} captures written`);
  await browser.close();
})().catch(e => { console.error(e); process.exit(1); });
