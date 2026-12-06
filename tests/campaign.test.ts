import { describe, expect, it } from 'vitest';
import { runAiTurn } from '@/ai/tacticalAI';
import { ALL_CAMPAIGN_MISSIONS, CAMPAIGN_CHAPTERS, EPILOGUE_MISSIONS, getMissionById } from '@/data/campaign';
import { ACT1_STARTER_MISSIONS } from '@/data/campaign/act1Starter';
import { CAMPAIGN_INTERLUDES } from '@/data/campaign/interludes';
import { HERO_DEFS, SOLARIA_HEROES } from '@/data/heroes';
import { MAP_LIST, MAP_REGISTRY } from '@/data/maps';
import { createBorderKeepState } from '@/data/maps/borderKeep';
import { TERRAIN_DEFS } from '@/data/terrain';
import { UNIT_DEFS } from '@/data/units';
import {
  computeMissionGrade,
  evaluateMissionTriggers,
  type MissionDef,
} from '@/engine/campaign';
import {
  addLifetimeStats,
  clearQuicksave,
  loadCampaignProgress,
  loadQuicksave,
  recordMissionCompletion,
  resetProfileSave,
  saveCampaignBranch,
  saveQuicksave,
  unlockSecretMission,
} from '@/store/persistence';

describe('Phase 4 — Campaign Triggers, Mission Grading & Save Persistence', () => {
  it('fires Mission 1 Turn 2 dialogue trigger once and Gate Breach reinforcement trigger', () => {
    const mission = ACT1_STARTER_MISSIONS[0];
    const state = createBorderKeepState(100, true);

    // Turn 2 Solaria start -> fires m1_turn2_tip
    const t2 = evaluateMissionTriggers(
      state,
      mission,
      [{ type: 'turn_start', turn: 2, realm: 'solaria', income: 4000, healedUnitIds: [] }],
      []
    );
    expect(t2.firedTriggerIds).toContain('m1_turn2_tip');
    expect(t2.dialogue.length).toBeGreaterThan(0);

    // Re-evaluating with firedTriggerIds does NOT fire it again
    const t2Repeat = evaluateMissionTriggers(
      t2.state,
      mission,
      [{ type: 'turn_start', turn: 2, realm: 'solaria', income: 4000, healedUnitIds: [] }],
      t2.firedTriggerIds
    );
    expect(t2Repeat.dialogue.length).toBe(0);

    // Gate breached -> fires dialogue + spawns Ironhold Knight reinforcement at (12,2)
    const beforeCount = t2.state.units.length;
    const breach = evaluateMissionTriggers(
      t2.state,
      mission,
      [{ type: 'gate_breached', gateCoord: { x: 10, y: 3 } }],
      t2.firedTriggerIds
    );
    expect(breach.firedTriggerIds).toContain('m1_gate_breach');
    expect(breach.dialogue.some((d) => d.speaker === 'Warden Garrick')).toBe(true);
    expect(breach.state.units.length).toBe(beforeCount + 1);
    expect(breach.state.units.some((u) => u.x === 12 && u.y === 2 && u.type === 'knights')).toBe(
      true
    );
  });

  it('supports custom survive_turns and slay_hero mission objectives', () => {
    const baseMission = ACT1_STARTER_MISSIONS[0];
    const state = createBorderKeepState(101, true);

    const surviveMission: MissionDef = {
      ...baseMission,
      objective: { type: 'survive_turns', targetTurns: 5, summary: 'Survive 5 turns' },
    };
    const turn5State = { ...state, turn: 5, activeRealm: 'solaria' as const };
    const survRes = evaluateMissionTriggers(turn5State, surviveMission, [], []);
    expect(survRes.state.winner).toBe('solaria');

    const slayMission: MissionDef = {
      ...baseMission,
      objective: { type: 'slay_hero', targetRealm: 'ironhold', summary: 'Defeat Garrick' },
    };
    const slayRes = evaluateMissionTriggers(
      state,
      slayMission,
      [{ type: 'hero_retreated', heroId: 'garrick', realm: 'ironhold' }],
      []
    );
    expect(slayRes.state.winner).toBe('solaria');
  });

  it('computes S / A / B / C mission grades accurately', () => {
    const sRank = computeMissionGrade(8, 10, { enemiesDefeated: 6, alliesLost: 0 });
    expect(sRank.rank).toBe('S');
    expect(sRank.totalScore).toBe(300);

    const cRank = computeMissionGrade(20, 10, { enemiesDefeated: 1, alliesLost: 5 });
    expect(cRank.rank).toBe('C');
    expect(cRank.totalScore).toBeLessThan(180);
  });

  it('persists campaign best ranks and mid-battle quicksaves cleanly per player profile', async () => {
    await recordMissionCompletion('wren', 'act1_m1', 'B', 200, 12);
    // Clearing again with S-rank upgrades bestRank & bestTurns
    const updated = await recordMissionCompletion('wren', 'act1_m1', 'S', 290, 8);
    expect(updated.completed.act1_m1.bestRank).toBe('S');
    expect(updated.completed.act1_m1.bestTurns).toBe(8);

    const loadedProgress = await loadCampaignProgress('wren');
    expect(loadedProgress.completed.act1_m1.bestScore).toBe(290);

    // Percy's profile stays completely isolated from Wren's progress
    const percyProgress = await loadCampaignProgress('percy');
    expect(percyProgress.completed.act1_m1).toBeUndefined();

    // Quicksave round-trip
    const game = createBorderKeepState(505, true);
    await saveQuicksave('wren', {
      savedAt: Date.now(),
      mapId: 'border_keep',
      missionId: 'act1_m1',
      solariaHeroId: 'wren',
      ironholdHeroId: 'garrick',
      cpuDifficulty: 'squire',
      game,
      firedTriggerIds: ['m1_turn2_tip'],
      missionStats: { enemiesDefeated: 2, alliesLost: 0 },
    });
    const qs = await loadQuicksave('wren');
    expect(qs).not.toBeNull();
    expect(qs!.missionId).toBe('act1_m1');
    expect(qs!.firedTriggerIds).toContain('m1_turn2_tip');
    expect(await loadQuicksave('percy')).toBeNull();

    await clearQuicksave('wren');
    expect(await loadQuicksave('wren')).toBeNull();

    // Rebel Council branch persistence
    const withBranch = await saveCampaignBranch('wren', 'bulwark');
    expect(withBranch.chosenBranch).toBe('bulwark');
    expect((await loadCampaignProgress('percy')).chosenBranch).toBeUndefined();
  });

  it('enforces strict stat & Valor parity across all four sisters (Wren, Percy, Mona, Tilly) and all 5 Act I missions', () => {
    expect(SOLARIA_HEROES).toEqual(['wren', 'percy', 'mona', 'tilly']);
    for (const id of SOLARIA_HEROES) {
      const h = HERO_DEFS[id];
      expect(h.powerCost).toBe(100);
      expect(h.auraRadius).toBe(2);
      expect(h.auraOffenseBonus + h.auraDefenseBonus).toBe(30);
    }

    // All 5 main Act I missions exist and feature all 4 sisters
    const act1Main = ACT1_STARTER_MISSIONS.filter((m) => !m.isSecret);
    expect(act1Main.length).toBe(5);
    const featuredSisters = new Set(act1Main.map((m) => m.solariaHero));
    expect(featuredSisters.has('wren')).toBe(true);
    expect(featuredSisters.has('percy')).toBe(true);
    expect(featuredSisters.has('mona')).toBe(true);
    expect(featuredSisters.has('tilly')).toBe(true);
  });

  it('validates all campaign & secret missions and unique maps (dimensions, passable spawns, no overlaps)', () => {
    const mainMissions = ALL_CAMPAIGN_MISSIONS.filter((m) => !m.isSecret);
    const allWithEpilogue = [...ALL_CAMPAIGN_MISSIONS, ...EPILOGUE_MISSIONS];
    expect(mainMissions.length).toBe(25);
    expect(MAP_LIST.length).toBe(allWithEpilogue.length);
    expect(CAMPAIGN_CHAPTERS.length).toBe(5);

    const uniqueMapIds = new Set<string>();
    for (const mission of allWithEpilogue) {
      expect(getMissionById(mission.id)).toBeDefined();
      if (mission.requiresMissionId) {
        expect(getMissionById(mission.requiresMissionId)).toBeDefined();
      }
      uniqueMapIds.add(mission.mapId);

      const mapEntry = MAP_REGISTRY[mission.mapId];
      expect(mapEntry).toBeDefined();

      const state = mapEntry.create(777, true, mission.solariaHero, mission.ironholdHero);
      expect(state.tiles.length).toBe(state.height);
      for (let y = 0; y < state.height; y++) {
        expect(state.tiles[y].length, `${mission.mapId} row ${y} width`).toBe(state.width);
      }

      // Every starting unit must be in-bounds, non-overlapping, and on a passable tile
      const seenCoords = new Set<string>();
      for (const u of state.units) {
        expect(u.x, `${mission.mapId} ${u.id} x`).toBeGreaterThanOrEqual(0);
        expect(u.x, `${mission.mapId} ${u.id} x`).toBeLessThan(state.width);
        expect(u.y, `${mission.mapId} ${u.id} y`).toBeGreaterThanOrEqual(0);
        expect(u.y, `${mission.mapId} ${u.id} y`).toBeLessThan(state.height);

        const key = `${u.x},${u.y}`;
        expect(seenCoords.has(key), `${mission.mapId} overlap at ${key}`).toBe(false);
        seenCoords.add(key);

        const tile = state.tiles[u.y][u.x];
        const moveType = UNIT_DEFS[u.type].moveType;
        expect(
          TERRAIN_DEFS[tile.terrain].moveCost[moveType],
          `${mission.mapId} ${u.id} (${u.type}) on ${tile.terrain} at (${u.x},${u.y})`
        ).not.toBeNull();
      }

      // Every Harbor must connect to open navigable water (>= 6 sea/reef/harbor tiles) so warships are never trapped
      for (let y = 0; y < state.height; y++) {
        for (let x = 0; x < state.width; x++) {
          if (state.tiles[y][x].terrain !== 'harbor') continue;
          const visited = new Set<string>([`${x},${y}`]);
          const q: [number, number][] = [[x, y]];
          while (q.length > 0) {
            const [cx, cy] = q.shift()!;
            for (const [dx, dy] of [
              [1, 0],
              [-1, 0],
              [0, 1],
              [0, -1],
            ]) {
              const nx = cx + dx;
              const ny = cy + dy;
              const t = state.tiles[ny]?.[nx];
              const k = `${nx},${ny}`;
              if (
                t &&
                !visited.has(k) &&
                (t.terrain === 'sea' || t.terrain === 'reef' || t.terrain === 'harbor')
              ) {
                visited.add(k);
                q.push([nx, ny]);
              }
            }
          }
          expect(
            visited.size,
            `${mission.mapId} harbor at (${x},${y}) is trapped in a puddle (${visited.size} water tiles)`
          ).toBeGreaterThanOrEqual(6);
        }
      }
    }
    expect(uniqueMapIds.size).toBe(allWithEpilogue.length);

    // Smoke-test headless AI turn on both Grand Finale maps
    for (const finaleId of ['obsidian_keep', 'solarias_gates'] as const) {
      const st = MAP_REGISTRY[finaleId].create(909, true);
      st.players.solaria.isCpu = true;
      const after = runAiTurn(st, 'captain');
      expect(after.state.activeRealm).toBe('ironhold');
    }
  });

  it('validates all campaign interludes reference real missions, portraits, and unique IDs', () => {
    const validPortraits = new Set([
      'wren',
      'percy',
      'mona',
      'tilly',
      'garrick',
      'vespera',
      'kael',
      'malakor',
      'scout',
    ]);
    const ids = new Set<string>();
    expect(CAMPAIGN_INTERLUDES.length).toBeGreaterThanOrEqual(25);
    for (const item of CAMPAIGN_INTERLUDES) {
      expect(ids.has(item.id), `Duplicate interlude id: ${item.id}`).toBe(false);
      ids.add(item.id);
      if (item.afterMissionId) {
        expect(getMissionById(item.afterMissionId), `Invalid afterMissionId: ${item.afterMissionId}`).toBeDefined();
      }
      if (item.afterAnyMissionIds) {
        for (const mid of item.afterAnyMissionIds) {
          expect(getMissionById(mid), `Invalid afterAnyMissionId: ${mid}`).toBeDefined();
        }
      }
      if (item.revealsMissionId) {
        expect(getMissionById(item.revealsMissionId), `Invalid revealsMissionId: ${item.revealsMissionId}`).toBeDefined();
      }
      expect(item.lines.length).toBeGreaterThanOrEqual(2);
      for (const line of item.lines) {
        expect(validPortraits.has(line.portraitId), `Invalid portraitId: ${line.portraitId}`).toBe(true);
        expect(line.text.trim().length).toBeGreaterThan(0);
      }
    }
  });

  it('unlocks act2a_secret when irn-courier is destroyed on Mission 8A and preserves it under concurrent persistence writes', async () => {
    const m8 = getMissionById('act2a_m8')!;
    const state = MAP_REGISTRY[m8.mapId].create(808, true, m8.solariaHero, m8.ironholdHero);
    expect(state.units.some((u) => u.id === 'irn-courier')).toBe(true);

    const trig = evaluateMissionTriggers(
      state,
      m8,
      [{ type: 'unit_destroyed', unitId: 'irn-courier', coord: { x: 10, y: 7 } }],
      []
    );
    expect(trig.unlockedSecretIds).toContain('act2a_secret');

    // Simulate the exact concurrent writes that fire on the courier KO tick
    await resetProfileSave('guest');
    await Promise.all([
      unlockSecretMission('guest', 'act2a_secret'),
      addLifetimeStats('guest', { enemiesDefeated: 1 }),
    ]);
    const prog = await loadCampaignProgress('guest');
    expect(prog.unlockedSecrets).toContain('act2a_secret');
    expect(prog.lifetimeStats?.enemiesDefeated).toBe(1);
    await resetProfileSave('guest');
  });
});
