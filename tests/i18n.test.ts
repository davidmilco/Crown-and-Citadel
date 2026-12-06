import { describe, expect, it } from 'vitest';
import { AI_DIFFICULTY_LIST } from '@/ai/profiles';
import { ALL_CAMPAIGN_MISSIONS, EPILOGUE_MISSIONS } from '@/data/campaign';
import { CAMPAIGN_INTERLUDES } from '@/data/campaign/interludes';
import { HERO_DEFS } from '@/data/heroes';
import { PUZZLE_TRIALS } from '@/data/puzzles';
import { SISTER_SUPPORTS } from '@/data/supports';
import { TUTORIAL_LESSONS } from '@/data/tutorial';
import { TERRAIN_DEFS } from '@/data/terrain';
import { UNIT_DEFS } from '@/data/units';
import type { HeroId, TerrainType, UnitTypeId, WeatherType } from '@/engine/types';
import {
  getLanguage,
  getLocalizedAiProfile,
  getLocalizedHeroDossier,
  getLocalizedHeroPower,
  getLocalizedMastery,
  getLocalizedMission,
  getLocalizedPuzzle,
  getLocalizedTerrainDescription,
  getLocalizedTerrainName,
  getLocalizedTutorialLesson,
  getLocalizedUnitDescription,
  getLocalizedUnitName,
  getLocalizedWeatherSummary,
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
      expect(getLocalizedPuzzle(p, 'es').subtitle).not.toBe(p.subtitle);
      expect(getLocalizedPuzzle(p, 'pt').subtitle).not.toBe(p.subtitle);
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

  it('localizes all 22 unit descriptions, 19 terrain descriptions, 8 hero powers & dossiers, 4 AI profiles, and 4 weather summaries in ES and PT-BR (9.2.1)', () => {
    const unitIds = Object.keys(UNIT_DEFS) as UnitTypeId[];
    expect(unitIds.length).toBe(22);
    for (const uid of unitIds) {
      const en = getLocalizedUnitDescription(uid, 'en');
      const es = getLocalizedUnitDescription(uid, 'es');
      const pt = getLocalizedUnitDescription(uid, 'pt');
      expect(es.trim().length, `Empty ES unit desc: ${uid}`).toBeGreaterThan(10);
      expect(pt.trim().length, `Empty PT unit desc: ${uid}`).toBeGreaterThan(10);
      expect(es, `Untranslated ES unit desc: ${uid}`).not.toBe(en);
      expect(pt, `Untranslated PT unit desc: ${uid}`).not.toBe(en);
    }

    const terrainIds = Object.keys(TERRAIN_DEFS) as TerrainType[];
    expect(terrainIds.length).toBe(19);
    for (const tid of terrainIds) {
      const en = getLocalizedTerrainDescription(tid, 'en');
      const es = getLocalizedTerrainDescription(tid, 'es');
      const pt = getLocalizedTerrainDescription(tid, 'pt');
      expect(es.trim().length, `Empty ES terrain desc: ${tid}`).toBeGreaterThan(10);
      expect(pt.trim().length, `Empty PT terrain desc: ${tid}`).toBeGreaterThan(10);
      expect(es, `Untranslated ES terrain desc: ${tid}`).not.toBe(en);
      expect(pt, `Untranslated PT terrain desc: ${tid}`).not.toBe(en);
    }

    const heroIds = Object.keys(HERO_DEFS) as HeroId[];
    expect(heroIds.length).toBe(8);
    for (const hid of heroIds) {
      const enP = getLocalizedHeroPower(hid, 'en');
      const esP = getLocalizedHeroPower(hid, 'es');
      const ptP = getLocalizedHeroPower(hid, 'pt');
      expect(esP.powerDescription, `Untranslated ES hero power: ${hid}`).not.toBe(enP.powerDescription);
      expect(ptP.powerDescription, `Untranslated PT hero power: ${hid}`).not.toBe(enP.powerDescription);

      const enD = getLocalizedHeroDossier(hid, 'en');
      const esD = getLocalizedHeroDossier(hid, 'es');
      const ptD = getLocalizedHeroDossier(hid, 'pt');
      expect(esD.bio, `Untranslated ES hero bio: ${hid}`).not.toBe(enD.bio);
      expect(ptD.bio, `Untranslated PT hero bio: ${hid}`).not.toBe(enD.bio);
    }

    for (const prof of AI_DIFFICULTY_LIST) {
      const enA = getLocalizedAiProfile(prof.id, 'en');
      const esA = getLocalizedAiProfile(prof.id, 'es');
      const ptA = getLocalizedAiProfile(prof.id, 'pt');
      expect(esA.description, `Untranslated ES AI profile: ${prof.id}`).not.toBe(enA.description);
      expect(ptA.description, `Untranslated PT AI profile: ${prof.id}`).not.toBe(enA.description);
    }

    const weathers: WeatherType[] = ['clear', 'rain', 'stormy_seas', 'alpine_gale'];
    for (const w of weathers) {
      const enW = getLocalizedWeatherSummary(w, 'en');
      const esW = getLocalizedWeatherSummary(w, 'es');
      const ptW = getLocalizedWeatherSummary(w, 'pt');
      expect(esW, `Untranslated ES weather: ${w}`).not.toBe(enW);
      expect(ptW, `Untranslated PT weather: ${w}`).not.toBe(enW);
    }

    expect(TUTORIAL_LESSONS.length).toBe(3);
    for (const les of TUTORIAL_LESSONS) {
      const esL = getLocalizedTutorialLesson(les, 'es');
      const ptL = getLocalizedTutorialLesson(les, 'pt');
      expect(esL.title, `Untranslated ES tutorial title: ${les.id}`).not.toBe(les.title);
      expect(ptL.title, `Untranslated PT tutorial title: ${les.id}`).not.toBe(les.title);
      for (let i = 0; i < les.steps.length; i++) {
        expect(esL.steps[i].instruction, `Untranslated ES tutorial step ${les.id}#${i}`).not.toBe(
          les.steps[i].instruction
        );
        expect(ptL.steps[i].instruction, `Untranslated PT tutorial step ${les.id}#${i}`).not.toBe(
          les.steps[i].instruction
        );
      }
    }
  });
});
