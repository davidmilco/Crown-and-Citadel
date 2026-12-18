import { CHRONICLES_HERO_BOOKS, CHRONICLES_SKILLS } from '@/engine/chronicles/roster';
import type { ChroniclesHeroId } from '@/engine/chronicles/types';
import type { PartyPolicyName } from '@/engine/chronicles/playtest/policy';
import type { BattleRunResult } from '@/engine/chronicles/playtest/simulate';
import type { PlaytestSetup } from '@/engine/chronicles/playtest/roster';

interface PolicySummary {
  policy: PartyPolicyName;
  fights: number;
  wins: number;
  retreats: number;
  timeouts: number;
  rounds: number[];
  hpPct: number[];
  winHpPct: number[];
  lossEnemyHpPct: number[];
  heroesDown: number[];
  arrivalLevels: number[];
  illegalParty: number;
  illegalEnemy: number;
  heroDamage: Partial<Record<ChroniclesHeroId, number>>;
  heroHeal: Partial<Record<ChroniclesHeroId, number>>;
  heroBuffs: Partial<Record<ChroniclesHeroId, number>>;
  heroDamageTaken: Partial<Record<ChroniclesHeroId, number>>;
  heroTurns: Partial<Record<ChroniclesHeroId, number>>;
  heroWaits: Partial<Record<ChroniclesHeroId, number>>;
  skillAffordable: Record<string, number>;
  skillCasts: Record<string, number>;
  lossSeed?: number;
}

function emptySummary(policy: PartyPolicyName): PolicySummary {
  return {
    policy,
    fights: 0,
    wins: 0,
    retreats: 0,
    timeouts: 0,
    rounds: [],
    hpPct: [],
    winHpPct: [],
    lossEnemyHpPct: [],
    heroesDown: [],
    arrivalLevels: [],
    illegalParty: 0,
    illegalEnemy: 0,
    heroDamage: {},
    heroHeal: {},
    heroBuffs: {},
    heroDamageTaken: {},
    heroTurns: {},
    heroWaits: {},
    skillAffordable: {},
    skillCasts: {},
  };
}

function add(map: Partial<Record<ChroniclesHeroId, number>>, id: ChroniclesHeroId, amount: number) {
  map[id] = (map[id] ?? 0) + amount;
}

function median(values: number[]): number {
  if (values.length === 0) return 0;
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 === 0 ? (sorted[mid - 1] + sorted[mid]) / 2 : sorted[mid];
}

function percentile(values: number[], p: number): number {
  if (values.length === 0) return 0;
  const sorted = [...values].sort((a, b) => a - b);
  const index = Math.min(sorted.length - 1, Math.max(0, Math.round((sorted.length - 1) * p)));
  return sorted[index];
}

function pct(n: number, d: number): string {
  if (d <= 0) return '0%';
  return `${Math.round((n / d) * 100)}%`;
}

function summarize(results: BattleRunResult[]): PolicySummary {
  const summary = emptySummary(results[0]?.policy ?? 'direct');
  for (const result of results) {
    summary.fights += 1;
    if (result.status === 'victory') {
      summary.wins += 1;
      summary.winHpPct.push(result.partyHpPct);
    } else if (result.status === 'retreat') {
      summary.retreats += 1;
      summary.lossEnemyHpPct.push(result.enemyHpPct);
      summary.lossSeed ??= result.seed;
    } else {
      summary.timeouts += 1;
      summary.lossEnemyHpPct.push(result.enemyHpPct);
      summary.lossSeed ??= result.seed;
    }
    summary.rounds.push(result.rounds);
    summary.hpPct.push(result.partyHpPct);
    summary.heroesDown.push(result.heroesDown);
    summary.arrivalLevels.push(result.arrivalLevel);
    summary.illegalParty += result.illegalParty;
    summary.illegalEnemy += result.illegalEnemy;
    for (const [id, hero] of Object.entries(result.heroes) as Array<[ChroniclesHeroId, BattleRunResult['heroes'][ChroniclesHeroId]]>) {
      if (!hero) continue;
      add(summary.heroDamage, id, hero.damage);
      add(summary.heroHeal, id, hero.heal);
      add(summary.heroBuffs, id, hero.buffs);
      add(summary.heroDamageTaken, id, hero.damageTaken);
      add(summary.heroTurns, id, hero.turns);
      add(summary.heroWaits, id, hero.waitedWithAttack);
    }
    for (const [id, skill] of Object.entries(result.skills)) {
      summary.skillAffordable[id] = (summary.skillAffordable[id] ?? 0) + skill.affordable;
      summary.skillCasts[id] = (summary.skillCasts[id] ?? 0) + skill.casts;
    }
  }
  return summary;
}

