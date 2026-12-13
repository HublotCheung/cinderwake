/* © 2026 Hublot_Cheung · Non-commercial study and collaboration only.
   Crisp pixel drawing helpers — every primitive lands on integer pixels. */

export type Ctx = CanvasRenderingContext2D;

export function seeded(seed: number): () => number {
  let s = seed >>> 0 || 0x9e3779b9;
  return () => {
    s ^= s << 13;
    s ^= s >>> 17;
    s ^= s << 5;
    s >>>= 0;
    return s / 4294967296;
  };
}

export function makeCanvas(w: number, h: number): { canvas: HTMLCanvasElement; ctx: Ctx } {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;
  return { canvas, ctx };
}

export function px(ctx: Ctx, x: number, y: number, w: number, h: number, color: string): void {
  ctx.fillStyle = color;
  ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
}

export function dot(ctx: Ctx, x: number, y: number, color: string): void {
  px(ctx, x, y, 1, 1, color);
}

/** Thick pixel line via square plotting (no anti-aliasing). */
export function line(
  ctx: Ctx,
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  color: string,
  size = 1,
): void {
  let x = Math.round(x0);
  let y = Math.round(y0);
  const ex = Math.round(x1);
  const ey = Math.round(y1);
  const dx = Math.abs(ex - x);
  const dy = Math.abs(ey - y);
  const sx = x < ex ? 1 : -1;
  const sy = y < ey ? 1 : -1;
  let err = dx - dy;
  const off = Math.floor(size / 2);
  for (let guard = 0; guard < 4096; guard++) {
    ctx.fillStyle = color;
    ctx.fillRect(x - off, y - off, size, size);
    if (x === ex && y === ey) break;
    const e2 = 2 * err;
    if (e2 > -dy) {
      err -= dy;
      x += sx;
    }
    if (e2 < dx) {
      err += dx;
      y += sy;
    }
  }
}

export function ellipse(
  ctx: Ctx,
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  color: string,
): void {
  const cxr = Math.round(cx);
  const cyr = Math.round(cy);
  for (let y = -ry; y <= ry; y++) {
    const t = 1 - (y * y) / (ry * ry || 1);
    if (t < 0) continue;
    const w = Math.round(rx * Math.sqrt(t));
    ctx.fillStyle = color;
    ctx.fillRect(cxr - w, cyr + y, w * 2 + 1, 1);
  }
}

export function ring(
  ctx: Ctx,
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  color: string,
): void {
  const steps = Math.max(24, rx * 6);
  for (let i = 0; i < steps; i++) {
    const a = (i / steps) * Math.PI * 2;
    const x = Math.round(cx + Math.cos(a) * rx);
    const y = Math.round(cy + Math.sin(a) * ry);
    ctx.fillStyle = color;
    ctx.fillRect(x, y, 1, 1);
  }
}

/** Fill a span of a single scanline. */
export function span(ctx: Ctx, x: number, y: number, w: number, color: string): void {
  if (w <= 0) return;
  ctx.fillStyle = color;
  ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), 1);
}

/** Scatter deterministic noise dots inside a rect. */
export function speckle(
  ctx: Ctx,
  x: number,
  y: number,
  w: number,
  h: number,
  colors: string[],
  density: number,
  rand: () => number,
): void {
  const count = Math.floor(w * h * density);
  for (let i = 0; i < count; i++) {
    const sx = x + Math.floor(rand() * w);
    const sy = y + Math.floor(rand() * h);
    ctx.fillStyle = colors[Math.floor(rand() * colors.length)];
    ctx.fillRect(sx, sy, 1, 1);
  }
}

/** 50% checker dithering between a base fill and a colour, used for soft gradients. */
export function dither(
  ctx: Ctx,
  x: number,
  y: number,
  w: number,
  h: number,
  color: string,
  phase = 0,
): void {
  ctx.fillStyle = color;
  for (let yy = 0; yy < h; yy++) {
    for (let xx = (yy + phase) % 2; xx < w; xx += 2) {
      ctx.fillRect(x + xx, y + yy, 1, 1);
    }
  }
}

export function hline(ctx: Ctx, x: number, y: number, w: number, color: string): void {
  px(ctx, x, y, w, 1, color);
}

export function vline(ctx: Ctx, x: number, y: number, h: number, color: string): void {
  px(ctx, x, y, 1, h, color);
}

export function rectOutline(
  ctx: Ctx,
  x: number,
  y: number,
  w: number,
  h: number,
  color: string,
): void {
  hline(ctx, x, y, w, color);
  hline(ctx, x, y + h - 1, w, color);
  vline(ctx, x, y, h, color);
  vline(ctx, x + w - 1, y, h, color);
}

/** Soft radial glow sprite (used for lamps, embers, particles). */
export function radialGlow(
  ctx: Ctx,
  cx: number,
  cy: number,
  radius: number,
  color: string,
  intensity = 1,
): void {
  for (let r = radius; r >= 0; r--) {
    const t = 1 - r / radius;
    const a = Math.pow(t, 2.2) * intensity;
    ctx.globalAlpha = Math.min(1, a);
    ctx.fillStyle = color;
    for (let i = 0; i < 96; i++) {
      const ang = (i / 96) * Math.PI * 2;
      ctx.fillRect(
        Math.round(cx + Math.cos(ang) * r),
        Math.round(cy + Math.sin(ang) * r),
        1,
        1,
      );
    }
  }
  ctx.globalAlpha = 1;
}

export function wrapDraw(w: number, fn: (offset: number) => void): void {
  fn(0);
  fn(-w);
  fn(w);
}
