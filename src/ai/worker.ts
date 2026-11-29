import type { AiDifficulty } from '@/ai/profiles';
import { chooseActionForDifficulty } from '@/ai/tacticalAI';
import type { GameAction, GameState } from '@/engine/types';

export interface AiWorkerRequest {
  id: number;
  state: GameState;
  difficulty: AiDifficulty;
}

export interface AiWorkerResponse {
  id: number;
  action: GameAction;
}

self.onmessage = (event: MessageEvent<AiWorkerRequest>) => {
  const { id, state, difficulty } = event.data;
  const action = chooseActionForDifficulty(state, difficulty);
  const response: AiWorkerResponse = { id, action };
  self.postMessage(response);
};
