import { readFileSync, existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { runPlaytest } from '@/engine/chronicles/playtest/run';
import type { PlaytestSetup } from '@/engine/chronicles/playtest/roster';
import { resolveStyleList, type PlayStyle } from '@/engine/chronicles/playtest/style';

function readArg(name: string, fallback: string): string {
  const index = process.argv.indexOf(`--${name}`);
  const value = index >= 0 ? process.argv[index + 1] : undefined;
  return value && !value.startsWith('--') ? value : fallback;
}

const ladderPath = resolve('playtest-results/skillLadder.json');

function loadLadder(): PlayStyle[] | null {
  if (!existsSync(ladderPath)) return null;
  const parsed = JSON.parse(readFileSync(ladderPath, 'utf8')) as { rungs?: PlayStyle[] };
  return parsed.rungs ?? null;
}

const setup = readArg('setup', 'curve') as PlaytestSetup;
const policyArg = readArg('policy', 'both');
const from = Number(readArg('from', '1'));
const to = Number(readArg('to', '5'));
const seeds = Number(readArg('seeds', '20'));
const styles = resolveStyleList(policyArg, loadLadder());

if (!['curve', 'carried', 'behind'].includes(setup)) {
  throw new Error('setup must be curve, carried, or behind');
}
if (!Number.isFinite(from) || !Number.isFinite(to) || !Number.isFinite(seeds) || seeds < 1 || from > to) {
  throw new Error('Use --from 1 --to 5 --seeds 20, with from <= to and seeds >= 1');
}

const started = Date.now();
let lastNote = '';
const { text } = runPlaytest({
  from,
  to,
  seeds,
  setup,
  styles,
  onBattle: (battleNumber, policy) => {
    const note = `playing battle ${battleNumber} as ${policy}`;
    if (note === lastNote) return;
    lastNote = note;
    console.error(note);
  },
});
console.log(text);
console.error(`finished in ${((Date.now() - started) / 1000).toFixed(1)}s`);
