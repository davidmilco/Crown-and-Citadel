import { describe, expect, it } from 'vitest';
import { PUZZLE_TRIALS } from '@/data/puzzles';
import { executeAction } from '@/engine/actions';

describe('Phase 6.4 — Tactical Puzzle Trials (Mathematical Solvability Proof)', () => {
  const TEST_SEEDS = [1, 7, 42, 99, 1337, 2025, 4096, 7001, 8888, 99999];

  for (const puzzle of PUZZLE_TRIALS) {
    it(`proves "${puzzle.title}" is 100% solvable in ${puzzle.maxTurns} turn(s) across 10 PRNG seeds`, () => {
      for (const seed of TEST_SEEDS) {
        let state = puzzle.createState(seed);
        for (const action of puzzle.solutionActions) {
          // If an earlier attack already triggered Rout Victory, stop cleanly
          if (state.winner) break;
          state = executeAction(state, action).state;
        }
        expect(
          state.winner,
          `${puzzle.id} failed to win on seed=${seed} (remaining enemies: ${state.units
            .filter((u) => u.owner === 'ironhold')
            .map((u) => `${u.id}:${u.hp}hp`)
            .join(', ')})`
        ).toBe('solaria');
        expect(state.turn).toBeLessThanOrEqual(puzzle.maxTurns);
      }
    });
  }
});