function contributorLine(summary: PolicySummary): { top: string; quiet: string; unused: string; flags: string[] } {
  const ids = Object.keys(summary.heroTurns) as ChroniclesHeroId[];
  const scored = ids
    .filter((id) => (summary.heroTurns[id] ?? 0) > 0)
    .map((id) => ({
      id,
      value:
        (summary.heroDamage[id] ?? 0) +
        (summary.heroHeal[id] ?? 0) +
        (summary.heroBuffs[id] ?? 0) * 12 +
        (summary.heroDamageTaken[id] ?? 0) * 0.25,
      turns: summary.heroTurns[id] ?? 0,
    }));
  const total = scored.reduce((sum, row) => sum + row.value, 0) || 1;
  const ranked = [...scored].sort((a, b) => b.value - a.value);
  const top = ranked[0];
  const quiet = [...ranked].reverse().find((row) => row.value / total < 0.04 && row.turns >= summary.fights);
  const unusedId = Object.keys(summary.skillAffordable).find(
    (id) => summary.skillAffordable[id] >= Math.max(5, summary.fights) && (summary.skillCasts[id] ?? 0) === 0
  );
  const flags: string[] = [];
  if (quiet) flags.push(`${CHRONICLES_HERO_BOOKS[quiet.id].name} is quiet (${pct(quiet.value, total)} of damage and healing)`);
  if (unusedId) flags.push(`${CHRONICLES_SKILLS[unusedId]?.name ?? unusedId} was affordable and never cast`);
  return {
    top: top ? `${CHRONICLES_HERO_BOOKS[top.id].name} ${pct(top.value, total)}` : '—',
    quiet: quiet ? `${CHRONICLES_HERO_BOOKS[quiet.id].name} ${pct(quiet.value, total)}` : '—',
    unused: unusedId ? (CHRONICLES_SKILLS[unusedId]?.name ?? unusedId) : '—',
    flags,
  };
}

function average(values: number[]): number {
  if (values.length === 0) return 0;
  return values.reduce((sum, value) => sum + value, 0) / values.length;
}

function policyFlags(summary: PolicySummary, battleNumber: number, other?: PolicySummary): string[] {
  const flags: string[] = [];
  const winRate = summary.fights ? summary.wins / summary.fights : 0;
  const med = median(summary.rounds);
  const hp = average(summary.hpPct);
  if (winRate < 0.4) flags.push(`${summary.policy} win rate ${pct(summary.wins, summary.fights)} — reads as too hard`);
  if (summary.timeouts > 2) flags.push(`${summary.timeouts} fights hit the round cap`);
  if (summary.illegalEnemy > 0) flags.push(`enemy brain offered ${summary.illegalEnemy} illegal moves`);
  if (summary.illegalParty > 0) flags.push(`party brain offered ${summary.illegalParty} illegal moves`);
  if (other && summary.policy === 'company') {
    const directRate = other.wins / Math.max(1, other.fights);
    const directHp = average(other.hpPct);
    const gap = winRate - directRate;
    if (gap > 0.4) flags.push(`Company wins ${Math.round(gap * 100)} points more often than Direct — a plan is doing a lot of work`);
    if (
      battleNumber > 5 &&
      Math.abs(gap) < 0.05 &&
      winRate > 0.9 &&
      directRate > 0.9 &&
      Math.abs(hp - directHp) < 0.15
    ) {
      flags.push('Direct and Company both stroll — the plan is not changing the outcome');
    }
    if (winRate > 0.95 && directRate > 0.9 && med <= 5 && hp > 0.8 && directHp > 0.8) {
      flags.push('both policies finish fast and healthy — reads as too easy');
    }
  } else if (!other && winRate > 0.95 && med <= 5 && hp > 0.8) {
    flags.push(`${summary.policy} finishes fast and healthy — reads as too easy`);
  }
  return flags;
}

