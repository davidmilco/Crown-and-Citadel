import { describe, expect, it } from 'vitest';
import type { AiDifficulty } from '@/ai/profiles';
import { computeSageAdvice } from '@/ai/sageAdvisor';
import { runAiTurn } from '@/ai/tacticalAI';
import { ACT1_STARTER_MISSIONS } from '@/data/campaign/act1Starter';
import { MAP_REGISTRY } from '@/data/maps';
import { TERRAIN_DEFS } from '@/data/terrain';
import { executeAction } from '@/engine/actions';
import { computeMissionGrade, evaluateMissionTriggers, type MissionDef } from '@/engine/campaign';

interface SimResult {
  missionId: string;
  winner: string | null;
  turns: number;
  grade: string;
  unitsLost: number;
  idleBarracksTurns: number;
}

function simulateSageMission(
  mission: MissionDef,
  enemyDifficulty: AiDifficulty,
  seed: number,
  maxTurns = 22
): SimResult {
  const mapEntry = MAP_REGISTRY[mission.mapId];
  let state = mapEntry.create(seed, true, mission.solariaHero, mission.ironholdHero);
  let firedTriggerIds: string[] = [];
  let unitsLost = 0;
  let enemiesDefeated = 0;
  let idleBarracksTurns = 0;

  while (!state.winner && state.turn <= maxTurns) {
    if (state.activeRealm === 'solaria') {
      // Follow computeSageAdvice() step-by-step for the entire Solaria turn
      for (let guard = 0; guard < 60; guard++) {
        if (state.winner || state.activeRealm !== 'solaria') break;
        const advice = computeSageAdvice(state);
        if (advice.action.type === 'END_TURN') {
          // Count open allied Barracks left unused when we had >= 1500G
          if (state.players.solaria.gold >= 1500) {
            for (let y = 0; y < state.height; y++) {
              for (let x = 0; x < state.width; x++) {
                const tile = state.tiles[y][x];
                if (
                  tile.owner === 'solaria' &&
                  TERRAIN_DEFS[tile.terrain].recruitsDomain &&
                  !state.units.some((u) => u.x === x && u.y === y)
                ) {
                  idleBarracksTurns += 1;
                }
              }
            }
          }
        }
        const beforeSolUnits = state.units.filter((u) => u.owner === 'solaria').length;
        const beforeIrnUnits = state.units.filter((u) => u.owner === 'ironhold').length;
        const res = executeAction(state, advice.action);
        if (res.state === state && advice.action.type !== 'END_TURN') {
          state = executeAction(state, { type: 'END_TURN' }).state;
          break;
        }
        const afterSolUnits = res.state.units.filter((u) => u.owner === 'solaria').length;
        const afterIrnUnits = res.state.units.filter((u) => u.owner === 'ironhold').length;
        if (afterSolUnits < beforeSolUnits && advice.action.type !== 'MERGE_UNITS') {
          unitsLost += beforeSolUnits - afterSolUnits;
        }
        if (afterIrnUnits < beforeIrnUnits) {
          enemiesDefeated += beforeIrnUnits - afterIrnUnits;
        }
        const trig = evaluateMissionTriggers(res.state, mission, res.events, firedTriggerIds);
        state = trig.state;
        firedTriggerIds = trig.firedTriggerIds;
        if (advice.action.type === 'END_TURN') break;
      }
    } else {
      const beforeSolUnits = state.units.filter((u) => u.owner === 'solaria').length;
      const aiRes = runAiTurn(state, enemyDifficulty);
      const afterSolUnits = aiRes.state.units.filter((u) => u.owner === 'solaria').length;
      if (afterSolUnits < beforeSolUnits) {
        unitsLost += beforeSolUnits - afterSolUnits;
      }
      const trig = evaluateMissionTriggers(aiRes.state, mission, aiRes.events, firedTriggerIds);
      state = trig.state;
      firedTriggerIds = trig.firedTriggerIds;
    }
  }

  const grade =
    state.winner === 'solaria'
      ? computeMissionGrade(state.turn, mission.parTurns, {
          alliesLost: unitsLost,
          enemiesDefeated,
        }).rank
      : 'L';

  return {
    missionId: mission.id,
    winner: state.winner,
    turns: state.turn,
    grade,
    unitsLost,
    idleBarracksTurns,
  };
}

describe('Patch 7.8.5 — Sage Mode Headless Act I Simulation Benchmark', () => {
  it('wins 100% of Act I (M1–M5) on Squire when following Sage advice every move', () => {
    const missions = ACT1_STARTER_MISSIONS.filter((m) => !m.isSecret);
    const results = missions.map((m) => simulateSageMission(m, 'squire', 101));

    const wins = results.filter((r) => r.winner === 'solaria').length;
    const avgTurns = (results.reduce((a, r) => a + r.turns, 0) / results.length).toFixed(1);
    const avgLost = (results.reduce((a, r) => a + r.unitsLost, 0) / results.length).toFixed(1);
    const sRanks = results.filter((r) => r.grade === 'S').length;

    console.log(
      `[Sage Bench vs Squire] Wins: ${wins}/${results.length} | S-Ranks: ${sRanks}/${results.length} | Avg Turns: ${avgTurns} | Avg Lost: ${avgLost}`
    );
    for (const r of results) {
      console.log(
        `  ${r.missionId.padEnd(8)} -> ${String(r.winner ?? 'timeout').padEnd(8)} | T${String(r.turns).padEnd(2)} | Rank ${r.grade} | Lost ${r.unitsLost} | IdleProd ${r.idleBarracksTurns}`
      );
    }

    expect(wins).toBe(results.length);
  }, 30000);
});
