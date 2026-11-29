import type { AiDifficulty } from '@/ai/profiles';
import { chooseActionForDifficulty, runAiTurn } from '@/ai/tacticalAI';
import type { ActionEvent, GameAction, GameState } from '@/engine/types';

export function chooseNextCpuAction(
  state: GameState,
  difficulty: AiDifficulty = 'captain'
): GameAction {
  return chooseActionForDifficulty(state, difficulty);
}

export function runCpuTurn(
  initialState: GameState,
  difficulty: AiDifficulty = 'captain'
): { state: GameState; events: ActionEvent[] } {
  return runAiTurn(initialState, difficulty);
}
