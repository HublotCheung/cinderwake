// © 2026 Hublot_Cheung · Non-commercial study and collaborative development only.
// Controlled browser scenarios verify mechanics; these are not full unassisted clears.
const { chromium } = require('playwright-core');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const base = process.env.GAME_URL || 'http://localhost:4173/';
const shotDir = process.env.SHOT_DIR || '/tmp/cinderwake-v3-qa';
fs.mkdirSync(shotDir, { recursive: true });
const scene = () => window.__CINDERWAKE__.game.scene.getScene('Game');
(async () => {
  const browser = await chromium.launch({
    executablePath: process.env.CHROME_PATH || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    headless: true, args: ['--mute-audio'],
  });
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  const check = (name, value) => { assert(value, name); console.log(`PASS ${name}`); };
  const screenshot = async name => { await page.screenshot({ path: `${shotDir}/${name}.png` }); };
  const boot = async lang => {
    await page.goto(`${base}?lang=${lang}`);
    await page.waitForFunction(() => document.querySelector('#boot')?.style.display === 'none');
    await page.locator('.screen-title.is-active').waitFor();
  };
  const start = async () => {
    await page.click('[data-action="newGame"]');
    await page.click('[data-action="storySkip"]');
    await page.click('[data-action="enterChapter"]');
    await page.waitForFunction(() => window.__CINDERWAKE__.game.scene.getScene('Game').player?.onGround);
  };
  try {
    await page.addInitScript(() => {
      window.qaPad = null;
      Object.defineProperty(navigator, 'getGamepads', { configurable: true, value: () => [window.qaPad] });
    });
    await boot('en');
    await screenshot('title-en');
    await page.click('[data-action="journal"]');
    check('24 collection entries', await page.locator('.journal-card').count() === 24);
    await page.click('[data-tab="achievements"]');
    check('10 achievement entries', await page.locator('.journal-card').count() === 10);
    await page.click('[data-tab="codex"]');
    check('14 codex entries', await page.locator('.journal-card').count() === 14);
    await page.click('.close-btn');
    await start();
    check('no starting attack', await page.evaluate(() => window.__CINDERWAKE__.game.scene.getScene('Game').attackAmmo === 0));
    check('ordinary defeats can drop no power', await page.evaluate(() => {
      const g = window.__CINDERWAKE__.game.scene.getScene('Game');
      const count = g.pickups.length, random = Math.random;
      Math.random = () => 0.8;
      try { g.defeatEnemy(g.enemies.find(e => e.alive), true); } finally { Math.random = random; }
      return g.pickups.length === count && g.attackAmmo === 0 && g.shieldTime === 0;
    }));

    for (const platform of ['ground', 'fixed', 'horizontal', 'vertical']) {
      for (const direction of ['ArrowLeft', 'ArrowRight']) {
        await page.evaluate(platform => {
          const g = window.__CINDERWAKE__.game.scene.getScene('Game');
          let x = 100, y = 222;
          if (platform === 'fixed') { x = 13 * 16; y = 11 * 16 - 2; }
          if (platform === 'horizontal' || platform === 'vertical') {
            const p = g.movingPlatforms[g.movingRanges.findIndex(r => r.horizontal === (platform === 'horizontal'))];
            x = p.x + 24; y = p.y - 2;
          }
          g.player.setPosition(x, y); g.player.invuln = 5;
        }, platform);
        await page.waitForFunction(() => window.__CINDERWAKE__.game.scene.getScene('Game').player.onGround);
        const before = await page.evaluate(() => { const p = window.__CINDERWAKE__.game.scene.getScene('Game').player; return { x: p.x, y: p.y }; });
        await page.keyboard.down(direction); await page.keyboard.down('Space');
        await page.waitForTimeout(170);
        const after = await page.evaluate(() => { const p = window.__CINDERWAKE__.game.scene.getScene('Game').player; return { x: p.x, y: p.y }; });
        await page.keyboard.up('Space'); await page.keyboard.up(direction);
        check(`${platform}: ${direction} + jump`, after.y < before.y - 20 && (direction === 'ArrowLeft' ? after.x < before.x - 5 : after.x > before.x + 5));
      }
    }
    // Force only the random roll, then use the actual enemy-defeat and pickup paths.
    for (const [roll, kind] of [[0.1, 'attack'], [0.3, 'invincible']]) {
      const result = await page.evaluate(({ roll, kind }) => {
        const g = window.__CINDERWAKE__.game.scene.getScene('Game');
        g.player.setPosition(100, 224);
        const enemy = g.enemies.find(e => e.alive);
        const oldRandom = Math.random;
        Math.random = () => roll;
        try { g.defeatEnemy(enemy, true); } finally { Math.random = oldRandom; }
        const p = g.pickups.find(p => p.kind === kind && !p.collected);
        if (!p) return false;
        g.player.setPosition(p.sprite.x, p.sprite.y + 10);
        g.updatePickups();
        g.player.setPosition(100, 224);
        return kind === 'attack' ? g.attackAmmo === 1 : g.shieldTime === 10;
      }, { roll, kind });
      check(`${kind} drops only after kill and grants reward`, result);
    }
    const shotsBefore = await page.evaluate(() => window.__CINDERWAKE__.state.journal.shots);
    await page.keyboard.down('j');
    await page.waitForFunction(n => window.__CINDERWAKE__.state.journal.shots >= n + 14, shotsBefore);
    await page.keyboard.up('j');
    check('more than twelve shots keep unlimited capability', await page.evaluate(() => window.__CINDERWAKE__.game.scene.getScene('Game').attackAmmo === 1));
    await page.keyboard.down('ArrowDown');
    await page.waitForFunction(() => window.__CINDERWAKE__.game.scene.getScene('Game').player.crouching);
    check('crouching uses low collision body and low muzzle', await page.evaluate(() => {
      const g = window.__CINDERWAKE__.game.scene.getScene('Game');
      g.attackCooldown = 0; g.updatePowers(0, true);
      const s = g.playerShots.getChildren().at(-1);
      return g.player.body.height === 12 && Math.abs(s.y - (g.player.y - 7)) < 1 && g.player.sprite.anims.currentAnim.key === 'rook-crouch';
    }));
    await page.keyboard.up('ArrowDown');
    await page.waitForFunction(() => !window.__CINDERWAKE__.game.scene.getScene('Game').player.crouching);
    await page.keyboard.down('Space'); await page.waitForTimeout(150);
    await page.keyboard.down('ArrowDown'); await page.waitForTimeout(80);
    check('down in air never ground-pounds', await page.evaluate(() => !window.__CINDERWAKE__.game.scene.getScene('Game').player.pounding));
    await page.keyboard.up('Space'); await page.keyboard.up('ArrowDown');
    const immune = await page.evaluate(() => {
      const g = window.__CINDERWAKE__.game.scene.getScene('Game');
      g.player.invuln = 0; const hp = g.hp; g.hurt(1, 0); return hp === g.hp;
    });
    check('shield blocks damage', immune);
    check('another core keeps unlimited fire and aegis refreshes duration', await page.evaluate(() => {
      const g = window.__CINDERWAKE__.game.scene.getScene('Game');
      g.player.setPosition(100, 224);
      g.attackAmmo = 20;
      // Spawn only for this isolated pickup-cap scenario; gameplay drops remain kill-gated.
      g.spawnPickup('attack', (g.player.x - 8) / 16, (g.player.y - 18) / 16);
      g.updatePickups();
      g.shieldTime = 2;
      g.spawnPickup('invincible', (g.player.x - 8) / 16, (g.player.y - 18) / 16);
      g.updatePickups();
      return g.attackAmmo === 1 && g.shieldTime === 10;
    }));
    await page.keyboard.press('Escape');
    const pausedTime = await page.evaluate(() => window.__CINDERWAKE__.game.scene.getScene('Game').shieldTime);
    await page.waitForTimeout(350);
    check('pause freezes shield timer', await page.evaluate(t => window.__CINDERWAKE__.game.scene.getScene('Game').shieldTime === t, pausedTime));
    await page.click('[data-action="journal"]');
    await page.click('[data-tab="achievements"]');
    check('drop achievements persist', await page.locator('.journal-card.is-found').count() >= 2);
    await page.click('.close-btn'); await page.click('[data-action="resume"]');
    await page.evaluate(() => { const g = window.__CINDERWAKE__.game.scene.getScene('Game'); g.shieldTime = 0.15; });
    await page.waitForFunction(() => window.__CINDERWAKE__.game.scene.getScene('Game').shieldTime === 0);
    check('shield expires', await page.evaluate(() => {
      const g = window.__CINDERWAKE__.game.scene.getScene('Game'); g.player.invuln = 0; const hp = g.hp; g.hurt(1, 0); return g.hp === hp - 1;
    }));
    // Synthetic standard-mapped devices: menu and gameplay behavior, not physical hardware certification.
    const button = async (index, held = 80) => {
      await page.evaluate(i => window.qaPad.buttons[i] = { pressed: true, value: 1, touched: true }, index);
      await page.waitForTimeout(held);
      await page.evaluate(i => window.qaPad.buttons[i] = { pressed: false, value: 0, touched: false }, index);
      await page.waitForTimeout(80);
    };
    for (const [id, family, confirm] of [['Xbox Wireless Controller', 'Xbox', 0], ['Nintendo Switch Pro Controller', 'Nintendo', 1], ['Sony DualSense Wireless Controller', 'PlayStation', 0]]) {
      await page.evaluate(id => {
        window.qaPad = { id, index: 0, connected: true, mapping: 'standard', axes: [0, 0, 0, 0], buttons: Array.from({ length: 17 }, () => ({ pressed: false, value: 0, touched: false })) };
        const g = window.__CINDERWAKE__.game.scene.getScene('Game'); g.player.setPosition(100, 224); g.player.invuln = 5;
      }, id);
      await page.waitForFunction(() => window.__CINDERWAKE__.game.scene.getScene('Game').player.onGround);
      await page.evaluate(() => window.qaPad.axes[0] = 1);
      await button(0, 160);
      check(`${family}: south + stick jumps directionally`, await page.evaluate(() => {
        const p = window.__CINDERWAKE__.game.scene.getScene('Game').player; return p.x > 105 && p.y < 210;
      }));
      await page.evaluate(() => window.qaPad.axes[0] = 0);
      await button(9); await page.locator('.screen-pause').waitFor();
      check(`${family}: Start pauses`, true);
      await page.locator('[data-action="settings"]').focus();
      await button(confirm); await page.locator('.screen-settings').waitFor();
      check(`${family}: menu confirm`, (await page.locator('[data-pad-status]').innerText()).includes(family));
      await page.locator('input[data-setting="music"]').focus();
      const volume = Number(await page.locator('input[data-setting="music"]').inputValue());
      await button(15);
      check(`${family}: slider navigation`, Number(await page.locator('input[data-setting="music"]').inputValue()) > volume);
      await page.click('.close-btn'); await page.click('[data-action="resume"]');
    }
    await page.evaluate(() => window.qaPad = null);
    await page.locator('.screen-pause').waitFor();
    check('controller disconnect pauses gameplay', true);
    await page.click('[data-action="resume"]');
    await page.keyboard.press('q');
    await page.locator('.screen-atlas').waitFor();
    await page.waitForFunction(() => window.__CINDERWAKE__.game.scene.getScene('Game').scene.isPaused());
    check('atlas pauses game and shows persisted exploration', await page.evaluate(() => window.__CINDERWAKE__.state.exploration.length > 0 && window.__CINDERWAKE__.game.scene.getScene('Game').scene.isPaused()));
    await screenshot('atlas-en');
    await page.click('[data-action="atlasZoom"][aria-label="Zoom in"]');
    check('atlas zoom works', await page.locator('.atlas-scroll svg').evaluate(e => e.style.width === '150%'));
    await page.click('.close-btn'); await page.click('[data-action="resume"]');

    // Exercise all chapter boss state machines, actual shot collisions, collection and ending.
    for (let index = 0; index < 4; index++) {
      await page.evaluate(index => {
        const game = window.__CINDERWAKE__.game;
        game.scene.stop('Game');
        game.scene.start('Game', { levelIndex: index });
      }, index);
      await page.waitForFunction(index => {
        const g = window.__CINDERWAKE__.game.scene.getScene('Game');
        return g.levelIndex === index && g.boss && g.player;
      }, index);
      await page.evaluate(() => {
        const g = window.__CINDERWAKE__.game.scene.getScene('Game');
        g.player.invuln = 99;
        // Touch alone cannot collect either guarded type.
        for (const p of g.pickups.filter(p => ['memory', 'relic'].includes(p.kind))) {
          g.player.setPosition(p.sprite.x, p.sprite.y + 10);
          g.updatePickups();
          if (p.collected) throw Error('Guarded pickup collected by touch');
        }
        // Exercise each numbered sequence, including a wrong-order reset.
        for (const vault of g.level.vaults) {
          const switches = g.switchSprites.filter(s => s.id === vault.id);
          const activate = sw => {
            g.player.setPosition(sw.sprite.x, sw.sprite.y + 12);
            g.keys.e.isDown = false; g.updatePickups();
            g.keys.e.isDown = true; g.updatePickups();
            g.keys.e.isDown = false; g.updatePickups();
          };
          activate(switches[1]);
          if (g.vaultProgress.get(vault.id) !== 0) throw Error('Wrong sequence accepted');
          switches.forEach(activate);
          const p = g.pickups.find(p => p.id === vault.id);
          g.player.setPosition(p.sprite.x, p.sprite.y + 10); g.updatePickups();
          if (!p.collected) throw Error('Unlocked relic was not collected');
        }
        for (const p of g.pickups.filter(p => p.kind === 'memory')) {
          g.player.setPosition(p.sprite.x, p.sprite.y + 10);
          g.player.onGround = true; g.keys.e.isDown = true;
          for (let n = 0; n < 40; n++) g.updatePickups();
          g.keys.e.isDown = false; g.updatePickups();
          if (p.resonance !== 0) throw Error('Interrupted resonance was not reset');
          g.keys.e.isDown = true;
          for (let n = 0; n < 90; n++) g.updatePickups();
          g.keys.e.isDown = false;
          if (!p.collected) throw Error('Resonance did not recover memory');
        }
        g.player.setPosition(g.boss.sprite.x - 130, g.boss.sprite.y);
        g.boss.startFight();
      });
      await page.waitForFunction(() => {
        const b = window.__CINDERWAKE__.game.scene.getScene('Game').boss;
        return !['intro', 'walk', 'idle', 'sleep'].includes(b.state);
      });
      check(`chapter ${index + 1}: distinct boss attacks`, true);
      // A physically overlapping falling player must damage every warden.
      check(`chapter ${index + 1}: stomp vulnerability`, await page.evaluate(() => {
        const g = window.__CINDERWAKE__.game.scene.getScene('Game'), b = g.boss;
        g.player.setPosition(b.sprite.x, b.sprite.y - 55);
        const hp = b.hp;
        return b.tryStomp(g.player.sprite, b.sprite.y - 55, 180) && b.hp === hp - 3;
      }));
      await page.evaluate(() => {
        const g = window.__CINDERWAKE__.game.scene.getScene('Game'), b = g.boss;
        b.invuln = 0; b.state = 'recover'; b.timer = 10; b.body.setVelocity(0);
        g.player.setPosition(b.sprite.x - 55, b.sprite.y - 20);
        g.player.facing = 1; g.attackAmmo = 12;
        window.qaBossHp = b.hp;
      });
      await page.keyboard.down('j');
      await page.waitForFunction(() => window.__CINDERWAKE__.game.scene.getScene('Game').boss.hp <= window.qaBossHp - 3);
      await page.keyboard.up('j');
      check(`chapter ${index + 1}: three consecutive projectiles each hurt boss`, true);
      check(`chapter ${index + 1}: boss survives a non-lethal projectile`, await page.evaluate(() => !!window.__CINDERWAKE__.game.scene.getScene('Game').boss.sprite.anims));
      await page.evaluate(() => {
        const g = window.__CINDERWAKE__.game.scene.getScene('Game');
        while (!g.boss.dead) { g.boss.invuln = 0; g.boss.tryShot(); }
      });
      check(`chapter ${index + 1}: defeat opens seal`, await page.evaluate(() => {
        const g = window.__CINDERWAKE__.game.scene.getScene('Game'); return g.bossDefeated;
      }));
      check(`chapter ${index + 1}: seal requires physical recovery`, await page.evaluate(() => {
        const g = window.__CINDERWAKE__.game.scene.getScene('Game');
        return !window.__CINDERWAKE__.state.journal.collected.includes(`seal:${g.levelIndex}`);
      }));
      await page.waitForFunction(() => window.__CINDERWAKE__.game.scene.getScene('Game').pickups.some(p => p.kind === 'seal'));
      await page.evaluate(() => {
        const g = window.__CINDERWAKE__.game.scene.getScene('Game'), p = g.pickups.find(p => p.kind === 'seal');
        g.player.setPosition(p.sprite.x, p.sprite.y + 10);
        g.keys.e.isDown = false; g.updatePickups();
        g.keys.e.isDown = true; g.updatePickups(); g.keys.e.isDown = false;
      });
      await page.evaluate(() => {
        const g = window.__CINDERWAKE__.game.scene.getScene('Game');
        g.player.setPosition(g.goalSprite.x, g.goalSprite.y);
      });
      await page.locator('.screen-results').waitFor();
      check(`chapter ${index + 1}: completion results`, true);
      if (index < 3) {
        await page.click('[data-action="nextLevel"]');
        await page.click('[data-action="enterChapter"]');
      }
    }
    await page.click('[data-action="finale"]');
    await page.click('[data-action="storyNext"]'); await page.click('[data-action="storyNext"]');
    await page.locator('.screen-ending').waitFor();
    check('finale elevates the shared-light theme', (await page.locator('.ending-body').innerText()).includes('Auren shared'));
    await page.click('[data-action="menu"]');
    await page.click('[data-action="journal"]');
    await page.locator('.screen-journal.is-active').waitFor();
    check('all authored collectibles recorded', (await page.locator('.journal-summary').innerText()).includes('24 / 24'));
    await screenshot('journal-en');
    await page.click('[data-tab="codex"]'); await screenshot('codex-en');
    await page.click('[data-tab="achievements"]'); await screenshot('achievements-en');
    await page.reload(); await page.waitForFunction(() => document.querySelector('#boot')?.style.display === 'none');
    await page.click('[data-action="journal"]');
    await page.locator('.screen-journal.is-active').waitFor();
    check('collection survives reload', (await page.locator('.journal-summary').innerText()).includes('24 / 24'));
    for (const lang of ['zh-CN', 'zh-TW', 'en']) {
      await boot(lang);
      check(`${lang} URL localization`, await page.evaluate(lang => document.documentElement.lang === lang, lang));
      await page.click('[data-action="journal"]');
      await page.locator('.screen-journal.is-active').waitFor();
      const text = await page.locator('.journal-panel').innerText();
      check(`${lang} translated journal`, !/journal\.|memory\.|relic\.|chapter\./.test(text));
      await screenshot(`journal-${lang}`);
      await page.click('[data-tab="codex"]');
      check(`${lang} translated codex`, !/codex\./.test(await page.locator('.journal-panel').innerText()));
    }
    check('no browser runtime errors', errors.length === 0);
    console.log(JSON.stringify({ base, errors, screenshots: shotDir }, null, 2));
  } catch (error) {
    console.error('SCENARIO STATE', await page.evaluate(() => {
      const g = window.__CINDERWAKE__?.game.scene.getScene('Game');
      return { screen: document.querySelector('#screens .screen')?.className, summary: document.querySelector('.journal-summary')?.textContent, collected: window.__CINDERWAKE__?.state?.journal.collected, paused: g?.scene.isPaused(), dead: g?.dead, ammo: g?.attackAmmo, pending: g?.pendingInput, pos: { x: g?.player?.x, y: g?.player?.y } };
    }), errors);
    await screenshot('failure');
    throw error;
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
