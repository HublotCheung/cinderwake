// © 2026 Hublot_Cheung · Non-commercial study and collaborative development only.
import { THEMES, LevelThemeId, Theme, mix, rgba, shade } from './palette';
import { Ctx, dot, ellipse, line, px, seeded, span, wrapDraw } from './canvas';

export interface BackgroundSet {
  sky: HTMLCanvasElement;
  far: HTMLCanvasElement;
  mid: HTMLCanvasElement;
  near: HTMLCanvasElement;
  fore: HTMLCanvasElement;
  fog: HTMLCanvasElement;
}

export const BG_W = 640;
export const BG_H = 270;

function gradient(ctx: Ctx, w: number, h: number, stops: [number, string][], dither = true): void {
  const r = seeded(7);
  for (let y = 0; y < h; y++) {
    const t = y / (h - 1);
    let a = stops[0];
    let b = stops[stops.length - 1];
    for (let i = 0; i < stops.length - 1; i++) {
      if (t >= stops[i][0] && t <= stops[i + 1][0]) {
        a = stops[i];
        b = stops[i + 1];
        break;
      }
    }
    const localT = (t - a[0]) / Math.max(0.0001, b[0] - a[0]);
    const color = mix(a[1], b[1], localT);
    span(ctx, 0, y, w, color);
    if (dither && y % 3 === 0) {
      for (let x = 0; x < w; x += 3) {
        if (r() > 0.7) dot(ctx, x + (y % 2), y, mix(a[1], b[1], Math.min(1, localT + 0.16)));
      }
    }
  }
}

function sky(theme: Theme, seedOffset: number): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = 480;
  canvas.height = 270;
  const ctx = canvas.getContext('2d')!;
  const r = seeded(31 + seedOffset);
  const sunX = theme.id === 'rail' ? 330 : theme.id === 'marsh' ? 180 : 372;
  const sunY = theme.id === 'marsh' ? 86 : 96;

  gradient(ctx, 480, 270, [
    [0, theme.skyTop],
    [0.42, theme.skyMid],
    [0.72, theme.skyLow],
    [1, mix(theme.skyLow, theme.skyTop, 0.35)],
  ]);

  // sun / dead light
  for (let i = 46; i > 0; i -= 2) {
    ctx.globalAlpha = 0.012;
    ellipse(ctx, sunX, sunY, i, i, theme.sun);
  }
  ctx.globalAlpha = 1;
  ellipse(ctx, sunX, sunY, 19, 19, rgba(theme.sun, 0.18));
  ellipse(ctx, sunX, sunY, 14, 14, rgba(theme.sun, 0.35));
  ellipse(ctx, sunX, sunY, 10, 10, theme.sun);
  // dither the disc edge
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    dot(ctx, Math.round(sunX + Math.cos(a) * 11), Math.round(sunY + Math.sin(a) * 11), rgba(theme.sun, 0.5));
  }

  // high cloud bands
  for (let band = 0; band < 4; band++) {
    const y = 34 + band * 26 + Math.floor(r() * 12);
    const w = 120 + Math.floor(r() * 180);
    const x = Math.floor(r() * 480);
    for (let i = 0; i < w; i += 4) {
      const yy = y + Math.round(Math.sin(i * 0.06 + band) * 2);
      span(ctx, (x + i) % 480, yy, 4, rgba(theme.haze, 0.06 + band * 0.01));
      if (i % 12 === 0) dot(ctx, (x + i) % 480, yy + 1, rgba(theme.haze, 0.1));
    }
  }
  // low haze
  for (let y = 190; y < 270; y++) {
    const a = ((y - 190) / 80) * 0.28;
    span(ctx, 0, y, 480, rgba(theme.haze, a * 0.5));
  }
  // distant embers in the air
  for (let i = 0; i < 26; i++) {
    if (r() > 0.45) {
      dot(ctx, Math.floor(r() * 480), Math.floor(40 + r() * 200), rgba(theme.glows[0], 0.12 + r() * 0.18));
    }
  }
  return canvas;
}

interface Building {
  x: number;
  w: number;
  h: number;
  style: number;
  lit: number[];
  antenna: boolean;
}

