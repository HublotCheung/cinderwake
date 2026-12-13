// © 2026 Hublot_Cheung · Original pixel art. Non-commercial use only.
import { px, line, ellipse, dot } from './canvas';

export function makeRelicTexture(kind: 'relic' | 'seal' | 'attack' | 'invincible' | 'bolt'): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = 20; c.height = 20;
  const ctx = c.getContext('2d')!;
  if (kind === 'seal') {
    for (let i = 0; i < 8; i++) {
      const a = i * Math.PI / 4;
      line(ctx, 10 + Math.cos(a) * 6, 10 + Math.sin(a) * 6, 10 + Math.cos(a) * 9, 10 + Math.sin(a) * 9, '#ffe0a1', 2);
    }
    ellipse(ctx, 10, 10, 6, 6, '#956546'); ellipse(ctx, 10, 10, 4, 4, '#ffd291');
    line(ctx, 7, 10, 10, 13, '#fff5d8', 2); line(ctx, 10, 13, 13, 6, '#fff5d8', 2);
    return c;
  }
  if (kind === 'bolt') {
    px(ctx, 1, 8, 15, 4, '#6aa79e');
    px(ctx, 5, 7, 12, 6, '#e5ab68');
    px(ctx, 9, 8, 9, 4, '#fff1ce');
    px(ctx, 17, 9, 2, 2, '#ffffff');
    return c;
  }
  const color = kind === 'invincible' ? '#a2e4d4' : kind === 'attack' ? '#ffc77d' : '#9bb3c9';
  ellipse(ctx, 10, 10, 9, 9, '#11171c');
  ellipse(ctx, 10, 10, 8, 8, '#3c444b');
  ellipse(ctx, 10, 10, 6, 6, '#192329');
  if (kind === 'invincible') {
    line(ctx, 5, 5, 10, 3, color); line(ctx, 10, 3, 15, 5, color);
    line(ctx, 5, 5, 5, 11, color); line(ctx, 15, 5, 15, 11, color);
    line(ctx, 5, 11, 10, 16, color); line(ctx, 15, 11, 10, 16, color);
    px(ctx, 9, 7, 3, 5, '#ebfff5');
  } else if (kind === 'attack') {
    line(ctx, 11, 3, 7, 10, color, 3); line(ctx, 7, 10, 13, 10, color, 3);
    line(ctx, 13, 10, 8, 16, color, 3);
  } else {
    for (let i = 0; i < 8; i++) {
      const a = i * Math.PI / 4;
      px(ctx, 9 + Math.cos(a) * 8, 9 + Math.sin(a) * 8, 3, 3, color);
    }
    ellipse(ctx, 10, 10, 6, 6, color); ellipse(ctx, 10, 10, 4, 4, '#243a51');
    line(ctx, 10, 4, 10, 16, '#d7e7fa'); line(ctx, 4, 10, 16, 10, '#d7e7fa');
    px(ctx, 8, 8, 4, 4, '#ffcf88'); dot(ctx, 9, 9, '#fff8dc');
  }
  dot(ctx, 5, 3, '#fff4d5'); dot(ctx, 15, 16, color);
  return c;
}
