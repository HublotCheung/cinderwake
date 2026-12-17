// © 2026 Hublot_Cheung · Original lore objects and echo guardians. Non-commercial use only.
import { px, line, ellipse } from './canvas';
import { LEVELS } from '../game/levels';

export function collectibleTexture(id: string, world = false): string {
  if (world) {
    const key = collectibleTexture(id);
    return key ? `world-${key}` : '';
  }
  const target = id.startsWith('fragment:') ? id.slice(9).replace(/:(main|upper|depths)$/, '') : id;
  if (target.startsWith('seal:')) return `artifact-seal-${target.split(':')[1]}`;
  for (const level of LEVELS) for (const kind of ['memory', 'relic']) {
    const n = level.entities.filter(e => e.type === kind).findIndex(e => e.id === target);
    if (n >= 0) return `artifact-${kind}-${level.index * (kind === 'memory' ? 3 : 2) + n}`;
  }
  return '';
}

export function drawArtifact(kind: 'memory' | 'relic' | 'seal', n: number): HTMLCanvasElement {
  const canvas = document.createElement('canvas'); canvas.width = canvas.height = 32;
  const c = canvas.getContext('2d')!;
  const metal = '#c49a63', edge = '#f2d8a0', dark = '#263b45', cold = '#9dd2c5';
  const p = (x: number,y: number,w: number,h: number,color = metal) => px(c,x,y,w,h,color);
  const l = (x: number,y: number,x2: number,y2: number,color = edge,w = 1) => line(c,x,y,x2,y2,color,w);
  const e = (x: number,y: number,rx: number,ry: number,color = metal) => ellipse(c,x,y,rx,ry,color);
  if (kind === 'relic') switch(n) {
    case 0: l(12,4,20,4,cold,2); l(12,4,11,12,cold);l(20,4,21,12,cold);p(8,11,16,16,dark);p(9,12,14,14,metal);p(11,14,5,6,edge);p(18,15,3,1,dark);p(11,23,10,1,dark);break;
    case 1: e(16,16,11,11);e(16,16,8,8,dark);l(7,16,25,16,edge,3);l(16,7,16,25,edge,3);e(16,16,4,4);p(14,14,4,4,edge);break;
    case 2: p(4,10,24,13,edge);p(6,12,14,8,'#936e48');for(let y=11;y<23;y+=3)p(22,y,1,1,dark);p(3,14,3,4,dark);p(26,14,3,4,dark);l(8,14,17,14,edge);l(8,18,14,18,edge);break;
    case 3: l(14,6,18,6,edge,2);p(14,6,4,5);e(16,18,8,8);p(6,22,20,3,edge);p(6,26,20,3,'#00000000');e(16,26,2,2,edge);p(10,15,2,6,edge);break;
    case 4: p(12,4,8,4,metal);p(13,8,6,17,'#86bcbf');p(11,14,10,12,'#72abb5');p(12,18,8,7,'#365e78');l(13,9,13,22,'#ebf8e1',2);p(14,26,5,1,cold);break;
    case 5: l(7,3,15,12);l(25,3,17,12);e(16,20,8,10);e(16,20,6,8,dark);e(16,21,2,4,'#bfce83');l(16,20,19,16,cold);p(12,16,2,3,edge);break;
    case 6: e(11,10,6,6,edge);e(11,10,3,3,dark);l(15,14,25,24,edge,3);l(21,20,25,17,edge,3);l(24,23,28,20,edge,2);break;
    case 7: l(12,5,12,9,cold);l(20,5,20,9,cold);l(12,5,20,5,cold);p(9,10,14,3);l(10,13,10,26,edge,2);l(22,13,22,26,edge,2);p(8,26,16,3);p(15,22,2,4,'#93876e');l(12,15,19,23,'#617c80');break;
  }
  if (kind === 'memory') switch(n) {
    case 0: p(5,8,6,16,dark);p(8,8,16,5,cold);p(19,12,5,13,cold);p(6,23,7,3,edge);p(18,23,8,3,edge);l(12,16,16,14,edge);break;
    case 1: p(5,10,23,16,dark);for(let i=0;i<5;i++)p(7+i*4,12,2,12,'#56736e');e(17,11,6,6,edge);for(let i=0;i<8;i++){const a=i*Math.PI/4;l(17+Math.cos(a)*7,11+Math.sin(a)*7,17+Math.cos(a)*9,11+Math.sin(a)*9,edge);}break;
    case 2: p(7,6,19,22,'#dbc9a2');p(5,6,4,22,metal);for(let i=0;i<4;i++)l(12,11+i*4,22-(i%2)*5,11+i*4,'#59756d');p(19,20,5,6,'#8d5e45');break;
    case 3: p(6,9,21,16,cold);l(6,9,16,19,dark,2);l(27,9,16,19,dark,2);p(23,6,4,5,edge);break;
    case 4: p(8,7,16,13,'#8ba7ac');p(6,18,21,5,metal);p(8,23,3,6,dark);p(23,23,3,6,dark);p(12,10,9,3,edge);break;
    case 5: p(5,11,23,15,dark);p(6,12,21,13,metal);e(13,19,5,5,dark);e(13,19,3,3,cold);p(21,15,3,6,edge);l(23,11,26,4,cold,2);break;
    case 6: p(9,5,14,4,cold);p(11,9,10,17,dark);p(12,10,8,5,'#8eac97');p(12,17,8,6,'#77adbe');p(8,26,16,3,edge);break;
    case 7: l(16,7,16,23,cold,3);l(16,18,8,26,metal,2);l(16,19,24,27,metal,2);e(11,11,5,2,'#a1c98b');e(21,7,5,2,cold);break;
    case 8: p(6,7,20,22,'#bdb289');p(7,8,18,18,dark);l(16,13,16,23,cold);e(13,17,4,2,'#a8c981');e(19,13,3,2,cold);p(10,27,12,1,edge);break;
    case 9: p(4,8,24,18,'#355969');l(7,22,16,10,cold);l(16,10,25,22,cold);l(9,22,23,22,cold);l(16,12,16,24,edge);break;
    case 10: p(7,5,18,23,'#dec89f');for(let i=0;i<3;i++)l(10,9+i*4,22,9+i*4,'#6d7566');e(16,23,3,3,'#b8664d');l(22,7,27,4,cold,2);break;
    case 11: p(6,19,9,7,metal);p(19,13,8,8,cold);l(14,21,20,17,edge,2);e(17,14,3,4,'#f7bf73');p(17,10,2,4,'#fff0c6');break;
  }
  if (kind === 'seal') {
    const hue = ['#ffc985','#9bd9ee','#b9d998','#e2b1ce'][n];
    if(n===0){for(let i=0;i<8;i++){const a=i*Math.PI/4;l(16+Math.cos(a)*7,16+Math.sin(a)*7,16+Math.cos(a)*12,16+Math.sin(a)*12,hue,3);}e(16,16,7,7,metal);e(16,16,4,4,dark);l(16,12,16,20,hue,2);}
    if(n===1){l(5,10,27,10,hue,2);l(5,23,27,23,hue,2);for(let x=8;x<27;x+=6)l(x,7,x,26,metal,2);e(16,16,5,5,dark);e(16,16,3,3,hue);}
    if(n===2){e(16,20,7,9,dark);l(16,27,16,10,hue,2);e(10,12,6,3,hue);e(22,8,6,3,hue);e(16,22,3,4,'#72b6d0');}
    if(n===3){l(5,23,16,5,hue,2);l(16,5,27,23,hue,2);l(5,23,27,23,hue,2);e(16,17,5,5,metal);e(16,17,2,2,'#fff0c8');l(16,22,16,29,hue,2);}
  }
  return canvas;
}