function makeBuildings(r: () => number, count: number, minH: number, maxH: number): Building[] {
  const out: Building[] = [];
  let x = 0;
  for (let i = 0; i < count; i++) {
    const w = 22 + Math.floor(r() * 58);
    const h = minH + Math.floor(r() * (maxH - minH));
    const style = Math.floor(r() * 4);
    const lit: number[] = [];
    const rows = Math.floor(h / 11);
    const cols = Math.max(1, Math.floor(w / 9));
    for (let ry = 1; ry < rows; ry++) {
      for (let cx = 1; cx < cols; cx++) {
        if (r() > 0.88) lit.push(ry * 100 + cx);
      }
    }
    out.push({ x, w, h, style, lit, antenna: r() > 0.66 });
    x += w + 4 + Math.floor(r() * 22);
  }
  return out;
}

function drawBuilding(
  ctx: Ctx,
  b: Building,
  ox: number,
  baseY: number,
  body: string,
  rim: string,
  th: Theme,
): void {
  const x = b.x + ox;
  const top = baseY - b.h;
  px(ctx, x, top, b.w, b.h, body);
  // broken crown
  if (b.style === 0) {
    px(ctx, x + 2, top - 3, Math.max(4, b.w - 8), 3, body);
    px(ctx, x + 6, top - 6, Math.max(3, b.w - 14), 3, body);
  } else if (b.style === 1) {
    px(ctx, x, top, b.w * 0.55, 4, body);
    px(ctx, x + b.w * 0.62, top + 2, b.w * 0.38, 6, body);
  } else if (b.style === 2) {
    // sloped roof
    for (let i = 0; i < 8; i++) px(ctx, x + i, top - 8 + i, b.w - i * 2, 1, body);
  } else {
    px(ctx, x + 4, top - 2, 5, 4, body);
    px(ctx, x + b.w - 9, top - 1, 4, 3, body);
  }
  // top rim light
  if (b.h > 40) px(ctx, x + 2, top - 1, b.w - 4, 1, rim);

  // window grid
  for (const code of b.lit) {
    const row = Math.floor(code / 100);
    const col = code % 100;
    const wx = x + 3 + col * 9;
    const wy = top + row * 11;
    if (wx + 2 < x + b.w - 2 && wy < baseY - 4) {
      px(ctx, wx, wy, 2, 3, rgba(th.glows[0], 0.7));
      dot(ctx, wx, wy, rgba(th.glows[1], 0.8));
    }
  }
  // dark window hints
  const r = seeded(Math.round(b.x * 13 + b.h));
  for (let i = 0; i < b.w * b.h * 0.0016 * 10; i++) {
    const wx = x + 3 + Math.floor(r() * (b.w - 6));
    const wy = top + 4 + Math.floor(r() * (b.h - 8));
    dot(ctx, wx, wy, rgba(th.skyTop, 0.5));
  }
  // antenna
  if (b.antenna) {
    const ax = x + Math.floor(b.w / 2);
    line(ctx, ax, top - 2, ax, top - 14 - Math.floor(r() * 10), body, 1);
    dot(ctx, ax, top - 17, rgba(th.glows[0], 0.55));
    line(ctx, ax - 3, top - 10, ax + 3, top - 10, body, 1);
  }
  // side seam
  px(ctx, x + b.w - 1, top + 2, 1, b.h - 4, rgba('#000000', 0.12));
}

