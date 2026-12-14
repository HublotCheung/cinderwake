// © 2026 Hublot_Cheung · Non-commercial study and collaborative development only.
const {chromium}=require('playwright-core');
const assert=require('node:assert/strict');
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true,args:['--mute-audio']});
  try{
    const page=await browser.newPage({viewport:{width:1440,height:900}}),errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    const boot=()=>page.waitForFunction(()=>document.querySelector('#boot')?.style.display==='none');
    const ready=async()=>{
      await page.waitForFunction(()=>window.__CINDERWAKE__.game.scene.getScene('Game').runView?.curse);
      await page.locator('.act-card-layer.is-active').waitFor({state:'detached'});
      await page.waitForFunction(()=>!window.__CINDERWAKE__.game.scene.getScene('Game').cameras.main.fadeEffect.isRunning);
    };
    const begin=async seed=>{
      await page.evaluate(seed=>window.__CINDERWAKE__.startLevel(0,{mode:'seeded',seed,cell:0}),seed);
      await ready();
      await page.evaluate(()=>{
        const s=window.__CINDERWAKE__.game.scene.getScene('Game'),c=s.runView.curse.sprite;
        s.player.setPosition(c.x,c.y);s.player.body.setVelocity(0,0);s.player.invuln=100;
      });
      await page.waitForFunction(()=>window.__CINDERWAKE__.game.scene.getScene('Game').runView.curse.hint.visible);
      await page.keyboard.press('e');
      await page.waitForFunction(()=>window.__CINDERWAKE__.game.scene.getScene('Game').runView.curse.challenge?.data.phase==='active');
    };
    const kill=async count=>page.evaluate(count=>{
      const s=window.__CINDERWAKE__.game.scene.getScene('Game');
      const targets=s.enemies.filter(e=>e.alive&&e.spawnId?.includes(':foe:')).slice(0,count);
      if(targets.length!==count)throw new Error(`Missing challenge guards: ${targets.length}/${count}`);
      for(const e of targets){
        e.breakShield();e.config.thorns=0;
        s.defeatEnemy(e,false,{amount:999,sourceX:s.player.x,sourceY:s.player.y});
      }
    },count);
    const save=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('cinderwake.save.v2')));
    await page.goto(process.env.GAME_URL||'http://localhost:4173/?lang=en');await boot();
    await begin('Curse success');await kill(1);
    await page.locator('#btn-hud-pause').click();
    const pending=(await save()).runState.curse;
    assert.equal(pending.kills,1);
    await page.reload();await boot();await page.locator('[data-action="resumeRun"]').click();await ready();
    assert(await page.evaluate(until=>{
      const s=window.__CINDERWAKE__.game.scene.getScene('Game'),c=s.runView.curse;
      s.player.invuln=100;
      return !c.sprite&&c.challenge.data.kills===1&&c.challenge.data.until===until&&
        s.enemies.filter(e=>e.spawnId?.includes(':foe:')).length===2;
    },pending.until));
    await page.screenshot({path:'/tmp/cinderwake-curse-active.png'});
    await kill(2);
    await page.waitForFunction(()=>window.__CINDERWAKE__.game.scene.getScene('Game').runView.curse.challenge.data.phase==='claimed');
    assert.equal((await save()).runState.build.unspentScrolls,2);
    await page.reload();await boot();await page.locator('[data-action="resumeRun"]').click();await ready();
    assert.equal((await save()).runState.build.unspentScrolls,2);
    console.log('PASS explicit native acceptance, saved kills/deadline, success reward and no reload duplication');
    await begin('Curse hit');
    await page.keyboard.press('k');
    await page.waitForFunction(()=>{const p=window.__CINDERWAKE__.game.scene.getScene('Game').player;return p.combat.rollAction.phase(p.now)==='roll';});
    assert(await page.evaluate(()=>{
      const s=window.__CINDERWAKE__.game.scene.getScene('Game'),hp=s.hp;s.hurt(.1,s.player.x+20);
      return !s.dead&&s.hp===hp&&s.runView.curse.challenge.data.phase==='active';
    }));
    await page.waitForFunction(()=>{const p=window.__CINDERWAKE__.game.scene.getScene('Game').player;return p.combat.rollAction.phase(p.now)==='idle';});
    await page.evaluate(()=>{const s=window.__CINDERWAKE__.game.scene.getScene('Game');s.player.invuln=0;s.hurt(.1,s.player.x+20);});
    await page.locator('.settlement-panel').waitFor();
    assert.equal((await save()).runState,null);
    console.log('PASS roll blocks cursed damage; first effective hit ends run without reward');
    await begin('Curse timeout');
    await page.evaluate(()=>{
      const s=window.__CINDERWAKE__.game.scene.getScene('Game');s.runView.curse.challenge.data.until=s.elapsed;
    });
    await page.waitForFunction(()=>window.__CINDERWAKE__.game.scene.getScene('Game').runView.curse.challenge.data.phase==='failed');
    await kill(3);
    assert(await page.evaluate(()=>{const s=window.__CINDERWAKE__.game.scene.getScene('Game');return !s.dead&&s.player.combat.unspentScrolls===0;}));
    assert.equal((await save()).runState.curse.phase,'failed');
    console.log('PASS deadline cancels reward and later kills do not reopen challenge');
    assert.deepEqual(errors,[]);
  }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exit(1);});
