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
    // A tab change removes the old DOM before mounting its replacement.
    // Wait through that gap before testing the new panel's opacity.
    await page.waitForTimeout(300);
    await page.waitForFunction(() => {
      const elements = document.querySelectorAll('.screen.is-active, .hud.is-visible, .boss-bar.is-visible');
      return [...elements].every(el => Number(getComputedStyle(el).opacity) >= 0.99);
    });
    await page.screenshot({ path: `${directory}/${name}.png` });
    console.log(`Captured ${name}`);
  };
  try {
    for (const lang of (process.env.CAPTURE_LANGS || 'en,zh-CN').split(',')) {
      await page.goto(`${target}?lang=${lang}`);
      // Each language documents a fresh profile, independent of staged journal saves.
      await page.evaluate(()=>{localStorage.removeItem('cinderwake.save.v1');localStorage.removeItem('cinderwake.save.v2');});
      await page.reload();
      await page.waitForFunction(() => document.querySelector('#boot')?.style.display === 'none');
      await capture(`title-${lang}`);
      if(process.env.CAPTURE_UI_ONLY==='1'){
        await page.click('[data-action="settings"]');
        await page.locator('.screen-settings.is-active').waitFor();
        await capture(`settings-${lang}`);
        continue;
      }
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
          g.player.invuln = 0; g.shieldTime = 8.6; g.attackAmmo = 1;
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
        g.player.setPosition(285, 176); g.attackAmmo = 1; g.shieldTime = 9.3;
        g.cameras.main.stopFollow().centerOn(300, 135);
        g.emitHud();
      });
      await page.waitForFunction(() => document.querySelector('.power-shield'));
      await page.waitForFunction(() => window.__CINDERWAKE__.game.scene.getScene('Game').shieldRing.visible);
      await page.evaluate(() => window.__CINDERWAKE__.game.scene.getScene('Game').scene.pause());
      await page.waitForFunction(() => window.__CINDERWAKE__.game.scene.getScene('Game').scene.isPaused());
      await capture(`gameplay-${lang}`);
      for(const area of ['depths','upper']) {
        await page.evaluate(area => {
          const g=window.__CINDERWAKE__.game.scene.getScene('Game');
          g.scene.resume();g.scene.restart({levelIndex:0,area});
        },area);
        await page.waitForFunction(area=>{const g=window.__CINDERWAKE__.game.scene.getScene('Game');return g.area===area&&g.player&&g.scene.isActive();},area);
        await page.waitForTimeout(700);
        await page.evaluate(()=>{
          const g=window.__CINDERWAKE__.game.scene.getScene('Game'),e=g.enemies.find(e=>e.kind==='guardian'&&e.phase===1);
          g.player.setPosition(e.sprite.x-60,e.sprite.y);g.player.facing=1;g.player.invuln=0;g.shieldTime=99;g.attackAmmo=1;
          g.cameras.main.stopFollow().centerOn(e.sprite.x,e.sprite.y-70);g.cameras.main.resetFX();g.emitHud();
        });
        await page.waitForTimeout(250);
        await page.evaluate(()=>window.__CINDERWAKE__.game.scene.getScene('Game').scene.pause());
        await capture(`${area}-${lang}`);
      }
      await page.evaluate(() => {
        const api = window.__CINDERWAKE__, g = api.game.scene.getScene('Game');
        const v = g.level.vaults[0];
        g.scene.resume();
        g.player.setPosition(v.x * 16 + 8, (v.y + 1) * 16);
        g.player.invuln = 99; g.vaultProgress.set(v.id, 3);
        g.cameras.main.stopFollow().centerOn((v.x - 1) * 16, v.y * 16 + 30);
        g.cameras.main.resetFX();
        g.collectionFx('relic', v.x * 16 + 8, v.y * 16 + 8);
        g.emitHud();
      });
      await page.waitForFunction(() => window.__CINDERWAKE__.game.scene.getScene('Game').interactionHint.text.length > 0);
      await page.evaluate(() => window.__CINDERWAKE__.game.scene.getScene('Game').scene.pause());
      await page.waitForFunction(() => window.__CINDERWAKE__.game.scene.getScene('Game').scene.isPaused());
      await capture(`collection-${lang}`);
      await page.evaluate(() => {
        const api = window.__CINDERWAKE__, g = api.game.scene.getScene('Game'), level = g.level;
        api.state.unlocked = 4;
        // Staged explored regions demonstrate upper routes and fog together.
        for (let x = 0; x < level.width * 0.62; x += 1) for (let y = 0; y < level.height; y++) {
          const tile = level.tiles[y * level.width + x];
          if ((tile === 1 || tile === 2) && y > 0 && !level.tiles[(y - 1) * level.width + x])
            api.state.exploration.push(`${g.levelIndex}:${g.area}:${Math.floor(x / 8)}:${Math.floor((y - 1) / 4)}`);
        }
        api.state.exploration = [...new Set(api.state.exploration)];
        api.ui.openAtlas();
      });
      await page.locator('.screen-atlas.is-active').waitFor();
      await capture(`atlas-${lang}`);
      await page.click('[data-action="atlasArea"][data-area="upper"]');
      await page.click('[data-action="atlasZoom"][data-zoom="2"]');
      await page.locator('.screen-atlas.is-active svg[data-detail="mechanisms"]').waitFor();
      await capture(`atlas-detail-${lang}`);
      await page.evaluate(() => {
        const api = window.__CINDERWAKE__;
        api.ui.navigateToTitle();
        const j = api.state.journal;
        j.discovered = ['rook', 'crawler', 'drone', 'spitter', 'guardian', 'boss0', 'boss1', 'boss2', 'boss3', 'shard', 'memory', 'heart', 'relic', 'attack', 'invincible'];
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
          api.state.journal.collected.push(...g.level.entities.filter(p => p.type === 'memory').map(p => p.id), `seal:${index}`);
        }, index);
        for(const area of ['upper','depths']){
          await page.evaluate(({index,area})=>window.__CINDERWAKE__.game.scene.getScene('Game').scene.restart({levelIndex:index,area}),{index,area});
          await page.waitForFunction(area=>window.__CINDERWAKE__.game.scene.getScene('Game').area===area,area);
          await page.evaluate(()=>{const api=window.__CINDERWAKE__,g=api.game.scene.getScene('Game');api.state.journal.collected.push(...g.level.entities.filter(e=>e.type==='relic').map(e=>e.id));});
        }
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
      const mobile=await browser.newContext({viewport:{width:844,height:390},isMobile:true,hasTouch:true,deviceScaleFactor:1});
      const phone=await mobile.newPage();
      await phone.goto(`${target}?lang=${lang}`);
      await phone.waitForFunction(()=>document.querySelector('#boot')?.style.display==='none');
      await phone.evaluate(()=>window.__CINDERWAKE__.startLevel(0));
      await phone.waitForFunction(()=>window.__CINDERWAKE__.game.scene.getScene('Game').player?.onGround);
      await phone.locator('.act-card-layer.is-active').waitFor({state:'detached'});
      await phone.evaluate(()=>window.__CINDERWAKE__.game.scene.getScene('Game').scene.pause());
      await phone.screenshot({path:`${directory}/mobile-landscape-${lang}.png`});
      await phone.setViewportSize({width:390,height:844});
      await phone.waitForTimeout(350);
      await phone.screenshot({path:`${directory}/mobile-portrait-${lang}.png`});
      await phone.evaluate(()=>window.__CINDERWAKE__.game.scene.getScene('Game').scene.resume());
      await phone.click('#btn-hud-pause');await phone.click('[data-action="settings"]');
      await phone.locator('.touch-preview').scrollIntoViewIfNeeded();
      await phone.waitForTimeout(350);
      await phone.screenshot({path:`${directory}/touch-layout-${lang}.png`});
      await mobile.close();
    }
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