function farLayer(theme: Theme): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = BG_W;
  canvas.height = BG_H;
  const ctx = canvas.getContext('2d')!;
  const r = seeded(theme.id.length * 97 + 13);
  const baseY = 246;

  if (theme.id === 'marsh') {
    // low dead forest
    const hills = 12;
    for (let i = 0; i < hills; i++) {
      const h = 18 + Math.floor(r() * 34);
      px(ctx, (i * 58 + Math.floor(r() * 20)) % BG_W, baseY - h, 70, h + 20, theme.far);
    }
    for (let t = 0; t < 10; t++) {
      const x = Math.floor(r() * BG_W);
      const h = 34 + Math.floor(r() * 46);
      wrapDraw(BG_W, (ox) => {
        line(ctx, x + ox, baseY, x + ox + 4, baseY - h, theme.far, 2);
        for (let b = 1; b < 5; b++) {
          const by = baseY - (h * b) / 5;
          line(ctx, x + ox + (b * 1.2), by, x + ox + (b % 2 ? 9 : -7) + b * 2, by - 8, theme.far, 1);
        }
      });
    }
  } else if (theme.id === 'rail') {
    // distant ridgeline + pylons
    for (let i = 0; i < 26; i++) {
      const h = 30 + Math.floor(r() * 40);
      const x = (i * 31 + Math.floor(r() * 14)) % BG_W;
      ctx.beginPath();
      for (let k = 0; k < 40; k++) {
        const xx = x + k * 2;
        const yy = baseY - h - Math.sin(k * 0.3 + i) * 6;
        px(ctx, xx % BG_W, yy, 2, baseY - yy, theme.far);
      }
    }
    for (let i = 0; i < 7; i++) {
      const x = 30 + i * 92 + Math.floor(r() * 20);
      wrapDraw(BG_W, (ox) => {
        line(ctx, x + ox, baseY, x + ox - 4, baseY - 70, theme.far, 3);
        line(ctx, x + ox, baseY, x + ox + 4, baseY - 70, theme.far, 3);
        for (let y = 30; y < 70; y += 12) line(ctx, x + ox - 4, baseY - y, x + ox + 4, baseY - y, theme.far, 1);
      });
    }
  } else if (theme.id === 'spire') {
    const buildings = makeBuildings(r, 12, 70, 170);
    for (const b of buildings) {
      for (const ox of [-BG_W, 0, BG_W]) drawBuilding(ctx, b, ox, baseY, theme.far, rgba(theme.glows[0], 0.26), theme);
    }
    // giant distant spire
    for (const ox of [-BG_W, 0, BG_W]) {
      const cx = 500 + ox;
      for (let y = 0; y < 190; y++) {
        const t = y / 190;
        const w = Math.round(26 * (1 - t) + 4);
        px(ctx, cx - w / 2, 56 + y, w, 1, theme.far);
      }
      line(ctx, cx, 56, cx, 30, theme.far, 1);
      dot(ctx, cx, 29, rgba(theme.glows[0], 0.7));
    }
  } else {
    // distant furnace haze
    for (let y = 150; y < 244; y++) {
      const a = (1 - Math.abs(y - 205) / 55) * 0.1;
      if (a > 0) span(ctx, 0, y, BG_W, rgba(theme.glows[0], a));
    }
    const buildings = makeBuildings(r, 16, 50, 132);
    for (const b of buildings) {
      for (const ox of [-BG_W, 0, BG_W]) drawBuilding(ctx, b, ox, baseY, theme.far, rgba(theme.haze, 0.32), theme);
    }
    // second, taller industrial pass
    for (let i = 0; i < 9; i++) {
      const x = 18 + i * 72 + Math.floor(r() * 26);
      const w = 26 + Math.floor(r() * 34);
      const h = 96 + Math.floor(r() * 86);
      for (const ox of [-BG_W, 0, BG_W]) {
        px(ctx, x + ox, baseY - h, w, h, theme.far);
        // broken roofline
        for (let k = 0; k < 3; k++) {
          const rw = Math.max(4, w - k * 9);
          px(ctx, x + ox + k * 3, baseY - h - 3 - k * 2, rw, 4, theme.far);
        }
        // chimney
        px(ctx, x + w - 10 + ox, baseY - h - 34, 6, 34, theme.far);
        px(ctx, x + w - 10 + ox, baseY - h - 34, 6, 1, rgba(theme.haze, 0.35));
        dot(ctx, x + w - 7 + ox, baseY - h - 37, rgba(theme.glows[0], 0.5));
        // furnace glow at the base
        if (i % 2 === 0) {
          px(ctx, x + 6 + ox, baseY - 12, 5, 7, rgba(theme.glows[0], 0.22));
          dot(ctx, x + 8 + ox, baseY - 9, rgba(theme.glows[1], 0.5));
        }
        // pipework
        line(ctx, x + 4 + ox, baseY - h + 12, x + w - 6 + ox, baseY - h + 12, theme.far, 1);
        line(ctx, x + w - 4 + ox, baseY - h + 12, x + w - 4 + ox, baseY - 20, theme.far, 1);
      }
    }
    // cranes and cables
    for (let i = 0; i < 3; i++) {
      const x = 80 + i * 190 + Math.floor(r() * 40);
      for (const ox of [-BG_W, 0, BG_W]) {
        line(ctx, x + ox, baseY, x + ox, baseY - 96, theme.far, 2);
        line(ctx, x + ox - 34, baseY - 92, x + ox + 26, baseY - 88, theme.far, 2);
        line(ctx, x + ox, baseY - 106, x + ox + 34, baseY - 92, theme.far, 1);
        for (let c = 0; c < 4; c++) line(ctx, x + ox - 30 + c * 14, baseY - 91, x + ox - 30 + c * 14, baseY - 74, theme.far, 1);
        line(ctx, x + ox + 34, baseY - 92, x + ox + 34, baseY - 62, theme.far, 1);
        px(ctx, x + ox + 32, baseY - 62, 5, 3, theme.far);
      }
    }
    // sagging power lines
    for (let i = 0; i < 5; i++) {
      const x0 = 30 + i * 128;
      for (let k = 0; k < 60; k++) {
        const t = k / 59;
        const x = x0 + t * 118;
        const y = baseY - 118 + Math.sin(t * Math.PI) * 18;
        dot(ctx, x % BG_W, y, rgba(theme.near, 0.75));
      }
    }
  }

  // atmospheric veil
  for (let y = 130; y < 270; y++) {
    const a = ((y - 130) / 140) * 0.16;
    span(ctx, 0, y, BG_W, rgba(theme.haze, a));
  }
  return canvas;
}

