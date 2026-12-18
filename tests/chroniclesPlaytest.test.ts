import { describe, expect, it } from 'vitest';
import { CHRONICLES_BATTLES } from '@/engine/chronicles/battles';
import { createChroniclesBattleState } from '@/engine/chronicles/engine';
import { awardHeroXp, createInitialChroniclesProgress } from '@/engine/chronicles/roster';
import { choosePartyAction, isLegalAction } from '@/engine/chronicles/playtest/policy';
import { runPlaytest } from '@/engine/chronicles/playtest/run';
import {
  buildSetupProgress,
  lineupVariantsForBattle,
  prepareProgress,
} from '@/engine/chronicles/playtest/roster';
import { simulateBattle } from '@/engine/chronicles/playtest/simulate';
import { PRESET_STYLES, builtinLadder, rungsFromChampion } from '@/engine/chronicles/playtest/style';

describe('Chronicles play tester', () => {
  it('finishes Battle 1 with legal moves for both policies', () => {
    const battle = CHRONICLES_BATTLES.find((entry) => entry.number === 1)!;
    const progress = buildSetupProgress(battle, 'curve');
    for (const policy of ['direct', 'company'] as const) {
      for (const seed of [1000, 1001]) {
        const { result } = simulateBattle(battle, progress, seed, PRESET_STYLES[policy]);
        expect(result.illegalParty).toBe(0);
        expect(result.status).not.toBe('timeout');
        expect(result.rounds).toBeGreaterThan(0);
        expect(result.heroes.kaelen?.turns ?? 0).toBeGreaterThan(0);
      }
    }
  });

  it('prints a curve report for Battle 1', () => {
    const { text, results } = runPlaytest({
      from: 1,
      to: 1,
      seeds: 2,
      setup: 'curve',
      styles: [PRESET_STYLES.direct, PRESET_STYLES.company],
    });
    expect(results).toHaveLength(4);
    expect(text).toContain('Battle 1');
    expect(text).toContain('direct');
    expect(text).toContain('company');
  });

  it('lets a careless style fall behind a careful one', () => {
    const battle = CHRONICLES_BATTLES.find((entry) => entry.number === 9)!;
    const progress = buildSetupProgress(battle, 'curve');
    const ladder = rungsFromChampion(PRESET_STYLES.optimal);
    expect(ladder.map((style) => style.heal)).toEqual(builtinLadder().map((style) => style.heal));
    expect(ladder.map((style) => style.mistake)).toEqual([1, 0.65, 0.35, 0.12, 0]);
    const careless = ladder.find((style) => style.name === 'careless')!;
    const sharp = ladder.find((style) => style.name === 'sharp')!;
    let carelessHp = 0;
    let sharpHp = 0;
    for (const seed of [1000, 1001, 1002, 1003]) {
      carelessHp += simulateBattle(battle, progress, seed, careless).result.partyHpPct;
      sharpHp += simulateBattle(battle, progress, seed, sharp).result.partyHpPct;
    }
    expect(sharpHp).toBeGreaterThan(carelessHp);
  });

  it('passes the opening of Battle 10 instead of waking the back rank', () => {
    const battle = CHRONICLES_BATTLES.find((entry) => entry.number === 10)!;
    const progress = buildSetupProgress(battle, 'curve');
    const state = createChroniclesBattleState(battle, progress, 1000);
    const actor = state.units.find((unit) => unit.id === state.activeUnitId)!;
    const action = choosePartyAction(state, PRESET_STYLES.company);
    expect(action.moveTo).toEqual({ x: actor.x, y: actor.y });

    for (const seed of [1000, 1001]) {
      const { result } = simulateBattle(battle, progress, seed, PRESET_STYLES.company);
      expect(result.illegalParty).toBe(0);
      expect(result.status).toBe('victory');
    }
  });

  it('auto-promotes eligible heroes during carried runs and tracks damageTaken + enemyHpPct', () => {
    const battle = CHRONICLES_BATTLES.find((entry) => entry.number === 15)!;
    const progress = createInitialChroniclesProgress();
    progress.roster.kaelen = awardHeroXp(progress.roster.kaelen, 1500, 42).updated;
    expect(progress.roster.kaelen.promoted).toBe(false);

    const prepared = prepareProgress(progress, battle, {});
    expect(prepared.roster.kaelen.promoted).toBe(true);

    const b1 = CHRONICLES_BATTLES.find((entry) => entry.number === 1)!;
    const { result } = simulateBattle(b1, buildSetupProgress(b1, 'curve'), 1000, PRESET_STYLES.company);
    expect(result.enemyHpPct).toBe(0);
    const totalTaken = Object.values(result.heroes).reduce((sum, h) => sum + (h?.damageTaken ?? 0), 0);
    expect(totalTaken).toBeGreaterThanOrEqual(0);
  });

  it('rejects unowned skills and out-of-bounds targetCoords in isLegalAction', () => {
    const battle = CHRONICLES_BATTLES.find((entry) => entry.number === 1)!;
    const state = createChroniclesBattleState(battle, buildSetupProgress(battle, 'curve'), 1000);
    const actor = state.units.find((u) => u.faction === 'party' && u.heroId === 'kaelen')!;

    expect(
      isLegalAction(state, actor, {
        type: 'SKILL',
        moveTo: { x: actor.x, y: actor.y },
        skillId: 'starfall',
        targetCoord: { x: actor.x, y: actor.y },
      })
    ).toBe(false);

    const ownSkill = actor.skills[0];
    if (ownSkill) {
      expect(
        isLegalAction(state, actor, {
          type: 'SKILL',
          moveTo: { x: actor.x, y: actor.y },
          skillId: ownSkill,
          targetCoord: { x: -1, y: 0 },
        })
      ).toBe(false);
    }
  });

  it('rotates bench lineups on late-game battles while keeping Kaelen', () => {
    const battle = CHRONICLES_BATTLES.find((entry) => entry.number === 35)!;
    const variants = lineupVariantsForBattle(battle, 4);
    expect(variants.length).toBeGreaterThan(1);
    for (const lineup of variants) {
      expect(lineup).toContain('kaelen');
      expect(lineup.length).toBeLessThanOrEqual(battle.maxPartySize);
    }
  });
});
