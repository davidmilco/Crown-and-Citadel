import { describe, expect, it } from 'vitest';
import {
  computeSageAdvice,
  DEFAULT_SAGE_WEIGHTS,
  type SageWeights,
} from '@/ai/sageAdvisor';
import { runAiTurn } from '@/ai/tacticalAI';
import { ACT1_STARTER_MISSIONS } from '@/data/campaign/act1Starter';
import { MAP_REGISTRY } from '@/data/maps';
import { executeAction } from '@/engine/actions';
import { computeMissionGrade, evaluateMissionTriggers, type MissionDef } from '@/engine/campaign';

interface ProfileSpec {
  name: string;
  weights: SageWeights;
}

const CANDIDATE_PROFILES: ProfileSpec[] = [
  { name: 'current_default', weights: DEFAULT_SAGE_WEIGHTS },
  {
    name: 'blitz_vanguard',
    weights: {
      frontlineRiskScale: 0.62,
      lethalPenalty: 165,
      koBonus: 420,
      focusFireBonus: 280,
      gatePriority: 920,
      progressWeight: 44,
      capturePriority: 940,
      auraBonus: 65,
    },
  },
  {
    name: 'siege_breaker',
    weights: {
      frontlineRiskScale: 0.78,
      lethalPenalty: 195,
      koBonus: 390,
      focusFireBonus: 310,
      gatePriority: 980,
      progressWeight: 40,
      capturePriority: 960,
      auraBonus: 75,
    },
  },
  {
    name: 'aura_phalanx',
    weights: {
      frontlineRiskScale: 1.05,
      lethalPenalty: 250,
      koBonus: 380,
      focusFireBonus: 320,
      gatePriority: 840,
      progressWeight: 34,
      capturePriority: 950,
      auraBonus: 110,
    },
  },
  {
    name: 'assassin_combo',
    weights: {
      frontlineRiskScale: 0.85,
      lethalPenalty: 220,
      koBonus: 480,
      focusFireBonus: 380,
      gatePriority: 860,
      progressWeight: 36,
      capturePriority: 920,
      auraBonus: 60,
    },
  },
  {
    name: 'econ_rush',
    weights: {
      frontlineRiskScale: 0.88,
      lethalPenalty: 210,
      koBonus: 360,
      focusFireBonus: 250,
      gatePriority: 880,
      progressWeight: 38,
      capturePriority: 1080,
      auraBonus: 55,
    },
  },
  {
    name: 'iron_discipline',
    weights: {
      frontlineRiskScale: 1.12,
      lethalPenalty: 270,
      koBonus: 410,
      focusFireBonus: 300,
      gatePriority: 860,
      progressWeight: 38,
      capturePriority: 960,
      auraBonus: 85,
    },
  },
  {
    name: 'tempo_commander',
    weights: {
      frontlineRiskScale: 0.72,
      lethalPenalty: 185,
      koBonus: 440,
      focusFireBonus: 320,
      gatePriority: 940,
      progressWeight: 46,
      capturePriority: 1000,
      auraBonus: 70,
    },
  },
  {
    name: 'surgical_strike',
    weights: {
      frontlineRiskScale: 0.92,
      lethalPenalty: 230,
      koBonus: 460,
      focusFireBonus: 360,
      gatePriority: 910,
      progressWeight: 42,
      capturePriority: 980,
      auraBonus: 80,
    },
  },
  {
    name: 'balanced_gm',
    weights: {
      frontlineRiskScale: 0.82,
      lethalPenalty: 215,
      koBonus: 420,
      focusFireBonus: 300,
      gatePriority: 900,
      progressWeight: 40,
      capturePriority: 980,
      auraBonus: 75,
    },
  },
  {
    name: 'bold_aura_push',
    weights: {
      frontlineRiskScale: 0.76,
      lethalPenalty: 190,
      koBonus: 450,
      focusFireBonus: 340,
      gatePriority: 950,
      progressWeight: 44,
      capturePriority: 1020,
      auraBonus: 95,
    },
  },
  {
    name: 'careful_tempo',
    weights: {
      frontlineRiskScale: 0.98,
      lethalPenalty: 240,
      koBonus: 440,
      focusFireBonus: 340,
      gatePriority: 930,
      progressWeight: 44,
      capturePriority: 1010,
      auraBonus: 85,
    },
  },
];

