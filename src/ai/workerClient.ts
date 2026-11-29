import type { AiDifficulty } from '@/ai/profiles';
import { chooseActionForDifficulty } from '@/ai/tacticalAI';
import type { AiWorkerRequest, AiWorkerResponse } from '@/ai/worker';
import type { GameAction, GameState } from '@/engine/types';

let aiWorker: Worker | null = null;
let reqSeq = 1;
const pending = new Map<number, (action: GameAction) => void>();

function getWorker(): Worker | null {
  if (typeof window === 'undefined' || typeof Worker === 'undefined') {
    return null;
  }
  if (!aiWorker) {
    try {
      aiWorker = new Worker(new URL('./worker.ts', import.meta.url), {
        type: 'module',
      });
      aiWorker.onmessage = (event: MessageEvent<AiWorkerResponse>) => {
        const { id, action } = event.data;
        const resolve = pending.get(id);
        if (resolve) {
          pending.delete(id);
          resolve(action);
        }
      };
      aiWorker.onerror = () => {
        aiWorker = null;
      };
    } catch {
      aiWorker = null;
    }
  }
  return aiWorker;
}

/**
 * Computes the next CPU action off the main thread in a Web Worker (with sync fallback in Node/Vitest).
 */
export function requestAiAction(
  state: GameState,
  difficulty: AiDifficulty
): Promise<GameAction> {
  const worker = getWorker();
  if (!worker) {
    return Promise.resolve(chooseActionForDifficulty(state, difficulty));
  }

  return new Promise<GameAction>((resolve) => {
    const id = reqSeq++;
    pending.set(id, resolve);
    const payload: AiWorkerRequest = { id, state, difficulty };
    worker.postMessage(payload);
  });
}
