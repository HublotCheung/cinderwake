// © 2026 Hublot_Cheung · Non-commercial study and collaborative development only.
import { C, THEMES, Theme, LevelThemeId, shade, rgba } from './palette';
import { Ctx, dot, line, px, seeded, speckle, span } from './canvas';

/**
 * Terrain tileset: 16 neighbour masks × 3 variants, 16px tiles, drawn to a
 * 128×96 atlas. Pixel-level shading and debris give every tile some history.
 */
export const TILE = 16;
export const ATLAS_COLS = 8;
export const ATLAS_ROWS = 6;

export function tileIndex(mask: number, variant: number): number {
  return mask * 3 + variant;
}

function drawTile(ctx: Ctx, th: Theme, mask: number, variant: number, ox: number, oy: number): void {
  const r = seeded(
    (th.id.charCodeAt(0) + th.id.charCodeAt(1) * 7) * 997 + mask * 131 + variant * 37 + 11,
  );
  const topOpen = (mask & 1) !== 0;
  const rightOpen = (mask & 2) !== 0;
  const bottomOpen = (mask & 4) !== 0;
  const leftOpen = (mask & 8) !== 0;

  // base
  px(ctx, ox, oy, TILE, TILE, th.tileBase);
  speckle(ctx, ox, oy, TILE, TILE, [th.tileDark, th.tileDeep, shade(th.tileBase, 0.06)], 0.16, r);

  if (th.id === 'rust') {
    // stratified concrete seams
    for (let i = 0; i < 2; i++) {
      const sy = oy + 5 + i * 6 + ((variant + i) % 3);
      let sx = ox + 1 + Math.floor(r() * 4);
      while (sx < ox + TILE - 2) {
        const len = 2 + Math.floor(r() * 5);
        px(ctx, sx, sy, len, 1, rgba('#1b1512', 0.55));
        px(ctx, sx, sy - 1, len, 1, rgba('#6a5340', 0.18));
        sx += len + 2 + Math.floor(r() * 4);
      }
    }
    // aggregate + rust bloom
    for (let i = 0; i < 14; i++) {
      dot(ctx, ox + Math.floor(r() * 16), oy + Math.floor(r() * 16), r() > 0.5 ? '#584234' : '#554a3d');
    }
    for (let i = 0; i < 4; i++) {
      const x = ox + Math.floor(r() * 13);
      const y = oy + 3 + Math.floor(r() * 11);
      px(ctx, x, y, 2, 1, rgba('#a96238', 0.35));
      if (r() > 0.6) dot(ctx, x, y + 1, rgba('#7f482c', 0.5));
    }
  } else if (th.id === 'rail') {
    // panel seams + rivets
    if (variant !== 1) {
      span(ctx, ox + 1, oy + 8, 14, th.tileDark);
      span(ctx, ox + 1, oy + 9, 14, shade(th.tileDark, 0.08));
    }
    for (const [dx, dy] of variant === 0 ? [[2, 2], [13, 2], [2, 12], [13, 12]] : [[3, 3], [12, 11]]) {
      dot(ctx, ox + dx, oy + dy, '#7c8a8c');
      dot(ctx, ox + dx - 1, oy + dy, '#20282b');
    }
    for (let i = 0; i < 3; i++) {
      dot(ctx, ox + 3 + Math.floor(r() * 10), oy + 4 + Math.floor(r() * 8), rgba('#6f9186', 0.55));
    }
  } else if (th.id === 'marsh') {
    // sedimentary bands + moss
    for (let i = 0; i < 3; i++) {
      const y = oy + 3 + Math.floor(r() * 11);
      span(ctx, ox + 1, y, 14, rgba('#6a6746', 0.35));
    }
    for (let i = 0; i < 4; i++) {
      dot(ctx, ox + Math.floor(r() * 15), oy + Math.floor(r() * 15), i % 2 ? '#7d8a45' : '#8b7444');
    }
    if (r() > 0.6) {
      px(ctx, ox + 4 + Math.floor(r() * 8), oy + 6 + Math.floor(r() * 6), 1, 3, C.emberDeep);
    }
  } else {
    // spire: cracked basalt with ember veins
    for (let i = 0; i < 2; i++) {
      const x = ox + 3 + Math.floor(r() * 10);
      line(ctx, x, oy + 2, x - 1 + Math.floor(r() * 3), oy + 13, rgba('#1c1418', 0.8), 1);
    }
    // irregular basalt seams (avoid a repeating frieze)
    const seamY = oy + 4 + Math.floor(r() * 8);
    const seamX = ox + 3 + Math.floor(r() * 11);
    px(ctx, ox, seamY, TILE, 1, rgba('#1a1216', 0.42));
    px(ctx, ox, seamY + 1, TILE, 1, rgba('#6d5a5e', 0.1));
    px(ctx, seamX, seamY - 2, 1, 3, rgba('#1a1216', 0.38));
    if (r() > 0.55) {
      const x = ox + 4 + Math.floor(r() * 8);
      const y = oy + 5 + Math.floor(r() * 6);
      line(ctx, x, y, x + 2, y + 2, rgba('#c25a42', 0.5), 1);
      dot(ctx, x, y, rgba('#f0a75e', 0.65));
    }
    for (let i = 0; i < 3; i++) dot(ctx, ox + Math.floor(r() * 15), oy + Math.floor(r() * 15), '#5a464c');
  }

  // top surface
  if (topOpen) {
    px(ctx, ox, oy, TILE, 1, shade(th.tileLight, 0.12));
    px(ctx, ox, oy + 1, TILE, 1, th.tileLight);
    px(ctx, ox, oy + 2, TILE, 2, shade(th.tileBase, 0.14));
    // surface rubble chunks break the flat line
    const chunks = 1 + Math.floor(r() * 3);
    for (let i = 0; i < chunks; i++) {
      const cw = 2 + Math.floor(r() * 4);
      const cxp = 1 + Math.floor(r() * (TILE - cw - 2));
      const ch = 1 + Math.floor(r() * 2);
      px(ctx, ox + cxp, oy - ch + 1, cw, ch, i % 2 ? th.tileLight : th.tileBase);
      px(ctx, ox + cxp, oy - ch + 1, cw, 1, shade(th.tileLight, 0.2));
    }
    // rebar / bone shard sticking out
    if (variant === 1 && r() > 0.55) {
      const rx = ox + 3 + Math.floor(r() * 9);
      line(ctx, rx, oy, rx + 1, oy - 3, th.tileDark, 1);
      dot(ctx, rx, oy - 4, th.accent);
    }
    // grit on the surface
    for (let i = 0; i < 5; i++) {
      dot(ctx, ox + Math.floor(r() * 15), oy + Math.floor(r() * 3), i % 2 ? th.tileLight : th.tileDark);
    }
    // rubble bites
    if (variant === 2 && r() > 0.4) {
      px(ctx, ox + 4 + Math.floor(r() * 7), oy, 3, 2, th.tileDark);
      dot(ctx, ox + 5 + Math.floor(r() * 5), oy, th.tileLight);
    }
    // moss / ash drips
    const dripCount = 2 + Math.floor(r() * 3);
    for (let i = 0; i < dripCount; i++) {
      const x = ox + 1 + Math.floor(r() * 14);
      const len = 1 + Math.floor(r() * 4);
      px(ctx, x, oy + 2, 1, len, th.moss);
      if (r() > 0.7) dot(ctx, x, oy + 2 + len, shade(th.moss, -0.25));
    }
    if (th.id === 'rust' || th.id === 'spire') {
      for (let i = 0; i < 2; i++) {
        dot(ctx, ox + Math.floor(r() * 15), oy + 1, th.accent);
      }
    }
  }

  // sides
  if (leftOpen) {
    px(ctx, ox, oy, 1, TILE, th.tileEdge);
    px(ctx, ox + 1, oy + 3, 1, TILE - 3, th.tileDeep);
  }
  if (rightOpen) {
    px(ctx, ox + 15, oy, 1, TILE, th.tileEdge);
    px(ctx, ox + 14, oy + 3, 1, TILE - 3, th.tileDeep);
  }
  if (bottomOpen) {
    px(ctx, ox, oy + 15, TILE, 1, th.tileEdge);
    px(ctx, ox, oy + 14, TILE, 1, th.tileDeep);
    // hanging debris
    if (r() > 0.5) {
      const x = ox + 3 + Math.floor(r() * 10);
      px(ctx, x, oy + 14, 2, 2, th.tileDark);
    }
  }

  // large aggregate chunks so solid masses do not read as flat noise
  if (!topOpen || r() > 0.4) {
    const blocks = 2 + Math.floor(r() * 2);
    for (let i = 0; i < blocks; i++) {
      const bw = 3 + Math.floor(r() * 4);
      const bh = 2 + Math.floor(r() * 3);
      const bx = ox + 1 + Math.floor(r() * (TILE - bw - 2));
      const by = oy + 4 + Math.floor(r() * (TILE - bh - 6));
      if (th.id !== 'spire') px(ctx, bx - 1, by - 1, bw + 2, bh + 2, rgba('#0b0806', 0.35));
      px(ctx, bx, by, bw, bh, i % 2 ? th.tileDark : shade(th.tileBase, -0.12));
      px(ctx, bx, by, bw, 1, shade(th.tileBase, 0.22));
      px(ctx, bx, by + bh - 1, bw, 1, th.tileDeep);
    }
  }
  // inner cracks for large masses
  if (!topOpen && !bottomOpen && r() > 0.45) {
    const x = ox + 3 + Math.floor(r() * 10);
    const y = oy + 2 + Math.floor(r() * 8);
    line(ctx, x, y, x + 2, y + 3, th.tileDeep, 1);
    line(ctx, x + 2, y + 3, x + 1, y + 5, th.tileDeep, 1);
  }
  // exposed cliff strata
  if (leftOpen || rightOpen) {
    const sx = leftOpen ? ox + 2 : ox + 12;
    for (let i = 0; i < 3; i++) {
      const y = oy + 5 + i * 4;
      px(ctx, sx, y, 2, 1, shade(th.tileBase, 0.1));
      px(ctx, sx + 1, y + 1, 1, 1, th.tileDeep);
    }
  }
}

