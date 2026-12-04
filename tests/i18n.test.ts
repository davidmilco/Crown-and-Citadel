import { describe, expect, it } from 'vitest';
import { ALL_CAMPAIGN_MISSIONS, EPILOGUE_MISSIONS } from '@/data/campaign';
import { CAMPAIGN_INTERLUDES } from '@/data/campaign/interludes';
import { PUZZLE_TRIALS } from '@/data/puzzles';
import { SISTER_SUPPORTS } from '@/data/supports';
import { TUTORIAL_LESSONS } from '@/data/tutorial';
import {
  getLanguage,
  getLocalizedMastery,
  getLocalizedMission,
  getLocalizedPuzzle,
  getLocalizedTerrainName,
  getLocalizedUnitName,
  setLanguage,
  SUPPORTED_LANGUAGES,
  t,
  UI_DICTIONARIES,
  type UiKey,
} from '@/i18n';
import { translateDialogueText } from '@/i18n/dialogue';
import { CAMPAIGN_MISSIONS_ES, PUZZLES_ES } from '@/i18n/campaignEs';
import { CAMPAIGN_MISSIONS_PT, PUZZLES_PT } from '@/i18n/campaignPt';

describe('Phase 7.7 — Multi-Language Localization (EN / ES / PT-BR)', () => {
  it('enforces 100% key parity and non-empty translations across EN, ES, and PT-BR', () => {
    const enKeys = Object.keys(UI_DICTIONARIES.en) as UiKey[];
    expect(enKeys.length).toBeGreaterThan(80);
    expect(SUPPORTED_LANGUAGES.map((l) => l.id)).toEqual(['en', 'es', 'pt']);

    for (const lang of ['en', 'es', 'pt'] as const) {
      const dict = UI_DICTIONARIES[lang];
      for (const k of enKeys) {
        expect(dict[k], `Missing ${lang} translation for key: ${k}`).toBeDefined();
        expect(dict[k].trim().length, `Empty ${lang} translation for key: ${k}`).toBeGreaterThan(0);
      }
    }
  });

  it('interpolates dynamic variables and switches languages cleanly', () => {
    setLanguage('es');
    expect(getLanguage()).toBe('es');
    expect(t('title.turn', { turn: 4 })).toBe('Turno 4');
    expect(getLocalizedUnitName('swordsmen')).toBe('Espadachines');
    expect(getLocalizedTerrainName('citadel')).toBe('Ciudadela');
    expect(getLocalizedMastery('percy_gale_swoop').name).toBe('Picada Vendaval');

    setLanguage('pt');
    expect(getLanguage()).toBe('pt');
    expect(t('title.turn', { turn: 4 })).toBe('Turno 4');
    expect(getLocalizedUnitName('swordsmen')).toBe('Espadachins');
    expect(getLocalizedTerrainName('citadel')).toBe('Cidadela');
    expect(getLocalizedMastery('tilly_relentless_charge').name).toBe('Investida Implacável');

    // Reset back to English default
    setLanguage('en');
    expect(getLanguage()).toBe('en');
  });

  it('covers all 35 campaign & secret missions and all 30 War Academy puzzles in ES and PT-BR', () => {
    const allMissions = [...ALL_CAMPAIGN_MISSIONS, ...EPILOGUE_MISSIONS];
    expect(allMissions.length).toBe(35);
    for (const m of allMissions) {
      expect(CAMPAIGN_MISSIONS_ES[m.id], `Missing ES mission translation: ${m.id}`).toBeDefined();
      expect(CAMPAIGN_MISSIONS_PT[m.id], `Missing PT mission translation: ${m.id}`).toBeDefined();
      expect(getLocalizedMission(m, 'es').title).toBe(CAMPAIGN_MISSIONS_ES[m.id].title);
      expect(getLocalizedMission(m, 'pt').title).toBe(CAMPAIGN_MISSIONS_PT[m.id].title);
    }

    expect(PUZZLE_TRIALS.length).toBe(30);
    for (const p of PUZZLE_TRIALS) {
      expect(PUZZLES_ES[p.id], `Missing ES puzzle translation: ${p.id}`).toBeDefined();
      expect(PUZZLES_PT[p.id], `Missing PT puzzle translation: ${p.id}`).toBeDefined();
      expect(getLocalizedPuzzle(p, 'es').title).toBe(PUZZLES_ES[p.id].title);
      expect(getLocalizedPuzzle(p, 'pt').title).toBe(PUZZLES_PT[p.id].title);
    }
  });

  it('translates every spoken mission & tutorial dialogue line into ES and PT-BR', () => {
    const allMissions = [...ALL_CAMPAIGN_MISSIONS, ...EPILOGUE_MISSIONS];
    const allLines: string[] = [];
    for (const m of allMissions) {
      for (const l of m.introDialogue) allLines.push(l.text);
      for (const l of m.victoryDialogue) allLines.push(l.text);
      for (const tr of m.triggers) {
        for (const eff of tr.effects) {
          if (eff.type === 'dialogue') {
            for (const l of eff.lines) allLines.push(l.text);
          }
        }
      }
    }
    for (const les of TUTORIAL_LESSONS) {
      for (const l of les.introDialogue) allLines.push(l.text);
      for (const l of les.outroDialogue) allLines.push(l.text);
    }
    for (const interlude of CAMPAIGN_INTERLUDES) {
      for (const l of interlude.lines) allLines.push(l.text);
    }
    for (const pair of SISTER_SUPPORTS) {
      for (const scene of pair.scenes) {
        for (const l of scene.lines) allLines.push(l.text);
      }
    }

    expect(allLines.length).toBeGreaterThan(330);
    for (const text of allLines) {
      expect(translateDialogueText(text, 'es'), `Missing ES dialogue: ${text}`).not.toBe(text);
      expect(translateDialogueText(text, 'pt'), `Missing PT dialogue: ${text}`).not.toBe(text);
    }
  });
});
