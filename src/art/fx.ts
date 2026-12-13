// © 2026 Hublot_Cheung · Non-commercial study and collaborative development only.
import { Ctx, dot, ellipse, px, seeded } from './canvas';

export function buildGlowTexture(size = 64): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const c = size / 2;
  const img = ctx.createImageData(size, size);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const dx = (x - c) / c;
      const dy = (y - c) / c;
      const d = Math.sqrt(dx * dx + dy * dy);
      const a = Math.max(0, 1 - d);
      const v = Math.pow(a, 2.4) * 255;
      const i = (y * size + x) * 4;
      img.data[i] = 255;
      img.data[i + 1] = 255;
      img.data[i + 2] = 255;
      img.data[i + 3] = v;
    }
  }
  ctx.putImageData(img, 0, 0);
  return canvas;
}

export function buildAshTexture(): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = 4;
  canvas.height = 4;
  const ctx = canvas.getContext('2d')!;
  px(ctx, 1, 0, 1, 3, 'rgba(255,255,255,0.9)');
  px(ctx, 0, 1, 3, 1, 'rgba(255,255,255,0.55)');
  dot(ctx, 2, 2, 'rgba(255,255,255,0.7)');
  return canvas;
}

export function buildEmberTexture(): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = 6;
  canvas.height = 6;
  const ctx = canvas.getContext('2d')!;
  ellipse(ctx, 2, 3, 1, 2, 'rgba(255,255,255,0.55)');
  ellipse(ctx, 3, 2, 1, 1, 'rgba(255,255,255,0.95)');
  dot(ctx, 3, 1, 'rgba(255,255,255,0.6)');
  return canvas;
}

export function buildDustTexture(size = 16): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const r = seeded(19);
  for (let i = 0; i < 26; i++) {
    const x = Math.floor(r() * size);
    const y = Math.floor(r() * size);
    const dx = (x - size / 2) / (size / 2);
    const dy = (y - size / 2) / (size / 2);
    if (dx * dx + dy * dy > 0.85) continue;
    ctx.fillStyle = `rgba(255,255,255,${0.12 + r() * 0.2})`;
    ctx.fillRect(x, y, 1, 1);
  }
  return canvas;
}

export function buildSmokeTexture(): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = 32;
  canvas.height = 32;
  const ctx = canvas.getContext('2d')!;
  const r = seeded(33);
  for (let i = 0; i < 40; i++) {
    const a = r() * Math.PI * 2;
    const d = r() * 13;
    const x = 16 + Math.cos(a) * d;
    const y = 16 + Math.sin(a) * d;
    ctx.fillStyle = `rgba(255,255,255,${0.05 + (1 - d / 13) * 0.16})`;
    ctx.fillRect(Math.round(x), Math.round(y), 1, 1);
  }
  return canvas;
}

export function buildSparkTexture(): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = 6;
  canvas.height = 6;
  const ctx = canvas.getContext('2d')!;
  px(ctx, 2, 0, 1, 6, 'rgba(255,255,255,0.4)');
  px(ctx, 0, 2, 6, 1, 'rgba(255,255,255,0.4)');
  px(ctx, 1, 1, 3, 3, 'rgba(255,255,255,0.9)');
  dot(ctx, 2, 2, '#ffffff');
  return canvas;
}

export function buildRingTexture(size = 64): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const c = size / 2;
  for (let i = 0; i < 160; i++) {
    const a = (i / 160) * Math.PI * 2;
    dot(ctx, Math.round(c + Math.cos(a) * (c - 3)), Math.round(c + Math.sin(a) * (c - 3)), 'rgba(255,255,255,0.85)');
    dot(ctx, Math.round(c + Math.cos(a) * (c - 4)), Math.round(c + Math.sin(a) * (c - 4)), 'rgba(255,255,255,0.35)');
  }
  return canvas;
}

export function buildPuff(size = 24): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    ellipse(
      ctx,
      size / 2 + Math.cos(a) * 4,
      size / 2 + Math.sin(a) * 3,
      4,
      4,
      'rgba(255,255,255,0.10)',
    );
  }
  ellipse(ctx, size / 2, size / 2, 6, 5, 'rgba(255,255,255,0.12)');
  return canvas;
}

export function buildDebrisTexture(variant: number): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = 6;
  canvas.height = 6;
  const ctx = canvas.getContext('2d')!;
  const r = seeded(77 + variant * 9);
  for (let i = 0; i < 4; i++) {
    ctx.fillStyle = `rgba(255,255,255,${0.6 + r() * 0.4})`;
    ctx.fillRect(Math.floor(r() * 5), Math.floor(r() * 5), 1, 1);
  }
  return canvas;
}

export function buildSlashTexture(): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = 32;
  canvas.height = 32;
  const ctx = canvas.getContext('2d')!;
  for (let i = 0; i < 16; i++) {
    const y = 8 + i;
    const w = Math.round(Math.sin((i / 16) * Math.PI) * 24);
    ctx.fillStyle = 'rgba(255,255,255,0.7)';
    ctx.fillRect(16 - w / 2, y, w, 1);
  }
  return canvas;
}
