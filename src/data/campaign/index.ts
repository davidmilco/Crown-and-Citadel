import { ACT1_STARTER_MISSIONS } from '@/data/campaign/act1Starter';
import { BULWARK_MISSIONS } from '@/data/campaign/bulwarkCampaign';
import { EPILOGUE_MISSIONS } from '@/data/campaign/epilogue';
import { IRON_CROWN_MISSIONS } from '@/data/campaign/ironCrown';
import { VANGUARD_MISSIONS } from '@/data/campaign/vanguardCampaign';
import type { MissionDef } from '@/engine/campaign';

export type CampaignChapterId =
  | 'act1'
  | 'act2_vanguard'
  | 'act3_vanguard'
  | 'act2_bulwark'
  | 'act3_bulwark';

export interface CampaignChapter {
  id: CampaignChapterId;
  label: string;
  shortLabel: string;
  branch: 'shared' | 'vanguard' | 'bulwark';
  missions: MissionDef[];
}

export const CAMPAIGN_CHAPTERS: CampaignChapter[] = [
  {
    id: 'act1',
    label: 'Act I — Solaria Heartland',
    shortLabel: 'Act I',
    branch: 'shared',
    missions: ACT1_STARTER_MISSIONS,
  },
  {
    id: 'act2_vanguard',
    label: 'Act II — Shattered Archipelago (Vanguard)',
    shortLabel: 'Act II • Vanguard',
    branch: 'vanguard',
    missions: VANGUARD_MISSIONS.filter((m) => m.act === 2),
  },
  {
    id: 'act3_vanguard',
    label: 'Act III — Obsidian Frontier (Vanguard)',
    shortLabel: 'Act III • Vanguard',
    branch: 'vanguard',
    missions: VANGUARD_MISSIONS.filter((m) => m.act === 3),
  },
  {
    id: 'act2_bulwark',
    label: 'Act II — Solaria Borderlands (Bulwark)',
    shortLabel: 'Act II • Bulwark',
    branch: 'bulwark',
    missions: BULWARK_MISSIONS.filter((m) => m.act === 2),
  },
  {
    id: 'act3_bulwark',
    label: 'Act III — Solaria’s Gates (Bulwark)',
    shortLabel: 'Act III • Bulwark',
    branch: 'bulwark',
    missions: BULWARK_MISSIONS.filter((m) => m.act === 3),
  },
];

export const ALL_CAMPAIGN_MISSIONS: MissionDef[] = [
  ...ACT1_STARTER_MISSIONS,
  ...VANGUARD_MISSIONS,
  ...BULWARK_MISSIONS,
];

export const TOTAL_STORY_MISSIONS =
  ALL_CAMPAIGN_MISSIONS.length + EPILOGUE_MISSIONS.length;

export { EPILOGUE_MISSIONS, IRON_CROWN_MISSIONS };

export function getMissionById(id: string): MissionDef | undefined {
  return (
    ALL_CAMPAIGN_MISSIONS.find((m) => m.id === id) ??
    EPILOGUE_MISSIONS.find((m) => m.id === id) ??
    IRON_CROWN_MISSIONS.find((m) => m.id === id)
  );
}
