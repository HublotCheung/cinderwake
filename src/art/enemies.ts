// © 2026 Hublot_Cheung · Non-commercial study and collaborative development only.
import { C } from './palette';
import { Ctx, dot, ellipse, line, px, seeded, span } from './canvas';

/* ---------------- Scrapper: rust-plated crawler ---------------- */

export const CRAWLER_W = 24;
export const CRAWLER_H = 18;

export function drawCrawler(ctx: Ctx, legPhase: number, squash = false): void {
  ctx.clearRect(0, 0, CRAWLER_W, CRAWLER_H);
  if (squash) {
    px(ctx, 3, 12, 18, 5, C.ink);
    px(ctx, 4, 12, 16, 3, C.rust1);
    px(ctx, 6, 12, 12, 2, C.rust2);
    px(ctx, 15, 10, 5, 3, C.ink2);
    px(ctx, 16, 11, 3, 1, C.ember);
    px(ctx, 2, 15, 2, 2, C.steel1);
    px(ctx, 19, 14, 3, 2, C.steel1);
    return;
  }
  // legs
  for (let i = 0; i < 4; i++) {
    const bx = 6 + i * 4;
    const off = Math.sin(legPhase + i * 1.7) * 2;
    line(ctx, bx, 12, bx - 2 + off, 16, C.ink, 2);
    line(ctx, bx, 12, bx - 2 + off, 16, i % 2 ? C.steel1 : C.steel0, 1);
    dot(ctx, bx - 2 + off, 16, C.ink3);
  }
  // abdomen + shell
  ellipse(ctx, 11, 9, 7, 5, C.ink);
  ellipse(ctx, 11, 9, 6, 4, C.rust0);
  ellipse(ctx, 11, 8, 6, 3, C.rust1);
  ellipse(ctx, 10, 7, 4, 2, C.rust2);
  // plate seams
  line(ctx, 7, 7, 5, 11, C.ink2, 1);
  line(ctx, 11, 6, 11, 12, C.ink2, 1);
  px(ctx, 8, 8, 4, 1, C.rust3);
  // tail pipe with ember
  px(ctx, 1, 8, 4, 3, C.ink);
  px(ctx, 2, 8, 3, 2, C.steel1);
  dot(ctx, 1, 9, C.ember);
  // head
  ellipse(ctx, 18, 9, 4, 4, C.ink);
  ellipse(ctx, 18, 9, 3, 3, C.steel0);
  px(ctx, 17, 7, 3, 2, C.steel1);
  // eye
  px(ctx, 19, 8, 2, 2, C.ink);
  dot(ctx, 20, 8, C.emberHot);
  dot(ctx, 19, 9, C.ember);
  // mandibles + antenna
  line(ctx, 21, 11, 23, 12, C.ink, 1);
  line(ctx, 21, 10, 23, 9, C.ink, 1);
  dot(ctx, 22, 12, C.rust2);
  line(ctx, 18, 5, 20, 2, C.ink, 1);
  dot(ctx, 20, 2, C.ember);
  // ash dust
  const r = seeded(9);
  for (let i = 0; i < 5; i++) dot(ctx, 5 + r() * 12, 13 + r() * 2, '#2c2823');
}

/* ---------------- Rustwing: hovering scavenger drone ---------------- */

export const DRONE_W = 24;
export const DRONE_H = 20;

