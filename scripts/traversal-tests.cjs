// © 2026 Hublot_Cheung · Controlled initial placement, then real keyboard climbs.
const { chromium } = require('playwright-core');
const assert = require('node:assert/strict');
(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: true, args: ['--mute-audio'] });
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  const move = async x => {
    const from = await page.evaluate(() => window.__CINDERWAKE__.game.scene.getScene('Game').player.x);
    if (Math.abs(from - x) < 4) return;
    const right = x > from, key = right ? 'ArrowRight' : 'ArrowLeft';
    await page.keyboard.down(key);
    await page.waitForFunction(({x,right}) => {
      const p = window.__CINDERWAKE__.game.scene.getScene('Game').player;
      return right ? p.x >= x - 3 : p.x <= x + 3;
    }, {x,right}, {timeout:5000});
    await page.keyboard.up(key);
    await page.waitForFunction(() => Math.abs(window.__CINDERWAKE__.game.scene.getScene('Game').player.body.velocity.x) < 2);
  };
  const jump = async y => {
    const before = await page.evaluate(() => window.__CINDERWAKE__.game.scene.getScene('Game').player.y);
    if (before <= y + 3) return; // A previous native jump may land one tier higher.
    await page.keyboard.down('Space');
    await page.waitForFunction(y => window.__CINDERWAKE__.game.scene.getScene('Game').player.y < y - 4, y);
    await page.keyboard.up('Space');
    await page.waitForFunction(y => {
      const p = window.__CINDERWAKE__.game.scene.getScene('Game').player;
      return p.onGround && Math.abs(p.body.velocity.y)<2 && p.y<=y+3;
    },y,{timeout:3000});
    const landed = await page.evaluate(() => window.__CINDERWAKE__.game.scene.getScene('Game').player.y);
    if(landed < y-3) console.log(`Native jump reached a higher landing: requested ${y}, landed ${landed}`);
  };
  try {
    await page.goto(`${process.env.GAME_URL || 'http://localhost:4173/'}?lang=en`);
    await page.waitForFunction(() => document.querySelector('#boot')?.style.display === 'none');
    await page.evaluate(() => window.__CINDERWAKE__.startLevel(0));
    await page.waitForFunction(() => window.__CINDERWAKE__.game.scene.getScene('Game').player?.onGround);
    for (const area of ['upper','depths']) {
      await page.evaluate(area => window.__CINDERWAKE__.game.scene.getScene('Game').scene.restart({levelIndex:0,area}),area);
      await page.waitForFunction(area => {const g=window.__CINDERWAKE__.game.scene.getScene('Game');return g.area===area&&g.player?.onGround;},area);
      const mx = x => area==='depths' ? 1088-x : x;
      await page.evaluate(() => {const g=window.__CINDERWAKE__.game.scene.getScene('Game');g.player.invuln=999;});
      await move(mx(18*16));await jump(55*16);
      for(let tier=1;tier<15;tier++){
        const last=[15,24,33,42,33,24][(tier-1)%6], next=[15,24,33,42,33,24][tier%6];
        await move(mx((Math.max(last,next)+3)*16));await jump((55-tier*3)*16);
        if(tier===8){await move(mx(14*16+8));await page.keyboard.press('e');}
        if(tier===12){await move(mx(52*16+8));await page.keyboard.press('e');}
      }
      await move(mx(22*16+8));await page.keyboard.press('e');
      await page.waitForTimeout(100);
      assert.equal(await page.evaluate(()=>{const g=window.__CINDERWAKE__.game.scene.getScene('Game');return g.vaultProgress.get(g.level.vaults[0].id);}),3);
      await move(mx(21*16));await jump(12*16);
      await move(mx(16*16+8));await page.keyboard.down('e');
      await page.waitForFunction(()=>window.__CINDERWAKE__.game.scene.getScene('Game').pickups.find(p=>p.kind==='relic').collected);
      await page.keyboard.up('e');
      console.log(`PASS ${area}: native traversal of 15 switchback tiers, three lantern detours and held relic restoration`);
    }
    await page.evaluate(()=>window.__CINDERWAKE__.game.scene.getScene('Game').scene.restart({levelIndex:0,area:'upper'}));
    await page.waitForFunction(()=>{const g=window.__CINDERWAKE__.game.scene.getScene('Game');return g.area==='upper'&&g.player?.onGround;});
    await page.evaluate(()=>{
      const g=window.__CINDERWAKE__.game.scene.getScene('Game'), e=g.enemies.find(e=>e.kind==='guardian');
      g.player.setPosition(e.sprite.x-70,e.sprite.y);g.player.facing=1;g.player.invuln=999;g.attackAmmo=1;
      window.qaElite=e;
    });
    await page.keyboard.down('j');
    await page.waitForFunction(()=>!window.qaElite.alive,null,{timeout:7000});
    await page.keyboard.up('j');
    assert(await page.evaluate(()=>{const g=window.__CINDERWAKE__.game.scene.getScene('Game');return g.pickups.some(p=>p.id===window.qaElite.echo);}));
    console.log('PASS real fired projectiles defeat three-health guardian and spawn its unique echo');
  } catch(error) {
    console.error(await page.evaluate(()=>{const g=window.__CINDERWAKE__.game.scene.getScene('Game');return {area:g.area,x:g.player.x,y:g.player.y,ground:g.player.onGround,vaults:[...g.vaultProgress]};}));
    await page.screenshot({path:'/tmp/cinderwake-v4-traversal-failure.png'});throw error;
  } finally {await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