function formatPolicy(summary: PolicySummary): string {
  const med = median(summary.rounds);
  const low = percentile(summary.rounds, 0.1);
  const high = percentile(summary.rounds, 0.9);
  const hp = summary.winHpPct.length > 0 ? average(summary.winHpPct) : average(summary.hpPct);
  const foeLeft =
    summary.lossEnemyHpPct.length > 0 ? `  foe left ${Math.round(average(summary.lossEnemyHpPct) * 100)}%` : '';
  const down = summary.heroesDown.reduce((s, n) => s + n, 0) / Math.max(1, summary.heroesDown.length);
  const level = median(summary.arrivalLevels);
  const who = contributorLine(summary);
  const loss = summary.lossSeed !== undefined ? `  loss seed ${summary.lossSeed}` : '';
  return [
    `  ${summary.policy.padEnd(9)} win ${pct(summary.wins, summary.fights).padStart(4)}  retreat ${pct(summary.retreats, summary.fights).padStart(4)}  timeout ${pct(summary.timeouts, summary.fights).padStart(4)}  rounds ${med} (${low}–${high})  win hp ${Math.round(hp * 100)}%${foeLeft}  down ${down.toFixed(1)}  lv ${level}${loss}`,
    `           top ${who.top}   quiet ${who.quiet}   unused ${who.unused}`,
  ].join('\n');
}

export function formatReport(
  results: BattleRunResult[],
  setup: PlaytestSetup,
  seeds: number
): string {
  const battles = [...new Set(results.map((r) => r.battleNumber))].sort((a, b) => a - b);
  const lines: string[] = [];
  lines.push(`Chronicles playtest  setup ${setup}  ${seeds} seed${seeds === 1 ? '' : 's'} per battle`);
  lines.push('');
  for (const battleNumber of battles) {
    const rows = results.filter((r) => r.battleNumber === battleNumber);
    const title = rows[0]?.title ?? `Battle ${battleNumber}`;
    lines.push(`Battle ${battleNumber}  ${title}`);
    const byPolicy = new Map<PartyPolicyName, BattleRunResult[]>();
    for (const row of rows) {
      const list = byPolicy.get(row.policy) ?? [];
      list.push(row);
      byPolicy.set(row.policy, list);
    }
    const direct = byPolicy.has('direct') ? summarize(byPolicy.get('direct')!) : undefined;
    const summaries = [...byPolicy.values()].map((rowsForPolicy) => summarize(rowsForPolicy));
    const flags: string[] = [];
    const winLine = summaries
      .map((summary) => `${summary.policy} ${pct(summary.wins, summary.fights)}`)
      .join('  ');
    if (summaries.length >= 3) lines.push(`  spread  ${winLine}`);
    for (const summary of summaries) {
      lines.push(formatPolicy(summary));
      flags.push(...contributorLine(summary).flags);
      flags.push(...policyFlags(summary, battleNumber, summary.policy === 'company' ? direct : undefined));
    }
    const unique = [...new Set(flags)];
    lines.push(unique.length ? `  flags  ${unique.join('; ')}` : '  flags  none');
    lines.push('');
  }
  return lines.join('\n');
}
