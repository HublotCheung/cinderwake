// © 2026 Hublot_Cheung · Native inputs only; evaluation is read-only observation.
const { chromium } = require('playwright-core');
const fs = require('node:fs');
const assert = require('node:assert/strict');

(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH ||
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: true, args: ['--mute-audio'] });
  const lang = process.env.GAME_LANG || 'en';
  const full = process.env.FULL_JOURNEY === '1';
  const page = await browser.newPage({ viewport: { width: 1440, height: 960 } });
  const evidence = [], errors = [], missing = [];
  page.on('pageerror', e => errors.push(e.message));
  page.on('response', r => { if (r.status() >= 400) missing.push(r.url()); });
  const read = () => page.evaluate(() => {
    const api = window.__CINDERWAKE__, g = api.game.scene.getScene('Game'), r = api.state.runState;
    return { x: g.player?.x, y: g.player?.y, ground: g.player?.onGround, hp: g.hp, maxHp: g.maxHp,
      chapter: g.levelIndex, area: g.area, gates: g.level?.runeGates, passages: g.level?.passages,
      dead: g.dead, paused: g.scene.isPaused(), shards: g.shards,
      frozen: g.frozen, keys: { j: g.keys?.j.isDown, v: g.keys?.v?.isDown },
      build: g.player?.combat.buildSnapshot(), inventory: r?.inventory, kills: r?.kills, flasks: r?.flasks,
      taken: r?.scenes[r.sceneId]?.taken, regions: g.level?.regions, boss: g.boss ? {
        x: g.boss.sprite.x, y: g.boss.sprite.y, hp: g.boss.hp, dead: g.boss.dead, awake: g.boss.awake } : null,
      enemies: g.enemies?.filter(e => e.alive).map(e => ({ x: e.sprite.x, y: e.sprite.y, baseX: e.baseX, kind: e.kind, hp: e.hp })),
      seal: g.pickups?.find(p => p.kind === 'seal' && !p.collected) ?
        {x:g.pickups.find(p => p.kind === 'seal' && !p.collected).sprite.x} : null,
      sealRecovered: g.sealRecovered, settlement: api.state.lastSettlement, meta: api.state.metaProgression,
    };
  });
  const record = async name => { const data = await read(); evidence.push({ name, data }); console.log(name, JSON.stringify(data)); };
  const shot = async name => {
    await page.waitForTimeout(450); // Capture the settled panel, not its fade-in.
    await page.screenshot({ path: `docs/screenshots/accord-${name}-${lang}.png` });
  };
  const active = () => page.waitForFunction(() => {
    const g = window.__CINDERWAKE__.game.scene.getScene('Game'); return g.scene.isActive() && !g.frozen;
  });
  const walk = async x => {
    await active();
    const s = await read(), right = x > s.x, key = right ? 'ArrowRight' : 'ArrowLeft';
    await page.keyboard.down(key);
    try {
      await page.waitForFunction(({ x, right }) => {
        const g = window.__CINDERWAKE__.game.scene.getScene('Game');
        return g.dead || g.levelComplete || (right ? g.player.x >= x : g.player.x <= x);
      }, { x, right }, { timeout: 20000 });
    } finally { await page.keyboard.up(key); }
    assert(!(await read()).dead, 'Died while walking');
    await page.waitForTimeout(120);
  };
  const resume = async () => {
    await page.click('.btn[data-action=resume]');
    await active();
  };
  const battle = async (start, end, boss = false) => {
    await page.keyboard.down('j');
    await page.waitForTimeout(200);
    for (let i = 0; i < 220; i++) {
      const s = await read();
      if (s.dead) throw new Error('Native combat death');
      const targets = boss ? (s.boss && !s.boss.dead ? [s.boss] : []) :
        s.enemies.filter(e => e.baseX >= start && e.baseX < end);
      if (!targets.length) break;
      const e = targets.sort((a,b) => Math.abs(a.x-s.x)-Math.abs(b.x-s.x))[0];
      const desired = !boss && e.kind === 'drone' ? e.baseX - 136 : e.x - 100, dx = desired - s.x;
      await page.keyboard.up('ArrowLeft'); await page.keyboard.up('ArrowRight');
      if (Math.abs(dx) > 16) await page.keyboard.down(dx > 0 ? 'ArrowRight' : 'ArrowLeft');
      else { await page.keyboard.press('ArrowRight'); }
      if (s.ground && s.y - e.y > 32 && Math.abs(dx) < 20) {
        // Step onto the authored gantry before attacking the overhead patrol.
        await page.keyboard.up('j');
        await page.waitForTimeout(500);
        await page.keyboard.down('Space');
        await page.waitForTimeout(310);
        await page.keyboard.down('j');
      }
      if (s.hp <= 2) await page.keyboard.press('r');
      if (boss && i % 8 === 0) await page.keyboard.press('i');
      await page.waitForTimeout(160);
      await page.keyboard.up('Space');
    }
    await page.keyboard.up('j'); await page.keyboard.up('ArrowRight'); await page.keyboard.up('ArrowLeft');
    const s = await read();
    assert(boss ? s.boss.dead : !s.enemies.some(e => e.baseX >= start && e.baseX < end), 'Battle timed out');
  };
  const winCurse = async () => {
    await walk(152); await page.keyboard.press('e',{delay:60});
    await page.waitForFunction(()=>window.__CINDERWAKE__.state.runState?.curse?.phase==='active');
    const count=(await read()).inventory.length;
    // Crawlers are below the standing muzzle. Crouch to align the shot.
    await page.keyboard.down('ArrowDown');
    await page.keyboard.down('j'); await page.keyboard.press('i',{delay:60});
    await page.waitForFunction(()=>window.__CINDERWAKE__.state.runState?.curse?.phase==='claimed' ||
      window.__CINDERWAKE__.game.scene.getScene('Game').dead,undefined,{timeout:20000});
    await page.keyboard.up('j'); await page.keyboard.up('ArrowDown');
    assert(!(await read()).dead,'Curse firing-line attempt survived');
    assert.equal((await read()).inventory.length,count+1,'Successful curse gives an unowned weapon');
    await record('native-curse-success'); await shot('curse-success');
  };
  try {
    await page.goto(`${process.env.GAME_URL || 'http://localhost:4173/'}?lang=${lang}`);
    await page.waitForFunction(() => document.querySelector('#boot')?.style.display === 'none');
    await shot('title');
    await page.click('[data-action=seeded]'); await page.fill('#run-seed', 'accord-audit');
    await page.click('[data-action=beginRun]'); await active();
    await page.locator('.act-card-layer.is-active').waitFor({ state: 'detached' });
    await record('entry'); await shot('entry');
    if (process.env.CURSE_ONLY === '1') {
      await page.keyboard.press('KeyV',{delay:60});
      await winCurse();
      fs.writeFileSync(`docs/accord-curse-${lang}.json`,JSON.stringify({owner:'Hublot_Cheung',
        method:'Fresh title entry, native wand and nova combat; read-only observation.',evidence,errors,missing},null,2));
      return;
    }
    await walk(190); await page.keyboard.press('e');
    await page.waitForFunction(() => window.__CINDERWAKE__.state.runState?.scenes['0:main']?.taken.includes('relay:0:main'));
    await record('relay');
    await walk(300);
    await page.keyboard.press('KeyV', { delay: 60 });
    await page.waitForFunction(() => window.__CINDERWAKE__.game.scene.getScene('Game').player.combat.activeSlot === 'secondary');
    const first = (await read()).regions.find(r => r.role === 'combat');
    await walk(first.x * 16 + 30);
    await battle(first.x * 16, (first.x + first.width) * 16);
    await record('first-patrol-cleared'); await shot('patrol');
    await walk((first.x + 25) * 16); await page.keyboard.press('e');
    await page.locator('.screen-fieldOffer.is-active').waitFor();
    await shot('choice');
    if (!full) {
      await page.setViewportSize({width:390,height:844});
      const panel=page.locator('.screen-fieldOffer.is-active');
      for (const id of ['weapon:frostbow','power','sustain']) {
        const choice=panel.locator(`[data-id="${id}"]`);
        await choice.scrollIntoViewIfNeeded();
        const box=await choice.boundingBox();
        assert(box && box.x>=0 && box.x+box.width<=391 && box.height>=44,'Mobile choice is readable and reachable');
      }
      await panel.locator('[data-id="weapon:frostbow"]').scrollIntoViewIfNeeded();
      await shot('mobile-choice');
      await page.setViewportSize({width:1440,height:960});
    }
    await page.click('[data-action=fieldChoice][data-id="weapon:frostbow"]'); await active();
    assert.equal((await read()).build.loadout.secondary, 'frostbow'); await record('frostbow-equipped');
    // Reload through title and Continue, never invoking resume functions directly.
    await page.reload(); await page.waitForFunction(() => document.querySelector('#boot')?.style.display === 'none');
    await page.click('[data-action=resumeRun]'); await active();
    assert((await read()).taken.includes(`accord:patrol:${first.x}`));
    await record('persisted-reward');
    const shop = (await read()).regions.find(r => r.role === 'shop');
    await walk((shop.x + 6) * 16); await page.keyboard.press('e');
    await page.locator('.screen-fieldOffer.is-active').waitFor(); await shot('forge');
    const before = await read();
    await page.click('[data-action=fieldChoice][data-id="forge:power"]'); await active();
    assert.equal((await read()).shards, before.shards - 5); await record('tempered-frostbow');
    // Reopening the service exposes exhausted stock, not a repeat purchase.
    await page.keyboard.press('e'); await page.locator('.screen-fieldOffer.is-active').waitFor();
    assert(await page.locator('[data-id="forge:power"]').isDisabled()); await resume();
    const regions = (await read()).regions;
    for (const room of regions.filter(r => r.role === 'combat' && r.x > first.x)) {
      await walk(room.x * 16 + 25); await battle(room.x * 16, (room.x + room.width) * 16);
      await walk((room.x + 25) * 16); await page.keyboard.press('e');
      await page.locator('.screen-fieldOffer.is-active').waitFor();
      await page.click('[data-action=fieldChoice][data-id=sustain]'); await active();
    }
    // Apply collected scrolls through the actual growth menu before the warden.
    const rest = regions.find(r => r.role === 'rest');
    await walk((rest.x + 20) * 16);
    await page.keyboard.press('b'); await page.locator('.screen-pause.is-active').waitFor();
    while ((await read()).build.unspentScrolls > 0) {
      await page.click('[data-action=combatScroll][data-school=bulwark]');
      await page.locator('.screen-pause.is-active').waitFor();
    }
    await page.click('[data-action=combatMutation][data-id=bark]');
    await page.locator('.screen-pause.is-active').waitFor(); await shot('build');
    await page.click('.btn[data-action=resume].is-primary'); await active();
    const vitals=await page.locator('.hud-vitals').boundingBox();
    assert(vitals && vitals.y>=0,'Opening and scrolling the build panel must keep health on screen');
    const arena = regions.find(r => r.role === 'boss');
    await walk((arena.x + 4) * 16); await record('before-warden');
    await battle(arena.x * 16, (arena.x + arena.width) * 16, true);
    await record('warden-defeated'); await shot('warden');
    await page.waitForFunction(() => window.__CINDERWAKE__.game.scene.getScene('Game').pickups.some(p => p.kind === 'seal'));
    const seal = (await read()).seal;
    assert(seal, 'Warden drops a recoverable seal');
    await walk(seal.x); await page.keyboard.press('e', {delay:60});
    await page.waitForFunction(() => window.__CINDERWAKE__.game.scene.getScene('Game').sealRecovered);
    const exit = regions.find(r => r.role === 'exit');
    await walk((exit.x + 18) * 16);
    await page.locator('.screen-results.is-active').waitFor();
    await record('chapter-complete'); await shot('results');
    await page.click('[data-action=nextLevel]'); await active();
    await page.locator('.act-card-layer.is-active').waitFor({ state: 'detached' });
    await record('chapter-two-carries-build');
    if (full) {
      for (let chapter = 1; chapter < 4; chapter++) {
        await walk(190); await page.keyboard.press('e', {delay:60});
        const rooms = (await read()).regions;
        for (const room of rooms) {
          if (room.role === 'combat') {
            await walk(room.x * 16 + 25); await battle(room.x * 16, (room.x + room.width) * 16);
            await walk((room.x + 25) * 16); await page.keyboard.press('e', {delay:60});
            await page.locator('.screen-fieldOffer.is-active').waitFor();
            await page.click('[data-action=fieldChoice][data-id=power]'); await active();
          } else if (room.role === 'shop') {
            await walk((room.x + 6) * 16); await page.keyboard.press('e', {delay:60});
            await page.locator('.screen-fieldOffer.is-active').waitFor();
            const heal=page.locator('[data-action=fieldChoice][data-id="forge:heal"]');
            await page.click(`[data-action=fieldChoice][data-id="${await heal.isDisabled()?'forge:power':'forge:heal'}"]`); await active();
          }
        }
        await walk((rooms.find(r => r.role === 'rest').x + 20) * 16);
        await page.keyboard.press('b'); await page.locator('.screen-pause.is-active').waitFor();
        while ((await read()).build.unspentScrolls > 0) {
          await page.click('[data-action=combatScroll][data-school=bulwark]');
          await page.locator('.screen-pause.is-active').waitFor();
        }
        await page.click('.btn[data-action=resume].is-primary'); await active();
        const arena = rooms.find(r => r.role === 'boss');
        await walk((arena.x + 4) * 16); await record(`chapter-${chapter+1}-before-warden`);
        await battle(arena.x * 16, (arena.x + arena.width) * 16, true);
        await page.waitForFunction(() => window.__CINDERWAKE__.game.scene.getScene('Game').pickups.some(p => p.kind === 'seal'));
        await walk((await read()).seal.x); await page.keyboard.press('e', {delay:60});
        await page.waitForFunction(() => window.__CINDERWAKE__.game.scene.getScene('Game').sealRecovered);
        await record(`chapter-${chapter+1}-warden-defeated`); await shot(`chapter-${chapter+1}`);
        await walk((rooms.find(r => r.role === 'exit').x + 18) * 16);
        if (chapter < 3) {
          await page.locator('.screen-results.is-active').waitFor();
          await page.click('[data-action=nextLevel]'); await active();
          await page.locator('.act-card-layer.is-active').waitFor({state:'detached'});
        }
      }
      await page.locator('.screen-settlement.is-active').waitFor();
      assert((await read()).settlement.cleared);
      await record('four-chapter-victory'); await shot('victory');
      await page.click('[data-action=furnace]'); await page.locator('.screen-furnace.is-active').waitFor();
      for (const id of ['vine','ram']) {
        await page.click(`[data-action=purchase][data-id=${id}]`);
        await page.locator('.screen-furnace.is-active').waitFor();
      }
      await page.click('.screen-furnace [data-action=seeded]');
      await page.fill('#run-seed','accord-audit'); await page.selectOption('#run-chapter','0');
      await page.click('[data-action=beginRun]'); await active();
      await page.locator('.act-card-layer.is-active').waitFor({state:'detached'});
      await page.keyboard.press('KeyV',{delay:60});
      const rooms = (await read()).regions, reward = rooms.find(r=>r.role==='reward');
      for (const room of rooms.filter(r=>r.role==='combat' && r.x<reward.x)) {
        await walk(room.x*16+25); await battle(room.x*16,(room.x+room.width)*16);
      }
      const vine=(await read()).gates.find(g=>g.kind==='vine');
      await walk((vine.x+1)*16);
      const before=(await read()).build.unspentScrolls;
      await page.keyboard.down('Space');
      await page.waitForFunction(()=>window.__CINDERWAKE__.game.scene.getScene('Game').player.y<122);
      await page.keyboard.down('ArrowRight'); await page.waitForTimeout(500);
      await page.keyboard.up('Space'); await page.keyboard.up('ArrowRight');
      // The landing can carry us above the near scroll; walk back along the ledge.
      await walk((reward.x+10)*16);
      await walk((reward.x+13)*16);
      await record('earned-vine-reaches-scrolls'); await shot('vine');
      assert((await read()).build.unspentScrolls>=before+2);
      await walk((reward.x+16)*16);
      await page.keyboard.down('ArrowRight'); await page.keyboard.press('k',{delay:120});
      await page.waitForFunction(()=>window.__CINDERWAKE__.game.scene.getScene('Game').runeView.gates.some(g=>g.gate.kind==='ram'&&g.broken));
      await page.keyboard.up('ArrowRight');
      await walk((reward.x+21)*16);
      await record('earned-ram-reaches-inner-cache'); await shot('ram');
      assert((await read()).build.unspentScrolls>=before+3);
      assert.deepEqual(errors,[]); assert.deepEqual(missing,[]);
      fs.writeFileSync(`docs/accord-full-${lang}.json`,JSON.stringify({owner:'Hublot_Cheung',
        method:'Four chapters and purchased rune exploration; native inputs only, read-only observation.', evidence,errors,missing},null,2));
      return;
    }
    // Accept the optional lethal challenge, then get hit by its native enemies.
    await walk(152); await page.keyboard.press('e', {delay:60});
    await page.waitForFunction(() => window.__CINDERWAKE__.state.runState?.curse?.phase === 'active');
    await page.keyboard.down('ArrowRight');
    await page.locator('.screen-settlement.is-active').waitFor({timeout:30000});
    await page.keyboard.up('ArrowRight');
    await record('native-curse-death'); await shot('settlement');
    const earned = (await read()).meta.ember;
    assert(earned >= 12);
    await page.click('[data-action=furnace]'); await page.locator('.screen-furnace.is-active').waitFor();
    await page.click('[data-action=purchase][data-id=frostbow]');
    await page.locator('.screen-furnace.is-active').waitFor();
    assert((await read()).meta.unlockPool.includes('frostbow')); await shot('permanent');
    await page.click('.screen-furnace [data-action=seeded]');
    await page.fill('#run-seed','accord-audit'); await page.selectOption('#run-chapter','0');
    await page.click('[data-action=beginRun]'); await active();
    await page.locator('.act-card-layer.is-active').waitFor({ state: 'detached' });
    assert((await read()).inventory.includes('frostbow'));
    assert.equal((await read()).build.scrolls.bulwark, 0);
    await page.keyboard.press('b'); await page.locator('.screen-pause.is-active').waitFor();
    await page.click('[data-action=combatEquip][data-id=frostbow]');
    await page.locator('.screen-pause.is-active').waitFor();
    await page.click('[data-action=combatActive][data-slot=secondary]');
    await page.locator('.screen-pause.is-active').waitFor();
    await page.click('.btn[data-action=resume].is-primary'); await active();
    await record('retry-with-permanent-weapon'); await shot('retry');
    await winCurse();
    assert.deepEqual(errors, []); assert.deepEqual(missing, []);
    fs.writeFileSync(`docs/accord-native-${lang}.json`, JSON.stringify({ owner: 'Hublot_Cheung',
      method: 'Native menu clicks and keys only; read-only evaluation. No fixtures.', evidence, errors, missing }, null, 2));
  } catch (error) {
    await record('failure'); await page.screenshot({ path: '/tmp/cinderwake-accord-failure.png' });
    fs.writeFileSync('/tmp/cinderwake-accord-partial.json', JSON.stringify(evidence, null, 2));
    throw error;
  } finally { await browser.close(); }
})().catch(e => { console.error(e); process.exitCode = 1; });
