import { MAX_CAPTURE_POINTS } from '@/data/terrain';
import type { GameState, RealmId, TerrainType, Tile, Unit } from '@/engine/types';

/**
 * Map 5: "Twin Citadels" (16 x 12)
 *
 * 100% mirror-symmetrical competitive War Room arena — ideal for fair Skirmish matches
 * and headless AI-vs-AI tier benchmarking (Grandmaster > Tactician > Captain > Squire).
 */

const LEGEND: Record<string, { terrain: TerrainType; owner?: RealmId }> = {
  '.': { terrain: 'plains' },
  'f': { terrain: 'woods' },
  'm': { terrain: 'mountain' },
  '=': { terrain: 'road' },
  '~': { terrain: 'river' },
  'B': { terrain: 'bridge' },
  'v': { terrain: 'village' },
  'b': { terrain: 'barracks' },
  'S': { terrain: 'citadel', owner: 'solaria' },
  's': { terrain: 'barracks', owner: 'solaria' },
  '1': { terrain: 'village', owner: 'solaria' },
  'I': { terrain: 'citadel', owner: 'ironhold' },
  'i': { terrain: 'barracks', owner: 'ironhold' },
  '2': { terrain: 'village', owner: 'ironhold' },
};

// 16 columns x 12 rows (strictly mirror-symmetrical!)
const MAP_ROWS: string[] = [
  'mmf..v.~~.v..fmm',
  '1..f...~~...f..2',
  '.s=====BB=====i.',
  'S==..f.~~.f..==I',
  '.1..v..~~..v..2.',
  '..f...b~~b...f..',
  '..f...b~~b...f..',
  '.1..v..~~..v..2.',
  '.s=..f.~~.f..=i.',
  '..=====BB=====..',
  '1..f...~~...f..2',
  'mmf..v.~~.v..fmm',
];

export function createTwinCitadelsState(seed = 20261203, cpuOpponent = true): GameState {
  const height = MAP_ROWS.length;
  const width = MAP_ROWS[0].length;

  const tiles: Tile[][] = MAP_ROWS.map((row, y) =>
    row.split('').map((ch, x) => {
      const entry = LEGEND[ch] ?? { terrain: 'plains' as TerrainType };
      const tile: Tile = {
        x,
        y,
        terrain: entry.terrain,
        owner: entry.owner,
      };
      if (
        entry.terrain === 'citadel' ||
        entry.terrain === 'village' ||
        entry.terrain === 'barracks'
      ) {
        tile.capturePoints = MAX_CAPTURE_POINTS;
      }
      return tile;
    })
  );

  const units: Unit[] = [
    // Solaria (West)
    {
      id: 'sol-hero',
      type: 'hero_stormmage',
      owner: 'solaria',
      x: 2,
      y: 3,
      hp: 100,
      acted: false,
      heroId: 'mona',
    },
    { id: 'sol-knt-1', type: 'knights', owner: 'solaria', x: 3, y: 2, hp: 100, acted: false },
    { id: 'sol-swd-1', type: 'swordsmen', owner: 'solaria', x: 4, y: 4, hp: 100, acted: false },
    { id: 'sol-swd-2', type: 'swordsmen', owner: 'solaria', x: 4, y: 7, hp: 100, acted: false },
    { id: 'sol-pik-1', type: 'pikemen', owner: 'solaria', x: 3, y: 8, hp: 100, acted: false },
    { id: 'sol-bal-1', type: 'ballista', owner: 'solaria', x: 2, y: 5, hp: 100, acted: false },

    // Ironhold (East — exact mirror!)
    {
      id: 'irn-hero',
      type: 'hero_warlord',
      owner: 'ironhold',
      x: 13,
      y: 3,
      hp: 100,
      acted: false,
      heroId: 'garrick',
    },
    { id: 'irn-knt-1', type: 'knights', owner: 'ironhold', x: 12, y: 2, hp: 100, acted: false },
    { id: 'irn-swd-1', type: 'swordsmen', owner: 'ironhold', x: 11, y: 4, hp: 100, acted: false },
    { id: 'irn-swd-2', type: 'swordsmen', owner: 'ironhold', x: 11, y: 7, hp: 100, acted: false },
    { id: 'irn-pik-1', type: 'pikemen', owner: 'ironhold', x: 12, y: 8, hp: 100, acted: false },
    { id: 'irn-bal-1', type: 'ballista', owner: 'ironhold', x: 13, y: 5, hp: 100, acted: false },
  ];

  return {
    seed,
    rngState: seed,
    turn: 1,
    activeRealm: 'solaria',
    turnOrder: ['solaria', 'ironhold'],
    width,
    height,
    tiles,
    units,
    players: {
      solaria: {
        realm: 'solaria',
        name: 'Kingdom of Solaria',
        isCpu: false,
        gold: 4000,
        heroId: 'mona',
        valor: 0,
        heroPowerActive: false,
        heroCooldown: 0,
      },
      ironhold: {
        realm: 'ironhold',
        name: 'Ironhold Empire',
        isCpu: cpuOpponent,
        gold: 4000,
        heroId: 'garrick',
        valor: 0,
        heroPowerActive: false,
        heroCooldown: 0,
      },
    },
    winner: null,
    winReason: null,
    nextUnitSeq: 1,
    log: ['Twin Citadels (16×12) — Symmetrical War Room skirmish begins!'],
  };
}
