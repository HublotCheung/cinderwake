// © 2026 Hublot_Cheung · Non-commercial study and collaborative development only.
import { detectLang, Dict, Lang, dicts } from './index';
import { getStoredLang, saveLang } from '../game/state';

let current: Lang = 'en';
const listeners = new Set<(lang: Lang) => void>();

export function initI18n(): Lang {
  const fromUrl = new URLSearchParams(window.location.search).get('lang');
  if (fromUrl) {
    current = detectLang();
  } else if (getStoredLang()) {
    current = detectLang();
  } else {
    current = detectLang();
  }
  applyDocument();
  return current;
}

export function getLang(): Lang {
  return current;
}

export function dict(): Dict {
  return dicts[current];
}

export function t(key: string, vars?: Record<string, string | number>): string {
  const table = dicts[current];
  let out = table[key] ?? dicts.en[key] ?? key;
  if (vars) {
    for (const [k, v] of Object.entries(vars)) {
      out = out.replace(new RegExp(`\\{${k}\\}`, 'g'), String(v));
    }
  }
  return out;
}

export function onLangChange(fn: (lang: Lang) => void): () => void {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

export function setLang(lang: Lang, updateUrl = true): void {
  if (current === lang) return;
  current = lang;
  saveLang(lang);
  if (updateUrl) {
    const url = new URL(window.location.href);
    url.searchParams.set('lang', lang);
    window.history.replaceState({}, '', url.toString());
  }
  applyDocument();
  listeners.forEach((fn) => fn(lang));
}

function applyDocument(): void {
  document.documentElement.lang = current;
  document.title = dicts[current]['meta.title'] ?? 'CINDERWAKE';
  const meta = document.querySelector('meta[name="description"]');
  if (meta) meta.setAttribute('content', dicts[current]['meta.description'] ?? '');
}

export function formatTime(seconds: number): string {
  const s = Math.max(0, Math.floor(seconds));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${m}:${r.toString().padStart(2, '0')}`;
}

export function langShort(lang: Lang): string {
  return t(lang === 'zh-CN' ? 'lang.shortZhCN' : lang === 'zh-TW' ? 'lang.shortZhTW' : 'lang.shortEn');
}