function runSingleSim(mission: MissionDef, seed: number, weights: SageWeights, maxTurns = 22) {
  const mapEntry = MAP_REGISTRY[mission.mapId];
  let state = mapEntry.create(seed, true, mission.solariaHero, mission.ironholdHero);
  let firedTriggerIds: string[] = [];
  let alliesLost = 0;
  let enemiesDefeated = 0;

  while (!state.winner && state.turn <= maxTurns) {
    if (state.activeRealm === 'solaria') {
      for (let guard = 0; guard < 60; guard++) {
        if (state.winner || state.activeRealm !== 'solaria') break;
        const advice = computeSageAdvice(state, weights);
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
      ? computeMissionGrade(state.turn, mission.parTurns, { alliesLost, enemiesDefeated })
      : { rank: 'L', totalScore: 0 };

  return {
    missionId: mission.id,
    won: state.winner === 'solaria',
    turns: state.turn,
    alliesLost,
    rank: grade.rank,
    score: grade.totalScore,
  };
}

const runTuner =
  (globalThis as { process?: { env?: Record<string, string | undefined> } }).process?.env
    ?.SAGE_TUNE === '1';

describe.runIf(runTuner)(
  'Offline Local CPU Sage Weight Tuner (180 Act I Battles)',
  () => {
  it('evaluates 12 weight profiles x 5 Act I missions x 3 seeds = 180 battles', () => {
    const missions = ACT1_STARTER_MISSIONS.filter((m) => !m.isSecret);
    const seeds = [101, 202, 303];

    const summary = CANDIDATE_PROFILES.map((prof) => {
      const runs = [];
      for (const m of missions) {
        for (const seed of seeds) {
          runs.push(runSingleSim(m, seed, prof.weights));
        }
      }
      const wins = runs.filter((r) => r.won).length;
      const sRanks = runs.filter((r) => r.rank === 'S').length;
      const aRanks = runs.filter((r) => r.rank === 'A').length;
      const avgTurns = runs.reduce((a, r) => a + r.turns, 0) / runs.length;
      const avgLost = runs.reduce((a, r) => a + r.alliesLost, 0) / runs.length;
      const avgScore = runs.reduce((a, r) => a + r.score, 0) / runs.length;
      return {
        name: prof.name,
        weights: prof.weights,
        wins,
        total: runs.length,
        sRanks,
        aRanks,
        avgTurns,
        avgLost,
        avgScore,
        runs,
      };
    });

    summary.sort((a, b) => {
      if (b.wins !== a.wins) return b.wins - a.wins;
      if (b.avgScore !== a.avgScore) return b.avgScore - a.avgScore;
      return a.avgTurns - b.avgTurns;
    });

    console.log('\n=== SAGE WEIGHT TUNER TOP 5 (180 LOCAL BATTLES) ===');
    for (const row of summary.slice(0, 5)) {
      console.log(
        `${row.name.padEnd(18)} | Wins ${row.wins}/${row.total} | S:${row.sRanks} A:${row.aRanks} | AvgScore ${row.avgScore.toFixed(1)} | AvgTurns ${row.avgTurns.toFixed(1)} | AvgLost ${row.avgLost.toFixed(1)}`
      );
    }
    const winner = summary[0];
    console.log('\nWINNING WEIGHTS:', JSON.stringify(winner.weights));
    console.log('PER-MISSION BREAKDOWN (WINNER):');
    for (const m of missions) {
      const mRuns = winner.runs.filter((r) => r.missionId === m.id);
      const mWins = mRuns.filter((r) => r.won).length;
      const mTurns = (mRuns.reduce((a, r) => a + r.turns, 0) / mRuns.length).toFixed(1);
      const mLost = (mRuns.reduce((a, r) => a + r.alliesLost, 0) / mRuns.length).toFixed(1);
      const ranks = mRuns.map((r) => r.rank).join('/');
      console.log(
        `  ${m.id.padEnd(8)} | Wins ${mWins}/${mRuns.length} | Ranks ${ranks.padEnd(5)} | AvgT ${mTurns} | AvgLost ${mLost}`
      );
    }

    expect(winner.wins).toBeGreaterThanOrEqual(13);
  }, 600000);
});