function midLayer(theme: Theme): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = BG_W;
  canvas.height = BG_H;
  const ctx = canvas.getContext('2d')!;
  const r = seeded(theme.id.length * 31 + 77);
  const baseY = 262;
  const body = theme.mid;
  const rim = rgba(theme.haze, 0.18);

  if (theme.id === 'rust') {
    // collapsed overpass
    for (const ox of [-BG_W, 0, BG_W]) {
      px(ctx, 0 + ox, 176, BG_W, 12, body);
      px(ctx, 0 + ox, 176, BG_W, 2, rim);
      for (let x = 18; x < BG_W; x += 92) {
        px(ctx, x + ox, 188, 16, 74, body);
        px(ctx, x + 4 + ox, 188, 2, 74, rgba(theme.haze, 0.1));
        px(ctx, x - 4 + ox, 188, 24, 4, body);
        // broken span
        if (r() > 0.68) {
          px(ctx, x + 30 + ox, 176, 26, 12, rgba('#000000', 0));
        }
      }
      // factory halls
      for (let i = 0; i < 4; i++) {
        const w = 90 + Math.floor(r() * 70);
        const h = 52 + Math.floor(r() * 44);
        const x = i * 160 + Math.floor(r() * 30);
        px(ctx, x + ox, baseY - h, w, h, body);
        // sawtooth roof
        for (let k = 0; k < 4; k++) {
          px(ctx, x + k * 22 + ox, baseY - h - 8, 22, 8, body);
          line(ctx, x + k * 22 + ox, baseY - h, x + k * 22 + 20 + ox, baseY - h - 8, rgba(theme.haze, 0.1), 1);
        }
        // smokestacks
        px(ctx, x + w - 18 + ox, baseY - h - 44, 8, 44, body);
        px(ctx, x + w - 18 + ox, baseY - h - 44, 8, 2, rim);
        dot(ctx, x + w - 15 + ox, baseY - h - 47, rgba(theme.glows[0], 0.45));
        for (let s = 0; s < 6; s++) {
          ellipse(ctx, x + w - 15 + ox + Math.sin(s * 1.7) * 5, baseY - h - 54 - s * 8, 4 + s * 2, 2 + s, rgba(theme.haze, 0.05));
        }
        // windows
        for (let wy = baseY - h + 10; wy < baseY - 8; wy += 12) {
          for (let wx = x + 8; wx < x + w - 10; wx += 14) {
            if (r() > 0.8) px(ctx, wx + ox, wy, 3, 4, rgba(theme.glows[0], 0.22));
          }
        }
      }
    }
  } else if (theme.id === 'rail') {
    // elevated rail arches
    for (const ox of [-BG_W, 0, BG_W]) {
      px(ctx, 0 + ox, 142, BG_W, 9, body);
      px(ctx, 0 + ox, 142, BG_W, 1, rim);
      px(ctx, 0 + ox, 151, BG_W, 3, shade(body, -0.2));
      for (let x = 20; x < BG_W; x += 74) {
        // trestle arch
        line(ctx, x + ox, 154, x + 18 + ox, 240, body, 7);
        line(ctx, x + 56 + ox, 154, x + 38 + ox, 240, body, 7);
        line(ctx, x + 18 + ox, 240, x + 38 + ox, 240, body, 5);
        for (let k = 1; k < 4; k++) {
          const y = 154 + k * 22;
          line(ctx, x + ox + 4 + k * 2, y, x + ox + 52 - k * 2, y, body, 2);
        }
      }
      // hanging cable
      for (let i = 0; i < 5; i++) {
        const x = 40 + i * 128;
        for (let k = 0; k < 40; k++) {
          const y = 152 + k * 2;
          dot(ctx, (x + ox + Math.round(Math.sin(k * 0.16 + i) * 7)) % BG_W, y, rgba(theme.near, 0.7));
        }
      }
      // broken train car
      const tx = 250 + ox;
      px(ctx, tx, 108, 74, 30, body);
      px(ctx, tx + 4, 112, 18, 12, rgba(theme.haze, 0.12));
      px(ctx, tx + 26, 112, 18, 12, rgba(theme.haze, 0.12));
      px(ctx, tx + 48, 112, 18, 12, rgba(theme.haze, 0.12));
      px(ctx, tx + 4, 132, 66, 3, shade(body, -0.3));
      // bogies + coupler so the car reads as a rail vehicle
      for (const bx of [tx + 12, tx + 58]) {
        px(ctx, bx, 135, 12, 5, shade(body, -0.32));
        px(ctx, bx + 2, 140, 8, 2, shade(body, -0.45));
        dot(ctx, bx + 3, 140, rgba(theme.haze, 0.35));
        dot(ctx, bx + 8, 140, rgba(theme.haze, 0.35));
      }
      px(ctx, tx + 74, 128, 8, 2, shade(body, -0.2));
      for (let wx = 0; wx < 3; wx++) {
        px(ctx, tx + 7 + wx * 22, 114, 12, 8, rgba(theme.glows[0], 0.08));
      }
    }
  } else if (theme.id === 'marsh') {
    // twisted trees + stilt shacks
    for (const ox of [-BG_W, 0, BG_W]) {
      for (let t = 0; t < 9; t++) {
        const x = 20 + t * 72 + Math.floor(r() * 24);
        const h = 80 + Math.floor(r() * 70);
        const y0 = 268;
        line(ctx, x + ox, y0, x + 6 + ox, y0 - h, body, 5);
        for (let b = 1; b < 7; b++) {
          const by = y0 - (h * b) / 7;
          const dir = b % 2 ? 1 : -1;
          const len = 20 + Math.floor(r() * 22) - b * 2;
          line(ctx, x + 4 + ox, by, x + 4 + dir * len + ox, by - 10 - Math.floor(r() * 14), body, 2);
          if (b > 3) line(ctx, x + 4 + dir * len + ox, by - 10, x + 4 + dir * (len + 8) + ox, by - 4, body, 1);
        }
        // hanging moss
        for (let m = 0; m < 4; m++) {
          const mx = x + Math.floor(r() * 30) - 8;
          dot(ctx, mx + ox, y0 - h + 30 + Math.floor(r() * 50), rgba(theme.moss, 0.35));
        }
      }
      // stilt shack
      const sx = 470 + ox;
      px(ctx, sx, 196, 66, 34, body);
      px(ctx, sx, 196, 66, 2, rim);
      px(ctx, sx + 8, 198, 14, 12, rgba(theme.glows[0], 0.12));
      line(ctx, sx + 10, 230, sx + 6, 262, body, 2);
      line(ctx, sx + 56, 230, sx + 60, 262, body, 2);
      for (let m = 0; m < 6; m++) dot(ctx, sx + 4 + m * 11, 230, rgba(theme.moss, 0.4));
    }
  } else {
    // spire: broken cathedral towers
    for (const ox of [-BG_W, 0, BG_W]) {
      for (let i = 0; i < 5; i++) {
        const x = i * 140 + 20;
        const w = 56 + Math.floor(r() * 22);
        const h = 90 + Math.floor(r() * 70);
        px(ctx, x + ox, 262 - h, w, h, body);
        // pointed roof
        for (let k = 0; k < 34; k++) {
          const ww = Math.max(2, w - k * 2);
          px(ctx, x + ox + (w - ww) / 2, 262 - h - k, ww, 1, body);
        }
        // window
        px(ctx, x + w / 2 - 4 + ox, 262 - h + 24, 8, 22, rgba(theme.skyLow, 0.5));
        px(ctx, x + w / 2 - 4 + ox, 262 - h + 24, 8, 2, rgba(theme.glows[0], 0.2));
        // flying buttress
        line(ctx, x + ox, 262 - h + 30, x + 28 + ox, 262 - h + 62, body, 4);
        for (let k = 0; k < 3; k++) dot(ctx, x + 10 + k * 9 + ox, 262 - h + 40 + k * 6, rgba(theme.glows[0], 0.14));
      }
      // giant chains
      for (let c = 0; c < 4; c++) {
        const x = 100 + c * 160;
        for (let k = 0; k < 60; k++) dot(ctx, x + ox + Math.round(Math.sin(k * 0.05) * 3), k * 3, rgba(theme.near, 0.6));
      }
    }
  }

  // ground fog
  for (let y = 214; y < 270; y++) {
    const a = ((y - 214) / 56) * 0.28;
    span(ctx, 0, y, BG_W, rgba(theme.haze, a));
  }
  return canvas;
}

