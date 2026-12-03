import { useEffect, useState } from 'react';

export type LanguageId = 'en' | 'es' | 'pt';

export const SUPPORTED_LANGUAGES: Array<{
  id: LanguageId;
  shortLabel: string;
  nativeName: string;
}> = [
  { id: 'en', shortLabel: 'EN', nativeName: 'English' },
  { id: 'es', shortLabel: 'ES', nativeName: 'Español' },
  { id: 'pt', shortLabel: 'PT', nativeName: 'Português (BR)' },
];

const STORAGE_KEY = 'crown_citadel_lang_v1';

function detectInitialLanguage(): LanguageId {
  if (typeof window === 'undefined') return 'en';
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (saved === 'en' || saved === 'es' || saved === 'pt') return saved;
  } catch {
    // ignore storage errors
  }
  const nav = (typeof navigator !== 'undefined' ? navigator.language : 'en').toLowerCase();
  if (nav.startsWith('es')) return 'es';
  if (nav.startsWith('pt')) return 'pt';
  return 'en';
}

let currentLanguage: LanguageId = detectInitialLanguage();
const listeners = new Set<() => void>();

export function getLanguage(): LanguageId {
  return currentLanguage;
}

export function setLanguage(lang: LanguageId): void {
  if (lang === currentLanguage) return;
  currentLanguage = lang;
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(STORAGE_KEY, lang);
    } catch {
      // ignore storage errors
    }
    if (typeof document !== 'undefined') {
      document.documentElement.lang = lang === 'pt' ? 'pt-BR' : lang;
    }
  }
  listeners.forEach((fn) => fn());
}

export function subscribeLanguage(fn: () => void): () => void {
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
  };
}

/** React hook that re-renders whenever the active language changes. */
export function useLanguage(): LanguageId {
  const [lang, setLang] = useState<LanguageId>(() => currentLanguage);
  useEffect(() => {
    return subscribeLanguage(() => setLang(currentLanguage));
  }, []);
  return lang;
}