export function buildTileAtlas(themeId: LevelThemeId): HTMLCanvasElement {
  const th = THEMES[themeId];
  const canvas = document.createElement('canvas');
  canvas.width = ATLAS_COLS * TILE;
  canvas.height = ATLAS_ROWS * TILE;
  const ctx = canvas.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;
  for (let mask = 0; mask < 16; mask++) {
    for (let v = 0; v < 3; v++) {
      const idx = tileIndex(mask, v);
      const tx = (idx % ATLAS_COLS) * TILE;
      const ty = Math.floor(idx / ATLAS_COLS) * TILE;
      drawTile(ctx, th, mask, v, tx, ty);
    }
  }
  return canvas;
}

/** The sparse "back wall" tile used behind platforms for depth. */
export function buildBackwall(themeId: LevelThemeId): HTMLCanvasElement {
  const th = THEMES[themeId];
  const canvas = document.createElement('canvas');
  canvas.width = 64;
  canvas.height = 64;
  const ctx = canvas.getContext('2d')!;
  const r = seeded(themeId.length * 77 + 3);
  px(ctx, 0, 0, 64, 64, 'rgba(0,0,0,0)');
  // faint masonry / panel grid
  for (let y = 0; y < 64; y += 16) {
    span(ctx, 0, y, 64, rgba(th.tileDeep, 0.55));
    for (let x = (y / 16) % 2 ? 8 : 0; x < 64; x += 16) {
      px(ctx, x, y, 1, 16, rgba(th.tileDeep, 0.45));
    }
  }
  for (let i = 0; i < 26; i++) {
    const x = Math.floor(r() * 64);
    const y = Math.floor(r() * 64);
    if (r() > 0.5) {
      px(ctx, x, y, 2 + Math.floor(r() * 3), 1, rgba(th.tileBase, 0.5));
    } else {
      dot(ctx, x, y, rgba(th.tileLight, 0.22));
    }
  }
  // rivets
  for (let i = 0; i < 4; i++) {
    dot(ctx, 2 + Math.floor(r() * 60), 2 + Math.floor(r() * 60), rgba(th.tileLight, 0.35));
  }
  return canvas;
}
