import { CHRONICLES_BATTLES } from '@/engine/chronicles/battles';
import type { ChroniclesBattleDef, ChroniclesHeroId, ChroniclesProgress } from '@/engine/chronicles/types';
import { formatReport } from '@/engine/chronicles/playtest/report';
import {
  buildSetupProgress,
  lineupVariantsForBattle,
  type PlaytestSetup,
} from '@/engine/chronicles/playtest/roster';
import { simulateBattle, type BattleRunResult } from '@/engine/chronicles/playtest/simulate';
import type { PlayStyle } from '@/engine/chronicles/playtest/style';

export interface PlaytestOptions {
  from: number;
  to: number;
  seeds: number;
  setup: PlaytestSetup;
  styles: PlayStyle[];
  seedStart?: number;
  onBattle?: (battleNumber: number, policy: string) => void;
}

export interface LineupSweepEntry {
  lineup: ChroniclesHeroId[];
  winRate: number;
  medianRounds: number;
  results: BattleRunResult[];
}

function contributionOf(progressScores: Partial<Record<ChroniclesHeroId, number>>, result: BattleRunResult) {
  for (const [id, hero] of Object.entries(result.heroes) as Array<
    [ChroniclesHeroId, BattleRunResult['heroes'][ChroniclesHeroId]]
  >) {
    if (!hero) continue;
    progressScores[id] = (progressScores[id] ?? 0) + hero.damage + hero.heal + hero.buffs * 12;
  }
}

/**
 * Rotate legal bench lineups on a single battle to test whether the bench is a real choice.
 */
export function runLineupSweep(
  def: ChroniclesBattleDef,
  style: PlayStyle,
  seeds = 20,
  setup: Exclude<PlaytestSetup, 'carried'> = 'curve',
  seedStart = 1000
): LineupSweepEntry[] {
  const progress = buildSetupProgress(def, setup);
  const variants = lineupVariantsForBattle(def);
  return variants.map((lineup) => {
    const results: BattleRunResult[] = [];
    for (let n = 0; n < seeds; n++) {
      results.push(simulateBattle(def, progress, seedStart + n, style, {}, lineup).result);
    }
    const wins = results.filter((r) => r.status === 'victory').length;
    const rounds = results.map((r) => r.rounds).sort((a, b) => a - b);
    const mid = Math.floor(rounds.length / 2);
    const medianRounds = rounds.length === 0 ? 0 : rounds.length % 2 === 0 ? (rounds[mid - 1] + rounds[mid]) / 2 : rounds[mid];
    return {
      lineup,
      winRate: results.length > 0 ? wins / results.length : 0,
      medianRounds,
      results,
    };
  });
}

export function runPlaytest(options: PlaytestOptions): { text: string; results: BattleRunResult[] } {
  const battles = CHRONICLES_BATTLES.filter(
    (battle) => battle.number >= options.from && battle.number <= options.to
  );
  const seedStart = options.seedStart ?? 1000;
  const results: BattleRunResult[] = [];

  if (options.setup === 'carried') {
    for (const style of options.styles) {
      for (let n = 0; n < options.seeds; n++) {
        let progress: ChroniclesProgress = buildSetupProgress(battles[0] ?? CHRONICLES_BATTLES[0], 'carried');
        const scores: Partial<Record<ChroniclesHeroId, number>> = {};
        for (const battle of battles) {
          options.onBattle?.(battle.number, style.name);
          const played = simulateBattle(battle, progress, seedStart + n, style, scores);
          progress = played.progress;
          contributionOf(scores, played.result);
          results.push(played.result);
        }
      }
    }
  } else {
    for (const battle of battles) {
      const progress = buildSetupProgress(battle, options.setup);
      for (const style of options.styles) {
        options.onBattle?.(battle.number, style.name);
        for (let n = 0; n < options.seeds; n++) {
          results.push(simulateBattle(battle, progress, seedStart + n, style).result);
        }
      }
    }
  }

  return {
    results,
    text: formatReport(results, options.setup, options.seeds),
  };
}
