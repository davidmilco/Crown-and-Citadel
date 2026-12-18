export interface PlayStyle {
  name: string;
  /** 0 ignores healing. 1 spends the turn on a real heal. */
  heal: number;
  /** 0 ignores buffs and debuffs. 1 uses them when nothing better is available. */
  buff: number;
  /** 0 never detours to a shrine. 1 steps onto one while hurt. */
  shrine: number;
  /** Scales how hard the style chases damage and kills. */
  aggression: number;
  /** 0 walks into the nearest enemy. 1 keeps a ranged hero at a safe distance. */
  safety: number;
  /** Extra interest in finishing a wounded enemy. */
  focusWounded: number;
  /** 0 always plays the best scored action. 1 often plays a worse legal one. */
  mistake: number;
}

export const STYLE_NAMES = ['direct', 'company', 'careless', 'shaky', 'steady', 'sharp', 'optimal'] as const;

export type StyleName = (typeof STYLE_NAMES)[number] | 'both' | 'ladder';

function style(partial: PlayStyle): PlayStyle {
  return partial;
}

/** Built-in styles. `optimal` is the unsearched starting point until a calibration file replaces the ladder. */
export const PRESET_STYLES: Record<Exclude<StyleName, 'both' | 'ladder'>, PlayStyle> = {
  direct: style({
    name: 'direct',
    heal: 0,
    buff: 0,
    shrine: 0,
    aggression: 1,
    safety: 0.45,
    focusWounded: 0.35,
    mistake: 0,
  }),
  company: style({
    name: 'company',
    heal: 1,
    buff: 0.75,
    shrine: 1,
    aggression: 1,
    safety: 0.85,
    focusWounded: 0.55,
    mistake: 0,
  }),
  careless: style({
    name: 'careless',
    heal: 0,
    buff: 0,
    shrine: 0,
    aggression: 0.55,
    safety: 0,
    focusWounded: 0,
    mistake: 0.88,
  }),
  shaky: style({
    name: 'shaky',
    heal: 0.2,
    buff: 0.05,
    shrine: 0.15,
    aggression: 0.75,
    safety: 0.15,
    focusWounded: 0.15,
    mistake: 0.58,
  }),
  steady: style({
    name: 'steady',
    heal: 0.55,
    buff: 0.35,
    shrine: 0.45,
    aggression: 0.95,
    safety: 0.5,
    focusWounded: 0.4,
    mistake: 0.3,
  }),
  sharp: style({
    name: 'sharp',
    heal: 0.95,
    buff: 0.8,
    shrine: 0.9,
    aggression: 1.05,
    safety: 0.8,
    focusWounded: 0.6,
    mistake: 0.08,
  }),
  optimal: style({
    name: 'optimal',
    heal: 1,
    buff: 0.85,
    shrine: 1,
    aggression: 1.1,
    safety: 0.9,
    focusWounded: 0.7,
    mistake: 0,
  }),
};

export const LADDER_NAMES = ['careless', 'shaky', 'steady', 'sharp', 'optimal'] as const;

/** How far down the ranked action list each rung is willing to reach. Optimal never misses. */
export const LADDER_MISTAKES: Record<(typeof LADDER_NAMES)[number], number> = {
  careless: 1,
  shaky: 0.65,
  steady: 0.35,
  sharp: 0.12,
  optimal: 0,
};

/** Same weights as the champion. Only `mistake` changes, so the five names are one player at five accuracies. */
export function rungsFromChampion(champion: PlayStyle): PlayStyle[] {
  return LADDER_NAMES.map((name) => clampStyle({ ...champion, name, mistake: LADDER_MISTAKES[name] }));
}

export function builtinLadder(): PlayStyle[] {
  return rungsFromChampion(PRESET_STYLES.optimal);
}

export function clampStyle(styleIn: PlayStyle): PlayStyle {
  const unit = (value: number) => Math.min(1, Math.max(0, value));
  return {
    ...styleIn,
    heal: unit(styleIn.heal),
    buff: unit(styleIn.buff),
    shrine: unit(styleIn.shrine),
    aggression: Math.min(1.8, Math.max(0.15, styleIn.aggression)),
    safety: unit(styleIn.safety),
    focusWounded: unit(styleIn.focusWounded),
    mistake: unit(styleIn.mistake),
  };
}

export function randomStyle(rng: () => number, name = 'trial'): PlayStyle {
  return clampStyle({
    name,
    heal: rng(),
    buff: rng(),
    shrine: rng(),
    aggression: 0.3 + rng() * 1.2,
    safety: rng(),
    focusWounded: rng(),
    mistake: rng(),
  });
}

/** Small jitter around a champion. `sigma` is the half-width of the nudge. */
export function mutateStyle(parent: PlayStyle, rng: () => number, sigma: number, name = 'trial'): PlayStyle {
  const nudge = () => (rng() - 0.5) * 2 * sigma;
  return clampStyle({
    name,
    heal: parent.heal + nudge(),
    buff: parent.buff + nudge(),
    shrine: parent.shrine + nudge(),
    aggression: parent.aggression + nudge(),
    safety: parent.safety + nudge(),
    focusWounded: parent.focusWounded + nudge(),
    mistake: parent.mistake + nudge() * 0.5,
  });
}

export function styleKey(styleIn: PlayStyle): string {
  return [styleIn.heal, styleIn.buff, styleIn.shrine, styleIn.aggression, styleIn.safety, styleIn.focusWounded, styleIn.mistake]
    .map((value) => value.toFixed(3))
    .join(',');
}

export function describeStyle(styleIn: PlayStyle): string {
  const n = (value: number) => value.toFixed(2);
  return `${styleIn.name}  heal ${n(styleIn.heal)}  buff ${n(styleIn.buff)}  shrine ${n(styleIn.shrine)}  aggression ${n(styleIn.aggression)}  safety ${n(styleIn.safety)}  focus ${n(styleIn.focusWounded)}  mistake ${n(styleIn.mistake)}`;
}

export function resolveStyleList(request: string, savedLadder?: PlayStyle[] | null): PlayStyle[] {
  const ladder = savedLadder && savedLadder.length >= 5 ? savedLadder : null;
  if (request === 'both') return [PRESET_STYLES.direct, PRESET_STYLES.company].map((entry) => ({ ...entry }));
  if (request === 'ladder') return (ladder ?? builtinLadder()).map((entry) => ({ ...entry }));
  const saved = ladder?.find((entry) => entry.name === request);
  if (saved) return [{ ...saved }];
  const preset = PRESET_STYLES[request as keyof typeof PRESET_STYLES];
  if (!preset) {
    throw new Error(`policy must be direct, company, both, ladder, ${LADDER_NAMES.join(', ')}`);
  }
  return [{ ...preset }];
}
