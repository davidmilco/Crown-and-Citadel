import type { PuzzleTrial } from '@/data/puzzles';
import type { MissionDef } from '@/engine/campaign';
import { getLanguage, type LanguageId } from '@/i18n/core';
import { CAMPAIGN_MISSIONS_ES, PUZZLES_ES } from '@/i18n/campaignEs';
import { CAMPAIGN_MISSIONS_PT, PUZZLES_PT } from '@/i18n/campaignPt';

export interface MissionTranslation {
  title: string;
  subtitle: string;
  objectiveSummary: string;
  masteryCoachTip?: string;
}

export interface PuzzleTranslation {
  title: string;
  subtitle: string;
  conceptTag: string;
  hint: string;
}

export function getLocalizedMission(mission: MissionDef, langOverride?: LanguageId): MissionDef {
  const lang = langOverride ?? getLanguage();
  if (lang === 'en') return mission;
  const map = lang === 'es' ? CAMPAIGN_MISSIONS_ES : CAMPAIGN_MISSIONS_PT;
  const tr = map[mission.id];
  if (!tr) return mission;
  return {
    ...mission,
    title: tr.title,
    subtitle: tr.subtitle,
    objective: {
      ...mission.objective,
      summary: tr.objectiveSummary,
    },
    masteryCoachTip: tr.masteryCoachTip ?? mission.masteryCoachTip,
  };
}

export function getLocalizedPuzzle(puzzle: PuzzleTrial, langOverride?: LanguageId): PuzzleTrial {
  const lang = langOverride ?? getLanguage();
  if (lang === 'en') return puzzle;
  const map = lang === 'es' ? PUZZLES_ES : PUZZLES_PT;
  const tr = map[puzzle.id];
  if (!tr) return puzzle;
  return {
    ...puzzle,
    title: tr.title,
    subtitle: tr.subtitle,
    conceptTag: tr.conceptTag,
    hint: tr.hint,
  };
}
