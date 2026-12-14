// © 2026 Hublot_Cheung · Non-commercial study and collaborative development only.
const {chromium}=require('playwright-core'),assert=require('node:assert/strict');
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true,args:['--mute-audio']});
  try{
    const page=await browser.newPage({viewport:{width:844,height:390},isMobile:true,hasTouch:true}),errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    await page.goto(process.env.GAME_URL||'http://localhost:4173/?lang=en');
    const boot=()=>page.waitForFunction(()=>document.querySelector('#boot')?.style.display==='none');
    await boot();
    await page.evaluate(()=>window.__CINDERWAKE__.startLevel(0));
    await page.waitForFunction(()=>window.__CINDERWAKE__.game.scene.getScene('Game').player?.onGround);
    await page.locator('.act-card-layer.is-active').waitFor({state:'detached'});
    await page.evaluate(()=>{const g=window.__CINDERWAKE__.game.scene.getScene('Game');g.player.invuln=999;});
    const check=async()=>{
      await page.locator('[data-control=stick]').waitFor({state:'visible'});
      const rects=await page.locator('#touch-controls button').evaluateAll(buttons=>buttons.map(b=>{
        const r=b.getBoundingClientRect();return {id:b.dataset.control||'more',x:r.x,y:r.y,w:r.width,h:r.height};
      }));
      for(let i=0;i<rects.length;i++){
        const p=rects[i];assert(p.w>=44&&p.h>=44,JSON.stringify(p));
        assert(p.x>=0&&p.y>=0&&p.x+p.w<=page.viewportSize().width+1&&p.y+p.h<=page.viewportSize().height+1,JSON.stringify(p));
        for(let j=0;j<i;j++){const q=rects[j];assert(p.x+p.w+7.9<=q.x||q.x+q.w+7.9<=p.x||p.y+p.h+7.9<=q.y||q.y+q.h+7.9<=p.y,`${p.id} overlaps ${q.id}`);}
      }
    };
    for(const viewport of [{width:844,height:390},{width:390,height:844},{width:768,height:1024},{width:667,height:375}]) {
      await page.setViewportSize(viewport);
      await page.waitForFunction(({width,height})=>innerWidth===width&&innerHeight===height,viewport);
      await page.waitForFunction(({width,height})=>document.querySelector('#touch-controls')?.dataset.viewport===`${width}x${height}`,viewport);
      await check();
      if(viewport.height>viewport.width) {
        assert.equal(await page.locator('[data-control=skill1]').count(),0);
        await page.locator('[data-touch-more]').tap();await check();
        await page.evaluate(()=>window.__CINDERWAKE__.game.scene.getScene('Game').player.combat.attack.reset());
        await page.locator('[data-control=skill1]').tap();
        await page.waitForFunction(()=>{const p=window.__CINDERWAKE__.game.scene.getScene('Game').player;return p.combat.attack.remaining('flare',p.now)>0;});
        await page.locator('[data-touch-more]').tap();
      }
      await page.screenshot({path:`/tmp/cinderwake-touch-${viewport.width}.png`});
    }
    await page.setViewportSize({width:844,height:390});
    await page.waitForFunction(()=>innerWidth===844&&innerHeight===390);
    await page.waitForFunction(()=>document.querySelector('#touch-controls')?.dataset.viewport==='844x390');
    await page.locator('.touch-layout-trigger').tap();
    await page.waitForFunction(()=>window.__CINDERWAKE__.game.scene.getScene('Game').scene.isPaused());
    await page.locator('#touch-edit-bar:not([hidden])').waitFor();
    const beforeDrag=await page.evaluate(()=>({...window.__CINDERWAKE__.state.settings.touchLayout.stick}));
    const stickBox=await page.locator('[data-control=stick]').boundingBox();
    await page.mouse.move(stickBox.x+stickBox.width/2,stickBox.y+stickBox.height/2);
    await page.mouse.down();
    await page.mouse.move(stickBox.x+stickBox.width/2+72,stickBox.y+stickBox.height/2-36,{steps:8});
    await page.mouse.up();
    await page.waitForTimeout(120);
    const afterDrag=await page.evaluate(()=>({...window.__CINDERWAKE__.state.settings.touchLayout.stick}));
    assert(afterDrag.x>beforeDrag.x+2&&afterDrag.y<beforeDrag.y-2,`drag not saved: ${JSON.stringify({beforeDrag,afterDrag})}`);
    await page.locator('[data-touch-opacity]').fill('40');
    await page.locator('[data-touch-edit-done]').tap();
    await page.waitForFunction(()=>!window.__CINDERWAKE__.game.scene.getScene('Game').scene.isPaused());
    assert(await page.locator('#touch-edit-bar').isHidden());
    await page.waitForTimeout(220);
    const liveOpacity=await page.evaluate(()=>Number(getComputedStyle(document.querySelector('[data-control=attack]')).opacity));
    assert(Math.abs(liveOpacity-0.4)<0.03,`opacity ${liveOpacity}`);
    await page.locator('#btn-hud-pause').click();await page.locator('.btn[data-action=settings]').click();
    await page.locator('[data-touch=skill1][data-axis=size]').fill('80');
    await page.locator('[data-touch=skill1][data-axis=x]').fill('82');
    await page.reload();await boot();
    assert.equal(await page.evaluate(()=>window.__CINDERWAKE__.state.settings.touchLayout.skill1.size),80);
    assert.equal(await page.evaluate(()=>window.__CINDERWAKE__.state.settings.touchOpacity),0.4);
    assert(await page.evaluate(()=>window.__CINDERWAKE__.state.settings.touchLayout.stick.x)>beforeDrag.x+2);
    await page.locator('[data-action=settings]').first().click();
    await page.locator('[data-action=resetTouch]').click();
    assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem('cinderwake.save.v2')).settings.touchLayout.skill1.size),44);
    assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem('cinderwake.save.v2')).settings.touchOpacity),0.72);
    assert.deepEqual(errors,[]);
    console.log('PASS mobile bounds/gaps, portrait skill drawer, skill tap, in-field drag, opacity, persistence and reset');
  }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