function nearLayer(theme: Theme): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = BG_W;
  canvas.height = BG_H;
  const ctx = canvas.getContext('2d')!;
  const r = seeded(theme.id.length * 53 + 5);
  const body = theme.near;
  const rim = rgba(theme.haze, 0.14);

  for (const ox of [-BG_W, 0, BG_W]) {
    // ground mounds (spire floats above an abyss, so skip them there)
    for (let i = 0; i < (theme.id === 'spire' ? 0 : 10); i++) {
      const x = i * 70 + Math.floor(r() * 20);
      const h = 30 + Math.floor(r() * 50);
      for (let y = 0; y < h; y++) {
        const w = Math.round(60 * Math.sin(((y / h) * Math.PI) / 2));
        px(ctx, x + ox + (60 - w) / 2, 270 - h + y, w, 1, body);
      }
    }
    // dead trees / poles
    for (let i = 0; i < 7; i++) {
      const x = 30 + i * 96 + Math.floor(r() * 40);
      const h = 50 + Math.floor(r() * 60);
      line(ctx, x + ox, 270, x + 4 + ox, 270 - h, body, 3);
      for (let b = 0; b < 4; b++) {
        const by = 270 - 18 - b * (h / 6);
        line(ctx, x + 3 + ox, by, x + (b % 2 ? 16 : -12) + ox, by - 9, body, 1);
      }
      if (i % 2 === 0) {
        line(ctx, x + 4 + ox, 270, x + 4 + ox, 210, rgba(theme.tileLight, 0.35), 1);
        for (let k = 0; k < 3; k++) line(ctx, x + 4 + ox, 218 + k * 16, x + 14 + ox, 218 + k * 16, rgba(theme.tileLight, 0.3), 1);
      }
      dot(ctx, x + 4 + ox, 270 - h, rim);
    }
    // rubble
    for (let i = 0; i < 24; i++) {
      const x = Math.floor(r() * BG_W);
      const w = 4 + Math.floor(r() * 16);
      const h = 2 + Math.floor(r() * 7);
      px(ctx, x + ox, 264 - h, w, h, body);
      if (r() > 0.7) px(ctx, x + ox, 264 - h, w, 1, rim);
    }
    // fence
    if (theme.id === 'rust' || theme.id === 'rail') {
      for (let i = 0; i < 9; i++) {
        const x = 10 + i * 76;
        line(ctx, x + ox, 268, x + ox + 2, 238, body, 1);
        line(ctx, x + ox + 2, 238, x + ox + 30, 236, body, 1);
        line(ctx, x + ox + 30, 236, x + ox + 32, 268, body, 1);
      }
    }
  }
  return canvas;
}

