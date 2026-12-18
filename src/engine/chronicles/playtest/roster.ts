import type { ChroniclesBattleDef, ChroniclesHeroId, ChroniclesProgress } from '@/engine/chronicles/types';
import {
  CHRONICLES_HERO_BOOKS,
  CHRONICLES_HERO_ORDER,
  awardHeroXp,
  canPromoteChroniclesHero,
  createInitialChroniclesProgress,
  ensureChroniclesProgressRoster,
  promoteChroniclesHero,
} from '@/engine/chronicles/roster';

export type PlaytestSetup = 'curve' | 'carried' | 'behind';

/** Level every hero who has joined by this battle to the setup's target, then promote when they qualify. */
export function buildSetupProgress(def: ChroniclesBattleDef, setup: PlaytestSetup): ChroniclesProgress {
  const progress = createInitialChroniclesProgress();
  if (setup === 'carried' && def.number <= 1) return progress;

  for (const heroId of CHRONICLES_HERO_ORDER) {
    const book = CHRONICLES_HERO_BOOKS[heroId];
    if (book.joinsAtBattle > def.number) continue;
    const joinLevel = book.joinLevel ?? 1;
    const recommended = def.recommendedLevel;
    const target =
      setup === 'behind' ? Math.max(joinLevel, recommended - 2, 1) : Math.max(joinLevel, recommended);
    progress.roster[heroId] = levelHero(progress.roster[heroId], target, def.number);
  }
  return progress;
}

export function levelHero(
  member: ChroniclesProgress['roster'][ChroniclesHeroId],
  targetLevel: number,
  salt: number
): ChroniclesProgress['roster'][ChroniclesHeroId] {
  let next = member;
  if (next.level < targetLevel) {
    const gain = (targetLevel - next.level) * 100 - next.xp;
    next = awardHeroXp(next, Math.max(0, gain), 8100 + salt * 13 + next.heroId.length * 17).updated;
  }
  while (canPromoteChroniclesHero(next)) {
    next = promoteChroniclesHero(next);
  }
  return next;
}

/**
 * Kaelen stays. A hero debuting on this battle stays. Remaining seats go to whoever has
 * contributed the most so far, then to story order.
 */
export function lineupForBattle(
  def: ChroniclesBattleDef,
  contribution: Partial<Record<ChroniclesHeroId, number>>
): ChroniclesHeroId[] {
  const unlocked = CHRONICLES_HERO_ORDER.filter(
    (id) => CHRONICLES_HERO_BOOKS[id].joinsAtBattle <= def.number
  );
  const debut = unlocked.filter((id) => CHRONICLES_HERO_BOOKS[id].joinsAtBattle === def.number);
  const rest = unlocked
    .filter((id) => id !== 'kaelen' && !debut.includes(id))
    .sort((a, b) => (contribution[b] ?? 0) - (contribution[a] ?? 0) || a.localeCompare(b));
  const picked: ChroniclesHeroId[] = [];
  for (const id of ['kaelen' as const, ...debut, ...rest]) {
    if (!unlocked.includes(id) || picked.includes(id)) continue;
    picked.push(id);
    if (picked.length >= def.maxPartySize) break;
  }
  return picked;
}

/**
 * Rotate bench seats when more heroes are unlocked than `maxPartySize` allows.
 * Kaelen and any debuting hero stay locked in; remaining seats rotate across the unlocked bench.
 */
export function lineupVariantsForBattle(def: ChroniclesBattleDef, maxVariants = 6): ChroniclesHeroId[][] {
  const unlocked = CHRONICLES_HERO_ORDER.filter(
    (id) => CHRONICLES_HERO_BOOKS[id].joinsAtBattle <= def.number
  );
  if (unlocked.length <= def.maxPartySize) return [unlocked];

  const locked: ChroniclesHeroId[] = ['kaelen'];
  for (const id of unlocked) {
    if (CHRONICLES_HERO_BOOKS[id].joinsAtBattle === def.number && !locked.includes(id)) {
      locked.push(id);
    }
  }
  const flex = unlocked.filter((id) => !locked.includes(id));
  const seats = Math.max(0, def.maxPartySize - locked.length);
  const variants: ChroniclesHeroId[][] = [];
  const step = Math.max(1, Math.floor(flex.length / Math.max(1, maxVariants)));
  for (let offset = 0; offset < flex.length && variants.length < maxVariants; offset += step) {
    const picked = [...locked];
    for (let i = 0; i < seats; i++) {
      picked.push(flex[(offset + i) % flex.length]);
    }
    variants.push(picked);
  }
  return variants;
}

export function prepareProgress(
  progress: ChroniclesProgress,
  def: ChroniclesBattleDef,
  contribution: Partial<Record<ChroniclesHeroId, number>>,
  lineupOverride?: ChroniclesHeroId[]
): ChroniclesProgress {
  const safe = ensureChroniclesProgressRoster(progress);
  const roster = { ...safe.roster };
  for (const heroId of CHRONICLES_HERO_ORDER) {
    if (CHRONICLES_HERO_BOOKS[heroId].joinsAtBattle > def.number) continue;
    let member = roster[heroId];
    while (member && canPromoteChroniclesHero(member)) {
      member = promoteChroniclesHero(member);
    }
    if (member) roster[heroId] = member;
  }
  return {
    ...safe,
    roster,
    activeLineup: lineupOverride ?? lineupForBattle(def, contribution),
  };
}
