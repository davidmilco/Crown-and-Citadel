import { describe, expect, it } from 'vitest';
import { getBossClashBanter } from '@/data/campaign/banter';
import { EPILOGUE_MISSIONS } from '@/data/campaign/epilogue';
import { IRONHOLD_HEROES, SOLARIA_HEROES } from '@/data/heroes';
import { createBorderKeepState } from '@/data/maps/borderKeep';
import { getAttackableEnemyUnits } from '@/engine/combat';
import { getCombatModifiers } from '@/engine/heroes';
import { computeReachableTiles } from '@/engine/pathfinding';
import {
  applyMatchModifiers,
  computeVisibleTiles,
  isUnitVisibleToRealm,
} from '@/engine/visibility';

describe('Phase 5 — Epilogue Depth, Banter Parity & War Room Modifiers', () => {
  it('gives all 5 Epilogue missions mid-battle triggers and covers all 16/16 Hero clash pairs', () => {
    expect(EPILOGUE_MISSIONS).toHaveLength(5);
    for (const m of EPILOGUE_MISSIONS) {
      expect(m.triggers.length).toBeGreaterThanOrEqual(1);
    }

    for (const sol of SOLARIA_HEROES) {
      for (const irn of IRONHOLD_HEROES) {
        const banter = getBossClashBanter(sol, irn);
        expect(banter, `Missing clash banter for ${sol}:${irn}`).not.toBeNull();
        expect(banter!.lines.length).toBeGreaterThanOrEqual(2);
      }
    }
  });

  it('applies War Room Starting Gold presets symmetrically to both realms', () => {
    const base = createBorderKeepState(42, true);
    const solStart = base.players.solaria.gold;
    const irnStart = base.players.ironhold.gold;

    applyMatchModifiers(base, { startingGold: 'rich', weather: 'clear', fogOfWar: false });
    expect(base.players.solaria.gold).toBe(solStart + 4000);
    expect(base.players.ironhold.gold).toBe(irnStart + 4000);

    const blitz = createBorderKeepState(42, true);
    applyMatchModifiers(blitz, { startingGold: 'blitz' });
    expect(blitz.players.solaria.gold).toBe(solStart + 10000);
    expect(blitz.players.ironhold.gold).toBe(irnStart + 10000);
  });

  it('applies Weather movement and combat modifiers fairly to both realms', () => {
    const clearState = createBorderKeepState(77, true);
    const rainState = applyMatchModifiers(createBorderKeepState(77, true), {
      weather: 'rain',
    });

    // Outriders (horse) lose 1 movement range in Heavy Rain
    const horseClear = clearState.units.find((u) => u.type === 'knights' || u.type === 'outriders');
    const horseRain = rainState.units.find((u) => u.id === horseClear?.id);
    if (horseClear && horseRain) {
      const clearCount = computeReachableTiles(clearState, horseClear).destinations.length;
      const rainCount = computeReachableTiles(rainState, horseRain).destinations.length;
      expect(rainCount).toBeLessThan(clearCount);
    }

    // Ballista (indirect) takes -10% offense in Heavy Rain
    const balClear = clearState.units.find((u) => u.type === 'ballista');
    const balRain = rainState.units.find((u) => u.id === balClear?.id);
    if (balClear && balRain) {
      const offClear = getCombatModifiers(clearState, balClear.owner, balClear).offense;
      const offRain = getCombatModifiers(rainState, balRain.owner, balRain).offense;
      expect(offRain).toBe(offClear - 10);
    }

    // Alpine Gale grants +5% defense in Woods
    const galeState = applyMatchModifiers(createBorderKeepState(77, true), {
      weather: 'alpine_gale',
    });
    const woodsCoord = { x: 0, y: 0 };
    outer: for (let y = 0; y < clearState.height; y++) {
      for (let x = 0; x < clearState.width; x++) {
        if (clearState.tiles[y][x].terrain === 'woods') {
          woodsCoord.x = x;
          woodsCoord.y = y;
          break outer;
        }
      }
    }
    const defClear = getCombatModifiers(clearState, 'solaria', woodsCoord).defense;
    const defGale = getCombatModifiers(galeState, 'solaria', woodsCoord).defense;
    expect(defGale).toBe(defClear + 5);
  });

  it('enforces Fair Fog of War vision, Woods ambushes, and attack target filtering', () => {
    const state = applyMatchModifiers(createBorderKeepState(99, true), {
      fogOfWar: true,
    });
    const vis = computeVisibleTiles(state, 'solaria');
    expect(vis).not.toBeNull();

    // Far-away enemy units should not be visible to Solaria on Turn 1
    const farEnemy = state.units.find(
      (u) => u.owner === 'ironhold' && u.x >= state.width - 3
    )!;
    expect(isUnitVisibleToRealm(state, farEnemy, 'solaria', vis)).toBe(false);

    // Place a Solaria Ballista in range (2 tiles away) of an enemy hidden in Woods
    const woodsTile = state.tiles
      .flat()
      .find((t) => t.terrain === 'woods' && t.x >= 4 && t.x <= state.width - 4)!;
    // Clear nearby Solaria units so none are adjacent to woodsTile
    state.units = state.units.filter((u) => u.owner !== 'solaria' && u.id !== farEnemy.id);
    const hiddenEnemy = { ...farEnemy, x: woodsTile.x, y: woodsTile.y };
    const ballista = {
      id: 'test-bal',
      type: 'ballista' as const,
      owner: 'solaria' as const,
      x: woodsTile.x - 2,
      y: woodsTile.y,
      hp: 100,
      acted: false,
    };
    state.units.push(hiddenEnemy, ballista);

    // Enemy in Woods is NOT visible from 2 tiles away, so Ballista cannot target it
    expect(isUnitVisibleToRealm(state, hiddenEnemy, 'solaria')).toBe(false);
    expect(getAttackableEnemyUnits(state, ballista, ballista)).toHaveLength(0);

    // Once an allied scout moves adjacent (1 tile away), the hidden enemy is spotted & targetable!
    state.units.push({
      id: 'test-spotter',
      type: 'swordsmen',
      owner: 'solaria',
      x: woodsTile.x - 1,
      y: woodsTile.y,
      hp: 100,
      acted: false,
    });
    expect(isUnitVisibleToRealm(state, hiddenEnemy, 'solaria')).toBe(true);
    expect(getAttackableEnemyUnits(state, ballista, ballista).map((u) => u.id)).toContain(
      hiddenEnemy.id
    );
  });
});
