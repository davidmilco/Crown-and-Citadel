import type { MapId } from '@/data/maps';

export type BiomeId = 'solaria' | 'alpine' | 'archipelago' | 'cinder' | 'obsidian';

export interface BiomePalette {
  id: BiomeId;
  name: string;
  canvasBg: string;
  plainsBase: string;
  plainsMid: string;
  plainsLight: string;
  flowerA: string;
  flowerB: string;
  woodsBg: string;
  treeLeafDark: string;
  treeLeafLight: string;
  mountainBg: string;
  mountainRock: string;
  mountainCap: string;
  roadBase: string;
  roadEdge: string;
  waterBase: string;
  waterWave: string;
}

export const BIOME_PALETTES: Record<BiomeId, BiomePalette> = {
  solaria: {
    id: 'solaria',
    name: 'Solaria Heartland',
    canvasBg: '#090f1d',
    plainsBase: '#65a30d',
    plainsMid: '#73b318',
    plainsLight: '#84cc16',
    flowerA: '#fef08a',
    flowerB: '#f8fafc',
    woodsBg: '#4d7c0f',
    treeLeafDark: '#166534',
    treeLeafLight: '#22c55e',
    mountainBg: '#57534e',
    mountainRock: '#78716c',
    mountainCap: '#f1f5f9',
    roadBase: '#d6c39c',
    roadEdge: '#b8a074',
    waterBase: '#0284c7',
    waterWave: '#38bdf8',
  },
  alpine: {
    id: 'alpine',
    name: 'Sunspire Peaks',
    canvasBg: '#0c1626',
    plainsBase: '#6b9080',
    plainsMid: '#84a59d',
    plainsLight: '#cbd5e1',
    flowerA: '#e0f2fe',
    flowerB: '#f8fafc',
    woodsBg: '#3f625c',
    treeLeafDark: '#1e3a3a',
    treeLeafLight: '#94a3b8',
    mountainBg: '#475569',
    mountainRock: '#64748b',
    mountainCap: '#ffffff',
    roadBase: '#cbd5e1',
    roadEdge: '#94a3b8',
    waterBase: '#0369a1',
    waterWave: '#bae6fd',
  },
  archipelago: {
    id: 'archipelago',
    name: 'Shattered Archipelago',
    canvasBg: '#041c2c',
    plainsBase: '#4d9a2a',
    plainsMid: '#65b832',
    plainsLight: '#86d947',
    flowerA: '#fde047',
    flowerB: '#fb7185',
    woodsBg: '#2f6f24',
    treeLeafDark: '#14532d',
    treeLeafLight: '#34d399',
    mountainBg: '#5c5346',
    mountainRock: '#857762',
    mountainCap: '#e2e8f0',
    roadBase: '#e7d3a7',
    roadEdge: '#c7ae7a',
    waterBase: '#0891b2',
    waterWave: '#67e8f9',
  },
  cinder: {
    id: 'cinder',
    name: 'Cinder Coast',
    canvasBg: '#1c0f0a',
    plainsBase: '#7c5a38',
    plainsMid: '#926c44',
    plainsLight: '#a97f50',
    flowerA: '#fb923c',
    flowerB: '#fde047',
    woodsBg: '#573b26',
    treeLeafDark: '#432818',
    treeLeafLight: '#7c2d12',
    mountainBg: '#3f2e26',
    mountainRock: '#5c4033',
    mountainCap: '#f97316',
    roadBase: '#a89f91',
    roadEdge: '#78716c',
    waterBase: '#1e3a5f',
    waterWave: '#60a5fa',
  },
  obsidian: {
    id: 'obsidian',
    name: 'Obsidian Citadel',
    canvasBg: '#0b0814',
    plainsBase: '#475066',
    plainsMid: '#556078',
    plainsLight: '#64748b',
    flowerA: '#c084fc',
    flowerB: '#f87171',
    woodsBg: '#31374a',
    treeLeafDark: '#1e1b4b',
    treeLeafLight: '#4c1d95',
    mountainBg: '#1e1b2e',
    mountainRock: '#332d4a',
    mountainCap: '#a855f7',
    roadBase: '#94a3b8',
    roadEdge: '#64748b',
    waterBase: '#1e293b',
    waterWave: '#818cf8',
  },
};

const MAP_BIOME: Record<MapId, BiomeId> = {
  // Act I
  border_keep: 'solaria',
  sunspire_pass: 'alpine',
  twin_citadels: 'solaria',
  iron_valley: 'cinder',
  solarias_dawn: 'solaria',
  timber_keep_trail: 'solaria',
  // Branch A — Vanguard
  cinder_coast: 'cinder',
  shattered_archipelago: 'archipelago',
  golem_foundry: 'cinder',
  twin_tide_strait: 'archipelago',
  fall_of_armada: 'archipelago',
  ashen_wall: 'cinder',
  garricks_honor: 'obsidian',
  skyspire_bastion: 'alpine',
  arcane_crucible: 'obsidian',
  obsidian_keep: 'obsidian',
  // Branch B — Bulwark
  border_watch: 'solaria',
  relief_harbor: 'archipelago',
  saboteur_bridge: 'alpine',
  skies_solaria: 'alpine',
  prisoner_exchange: 'cinder',
  garricks_defection: 'cinder',
  tide_of_iron: 'archipelago',
  broken_siege: 'solaria',
  march_of_tyrant: 'obsidian',
  solarias_gates: 'solaria',
  // Secret Theater Maps (Acts II & III)
  beacon_spire: 'archipelago',
  high_watch_ruin: 'solaria',
  glacier_basin: 'alpine',
  river_wall_dockyard: 'solaria',
  // Epilogue Bespoke Battlefields (Phase 8.4)
  oathkeepers_bastion: 'solaria',
  horizon_straits: 'archipelago',
  sunlit_archive: 'obsidian',
  thunder_highway: 'cinder',
  crown_arena: 'solaria',
};

export function getBiomeForMap(mapId?: MapId): BiomePalette {
  const id: BiomeId = mapId ? MAP_BIOME[mapId] ?? 'solaria' : 'solaria';
  return BIOME_PALETTES[id];
}
