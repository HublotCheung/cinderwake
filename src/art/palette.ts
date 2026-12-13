/* Palette + visual themes. Original art direction © 2026 Hublot_Cheung. Non-commercial use only. */

export const C = {
  ink: '#090b0d',
  ink2: '#11151a',
  ink3: '#1a2026',
  coat0: '#1b2227',
  coat1: '#283239',
  coat2: '#3a474d',
  coatRim: '#5c6e70',
  bone: '#ded3bb',
  boneMid: '#b3a88f',
  boneDark: '#7d7461',
  rust0: '#4e2d20',
  rust1: '#7f482c',
  rust2: '#a96238',
  rust3: '#c98049',
  ember: '#f0a75e',
  emberHot: '#ffd9a3',
  emberDeep: '#9c5c2a',
  teal0: '#263836',
  teal1: '#476965',
  teal2: '#82aca2',
  steel0: '#262c2f',
  steel1: '#414b4f',
  steel2: '#657175',
  danger: '#c25a42',
  blood: '#7c332c',
  white: '#f2ead8',
  smoke: '#3b3a37',
} as const;

export type LevelThemeId = 'rust' | 'rail' | 'marsh' | 'spire';

export interface Theme {
  id: LevelThemeId;
  skyTop: string;
  skyMid: string;
  skyLow: string;
  sun: string;
  haze: string;
  far: string;
  mid: string;
  near: string;
  fore: string;
  tileLight: string;
  tileBase: string;
  tileDark: string;
  tileDeep: string;
  tileEdge: string;
  moss: string;
  accent: string;
  ambient: 'ash' | 'ember' | 'spore' | 'storm';
  fog: string;
  glows: string[];
  bgStyle: 'industry' | 'rail' | 'marsh' | 'spire';
}

export const THEMES: Record<LevelThemeId, Theme> = {
  rust: {
    id: 'rust',
    skyTop: '#1c1a20',
    skyMid: '#3c3034',
    skyLow: '#8a5b3e',
    sun: '#d99a63',
    haze: '#b27a52',
    far: '#2a2328',
    mid: '#211c21',
    near: '#151317',
    fore: '#0b0a0c',
    tileLight: '#7d6349',
    tileBase: '#4f3f32',
    tileDark: '#342a23',
    tileDeep: '#201a16',
    tileEdge: '#171310',
    moss: '#6c6a3c',
    accent: '#d98f52',
    ambient: 'ember',
    fog: 'rgba(201, 139, 94, 0.10)',
    glows: ['#e8a462', '#c9763f'],
    bgStyle: 'industry',
  },
  rail: {
    id: 'rail',
    skyTop: '#0c1418',
    skyMid: '#16272d',
    skyLow: '#3d6167',
    sun: '#a9c4bd',
    haze: '#87a9a5',
    far: '#1a292e',
    mid: '#141f24',
    near: '#0e1619',
    fore: '#080c0e',
    tileLight: '#6d8283',
    tileBase: '#455457',
    tileDark: '#283335',
    tileDeep: '#1a2224',
    tileEdge: '#111719',
    moss: '#4f6b55',
    accent: '#8fb8ae',
    ambient: 'ash',
    fog: 'rgba(143, 184, 174, 0.10)',
    glows: ['#a8ccc2', '#5f8c88'],
    bgStyle: 'rail',
  },
  marsh: {
    id: 'marsh',
    skyTop: '#100f12',
    skyMid: '#22261b',
    skyLow: '#4d4b2c',
    sun: '#a4a066',
    haze: '#777a4c',
    far: '#1e2419',
    mid: '#171b14',
    near: '#0f120e',
    fore: '#080a07',
    tileLight: '#7c7853',
    tileBase: '#4f4e35',
    tileDark: '#2f301f',
    tileDeep: '#1e1f15',
    tileEdge: '#14140e',
    moss: '#7d8a45',
    accent: '#b8b06a',
    ambient: 'spore',
    fog: 'rgba(140, 150, 90, 0.11)',
    glows: ['#c8bd72', '#8f9a4e'],
    bgStyle: 'marsh',
  },
  spire: {
    id: 'spire',
    skyTop: '#120c16',
    skyMid: '#2c1721',
    skyLow: '#722f35',
    sun: '#d06b4f',
    haze: '#a4514a',
    far: '#241623',
    mid: '#1a111b',
    near: '#110b12',
    fore: '#090609',
    tileLight: '#7d686d',
    tileBase: '#533f46',
    tileDark: '#32262c',
    tileDeep: '#211a1e',
    tileEdge: '#151013',
    moss: '#6b4f45',
    accent: '#e08a5b',
    ambient: 'storm',
    fog: 'rgba(180, 96, 82, 0.10)',
    glows: ['#f0925f', '#c25a42'],
    bgStyle: 'spire',
  },
};

export function hexToRgb(hex: string): [number, number, number] {
  const h = hex.replace('#', '');
  return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
}

export function mix(a: string, b: string, t: number): string {
  const [r1, g1, b1] = hexToRgb(a);
  const [r2, g2, b2] = hexToRgb(b);
  const r = Math.round(r1 + (r2 - r1) * t);
  const g = Math.round(g1 + (g2 - g1) * t);
  const bl = Math.round(b1 + (b2 - b1) * t);
  return `rgb(${r},${g},${bl})`;
}

export function rgba(hex: string, a: number): string {
  const [r, g, b] = hexToRgb(hex);
  return `rgba(${r},${g},${b},${a})`;
}

export function shade(hex: string, amount: number): string {
  const [r, g, b] = hexToRgb(hex);
  const f = (v: number) =>
    Math.max(0, Math.min(255, Math.round(amount >= 0 ? v + (255 - v) * amount : v * (1 + amount))));
  return `rgb(${f(r)},${f(g)},${f(b)})`;
}
