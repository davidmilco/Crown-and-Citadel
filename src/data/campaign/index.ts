import { ACT1_STARTER_MISSIONS } from '@/data/campaign/act1Starter';
import { BULWARK_MISSIONS } from '@/data/campaign/bulwarkCampaign';
import { EPILOGUE_MISSIONS } from '@/data/campaign/epilogue';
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
    label: 'Act I — Spark of Rebellion',
    shortLabel: 'Act I (1–5)',
    branch: 'shared',
    missions: ACT1_STARTER_MISSIONS,
  },
  {
    id: 'act2_vanguard',
    label: 'Act II-A — Vanguard: Breaking the Blockade',
    shortLabel: 'II-A Vanguard',
    branch: 'vanguard',
    missions: VANGUARD_MISSIONS.filter((m) => m.act === 2),
  },
  {
    id: 'act3_vanguard',
    label: 'Act III-A — Vanguard: The Obsidian Throne',
    shortLabel: 'III-A Vanguard',
    branch: 'vanguard',
    missions: VANGUARD_MISSIONS.filter((m) => m.act === 3),
  },
  {
    id: 'act2_bulwark',
    label: 'Act II-B — Bulwark: The Unbroken Line',
    shortLabel: 'II-B Bulwark',
    branch: 'bulwark',
    missions: BULWARK_MISSIONS.filter((m) => m.act === 2),
  },
  {
    id: 'act3_bulwark',
    label: 'Act III-B — Bulwark: The Despot’s Gamble',
    shortLabel: 'III-B Bulwark',
    branch: 'bulwark',
    missions: BULWARK_MISSIONS.filter((m) => m.act === 3),
  },
];

export const ALL_CAMPAIGN_MISSIONS: MissionDef[] = [
  ...ACT1_STARTER_MISSIONS,
  ...VANGUARD_MISSIONS,
  ...BULWARK_MISSIONS,
];

export { EPILOGUE_MISSIONS };

export function getMissionById(id: string): MissionDef | undefined {
  return (
    ALL_CAMPAIGN_MISSIONS.find((m) => m.id === id) ??
    EPILOGUE_MISSIONS.find((m) => m.id === id)
  );
}
