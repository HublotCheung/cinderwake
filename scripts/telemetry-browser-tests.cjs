// © 2026 Hublot_Cheung · Non-commercial study and collaborative development only.
const {chromium}=require('playwright-core'),assert=require('node:assert/strict');
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true});
  try{
    const page=await browser.newPage({viewport:{width:1440,height:900}}),errors=[],requests=[];
    page.on('pageerror',e=>errors.push(e.message));page.on('request',r=>requests.push({url:r.url(),method:r.method()}));
    await page.goto(process.env.GAME_URL||'http://localhost:4173/?lang=en');
    await page.waitForFunction(()=>document.querySelector('#boot')?.style.display==='none');
    await page.evaluate(()=>window.__CINDERWAKE__.startLevel(0));
    await page.waitForFunction(()=>window.__CINDERWAKE__.game.scene.getScene('Game').player?.onGround);
    await page.locator('.act-card-layer.is-active').waitFor({state:'detached'});
    await page.evaluate(()=>window.__CINDERWAKE__.game.scene.getScene('Game').die('hp'));
    assert.equal(await page.evaluate(()=>localStorage.getItem('cinderwake.telemetry.v1')),null);
    await page.evaluate(()=>window.__CINDERWAKE__.startLevel(0));
    await page.waitForFunction(()=>window.__CINDERWAKE__.game.scene.getScene('Game').player?.onGround);
    await page.locator('.act-card-layer.is-active').waitFor({state:'detached'});
    await page.locator('#btn-hud-pause').click();
    await page.locator('.btn[data-action="settings"]').click();
    await page.locator('[data-action="toggleTelemetry"]').last().click();
    assert(await page.evaluate(()=>window.__CINDERWAKE__.state.settings.localTelemetry));
    await page.evaluate(()=>{
      const g=window.__CINDERWAKE__.game.scene.getScene('Game');
      g.emitHud();g.elapsed+=21;g.emitHud();g.die('hp');
    });
    const stored=await page.evaluate(()=>JSON.parse(localStorage.getItem('cinderwake.telemetry.v1')));
    assert(stored.some(e=>e.kind==='stall'));assert.equal(stored.filter(e=>e.kind==='death').length,1);
    assert(stored.every(e=>Object.keys(e).sort().join(',')==='build,cell,chapter,chunk,elapsed,kind,x,y'));
    const download=page.waitForEvent('download');await page.locator('[data-action="telemetryExport"]').click();
    assert.equal((await download).suggestedFilename(),'cinderwake-local-telemetry.json');
    await page.reload();await page.waitForFunction(()=>window.__CINDERWAKE__);
    assert(await page.evaluate(()=>window.__CINDERWAKE__.state.settings.localTelemetry));
    await page.locator('.screen-title [data-action="settings"]').click();
    await page.locator('[data-action="telemetryClear"]').click();
    assert.equal(await page.evaluate(()=>localStorage.getItem('cinderwake.telemetry.v1')),null);
    await page.locator('[data-action="toggleTelemetry"]').first().click();
    assert.equal(await page.evaluate(()=>window.__CINDERWAKE__.state.settings.localTelemetry),false);
    const origin=new URL(process.env.GAME_URL||'http://localhost:4173/').origin;
    // Phaser decodes locally fetched PNGs through same-origin blob URLs.
    const outbound=requests.filter(r=>r.method!=='GET' || new URL(r.url).origin!==origin);
    assert.deepEqual(outbound,[],'No off-origin request or telemetry upload');
    assert.deepEqual(errors,[]);
    console.log('PASS default-off actual death, opt-in stall/death/build log, download, reload, erase and zero outbound telemetry');
  }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
