// © 2026 Hublot_Cheung · Non-commercial study and collaborative development only.
import { LevelThemeId, THEMES, rgba, shade } from './palette';
import { Ctx, dot, line, px, seeded, span } from './canvas';

export const PROP_KEYS = [
  'tree',
  'barrel',
  'sign',
  'pipe',
  'fence',
  'rubble',
  'lamp',
  'banner',
  'chain',
] as const;
export type PropKey = (typeof PROP_KEYS)[number];

const SIZES: Record<PropKey, [number, number]> = {
  tree: [48, 84],
  barrel: [18, 24],
  sign: [22, 28],
  pipe: [40, 26],
  fence: [40, 22],
  rubble: [30, 16],
  lamp: [14, 44],
  banner: [20, 46],
  chain: [10, 56],
};

function drawTree(ctx: Ctx, th: ReturnType<typeof t>, variant: number): void {
  const w = 48;
  const h = 84;
  const r = seeded(11 + variant * 13);
  const base = h - 1;
  line(ctx, 24, base, 24 + variant * 2, 40, th.trunk, 4);
  line(ctx, 24, base, 21, 44, th.trunk, 2);
  for (let b = 0; b < 6; b++) {
    const y = 66 - b * 8;
    const dir = b % 2 === 0 ? 1 : -1;
    const len = 12 + Math.floor(r() * 10);
    line(ctx, 23, y, 23 + dir * len, y - 10 - Math.floor(r() * 8), th.trunk, 2);
    line(ctx, 23 + dir * len, y - 10, 23 + dir * (len + 7), y - 3, th.trunk, 1);
  }
  line(ctx, 24, 46, 33, 26, th.trunk, 2);
  line(ctx, 33, 26, 41, 22, th.trunk, 1);
  line(ctx, 26, 54, 14, 34, th.trunk, 1);
  // hanging debris
  for (let i = 0; i < 5; i++) {
    dot(ctx, 8 + Math.floor(r() * 32), 40 + Math.floor(r() * 38), th.moss);
  }
  // root
  line(ctx, 24, base, 17, h - 1, th.trunk, 2);
  line(ctx, 24, base, 31, h - 1, th.trunk, 2);
  // rim light
  line(ctx, 25, base - 2, 25 + variant, 42, th.rim, 1);
}

function drawBarrel(ctx: Ctx, th: ReturnType<typeof t>): void {
  px(ctx, 3, 3, 12, 19, '#090b0d');
  px(ctx, 4, 4, 10, 17, th.metalDark);
  px(ctx, 4, 4, 10, 2, th.metal);
  px(ctx, 4, 10, 10, 2, th.rust);
  px(ctx, 4, 16, 10, 2, th.rust);
  px(ctx, 5, 5, 2, 14, th.rim);
  dot(ctx, 12, 6, th.accent);
  dot(ctx, 6, 13, th.accent);
  px(ctx, 2, 20, 14, 2, '#090b0d');
}

function drawSign(ctx: Ctx, th: ReturnType<typeof t>): void {
  px(ctx, 10, 8, 2, 19, '#090b0d');
  px(ctx, 1, 2, 20, 14, '#090b0d');
  px(ctx, 2, 3, 18, 12, th.wood);
  px(ctx, 2, 3, 18, 2, th.woodLight);
  // painted chevron
  line(ctx, 5, 7, 9, 11, th.accent, 1);
  line(ctx, 9, 11, 5, 15, th.accent, 1);
  line(ctx, 13, 7, 17, 11, th.accent, 1);
  line(ctx, 17, 11, 13, 15, th.accent, 1);
  dot(ctx, 4, 4, th.rust);
}

function drawPipe(ctx: Ctx, th: ReturnType<typeof t>): void {
  px(ctx, 0, 8, 40, 10, '#090b0d');
  px(ctx, 1, 9, 38, 8, th.metalDark);
  px(ctx, 1, 9, 38, 2, th.metal);
  px(ctx, 1, 15, 38, 2, '#101417');
  for (let x = 5; x < 38; x += 11) {
    px(ctx, x, 8, 3, 10, th.rust);
    dot(ctx, x + 1, 11, th.rim);
  }
  px(ctx, 0, 6, 6, 14, '#090b0d');
  px(ctx, 1, 7, 4, 12, th.metalDark);
  px(ctx, 34, 6, 6, 14, '#090b0d');
  px(ctx, 35, 7, 4, 12, th.metalDark);
  px(ctx, 12, 18, 2, 8, th.rust);
  dot(ctx, 12, 25, '#1b1b18');
}

function drawFence(ctx: Ctx, th: ReturnType<typeof t>): void {
  for (let i = 0; i < 5; i++) {
    const x = 2 + i * 9;
    px(ctx, x, 4, 2, 18, '#090b0d');
    px(ctx, x, 4, 1, 17, th.metal);
    dot(ctx, x, 4, th.rust);
  }
  px(ctx, 1, 7, 38, 1, th.metalDark);
  px(ctx, 1, 14, 38, 1, th.metalDark);
  px(ctx, 30, 2, 8, 4, th.rust);
  px(ctx, 31, 3, 6, 2, th.metalDark);
}

