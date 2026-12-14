// © 2026 Hublot_Cheung · Non-commercial study and collaborative development only.
const {chromium}=require('playwright-core'),assert=require('node:assert/strict');
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true,args:['--mute-audio']});
  try{
    const page=await browser.newPage({viewport:{width:844,height:390},hasTouch:true,isMobile:true}),errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    await page.addInitScript(()=>{
      if(!localStorage.getItem('cinderwake.save.v2'))
        localStorage.setItem('cinderwake.save.v1',JSON.stringify({settings:{touchMode:'on'}}));
    });
    const boot=()=>page.waitForFunction(()=>document.querySelector('#boot')?.style.display==='none');
    await page.goto(process.env.GAME_URL||'http://localhost:4173/?lang=en');await boot();
    const fixture=async()=>{
      await page.evaluate(()=>window.__CINDERWAKE__.startLevel(0));
      await page.waitForFunction(()=>window.__CINDERWAKE__.game.scene.getScene('Game').player?.onGround);
      await page.locator('.act-card-layer.is-active').waitFor({state:'detached'});
      await page.evaluate(()=>{
        const g=window.__CINDERWAKE__.game.scene.getScene('Game'),p=g.player;
        p.setPosition(160,224);p.facing=1;p.invuln=99;
        const e=g.enemies.find(e=>e.kind==='crawler');
        e.hp=10;e.body.reset(130,224);e.body.setVelocity(0,0);
        e.update=()=>{e.body.setVelocity(0,0);return {fire:false};};
        window.targetEnemy=e;
      });
    };
    const client=await page.context().newCDPSession(page);
    const swing=async()=>{
      const stick=await page.locator('[data-control=stick]').boundingBox();
      const attack=await page.locator('[data-control=attack]').boundingBox();
      await client.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[
        {x:stick.x+stick.width/2,y:stick.y+stick.height/2,id:1},
        {x:attack.x+attack.width/2,y:attack.y+attack.height/2,id:2}]});
      await page.waitForFunction(()=>window.__CINDERWAKE__.game.scene.getScene('Game').player.combat.attack.fsm.state!=='idle');
      await client.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
      await page.waitForFunction(()=>window.__CINDERWAKE__.game.scene.getScene('Game').player.combat.attack.fsm.state==='idle');
    };
    await fixture();await swing();
    assert.equal(await page.evaluate(()=>window.targetEnemy.hp),10,'off preserves manual facing');
    await page.locator('#btn-hud-pause').click();
    await page.locator('.btn[data-action=settings]').click();
    await page.locator('[data-action=toggleAutoHit]').filter({hasText:'On'}).click();
    assert(await page.evaluate(()=>JSON.parse(localStorage.getItem('cinderwake.save.v2')).settings.autoHit));
    await page.reload();await boot();
    assert(await page.evaluate(()=>window.__CINDERWAKE__.state.settings.autoHit));
    await fixture();await swing();
    assert.equal(await page.evaluate(()=>window.targetEnemy.hp),9,'on turns toward target behind player');
    assert.equal(await page.evaluate(()=>window.__CINDERWAKE__.game.scene.getScene('Game').player.facing),-1);
    assert.deepEqual(errors,[]);
    console.log('PASS 844×390 simultaneous joystick/attack: off/on targeting difference and real settings reload');
  }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
