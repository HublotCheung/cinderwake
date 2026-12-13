// © 2026 Hublot_Cheung · Original chapter ecology. Non-commercial use only.
import { px, line, ellipse, type Ctx } from './canvas';

/** Preserve readable collision silhouettes while adding chapter-specific anatomy. */
export function chapterFauna(ctx: Ctx, chapter: number, kind: string, frame: number): void {
  const w = ctx.canvas.width;
  const h = ctx.canvas.height;
  const colors = [['#c68b59', '#ffe0a0'], ['#79a7ba', '#bdf4ee'], ['#799d70', '#d7efaa'], ['#ac879b', '#ffe0b4']];
  const [shell, glow] = colors[chapter];
  const pixels = ctx.getImageData(0, 0, w, h);
  const tint = chapter === 0 ? [1.1, 0.83, 0.67] : chapter === 1 ? [0.72, 1.03, 1.18] : chapter === 2 ? [0.8, 1.14, 0.77] : [1.14, 0.82, 1.09];
  for (let i = 0; i < pixels.data.length; i += 4) for (let n = 0; n < 3; n++) pixels.data[i + n] *= tint[n];
  ctx.putImageData(pixels, 0, 0);
  if (chapter === 0) {
    // Riveted scavengers venting heat.
    for (let x = 5; x < w - 4; x += 5) { px(ctx, x, 5, 4, 5, shell); px(ctx, x + 1, 6, 1, 1, glow); }
    px(ctx, 5, 1, 3, 6, '#45464a'); px(ctx, 5, frame % 2, 3, 2, glow);
  } else if (chapter === 1) {
    // Track crawlers, signal drones and coil sentries.
    if (kind === 'crawler') for (const x of [5, 12, 19]) {
      ellipse(ctx, x, h - 3, 4, 3, '#13222e'); ellipse(ctx, x, h - 3, 2, 2, shell);
    }
    line(ctx, w / 2, 2, w / 2, 8, shell, 2); px(ctx, w / 2 - 2, frame % 2, 5, 3, glow);
    if (kind === 'drone') { line(ctx, 1, 3, 8, 9, glow); line(ctx, w - 2, 3, w - 9, 9, glow); }
  } else if (chapter === 2) {
    // Fungal caps and luminous gills; flying spores carry trailing roots.
    ellipse(ctx, w / 2, 7, w / 2 - 2, 5, '#263d33');
    ellipse(ctx, w / 2 - 1, 5, w / 2 - 4, 4, shell);
    for (let i = 0; i < 5; i++) px(ctx, 5 + i * 3, 3 + i % 3, 2, 1, glow);
    for (let i = 0; i < 4; i++) line(ctx, 6 + i * 4, 9, 6 + i * 4 + frame % 2, kind === 'drone' ? h - 1 : 12, glow);
  } else {
    // Obsidian shards and the fractured halo of the spire.
    for (let i = 0; i < 4; i++) {
      const x = 5 + i * 5;
      line(ctx, x, 7, x + 2, 1 + i % 2, '#1c202b', 4);
      line(ctx, x, 7, x + 2, 1 + i % 2, shell, 2);
      px(ctx, x + 1, 2 + i % 2, 1, 2, glow);
    }
    if (kind === 'drone') for (let i = 0; i < 4; i++) px(ctx, 2 + i * 7, frame % 2, 3, 1, glow);
  }
}
