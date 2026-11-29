/**
 * Deterministic Mulberry32 PRNG so every battle & scripted replay is 100% reproducible.
 */
export function nextRandom(rngState: number): { value: number; nextState: number } {
  const nextState = (rngState + 0x6d2b79f5) | 0;
  let t = Math.imul(nextState ^ (nextState >>> 15), 1 | nextState);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  const value = ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  return { value, nextState };
}

/**
 * Deterministic integer roll in [min, max] inclusive.
 */
export function rollInt(
  rngState: number,
  min: number,
  max: number
): { value: number; nextState: number } {
  const { value, nextState } = nextRandom(rngState);
  const rolled = min + Math.floor(value * (max - min + 1));
  return { value: rolled, nextState };
}