export function drawDrone(ctx: Ctx, frame: number): void {
  ctx.clearRect(0, 0, DRONE_W, DRONE_H);
  const rotor = frame % 4;
  // rotor blur
  const widths = [18, 13, 9, 13];
  const rw = widths[rotor];
  px(ctx, 12 - rw / 2, 2, rw, 1, '#5c6e70');
  px(ctx, 12 - rw / 2 + 1, 3, rw - 2, 1, '#39474b');
  // mast
  px(ctx, 11, 4, 2, 3, C.ink);
  px(ctx, 11, 4, 1, 3, C.steel1);
  // body pod
  ellipse(ctx, 12, 11, 7, 5, C.ink);
  ellipse(ctx, 12, 10, 6, 4, C.steel0);
  ellipse(ctx, 12, 9, 5, 3, C.steel1);
  px(ctx, 8, 9, 6, 2, C.rust0);
  px(ctx, 9, 10, 4, 1, C.rust1);
  // plate
  px(ctx, 14, 8, 3, 1, C.steel2);
  // eye
  px(ctx, 15, 10, 4, 4, C.ink);
  px(ctx, 16, 11, 2, 2, C.emberDeep);
  dot(ctx, 17, 11, C.emberHot);
  dot(ctx, 16, 11, C.ember);
  // side thrusters
  px(ctx, 5, 12, 3, 2, C.ink);
  dot(ctx, 4, 13, C.ember);
  px(ctx, 18, 13, 2, 2, C.ink2);
  // dangling wires
  const sway = Math.sin(frame * 0.9) * 1;
  line(ctx, 9, 14, 8 + sway, 18, C.ink, 1);
  line(ctx, 12, 14, 12 - sway, 19, C.ink2, 1);
  dot(ctx, 8 + sway, 18, C.rust2);
  dot(ctx, 12 - sway, 19, C.teal1);
  // ash speckle
  const r = seeded(21);
  for (let i = 0; i < 4; i++) dot(ctx, 7 + r() * 10, 6 + r() * 8, '#3a4141');
}

/* ---------------- Ashspitter: static spore turret ---------------- */

export const SPITTER_W = 26;
export const SPITTER_H = 24;

export function drawSpitter(ctx: Ctx, frame: number, charged = false): void {
  ctx.clearRect(0, 0, SPITTER_W, SPITTER_H);
  const breathe = Math.sin(frame * 1.2) * 1;
  // roots / base
  px(ctx, 8, 20, 11, 4, C.ink);
  px(ctx, 9, 20, 9, 2, C.steel0);
  line(ctx, 9, 23, 5, 23, C.ink, 2);
  line(ctx, 18, 23, 22, 23, C.ink, 2);
  dot(ctx, 6, 23, C.rust1);
  dot(ctx, 21, 23, C.rust1);
  // sac body
  ellipse(ctx, 12, 13 + breathe * 0.5, 8, 7, C.ink);
  ellipse(ctx, 12, 13 + breathe * 0.5, 7, 6, C.rust0);
  ellipse(ctx, 11, 12 + breathe * 0.5, 5, 4, C.rust1);
  ellipse(ctx, 10, 11 + breathe * 0.5, 3, 2, C.rust2);
  // ribs
  for (let i = 0; i < 3; i++) {
    line(ctx, 6 + i * 4, 8, 6 + i * 4, 19, C.ink2, 1);
  }
  // plates
  px(ctx, 7, 9, 3, 2, C.steel0);
  px(ctx, 15, 16, 3, 2, C.steel0);
  // tube neck
  line(ctx, 17, 12, 22, 9, C.ink, 4);
  line(ctx, 17, 12, 22, 9, C.steel0, 2);
  px(ctx, 21, 7, 4, 4, C.ink);
  px(ctx, 22, 8, 2, 2, charged ? C.emberHot : C.emberDeep);
  if (charged) dot(ctx, 23, 8, C.white);
  // eye cluster
  dot(ctx, 8, 10, C.teal2);
  dot(ctx, 10, 9, C.teal1);
  dot(ctx, 9, 12, C.ember);
  // hanging moss
  const r = seeded(44);
  for (let i = 0; i < 7; i++) {
    dot(ctx, 5 + r() * 16, 18 + r() * 3, i % 2 ? '#5c6338' : '#3e4429');
  }
}