export function drawGuardian(chapter: number, frame: number): HTMLCanvasElement {
  const canvas = document.createElement('canvas'); canvas.width = 40; canvas.height = 44;
  const c = canvas.getContext('2d')!, hue = ['#f1bd7d','#93d5e1','#b5d886','#d4b7e8'][chapter];
  const sway = frame % 2, pulse = frame > 1 ? '#fff6d4' : hue;
  for(let i=0;i<7;i++) {
    const a=i/7*Math.PI*2 + frame*.06;
    px(c,19+Math.cos(a)*16,16+Math.sin(a)*14,2,2,hue);
  }
  line(c,8,26,14,10,'#344952',4);line(c,32,26,26,10,'#344952',4);
  px(c,10,21,20,15,'#1b2b33');px(c,13,26,14,9,'#38555c');
  for(let i=0;i<4;i++)px(c,11+i*5,34,3,5+(i%2)*3+sway,'#55767b');
  ellipse(c,20,15,9,10,'#516773');ellipse(c,20,15,6,7,'#17232c');
  if(chapter===0){px(c,10,6,20,4,'#a47756');px(c,14,3,12,4,'#bc9069');}
  if(chapter===1){line(c,11,5,29,5,hue,2);line(c,12,4,20,0,hue);line(c,28,4,20,0,hue);}
  if(chapter===2){line(c,13,7,6,1,hue,2);line(c,27,7,34,1,hue,2);ellipse(c,9,4,4,2,hue);}
  if(chapter===3){line(c,12,8,15,0,hue,2);line(c,28,8,25,0,hue,2);px(c,18,1,4,5,'#dfc399');}
  px(c,15,14,4,2,pulse);px(c,22,14,4,2,pulse);px(c,18,22,5,6,hue);px(c,19,23,2,3,'#fff6d4');
  line(c,5,24,8,36,hue,2);line(c,35,24,32,36,hue,2);
  return canvas;
}
