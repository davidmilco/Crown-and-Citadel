import { describe, expect, it } from 'vitest';
import { chooseRecruitmentAction } from '@/ai/economyAI';
import { buildInfluenceMaps } from '@/ai/influence';
import { AI_PROFILES } from '@/ai/profiles';
import { chooseActionForDifficulty, runAiTurn } from '@/ai/tacticalAI';
import { MAP_LIST } from '@/data/maps';
import { createTwinCitadelsState } from '@/data/maps/twinCitadels';
import { UNIT_DEFS } from '@/data/units';
import type { GameState } from '@/engine/types';

function computeArmyScore(state: GameState, realm: 'solaria' | 'ironhold'): number {
  let score = 0;
  for (const u of state.units) {
    if (u.owner === realm) {
      score += ((UNIT_DEFS[u.type].cost || 15000) * (u.hp / 100));
    }
  }
  for (let y = 0; y < state.height; y++) {
    for (let x = 0; x < state.width; x++) {
      if (state.tiles[y][x].owner === realm) score += 2500;
    }
  }
  return score;
}

describe('Phase 3 — 4-Tier Fair CPU AI & War Room Maps', () => {
  it('loads all 5 Skirmish maps with valid grids and Hero assignments', () => {
    for (const entry of MAP_LIST) {
      const state = entry.create(1234, true, entry.defaultHero, entry.defaultEnemyHero);
      expect(state.tiles.length).toBe(state.height);
      expect(state.tiles.every((row) => row.length === state.width)).toBe(true);
      expect(state.players.solaria.heroId).toBe(entry.defaultHero);
      expect(state.players.ironhold.heroId).toBe(entry.defaultEnemyHero);
    }
  });

  it('computes accurate Threat Maps marking enemy reach vs. safe backline', () => {
    const state = createTwinCitadelsState(100, true);
    const influence = buildInfluenceMaps(state, 'solaria');
    // Tile next to Ironhold Knights at (12,2) should have high threat
    expect(influence.enemyThreat[2][11]).toBeGreaterThan(0);
    // Solaria Citadel backline (0,3) should be safe (0 threat on Turn 1)
    expect(influence.enemyThreat[3][0]).toBe(0);
  });

  it('recruits Battle Mages as an anti-air counter on Tactician/Grandmaster when facing Dragons', () => {
    const state = createTwinCitadelsState(200, true);
    const custom: GameState = structuredClone(state);
    custom.activeRealm = 'ironhold';
    custom.players.ironhold.gold = 9000;
    // Give Solaria 2 Dragons to threaten Ironhold
    custom.units.push(
      { id: 'sol-drg-1', type: 'dragon', owner: 'solaria', x: 6, y: 4, hp: 100, acted: false },
      { id: 'sol-drg-2', type: 'dragon', owner: 'solaria', x: 6, y: 7, hp: 100, acted: false }
    );

    const action = chooseRecruitmentAction(custom, 'ironhold', AI_PROFILES.tactician);
    expect(action).not.toBeNull();
    expect(action!.type).toBe('RECRUIT');
    if (action!.type === 'RECRUIT') {
      expect(action!.unitType).toBe('battle_mage');
    }
  });

  it('orders the Field Hero first on Grandmaster so allies fight inside Command Aura', () => {
    const state = createTwinCitadelsState(300, true);
    state.activeRealm = 'ironhold';
    const action = chooseActionForDifficulty(state, 'grandmaster');
    expect(
      action.type === 'MOVE_AND_WAIT' ||
        action.type === 'MOVE_AND_ATTACK' ||
        action.type === 'MOVE_AND_CAPTURE'
    ).toBe(true);
    if ('unitId' in action) {
      expect(action.unitId).toBe('irn-hero');
    }
  });

  it('demonstrates Grandmaster outperforming Squire in a side-swapped fair mirror series', () => {
    let gmTotal = 0;
    let sqTotal = 0;

    // 2-game home-and-away mirror series removes first-turn advantage completely
    for (const gmSide of ['solaria', 'ironhold'] as const) {
      let state = createTwinCitadelsState(gmSide === 'solaria' ? 555 : 556, true);
      state.players.solaria.isCpu = true;
      state.players.ironhold.isCpu = true;

      for (let step = 0; step < 12; step++) {
        if (state.winner) break;
        const tier = state.activeRealm === gmSide ? 'grandmaster' : 'squire';
        state = runAiTurn(state, tier).state;
      }

      const sqSide = gmSide === 'solaria' ? 'ironhold' : 'solaria';
      gmTotal += computeArmyScore(state, gmSide) + (state.winner === gmSide ? 50000 : 0);
      sqTotal += computeArmyScore(state, sqSide) + (state.winner === sqSide ? 50000 : 0);
    }

    expect(gmTotal).toBeGreaterThan(sqTotal);
  });
});
