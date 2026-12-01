import { describe, expect, it } from 'vitest';
import { AI_PROFILES } from '@/ai/profiles';
import { chooseActionForDifficulty } from '@/ai/tacticalAI';
import { MAP_REGISTRY } from '@/data/maps';

describe('Phase 7.3 — v6.0-Aware Fair AI (Difficulty-Gated)', () => {
  it('keeps Squire completely beginner-friendly with all advanced flags disabled', () => {
    const squire = AI_PROFILES.squire;
    expect(squire.useCritPositioning).toBe(false);
    expect(squire.protectVeterans).toBe(false);
    expect(squire.smartHeroPower).toBe(false);
    expect(squire.smartUnitOrdering).toBe(false);
    expect(squire.useCounterRecruit).toBe(false);
  });

  it('causes Grandmaster AI to trigger AoE Signature Hero Power when 2+ enemies are in radius', () => {
    const state = MAP_REGISTRY.border_keep.create(7301, true, 'wren', 'vespera');
    state.activeRealm = 'ironhold';
    state.players.ironhold.valor = 100;

    const vespera = state.units.find((u) => u.heroId === 'vespera')!;
    // Place two Solaria enemies within 3 tiles of Vespera
    const solUnits = state.units.filter((u) => u.owner === 'solaria');
    solUnits[0].x = vespera.x - 2;
    solUnits[0].y = vespera.y;
    solUnits[1].x = vespera.x - 1;
    solUnits[1].y = vespera.y;

    const action = chooseActionForDifficulty(state, 'grandmaster');
    expect(action.type).toBe('ACTIVATE_HERO_POWER');
  });

  it('causes Grandmaster Sun Cleric to prioritize healing a wounded ★ Veteran over a non-veteran', () => {
    const state = MAP_REGISTRY.border_keep.create(7302, true, 'wren', 'garrick');
    state.activeRealm = 'ironhold';
    state.players.ironhold.gold = 0;
    // Clear all Ironhold units and set up a clean heal choice
    state.units = state.units.filter((u) => u.owner === 'solaria');

    state.units.push(
      {
        id: 'irn-clr',
        type: 'sun_cleric',
        owner: 'ironhold',
        x: 10,
        y: 5,
        hp: 100,
        acted: false,
      },
      {
        id: 'irn-swd-rookie',
        type: 'swordsmen',
        owner: 'ironhold',
        x: 10,
        y: 4,
        hp: 40,
        acted: true,
      },
      {
        id: 'irn-swd-vet',
        type: 'swordsmen',
        owner: 'ironhold',
        x: 10,
        y: 6,
        hp: 40,
        acted: true,
        veteran: true,
      }
    );

    const action = chooseActionForDifficulty(state, 'grandmaster');
    expect(action.type).toBe('MOVE_AND_HEAL');
    if (action.type === 'MOVE_AND_HEAL') {
      expect(action.targetUnitId).toBe('irn-swd-vet');
    }
  });
});
