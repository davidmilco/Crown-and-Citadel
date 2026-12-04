import { describe, expect, it } from 'vitest';
import { PUZZLE_TRIALS } from '@/data/puzzles';
import { executeAction } from '@/engine/actions';
import {
  evaluatePuzzleObjective,
  runScriptedPuzzleEnemyTurn,
} from '@/engine/puzzleEngine';

describe('Patch 7.9 — War Academy 2.0 (30 Multi-Turn Puzzles Mathematical Proof)', () => {
  const TEST_SEEDS = [1, 7, 42, 99, 1337, 2025, 4096, 7001, 8888, 99999];

  it('contains 30 unique puzzles across all 5 Academy Wings', () => {
    expect(PUZZLE_TRIALS.length).toBe(30);
    const ids = new Set(PUZZLE_TRIALS.map((p) => p.id));
    expect(ids.size).toBe(30);
  });

  for (const puzzle of PUZZLE_TRIALS) {
    it(`proves "${puzzle.title}" (${puzzle.objective.type}, ${puzzle.maxTurns}t) is 100% solvable across 10 PRNG seeds`, () => {
      for (const seed of TEST_SEEDS) {
        let state = puzzle.createState(seed);

        for (const action of puzzle.solutionActions) {
          if (state.winner) break;
          state = executeAction(state, action).state;
          state = evaluatePuzzleObjective(state, puzzle);

          // Automatically execute Ironhold's deterministic scripted turn whenever Solaria ends turn
          if (!state.winner && state.activeRealm === 'ironhold') {
            state = runScriptedPuzzleEnemyTurn(state, puzzle).state;
          }
        }

        expect(
          state.winner,
          `${puzzle.id} failed to win on seed=${seed} (turn=${state.turn}, active=${state.activeRealm}, enemies=${state.units
            .filter((u) => u.owner === 'ironhold')
            .map((u) => `${u.id}:${u.hp}hp`)
            .join(', ')})`
        ).toBe('solaria');

        if (puzzle.objective.type === 'escort_survive') {
          expect(state.turn).toBeLessThanOrEqual(puzzle.maxTurns + 1);
        } else {
          expect(state.turn).toBeLessThanOrEqual(puzzle.maxTurns);
        }
      }

      // Anti-cheese proof (Wings II-V): omitting ANY single action on a 1-turn puzzle must NOT win!
      if (puzzle.number >= 7 && puzzle.maxTurns === 1 && puzzle.solutionActions.length >= 2) {
        for (let skipIdx = 0; skipIdx < puzzle.solutionActions.length; skipIdx++) {
          let partial = puzzle.createState(7001);
          for (let i = 0; i < puzzle.solutionActions.length; i++) {
            if (i === skipIdx || partial.winner) continue;
            try {
              partial = executeAction(partial, puzzle.solutionActions[i]).state;
              partial = evaluatePuzzleObjective(partial, puzzle);
            } catch {
              break;
            }
          }
          expect(
            partial.winner,
            `${puzzle.id} was cheesable when skipping action #${skipIdx} (${puzzle.solutionActions[skipIdx].type})!`
          ).not.toBe('solaria');
        }
      }
    });
  }
});
