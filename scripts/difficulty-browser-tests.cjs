// © 2026 Hublot_Cheung · Non-commercial study and collaborative development only.
// Controlled arena positions, native keyboard defense and weapon execution.
const {chromium}=require('playwright-core');
const assert=require('node:assert/strict');
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true,args:['--mute-audio']});
  try{
    const page=await browser.newPage({viewport:{width:1440,height:900}}),errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    await page.addInitScript(()=>{if(!localStorage.getItem('cinderwake.save.v1'))localStorage.setItem('cinderwake.save.v1',JSON.stringify({unlocked:4}));});
    const boot=()=>page.waitForFunction(()=>document.querySelector('#boot')?.style.display==='none');
    await page.goto(process.env.GAME_URL||'http://localhost:4173/?lang=en&seed=Cells&cell=4');await boot();
    await page.locator('[data-action="seeded"]').click();
    assert.equal(await page.locator('#run-cell').inputValue(),'4');
    await page.locator('[data-action="beginRun"]').click();
    await page.waitForFunction(()=>window.__CINDERWAKE__.game.scene.getScene('Game').runView?.active);
    await page.locator('#btn-hud-pause').click();await page.locator('.run-label').waitFor();
    assert((await page.locator('.run-label').innerText()).includes('Ember cell: 4'));
    await page.reload();await boot();
    await page.locator('[data-action="resumeRun"]').click();
    await page.waitForFunction(()=>window.__CINDERWAKE__.game.scene.getScene('Game').runView?.active);
    assert(await page.evaluate(()=>{
      const s=window.__CINDERWAKE__.game.scene.getScene('Game'),r=JSON.parse(localStorage.getItem('cinderwake.save.v2')).runState;
      return r.difficultyCell===4&&s.runRequest.cell===4&&!s.checkpoints.length&&!s.pickups.some(p=>p.kind==='heart');
    }));
    console.log('PASS URL cell, menu selection, pause label and saved-run resume');
    for(const cell of [0,2,4])for(let chapter=0;chapter<4;chapter++){
      await page.evaluate(({chapter,cell})=>window.__CINDERWAKE__.startLevel(chapter,{mode:'seeded',seed:'Boss cells',cell}),{chapter,cell});
      await page.waitForFunction(({chapter,cell})=>{
        const s=window.__CINDERWAKE__.game.scene.getScene('Game');
        return s.scene.isActive()&&s.levelIndex===chapter&&s.boss?.brain.cell===cell;
      },{chapter,cell});
      await page.locator('.act-card-layer.is-active').waitFor({state:'detached'});
      await page.waitForFunction(()=>!window.__CINDERWAKE__.game.scene.getScene('Game').cameras.main.fadeEffect.isRunning);
      await page.evaluate(()=>{
        const s=window.__CINDERWAKE__.game.scene.getScene('Game'),b=s.boss;
        s.enemies.forEach(e=>e.retire());s.enemies=[];
        s.player.setPosition(b.sprite.x-100,b.brain.floorY);s.player.body.setVelocity(0,0);
        b.startFight();
        // Keep the boss stationary so this isolates damage/defense, not navigation.
        b.update=()=>{};s.player.invuln=0;s.hp=s.maxHp;s.shieldTime=0;
      });
      await page.keyboard.press('f');
      await page.waitForFunction(()=>Number.isFinite(window.__CINDERWAKE__.game.scene.getScene('Game').player.combat.guardPressedAt));
      await page.evaluate(()=>{
        const s=window.__CINDERWAKE__.game.scene.getScene('Game');
        s.bossShockwave(s.player.x,s.player.body.bottom);window.shot=s.projectileGroup.getChildren()[0];
      });
      await page.waitForFunction(()=>window.shot.getData('reflected'));
      assert(await page.evaluate(()=>{const s=window.__CINDERWAKE__.game.scene.getScene('Game');return s.hp===s.maxHp;}));
      await page.evaluate(()=>{const s=window.__CINDERWAKE__.game.scene.getScene('Game');s.projectileGroup.clear(true,true);s.playerShots.clear(true,true);s.player.invuln=0;});
      await page.keyboard.press('k');
      await page.waitForFunction(()=>{const p=window.__CINDERWAKE__.game.scene.getScene('Game').player;return p.combat.rollAction.phase(p.now)==='roll';});
      assert(await page.evaluate(()=>{
        const s=window.__CINDERWAKE__.game.scene.getScene('Game'),hp=s.hp;
        s.hurt(10,s.boss.sprite.x);return s.hp===hp;
      }));
      await page.waitForFunction(()=>{const p=window.__CINDERWAKE__.game.scene.getScene('Game').player;return p.combat.rollAction.phase(p.now)==='idle';});
      const result=await page.evaluate(()=>{
        const s=window.__CINDERWAKE__.game.scene.getScene('Game'),b=s.boss;
        s.projectileGroup.clear(true,true);s.playerShots.clear(true,true);
        s.bossVolley(b.sprite.x,b.sprite.y-30,3);
        const shots=s.projectileGroup.getChildren().map(p=>p.getData('damage'));
        s.projectileGroup.clear(true,true);
        s.player.setPosition(b.sprite.x-30,b.sprite.y);s.player.facing=1;
        s.player.combat.loadout.primary='cinderblade';s.player.invuln=100;
        return {max:b.maxHp,shots};
      });
      assert.equal(result.max,[12,16,18,24][chapter]*[1,1.2,1.45,1.75,2.1][cell]);
      assert.equal(result.shots.length,cell===0?3:cell===2?4:5);
      assert(result.shots.every(d=>d===[1,1.15,1.3,1.5,1.75][cell]));
      await page.keyboard.down('j');
      try {
        await page.waitForFunction(()=>window.__CINDERWAKE__.game.scene.getScene('Game').boss.dead,null,{timeout:60000});
      } catch(error) {
        console.error('BOSS MATRIX STATE',await page.evaluate(()=>{
          const s=window.__CINDERWAKE__.game.scene.getScene('Game');
          return {chapter:s.levelIndex,cell:s.runRequest.cell,hp:s.boss.hp,awake:s.boss.awake,
            player:{x:s.player.x,y:s.player.y,hp:s.hp,active:s.player.active},boss:{x:s.boss.sprite.x,y:s.boss.sprite.y},
            attack:s.player.combat.attack.fsm.state,pools:s.pools.stats};
        }),errors);throw error;
      }
      await page.keyboard.up('j');
      console.log(`PASS chapter ${chapter+1} cell ${cell}: boss HP/volley, native parry, roll and blade defeat`);
    }
    assert.deepEqual(errors,[]);
  }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exit(1);});
