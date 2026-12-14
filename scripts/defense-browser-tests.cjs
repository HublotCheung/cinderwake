// © 2026 Hublot_Cheung · Non-commercial study and collaborative development only.
// Controlled positions and collision fixtures, real keyboard/pad/touch action edges.
const {chromium}=require('playwright-core');
const assert=require('node:assert/strict');
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true,args:['--mute-audio']});
  const page=await browser.newPage({viewport:{width:1440,height:900},hasTouch:true});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  try{
    await page.addInitScript(()=>{
      localStorage.setItem('cinderwake.save.v1',JSON.stringify({settings:{touchMode:'on'}}));
      window.qaPad=null;
      Object.defineProperty(navigator,'getGamepads',{configurable:true,value:()=>[window.qaPad]});
    });
    await page.goto(process.env.GAME_URL||'http://localhost:4173/');
    await page.waitForFunction(()=>document.querySelector('#boot')?.style.display==='none');
    await page.evaluate(()=>window.__CINDERWAKE__.startLevel(0));
    await page.waitForFunction(()=>window.__CINDERWAKE__.game.scene.getScene('Game').player?.onGround);
    await page.locator('.act-card-layer.is-active').waitFor({state:'detached'});
    const reset=async()=>page.evaluate(()=>{
      const g=window.__CINDERWAKE__.game.scene.getScene('Game');
      g.player.setPosition(100,224);g.player.body.setVelocity(0,0);g.player.facing=1;g.hp=g.maxHp;g.shieldTime=0;
      g.projectileGroup.clear(true,true);g.playerShots.clear(true,true);
      window.rollStart=g.player.x;
    });
    const rolling=async()=>page.waitForFunction(()=>{
      const p=window.__CINDERWAKE__.game.scene.getScene('Game').player;
      return p.combat.rollAction.phase(p.now)==='roll';
    });
    await reset();await page.keyboard.down('k');await rolling();
    const first=await page.evaluate(()=>{
      const g=window.__CINDERWAKE__.game.scene.getScene('Game'),p=g.player;
      const shot=g.physics.add.sprite(p.x,p.body.center.y,'fx-ember');
      g.projectileGroup.add(shot);shot.body.setAllowGravity(false).setSize(12,12);
      window.qaShot=shot;
      return {until:p.combat.rollAction.iframeUntil(),hp:g.hp};
    });
    await page.waitForFunction(()=>!window.qaShot.active);
    assert.equal(await page.evaluate(()=>window.__CINDERWAKE__.game.scene.getScene('Game').hp),first.hp);
    await page.keyboard.press('l');
    assert.equal(await page.evaluate(()=>window.__CINDERWAKE__.game.scene.getScene('Game').player.combat.rollAction.iframeUntil()),first.until);
    await page.waitForFunction(()=>{
      const p=window.__CINDERWAKE__.game.scene.getScene('Game').player;
      return p.combat.rollAction.phase(p.now)==='idle';
    });
    const displacement=await page.evaluate(()=>{
      const g=window.__CINDERWAKE__.game.scene.getScene('Game'),p=g.player;
      const d=p.x-window.rollStart;g.hurt(1,p.x+20);
      return {d,hp:g.hp,source:p.combat.iframes.current(p.now)};
    });
    assert(Math.abs(displacement.d-72.8)<2,JSON.stringify(displacement));
    assert.equal(displacement.hp,first.hp-1);assert.equal(displacement.source,'hurt');
    await page.keyboard.up('k');
    console.log('PASS real roll distance, hostile projectile immunity, cooldown and post-window damage');
    await reset();
    await page.evaluate(()=>{
      const g=window.__CINDERWAKE__.game.scene.getScene('Game');
      const e=g.enemies.find(e=>e.kind==='crawler');
      e.body.reset(130,224);e.body.setVelocity(0,0);
      const update=e.update.bind(e);e.update=()=>({fire:false});
      window.restoreEnemy=()=>{e.update=update;e.body.reset(e.baseX,e.baseY);};
    });
    await page.keyboard.press('l');await rolling();
    await page.waitForFunction(()=>window.__CINDERWAKE__.game.scene.getScene('Game').player.x>153);
    assert.equal(await page.evaluate(()=>{const g=window.__CINDERWAKE__.game.scene.getScene('Game');return g.hp===g.maxHp;}),true);
    await page.evaluate(()=>window.restoreEnemy());
    console.log('PASS roll passes through a live enemy without contact damage');
    await reset();await page.keyboard.press('f');
    await page.waitForFunction(()=>Number.isFinite(window.__CINDERWAKE__.game.scene.getScene('Game').player.combat.guardPressedAt));
    await page.evaluate(()=>{
      const g=window.__CINDERWAKE__.game.scene.getScene('Game'),p=g.player;
      const shot=g.physics.add.sprite(p.x,p.body.center.y,'fx-ember');
      g.projectileGroup.add(shot);shot.body.setAllowGravity(false).setVelocityX(-100).setSize(8,8);
      window.qaShot=shot;
    });
    await page.waitForFunction(()=>window.qaShot.getData('reflected'));
    assert(await page.evaluate(()=>{
      const g=window.__CINDERWAKE__.game.scene.getScene('Game');
      return g.hp===g.maxHp&&g.playerShots.contains(window.qaShot)&&!g.projectileGroup.contains(window.qaShot)&&window.qaShot.body.velocity.x>0;
    }));
    console.log('PASS timely keyboard guard reflects projectile into the friendly collision group');
    await reset();await page.keyboard.press('f');
    await page.waitForFunction(()=>Number.isFinite(window.__CINDERWAKE__.game.scene.getScene('Game').player.combat.guardPressedAt));
    await page.evaluate(()=>{
      const g=window.__CINDERWAKE__.game.scene.getScene('Game'),e=g.enemies.find(e=>e.kind==='guardian');
      e.brain.fsm.send('windup');e.brain.fsm.send('active');
      e.body.reset(g.player.x,g.player.y);e.brain.attackTime=.43;window.qaGuardian=e;
    });
    await page.waitForFunction(()=>window.qaGuardian.brain.fsm.state==='stun');
    await page.waitForFunction(()=>{
      const p=window.__CINDERWAKE__.game.scene.getScene('Game').player;
      return p.now-p.combat.lastParryAt>=700;
    });
    assert(await page.evaluate(()=>{
      const g=window.__CINDERWAKE__.game.scene.getScene('Game');
      return g.hp===g.maxHp&&window.qaGuardian.body.velocity.x===0&&window.qaGuardian.brain.fsm.state==='stun';
    }));
    console.log('PASS guardian lunge is parried and the enemy enters stationary stun');
    await reset();await page.evaluate(()=>{
      const g=window.__CINDERWAKE__.game.scene.getScene('Game');g.player.combat.charm=null;
      window.qaGuardian.body.reset(window.qaGuardian.baseX,window.qaGuardian.baseY);
    });
    await page.keyboard.press('f');
    await page.waitForFunction(()=>Number.isFinite(window.__CINDERWAKE__.game.scene.getScene('Game').player.combat.guardPressedAt));
    await page.evaluate(()=>{
      const g=window.__CINDERWAKE__.game.scene.getScene('Game'),p=g.player;
      const shot=g.physics.add.sprite(p.x,p.body.center.y,'fx-ember');
      g.projectileGroup.add(shot);shot.body.setAllowGravity(false);window.qaShot=shot;
    });
    await page.waitForFunction(()=>!window.qaShot.active);
    assert(await page.evaluate(()=>{const g=window.__CINDERWAKE__.game.scene.getScene('Game');return g.hp===g.maxHp-1;}));
    console.log('PASS guard without lantern charm takes normal damage');
    await reset();
    await page.evaluate(()=>{
      window.qaPad={id:'Xbox QA',index:0,connected:true,axes:[0,0,0,0],buttons:Array.from({length:17},(_,i)=>({pressed:i===1,value:i===1?1:0}))};
    });
    await rolling();
    await page.evaluate(()=>window.qaPad.buttons.forEach(b=>{b.pressed=false;b.value=0;}));
    console.log('PASS standard gamepad east button rolls');
    await reset();await page.evaluate(()=>{window.qaPad.buttons[4].pressed=true;window.qaPad.buttons[4].value=1;});
    await page.waitForFunction(()=>Number.isFinite(window.__CINDERWAKE__.game.scene.getScene('Game').player.combat.guardPressedAt));
    await page.evaluate(()=>window.qaPad.buttons.forEach(b=>{b.pressed=false;b.value=0;}));
    console.log('PASS standard gamepad left bumper guards');
    await reset();await page.locator('[data-control="roll"]').tap();await rolling();
    await reset();await page.locator('[data-control="guard"]').tap();
    await page.waitForFunction(()=>Number.isFinite(window.__CINDERWAKE__.game.scene.getScene('Game').player.combat.guardPressedAt));
    console.log('PASS native touch roll and guard buttons');
    assert.deepEqual(errors,[]);
  } finally {await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
