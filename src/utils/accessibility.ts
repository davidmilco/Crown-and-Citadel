import { useEffect, useState } from 'react';

export type TextScaleOption = 'normal' | 'large' | 'xlarge';

export interface AccessibilitySettings {
  reducedMotion: boolean;
  colorblindSafe: boolean;
  highContrast: boolean;
  textScale: TextScaleOption;
}

const STORAGE_KEY = 'cc_accessibility_v1';

const DEFAULT_SETTINGS: AccessibilitySettings = {
  reducedMotion: false,
  colorblindSafe: false,
  highContrast: false,
  textScale: 'normal',
};

let cached: AccessibilitySettings | null = null;
const listeners = new Set<() => void>();

function detectPrefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return false;
  try {
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  } catch {
    return false;
  }
}

function loadFromStorage(): AccessibilitySettings {
  if (typeof window === 'undefined') return { ...DEFAULT_SETTINGS };
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return {
        ...DEFAULT_SETTINGS,
        reducedMotion: detectPrefersReducedMotion(),
      };
    }
    const parsed = JSON.parse(raw) as Partial<AccessibilitySettings>;
    const textScale: TextScaleOption =
      parsed.textScale === 'large' || parsed.textScale === 'xlarge' ? parsed.textScale : 'normal';
    return {
      reducedMotion: Boolean(parsed.reducedMotion),
      colorblindSafe: Boolean(parsed.colorblindSafe),
      highContrast: Boolean(parsed.highContrast),
      textScale,
    };
  } catch {
    return { ...DEFAULT_SETTINGS };
  }
}

export function applyAccessibilityToDom(settings: AccessibilitySettings): void {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  root.dataset.reducedMotion = settings.reducedMotion ? 'true' : 'false';
  root.dataset.colorblind = settings.colorblindSafe ? 'true' : 'false';
  root.dataset.highContrast = settings.highContrast ? 'true' : 'false';
  root.dataset.textScale = settings.textScale;
}

export function getAccessibilitySettings(): AccessibilitySettings {
  if (!cached) {
    cached = loadFromStorage();
  }
  return cached;
}

export function initAccessibilitySettings(): AccessibilitySettings {
  const settings = getAccessibilitySettings();
  applyAccessibilityToDom(settings);
  return settings;
}

export function setAccessibilitySettings(
  patch: Partial<AccessibilitySettings>
): AccessibilitySettings {
  const next: AccessibilitySettings = {
    ...getAccessibilitySettings(),
    ...patch,
  };
  cached = next;
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore quota/private-mode storage errors
    }
  }
  applyAccessibilityToDom(next);
  for (const fn of listeners) fn();
  return next;
}

export function useAccessibilitySettings(): [
  AccessibilitySettings,
  (patch: Partial<AccessibilitySettings>) => void,
] {
  const [settings, setSettings] = useState<AccessibilitySettings>(() => getAccessibilitySettings());

  useEffect(() => {
    const onChange = () => setSettings(getAccessibilitySettings());
    listeners.add(onChange);
    return () => {
      listeners.delete(onChange);
    };
  }, []);

  return [settings, setAccessibilitySettings];
}
