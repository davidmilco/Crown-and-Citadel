export type AiDifficulty = 'squire' | 'captain' | 'tactician' | 'grandmaster';

export interface AiProfile {
  id: AiDifficulty;
  name: string;
  tagline: string;
  description: string;
  /** Random jitter added to action scores (higher = sloppier play) */
  noise: number;
  /** Weight for evaluating combat trades & securing kills (lower = sloppy trades) */
  combatSkill: number;
  /** Weight for avoiding enemy Threat Map danger tiles (0 = ignores threats) */
  threatWeight: number;
  /** Weight for keeping indirect siege units outside enemy melee threat */
  protectIndirectWeight: number;
  /** Weight for positioning Hero to maximize allied Command Aura coverage */
  heroAuraWeight: number;
  /** Weight for interrupting enemy units currently capturing properties */
  captureInterruptWeight: number;
  /** Whether AI inspects enemy army composition to recruit hard counters */
  useCounterRecruit: boolean;
  /** Whether AI holds Hero Power for high-impact turns instead of popping immediately */
  smartHeroPower: boolean;
  /** Whether AI orders units strategically (Hero aura -> siege soften -> lethal finishers) */
  smartUnitOrdering: boolean;
  /** Whether AI actively hunts Positional Crits (Charge, Phalanx, High Ground, Flank Dive) */
  useCritPositioning: boolean;
  /** Whether AI prioritizes protecting/healing ★ Veteran units and focusing enemy Veterans */
  protectVeterans: boolean;
  /** Whether AI uses 1-2 turn look-ahead for capture threats & tactical transport unloads (8.3) */
  useLookAhead: boolean;
}

export const AI_PROFILES: Record<AiDifficulty, AiProfile> = {
  squire: {
    id: 'squire',
    name: 'Squire',
    tagline: 'Casual / Story',
    description: 'Makes noisy decisions, ignores threat zones, and pops Hero Power immediately.',
    noise: 165,
    combatSkill: 0.3,
    threatWeight: 0,
    protectIndirectWeight: 0,
    heroAuraWeight: 2,
    captureInterruptWeight: 10,
    useCounterRecruit: false,
    smartHeroPower: false,
    smartUnitOrdering: false,
    useCritPositioning: false,
    protectVeterans: false,
    useLookAhead: false,
  },
  captain: {
    id: 'captain',
    name: 'Captain',
    tagline: 'Balanced Baseline',
    description: 'Prioritizes villages, avoids bad trades, and recruits balanced combined-arms rosters.',
    noise: 24,
    combatSkill: 0.85,
    threatWeight: 0.25,
    protectIndirectWeight: 0.6,
    heroAuraWeight: 8,
    captureInterruptWeight: 85,
    useCounterRecruit: false,
    smartHeroPower: false,
    smartUnitOrdering: false,
    useCritPositioning: false,
    protectVeterans: true,
    useLookAhead: false,
  },
  tactician: {
    id: 'tactician',
    name: 'Tactician',
    tagline: 'Sharp & Adaptive',
    description: 'Uses Threat Maps, screens siege units, hunts Positional Crits, counters your army, and times Hero Powers.',
    noise: 6,
    combatSkill: 1.05,
    threatWeight: 0.45,
    protectIndirectWeight: 1.2,
    heroAuraWeight: 14,
    captureInterruptWeight: 150,
    useCounterRecruit: true,
    smartHeroPower: true,
    smartUnitOrdering: false,
    useCritPositioning: true,
    protectVeterans: true,
    useLookAhead: true,
  },
  grandmaster: {
    id: 'grandmaster',
    name: 'Grandmaster',
    tagline: 'Ruthless Strategist',
    description: 'Coordinates multi-unit turn order, hunts Positional Crits, protects Veterans, and times Signature Hero Powers.',
    noise: 0,
    combatSkill: 1.25,
    threatWeight: 0.55,
    protectIndirectWeight: 1.5,
    heroAuraWeight: 18,
    captureInterruptWeight: 210,
    useCounterRecruit: true,
    smartHeroPower: true,
    smartUnitOrdering: true,
    useCritPositioning: true,
    protectVeterans: true,
    useLookAhead: true,
  },
};

export const AI_DIFFICULTY_LIST: AiProfile[] = [
  AI_PROFILES.squire,
  AI_PROFILES.captain,
  AI_PROFILES.tactician,
  AI_PROFILES.grandmaster,
];