export function drawSpit(ctx: Ctx): void {
  ctx.clearRect(0, 0, 10, 10);
  ellipse(ctx, 5, 5, 4, 4, C.emberDeep);
  ellipse(ctx, 5, 5, 3, 3, C.ember);
  ellipse(ctx, 4, 4, 2, 2, C.emberHot);
  dot(ctx, 3, 3, C.white);
}

/* ---------------- Ash Warden boss ---------------- */

export const BOSS_W = 78;
export const BOSS_H = 66;

export function drawBoss(
  ctx: Ctx,
  opts: { crouch: number; armRaise: number; phase: number; hurt: boolean; dead?: boolean },
): void {
  ctx.clearRect(0, 0, BOSS_W, BOSS_H);
  const c = opts.crouch;
  const baseY = 63 + c;
  const eye = opts.hurt ? C.white : C.emberHot;

  if (opts.dead) {
    px(ctx, 8, 50, 62, 13, C.ink);
    px(ctx, 10, 52, 58, 8, C.steel0);
    px(ctx, 24, 44, 30, 10, C.ink);
    px(ctx, 26, 46, 26, 6, C.steel1);
    px(ctx, 33, 48, 12, 3, C.emberDeep);
    for (let i = 0; i < 8; i++) {
      dot(ctx, 14 + i * 7, 57 + (i % 3), i % 2 ? C.rust1 : C.steel1);
    }
    return;
  }

  // legs (heavy piston stance)
  for (const side of [-1, 1]) {
    const hipX = 39 + side * 17;
    const footX = 39 + side * (23 - c * 0.4);
    line(ctx, hipX, baseY - 22, footX, baseY - 3, C.ink, 12);
    line(ctx, hipX, baseY - 22, footX, baseY - 3, C.steel0, 8);
    line(ctx, hipX, baseY - 20, footX, baseY - 5, C.steel1, 3);
    // knee piston
    px(ctx, (hipX + footX) / 2 - 3, baseY - 15, 6, 5, C.ink);
    px(ctx, (hipX + footX) / 2 - 2, baseY - 14, 4, 3, C.rust1);
    dot(ctx, (hipX + footX) / 2, baseY - 13, C.ember);
    // foot
    px(ctx, footX - 8, baseY - 4, 18, 6, C.ink);
    px(ctx, footX - 7, baseY - 3, 16, 4, C.steel1);
    px(ctx, footX - 7, baseY - 3, 16, 1, C.steel2);
    px(ctx, footX + 3, baseY + (c > 0 ? 0 : 0) - 1, 6, 2, C.rust1);
  }

  const chestY = baseY - 40;
  const headY = baseY - 55 + Math.round(c * 0.7);

  // arms
  for (const side of [-1, 1]) {
    const shX = 39 + side * 25;
    const handY = baseY - 30 - opts.armRaise * 9;
    line(ctx, shX, chestY + 4, shX + side * 8, handY, C.ink, 11);
    line(ctx, shX, chestY + 4, shX + side * 8, handY, C.steel0, 7);
    line(ctx, shX + side * 2, chestY + 6, shX + side * 7, handY - 2, C.steel1, 2);
    // claw
    px(ctx, shX + side * 8 - 4, handY - 3, 9, 7, C.ink);
    px(ctx, shX + side * 8 - 3, handY - 2, 7, 5, C.rust0);
    for (let i = 0; i < 3; i++) {
      px(ctx, shX + side * 8 - 3 + i * 3, handY + 2, 1, 3, C.steel1);
    }
    dot(ctx, shX + side * 8, handY, C.ember);
  }

  // torso furnace
  px(ctx, 20, chestY, 38, 28, C.ink);
  px(ctx, 22, chestY + 1, 34, 26, C.steel0);
  px(ctx, 24, chestY + 2, 30, 10, C.steel1);
  px(ctx, 24, chestY + 2, 30, 2, C.steel2);
  // furnace grate
  px(ctx, 29, chestY + 12, 20, 13, C.ink);
  px(ctx, 31, chestY + 14, 16, 9, '#2a1712');
  const flick = opts.phase % 3;
  for (let i = 0; i < 4; i++) {
    px(ctx, 32 + i * 4, chestY + 14, 2, 9, i === flick ? C.ember : C.emberDeep);
    px(ctx, 32 + i * 4, chestY + 17 + (i % 2), 1, 4, C.rust1);
  }
  // vents / rivets
  for (let i = 0; i < 5; i++) {
    dot(ctx, 20, chestY + 4 + i * 5, C.rust2);
    dot(ctx, 57, chestY + 4 + i * 5, C.rust2);
  }
  px(ctx, 26, chestY + 26, 26, 3, C.rust0);
  // shoulders
  for (const side of [-1, 1]) {
    px(ctx, 39 + side * 27 - 6, chestY + 2, 12, 10, C.ink);
    px(ctx, 39 + side * 27 - 5, chestY + 3, 10, 8, C.steel1);
    px(ctx, 39 + side * 27 - 5, chestY + 3, 10, 2, C.steel2);
    px(ctx, 39 + side * 27 - 2, chestY + 6, 4, 3, C.rust1);
    dot(ctx, 39 + side * 27, chestY + 7, C.ember);
  }
  // chimney stacks
  px(ctx, 25, chestY - 9, 5, 9, C.ink);
  px(ctx, 26, chestY - 8, 3, 8, C.steel1);
  px(ctx, 26, chestY - 8, 3, 1, C.rust2);
  px(ctx, 48, chestY - 7, 4, 7, C.ink);
  px(ctx, 49, chestY - 6, 2, 6, C.steel1);

  // head
  px(ctx, 29, headY + 8, 20, 12, C.ink);
  px(ctx, 31, headY + 9, 16, 10, C.steel0);
  px(ctx, 30, headY + 3, 18, 8, C.ink);
  px(ctx, 31, headY + 4, 16, 6, C.steel1);
  px(ctx, 32, headY + 4, 14, 2, C.steel2);
  // horns
  for (const side of [-1, 1]) {
    line(ctx, 39 + side * 8, headY + 3, 39 + side * 13, headY - 5, C.ink, 4);
    line(ctx, 39 + side * 8, headY + 3, 39 + side * 12, headY - 4, C.steel1, 2);
    dot(ctx, 39 + side * 12, headY - 4, C.rust2);
  }
  // visor
  px(ctx, 33, headY + 6, 12, 4, C.ink);
  px(ctx, 34, headY + 7, 4, 2, eye);
  px(ctx, 40, headY + 7, 4, 2, eye);
  dot(ctx, 34, headY + 7, C.white);
  // jaw
  px(ctx, 34, headY + 11, 10, 3, C.ink2);
  for (let i = 0; i < 4; i++) px(ctx, 35 + i * 2, headY + 12, 1, 2, C.steel2);
  // crown sigil
  px(ctx, 37, headY, 4, 3, C.ink);
  dot(ctx, 39, headY + 1, opts.hurt ? C.white : C.ember);

  // core glow
  if (!opts.hurt) {
    dot(ctx, 39, chestY + 13, C.emberHot);
    dot(ctx, 39, chestY + 14, C.ember);
  }
  // battle damage
  const r = seeded(66);
  for (let i = 0; i < 12; i++) {
    dot(ctx, 22 + r() * 34, chestY + 3 + r() * 24, i % 2 ? C.rust0 : C.ink2);
  }
}

