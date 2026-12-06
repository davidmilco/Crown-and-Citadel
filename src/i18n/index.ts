import type { AiDifficulty } from '@/ai/profiles';
import type { HeroId, RealmId, SisterMasteryId, TerrainType, UnitTypeId, WeatherType } from '@/engine/types';
import {
  getLanguage,
  setLanguage,
  subscribeLanguage,
  SUPPORTED_LANGUAGES,
  useLanguage,
  type LanguageId,
} from '@/i18n/core';
import { getLocalizedMission, getLocalizedPuzzle } from '@/i18n/campaign';
import {
  getLocalizedAiProfile,
  getLocalizedHeroDossier,
  getLocalizedHeroPower,
  getLocalizedTerrainDescription,
  getLocalizedTutorialLesson,
  getLocalizedUnitDescription,
  getLocalizedWeatherSummary,
} from '@/i18n/content';
import { EN_UI, type UiKey } from '@/i18n/en';
import { ES_UI } from '@/i18n/es';
import { PT_UI } from '@/i18n/pt';

export {
  getLanguage,
  getLocalizedAiProfile,
  getLocalizedHeroDossier,
  getLocalizedHeroPower,
  getLocalizedMission,
  getLocalizedPuzzle,
  getLocalizedTerrainDescription,
  getLocalizedTutorialLesson,
  getLocalizedUnitDescription,
  getLocalizedWeatherSummary,
  setLanguage,
  subscribeLanguage,
  SUPPORTED_LANGUAGES,
  useLanguage,
  type LanguageId,
  type UiKey,
};
export { getLocalizedBattleLog } from '@/i18n/dialogue';

export const UI_DICTIONARIES: Record<LanguageId, Record<UiKey, string>> = {
  en: EN_UI,
  es: ES_UI,
  pt: PT_UI,
};

export function t(
  key: UiKey,
  vars?: Record<string, string | number>,
  langOverride?: LanguageId
): string {
  const lang = langOverride ?? getLanguage();
  const dict = UI_DICTIONARIES[lang] ?? EN_UI;
  let str = dict[key] ?? EN_UI[key] ?? key;
  if (vars) {
    for (const [k, v] of Object.entries(vars)) {
      str = str.replaceAll(`{${k}}`, String(v));
    }
  }
  return str;
}

export function useI18n(): {
  lang: LanguageId;
  setLang: (lang: LanguageId) => void;
  t: (key: UiKey, vars?: Record<string, string | number>) => string;
} {
  const lang = useLanguage();
  return {
    lang,
    setLang: setLanguage,
    t: (key, vars) => t(key, vars, lang),
  };
}

// ── Domain-Specific Localized Lookup Helpers ──

export function getLocalizedUnitName(type: UnitTypeId, lang?: LanguageId): string {
  return t(`unit.${type}` as UiKey, undefined, lang);
}

export function getLocalizedTerrainName(terrain: TerrainType, lang?: LanguageId): string {
  return t(`terrain.${terrain}` as UiKey, undefined, lang);
}

export function getLocalizedHeroTitle(heroId: HeroId, lang?: LanguageId): string {
  return t(`heroTitle.${heroId}` as UiKey, undefined, lang);
}

export function getLocalizedRealmName(realm: RealmId, lang?: LanguageId): string {
  return t(`realmName.${realm}` as UiKey, undefined, lang);
}

export function getLocalizedDifficultyName(diff: AiDifficulty, lang?: LanguageId): string {
  return t(`diff.${diff}` as UiKey, undefined, lang);
}

export function getLocalizedWeatherName(weather: WeatherType, lang?: LanguageId): string {
  return t(`weather.${weather}` as UiKey, undefined, lang);
}

export function getLocalizedMastery(
  id: SisterMasteryId,
  lang?: LanguageId
): { name: string; desc: string } {
  return {
    name: t(`mastery.${id}.name` as UiKey, undefined, lang),
    desc: t(`mastery.${id}.desc` as UiKey, undefined, lang),
  };
}
