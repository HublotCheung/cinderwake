// © 2026 Hublot_Cheung · Non-commercial study and collaborative development only.
// Real rendered views; inventory/positions may be staged for documentation.
const {chromium}=require('playwright-core'),fs=require('node:fs');
const base=process.env.GAME_URL||'http://localhost:4173/',directory='docs/screenshots';
fs.mkdirSync(directory,{recursive:true});
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true});
  try{
    const page=await browser.newPage({viewport:{width:1440,height:1000}});
    page.on('pageerror',e=>{throw e;});
    const capture=async name=>{
      await page.waitForTimeout(350);await page.screenshot({path:`${directory}/${name}.png`});console.log(`Captured ${name}`);
    };
    for(const lang of ['en','zh-CN']){
      await page.goto(`${base}?lang=${lang}`);
      await page.evaluate(()=>{localStorage.clear();});await page.reload();
      await page.waitForFunction(()=>document.querySelector('#boot')?.style.display==='none');
      await capture(`title-${lang}`);
      await page.locator('[data-action="seeded"]').click();
      await page.locator('#run-seed').fill('lantern-v5');
      await capture(`v5-seed-${lang}`);
      await page.locator('[data-action="beginRun"]').click();
      await page.waitForFunction(()=>window.__CINDERWAKE__.game.scene.getScene('Game').player?.onGround);
      await page.locator('.act-card-layer.is-active').waitFor({state:'detached'});
      await page.waitForFunction(()=>!window.__CINDERWAKE__.game.scene.getScene('Game').cameras.main.fadeEffect?.isRunning);
      await capture(`v5-expedition-${lang}`);
      await page.locator('#btn-hud-pause').click();
      // Show the real equipment UI with staged scroll inventory for readability.
      await page.evaluate(()=>{
        const g=window.__CINDERWAKE__.game.scene.getScene('Game');
        g.player.combat.unspentScrolls=3;g.emitHud();
      });
      // Rerender pause with current build.
      await page.locator('.btn[data-action="resume"].is-primary').click();
      await page.locator('#btn-hud-pause').click();
      await page.locator('[data-action="combatScroll"][data-school="ember"]').click();
      await page.locator('[data-action="combatScroll"][data-school="ember"]').click();
      await capture(`v5-equipment-${lang}`);
      await page.locator('[data-action="combatMutation"]').last().scrollIntoViewIfNeeded();
      await capture(`v5-mutations-${lang}`);
      await page.locator('.btn[data-action="settings"]').click();
      await capture(`settings-${lang}`);
      await page.locator('[data-action="telemetryExport"]').scrollIntoViewIfNeeded();
      await capture(`v5-local-data-${lang}`);
    }
    await page.close();
    for(const lang of ['en','zh-CN']){
      const context=await browser.newContext({viewport:{width:844,height:390},isMobile:true,hasTouch:true,deviceScaleFactor:1});
      const phone=await context.newPage();
      await phone.bringToFront();
      await phone.goto(`${base}?lang=${lang}`);
      await phone.waitForFunction(()=>document.querySelector('#boot')?.style.display==='none');
      await phone.evaluate(()=>window.__CINDERWAKE__.startLevel(0));
      await phone.waitForFunction(()=>window.__CINDERWAKE__.game.scene.getScene('Game').player?.onGround);
      await phone.locator('.act-card-layer.is-active').waitFor({state:'detached'});
      await phone.waitForTimeout(350);
      await phone.screenshot({path:`${directory}/mobile-landscape-${lang}.png`});
      await phone.setViewportSize({width:390,height:844});await phone.waitForTimeout(350);
      await phone.screenshot({path:`${directory}/mobile-portrait-${lang}.png`});
      await phone.locator('#btn-hud-pause').click();await phone.locator('.btn[data-action="settings"]').click();
      await phone.locator('.touch-preview').scrollIntoViewIfNeeded();await phone.waitForTimeout(350);
      await phone.screenshot({path:`${directory}/touch-layout-${lang}.png`});
      console.log(`Captured mobile landscape/portrait/layout ${lang}`);
      await context.close();
    }
  }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