/* ---------------- collectibles ---------------- */

export function drawShard(ctx: Ctx, frame: number): void {
  ctx.clearRect(0, 0, 12, 16);
  const widths = [3, 6, 9, 6];
  const w = widths[frame % 4];
  const cx = 6;
  const heights = [11, 13, 14, 13];
  const h = heights[frame % 4];
  const top = 15 - h;
  // dark silhouette
  for (let y = 0; y < h; y++) {
    const t = Math.abs((y / (h - 1)) * 2 - 1);
    const half = Math.max(0, Math.round((w / 2) * (1 - t)));
    const yy = top + y;
    px(ctx, cx - half, yy, half * 2 + 1, 1, C.ink);
  }
  // amber body with facets
  for (let y = 1; y < h - 1; y++) {
    const t = Math.abs((y / (h - 1)) * 2 - 1);
    const half = Math.max(0, Math.round(((w - 1) / 2) * (1 - t)));
    const yy = top + y;
    const shade = y < h * 0.4 ? C.emberHot : y < h * 0.72 ? C.ember : C.rust2;
    px(ctx, cx - half, yy, half * 2 + 1, 1, shade);
    if (half > 1) px(ctx, cx - half, yy, 1, 1, C.rust3);
    if (half > 2) px(ctx, cx + half, yy, 1, 1, C.rust1);
  }
  // facet line + spark
  const fy = top + Math.round(h * 0.55);
  px(ctx, cx, top + 2, 1, h - 5, C.rust2);
  px(ctx, cx - 1, top + 3, 2, 2, C.emberHot);
  dot(ctx, cx - 1, top + 3, C.white);
  dot(ctx, cx + 1, fy, C.emberDeep);
}

