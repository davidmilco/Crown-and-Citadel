import { describe, expect, it } from 'vitest';
import { createSunlitArchiveState } from '@/data/maps/epilogueMaps';
import { executeAction } from '@/engine/actions';
import { computeReachableTiles } from '@/engine/pathfinding';
import type { GameState, Unit } from '@/engine/types';

describe('Phase 8.5 — Living Fantasy Terrain (Paired Waygates & Cursed Bogs)', () => {
  it('allows land units to teleport across paired Waygates for 1 move cost', () => {
    const state = createSunlitArchiveState(8501, true);
    // Sunlit Archive has paired alpha Waygates at (5,2) and (12,8)
    expect(state.tiles[2][5].terrain).toBe('waygate');
    expect(state.tiles[8][12].terrain).toBe('waygate');

    const scout: Unit = {
      id: 'test-waygate-sw',
      type: 'swordsmen',
      owner: 'solaria',
      x: 5,
      y: 2,
      hp: 100,
      acted: false,
    };
    state.units = [scout];

    const reach = computeReachableTiles(state, scout);
    expect(reach.costByKey.get('12,8')).toBe(1);
    expect(reach.destinations.some((d) => d.x === 12 && d.y === 8)).toBe(true);
  });

  it('applies 10 HP turn-start attrition on Cursed Bog unless warded by Sun Cleric or Wren Royal Aegis', () => {
    const base = createSunlitArchiveState(8502, true);
    const state: GameState = structuredClone(base);
    state.activeRealm = 'ironhold'; // Ending ironhold turn triggers solaria turn-start upkeep
    // (8,1) is cursed_bog in Sunlit Archive
    expect(state.tiles[1][8].terrain).toBe('cursed_bog');
    expect(state.tiles[1][9].terrain).toBe('cursed_bog');

    const unwarded: Unit = {
      id: 'sol-bog-unwarded',
      type: 'swordsmen',
      owner: 'solaria',
      x: 8,
      y: 1,
      hp: 80,
      acted: false,
    };
    const flyer: Unit = {
      id: 'sol-bog-flyer',
      type: 'gryphon_riders',
      owner: 'solaria',
      x: 9,
      y: 1,
      hp: 80,
      acted: false,
    };
    state.units = [unwarded, flyer];

    const res = executeAction(state, { type: 'END_TURN' });
    expect(res.events.length).toBeGreaterThan(0);
    expect(res.state.units.find((u) => u.id === 'sol-bog-unwarded')!.hp).toBe(70);
    expect(res.state.units.find((u) => u.id === 'sol-bog-flyer')!.hp).toBe(80);

    // Now test Sun Cleric ward negating Cursed Bog attrition
    const wardedState: GameState = structuredClone(base);
    wardedState.activeRealm = 'ironhold';
    wardedState.units = [
      { id: 'sol-bog-warded', type: 'swordsmen', owner: 'solaria', x: 8, y: 1, hp: 80, acted: false },
      { id: 'sol-cleric', type: 'sun_cleric', owner: 'solaria', x: 7, y: 1, hp: 100, acted: false },
    ];
    const wardedRes = executeAction(wardedState, { type: 'END_TURN' });
    expect(wardedRes.events.length).toBeGreaterThan(0);
    expect(wardedRes.state.units.find((u) => u.id === 'sol-bog-warded')!.hp).toBe(80);
  });
});
