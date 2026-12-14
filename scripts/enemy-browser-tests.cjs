// © 2026 Hublot_Cheung · Non-commercial study and collaborative development only.
// Controlled encounter positions; native fixed-step AI, collisions and keyboard defense.
const {chromium}=require('playwright-core');
const assert=require('node:assert/strict');
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true,args:['--mute-audio']});
  try{
    const page=await browser.newPage({viewport:{width:1440,height:900}}),errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    await page.goto(process.env.GAME_URL||'http://localhost:4173/?lang=en');
    await page.waitForFunction(()=>document.querySelector('#boot')?.style.display==='none');
    await page.locator('[data-action="seeded"]').click();
    await page.locator('#run-seed').fill('Enemy regression');
    await page.locator('[data-action="beginRun"]').click();
    await page.waitForFunction(()=>window.__CINDERWAKE__.game.scene.getScene('Game').player?.onGround);
    await page.locator('.act-card-layer.is-active').waitFor({state:'detached'});
    await page.waitForFunction(()=>!window.__CINDERWAKE__.game.scene.getScene('Game').cameras.main.fadeEffect.isRunning);
    await page.evaluate(()=>{
      const s=window.__CINDERWAKE__.game.scene.getScene('Game');
      window.Enemy=s.enemies[0].constructor;
      s.enemies.forEach(e=>e.retire());s.enemies=[];
    });
    const spawn=async kind=>page.evaluate(kind=>{
      const s=window.__CINDERWAKE__.game.scene.getScene('Game');
      s.enemies.forEach(e=>{if(e.alive)e.retire();});s.enemies=[];
      s.player.setPosition(100,256);s.player.facing=1;s.hp=s.maxHp;s.shieldTime=0;s.player.invuln=0;
      s.projectileGroup.clear(true,true);s.playerShots.clear(true,true);
      const e=new window.Enemy(s,s.enemyGroup,kind,0,8,15,()=>.5);
      e.brain.shootTimer=0;s.enemies.push(e);window.enemy=e;
    },kind);
    await spawn('shield');
    await page.evaluate(()=>window.enemy.configure({...window.enemy.config,ward:true},['ward']));
    await page.waitForFunction(()=>window.enemy.brain.fsm.state==='windup');
    assert(await page.evaluate(()=>window.enemy.cue.commandBuffer.length>0));
    await page.screenshot({path:'/tmp/cinderwake-m5-enemy.png'});
    assert(await page.evaluate(()=>{
      const s=window.__CINDERWAKE__.game.scene.getScene('Game'),e=window.enemy,hp=e.hp;
      s.defeatEnemy(e,false,{amount:100,sourceX:s.player.x,sourceY:s.player.y});
      return e.hp===hp && e.shielded;
    }));
    await page.waitForFunction(()=>window.enemy.brain.fsm.state==='active');
    await page.keyboard.press('f');
    await page.waitForFunction(()=>window.enemy.brain.fsm.state==='stun');
    assert(await page.evaluate(()=>!window.enemy.shielded));
    console.log('PASS native ward warning, damage immunity, keyboard parry and shield break');
    await spawn('bomber');
    await page.waitForFunction(()=>window.enemy.brain.fsm.state==='windup');
    await page.keyboard.down('a');
    await page.waitForFunction(()=>!window.enemy.alive);
    await page.keyboard.up('a');
    assert(await page.evaluate(()=>{const s=window.__CINDERWAKE__.game.scene.getScene('Game');return s.hp===s.maxHp;}));
    console.log('PASS visible blast warning, native movement evasion and self-destruction');
    await spawn('bomber');
    await page.evaluate(()=>window.enemy.configure({...window.enemy.config,ward:true},['ward']));
    await page.waitForFunction(()=>window.enemy.brain.fsm.state==='windup'&&window.enemy.brain.attackTime>.75);
    const lastParry=await page.evaluate(()=>window.__CINDERWAKE__.game.scene.getScene('Game').player.combat.lastParryAt);
    await page.keyboard.press('f');
    await page.waitForFunction(()=>!window.enemy.alive);
    assert(await page.evaluate(last=>{
      const s=window.__CINDERWAKE__.game.scene.getScene('Game');
      return s.hp===s.maxHp && s.player.combat.lastParryAt>last;
    },lastParry));
    console.log('PASS warded explosion supports a timed native parry');
    await spawn('spiker');
    await page.waitForFunction(()=>window.enemy.brain.fsm.state==='windup');
    const target=await page.evaluate(()=>window.enemy.brain.targetX);
    await page.keyboard.down('d');
    await page.waitForFunction(()=>window.enemy.brain.fsm.state==='active');
    await page.keyboard.up('d');
    assert.equal(await page.evaluate(()=>window.enemy.brain.targetX),target);
    assert(await page.evaluate(()=>{const s=window.__CINDERWAKE__.game.scene.getScene('Game');return s.hp===s.maxHp;}));
    console.log('PASS locked ground-spike target and native movement evasion');
    await spawn('summoner');
    await page.waitForFunction(()=>window.enemy.children.length===1);
    assert(await page.evaluate(()=>{
      const s=window.__CINDERWAKE__.game.scene.getScene('Game'),e=window.enemy;
      const child=e.children[0],shards=s.shards,kills=s.runView.run?.kills;
      e.summon(()=>.5);const limited=e.summon(()=>.5)===null;
      s.defeatEnemy(child,false,{amount:100,sourceX:s.player.x,sourceY:s.player.y});
      return limited&&!child.alive&&s.shards===shards&&s.runView.run?.kills===kills;
    }));
    console.log('PASS native summon, two-child cap and no reward farming');
    await spawn('shield');
    assert(await page.evaluate(()=>{
      const s=window.__CINDERWAKE__.game.scene.getScene('Game'),e=window.enemy,hp=e.hp;
      s.defeatEnemy(e,false,{amount:1,sourceX:s.player.x,sourceY:s.player.y});
      if(e.hp!==hp)return false;
      e.configure({...e.config,hp:8,thorns:.5,dropMultiplier:2},['thorns','bounty']);
      const playerHp=s.hp,shards=s.shards;
      s.defeatEnemy(e,false,{amount:3,sourceX:s.player.x,sourceY:s.player.y});
      const broken=!e.shielded&&e.hp===5&&s.hp===playerHp-.5;
      s.defeatEnemy(e,false,{amount:100,sourceX:s.player.x,sourceY:s.player.y});
      return broken&&!e.alive&&s.shards-shards===2;
    }));
    console.log('PASS ordinary armor heavy break, thorn retaliation and doubled bounty');
    assert.deepEqual(errors,[]);
  }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exit(1);});