export function drawMemory(ctx: Ctx, frame: number): void {
  ctx.clearRect(0, 0, 16, 16);
  const lift = frame % 2 === 0 ? 0 : 1;
  ring(ctx, 8, 8 + lift, 6, 6, 'rgba(130,172,162,0.45)');
  // shard diamond
  for (let y = 0; y < 9; y++) {
    const half = Math.round((y < 4 ? y : 8 - y) * 0.9);
    span(ctx, 8 - half, 4 + lift + y, half * 2 + 1, C.ink);
  }
  for (let y = 1; y < 8; y++) {
    const half = Math.max(0, Math.round((y < 4 ? y - 1 : 7 - y) * 0.9));
    span(ctx, 8 - half, 4 + lift + y, half * 2 + 1, y < 4 ? C.teal2 : C.teal1);
  }
  dot(ctx, 7, 5 + lift, C.white);
  dot(ctx, 8, 10 + lift, C.ember);
  // broken halo
  dot(ctx, 2, 3 + lift, C.teal1);
  dot(ctx, 14, 12 - lift, C.teal1);
  // A suspended glass echo, three orbiting fragments and etched signal lines.
  line(ctx, 5, 7 + lift, 8, 3 + lift, '#d8f5dc');
  line(ctx, 8, 3 + lift, 11, 7 + lift, '#7ec6bb');
  line(ctx, 5, 7 + lift, 8, 13 + lift, '#477d83');
  line(ctx, 11, 7 + lift, 8, 13 + lift, '#a6e5d2');
  px(ctx, 6, 7 + lift, 5, 1, '#e5f9e3');
  px(ctx, frame ? 1 : 12, 5, 3, 2, '#8dc5b8');
  px(ctx, frame ? 12 : 1, 10, 2, 2, '#d1edd8');
}

function ring(ctx: Ctx, cx: number, cy: number, rx: number, ry: number, color: string): void {
  const steps = 40;
  for (let i = 0; i < steps; i++) {
    const a = (i / steps) * Math.PI * 2;
    dot(ctx, Math.round(cx + Math.cos(a) * rx), Math.round(cy + Math.sin(a) * ry), color);
  }
}