function drawRubble(ctx: Ctx, th: ReturnType<typeof t>, variant: number): void {
  const r = seeded(90 + variant);
  for (let i = 0; i < 8; i++) {
    const w = 3 + Math.floor(r() * 8);
    const h = 2 + Math.floor(r() * 9);
    const x = Math.floor(r() * (30 - w));
    const y = 15 - h;
    px(ctx, x, y, w, h, th.rubble);
    if (r() > 0.5) px(ctx, x, y, w, 1, th.rubbleLight);
  }
  px(ctx, 2, 14, 26, 2, th.rubble);
  dot(ctx, 8, 11, th.rust);
  dot(ctx, 20, 12, th.moss);
}

function drawLamp(ctx: Ctx, th: ReturnType<typeof t>): void {
  px(ctx, 5, 40, 6, 4, '#090b0d');
  px(ctx, 6, 39, 4, 2, th.metalDark);
  px(ctx, 6, 20, 3, 19, '#090b0d');
  px(ctx, 7, 20, 1, 18, th.metal);
  px(ctx, 3, 4, 9, 6, '#090b0d');
  px(ctx, 4, 5, 7, 4, th.metalDark);
  px(ctx, 5, 9, 5, 10, '#090b0d');
  px(ctx, 6, 10, 3, 8, th.glowDeep);
  px(ctx, 7, 11, 1, 5, th.glow);
  px(ctx, 3, 3, 9, 1, th.metal);
  dot(ctx, 10, 3, th.rust);
}

function drawBanner(ctx: Ctx, th: ReturnType<typeof t>): void {
  px(ctx, 0, 0, 20, 1, '#090b0d');
  px(ctx, 2, 1, 16, 38, '#090b0d');
  px(ctx, 3, 2, 14, 34, th.cloth);
  px(ctx, 3, 2, 14, 2, shade(th.cloth, 0.12));
  // sigil
  px(ctx, 8, 10, 4, 4, th.accent);
  px(ctx, 7, 13, 6, 2, th.accent);
  px(ctx, 9, 15, 2, 6, th.accent);
  dot(ctx, 10, 11, '#fff3d8');
  // ragged hem
  px(ctx, 3, 36, 3, 4, th.cloth);
  px(ctx, 8, 36, 4, 6, th.cloth);
  px(ctx, 14, 36, 3, 3, th.cloth);
  px(ctx, 5, 5, 1, 26, rgba(th.cloth, 0.5));
}

function drawChain(ctx: Ctx, th: ReturnType<typeof t>): void {
  for (let i = 0; i < 14; i++) {
    const y = i * 4;
    px(ctx, i % 2 ? 3 : 4, y, 3, 3, '#090b0d');
    px(ctx, i % 2 ? 4 : 5, y + 1, 2, 2, th.metalDark);
    dot(ctx, 5, y, th.metal);
  }
  px(ctx, 3, 52, 5, 4, th.rust);
}

function t(themeId: LevelThemeId) {
  const th = THEMES[themeId];
  return {
    trunk: th.near,
    rim: rgba(th.haze, 0.5),
    moss: rgba(th.moss, 0.55),
    metal: th.tileLight,
    metalDark: th.tileDark,
    rust: th.tileBase,
    accent: th.accent,
    wood: shade(th.tileBase, -0.1),
    woodLight: th.tileLight,
    glow: th.glows[0],
    glowDeep: th.glows[1],
    cloth: th.id === 'spire' ? '#4a2126' : th.tileDark,
    rubble: th.near,
    rubbleLight: rgba(th.tileLight, 0.35),
  };
}

export function buildProp(themeId: LevelThemeId, key: PropKey, variant = 0): HTMLCanvasElement {
  const [w, h] = SIZES[key];
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;
  const th = t(themeId);
  switch (key) {
    case 'tree':
      drawTree(ctx, th, variant);
      break;
    case 'barrel':
      drawBarrel(ctx, th);
      break;
    case 'sign':
      drawSign(ctx, th);
      break;
    case 'pipe':
      drawPipe(ctx, th);
      break;
    case 'fence':
      drawFence(ctx, th);
      break;
    case 'rubble':
      drawRubble(ctx, th, variant);
      break;
    case 'lamp':
      drawLamp(ctx, th);
      break;
    case 'banner':
      drawBanner(ctx, th);
      break;
    case 'chain':
      drawChain(ctx, th);
      break;
  }
  if (key !== 'lamp' && key !== 'banner') {
    // dust contact shadow
    ctx.globalAlpha = 0.25;
    px(ctx, 1, h - 2, w - 2, 1, '#000000');
    ctx.globalAlpha = 1;
  }
  return canvas;
}
