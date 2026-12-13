// © 2026 Hublot_Cheung · Original wardens, non-commercial collaborative use only.
import { px, line, ellipse, dot, Ctx } from './canvas';
import { drawBoss } from './enemies';

/** Shared 78×66 grid, distinct silhouette, materials and animated mechanisms. */
export function drawWarden(ctx: Ctx, chapter: number, frame: number, dead = false): void {
  if (chapter === 3) { drawBoss(ctx, { crouch: 0, armRaise: frame, phase: 0, hurt: false, dead }); return; }
  ctx.clearRect(0, 0, 78, 66);
  const ink = '#10171c';
  if (chapter === 0) {
    // Kilnback: squat furnace beetle, riveted shell and exhaust chimneys.
    for (const x of [10, 24, 49, 62]) {
      px(ctx, x, 50, 8, 14, ink); px(ctx, x + 1, 53, 6, 9, '#697172');
      px(ctx, x - 2, 62, 13, 4, '#242f34');
    }
    ellipse(ctx, 39, 37 + (dead ? 9 : 0), 32, 22, ink);
    ellipse(ctx, 39, 36 + (dead ? 9 : 0), 29, 19, '#80523c');
    ellipse(ctx, 37, 32 + (dead ? 9 : 0), 25, 13, '#bd8251');
    for (const x of [16, 29, 42, 55]) {
      line(ctx, x, 25, x + 4, 49, '#573c30', 2); dot(ctx, x + 2, 29, '#e6b17a');
    }
    for (const x of [21, 48]) {
      px(ctx, x, 7 + frame * 2, 9, 20, ink); px(ctx, x + 2, 8 + frame * 2, 5, 18, '#68736f');
      px(ctx, x + 2, 5 + frame * 2, 5, 3, dead ? '#313c3c' : '#ffce80');
    }
    px(ctx, 26, 34, 28, 20, ink); px(ctx, 29, 37, 22, 14, dead ? '#283535' : '#ffbc69');
    for (const x of [32, 38, 44]) px(ctx, x, 36, 2, 17, '#583725');
    px(ctx, 15, 43, 5, 3, '#e8e1c4'); px(ctx, 60, 43, 5, 3, '#e8e1c4');
  } else if (chapter === 1) {
    // Switchblade: narrow railway sentinel, signal crown and jointed outriggers.
    for (const side of [-1, 1]) {
      const x = 39 + side * 16;
      line(ctx, x, 37, 39 + side * 30, 48 - frame * 3, ink, 7);
      line(ctx, 39 + side * 30, 48 - frame * 3, 39 + side * 33, 61, '#88a6b3', 4);
      px(ctx, 39 + side * 33 - 6, 61, 13, 4, ink);
      px(ctx, 39 + side * 25 - 5, 25, 11, 6, ink);
      px(ctx, 39 + side * 25 - 3, 26, 7, 3, '#c4dedc');
    }
    px(ctx, 25, dead ? 32 : 13, 28, dead ? 28 : 46, ink);
    px(ctx, 28, dead ? 35 : 16, 22, dead ? 20 : 40, '#637d8b');
    px(ctx, 31, 31, 16, 17, '#17252f');
    px(ctx, 34, 33, 10, 13, dead ? '#2f4649' : '#b8efe1');
    px(ctx, 36, 34, 3, 11, '#efffe6');
    px(ctx, 33, 3, 12, 13, ink);
    ellipse(ctx, 39, 7, 3, 3, dead ? '#394a4e' : '#f4ae71');
    line(ctx, 18, 18, 59, 18, '#ceddd5', 2);
    for (const y of [23, 51, 55]) line(ctx, 29, y, 48, y, '#263843');
  } else {
    // Mire Choir: luminous seed core, broad fungal crown and twisting root legs.
    for (let i = 0; i < 7; i++) {
      const x = 15 + i * 8;
      line(ctx, 39, 39, x, 52, '#243b39', 5);
      line(ctx, x, 52, x + (i % 2 ? -5 : 5), 65 - frame, '#667e62', 3);
      dot(ctx, x + 1, 54, '#b8bd7d');
    }
    ellipse(ctx, 39, 35, 20, 23, ink);
    ellipse(ctx, 39, 34, 16, 19, '#5b7c64');
    ellipse(ctx, 39, 33, 10, 12, dead ? '#233d36' : '#e1eab0');
    ellipse(ctx, 39, 34, 5, 9, dead ? '#233d36' : '#8bd6b4');
    ellipse(ctx, 39, dead ? 34 : 23, 33, 14, ink);
    ellipse(ctx, 39, dead ? 32 : 21, 30, 12, '#668177');
    ellipse(ctx, 36, dead ? 30 : 18, 25, 8, '#9caa81');
    for (let i = 0; i < 10; i++) {
      const x = 15 + (i * 13) % 47; const y = 15 + (i * 7) % 12;
      px(ctx, x, y, 2 + i % 3, 2, '#d8d5a7');
    }
    line(ctx, 13, 26, 65, 26, '#273e3b');
    for (const x of [23, 31, 47, 55]) line(ctx, x, 27, x + frame, 33, '#bddbb1');
  }
}
