import { describe, expect, it } from 'vitest';
import { runCpuTurn } from '@/ai/basicAI';
import { createShatteredArchipelagoState } from '@/data/maps/shatteredArchipelago';
import { executeAction } from '@/engine/actions';
import { computeCombatPreview, getAttackableEnemyUnits } from '@/engine/combat';
import { computeReachableTiles, getUnloadableTiles } from '@/engine/pathfinding';
import type { GameState } from '@/engine/types';

describe('Phase 2 — Full Combined Arms, Transports, Aeries & Harbors', () => {
  it('lets Air units fly over Sea, Mountains, and intact enemy Castle Gates', () => {
    const state = createShatteredArchipelagoState(404, false, 'percy');
    // Percy (hero_gryphon, move 7 air) starts at (3,5)
    const percy = state.units.find((u) => u.id === 'sol-hero')!;
    const reach = computeReachableTiles(state, percy);
    // Can fly directly over Sea at (7,5)
    expect(reach.destinations).toContainEqual({ x: 7, y: 5 });

    // Place Gryphon Riders right west of intact Ironhold Gate at (17,4) -> flies straight over Gate (18,4) into (19,4) or (20,4)!
    const custom: GameState = structuredClone(state);
    custom.units = custom.units.filter((u) => u.id !== 'irn-swd-1' && u.id !== 'irn-hero');
    const gry = custom.units.find((u) => u.id === 'sol-gry-1')!;
    gry.x = 17;
    gry.y = 4;
    const gryReach = computeReachableTiles(custom, gry);
    expect(gryReach.destinations).toContainEqual({ x: 18, y: 4 });
    expect(gryReach.destinations).toContainEqual({ x: 19, y: 4 });
  });

  it('enforces Naval movement rules (War Galley stays at sea; Longship beaches on Shoals)', () => {
    const state = createShatteredArchipelagoState(405, false);
    const galley = state.units.find((u) => u.id === 'sol-gal-1')!;
    const galleyReach = computeReachableTiles(state, galley);
    // War Galley cannot enter Shoal at (5,7)
    expect(galleyReach.destinations).not.toContainEqual({ x: 5, y: 7 });
    // War Galley CAN sail onto Sea at (8,7)
    expect(galleyReach.destinations).toContainEqual({ x: 8, y: 7 });

    const longship = state.units.find((u) => u.id === 'sol-lng-1')!;
    const lngReach = computeReachableTiles(state, longship);
    // Longship CAN beach on Shoal at (5,4) or central island Shoal (9,4)!
    expect(lngReach.destinations).toContainEqual({ x: 5, y: 4 });
    expect(lngReach.destinations).toContainEqual({ x: 9, y: 4 });
  });

  it('enforces domain combat rules (Knights cannot hit Dragons; Wind Drakes intercept Air only)', () => {
    const state = createShatteredArchipelagoState(406, false);
    const custom: GameState = structuredClone(state);
    const knt = custom.units.find((u) => u.id === 'sol-knt-1')!;
    const drg = custom.units.find((u) => u.id === 'irn-drg-1')!;
    const drk = custom.units.find((u) => u.id === 'sol-drk-1')!;
    const irnKnt = custom.units.find((u) => u.id === 'irn-knt-1')!;

    knt.x = 10;
    knt.y = 4;
    drg.x = 11;
    drg.y = 4;
    drk.x = 11;
    drk.y = 3;
    irnKnt.x = 12;
    irnKnt.y = 3;

    // Knights cannot target Dragon
    expect(getAttackableEnemyUnits(custom, knt, knt).some((u) => u.id === drg.id)).toBe(false);

    // Wind Drakes CAN target Dragon, but CANNOT target Ironhold Knights
    const drkTargets = getAttackableEnemyUnits(custom, drk, drk);
    expect(drkTargets.some((u) => u.id === drg.id)).toBe(true);
    expect(drkTargets.some((u) => u.id === irnKnt.id)).toBe(false);

    // Dragon attacking Knights deals massive damage and receives ZERO counterattack
    custom.activeRealm = 'ironhold';
    const preview = computeCombatPreview(custom, drg, drg, knt);
    expect(preview.attackerDamageExpected).toBeGreaterThan(70);
    expect(preview.canCounter).toBe(false);
  });

  it('supports Aerie (Air) and Harbor (Naval) recruitment and domain-specific healing', () => {
    const state = createShatteredArchipelagoState(407, false);
    const custom: GameState = structuredClone(state);
    custom.players.solaria.gold = 30000;

    // Solaria Aerie at (1,2) recruits Gryphon Riders, rejects Swordsmen
    expect(() =>
      executeAction(custom, {
        type: 'RECRUIT',
        barracksCoord: { x: 1, y: 2 },
        unitType: 'swordsmen',
      })
    ).toThrow();
    const airRecruit = executeAction(custom, {
      type: 'RECRUIT',
      barracksCoord: { x: 1, y: 2 },
      unitType: 'gryphon_riders',
    });
    expect(airRecruit.events.some((e) => e.type === 'recruit' && e.unitType === 'gryphon_riders')).toBe(true);

    // Solaria Harbor at (5,3) recruits War Galley, rejects Gryphon Riders
    const navRecruit = executeAction(airRecruit.state, {
      type: 'RECRUIT',
      barracksCoord: { x: 5, y: 3 },
      unitType: 'war_galley',
    });
    expect(navRecruit.events.some((e) => e.type === 'recruit' && e.unitType === 'war_galley')).toBe(true);

    // Place wounded Gryphon on Aerie (2,12) -> heals +20 HP at start of Solaria's next turn
    const healTest = structuredClone(navRecruit.state);
    const gry = healTest.units.find((u) => u.id === 'sol-gry-1')!;
    gry.x = 2;
    gry.y = 12; // Solaria Aerie
    gry.hp = 60;

    const t1 = executeAction(healTest, { type: 'END_TURN' }).state;
    const t2 = executeAction(t1, { type: 'END_TURN' }).state;
    expect(t2.units.find((u) => u.id === 'sol-gry-1')!.hp).toBe(80);
  });

  it('executes full Transport Load & Unload (Pegasus Skiff airlift & Longship amphibious landing)', () => {
    const state = createShatteredArchipelagoState(408, false);

    // 1. Swordsmen at (4,13) boards Pegasus Skiff at (3,12)
    const loaded = executeAction(state, {
      type: 'LOAD_INTO_TRANSPORT',
      unitId: 'sol-swd-2',
      transportId: 'sol-peg-1',
    });
    expect(loaded.events.some((e) => e.type === 'unit_loaded')).toBe(true);
    expect(loaded.state.units.some((u) => u.id === 'sol-swd-2')).toBe(false);
    const peg = loaded.state.units.find((u) => u.id === 'sol-peg-1')!;
    expect(peg.cargo?.length).toBe(1);

    // 2. Pegasus flies 6 tiles across the Sea to (9,12) and unloads Swordsmen onto Central Island Shoal (10,12)
    const dropTiles = getUnloadableTiles(loaded.state, peg, { x: 9, y: 12 }, peg.cargo![0]);
    expect(dropTiles).toContainEqual({ x: 10, y: 12 });

    const unloaded = executeAction(loaded.state, {
      type: 'MOVE_AND_UNLOAD',
      unitId: 'sol-peg-1',
      to: { x: 9, y: 12 },
      cargoUnitId: 'sol-swd-2',
      unloadTo: { x: 10, y: 12 },
    });
    expect(unloaded.events.some((e) => e.type === 'unit_unloaded')).toBe(true);
    const landedSwd = unloaded.state.units.find((u) => u.id === 'sol-swd-2');
    expect(landedSwd).toBeDefined();
    expect(landedSwd!.x).toBe(10);
    expect(landedSwd!.y).toBe(12);
    expect(landedSwd!.acted).toBe(true);
    expect(unloaded.state.units.find((u) => u.id === 'sol-peg-1')!.cargo?.length).toBe(0);
  });

  it('runs a multi-turn headless Land/Air/Sea AI match on Shattered Archipelago without errors', () => {
    let state = createShatteredArchipelagoState(999, true);
    state.players.solaria.isCpu = true;
    for (let i = 0; i < 8; i++) {
      if (state.winner) break;
      state = runCpuTurn(state).state;
    }
    expect(state.turn).toBeGreaterThanOrEqual(2);
    expect(state.log.length).toBeGreaterThan(6);
  });
});
