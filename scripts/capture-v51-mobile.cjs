// © 2026 Hublot_Cheung · Browser touch emulation, not physical phone certification.
const {chromium}=require('playwright-core');
const assert=require('node:assert/strict');
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true,args:['--mute-audio']});
  try{
    for(const lang of ['en','zh-CN']){
      const page=await browser.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true});
      const errors=[];page.on('pageerror',e=>errors.push(e.message));
      await page.goto(`${process.env.GAME_URL||'http://localhost:4173/'}?lang=${lang}`);
      await page.waitForFunction(()=>document.querySelector('#boot')?.style.display==='none');
      await page.click('[data-action=seeded]');await page.fill('#run-seed','GDD-visible-loop');
      await page.click('[data-action=beginRun]');
      await page.locator('.act-card-layer.is-active').waitFor({state:'detached'});
      await page.waitForFunction(()=>window.__CINDERWAKE__.game.scene.getScene('Game').player?.onGround);
      for(const action of ['build','heal']){
        const box=await page.locator(`.hud-powers [data-action=${action}]`).boundingBox();
        assert(box&&box.height>=44,`${action}: touch target must be 44px`);
      }
      await page.waitForTimeout(450);
      await page.screenshot({path:`docs/screenshots/v51-mobile-${lang}.png`});
      await page.locator('.touch-layout-trigger').tap();
      await page.locator('#touch-edit-bar:not([hidden])').waitFor();
      await page.waitForTimeout(450);
      await page.screenshot({path:`docs/screenshots/v51-touch-edit-${lang}.png`});
      await page.locator('[data-touch-edit-done]').tap();
      await page.waitForFunction(()=>!window.__CINDERWAKE__.game.scene.getScene('Game').scene.isPaused());
      await page.click('.hud-powers [data-action=build]');
      await page.locator('.screen-pause.is-active').waitFor();await page.waitForTimeout(450);
      await page.screenshot({path:`docs/screenshots/v51-mobile-build-${lang}.png`});
      assert.deepEqual(errors,[]);await page.close();
      console.log(`PASS ${lang}: 390×844 touch emulation, 44px build/flask controls, native HUD build click, no runtime errors`);
    }
  }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
