import type { ChroniclesBattleDef } from '@/engine/chronicles/types';
import { buildSetupProgress } from '@/engine/chronicles/playtest/roster';
import { simulateBattle, type BattleRunResult } from '@/engine/chronicles/playtest/simulate';
import {
  builtinLadder,
  clampStyle,
  describeStyle,
  mutateStyle,
  PRESET_STYLES,
  randomStyle,
  rungsFromChampion,
  styleKey,
  type PlayStyle,
} from '@/engine/chronicles/playtest/style';

export interface CalibrationResult {
  text: string;
  rungs: PlayStyle[];
  fitness: number[];
  battles: number[];
}

function mulberry32(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function scoreResults(results: BattleRunResult[]): number {
  if (results.length === 0) return 0;
  const wins = results.filter((result) => result.status === 'victory').length / results.length;
  const timeouts = results.filter((result) => result.status === 'timeout').length / results.length;
  const hp = results.reduce((sum, result) => sum + result.partyHpPct, 0) / results.length;
  const down = results.reduce((sum, result) => sum + result.heroesDown, 0) / results.length;
  const rounds = results.reduce((sum, result) => sum + result.rounds, 0) / results.length;
  return wins * 1000 + hp * 120 - down * 18 - rounds * 0.6 - timeouts * 80;
}

export function formatHistogram(values: number[]): string {
  if (values.length === 0) return '';
  const min = Math.min(...values);
  const max = Math.max(...values);
  const bins = 12;
  const span = Math.max(0.001, max - min);
  const counts = Array.from({ length: bins }, () => 0);
  for (const value of values) {
    const index = Math.min(bins - 1, Math.floor(((value - min) / span) * bins));
    counts[index] += 1;
  }
  const peak = Math.max(...counts, 1);
  const lines = ['Score distribution, low on the left and the best on the right:'];
  for (let index = 0; index < bins; index++) {
    const label = (min + (span * index) / bins).toFixed(0).padStart(6);
    const bar = '#'.repeat(Math.max(1, Math.round((counts[index] / peak) * 32)));
    lines.push(`  ${label} | ${counts[index] ? bar : ''} ${counts[index] || ''}`);
  }
  return lines.join('\n');
}

/** The search grades weights only. A lucky mistake rate cannot win the champion slot. */
function accurate(style: PlayStyle): PlayStyle {
  return clampStyle({ ...style, mistake: 0, name: 'trial' });
}

export function calibrateLadder(options: {
  battles: ChroniclesBattleDef[];
  population: number;
  generations: number;
  probes: number;
  seed?: number;
  onProgress?: (note: string) => void;
}): CalibrationResult {
  const rng = mulberry32(options.seed ?? 11);
  const cache = new Map<string, number>();
  const scored: Array<{ style: PlayStyle; fitness: number }> = [];

  const evaluate = (style: PlayStyle): number => {
    const key = styleKey(style);
    const cached = cache.get(key);
    if (cached !== undefined) return cached;
    const results: BattleRunResult[] = [];
    for (const battle of options.battles) {
      const progress = buildSetupProgress(battle, 'curve');
      for (let n = 0; n < options.probes; n++) {
        results.push(simulateBattle(battle, progress, 3000 + n, style).result);
      }
    }
    const fitness = scoreResults(results);
    cache.set(key, fitness);
    scored.push({ style, fitness });
    return fitness;
  };

  let pool: PlayStyle[] = [
    ...builtinLadder().map(accurate),
    accurate(PRESET_STYLES.direct),
    accurate(PRESET_STYLES.company),
  ];
  while (pool.length < options.population) pool.push(accurate(randomStyle(rng)));

  let champion = pool[0];
  let championFitness = -Infinity;
  const generationNotes: string[] = [];
  let finalGeneration: number[] = [];

  for (let generation = 0; generation < options.generations; generation++) {
    options.onProgress?.(`generation ${generation + 1} of ${options.generations}, ${pool.length} styles`);
    const ranked = pool
      .map((style) => ({ style, fitness: evaluate(style) }))
      .sort((a, b) => b.fitness - a.fitness);
    if (ranked[0].fitness > championFitness) {
      champion = ranked[0].style;
      championFitness = ranked[0].fitness;
    }
    finalGeneration = ranked.map((entry) => entry.fitness);
    const median = ranked[Math.floor(ranked.length / 2)].fitness;
    generationNotes.push(
      `Generation ${generation + 1}: best ${ranked[0].fitness.toFixed(0)}, median ${median.toFixed(0)}, low ${ranked[ranked.length - 1].fitness.toFixed(0)}`
    );
    if (generation === options.generations - 1) break;

    const parents = ranked.slice(0, 4).map((entry) => entry.style);
    const next: PlayStyle[] = parents.map((style) => ({ ...style }));
    while (next.length < options.population) {
      const parent = rng() < 0.75 ? champion : parents[Math.floor(rng() * parents.length)];
      const sigma = generation === 0 ? 0.22 : 0.08;
      next.push(accurate(mutateStyle(parent, rng, rng() < 0.15 ? sigma * 2.5 : sigma)));
    }
    pool = next;
  }

  const championAccurate = accurate(champion);
  const rungs = rungsFromChampion(championAccurate);
  const searchedFitness = scored.map((entry) => entry.fitness);
  for (const rung of rungs) evaluate(rung);

  const lines = [
    `Calibrated on battles ${options.battles.map((battle) => battle.number).join(', ')}`,
    `${options.population} styles × ${options.generations} generations, ${options.probes} probes each`,
    'Every searched style plays its best scored action. Battle walls are left out of this grade.',
    '',
    ...generationNotes,
    '',
    'The last generation is the champion plus small variations. A tall middle is a bell. A tall right edge means most variations still play well.',
    formatHistogram(finalGeneration),
    '',
    'Every style tried, including the wide first generation:',
    formatHistogram(searchedFitness),
    '',
    'Five rungs are that champion with a rising chance of a worse move. Optimal never misses. Careless can play any legal action.',
    ...rungs.map((rung) => {
      const fitness = cache.get(styleKey(rung)) ?? championFitness;
      return `  ${describeStyle(rung)}   score ${fitness.toFixed(0)}`;
    }),
  ];

  return {
    text: lines.join('\n'),
    rungs,
    fitness: scored.map((entry) => entry.fitness),
    battles: options.battles.map((battle) => battle.number),
  };
}