function foreLayer(theme: Theme): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = BG_W;
  canvas.height = 120;
  const ctx = canvas.getContext('2d')!;
  const r = seeded(theme.id.length * 19 + 211);
  const body = theme.fore;

  for (const ox of [-BG_W, 0, BG_W]) {
    for (let i = 0; i < 28; i++) {
      const x = Math.floor(r() * BG_W);
      const h = 8 + Math.floor(r() * 34);
      // weeds / rebar
      for (let k = 0; k < 4; k++) {
        line(ctx, x + ox + k * 2, 120, x + ox + k * 2 + (r() > 0.5 ? 3 : -3), 120 - h, body, 1);
      }
    }
    for (let i = 0; i < 8; i++) {
      const x = Math.floor(r() * BG_W);
      const w = 14 + Math.floor(r() * 40);
      const h = 10 + Math.floor(r() * 22);
      px(ctx, x + ox, 120 - h, w, h, body);
    }
    // large foreground silhouette only every other offset
    if (theme.id === 'rail') {
      const x = 180 + ox;
      line(ctx, x, 120, x + 20, 20, body, 6);
      line(ctx, x + 20, 20, x + 54, 112, body, 5);
      line(ctx, x + 14, 62, x + 46, 58, body, 3);
    }
  }
  return canvas;
}

