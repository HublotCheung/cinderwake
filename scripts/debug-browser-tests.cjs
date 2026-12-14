// © 2026 Hublot_Cheung · Non-commercial study and collaborative development only.
const {chromium}=require('playwright-core'),assert=require('node:assert/strict');
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true});
  try{
    const page=await browser.newPage({viewport:{width:1440,height:900}}),errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    await page.goto(process.env.DEV_URL||'http://localhost:5173/?lang=en&debug=1');
    await page.waitForFunction(()=>document.querySelector('#boot')?.style.display==='none');
    await page.locator('#cinderwake-dev-panel').waitFor();
    await page.locator('[data-debug="seed"]').fill('debug-regression-v5');
    await page.locator('[data-debug="cell"]').fill('4');
    await page.locator('[data-debug="start"]').click();
    await page.waitForFunction(()=>window.__CINDERWAKE__.state.runState?.difficultyCell===4);
    await page.waitForFunction(()=>window.__CINDERWAKE__.game.scene.getScene('Game').player?.onGround);
    await page.locator('.act-card-layer.is-active').waitFor({state:'detached'});
    await page.locator('[data-debug="god"]').check();
    const god=await page.evaluate(()=>{
      const g=window.__CINDERWAKE__.game.scene.getScene('Game'),hp=g.hp;
      g.player.invuln=0;g.hurt(99,g.player.x+20);g.die('fall');
      return {hp,after:g.hp,dead:g.dead};
    });
    assert.equal(god.hp,god.after);assert.equal(god.dead,false);
    const before=await page.evaluate(()=>window.__CINDERWAKE__.game.scene.getScene('Game').player.combat.unspentScrolls);
    await page.locator('[data-debug="scroll"]').click();
    assert.equal(await page.evaluate(()=>window.__CINDERWAKE__.game.scene.getScene('Game').player.combat.unspentScrolls),before+1);
    await page.locator('[data-debug="preview"]').click();
    await page.waitForFunction(()=>document.querySelector('#cinderwake-dev-panel output').textContent.length>10);
    assert(await page.evaluate(()=>document.querySelector('#cinderwake-dev-panel canvas').getContext('2d').getImageData(0,0,236,100).data.some((v,i)=>i%4===0&&v===249)));
    await page.locator('[data-debug="god"]').uncheck();
    await page.evaluate(()=>{const g=window.__CINDERWAKE__.game.scene.getScene('Game');g.player.invuln=0;g.hurt(1,g.player.x+20);});
    assert(await page.evaluate(()=>window.__CINDERWAKE__.game.scene.getScene('Game').hp<window.__CINDERWAKE__.game.scene.getScene('Game').maxHp));
    await page.goto('http://localhost:4173/?lang=en&debug=1');
    await page.waitForFunction(()=>document.querySelector('#boot')?.style.display==='none');
    assert.equal(await page.locator('#cinderwake-dev-panel').count(),0);
    assert.deepEqual(errors,[]);
    console.log('PASS development-only URL panel, real god/scroll commands, seeded cell-4 start, layout preview and production absence');
  }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