export function drawEmberHeart(ctx: Ctx, frame: number): void {
  ctx.clearRect(0, 0, 16, 16);
  const f = frame % 2;
  // metal cage
  px(ctx, 2, 5, 12, 8, C.ink);
  px(ctx, 3, 6, 10, 6, C.rust0);
  px(ctx, 3, 6, 10, 1, C.rust2);
  // flame core
  ellipse(ctx, 8, 9, 4, 3, C.emberDeep);
  ellipse(ctx, 8, 9, 3, 2, C.ember);
  px(ctx, 7, 6 - f, 2, 4, C.emberHot);
  dot(ctx, 8, 5 - f, C.white);
  // cage bars
  px(ctx, 5, 6, 1, 6, C.steel0);
  px(ctx, 10, 6, 1, 6, C.steel0);
  dot(ctx, 3, 7, C.steel2);
  dot(ctx, 12, 11, C.steel2);
}

export function drawCapsule(ctx: Ctx, frame: number, used: boolean): void {
  ctx.clearRect(0, 0, 16, 16);
  const glow = frame % 2 === 0;
  px(ctx, 1, 1, 14, 14, C.ink);
  px(ctx, 2, 2, 12, 12, used ? '#2b3033' : C.steel0);
  px(ctx, 2, 2, 12, 2, used ? '#343b3e' : C.steel1);
  px(ctx, 2, 12, 12, 2, C.ink2);
  // rivets
  for (const [x, y] of [
    [3, 3],
    [12, 3],
    [3, 12],
    [12, 12],
  ]) {
    dot(ctx, x, y, C.steel2);
  }
  // rune
  if (!used) {
    px(ctx, 6, 5, 4, 1, C.emberDeep);
    px(ctx, 5, 6, 1, 4, C.emberDeep);
    px(ctx, 10, 6, 1, 4, C.emberDeep);
    px(ctx, 6, 10, 4, 1, C.emberDeep);
    px(ctx, 7, 7, 2, 2, glow ? C.emberHot : C.ember);
    dot(ctx, 8, 8, C.white);
  } else {
    px(ctx, 6, 7, 4, 2, '#1b1f21');
  }
  px(ctx, 1, 1, 14, 1, 'rgba(255,255,255,0.06)');
}

export function drawCrate(ctx: Ctx, frame: number): void {
  ctx.clearRect(0, 0, 16, 16);
  const rust = frame % 2 === 0 ? C.rust1 : C.rust2;
  px(ctx, 0, 1, 16, 15, C.ink);
  px(ctx, 1, 2, 14, 13, C.rust0);
  px(ctx, 2, 3, 12, 11, rust);
  px(ctx, 2, 3, 12, 2, C.rust2);
  // banding
  px(ctx, 2, 7, 12, 2, C.ink2);
  px(ctx, 2, 8, 12, 1, C.steel0);
  for (let i = 0; i < 4; i++) {
    dot(ctx, 4 + i * 3, 4, C.steel1);
    dot(ctx, 4 + i * 3, 11, C.steel1);
  }
  // hazard corner
  px(ctx, 2, 13, 5, 1, C.emberDeep);
  dot(ctx, 3, 12, C.ember);
  // cracks
  line(ctx, 10, 4, 12, 6, C.ink2, 1);
  line(ctx, 5, 10, 7, 12, C.ink2, 1);
}

export function drawCrateShard(ctx: Ctx, variant: number): void {
  ctx.clearRect(0, 0, 8, 8);
  const r = seeded(100 + variant);
  for (let i = 0; i < 5; i++) {
    px(ctx, r() * 6, r() * 6, 1 + Math.floor(r() * 2), 1, i % 2 ? C.rust1 : C.rust2);
  }
  dot(ctx, 2, 2, C.ink2);
}

export function drawSpikes(ctx: Ctx): void {
  ctx.clearRect(0, 0, 16, 10);
  px(ctx, 0, 7, 16, 3, C.ink);
  px(ctx, 0, 7, 16, 1, C.steel1);
  for (let i = 0; i < 4; i++) {
    const x = 1 + i * 4;
    for (let y = 0; y < 7; y++) {
      const half = Math.max(0, Math.round((y / 6) * 1.6));
      span(ctx, x + 1 - half, 7 - y, half * 2 + 1, y < 2 ? C.boneMid : C.steel1);
    }
    dot(ctx, x + 1, 0, C.bone);
    dot(ctx, x + 2, 3, C.ink3);
  }
  for (let i = 0; i < 3; i++) dot(ctx, 2 + i * 6, 9, C.rust0);
}

