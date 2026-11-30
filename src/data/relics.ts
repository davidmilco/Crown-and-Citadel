import type { RelicId } from '@/engine/types';
import type { CampaignProgress } from '@/store/persistence';

export interface RelicDef {
  id: RelicId;
  name: string;
  icon: string;
  requiredMissions: number;
  shortEffect: string;
  description: string;
}

export const RELIC_LIST: RelicDef[] = [
  {
    id: 'sunlit_pennant',
    name: 'Sunlit Pennant',
    icon: '🚩',
    requiredMissions: 1,
    shortEffect: 'Start at +20 Valor',
    description: 'Begin every campaign battle with +20 Valor already charged.',
  },
  {
    id: 'merchants_ledger',
    name: 'Merchant’s Ledger',
    icon: '💰',
    requiredMissions: 2,
    shortEffect: '+1,500 Starting Gold',
    description: 'Begin every campaign battle with +1,500 bonus Gold in your treasury.',
  },
  {
    id: 'masonry_charter',
    name: 'Masonry Charter',
    icon: '🏰',
    requiredMissions: 4,
    shortEffect: 'Villages heal +3 HP',
    description: 'Allied Villages, Barracks, Aeries & Harbors repair +3 HP/turn instead of +2.',
  },
  {
    id: 'swift_spurs',
    name: 'Swift Spurs',
    icon: '⚡',
    requiredMissions: 6,
    shortEffect: '+1 Move on Turn 1',
    description: 'All allied units gain +1 Movement on Turn 1 for a fast opening push.',
  },
  {
    id: 'sappers_kit',
    name: 'Sapper’s Kit',
    icon: '⛏',
    shortEffect: '+15% vs Castle Gates',
    requiredMissions: 8,
    description: 'All allied units deal +15% bonus damage against enemy Castle Gates.',
  },
  {
    id: 'healers_satchel',
    name: 'Healer’s Satchel',
    icon: '✦',
    requiredMissions: 10,
    shortEffect: '+1 Extra Heal HP',
    description: 'Sun Clerics and healing Hero Powers restore +1 extra HP (+10 internal HP).',
  },
  {
    id: 'vanguard_horn',
    name: 'Vanguard Horn',
    icon: '📯',
    requiredMissions: 12,
    shortEffect: '+5% Atk on Plains/Road',
    description: 'Allied units gain +5% Offense when fighting on Plains or Roads.',
  },
  {
    id: 'bastion_crest',
    name: 'Bastion Crest',
    icon: '🛡',
    requiredMissions: 14,
    shortEffect: '+5% Def on Cover',
    description: 'Allied units gain +5% Defense when holding Woods, Mountains, or Castle Walls.',
  },
];

export const RELIC_DEFS: Record<RelicId, RelicDef> = Object.fromEntries(
  RELIC_LIST.map((r) => [r.id, r])
) as Record<RelicId, RelicDef>;

export function getUnlockedRelics(
  progress: CampaignProgress,
  devMode = false
): RelicDef[] {
  if (devMode) return RELIC_LIST;
  const cleared = Object.keys(progress.completed).length;
  return RELIC_LIST.filter((r) => cleared >= r.requiredMissions);
}
