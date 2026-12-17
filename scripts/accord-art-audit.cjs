// © 2026 Hublot_Cheung · Read-only runtime texture and deployment-path audit.
const {chromium} = require('playwright-core');
const fs = require('node:fs');
const assert = require('node:assert/strict');
(async () => {
  const browser = await chromium.launch({executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true});
  const page = await browser.newPage(), failures = [];
  page.on('pageerror', e => failures.push(e.message));
  page.on('response', r => {if(r.status()>=400) failures.push(`${r.status()} ${r.url()}`);});
  try {
    const base=process.env.GAME_URL || 'http://localhost:4173/';
    await page.goto(base);
    await page.waitForFunction(() => document.querySelector('#boot')?.style.display==='none');
    const manifest = JSON.parse(fs.readFileSync('public/art/cinderwake/art-manifest.json','utf8'));
    const result = await page.evaluate(assets => {
      const game = window.__CINDERWAKE__.game, problems = [];
      for (const a of assets) {
        if(!game.textures.exists(a.key)) {problems.push(`${a.key}: missing`);continue;}
        const image=game.textures.get(a.key).getSourceImage();
        if(image.width!==a.width||image.height!==a.height) problems.push(`${a.key}: size`);
        // Phaser's XHR loader uses blob: URLs; procedural fallback uses Canvas.
        if(!(image instanceof HTMLImageElement)) problems.push(`${a.key}: fallback instead of PNG`);
      }
      const image=game.textures.get('bg-sky-rust').getSourceImage();
      const canvas=document.createElement('canvas');canvas.width=image.width;canvas.height=image.height;
      canvas.getContext('2d').drawImage(image,0,0);
      const sample = (x,y)=>Array.from(canvas.getContext('2d').getImageData(x,y,1,1).data);
      return {problems,loaded:assets.length,skySamples:[sample(335,95),sample(365,95),sample(300,95)]};
    },manifest.assets);
    assert.deepEqual(failures,[]);assert.deepEqual(result.problems,[]);
    fs.writeFileSync('docs/accord-art-evidence.json',JSON.stringify({owner:'Hublot_Cheung',base,...result,failures},null,2));
    console.log(JSON.stringify(result));
  } finally {await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
