import { mkdirSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { CHRONICLES_BATTLES } from '@/engine/chronicles/battles';
import { calibrateLadder } from '@/engine/chronicles/playtest/search';

function readArg(name: string, fallback: string): string {
  const index = process.argv.indexOf(`--${name}`);
  const value = index >= 0 ? process.argv[index + 1] : undefined;
  return value && !value.startsWith('--') ? value : fallback;
}

const battleList = readArg('battles', '1,4,7,9')
  .split(',')
  .map((part) => Number(part.trim()))
  .filter((number) => Number.isFinite(number));
const population = Number(readArg('population', '36'));
const generations = Number(readArg('generations', '3'));
const probes = Number(readArg('probes', '4'));
const battles = CHRONICLES_BATTLES.filter((battle) => battleList.includes(battle.number));

if (battles.length === 0) throw new Error('No battles matched --battles. Example: --battles 1,4,7,9');

const started = Date.now();
const result = calibrateLadder({
  battles,
  population,
  generations,
  probes,
  onProgress: (note) => console.error(note),
});

const outDir = resolve('playtest-results');
mkdirSync(outDir, { recursive: true });
const outFile = resolve(outDir, 'skillLadder.json');
writeFileSync(
  outFile,
  JSON.stringify(
    {
      battles: result.battles,
      population,
      generations,
      probes,
      fitness: result.fitness,
      rungs: result.rungs,
    },
    null,
    2
  )
);

console.log(result.text);
console.error('');
console.error(`saved ${outFile}`);
console.error(`finished in ${((Date.now() - started) / 1000).toFixed(1)}s`);
console.error('Replay the five rungs with: npm run chronicles:playtest -- --policy ladder');
