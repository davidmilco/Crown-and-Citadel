import { describe, expect, it } from 'vitest';
import { computeSageAdvice, DEFAULT_SAGE_WEIGHTS } from '@/ai/sageAdvisor';
import { runAiTurn } from '@/ai/tacticalAI';
import { ALL_CAMPAIGN_MISSIONS, EPILOGUE_MISSIONS } from '@/data/campaign';
import { MAP_REGISTRY } from '@/data/maps';
import { executeAction } from '@/engine/actions';
import { computeMissionGrade, evaluateMissionTriggers, type MissionDef } from '@/engine/campaign';

function simulateCampaignMission(mission: MissionDef, seed = 101, maxTurns = 24) {
  const mapEntry = MAP_REGISTRY[mission.mapId];
  let state = mapEntry.create(seed, true, mission.solariaHero, mission.ironholdHero);
  let firedTriggerIds: string[] = [];
  let alliesLost = 0;
  let enemiesDefeated = 0;

  while (!state.winner && state.turn <= maxTurns) {
    if (state.activeRealm === 'solaria') {
      for (let guard = 0; guard < 70; guard++) {
        if (state.winner || state.activeRealm !== 'solaria') break;
        const advice = computeSageAdvice(state, DEFAULT_SAGE_WEIGHTS, mission.objective);
        const beforeSol = state.units.filter((u) => u.owner === 'solaria').length;
        const beforeIrn = state.units.filter((u) => u.owner === 'ironhold').length;
        const res = executeAction(state, advice.action);
        if (res.state === state && advice.action.type !== 'END_TURN') {
          state = executeAction(state, { type: 'END_TURN' }).state;
          break;
        }
        const afterSol = res.state.units.filter((u) => u.owner === 'solaria').length;
        const afterIrn = res.state.units.filter((u) => u.owner === 'ironhold').length;
        if (afterSol < beforeSol && advice.action.type !== 'MERGE_UNITS') {
          alliesLost += beforeSol - afterSol;
        }
        if (afterIrn < beforeIrn) {
          enemiesDefeated += beforeIrn - afterIrn;
        }
        const trig = evaluateMissionTriggers(res.state, mission, res.events, firedTriggerIds);
        state = trig.state;
        firedTriggerIds = trig.firedTriggerIds;
        if (advice.action.type === 'END_TURN') break;
      }
    } else {
      const beforeSol = state.units.filter((u) => u.owner === 'solaria').length;
      const aiRes = runAiTurn(state, 'squire');
      const afterSol = aiRes.state.units.filter((u) => u.owner === 'solaria').length;
      if (afterSol < beforeSol) alliesLost += beforeSol - afterSol;
      const trig = evaluateMissionTriggers(aiRes.state, mission, aiRes.events, firedTriggerIds);
      state = trig.state;
      firedTriggerIds = trig.firedTriggerIds;
    }
  }

  const grade =
    state.winner === 'solaria'
      ? computeMissionGrade(state.turn, mission.parTurns, { alliesLost, enemiesDefeated }).rank
      : 'L';

  return {
    id: mission.id,
    act: mission.act,
    branch: mission.branch ?? 'shared',
    objective: mission.objective.type,
    winner: state.winner ?? 'timeout',
    turns: state.turn,
    alliesLost,
    grade,
  };
}

const runCampaignAudit =
  (globalThis as { process?: { env?: Record<string, string | undefined> } }).process?.env
    ?.SAGE_CAMPAIGN === '1';

describe.runIf(runCampaignAudit)(
  'Patch 7.8.6 — Full Campaign Sage Audit (Acts I–III Squire, 25 Main Missions)',
  () => {
    it('simulates all 25 main story missions across Acts I, II, and III on Squire', () => {
      const mainMissions = ALL_CAMPAIGN_MISSIONS.filter((m) => !m.isSecret && m.act <= 3);
      const results = mainMissions.map((m) => simulateCampaignMission(m, 101));

      const wins = results.filter((r) => r.winner === 'solaria').length;
      const sRanks = results.filter((r) => r.grade === 'S').length;
      const aRanks = results.filter((r) => r.grade === 'A').length;
      const avgTurns = (results.reduce((a, r) => a + r.turns, 0) / results.length).toFixed(1);
      const avgLost = (results.reduce((a, r) => a + r.alliesLost, 0) / results.length).toFixed(1);

      console.log(
        `\n=== FULL CAMPAIGN SAGE AUDIT (ACTS I-III SQUIRE) ===\nWins: ${wins}/${results.length} | S:${sRanks} A:${aRanks} | AvgTurns: ${avgTurns} | AvgLost: ${avgLost}`
      );
      for (const r of results) {
        console.log(
          `  ${r.id.padEnd(11)} | ${r.objective.padEnd(16)} | ${r.winner.padEnd(8)} | T${String(r.turns).padEnd(2)} | Rank ${r.grade} | Lost ${r.alliesLost}`
        );
      }

      expect(wins).toBeGreaterThanOrEqual(20);
    }, 600000);

    it('simulates all 5 bespoke Epilogue missions on Squire (Phase 8.4/8.5)', () => {
      const results = EPILOGUE_MISSIONS.map((m) => simulateCampaignMission(m, 101));
      const wins = results.filter((r) => r.winner === 'solaria').length;
      const sRanks = results.filter((r) => r.grade === 'S').length;
      const aRanks = results.filter((r) => r.grade === 'A').length;
      const avgTurns = (results.reduce((a, r) => a + r.turns, 0) / results.length).toFixed(1);
      const avgLost = (results.reduce((a, r) => a + r.alliesLost, 0) / results.length).toFixed(1);

      console.log(
        `\n=== EPILOGUE BESPOKE MAPS SAGE AUDIT (5 MISSIONS) ===\nWins: ${wins}/${results.length} | S:${sRanks} A:${aRanks} | AvgTurns: ${avgTurns} | AvgLost: ${avgLost}`
      );
      for (const r of results) {
        console.log(
          `  ${r.id.padEnd(20)} | ${r.winner.padEnd(8)} | T${String(r.turns).padStart(2)} | Lost:${r.alliesLost} | Grade:${r.grade}`
        );
      }
      expect(wins).toBe(EPILOGUE_MISSIONS.length);
    }, 120000);
  }
);
