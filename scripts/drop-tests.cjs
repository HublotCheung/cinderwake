// © 2026 Hublot_Cheung · Controlled positioning, real combination-key gameplay.
const { chromium } = require('playwright-core');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const base = process.env.GAME_URL || 'http://localhost:4173/';
(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: true, args: ['--mute-audio'] });
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } }), errors = [];
  page.on('pageerror', e => errors.push(e.message));
  try {
    await page.goto(`${base}?lang=en`);
    await page.waitForFunction(() => document.querySelector('#boot')?.style.display === 'none');
    await page.evaluate(() => window.__CINDERWAKE__.startLevel(0));
    await page.waitForFunction(() => window.__CINDERWAKE__.game.scene.getScene('Game').player?.onGround);
    await page.locator('.act-card-layer.is-active').waitFor({ state: 'detached' });
    const place = async type => {
      await page.evaluate(type => {
        const g = window.__CINDERWAKE__.game.scene.getScene('Game');
        let p;
        if(type === 'fixed') p=g.oneWayObjects.find(p=>p.y===176 && p.x<=208 && p.x+p.width>208);
        else if(type==='crumble') p=g.crumbleObjects.find(p=>p.body.enable&&p.sprite.y===192)?.sprite;
        else p=g.movingPlatforms[g.movingRanges.findIndex(r=>r.horizontal===(type==='horizontal'))];
        if(!p) throw Error(`No ${type} platform`);
        window.qaSupport=p;g.player.setPosition(p.body.center.x,p.body.top-2);g.shieldTime=99;
      }, type);
      await page.waitForFunction(() => window.__CINDERWAKE__.game.scene.getScene('Game').player.onGround);
    };
    for(const type of ['fixed','horizontal','vertical','crumble']){
      if(type==='crumble'){
        await page.evaluate(()=>window.__CINDERWAKE__.startLevel(1));
        await page.waitForFunction(()=>{const g=window.__CINDERWAKE__.game.scene.getScene('Game');return g.levelIndex===1&&g.player?.onGround;});
      }
      for(const down of ['s','ArrowDown']){
        await place(type);
        const feet=await page.evaluate(()=>window.__CINDERWAKE__.game.scene.getScene('Game').player.y);
        await page.keyboard.down(down);await page.keyboard.down('Space');
        // The crumble-to-floor gap leaves only a two-pixel airborne sampling window.
        // Capture at the condition, not a later protocol round trip; landing is valid.
        const crossing = await page.waitForFunction(feet=>{
          const p=window.__CINDERWAKE__.game.scene.getScene('Game').player;
          if(p.body.top<=window.qaSupport.body.bottom)return false;
          return {descended:p.y>feet,downward:p.body.velocity.y>0,
            landed:p.body.blocked.down||p.body.touching.down,buffer:p.jumpBuffer,pounding:p.pounding};
        },feet,{timeout:2000});
        const observed = await crossing.jsonValue();
        assert(observed.descended && (observed.downward || observed.landed) && observed.buffer===0 && !observed.pounding);
        await page.keyboard.up('Space');await page.keyboard.up(down);
        console.log(`PASS ${type}: ${down} + Space passes down through its supporting body`);
      }
    }
    await page.evaluate(()=>window.__CINDERWAKE__.startLevel(0));
    await page.waitForFunction(()=>{const g=window.__CINDERWAKE__.game.scene.getScene('Game');return g.levelIndex===0&&g.player?.onGround;});
    await place('fixed');
    await page.keyboard.down('s');await page.keyboard.down('Space');
    await page.waitForFunction(()=>{const p=window.__CINDERWAKE__.game.scene.getScene('Game').player;return p.onGround&&Math.abs(p.y-224)<2;});
    await page.keyboard.up('Space');await page.keyboard.up('s');
    assert.equal(await page.evaluate(()=>window.__CINDERWAKE__.game.scene.getScene('Game').player.jumpBuffer),0);
    console.log('PASS lower solid ground catches the player; holding the chord does not retrigger a jump');
    await page.keyboard.down('s');await page.keyboard.press('Space');await page.keyboard.up('s');
    assert(await page.evaluate(()=>window.__CINDERWAKE__.game.scene.getScene('Game').player.y>=223));
    await page.waitForFunction(()=>{const g=window.__CINDERWAKE__.game.scene.getScene('Game');return !g.player.crouching&&!g.jumpWasDown;});
    await page.keyboard.down('Space');
    await page.waitForFunction(()=>window.__CINDERWAKE__.game.scene.getScene('Game').player.y<195);
    await page.keyboard.up('Space');
    console.log('PASS solid ground stays solid and ordinary jump works after dropping');
    // A lower one-way platform must remain collidable during the same drop.
    await page.evaluate(()=>{
      const g=window.__CINDERWAKE__.game.scene.getScene('Game'),p=g.oneWayObjects.find(p=>p.y===176&&p.x<=208&&p.x+p.width>208);
      const lower=g.add.tileSprite(p.x,196,p.width,12,'platform-girder').setOrigin(0);
      g.physics.add.existing(lower,true);lower.body.setSize(p.width,7);lower.body.setOffset(0,0);
      lower.body.checkCollision.down=lower.body.checkCollision.left=lower.body.checkCollision.right=false;
      g.oneWayObjects.push(lower);window.qaLower=lower;
      g.player.setPosition(208,174);
    });
    await page.waitForFunction(()=>window.__CINDERWAKE__.game.scene.getScene('Game').player.onGround);
    await page.keyboard.down('ArrowDown');await page.keyboard.down('Space');
    await page.waitForFunction(()=>{const p=window.__CINDERWAKE__.game.scene.getScene('Game').player;return p.onGround&&Math.abs(p.y-window.qaLower.body.top)<2;});
    await page.keyboard.up('Space');
    await page.keyboard.down('Space');
    await page.waitForFunction(()=>{const p=window.__CINDERWAKE__.game.scene.getScene('Game').player;return p.onGround&&Math.abs(p.y-224)<2;});
    await page.keyboard.up('Space');await page.keyboard.up('ArrowDown');
    console.log('PASS stacked platforms: land on the next platform, then press again to drop farther');
    await page.evaluate(()=>{const g=window.__CINDERWAKE__.game.scene.getScene('Game');g.oneWayObjects=g.oneWayObjects.filter(p=>p!==window.qaLower);window.qaLower.destroy();});
    await place('fixed');
    await page.keyboard.down('s');await page.keyboard.press('Space',{delay:1});await page.keyboard.up('s');
    await page.waitForFunction(()=>window.__CINDERWAKE__.game.scene.getScene('Game').player.y>204);
    console.log('PASS brief combination-key tap is buffered');
    await place('fixed');
    await page.evaluate(()=>{
      const buttons=Array.from({length:17},(_,n)=>({pressed:n===0||n===13,touched:false,value:n===0||n===13?1:0}));
      window.qaPad={id:'Xbox standard test controller',index:0,connected:true,mapping:'standard',axes:[0,0,0,0],buttons};
      Object.defineProperty(navigator,'getGamepads',{configurable:true,value:()=>[window.qaPad]});
    });
    await page.waitForFunction(()=>window.__CINDERWAKE__.game.scene.getScene('Game').player.y>204);
    await page.evaluate(()=>window.qaPad.buttons.forEach(b=>{b.pressed=false;b.value=0;}));
    await page.waitForFunction(()=>!window.__CINDERWAKE__.game.scene.getScene('Game').padJumpWasDown);
    console.log('PASS standard gamepad down + Jump drops through the platform');
    for(const lang of ['en','zh-CN','zh-TW']){
      await page.evaluate(lang=>window.__CINDERWAKE__.setLang(lang),lang);
      await place('fixed');
      await page.evaluate(()=>{
        const g=window.__CINDERWAKE__.game.scene.getScene('Game');g.player.setPosition(240,window.qaSupport.body.top);g.cameras.main.stopFollow().centerOn(260,150);g.cameras.main.resetFX();
      });
      await page.waitForFunction(()=>window.__CINDERWAKE__.game.scene.getScene('Game').player.onGround);
      if(process.env.CAPTURE_DROP==='1'&&lang!=='zh-TW'){
        await page.evaluate(()=>window.__CINDERWAKE__.game.scene.getScene('Game').scene.pause());
        await page.waitForFunction(()=>window.__CINDERWAKE__.game.scene.getScene('Game').scene.isPaused());
        await page.screenshot({path:`docs/screenshots/drop-ready-${lang}.png`});
        await page.evaluate(()=>window.__CINDERWAKE__.game.scene.getScene('Game').scene.resume());
        await page.waitForFunction(()=>window.__CINDERWAKE__.game.scene.getScene('Game').scene.isActive());
      }
      await page.keyboard.down('s');await page.keyboard.down('Space');
      await page.waitForFunction(()=>window.__CINDERWAKE__.game.scene.getScene('Game').player.y>204);
      await page.keyboard.up('Space');await page.keyboard.up('s');
      if(process.env.CAPTURE_DROP==='1'&&lang!=='zh-TW'){
        await page.evaluate(()=>window.__CINDERWAKE__.game.scene.getScene('Game').scene.pause());
        await page.waitForFunction(()=>window.__CINDERWAKE__.game.scene.getScene('Game').scene.isPaused());
        fs.mkdirSync('docs/screenshots',{recursive:true});
        await page.screenshot({path:`docs/screenshots/drop-through-${lang}.png`});
        await page.evaluate(()=>window.__CINDERWAKE__.game.scene.getScene('Game').scene.resume());
        await page.waitForFunction(()=>window.__CINDERWAKE__.game.scene.getScene('Game').scene.isActive());
      }
      console.log(`PASS ${lang}: real S + Space drop`);
    }
    const mobile=await browser.newContext({viewport:{width:844,height:390},isMobile:true,hasTouch:true});
    const phone=await mobile.newPage();
    phone.on('pageerror',e=>errors.push(e.message));
    await phone.goto(`${base}?lang=en`);
    await phone.waitForFunction(()=>document.querySelector('#boot')?.style.display==='none');
    await phone.evaluate(()=>window.__CINDERWAKE__.startLevel(0));
    await phone.waitForFunction(()=>window.__CINDERWAKE__.game.scene.getScene('Game').player?.onGround);
    await phone.evaluate(()=>{const g=window.__CINDERWAKE__.game.scene.getScene('Game');g.player.setPosition(240,174);g.shieldTime=99;});
    await phone.waitForFunction(()=>window.__CINDERWAKE__.game.scene.getScene('Game').player.onGround);
    const stick=await phone.locator('[data-control="stick"]').boundingBox(),jump=await phone.locator('[data-control="jump"]').boundingBox();
    const cdp=await mobile.newCDPSession(phone);
    await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:stick.x+stick.width/2,y:stick.y+stick.height*.8,id:1},{x:jump.x+jump.width/2,y:jump.y+jump.height/2,id:2}]});
    await phone.waitForFunction(()=>window.__CINDERWAKE__.game.scene.getScene('Game').player.y>204);
    await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
    console.log('PASS native multi-touch joystick down + Jump drops through the platform');
    await mobile.close();
    assert.deepEqual(errors,[]);
    console.log('PASS no runtime errors');
  } catch(error) {
    console.error(await page.evaluate(()=>{const g=window.__CINDERWAKE__.game.scene.getScene('Game');return {x:g.player.x,y:g.player.y,velocity:g.player.body.velocity.y,ground:g.player.onGround,crouch:g.player.crouching,drop:g.droppedPlatforms.size};}));
    throw error;
  } finally {await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
