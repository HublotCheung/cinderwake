// © 2026 Hublot_Cheung · Controlled QA, with real keyboard and multi-touch input.
const {chromium}=require('playwright-core');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const base=process.env.GAME_URL||'http://localhost:4173/';
fs.mkdirSync('/tmp/cinderwake-v4-qa',{recursive:true});
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true,args:['--mute-audio']});
  const context=await browser.newContext({viewport:{width:1440,height:900}});
  const page=await context.newPage(), errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  const start=async chapter=>{
    await page.evaluate(i=>window.__CINDERWAKE__.startLevel(i),chapter);
    await page.waitForFunction(i=>{const g=window.__CINDERWAKE__.game.scene.getScene('Game');return g.levelIndex===i&&g.area==='main'&&g.scene.isActive()&&g.player;},chapter);
  };
  const travel=async id=>{
    const expected=await page.evaluate(id=>{
      const g=window.__CINDERWAKE__.game.scene.getScene('Game'),p=g.level.passages.find(p=>p.id===id);
      g.player.setPosition(p.x*16+8,(p.y+1)*16);g.player.invuln=10;g.keys.e.isDown=false;
      return p.to;
    },id);
    await page.keyboard.press('e');
    await page.waitForFunction(area=>{const g=window.__CINDERWAKE__.game.scene.getScene('Game');return g.area===area&&!g.travelling&&g.player;},expected);
  };
  try{
    await page.goto(`${base}?lang=en`);
    await page.waitForFunction(()=>document.querySelector('#boot')?.style.display==='none');
    await start(0);
    assert.equal(await page.evaluate(()=>window.__CINDERWAKE__.game.scene.getScene('Game').enemies.filter(e=>e.kind==='guardian').length),3);
    await page.evaluate(()=>{const g=window.__CINDERWAKE__.game.scene.getScene('Game');g.attackAmmo=1;g.hp=2;g.shards=27;});
    await travel('upper');
    assert(await page.evaluate(()=>{const g=window.__CINDERWAKE__.game.scene.getScene('Game');return g.hp===2&&g.shards===27&&g.attackAmmo===1&&g.level.height===62;}));
    await travel('crown');
    await travel('entry');
    assert(await page.evaluate(()=>{const g=window.__CINDERWAKE__.game.scene.getScene('Game');return g.area==='main'&&g.hp===2&&g.attackAmmo===1;}));
    console.log('PASS E-key round trip surface → sanctuary → archive → surface preserves health and powers');

    for(let chapter=0;chapter<4;chapter++){
      await start(chapter);
      for(const area of ['main','upper','depths']){
        if(area==='upper') await travel('upper');
        if(area==='depths') await travel('crown');
        const result=await page.evaluate(()=>{
          const g=window.__CINDERWAKE__.game.scene.getScene('Game');
          const pickupStep=()=>{g.pendingInput=g.readInput();g.updatePickups();};
          g.player.invuln=99;
          const memoriesBefore=window.__CINDERWAKE__.state.journal.collected.filter(id=>id.startsWith('memory:')).length;
          for(const enemy of g.enemies.filter(e=>e.kind==='guardian')){
            g.defeatEnemy(enemy,false); if(!enemy.alive||enemy.hp!==2) throw Error('guardian died in one hit');
            g.defeatEnemy(enemy,false); if(!enemy.alive||enemy.hp!==1) throw Error('guardian died in two hits');
            g.defeatEnemy(enemy,false); if(enemy.alive) throw Error('third hit did not defeat guardian');
            const p=g.pickups.find(p=>p.id===enemy.echo);
            if(!p)throw Error('missing echo drop');
            if(!p.sprite.texture.key.startsWith('artifact-memory-'))throw Error('generic echo texture');
            g.player.setPosition(p.sprite.x,p.sprite.y+10);pickupStep();
            if(!p.collected)throw Error('echo was not recovered');
          }
          for(const vault of g.level.vaults){
            const p=g.pickups.find(p=>p.id===vault.id);
            if(!p)throw Error('missing relic');
            g.player.setPosition(p.sprite.x,p.sprite.y+10);pickupStep();
            if(p.collected)throw Error('relic unlocked by touch');
            const switches=g.switchSprites.filter(s=>s.id===vault.id);
            const use=sw=>{
              g.player.setPosition(sw.sprite.x,sw.sprite.y);
              g.keys.e.isDown=false;pickupStep();
              g.keys.e.isDown=true;pickupStep();
              g.keys.e.isDown=false;pickupStep();
            };
            use(switches[1]);if(g.vaultProgress.get(vault.id)!==0)throw Error('wrong order accepted');
            switches.forEach(use);
            if(g.vaultProgress.get(vault.id)!==3)throw Error('lantern order failed');
            g.player.setPosition(p.sprite.x,p.sprite.y+10);g.keys.e.isDown=true;
            for(let n=0;n<20;n++)pickupStep();
            g.keys.e.isDown=false;pickupStep();
            if(p.resonance!==0||p.collected)throw Error('interrupted restoration did not reset');
            g.keys.e.isDown=true;
            for(let n=0;n<80;n++)pickupStep();
            g.keys.e.isDown=false;
            if(!p.collected)throw Error('restored relic not collected');
          }
          return {before:memoriesBefore,after:window.__CINDERWAKE__.state.journal.collected.filter(id=>id.startsWith('memory:')).length};
        });
        assert.equal(result.after-result.before,area==='depths'?3:0,'only third distinct echo restores a memory');
        await page.screenshot({path:`/tmp/cinderwake-v4-qa/chapter-${chapter}-${area}.png`});
      }
      await travel('entry');
      assert.equal(await page.evaluate(()=>window.__CINDERWAKE__.game.scene.getScene('Game').enemies.filter(e=>e.kind==='guardian').length),0);
      console.log(`PASS chapter ${chapter+1}: nine elite fights, three assembled memories, two lantern vaults; no duplicate drops`);
    }
    const save=await page.evaluate(()=>window.__CINDERWAKE__.state.journal);
    assert.equal(save.fragments.length,36);assert.equal(save.elites.length,36);assert.equal(save.rooms.length,12);
    assert.equal(save.collected.filter(id=>id.startsWith('memory:')).length,12);
    assert.equal(save.collected.filter(id=>id.startsWith('relic:')).length,8);
    await page.keyboard.press('q');
    await page.locator('.screen-atlas').waitFor();
    assert.equal(await page.locator('svg[data-detail]').getAttribute('data-detail'),'connections');
    await page.click('[data-action="atlasZoom"][aria-label="Zoom in"]');
    assert.equal(await page.locator('svg[data-detail]').getAttribute('data-detail'),'terrain');
    await page.click('[data-action="atlasZoom"][aria-label="Zoom in"]');
    assert.equal(await page.locator('svg[data-detail]').getAttribute('data-detail'),'mechanisms');
    await page.locator('.screen-atlas.is-active').waitFor();
    assert(await page.locator('.atlas-scroll').evaluate(viewport=>{
      const point=viewport.querySelector('[data-map-player]')?.getBoundingClientRect(),box=viewport.getBoundingClientRect();
      return box.height<=320&&point&&point.x>=box.x&&point.right<=box.right&&point.y>=box.y&&point.bottom<=box.bottom;
    }),'detailed map keeps the current position visible inside its bounded viewport');
    await page.reload();await page.waitForFunction(()=>document.querySelector('#boot')?.style.display==='none');
    assert.equal(await page.evaluate(()=>window.__CINDERWAKE__.state.journal.fragments.length),36);
    console.log('PASS all fragments, unique collectibles, three semantic zoom layers and reload persistence');

    const mobile=await browser.newContext({viewport:{width:844,height:390},isMobile:true,hasTouch:true,deviceScaleFactor:1});
    const phone=await mobile.newPage();phone.on('pageerror',e=>errors.push(e.message));
    await phone.goto(`${base}?lang=en`);
    await phone.waitForFunction(()=>document.querySelector('#boot')?.style.display==='none');
    await phone.click('[data-action="newGame"]');await phone.click('[data-action="storySkip"]');await phone.click('[data-action="enterChapter"]');
    await phone.waitForFunction(()=>window.__CINDERWAKE__.game.scene.getScene('Game').player?.onGround);
    const stick=await phone.locator('[data-control="stick"]').boundingBox(), jump=await phone.locator('[data-control="jump"]').boundingBox();
    assert(stick&&jump,'touch controls visible');
    const cdp=await mobile.newCDPSession(phone);
    const p1={x:stick.x+stick.width*.8,y:stick.y+stick.height*.5,id:1},p2={x:jump.x+jump.width/2,y:jump.y+jump.height/2,id:2};
    const before=await phone.evaluate(()=>{const p=window.__CINDERWAKE__.game.scene.getScene('Game').player;return{x:p.x,y:p.y};});
    await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[p1,p2]});
    await phone.waitForFunction(p=>{const g=window.__CINDERWAKE__.game.scene.getScene('Game');return g.player.x>p.x+6&&g.player.y<p.y-20;},before);
    await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
    await phone.waitForFunction(()=>Math.abs(window.__CINDERWAKE__.game.scene.getScene('Game').player.body.velocity.x)<2);
    console.log('PASS native multi-touch joystick + jump, independent release without stuck input');
    await phone.click('#btn-hud-pause');await phone.click('[data-action="settings"]');
    await phone.locator('[data-preview=jump]').click();
    const resize=phone.locator('[data-preview-resize=jump]');
    await resize.scrollIntoViewIfNeeded();
    const box=await resize.boundingBox();
    await phone.mouse.move(box.x+box.width/2,box.y+box.height/2);
    await phone.mouse.down();await phone.mouse.move(box.x+box.width/2+6,box.y+box.height/2+6,{steps:6});await phone.mouse.up();
    const savedSize=await phone.evaluate(()=>window.__CINDERWAKE__.state.settings.touchLayout.jump.size);
    assert(savedSize>44);
    await phone.screenshot({path:'/tmp/cinderwake-v4-qa/mobile-settings.png'});
    await phone.click('.close-btn');await phone.click('[data-action="resume"]');
    for(const viewport of [{width:844,height:390},{width:390,height:844},{width:768,height:1024},{width:667,height:375}]){
      await phone.setViewportSize(viewport);
      await phone.waitForFunction(()=>{
        const c=document.querySelector('#game-root canvas').getBoundingClientRect();
        return Math.abs(c.width/c.height-16/9)<.015&&c.right<=innerWidth+1&&c.bottom<=innerHeight+1;
      });
      assert(await phone.locator('[data-control="jump"]').evaluate(e=>{const r=e.getBoundingClientRect();return r.x>=0&&r.y>=0&&r.right<=innerWidth+1&&r.bottom<=innerHeight+1;}));
      await phone.screenshot({path:`/tmp/cinderwake-v4-qa/mobile-${viewport.width}.png`});
    }
    await phone.reload();await phone.waitForFunction(()=>document.querySelector('#boot')?.style.display==='none');
    assert.equal(await phone.evaluate(()=>window.__CINDERWAKE__.state.settings.touchLayout.jump.size),savedSize);
    console.log('PASS independent saved touch placement and 16:9 rendering on four mobile viewports');
    assert.deepEqual(errors,[]);console.log('PASS no browser runtime errors');
  }catch(error){
    console.error('Browser errors',errors);
    await page.screenshot({path:'/tmp/cinderwake-v4-qa/expedition-failure.png'});
    throw error;
  }finally{await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
