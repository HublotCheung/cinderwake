// © 2026 Hublot_Cheung · Non-commercial study and collaborative development only.
const { chromium } = require('playwright-core');
const assert = require('node:assert/strict');
(async () => {
  const browser = await chromium.launch({
    executablePath: process.env.CHROME_PATH || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    headless: true, args: ['--mute-audio'],
  });
  const page = await browser.newPage({viewport:{width:1440,height:900}});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  const save=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('cinderwake.save.v2')));
  const ready=()=>page.waitForFunction(()=>{const s=window.__CINDERWAKE__.game.scene.getScene('Game');return s.scene.isActive()&&s.runView?.active&&s.player.onGround;});
  const boot=()=>page.waitForFunction(()=>document.querySelector('#boot')?.style.display==='none');
  const begin=async (seed, chapter=0)=>{
    await page.locator('[data-action="seeded"]').click();
    await page.locator('#run-seed').fill(seed);
    await page.locator('#run-chapter').selectOption(String(chapter));
    await page.locator('[data-action="beginRun"]').click();await ready();
  };
  try {
    await page.addInitScript(()=>{
      if(!localStorage.getItem('cinderwake.save.v1'))localStorage.setItem('cinderwake.save.v1',JSON.stringify({
        unlocked:4,journal:{collected:['memory:legacy'],achievements:['archivist']},settings:{music:.3},
      }));
    });
    await page.goto(process.env.GAME_URL||'http://localhost:4173/?lang=en');await boot();
    assert.equal((await save()).version,2);
    await begin('M4 lifecycle');
    await page.locator('#btn-hud-pause').click();
    assert.equal(await page.locator('[data-action="combatEquip"][data-id="maul"]').count(),0,'locked weapon cannot be selected');
    await page.locator('.btn[data-action="resume"]').click();
    // Arrange a controlled combat/persistence fixture, then use native menus.
    await page.evaluate(()=>{
      const s=window.__CINDERWAKE__.game.scene.getScene('Game');
      s.player.combat.scrolls.ember=3;s.player.combat.scrolls.order=['ember','ember','ember'];
      s.player.combat.mutations=['tempo'];s.hp=2;s.attackAmmo=7;s.shieldTime=5;
      s.player.setPosition(240,256);s.player.body.setVelocity(0,0);
      s.runView.sync(true);
    });
    await page.locator('#btn-hud-pause').click();
    const before=(await save()).runState;
    await page.reload();await boot();
    await page.locator('[data-action="resumeRun"]').click();await ready();
    const resumed=await page.evaluate(()=>{
      const s=window.__CINDERWAKE__.game.scene.getScene('Game');
      return {hp:s.hp,x:s.player.x,scrolls:s.player.combat.scrolls,mutations:s.player.combat.mutations,ammo:s.attackAmmo};
    });
    assert.equal(resumed.hp,2);assert.equal(resumed.ammo,7);assert.equal(resumed.scrolls.ember,3);assert.deepEqual(resumed.mutations,['tempo']);
    assert(Math.abs(resumed.x-before.scenes['0:main'].position.x)<3);
    console.log('PASS v1 migration, inventory gating and refresh resume of location/HP/build/powers');
    // Kill actual enemy entities, then take lethal damage through the scene pipeline.
    await page.evaluate(()=>{
      const s=window.__CINDERWAKE__.game.scene.getScene('Game');
      for(const e of s.enemies.filter(e=>e.alive)) s.defeatEnemy(e,false,{amount:999,sourceX:s.player.x,sourceY:s.player.y});
      s.shards=100;s.shieldTime=0;s.player.invuln=0;s.hp=1;s.hurt(2,s.player.x+20);
    });
    await page.locator('.settlement-panel').waitFor();
    const settled=await save();
    assert.equal(settled.runState,null);assert(settled.lastSettlement.kills>0);assert(settled.metaProgression.ember>=20);
    assert(settled.journal.collected.includes('memory:legacy'));assert(settled.journal.achievements.includes('archivist'));
    const funds=settled.metaProgression.ember;
    await page.locator('[data-action="furnace"]').click();
    await page.locator('[data-action="purchase"][data-id="maul"]').click();
    const purchased=await save();assert.equal(purchased.metaProgression.ember,funds-12);
    assert(purchased.metaProgression.unlockPool.includes('maul'));
    assert(await page.locator('[data-action="purchase"][data-id="maul"]').isDisabled());
    await begin('M4 unlock drop');
    assert.equal((await save()).runState.build.scrolls.ember,0);
    assert.equal((await save()).runState.build.mutations.length,0);
    await page.evaluate(()=>{
      const s=window.__CINDERWAKE__.game.scene.getScene('Game');
      const cache=s.crateGroup.getChildren().find(c=>c.getData('weaponCache'));
      window.cacheId=cache.getData('spawnId');
      // Pick the middle of three eligible weapons: the newly unlocked maul.
      s.rng.next=()=>.5;
      s.breakCrate(cache);
      s.runView.sync(true);
    });
    assert((await save()).runState.inventory.includes('maul'));
    await page.locator('#btn-hud-pause').click();
    assert.equal(await page.locator('[data-action="combatEquip"][data-id="maul"]').count(),1);
    await page.locator('[data-action="combatEquip"][data-id="maul"]').click();
    const cacheId=await page.evaluate(()=>window.cacheId);
    await page.reload();await boot();await page.locator('[data-action="resumeRun"]').click();await ready();
    assert(await page.evaluate(id=>{
      const s=window.__CINDERWAKE__.game.scene.getScene('Game');
      return s.player.combat.loadout.primary==='maul'&&!s.crateGroup.getChildren().some(c=>c.getData('spawnId')===id);
    },cacheId));
    console.log('PASS death settlement, permanent records, furnace purchase, new-run reset and persisted weapon cache consumption');
    // Complete a controlled boss fixture and progress through the real results action.
    await page.evaluate(()=>{
      const s=window.__CINDERWAKE__.game.scene.getScene('Game');
      s.player.combat.scrolls.echo=2;s.player.combat.scrolls.order=['echo','echo'];
      s.attackAmmo=5;s.shieldTime=8;s.emitBoss(true);s.bossDefeated=true;s.sealRecovered=true;s.completeLevel();
    });
    await page.locator('[data-action="nextLevel"]').click();await ready();
    const next=await save();
    assert.equal(next.runState.chapter,1);assert.equal(next.runState.seed,'M4 unlock drop');
    assert.equal(next.runState.build.scrolls.echo,2);assert.equal(next.runState.build.loadout.primary,'maul');
    assert.equal(next.runState.temporary.ammo,0);assert.equal(next.runState.temporary.shield,0);
    console.log('PASS native next-chapter action preserves seed/build/inventory and resets temporary powers');
    await page.locator('#btn-hud-pause').click();await page.locator('[data-action="quit"]').click();
    await begin('Final settlement',3);
    await page.evaluate(()=>{
      const s=window.__CINDERWAKE__.game.scene.getScene('Game');
      s.emitBoss(true);s.bossDefeated=true;s.sealRecovered=true;s.completeLevel();
    });
    await page.locator('.settlement-panel').waitFor();
    assert.equal((await save()).runState,null);assert((await save()).lastSettlement.cleared);
    await page.locator('[data-action="furnace"]').click();
    await page.locator('[data-action="purchase"][data-kind="flask"]').click();
    assert.equal((await save()).metaProgression.flaskLevel,1);
    console.log('PASS final victory settlement opens a usable furnace');
    assert.deepEqual(errors,[]);
  } finally {await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