function fogLayer(theme: Theme): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 96;
  const ctx = canvas.getContext('2d')!;
  const r = seeded(theme.id.length + 401);
  for (let i = 0; i < 26; i++) {
    const cx = Math.floor(r() * 256);
    const cy = 30 + Math.floor(r() * 50);
    const rx = 24 + Math.floor(r() * 60);
    const ry = 6 + Math.floor(r() * 12);
    for (let k = 0; k < 4; k++) ellipse(ctx, cx, cy, rx - k * 5, ry - k, rgba(theme.haze, 0.035));
  }
  return canvas;
}

export function buildBackgrounds(themeId: LevelThemeId, seedOffset: number): BackgroundSet {
  const theme = THEMES[themeId];
  return {
    sky: sky(theme, seedOffset),
    far: farLayer(theme),
    mid: midLayer(theme),
    near: nearLayer(theme),
    fore: foreLayer(theme),
    fog: fogLayer(theme),
  };
}

/** A composed title-screen vista: wide skyline with the spire on the right. */
export function buildTitleBackdrop(themeId: LevelThemeId): HTMLCanvasElement {
  const theme = THEMES[themeId];
  const set = buildBackgrounds(themeId, 3);
  const canvas = document.createElement('canvas');
  canvas.width = 1920;
  canvas.height = 1080;
  const ctx = canvas.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;
  // sky
  const skyC = document.createElement('canvas');
  skyC.width = 480;
  skyC.height = 270;
  skyC.getContext('2d')!.drawImage(set.sky, 0, 0);
  ctx.drawImage(skyC, 0, 0, 1920, 1080);
  // far
  ctx.globalAlpha = 0.95;
  ctx.drawImage(set.far, 0, 0, 640, 270, -300, 30, 2560, 1080);
  // Spire silhouette, right side
  const sx = 1500;
  for (let y = 0; y < 780; y++) {
    const t = y / 780;
    const w = Math.round(150 * (1 - t * 0.85) + 8);
    px(ctx, sx - w / 2, 170 + y, w, 1, '#1a1217');
  }
  for (let i = 0; i < 26; i++) {
    const y = 220 + i * 26;
    px(ctx, sx - 42, y, 84, 1, 'rgba(0,0,0,0.25)');
  }
  // lamp glow at the top
  for (let i = 90; i > 0; i -= 3) {
    ctx.globalAlpha = 0.008 + (i / 90) * 0.004;
    ellipse(ctx, sx, 168, i, i, theme.glows[0]);
  }
  ctx.globalAlpha = 1;
  ellipse(ctx, sx, 168, 13, 13, theme.glows[0]);
  ellipse(ctx, sx, 168, 7, 7, '#ffe0b0');
  // mid
  ctx.globalAlpha = 1;
  ctx.drawImage(set.mid, 0, 0, 640, 270, -200, 180, 2400, 1012);
  // ground band
  ctx.drawImage(set.near, 0, 0, 640, 270, 0, 540, 1920, 810);
  ctx.globalAlpha = 1;
  // heavy vignette handled in CSS
  return canvas;
}
