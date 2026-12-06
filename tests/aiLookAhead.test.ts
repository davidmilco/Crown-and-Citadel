import { describe, expect, it } from 'vitest';
import { buildInfluenceMaps } from '@/ai/influence';
import { AI_PROFILES } from '@/ai/profiles';
import { chooseActionForDifficulty, scoreUnitActions } from '@/ai/tacticalAI';
import { createTwinCitadelsState } from '@/data/maps/twinCitadels';
import type { GameState, Unit } from '@/engine/types';

describe('Phase 8.3 — Grandmaster Fair AI Look-Ahead', () => {
  it('unloads a capturing passenger directly onto an unowned village when available', () => {
    const base = createTwinCitadelsState(701, true);
    const state: GameState = structuredClone(base);
    state.activeRealm = 'ironhold';
    state.modifiers = { ...(state.modifiers ?? {}), fogOfWar: false };
    state.units = [];

    // Place a neutral village at (6, 4) and clear plains around it
    for (let y = 2; y <= 6; y++) {
      for (let x = 4; x <= 8; x++) {
        state.tiles[y][x] = { terrain: 'plains', x, y };
      }
    }
    state.tiles[4][6] = { terrain: 'village', x: 6, y: 4, owner: undefined, capturePoints: 20 };

    const passenger: Unit = {
      id: 'ih-inf-cargo',
      type: 'swordsmen',
      owner: 'ironhold',
      x: 5,
      y: 4,
      hp: 100,
      acted: false,
    };
    const wagon: Unit = {
      id: 'ih-wagon-1',
      type: 'war_wagon',
      owner: 'ironhold',
      x: 5,
      y: 4,
      hp: 100,
      acted: false,
      cargo: [passenger],
    };
    state.units.push(wagon);

    const influence = buildInfluenceMaps(state, 'ironhold');
    const action = scoreUnitActions(state, wagon, AI_PROFILES.grandmaster, influence);

    expect(action.type).toBe('MOVE_AND_UNLOAD');
    if (action.type === 'MOVE_AND_UNLOAD') {
      expect(action.unloadTo).toEqual({ x: 6, y: 4 });
    }
  });

  it('prioritizes attacking a visible enemy capturer threatening its Citadel over a distant non-capturer', () => {
    const base = createTwinCitadelsState(702, true);
    const state: GameState = structuredClone(base);
    state.activeRealm = 'ironhold';
    state.modifiers = { ...(state.modifiers ?? {}), fogOfWar: false };
    state.units = [];

    // Clear area around Ironhold Citadel (13, 4)
    for (let y = 2; y <= 6; y++) {
      for (let x = 9; x <= 13; x++) {
        if (state.tiles[y][x].terrain !== 'citadel') {
          state.tiles[y][x] = { terrain: 'plains', x, y };
        }
      }
    }
    state.tiles[4][13] = { terrain: 'citadel', x: 13, y: 4, owner: 'ironhold', capturePoints: 20 };

    const defender: Unit = {
      id: 'ih-kn-1',
      type: 'knights',
      owner: 'ironhold',
      x: 11,
      y: 4,
      hp: 100,
      acted: false,
    };
    const threateningCapturer: Unit = {
      id: 'sol-inf-threat',
      type: 'swordsmen',
      owner: 'solaria',
      x: 12,
      y: 4,
      hp: 100,
      acted: false,
    };
    const decoyArcher: Unit = {
      id: 'sol-arc-decoy',
      type: 'ballista',
      owner: 'solaria',
      x: 10,
      y: 4,
      hp: 100,
      acted: false,
    };
    state.units.push(defender, threateningCapturer, decoyArcher);

    const action = chooseActionForDifficulty(state, 'grandmaster');
    expect(action.type).toBe('MOVE_AND_ATTACK');
    if (action.type === 'MOVE_AND_ATTACK') {
      expect(action.targetUnitId).toBe('sol-inf-threat');
    }
  });

  it('strictly respects Fog of War (Fair AI Guarantee) and ignores hidden enemies', () => {
    const base = createTwinCitadelsState(703, true);
    const state: GameState = structuredClone(base);
    state.activeRealm = 'ironhold';
    state.modifiers = { ...(state.modifiers ?? {}), fogOfWar: true };
    state.units = [];

    // Place Ironhold knight far from a Solaria infantry hidden in forest in fog
    const defender: Unit = {
      id: 'ih-kn-fog',
      type: 'knights',
      owner: 'ironhold',
      x: 12,
      y: 4,
      hp: 100,
      acted: false,
    };
    const hiddenEnemy: Unit = {
      id: 'sol-inf-hidden',
      type: 'swordsmen',
      owner: 'solaria',
      x: 1,
      y: 4,
      hp: 100,
      acted: false,
    };
    state.tiles[4][1] = { terrain: 'woods', x: 1, y: 4 };
    state.units.push(defender, hiddenEnemy);

    const action = chooseActionForDifficulty(state, 'grandmaster');
    expect(action.type).not.toBe('MOVE_AND_ATTACK');
  });
});
