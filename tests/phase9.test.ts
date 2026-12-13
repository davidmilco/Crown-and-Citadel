import { describe, expect, it } from 'vitest';
import { getMissionById, IRON_CROWN_MISSIONS } from '@/data/campaign';
import { MAP_REGISTRY } from '@/data/maps';
import { createTwinCitadelsState } from '@/data/maps/twinCitadels';
import { executeAction } from '@/engine/actions';
import {
  applyDefenseBoon,
  createCitadelDefenseState,
  DEFENSE_FORTRESSES,
  rollDefenseBoonChoices,
  spawnNextDefenseWave,
} from '@/engine/citadelDefense';
import {
  computeCombatPreview,
  getGuardCounterMultiplier,
  getSurroundShredStars,
  isPursuitActive,
} from '@/engine/combat';
import { computeReachableTiles } from '@/engine/pathfinding';
import type { GameState, Unit } from '@/engine/types';
import { getLocalizedMission } from '@/i18n';
import { loadCampaignProgress, recordDefenseWave, resetProfileSave } from '@/store/persistence';

describe('Version 9.0 — Anti-Stalemate Combat, Citadel Defense 2.0 & Iron Crown', () => {
  it('enforces Guard Exhaustion (100% -> 50% -> 0% counterattack) and resets on END_TURN', () => {
    const base = createTwinCitadelsState(9101, true);
    const state: GameState = structuredClone(base);
    state.units = [];
    for (let y = 2; y <= 6; y++) {
      for (let x = 4; x <= 8; x++) {
        state.tiles[y][x] = { terrain: 'plains', x, y };
      }
    }

    const boss: Unit = {
      id: 'ih-boss',
      type: 'hero_warlord',
      owner: 'ironhold',
      heroId: 'garrick',
      x: 6,
      y: 4,
      hp: 100,
      acted: false,
    };
    const a1: Unit = { id: 'sol-1', type: 'swordsmen', owner: 'solaria', x: 5, y: 4, hp: 100, acted: false };
    const a2: Unit = { id: 'sol-2', type: 'swordsmen', owner: 'solaria', x: 7, y: 4, hp: 100, acted: false };
    const a3: Unit = { id: 'sol-3', type: 'swordsmen', owner: 'solaria', x: 6, y: 3, hp: 100, acted: false };
    state.units.push(boss, a1, a2, a3);

    expect(getGuardCounterMultiplier(boss)).toBe(1);
    const p1 = computeCombatPreview(state, a1, a1, boss);
    expect(p1.guardExhaustionPct).toBe(100);
    expect(p1.canCounter).toBe(true);

    // 1st melee hit -> defendedCountThisTurn becomes 1 (50% counter on next)
    const after1 = executeAction(state, {
      type: 'MOVE_AND_ATTACK',
      unitId: 'sol-1',
      to: { x: 5, y: 4 },
      targetUnitId: 'ih-boss',
    }).state;
    const bossAfter1 = after1.units.find((u) => u.id === 'ih-boss')!;
    expect(bossAfter1.defendedCountThisTurn).toBe(1);
    expect(getGuardCounterMultiplier(bossAfter1)).toBe(0.5);

    // 2nd melee hit -> defendedCountThisTurn becomes 2 (0% Guard Broken on 3rd!)
    const after2 = executeAction(after1, {
      type: 'MOVE_AND_ATTACK',
      unitId: 'sol-2',
      to: { x: 7, y: 4 },
      targetUnitId: 'ih-boss',
    }).state;
    const bossAfter2 = after2.units.find((u) => u.id === 'ih-boss')!;
    expect(bossAfter2.defendedCountThisTurn).toBe(2);
    expect(getGuardCounterMultiplier(bossAfter2)).toBe(0);

    const p3 = computeCombatPreview(after2, a3, a3, bossAfter2);
    expect(p3.guardExhaustionPct).toBe(0);
    expect(p3.canCounter).toBe(false);

    // END_TURN resets Guard Exhaustion
    const nextTurn = executeAction(after2, { type: 'END_TURN' }).state;
    expect(nextTurn.units.find((u) => u.id === 'ih-boss')!.defendedCountThisTurn).toBe(0);
  });

  it('strips Terrain Defense Stars when surrounding a defender (Surround Shred)', () => {
    const state = createTwinCitadelsState(9102, true);
    state.units = [];
    // Put defender on a 4-star Mountain at (6,4)
    state.tiles[4][6] = { terrain: 'mountain', x: 6, y: 4 };
    const defender: Unit = { id: 'ih-def', type: 'swordsmen', owner: 'ironhold', x: 6, y: 4, hp: 100, acted: false };
    const atk1: Unit = { id: 'sol-a1', type: 'swordsmen', owner: 'solaria', x: 5, y: 4, hp: 100, acted: false };
    state.units.push(defender, atk1);

    expect(getSurroundShredStars(state, defender, 'sol-a1', { x: 5, y: 4 })).toBe(0);

    // Add 2 flanking allies adjacent to defender -> 3 total adjacent -> strips 2 stars!
    state.units.push(
      { id: 'sol-a2', type: 'swordsmen', owner: 'solaria', x: 7, y: 4, hp: 100, acted: false },
      { id: 'sol-a3', type: 'swordsmen', owner: 'solaria', x: 6, y: 3, hp: 100, acted: false }
    );
    expect(getSurroundShredStars(state, defender, 'sol-a1', { x: 5, y: 4 })).toBe(2);
    const preview = computeCombatPreview(state, atk1, { x: 5, y: 4 }, defender);
    expect(preview.surroundShredStars).toBe(2);
  });

  it('activates Pursuit (+2 Move, Broken Morale) once enemy loses all production & <= 3 units on Turn 3+', () => {
    const state = createTwinCitadelsState(9103, true);
    state.turn = 4;
    // Strip all Ironhold production buildings
    for (let y = 0; y < state.height; y++) {
      for (let x = 0; x < state.width; x++) {
        if (state.tiles[y][x].owner === 'ironhold' && state.tiles[y][x].terrain !== 'citadel') {
          state.tiles[y][x].owner = 'solaria';
        }
      }
    }
    state.units = [
      { id: 'sol-sw', type: 'swordsmen', owner: 'solaria', x: 4, y: 4, hp: 100, acted: false },
      { id: 'ih-last', type: 'swordsmen', owner: 'ironhold', x: 10, y: 4, hp: 100, acted: false },
    ];
    expect(isPursuitActive(state, 'solaria')).toBe(true);

    // Swordsmen base move is 3 -> under Pursuit (+2 Move), effective move is 5!
    const reach = computeReachableTiles(state, state.units[0]);
    const maxCost = Math.max(...Array.from(reach.costByKey.values()));
    expect(maxCost).toBeGreaterThanOrEqual(5);
  });

  it('runs Citadel Defense 2.0 across all 3 fortresses with Boss Waves, Boons, and per-fortress records', async () => {
    for (const fort of DEFENSE_FORTRESSES) {
      const st = createCitadelDefenseState(9200, 'wren', fort.id);
      expect(st.tiles.length).toBe(st.height);
      expect(st.players.solaria.heroId).toBe('wren');
    }

    // Wave 5 spawns Boss Commander Garrick!
    const base = createCitadelDefenseState(9201, 'percy', 'sunlit_archive');
    base.units = base.units.filter((u) => u.owner === 'solaria');
    const wave5 = spawnNextDefenseWave(base, 5);
    expect(wave5.bossHeroId).toBe('garrick');
    expect(wave5.state.units.some((u) => u.owner === 'ironhold' && u.heroId === 'garrick')).toBe(true);

    // Tactical Boons roll 3 unique options & apply cleanly
    const boons = rollDefenseBoonChoices(2, 9201);
    expect(boons.length).toBe(3);
    expect(new Set(boons.map((b) => b.id)).size).toBe(3);
    const afterGoldBoon = applyDefenseBoon(base, 'war_chest');
    expect(afterGoldBoon.players.solaria.gold).toBe(base.players.solaria.gold + 2500);

    // Per-fortress persistence
    await resetProfileSave('guest');
    await recordDefenseWave(6, 'guest', 'sunlit_archive');
    const prog = await loadCampaignProgress('guest');
    expect(prog.bestDefenseWave).toBe(6);
    expect(prog.bestDefenseWaves?.sunlit_archive).toBe(6);
    await resetProfileSave('guest');
  });

  it('validates all 4 Iron Crown Villain Mini-Campaign missions & EN/ES/PT translations', () => {
    expect(IRON_CROWN_MISSIONS.length).toBe(4);
    const leads = new Set(IRON_CROWN_MISSIONS.map((m) => m.solariaHero));
    expect(leads).toEqual(new Set(['garrick', 'vespera', 'kael', 'malakor']));

    for (const m of IRON_CROWN_MISSIONS) {
      expect(getMissionById(m.id)).toBeDefined();
      const map = MAP_REGISTRY[m.mapId];
      expect(map).toBeDefined();
      const st = map.create(9300, true, m.solariaHero, m.ironholdHero);
      expect(st.players.solaria.heroId).toBe(m.solariaHero);
      expect(st.players.ironhold.heroId).toBe(m.ironholdHero);
      for (const lang of ['en', 'es', 'pt'] as const) {
        const loc = getLocalizedMission(m, lang);
        expect(loc.title.length).toBeGreaterThan(0);
        expect(loc.objective.summary.length).toBeGreaterThan(0);
      }
    }
  });
});
