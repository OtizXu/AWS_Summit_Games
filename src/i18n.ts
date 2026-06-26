import type { Lang } from './types';

type Dict = Record<string, { zh: string; en: string }>;

let currentLang: Lang = 'zh';

export function getLang(): Lang {
  return currentLang;
}

export function setLang(lang: Lang): void {
  currentLang = lang;
  try {
    localStorage.setItem('lang', lang);
  } catch {
    /* ignore */
  }
}

export function initLang(): void {
  try {
    const saved = localStorage.getItem('lang');
    if (saved === 'zh' || saved === 'en') currentLang = saved;
  } catch {
    /* ignore */
  }
}

/** Translate a key, with optional {param} interpolation. */
export function t(key: string, params?: Record<string, string | number>): string {
  const entry = STRINGS[key];
  let s = entry ? entry[currentLang] : key;
  if (params) {
    for (const [k, v] of Object.entries(params)) {
      s = s.replace(new RegExp(`\\{${k}\\}`, 'g'), String(v));
    }
  }
  return s;
}

export const STRINGS: Dict = {};

export function registerStrings(dict: Dict): void {
  Object.assign(STRINGS, dict);
}
