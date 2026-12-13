// © 2026 Hublot_Cheung · Original pixel wardens. Non-commercial collaboration only.
import { px, line, ellipse, dot, type Ctx } from './canvas';

export const WARDEN_W = 112, WARDEN_H = 96;
export const WARDEN_MOODS = ['idle', 'walk', 'windup', 'attack', 'recover', 'dead'] as const;
export type WardenMood = typeof WARDEN_MOODS[number];
const palettes = [
  ['#694537', '#b87c4e', '#efd097', '#ff8b41'],
  ['#344959', '#708e9b', '#d1e8e5', '#84e3eb'],
  ['#354f44', '#779376', '#d2d8a0', '#99f2cc'],
  ['#483e50', '#927d85', '#e4c8b0', '#ffc98a'],
];
/** Articulated original silhouettes; every state has four authored mechanism poses. */
export function drawWarden(ctx: Ctx, chapter: number, frame: number, mood: WardenMood = 'idle'): void {
  ctx.clearRect(0, 0, WARDEN_W, WARDEN_H);
  const [dark, metal, light, glow] = palettes[chapter];
  const ink = '#101820';
  const dead = mood === 'dead';
  const wave = Math.sin(frame / 4 * Math.PI * 2);
  const wind = mood === 'windup';
  const attack = mood === 'attack';
  const bob = dead ? 19 : mood === 'recover' ? 6 : Math.round(wave * 2);
  const joint = (x: number, y: number, r = 5) => {
    ellipse(ctx, x, y, r + 2, r + 2, ink); ellipse(ctx, x, y, r, r, dark);
    ellipse(ctx, x, y, Math.max(1, r - 2), Math.max(1, r - 2), metal); dot(ctx, x - 1, y - 1, light);
  };
  const plate = (x: number, y: number, w: number, h: number) => {
    px(ctx, x - 1, y - 1, w + 2, h + 2, ink); px(ctx, x, y, w, h, dark);
    px(ctx, x + 1, y + 1, w - 2, h - 3, metal); line(ctx, x + 2, y + 1, x + w - 3, y + 1, light);
    for (const dx of [2, w - 3]) for (const dy of [3, h - 4]) dot(ctx, x + dx, y + dy, light);
    line(ctx, x + 4, y + h - 4, x + w - 5, y + h - 4, dark);
  };
  const core = (x: number, y: number, rx: number, ry: number) => {
    ellipse(ctx, x, y, rx + 3, ry + 3, ink); ellipse(ctx, x, y, rx, ry, dead ? dark : glow);
    ellipse(ctx, x - 1, y - 1, Math.max(1, rx - 3), Math.max(1, ry - 3), dead ? metal : '#fff7d8');
  };
  ctx.save();
  if (dead) { ctx.translate(0, 5 + frame * 9); ctx.scale(1, 0.91 - frame * 0.1); }
  if (chapter === 0) {
    // Kilnback: six piston legs, layered boiler, open furnace and vent stacks.
    for (let side = -1; side <= 1; side += 2) for (let n = 0; n < 3; n++) {
      const x = 56 + side * (19 + n * 10), k = mood === 'walk' ? Math.round(wave * (n % 2 ? 5 : -5)) : 0;
      line(ctx, x, 54 + bob, x + side * 8, 73 + k, ink, 9);
      line(ctx, x, 54 + bob, x + side * 8, 73 + k, metal, 5);
      joint(x + side * 8, 73 + k, 4);
      line(ctx, x + side * 8, 74 + k, x + side * 5, 89, light, 3);
      plate(x + side * 5 - 6, 89, 13, 5);
    }
    for (const x of [31, 67]) {
      plate(x, 10 + bob - (wind ? 5 : 0), 12, 31);
      for (let y = 13; y < 33; y += 6) line(ctx, x + 2, y + bob, x + 9, y + bob, ink, 2);
      for (let i = 0; i < 4; i++) px(ctx, x + 3 + (i % 2) * 3, 4 + i * 3 + bob - (wind ? 6 : 0), 3, 4, dead ? dark : glow);
    }
    ellipse(ctx, 56, 54 + bob, 43, 29, ink);
    ellipse(ctx, 56, 51 + bob, 40, 25, dark);
    for (let i = 0; i < 5; i++) {
      const x = 19 + i * 15, yy = 35 + Math.abs(i - 2) * 4 + bob;
      plate(x, yy, 13, 30 - Math.abs(i - 2) * 3);
      for (let n = 0; n < 3; n++) line(ctx, x + 3, yy + 8 + n * 5, x + 10, yy + 8 + n * 5, dark);
    }
    plate(39, 48 + bob, 34, 32);
    px(ctx, 43, 52 + bob, 26, 23, ink);
    core(56, 64 + bob, wind || attack ? 12 : 9, 9);
    for (let x = 46; x <= 66; x += 5) line(ctx, x, 53 + bob, x, 76 + bob, dark, 2);
    for (const x of [27, 80]) core(x, 56 + bob, 4, 3);
    if (attack) for (let i = 0; i < 5; i++) line(ctx, 40 + i * 8, 77 + bob, 36 + i * 10, 90, glow, 2);
  } else if (chapter === 1) {
    // Switchblade: locomotive breastplate, signal mast and folding rail cutters.
    for (const side of [-1, 1]) {
      const stride = mood === 'walk' ? wave * side * 8 : 0;
      joint(56 + side * 13, 64 + bob);
      line(ctx, 56 + side * 13, 65 + bob, 56 + side * 23 + stride, 78, metal, 7);
      joint(56 + side * 23 + stride, 78, 4);
      plate(48 + side * 26 + stride, 86, 17, 8);
      const armY = wind ? 28 - frame * 3 : attack ? 48 : 55 + wave * side * 3;
      line(ctx, 56 + side * 15, 37 + bob, 56 + side * 37, armY, metal, 6);
      joint(56 + side * 37, armY, 5);
      line(ctx, 56 + side * 37, armY, 56 + side * 49, armY + (attack ? 0 : 19), ink, 9);
      line(ctx, 56 + side * 37, armY, 56 + side * 49, armY + (attack ? 0 : 19), light, 4);
      for (let i = 0; i < 4; i++) px(ctx, 56 + side * (38 + i * 3), armY + i * (attack ? 0 : 4), 4, 3, glow);
    }
    plate(37, 26 + bob, 38, 44);
    plate(43, 19 + bob, 26, 14);
    px(ctx, 43, 36 + bob, 26, 23, ink);
    core(56, 47 + bob, 7, 10);
    for (let i = 0; i < 4; i++) line(ctx, 40, 62 + i * 2 + bob, 72, 62 + i * 2 + bob, dark);
    line(ctx, 56, 5 + bob, 56, 22 + bob, metal, 4);
    plate(48, 3 + bob, 16, 13);
    core(56, 9 + bob, 4, 4);
    for (let i = 0; i < 3; i++) plate(30 + i * 22, 22 + bob, 15, 6);
  } else if (chapter === 2) {
    // Mire Choir: antlered fungus, hanging seed bells and articulated roots.
    for (let i = 0; i < 9; i++) {
      const x = 13 + i * 11, sway = Math.round(wave * (i % 2 ? 4 : -4));
      line(ctx, 56, 58 + bob, x + sway, 76, ink, 7);
      line(ctx, 56, 58 + bob, x + sway, 76, dark, 5);
      line(ctx, x + sway, 76, x + (i % 2 ? -6 : 6), 94, metal, 3);
      line(ctx, x + sway, 76, x + (i % 2 ? 5 : -5), 88, light);
    }
    for (const side of [-1, 1]) {
      line(ctx, 56 + side * 18, 36 + bob, 56 + side * 31, 13 + bob, dark, 5);
      line(ctx, 56 + side * 31, 13 + bob, 56 + side * 25, 2 + bob, metal, 3);
      line(ctx, 56 + side * 29, 17 + bob, 56 + side * 42, 7 + bob, metal, 3);
    }
    ellipse(ctx, 56, 57 + bob, 22, 24, ink); ellipse(ctx, 56, 55 + bob, 19, 22, dark);
    core(56, 58 + bob, wind ? 12 : 9, 15);
    for (let i = 0; i < 5; i++) line(ctx, 40 + i * 8, 39 + bob, 45 + i * 5, 77 + bob, metal, 2);
    ellipse(ctx, 56, 34 + bob, 47, 16, ink); ellipse(ctx, 56, 31 + bob, 43, 14, metal);
    ellipse(ctx, 54, 25 + bob, 34, 10, dark); ellipse(ctx, 53, 23 + bob, 29, 8, light);
    for (let i = 0; i < 23; i++) {
      const x = 22 + i * 17 % 66, y = 25 + i * 7 % 15 + bob;
      px(ctx, x, y, 2 + i % 3, 2, i % 2 ? light : dark);
    }
    for (let i = 0; i < 7; i++) {
      const x = 24 + i * 11, y = 45 + (i % 3) * 4 + bob + Math.round(wave * 2);
      line(ctx, x, 38 + bob, x, y, light);
      core(x, y, 2, attack ? 5 : 3);
    }
  } else {
    // Ash Warden: fractured ceremonial halo, segmented cloak, gauntlets.
    for (let i = 0; i < 12; i++) {
      const a = i / 12 * Math.PI * 2 + wave * 0.035;
      const x = 56 + Math.cos(a) * 32, y = 35 + Math.sin(a) * 30 + bob;
      line(ctx, x, y, x + Math.cos(a) * 6, y + Math.sin(a) * 6, dead ? dark : light, 3);
    }
    for (let i = 0; i < 7; i++) {
      const x = 29 + i * 8;
      line(ctx, 56, 33 + bob, x + wave * (i - 3), 88 - Math.abs(i - 3) * 3, ink, 10);
      line(ctx, 56, 38 + bob, x + wave * (i - 3), 86 - Math.abs(i - 3) * 3, dark, 6);
      line(ctx, 56, 40 + bob, x + wave * (i - 3), 83 - Math.abs(i - 3) * 3, metal);
    }
    for (const side of [-1, 1]) {
      plate(49 + side * 14, 72 + bob / 4, 13, 18);
      plate(45 + side * 16, 89, 19, 6);
      const armY = wind ? 20 - frame * 2 : attack ? 73 : 56 + bob;
      line(ctx, 56 + side * 19, 40 + bob, 56 + side * 34, armY, metal, 7);
      joint(56 + side * 34, armY);
      plate(48 + side * 38, armY - 3, 17, 21);
      for (let i = 0; i < 3; i++) px(ctx, 50 + side * 38 + i * 4, armY + 15, 2, 6, light);
      plate(46 + side * 22, 31 + bob, 21, 15);
    }
    plate(40, 36 + bob, 32, 33); core(56, 52 + bob, 7, 10);
    plate(44, 19 + bob, 24, 17);
    px(ctx, 47, 23 + bob, 18, 5, ink); px(ctx, 49, 24 + bob, 14, 2, dead ? dark : glow);
    for (let i = 0; i < 3; i++) plate(44 + i * 9, 10 + Math.abs(i - 1) * 4 + bob, 6, 12);
  }
  ctx.restore();
}
