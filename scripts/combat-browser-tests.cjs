// © 2026 Hublot_Cheung · Non-commercial study and collaborative development only.
const {chromium}=require('playwright-core');
const assert=require('node:assert/strict');
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true,args:['--mute-audio']});
  const page=await browser.newPage({viewport:{width:1440,height:900},hasTouch:true});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  try {
    await page.addInitScript(()=>{
      localStorage.setItem('cinderwake.save.v1',JSON.stringify({settings:{touchMode:'on'}}));
      window.qaPad=null;
      Object.defineProperty(navigator,'getGamepads',{configurable:true,value:()=>[window.qaPad]});
    });
    await page.goto(process.env.GAME_URL||'http://localhost:4173/?lang=en');
    await page.waitForFunction(()=>document.querySelector('#boot')?.style.display==='none');
    await page.evaluate(()=>window.__CINDERWAKE__.startLevel(0));
    await page.waitForFunction(()=>window.__CINDERWAKE__.game.scene.getScene('Game').player?.onGround);
    await page.locator('.act-card-layer.is-active').waitFor({state:'detached'});
    await page.evaluate(()=>{
      const g=window.__CINDERWAKE__.game.scene.getScene('Game'),p=g.player;
      p.setPosition(100,224);p.facing=1;p.invuln=99;
      const e=g.enemies.find(e=>e.kind==='crawler');
      e.hp=10;e.body.reset(136,224);e.body.setVelocity(0,0);
      e.update=()=>{e.body.setVelocity(0,0);return {fire:false};};
      window.targetEnemy=e;
      window.combatFrames=[];
      g.events.on('postupdate',()=>{
        const entry={elapsed:g.elapsed,clock:g.time.now,x:e.sprite.x,scale:g.time.timeScale};
        window.combatFrames.push(entry);
        if(window.combatFrames.length>200)window.combatFrames.shift();
      });
    });
    await page.keyboard.press('j');
    await page.waitForFunction(()=>window.targetEnemy.hp===9);
    await page.waitForFunction(()=>window.__CINDERWAKE__.game.scene.getScene('Game').player.combat.attack.fsm.state==='idle');
    assert.equal(await page.evaluate(()=>window.targetEnemy.hp),9,'one target hit once per swing');
    assert(await page.evaluate(()=>window.combatFrames.some((f,i,a)=>i>0&&f.scale===0&&a[i-1].scale===0&&f.elapsed===a[i-1].elapsed&&f.x===a[i-1].x)),'hitstop pauses simulation and enemy motion');
    console.log('PASS starting melee, windup/active/recovery, one hit per swing, real global hitstop');
    await page.evaluate(()=>{
      const g=window.__CINDERWAKE__.game.scene.getScene('Game');
      g.hp=1;window.targetEnemy.body.reset(136,224);
    });
    await page.keyboard.press('j');
    await page.waitForFunction(()=>window.targetEnemy.hp===7);
    await page.waitForFunction(()=>window.__CINDERWAKE__.game.scene.getScene('Game').player.combat.attack.fsm.state==='idle');
    console.log('PASS low-health critical deals double damage');
    await page.evaluate(()=>{
      const g=window.__CINDERWAKE__.game.scene.getScene('Game');
      window.__CINDERWAKE__.state.settings.reducedMotion=true;
      g.hp=g.maxHp;window.targetEnemy.body.reset(136,224);window.combatFrames=[];
    });
    await page.keyboard.press('j');
    await page.waitForFunction(()=>window.targetEnemy.hp===6);
    assert(await page.evaluate(()=>window.combatFrames.every(f=>f.scale===1)),'reduced motion disables hitstop');
    assert.equal(await page.evaluate(()=>window.targetEnemy.sprite.tintFill),false);
    console.log('PASS reduced motion skips hitstop and flash');
    await page.waitForFunction(()=>window.__CINDERWAKE__.game.scene.getScene('Game').player.combat.attack.fsm.state==='idle');
    await page.evaluate(()=>{
      const g=window.__CINDERWAKE__.game.scene.getScene('Game');
      g.spawnPickup('scroll',(g.player.x-8)/16,(g.player.y-18)/16,'qa-scroll');
    });
    await page.waitForFunction(()=>window.__CINDERWAKE__.game.scene.getScene('Game').player.combat.unspentScrolls===1);
    await page.locator('#btn-hud-pause').click();
    await page.locator('[data-action="combatScroll"][data-school="echo"]').click();
    assert.equal(await page.evaluate(()=>window.__CINDERWAKE__.game.scene.getScene('Game').player.combat.scrolls.echo),1);
    await page.locator('[data-action="combatEquip"][data-id="frostbow"]').click();
    await page.locator('[data-action="combatActive"][data-slot="secondary"]').click();
    await page.locator('[data-action="combatEquip"][data-slot="charm"]').click();
    assert.equal(await page.evaluate(()=>window.__CINDERWAKE__.game.scene.getScene('Game').player.combat.charm),null);
    await page.locator('[data-action="combatEquip"][data-slot="charm"]').click();
    await page.evaluate(()=>window.targetEnemy.body.reset(300,224));
    await page.locator('[data-action="resume"].is-primary').click();
    await page.waitForFunction(()=>!window.__CINDERWAKE__.game.scene.getScene('Game').scene.isPaused());
    await page.keyboard.press('j');
    await page.waitForFunction(()=>window.__CINDERWAKE__.game.scene.getScene('Game').playerShots.getChildren().some(s=>s.getData('weapon')==='frostbow'));
    console.log('PASS actual scroll pickup, school allocation, charm and sustained ranged selection through UI');
    await page.waitForFunction(()=>window.__CINDERWAKE__.game.scene.getScene('Game').player.combat.attack.fsm.state==='idle');
    await page.keyboard.press('u');
    await page.waitForFunction(()=>{
      const p=window.__CINDERWAKE__.game.scene.getScene('Game').player;
      return p.combat.attack.remaining('flare',p.now)>0;
    });
    const cooldown=await page.evaluate(()=>window.__CINDERWAKE__.game.scene.getScene('Game').player.combat.attack.snapshotCooldowns().flare);
    await page.keyboard.press('u');
    assert.equal(await page.evaluate(()=>window.__CINDERWAKE__.game.scene.getScene('Game').player.combat.attack.snapshotCooldowns().flare),cooldown);
    await page.waitForFunction(()=>window.__CINDERWAKE__.game.scene.getScene('Game').player.combat.attack.fsm.state==='idle');
    await page.evaluate(()=>{
      window.qaPad={id:'Xbox standard',mapping:'standard',connected:true,index:0,axes:[0,0],buttons:Array.from({length:17},(_,i)=>({pressed:i===7,touched:i===7,value:i===7?1:0}))};
    });
    await page.waitForFunction(()=>{
      const p=window.__CINDERWAKE__.game.scene.getScene('Game').player;
      return p.combat.attack.remaining('nova',p.now)>0;
    });
    await page.evaluate(()=>{window.qaPad.buttons.forEach(b=>{b.pressed=false;b.value=0;});});
    await page.waitForFunction(()=>window.__CINDERWAKE__.game.scene.getScene('Game').player.combat.attack.fsm.state==='idle');
    await page.evaluate(()=>window.__CINDERWAKE__.game.scene.getScene('Game').player.combat.attack.reset());
    const client=await page.context().newCDPSession(page);
    const box=await page.locator('[data-control="skill1"]').boundingBox();assert(box);
    await client.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:box.x+box.width/2,y:box.y+box.height/2,id:1}]});
    await client.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
    await page.waitForFunction(()=>{
      const p=window.__CINDERWAKE__.game.scene.getScene('Game').player;
      return p.combat.attack.remaining('flare',p.now)>0;
    });
    console.log('PASS keyboard and trigger skills, cooldown rejection, native-touch skill');
    await page.waitForFunction(()=>window.__CINDERWAKE__.game.scene.getScene('Game').player.combat.attack.fsm.state==='idle');
    await page.evaluate(()=>{
      const g=window.__CINDERWAKE__.game.scene.getScene('Game');
      for(let i=0;i<5;i++)g.spawnPickup('scroll',(g.player.x-8)/16,(g.player.y-18)/16,`qa-build:${i}`);
    });
    await page.waitForFunction(()=>window.__CINDERWAKE__.game.scene.getScene('Game').player.combat.unspentScrolls===5);
    await page.locator('#btn-hud-pause').click();
    for(const school of ['echo','ember','ember','bulwark','bulwark'])
      await page.locator(`[data-action="combatScroll"][data-school="${school}"]`).click();
    for(const id of ['reprieve','tempo','quake'])
      await page.locator(`[data-action="combatMutation"][data-id="${id}"]`).click();
    assert(await page.locator('[data-action="combatMutation"][data-id="focus"]').isDisabled());
    assert.equal(await page.evaluate(()=>window.__CINDERWAKE__.game.scene.getScene('Game').maxHp),5);
    await page.locator('[data-action="resume"].is-primary').click();
    await page.waitForFunction(()=>!window.__CINDERWAKE__.game.scene.getScene('Game').scene.isPaused());
    await page.evaluate(()=>{
      const g=window.__CINDERWAKE__.game.scene.getScene('Game');
      g.hp=1;g.player.invuln=0;g.player.combat.attack.reset();
    });
    await page.keyboard.press('f');
    await page.evaluate(()=>{
      const g=window.__CINDERWAKE__.game.scene.getScene('Game'),p=g.player;
      const shot=g.physics.add.sprite(p.x,p.body.center.y,'spit');g.projectileGroup.add(shot);
      shot.body.setAllowGravity(false).setSize(12,12);window.parryShot=shot;
    });
    await page.waitForFunction(()=>window.__CINDERWAKE__.game.scene.getScene('Game').hp===2);
    console.log('PASS school HP, three mutation slots, actual parry-healing modifier');
    const before=await page.evaluate(()=>{
      const g=window.__CINDERWAKE__.game.scene.getScene('Game'),gate=g.level.passages.find(p=>p.id==='upper');
      g.player.setPosition(gate.x*16+8,(gate.y+1)*16);g.player.invuln=99;
      g.player.combat.attack.restoreCooldowns({flare:g.player.now+4000});
      return g.player.combat.buildSnapshot();
    });
    await page.keyboard.press('e');
    await page.waitForFunction(()=>{
      const g=window.__CINDERWAKE__.game.scene.getScene('Game');
      return g.area==='upper'&&!g.travelling&&g.player;
    });
    assert.deepEqual(await page.evaluate(()=>window.__CINDERWAKE__.game.scene.getScene('Game').player.combat.buildSnapshot()),before);
    console.log('PASS real passage preserves loadout, scroll acquisition order, mutations and cooldown state');
    assert.deepEqual(errors,[]);
  } catch(error) {
    console.error(await page.evaluate(()=>{
      const g=window.__CINDERWAKE__?.game.scene.getScene('Game');
      return {combat:g?.combatView?.snapshot(),hp:g?.hp,paused:g?.scene.isPaused(),dead:g?.dead,
        target:window.targetEnemy?.hp,input:g?.pendingInput,errors:document.querySelector('.screen')?.className};
    }));throw error;
  } finally {await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
