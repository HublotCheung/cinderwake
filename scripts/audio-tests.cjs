// © 2026 Hublot_Cheung · Web Audio routing regression. Non-commercial use only.
const { chromium } = require('playwright-core');
const assert = require('node:assert/strict');
(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: true });
  const page = await browser.newPage();
  try {
    await page.addInitScript(() => {
      window.audioEdges = new Map();
      const connect = AudioNode.prototype.connect, disconnect = AudioNode.prototype.disconnect;
      AudioNode.prototype.connect = function(destination, ...args) {
        if (!window.audioEdges.has(this)) window.audioEdges.set(this, new Set());
        window.audioEdges.get(this).add(destination);
        return connect.call(this, destination, ...args);
      };
      AudioNode.prototype.disconnect = function(...args) {
        if (!args.length) window.audioEdges.get(this)?.clear();
        else window.audioEdges.get(this)?.delete(args[0]);
        return disconnect.apply(this, args);
      };
    });
    await page.goto(process.env.GAME_URL || 'http://localhost:4173/');
    await page.waitForFunction(() => document.querySelector('#boot')?.style.display === 'none');
    await page.keyboard.press('Shift');
    const result = await page.evaluate(() => {
      const a = window.__CINDERWAKE__.audio, edges = window.audioEdges;
      const reaches = (node, target, omit, visited = new Set()) => {
        if (node === omit || visited.has(node)) return false;
        if (node === target) return true;
        visited.add(node);
        return [...(edges.get(node) ?? [])].some(next => reaches(next, target, omit, visited));
      };
      const oldBuses = [], tracks = [];
      for (const name of ['rust', 'rail', 'marsh', 'spire', 'title', 'ending', 'rust']) {
        a.playMusic(name); a.schedule();
        tracks.push(a.currentTrack);
        if (oldBuses.some(node => reaches(node, a.master))) throw Error('Old music remains audible');
        if (!reaches(a.musicReverb, a.musicBus)) throw Error('Music wet route missing');
        if (reaches(a.musicReverb, a.master, a.musicBus)) throw Error('Wet music bypasses music volume');
        if (reaches(a.reverb, a.master, a.sfxBus)) throw Error('SFX reverb bypasses SFX volume');
        oldBuses.push(a.trackGain);
      }
      a.setMuted(true); a.setMusicVolume(0); a.setSfxVolume(0);
      a.stopMusic();
      if (a.timer !== null || oldBuses.some(node => reaches(node, a.master))) throw Error('Stop leaves music graph active');
      return { tracks, oldBusesDisconnected: oldBuses.length, musicWetIsolated: true, sfxWetIsolated: true };
    });
    assert.equal(result.oldBusesDisconnected, 7);
    console.log('PASS rapid track switching / one scheduler / all old routes disconnected / independent wet volume', result);
  } finally { await browser.close(); }
})().catch(e => { console.error(e); process.exitCode = 1; });
