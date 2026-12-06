import { getLanguage, type LanguageId } from '@/i18n/core';
import { BATTLE_LOG_ES } from '@/i18n/battleLogEs';
import { BATTLE_LOG_PT } from '@/i18n/battleLogPt';
import { DIALOGUE_ACTS_ES } from '@/i18n/dialogueActsEs';
import { DIALOGUE_ACTS_PT } from '@/i18n/dialogueActsPt';
import { DIALOGUE_BANTER_SUPPORTS_ES } from '@/i18n/dialogueBanterSupportsEs';
import { DIALOGUE_BANTER_SUPPORTS_PT } from '@/i18n/dialogueBanterSupportsPt';
import { DIALOGUE_CORE_ES } from '@/i18n/dialogueCoreEs';
import { DIALOGUE_CORE_PT } from '@/i18n/dialogueCorePt';
import { DIALOGUE_INTERLUDES_ES } from '@/i18n/dialogueInterludesEs';
import { DIALOGUE_INTERLUDES_PT } from '@/i18n/dialogueInterludesPt';

const SPEAKER_MAP_ES: Record<string, string> = {
  'Solaria Scout': 'Explorador de Solaria',
  'Warden Garrick': 'Guardián Garrick',
  'Admiral Vespera': 'Almirante Vespera',
  'Artificer Kael': 'Artífice Kael',
  'High Artificer Kael': 'Alto Artífice Kael',
  'High Regent Malakor': 'Alto Regente Malakor',
  'Royal Herald': 'Heraldo Real',
};

const SPEAKER_MAP_PT: Record<string, string> = {
  'Solaria Scout': 'Batedor de Solaria',
  'Warden Garrick': 'Guardião Garrick',
  'Admiral Vespera': 'Almirante Vespera',
  'Artificer Kael': 'Artífice Kael',
  'High Artificer Kael': 'Alto Artífice Kael',
  'High Regent Malakor': 'Alto Regente Malakor',
  'Royal Herald': 'Arauto Real',
};

const DIALOGUE_ES: Record<string, string> = {
  ...DIALOGUE_CORE_ES,
  ...DIALOGUE_ACTS_ES,
  ...DIALOGUE_BANTER_SUPPORTS_ES,
  ...DIALOGUE_INTERLUDES_ES,
  ...BATTLE_LOG_ES,
};

const DIALOGUE_PT: Record<string, string> = {
  ...DIALOGUE_CORE_PT,
  ...DIALOGUE_ACTS_PT,
  ...DIALOGUE_BANTER_SUPPORTS_PT,
  ...DIALOGUE_INTERLUDES_PT,
  ...BATTLE_LOG_PT,
};

export function registerDialogueTranslations(
  esMap: Record<string, string>,
  ptMap: Record<string, string>
): void {
  Object.assign(DIALOGUE_ES, esMap);
  Object.assign(DIALOGUE_PT, ptMap);
}

export function localizeSpeakerName(speaker: string, langOverride?: LanguageId): string {
  const lang = langOverride ?? getLanguage();
  if (lang === 'es') return SPEAKER_MAP_ES[speaker] ?? speaker;
  if (lang === 'pt') return SPEAKER_MAP_PT[speaker] ?? speaker;
  return speaker;
}

export function translateDialogueText(text: string, langOverride?: LanguageId): string {
  const lang = langOverride ?? getLanguage();
  if (lang === 'en') return text;
  const map = lang === 'es' ? DIALOGUE_ES : DIALOGUE_PT;
  return map[text] ?? text;
}

/** Localize known battle-log lines (intro blurbs); unknown/dynamic lines pass through. */
export function getLocalizedBattleLog(entry: string, langOverride?: LanguageId): string {
  return translateDialogueText(entry, langOverride);
}
