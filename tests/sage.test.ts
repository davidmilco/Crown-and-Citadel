import { describe, expect, it } from 'vitest';
import { computeSageAdvice, isSageModeEligible } from '@/ai/sageAdvisor';
import { createBorderKeepState } from '@/data/maps/borderKeep';

describe('Patch 7.8.5 — Sage Mode Advisor (Act I Squire)', () => {
  it('enables Sage Mode across Acts I, II, and III on Squire difficulty only', () => {
    expect(isSageModeEligible('act1_m1', 'squire')).toBe(true);
    expect(isSageModeEligible('act1_m5', 'squire')).toBe(true);
    expect(isSageModeEligible('act1_secret', 'squire')).toBe(true);
    expect(isSageModeEligible('act2a_m6', 'squire')).toBe(true);
    expect(isSageModeEligible('act2b_m6', 'squire')).toBe(true);
    expect(isSageModeEligible('act3a_m15', 'squire')).toBe(true);
    expect(isSageModeEligible('act3b_m15', 'squire')).toBe(true);

    // Disabled on higher difficulties, skirmishes, tutorials, or puzzles
    expect(isSageModeEligible('act1_m1', 'captain')).toBe(false);
    expect(isSageModeEligible('act2a_m6', 'grandmaster')).toBe(false);
    expect(isSageModeEligible(null, 'squire')).toBe(false);
    expect(isSageModeEligible('act1_m1', 'squire', true, false)).toBe(false);
    expect(isSageModeEligible('act1_m1', 'squire', false, true)).toBe(false);
  });

  it('produces a high-impact opening move on Mission 1 Turn 1 and never blocks own Barracks', () => {
    const state = createBorderKeepState();
    const advice = computeSageAdvice(state);
    expect(advice.kind).not.toBe('end_turn');
    expect(advice.fromTile).toBeDefined();
    expect(advice.action).toBeDefined();

    // Must never tell a healthy unit to park on top of an allied Barracks (blocking recruitment!)
    if (advice.kind === 'move_cover' || advice.kind === 'move_advance') {
      const dest = advice.toTile!;
      const tile = state.tiles[dest.y][dest.x];
      const blocksOwnBarracks = tile.owner === 'solaria' && tile.terrain === 'barracks';
      expect(blocksOwnBarracks).toBe(false);
    }
    // On Turn 1 with 4,000G & capture targets available, Sage should prioritize capture/attack/recruit
    expect(['capture', 'recruit', 'attack', 'attack_ko', 'attack_crit', 'move_advance', 'move_cover']).toContain(
      advice.kind
    );
    expect(advice.unitType).not.toBe('ballista');
  });

  it('recommends END_TURN when all units have acted and no recruitment is affordable', () => {
    const state = createBorderKeepState();
    const exhausted = {
      ...state,
      players: {
        ...state.players,
        solaria: { ...state.players.solaria, gold: 0, valor: 0 },
      },
      units: state.units.map((u) => (u.owner === 'solaria' ? { ...u, acted: true } : u)),
    };
    const advice = computeSageAdvice(exhausted);
    expect(advice.kind).toBe('end_turn');
    expect(advice.action.type).toBe('END_TURN');
  });

  it('recommends Mona Arcane Ride-Along (MOUNT_TANDEM) when unlocked and a Sister is in range', () => {
    const base = createBorderKeepState();
    const wren = base.units.find((u) => u.heroId === 'wren')!;
    const withMona = {
      ...base,
      players: {
        ...base.players,
        solaria: {
          ...base.players.solaria,
          unlockedMasteries: ['mona_ride_along' as const],
        },
      },
      units: [
        ...base.units.map((u) => (u.owner === 'solaria' ? { ...u, acted: u.id !== wren.id } : u)),
        {
          id: 'sol_mona_test',
          type: 'hero_stormmage' as const,
          owner: 'solaria' as const,
          heroId: 'mona' as const,
          x: wren.x,
          y: Math.max(0, wren.y - 1),
          hp: 100,
          acted: false,
        },
      ],
    };
    const advice = computeSageAdvice(withMona);
    expect(advice.kind).toBe('mount_tandem');
    expect(advice.action.type).toBe('MOUNT_TANDEM');
    expect(advice.targetHeroName).toBe('Wren');
  });
});
