// © 2026 Hublot_Cheung · Non-commercial study and collaborative development only.
const {chromium}=require('playwright-core'),assert=require('node:assert/strict');
const fs=require('node:fs');
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true,args:['--mute-audio']});
  try{
    const page=await browser.newPage({viewport:{width:844,height:390},isMobile:true,hasTouch:true}),errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    await page.goto(process.env.GAME_URL||'http://localhost:4173/?lang=en');
    const expectedScript=fs.readFileSync('dist/index.html','utf8').match(/<script[^>]+src="([^"]+)"/)[1];
    assert.equal(await page.locator('script[type=module]').getAttribute('src'),expectedScript,'verify the tested runtime matches the build');
    const boot=()=>page.waitForFunction(()=>document.querySelector('#boot')?.style.display==='none');
    await boot();
    const dragBy=async(locator,dx,dy)=>{
      await locator.scrollIntoViewIfNeeded();
      const box=await locator.boundingBox(); assert(box,'drag target is visible');
      await page.mouse.move(box.x+box.width/2,box.y+box.height/2);
      await page.mouse.down(); await page.mouse.move(box.x+box.width/2+dx,box.y+box.height/2+dy,{steps:8}); await page.mouse.up();
    };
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
    assert.deepEqual(afterDrag,beforeDrag,'draft must not mutate saved settings');
    const movedBox=await page.locator('[data-control=stick]').boundingBox();
    assert(movedBox.x>stickBox.x+30&&movedBox.y<stickBox.y-15,'drag preview must move');
    assert.equal(await page.locator('#touch-edit-bar input[type=range]:not([data-touch-opacity])').count(),0,'editor has no position or size sliders');
    await dragBy(page.locator('[data-touch-resize=stick]'),-6,-6);
    assert.equal(await page.locator('[data-touch-size-output]').innerText(),'100px');
    assert.deepEqual(await page.evaluate(()=>({...window.__CINDERWAKE__.state.settings.touchLayout.stick})),beforeDrag,'handle resize stays in draft');
    await page.locator('[data-touch-opacity]').fill('40');
    await page.waitForFunction(()=>Math.abs(Number(getComputedStyle(document.querySelector('[data-control=attack]')).opacity)-0.4)<0.03);
    assert.equal(await page.evaluate(()=>window.__CINDERWAKE__.state.settings.touchOpacity),0.72,'opacity stays draft until Save');
    await page.locator('[data-touch-edit-done]').tap();
    await page.waitForFunction(()=>!window.__CINDERWAKE__.game.scene.getScene('Game').scene.isPaused());
    assert(await page.locator('#touch-edit-bar').isHidden());
    await page.waitForTimeout(220);
    const liveOpacity=await page.evaluate(()=>Number(getComputedStyle(document.querySelector('[data-control=attack]')).opacity));
    assert(Math.abs(liveOpacity-0.4)<0.03,`opacity ${liveOpacity}`);
    assert.equal(await page.evaluate(()=>window.__CINDERWAKE__.state.settings.touchLayout.stick.size),100);
    assert(await page.evaluate(()=>window.__CINDERWAKE__.state.settings.touchLayout.stick.x)>beforeDrag.x+2);
    const saved=await page.evaluate(()=>JSON.stringify(window.__CINDERWAKE__.state.settings));
    await page.locator('.touch-layout-trigger').tap();
    await page.locator('[data-touch-preset=left]').tap();
    const leftStick=await page.locator('[data-control=stick]').boundingBox();
    assert(leftStick.x>400,'left-hand preset mirrors joystick to right');
    await page.locator('[data-touch-opacity]').fill('80');
    await page.locator('[data-touch-edit-cancel]').tap();
    assert.equal(await page.evaluate(()=>JSON.stringify(window.__CINDERWAKE__.state.settings)),saved,'Cancel discards preset and opacity');
    await page.locator('.touch-layout-trigger').tap();
    await page.locator('[data-touch-edit-reset]').tap();
    await page.keyboard.press('Escape');
    assert.equal(await page.evaluate(()=>JSON.stringify(window.__CINDERWAKE__.state.settings)),saved,'Escape discards reset');
    await page.locator('#btn-hud-pause').click();await page.locator('.btn[data-action=settings]').click();
    await page.locator('[data-action=editTouch]').tap();
    await page.locator('[data-touch-preset=right]').tap();
    await page.locator('[data-touch-edit-cancel]').tap();
    await page.locator('.touch-settings').waitFor();
    assert(await page.evaluate(()=>window.__CINDERWAKE__.game.scene.getScene('Game').scene.isPaused()),'settings editor must return paused');
    const preview=page.locator('[data-preview=skill1]'), previewBefore=await preview.boundingBox();
    const previewSetting=await page.evaluate(()=>({...window.__CINDERWAKE__.state.settings.touchLayout.skill1}));
    await preview.scrollIntoViewIfNeeded();
    const previewBox=await preview.boundingBox();
    await page.mouse.move(previewBox.x+previewBox.width/2,previewBox.y+previewBox.height/2);
    await page.mouse.down();await page.mouse.move(previewBox.x+previewBox.width/2+25,previewBox.y+previewBox.height/2-20,{steps:4});await page.mouse.up();
    assert(await page.evaluate(()=>window.__CINDERWAKE__.state.settings.touchLayout.skill1.x)>previewSetting.x,'settings preview drag saves');
    assert(previewBefore);
    assert.equal(await page.locator('.touch-settings input[type=range]:not([data-touch-opacity])').count(),0,'settings has no size/position sliders');
    assert.equal(await page.locator('.touch-settings fieldset').count(),0,'legacy coordinate controls are removed');
    await dragBy(page.locator('[data-preview-resize=skill1]'),12,9.6);
    assert.equal(await page.evaluate(()=>window.__CINDERWAKE__.state.settings.touchLayout.skill1.size),80);
    await page.locator('[data-preview=stick]').tap();
    const beforeResize=await page.evaluate(()=>({...window.__CINDERWAKE__.state.settings.touchLayout.stick}));
    await dragBy(page.locator('[data-preview-resize=stick]'),6,6);
    const resizedStick=await page.evaluate(()=>({...window.__CINDERWAKE__.state.settings.touchLayout.stick}));
    assert.equal(resizedStick.size,beforeResize.size+20);
    assert.equal(resizedStick.x,beforeResize.x,'resize must not move the joystick');
    await dragBy(page.locator('[data-preview-resize=stick]'),-6,-6);
    assert.equal(await page.evaluate(()=>window.__CINDERWAKE__.state.settings.touchLayout.stick.size),beforeResize.size);
    await page.locator('[data-preview=skill1]').tap();
    await dragBy(page.locator('[data-preview-resize=skill1]'),150,100);
    assert.equal(await page.evaluate(()=>window.__CINDERWAKE__.state.settings.touchLayout.skill1.size),150);
    await dragBy(page.locator('[data-preview-resize=skill1]'),-150,-100);
    assert.equal(await page.evaluate(()=>window.__CINDERWAKE__.state.settings.touchLayout.skill1.size),44);
    await dragBy(page.locator('[data-preview-resize=skill1]'),12,9.6);
    assert.equal(await page.evaluate(()=>window.__CINDERWAKE__.state.settings.touchLayout.skill1.size),80);
    await page.locator('[data-preview-resize=skill1]').focus();
    await page.keyboard.press('ArrowRight');assert.equal(await page.evaluate(()=>window.__CINDERWAKE__.state.settings.touchLayout.skill1.size),84);
    await page.keyboard.press('ArrowLeft');assert.equal(await page.evaluate(()=>window.__CINDERWAKE__.state.settings.touchLayout.skill1.size),80);
    await page.setViewportSize({width:390,height:844});
    await page.waitForFunction(()=>document.querySelector('#touch-controls')?.dataset.viewport==='390x844');
    await page.locator('.touch-preview').scrollIntoViewIfNeeded();
    const previewRects=await page.locator('.touch-preview button').evaluateAll(buttons=>buttons.map(b=>{
      const r=b.getBoundingClientRect(),parent=b.parentElement.getBoundingClientRect();
      return {x:r.x-parent.x,y:r.y-parent.y,w:r.width,h:r.height,parentW:parent.width,parentH:parent.height};
    }));
    for(let i=0;i<previewRects.length;i++) {
      const r=previewRects[i];assert(r.w>=44&&r.x>=0&&r.y>=0&&r.x+r.w<=r.parentW&&r.y+r.h<=r.parentH);
      for(let j=0;j<i;j++) {const q=previewRects[j];assert(r.x+r.w+7.8<=q.x||q.x+q.w+7.8<=r.x||r.y+r.h+7.8<=q.y||q.y+q.h+7.8<=r.y,'settings preview must keep controls apart');}
    }
    const cdp=await page.context().newCDPSession(page);
    const touchDragBy=async(locator,dx,dy,cancel=false)=>{
      await locator.scrollIntoViewIfNeeded();const b=await locator.boundingBox();assert(b);
      const x=b.x+b.width/2,y=b.y+b.height/2;
      await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y,id:7}]});
      for(let step=1;step<=6;step++) await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:x+dx*step/6,y:y+dy*step/6,id:7}]});
      await cdp.send('Input.dispatchTouchEvent',{type:cancel?'touchCancel':'touchEnd',touchPoints:[]});
    };
    const beforeTouch=await page.evaluate(()=>({...window.__CINDERWAKE__.state.settings.touchLayout.stick}));
    await touchDragBy(page.locator('[data-preview=stick]'),20,-24);
    assert.notDeepEqual(await page.evaluate(()=>({...window.__CINDERWAKE__.state.settings.touchLayout.stick})),beforeTouch,'native touch moves joystick in settings');
    const beforeCancel=await page.evaluate(()=>JSON.stringify(window.__CINDERWAKE__.state.settings.touchLayout.stick));
    await touchDragBy(page.locator('[data-preview-resize=stick]'),6,6,true);
    assert.equal(await page.evaluate(()=>JSON.stringify(window.__CINDERWAKE__.state.settings.touchLayout.stick)),beforeCancel,'touch cancel discards pending resize');
    await page.locator('[data-preview=skill1]').tap();
    await touchDragBy(page.locator('[data-preview-resize=skill1]'),6,6);
    assert.equal(await page.evaluate(()=>window.__CINDERWAKE__.state.settings.touchLayout.skill1.size),100,'native touch handle resizes');
    await touchDragBy(page.locator('[data-preview-resize=skill1]'),-6,-6);
    assert.equal(await page.evaluate(()=>window.__CINDERWAKE__.state.settings.touchLayout.skill1.size),80);
    await page.reload();await boot();
    assert.equal(await page.evaluate(()=>window.__CINDERWAKE__.state.settings.touchLayout.skill1.size),80);
    assert.equal(await page.evaluate(()=>window.__CINDERWAKE__.state.settings.touchOpacity),0.4);
    assert(await page.evaluate(()=>window.__CINDERWAKE__.state.settings.touchLayout.stick.x)>beforeDrag.x+2);
    await page.locator('[data-action=settings]').first().click();
    await page.locator('[data-action=editTouch]').tap();
    await page.locator('[data-touch-preset=left]').tap();
    await page.locator('[data-touch-edit-done]').tap();
    assert.equal(await page.evaluate(()=>window.__CINDERWAKE__.state.settings.touchLayout.stick.x),85,'Save applies preset');
    assert.equal(await page.locator('.screen-title.is-active').count(),0,'editor returns to settings');
    await page.locator('[data-action=resetTouch]').click();
    assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem('cinderwake.save.v2')).settings.touchLayout.skill1.size),44);
    assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem('cinderwake.save.v2')).settings.touchOpacity),0.72);
    assert.deepEqual(errors,[]);
    fs.writeFileSync('docs/touch-layout-evidence.json',JSON.stringify({
      copyright:'© 2026 Hublot_Cheung · Non-commercial study and collaboration only.',
      base:process.env.GAME_URL||'http://localhost:4173/',expectedScript,
      viewports:['844x390','390x844','768x1024','667x375'],
      checks:['44px targets / 8px gaps','portrait skill drawer and real skill tap','draft move/handle resize/opacity isolation','Save and reload persistence','Cancel preset/opacity','Escape discards reset','left/right presets','settings button and joystick drag/handle resize','44–150px limits','keyboard resize handle','no position or size sliders','portrait native touch drag and resize','touchCancel discards pending resize','settings preview bounds / gaps','paused return to settings','title settings editor'],
      runtimeErrors:errors,device:'Chrome mobile touch emulation; physical phones not tested'
    },null,2)+'\n');
    console.log('PASS four mobile viewports, skill tap, direct button/joystick drag and handle resize, native portrait touch/touchCancel, 44–150px limits, no position/size sliders, Save/reload, Cancel/Escape, presets and paused Settings return');
  }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
