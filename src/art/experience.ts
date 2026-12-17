// © 2026 Hublot_Cheung · Original pixel art. Non-commercial study only.
import type Phaser from 'phaser';
import { WEAPONS } from '../combat/loadout';
import { MUTATIONS } from '../combat/modifiers';

/** Procedural UI fallbacks and authored world props; held PNGs load separately. */
export function bakeExperience(scene: Phaser.Scene): void {
  const paint = (key: string, draw: (c: CanvasRenderingContext2D) => void, w = 32, h = 32) => {
    if (scene.textures.exists(key)) return;
    const canvas = document.createElement('canvas'); canvas.width = w; canvas.height = h;
    const c = canvas.getContext('2d')!; draw(c); scene.textures.addCanvas(key, canvas);
  };
  for (const w of WEAPONS) paint(`equipment-${w.id}`, c => {
    const color = w.school === 'ember' ? '#f6ad70' : w.school === 'echo' ? '#c79be9' : '#a6d7c0';
    c.fillStyle = '#392d36'; c.fillRect(13, 20, 5, 10);
    c.fillStyle = '#b68b65'; c.fillRect(15, 14, 2, 15);
    c.fillStyle = color;
    switch (w.id) {
      case 'maul': c.fillRect(6, 4, 22, 12); c.fillStyle = '#faf0bf'; c.fillRect(7, 5, 3, 10); break;
      case 'frostbow': c.strokeStyle = color; c.lineWidth = 3; c.beginPath(); c.arc(13, 16, 12, -1.3, 1.3); c.stroke(); c.lineWidth = 1; c.beginPath(); c.moveTo(16, 4); c.lineTo(16, 28); c.stroke(); break;
      case 'rotorb': case 'nova': c.beginPath(); c.arc(16, 12, 9, 0, Math.PI * 2); c.fill(); c.fillStyle = '#392d36'; c.fillRect(12, 8, 8, 8); break;
      case 'emberwand': case 'flare': c.fillRect(12, 6, 9, 10); c.fillRect(15, 2, 4, 5); c.fillStyle = '#fff0bd'; c.fillRect(15, 8, 3, 5); break;
      case 'thorn': c.fillRect(15, 5, 3, 18); c.fillRect(10, 8, 6, 3); c.fillRect(17, 13, 7, 3); break;
      default: c.fillRect(13, 3, 6, 19); c.fillRect(9, 21, 14, 3); c.fillStyle = '#fff0bd'; c.fillRect(14, 4, 2, 16);
    }
  });
  paint('accord-scroll', c => {
    c.fillStyle = '#4c3441'; c.fillRect(4, 3, 23, 27);
    c.fillStyle = '#efdbab'; c.fillRect(6, 4, 19, 24);
    c.fillStyle = '#ab805d'; c.fillRect(3, 3, 25, 3); c.fillRect(3, 27, 25, 3);
    ['#db795f', '#b08bd6', '#80b7a0'].forEach((color, i) => {
      c.fillStyle = color; c.fillRect(10 + i * 5, 10, 3, 9 + i * 2);
    });
    c.fillStyle = '#4c3441'; c.fillRect(13, 22, 7, 3);
  });
  for (const [i, m] of MUTATIONS.entries()) paint(`mutation-${m.id}`, c => {
    c.fillStyle = '#29313c'; c.fillRect(3,3,26,26);
    c.strokeStyle = m.school === 'ember' ? '#f6ad70' : m.school === 'echo' ? '#c79be9' : '#a6d7c0';
    c.lineWidth = 2; c.beginPath(); c.arc(16,16,11,0,Math.PI*2); c.stroke();
    for(let n=0;n<i+3;n++) {const a=n*Math.PI*2/(i+3); c.beginPath(); c.moveTo(16,16); c.lineTo(16+Math.cos(a)*8,16+Math.sin(a)*8); c.stroke();}
  });
  for (const cursed of [false,true]) paint(cursed ? 'accord-curse' : 'accord-cache', c => {
    c.fillStyle='#172530'; c.fillRect(2,9,28,21);
    c.fillStyle=cursed?'#9471bc':'#7dbdb3'; c.fillRect(2,6,28,8); c.fillRect(2,25,28,4);
    c.fillStyle='#d1bc87'; c.fillRect(5,7,3,22); c.fillRect(24,7,3,22);
    c.fillStyle=cursed?'#f7bbcf':'#e8efc8'; c.fillRect(13,12,7,8);
    c.fillStyle='#233542'; c.fillRect(15,14,3,3);
    if(cursed){ c.fillStyle='#cb8daf'; c.fillRect(8,2,3,6); c.fillRect(22,2,3,6); }
  });
  // Copper courier cases: crossed lock, lit lantern, open lid. Shapes also
  // distinguish states for players who cannot distinguish amber and green.
  for (const status of ['locked', 'ready', 'claimed']) paint(`route-cache-${status}`, c => {
    const opened = status === 'claimed';
    c.fillStyle = '#101c27'; c.fillRect(2, 13, 28, 18);
    c.fillStyle = '#794e40'; c.fillRect(3, opened ? 5 : 10, 26, 6); c.fillRect(4, 17, 24, 11);
    c.fillStyle = '#c99762'; c.fillRect(6, 11, 3, 19); c.fillRect(24, 11, 3, 19);
    c.fillStyle = status === 'ready' ? '#a6e4c2' : '#e3a26a';
    if (status === 'locked') {
      for (let n = 0; n < 9; n++) { c.fillRect(12 + n, 16 + n, 2, 2); c.fillRect(20 - n, 16 + n, 2, 2); }
    } else if (!opened) {
      c.fillRect(13, 15, 7, 9); c.fillStyle = '#fff0bf'; c.fillRect(15, 17, 3, 5);
      c.fillRect(15, 2, 2, 4); c.fillRect(9, 6, 3, 2); c.fillRect(21, 6, 3, 2);
    } else { c.fillStyle = '#182630'; c.fillRect(10, 16, 13, 9); }
  });
  for (const on of [false, true]) for (let chapter = 0; chapter < 4; chapter++) paint(`relay-${chapter}-${on}`, c => {
    c.fillStyle = '#202d38'; c.fillRect(6, 37, 52, 11); c.fillRect(14, 19, 36, 20);
    c.fillStyle = ['#895445', '#6b7e94', '#5c8067', '#7c6597'][chapter]; c.fillRect(10, 33, 44, 7);
    c.fillRect(16, 9, 3, 28); c.fillRect(45, 9, 3, 28); c.fillRect(16, 7, 32, 3);
    c.fillStyle = on ? '#ffe7a0' : '#465261'; c.fillRect(24, 13, 16, 18);
    c.fillStyle = on ? '#f6ad70' : '#293945'; c.fillRect(28, 17, 8, 10);
    c.fillStyle = '#b79768'; c.fillRect(29, 3, 6, 6); c.fillRect(23, 31, 18, 3);
    if (chapter === 1) { c.fillRect(4, 42, 56, 2); }
    if (chapter === 2) { c.fillStyle = on ? '#9ee5c2' : '#465261'; c.fillRect(2, 44, 60, 3); }
    if (chapter === 3) { c.fillStyle = '#a899c6'; c.fillRect(4, 16, 8, 2); c.fillRect(52, 16, 8, 2); }
  }, 64, 48);
  for (const on of [false, true]) for (let chapter = 0; chapter < 4; chapter++) paint(`settlement-${chapter}-${on}`, c => {
    c.fillStyle = '#24303a'; c.fillRect(4, 20, 38, 55); c.fillRect(47, 35, 33, 40); c.fillRect(85, 14, 39, 61);
    c.fillStyle = ['#664536','#465567','#36574a','#584568'][chapter];
    c.fillRect(2,17,42,5); c.fillRect(45,32,37,5); c.fillRect(83,11,43,5);
    c.fillStyle = on ? ['#ffcf8c','#a8e0ef','#a0dfb4','#e8c1ed'][chapter] : '#18232d';
    for(const x of [12,27,54,68,94,109]) { c.fillRect(x,42,6,8); c.fillRect(x,58,6,8); }
    c.strokeStyle = on ? '#cdba8b' : '#48545c'; c.lineWidth = 1;
    c.beginPath(); c.moveTo(7,15); c.quadraticCurveTo(60,39,120,9); c.stroke();
    if(chapter===1) { c.fillStyle='#6a7d8f'; c.fillRect(0,73,128,3); c.fillRect(95,0,3,16); c.fillRect(89,3,15,2); }
    if(chapter===2) { c.fillStyle=on?'#8ccabd':'#344a49'; c.fillRect(0,75,128,3); c.fillRect(76,59,4,17); c.fillRect(76,58,15,4); }
    if(chapter===3) { c.fillStyle='#88789a'; c.fillRect(0,75,128,3); c.fillRect(18,2,2,17); c.fillRect(110,0,2,12); }
  },128,80);
  paint('forge-keeper', c => {
    c.fillStyle = '#1c2631'; c.fillRect(3, 27, 58, 21);
    c.fillStyle = '#955f4b'; c.fillRect(6, 15, 25, 29);
    c.fillStyle = '#ffb46e'; c.fillRect(10, 25, 16, 14); c.fillStyle = '#ffedac'; c.fillRect(16, 30, 5, 9);
    c.fillStyle = '#718f97'; c.fillRect(42, 19, 14, 23); c.fillRect(40, 41, 7, 7); c.fillRect(52, 41, 7, 7);
    c.fillStyle = '#e0b28a'; c.fillRect(44, 9, 10, 11); c.fillStyle = '#e6d6ae'; c.fillRect(43, 7, 13, 5);
    c.fillStyle = '#b68b65'; c.fillRect(35, 26, 10, 4); c.fillStyle = '#a9babe'; c.fillRect(30, 22, 8, 7);
  }, 64, 48);
}