/* ---------------- platforms ---------------- */

export function drawPlatform(ctx: Ctx, w: number, style: 'girder' | 'drift'): void {
  const h = 12;
  ctx.clearRect(0, 0, w, h);
  if (style === 'girder') {
    px(ctx, 0, 1, w, 10, C.ink);
    px(ctx, 1, 2, w - 2, 8, C.steel1);
    px(ctx, 1, 2, w - 2, 2, C.steel2);
    px(ctx, 2, 3, w - 4, 1, C.boneMid);
    px(ctx, 2, 2, w - 4, 1, C.rust3);
    // truss
    for (let x = 3; x < w - 4; x += 6) {
      line(ctx, x, 5, x + 3, 9, C.ink2, 1);
      line(ctx, x + 3, 5, x, 9, C.ink2, 1);
      dot(ctx, x, 5, C.rust1);
    }
    for (let x = 4; x < w - 4; x += 8) dot(ctx, x, 2, C.rust2);
    px(ctx, 0, 9, 2, 2, C.rust0);
    px(ctx, w - 2, 9, 2, 2, C.rust0);
  } else {
    px(ctx, 0, 2, w, 9, C.ink);
    px(ctx, 1, 3, w - 2, 7, C.steel1);
    px(ctx, 1, 3, w - 2, 2, C.rust2);
    px(ctx, 1, 3, w - 2, 1, C.bone);
    px(ctx, 2, 4, w - 4, 1, C.rust3);
    // end caps
    px(ctx, 0, 3, 2, 7, C.rust0);
    px(ctx, w - 2, 3, 2, 7, C.rust0);
    dot(ctx, 0, 3, C.emberHot);
    dot(ctx, w - 1, 3, C.emberHot);
    for (let x = 4; x < w - 4; x += 7) {
      px(ctx, x, 6, 4, 3, C.rust1);
      dot(ctx, x + 1, 7, C.emberHot);
    }
    // thruster
    const cx = w / 2;
    px(ctx, cx - 5, 10, 10, 2, C.ink);
    px(ctx, cx - 3, 11, 6, 1, C.emberDeep);
    dot(ctx, cx, 11, C.ember);
  }
}

export function drawCrumbling(ctx: Ctx, state: number): void {
  ctx.clearRect(0, 0, 32, 12);
  const jitter = state === 1 ? 1 : 0;
  px(ctx, 0 + jitter, 1, 32, 10, C.ink);
  px(ctx, 1 + jitter, 2, 30, 8, '#3a3a32');
  px(ctx, 1 + jitter, 2, 30, 2, '#5a594b');
  px(ctx, 3 + jitter, 3, 8, 1, '#6e6c5a');
  if (state >= 1) {
    line(ctx, 10, 2, 13, 9, C.ink, 1);
    line(ctx, 20, 2, 18, 9, C.ink, 1);
  }
  if (state >= 2) {
    line(ctx, 6, 4, 9, 9, C.ink, 1);
    line(ctx, 26, 3, 23, 9, C.ink, 1);
    px(ctx, 14, 8, 4, 2, C.ink);
  }
  dot(ctx, 5, 4, '#6c6a3c');
  dot(ctx, 28, 8, C.rust0);
}

/* ---------------- checkpoint + goal ---------------- */

