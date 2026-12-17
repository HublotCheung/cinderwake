// © 2026 Hublot_Cheung · Non-commercial study and collaborative development only.
const {chromium}=require('playwright-core');
const assert=require('node:assert/strict');
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true});
  try {
    const page=await browser.newPage({viewport:{width:1440,height:900}}),errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    await page.goto(process.env.GAME_URL||'http://localhost:4173/?lang=en');
    await page.waitForFunction(()=>document.querySelector('#boot')?.style.display==='none');
    await page.evaluate(()=>window.__CINDERWAKE__.startLevel(0));
    await page.waitForFunction(()=>window.__CINDERWAKE__.game.scene.getScene('Game').player?.onGround);
    await page.locator('.act-card-layer.is-active').waitFor({state:'detached'});
    const art=await page.evaluate(()=>{
      const g=window.__CINDERWAKE__.game.scene.getScene('Game');
      window.poses=new Set();
      g.events.on('postupdate',()=>window.poses.add(g.player.sprite.anims.currentAnim?.key));
      return {run:g.anims.get('rook-run').frames.length,
        hurt:g.anims.get('rook-hurt').frames.length,
        unique:['bomber','shield','summoner','spiker'].map(kind=>new Set(
          Array.from({length:6},(_,i)=>{
            const image=g.textures.get(`${kind}-0-${i}`).getSourceImage();
            const canvas=document.createElement('canvas');canvas.width=image.width;canvas.height=image.height;
            canvas.getContext('2d').drawImage(image,0,0);return canvas.toDataURL();
          })).size)};
    });
    assert.equal(art.run,8);assert.equal(art.hurt,3);
    assert(art.unique.every(n=>n>=5),JSON.stringify(art));
    await page.keyboard.press('j');
    await page.waitForFunction(()=>['windup','active','recover'].every(p=>window.poses.has(`rook-attack-${p}`)));
    await page.waitForFunction(()=>window.__CINDERWAKE__.game.scene.getScene('Game').player.combat.attack.fsm.state==='idle');
    await page.evaluate(()=>{
      const g=window.__CINDERWAKE__.game.scene.getScene('Game');g.player.invuln=0;g.hurt(1,g.player.x+10);
    });
    await page.waitForFunction(()=>window.poses.has('rook-hurt'));
    await page.waitForFunction(()=>window.__CINDERWAKE__.game.scene.getScene('Game').player.sprite.anims.currentAnim.key!=='rook-hurt');
    await page.waitForFunction(()=>!window.__CINDERWAKE__.game.scene.getScene('Game').cameras.main.fadeEffect.isRunning);
    const lightBefore=await page.evaluate(()=>{
      const g=window.__CINDERWAKE__.game.scene.getScene('Game');
      window.lightSamples=[];
      g.events.on('postupdate',()=>window.lightSamples.push(g.playerGlow.scaleX));
      return g.children.list.filter(c=>c.getData('ambientLight')).length;
    });
    assert(lightBefore>0&&lightBefore<=48);
    await page.waitForFunction(()=>new Set(window.lightSamples).size>4);
    await page.screenshot({path:'/tmp/cinderwake-lighting.png'});
    await page.evaluate(()=>{
      window.__CINDERWAKE__.state.settings.reducedMotion=true;window.lightSamples=[];
    });
    await page.waitForFunction(()=>window.lightSamples.length>10);
    assert(await page.evaluate(()=>new Set(window.lightSamples).size===1),'reduced motion fixes light intensity');
    await page.screenshot({path:'/tmp/cinderwake-lighting-reduced.png'});
    assert.deepEqual(errors,[]);
    console.log('PASS baked run/attack/hurt frames, distinct enemy frames, native attack phases and hurt recovery',art);
  }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
