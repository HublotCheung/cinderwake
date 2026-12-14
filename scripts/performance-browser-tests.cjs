// © 2026 Hublot_Cheung · Non-commercial study and collaborative development only.
const {chromium}=require('playwright-core'),assert=require('node:assert/strict');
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
    const reuse=await page.evaluate(()=>{
      const g=window.__CINDERWAKE__.game.scene.getScene('Game'),p=g.pools;
      window.oldPool=p;
      const initial=p.stats;
      let first;
      for(let i=0;i<1000;i++){
        const s=p.sprite(g.projectileGroup,100,100,'spit');
        if(!i)first=s;else if(s!==first)throw Error('projectile not reused');
        s.setData('reflected',true).setTint(0xff0000).setScale(2);
        p.release(s);
      }
      const shot=p.sprite(g.playerShots,g.player.x+80,g.player.y-40,'power-bolt');
      if(shot.getData('reflected'))throw Error('stale reflected flag');
      p.expire(shot,100);
      p.release(shot);
      const fresh=p.sprite(g.playerShots,g.player.x+80,g.player.y-40,'power-bolt');
      fresh.body.setAllowGravity(false).setVelocity(10,0);
      window.freshShot=fresh;window.freshStart=fresh.x;
      p.expire(fresh,700);
      const enemy=g.enemies.find(e=>e.kind==='crawler');
      const oldSprite=enemy.sprite;
      enemy.retire();
      const reused=p.sprite(g.enemyGroup,50,50,'crawler-0-0','enemy');
      if(reused!==oldSprite)throw Error('enemy sprite not reused');
      p.release(reused);
      const after=p.stats;
      // Phaser group.clear(true,true) and external engine destruction must
      // invalidate leases instead of leaving destroyed sprites in free lists.
      const external=g.physics.add.group();
      const doomed=p.sprite(external,100,100,'spit');
      p.expire(doomed,50);external.clear(true,true);
      const replacement=p.sprite(external,100,100,'spit');
      if(replacement===doomed)throw Error('destroyed sprite reused');
      p.release(replacement);
      return {initial,after};
    });
    assert(reuse.after.reused>=1000);
    await page.waitForTimeout(220);
    assert(await page.evaluate(()=>window.freshShot.active && window.freshShot.x>window.freshStart),'old expiry must not release new lease; reused body moves');
    await page.waitForFunction(()=>!window.freshShot.active);
    const cycles=await page.evaluate(async()=>{
      const g=window.__CINDERWAKE__.game.scene.getScene('Game');
      for(const e of g.enemies)if(e.alive)e.retire();
      const samples=[];
      for(let i=0;i<6;i++){
        g.collectionFx('memory',g.player.x,g.player.y,'fx-glow-sm');
        await new Promise(resolve=>setTimeout(resolve,2300));
        samples.push({objects:g.children.length,...g.pools.stats});
      }
      return samples;
    });
    assert(cycles.at(-1).retained<=cycles[1].retained+2,JSON.stringify(cycles));
    assert(cycles.at(-1).objects<=cycles[1].objects+2,JSON.stringify(cycles));
    // Change through the real Settings UI and count rendered frames / simulated seconds.
    await page.evaluate(()=>window.__CINDERWAKE__.game.scene.getScene('Game').pauseGame());
    await page.locator('.btn[data-action="settings"]').click();
    await page.locator('[data-action="quality"]').click();
    await page.locator('[data-action="quality"]').click();
    await page.locator('[data-action="particles"]').click();
    await page.locator('[data-action="particles"]').click();
    await page.locator('[data-action="frameRate"]').click();
    const settings=await page.evaluate(()=>window.__CINDERWAKE__.state.settings);
    assert.equal(settings.quality,'low');assert.equal(settings.particles,'off');assert.equal(settings.frameRate,30);
    await page.evaluate(()=>window.__CINDERWAKE__.game.scene.getScene('Game').scene.resume());
    const rates=await page.evaluate(async()=>{
      const q=window.__CINDERWAKE__,g=q.game.scene.getScene('Game');
      let frames=0;const count=()=>frames++;q.game.events.on('postrender',count);
      const start=performance.now(),elapsed=g.elapsed;
      await new Promise(resolve=>setTimeout(resolve,2100));
      q.game.events.off('postrender',count);
      const seconds=(performance.now()-start)/1000;
      return {fps:frames/seconds,sim:(g.elapsed-elapsed)/seconds,
        lights:g.children.list.filter(c=>c.getData('ambientLight')&&c.visible).length,
        particles:g.children.list.filter(c=>c.type==='ParticleEmitter').reduce((n,c)=>n+c.alive.length,0)};
    });
    assert(rates.fps>23&&rates.fps<36,JSON.stringify(rates));
    assert(rates.sim>.8&&rates.sim<1.1,JSON.stringify(rates));
    assert(rates.lights<=8);assert.equal(rates.particles,0);
    await page.evaluate(()=>window.__CINDERWAKE__.startLevel(0));
    await page.waitForFunction(()=>window.oldPool.disposed);
    assert.deepEqual(await page.evaluate(()=>window.oldPool.stats.live),0);
    await page.reload();
    await page.waitForFunction(()=>window.__CINDERWAKE__);
    assert.equal(await page.evaluate(()=>window.__CINDERWAKE__.state.settings.frameRate),30);
    assert.deepEqual(errors,[]);
    console.log('PASS runtime pool reuse, lease expiry, bounded FX, shutdown, native quality controls, FPS and fixed simulation',JSON.stringify({reuse,cycles,rates}));
  }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