export function drawLantern(ctx: Ctx, lit: boolean): void {
  ctx.clearRect(0, 0, 24, 42);
  // base
  px(ctx, 4, 37, 16, 4, C.ink);
  px(ctx, 5, 37, 14, 2, C.steel1);
  px(ctx, 10, 25, 4, 13, C.ink);
  px(ctx, 11, 25, 2, 12, C.steel0);
  px(ctx, 11, 27, 1, 6, C.steel2);
  // cage
  px(ctx, 5, 8, 14, 17, C.ink);
  px(ctx, 6, 9, 12, 15, C.rust0);
  px(ctx, 6, 9, 12, 3, C.rust1);
  px(ctx, 7, 12, 10, 11, C.ink2);
  px(ctx, 9, 6, 6, 3, C.ink);
  px(ctx, 10, 6, 4, 1, C.steel1);
  // glass
  if (lit) {
    px(ctx, 8, 13, 8, 9, C.emberDeep);
    px(ctx, 9, 14, 6, 7, C.ember);
    px(ctx, 10, 15, 4, 5, C.emberHot);
    px(ctx, 11, 16, 2, 3, C.white);
  } else {
    px(ctx, 8, 13, 8, 9, '#1c1a17');
    dot(ctx, 10, 17, '#3a3026');
  }
  // bars
  px(ctx, 8, 13, 1, 9, C.steel0);
  px(ctx, 15, 13, 1, 9, C.steel0);
  px(ctx, 7, 19, 10, 1, C.steel0);
  // roof
  px(ctx, 4, 7, 16, 2, C.ink);
  px(ctx, 6, 4, 12, 3, C.rust0);
  px(ctx, 9, 2, 6, 2, C.ink);
  dot(ctx, 14, 3, C.steel1);
  // chain
  for (let i = 0; i < 4; i++) dot(ctx, 12, 24 + i * 2, C.steel1);
}

export function drawBeacon(ctx: Ctx, lit: boolean): void {
  ctx.clearRect(0, 0, 44, 96);
  // plinth
  px(ctx, 2, 88, 40, 8, C.ink);
  px(ctx, 4, 87, 36, 4, C.steel0);
  px(ctx, 6, 86, 32, 2, C.steel1);
  // tower shaft
  px(ctx, 14, 26, 16, 62, C.ink);
  px(ctx, 16, 26, 12, 60, C.steel0);
  px(ctx, 16, 26, 3, 60, C.steel1);
  px(ctx, 19, 30, 1, 52, C.steel2);
  for (let y = 32; y < 84; y += 8) {
    px(ctx, 15, y, 14, 1, C.ink2);
    dot(ctx, 18, y + 1, C.rust2);
    dot(ctx, 26, y + 1, C.rust1);
  }
  // braces
  line(ctx, 15, 50, 28, 66, C.ink, 2);
  line(ctx, 28, 50, 15, 66, C.ink, 2);
  // lamp housing
  px(ctx, 6, 12, 32, 16, C.ink);
  px(ctx, 8, 13, 28, 13, C.steel0);
  px(ctx, 8, 13, 28, 3, C.steel1);
  px(ctx, 10, 16, 24, 8, C.ink2);
  if (lit) {
    px(ctx, 12, 17, 20, 6, C.emberDeep);
    px(ctx, 14, 18, 16, 4, C.ember);
    px(ctx, 17, 19, 10, 2, C.emberHot);
  } else {
    px(ctx, 12, 17, 20, 6, '#1a1714');
  }
  // bars
  for (let i = 0; i < 4; i++) px(ctx, 13 + i * 6, 16, 2, 8, C.steel0);
  // crown
  px(ctx, 10, 8, 24, 4, C.ink);
  px(ctx, 12, 6, 20, 3, C.rust0);
  px(ctx, 18, 2, 8, 5, C.ink);
  px(ctx, 20, 3, 4, 3, C.rust1);
  dot(ctx, 22, 4, C.steel1);
  // antenna
  px(ctx, 21, 0, 2, 2, C.steel1);
  // cables
  line(ctx, 8, 28, 3, 44, C.ink2, 1);
  line(ctx, 36, 28, 41, 50, C.ink2, 1);
}
