import { MAX_CAPTURE_POINTS, MAX_GATE_HP } from '@/data/terrain';
import type { GameState, RealmId, TerrainType, Tile, Unit } from '@/engine/types';

/**
 * Map 6: "Solaria's Dawn" (20 x 14) — Act I Finale
 *
 * The four sisters reunite to liberate Solaria's ancient walled capital.
 * Features a western river crossing, central contested suburbs, twin Ironhold Castle Gates,
 * and Aeries on both wings for combined Land + Air siege warfare.
 */

const LEGEND: Record<string, { terrain: TerrainType; owner?: RealmId }> = {
  '.': { terrain: 'plains' },
  'f': { terrain: 'woods' },
  'm': { terrain: 'mountain' },
  '=': { terrain: 'road' },
  '~': { terrain: 'river' },
  'B': { terrain: 'bridge' },
  '#': { terrain: 'wall' },
  'G': { terrain: 'gate', owner: 'ironhold' },
  'v': { terrain: 'village' },
  'S': { terrain: 'citadel', owner: 'solaria' },
  's': { terrain: 'barracks', owner: 'solaria' },
  'A': { terrain: 'aerie', owner: 'solaria' },
  '1': { terrain: 'village', owner: 'solaria' },
  'I': { terrain: 'citadel', owner: 'ironhold' },
  'i': { terrain: 'barracks', owner: 'ironhold' },
  'E': { terrain: 'aerie', owner: 'ironhold' },
  '2': { terrain: 'village', owner: 'ironhold' },
};

// 20 columns x 14 rows
const MAP_ROWS: string[] = [
  'mmf..~...f..m#2..Emm',
  '1.A..~..v....#..i..m',
  '.s===B======.#.===.2',
  '.....~....v..G===..I',
  '.1...~..f....#..2..=',
  'S===.~..ff...#..===.',
  '.s...~..v....#..i...',
  '.s...~..v....#..i...',
  '.1...~..ff...#..===.',
  '.....~..f....#..2...',
  '.s===B======.G===..2',
  '1.A..~..v....#..i..m',
  'm....~...f...#2..Emm',
  'mmf..~....mmm#mmmmmm',
];

export function createSolariasDawnState(seed = 20261205, cpuOpponent = true): GameState {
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
        entry.terrain === 'barracks' ||
        entry.terrain === 'aerie'
      ) {
        tile.capturePoints = MAX_CAPTURE_POINTS;
      }
      if (entry.terrain === 'gate') {
        tile.gateHp = MAX_GATE_HP;
      }
      return tile;
    })
  );

  const units: Unit[] = [
    // Four Banners Coalition (West)
    {
      id: 'sol-hero',
      type: 'hero_paladin',
      owner: 'solaria',
      x: 3,
      y: 5,
      hp: 100,
      acted: false,
      heroId: 'wren',
    },
    { id: 'sol-knt-1', type: 'knights', owner: 'solaria', x: 4, y: 2, hp: 100, acted: false },
    { id: 'sol-knt-2', type: 'knights', owner: 'solaria', x: 4, y: 10, hp: 100, acted: false },
    { id: 'sol-swd-1', type: 'swordsmen', owner: 'solaria', x: 5, y: 2, hp: 100, acted: false },
    { id: 'sol-swd-2', type: 'swordsmen', owner: 'solaria', x: 5, y: 10, hp: 100, acted: false },
    { id: 'sol-pik-1', type: 'pikemen', owner: 'solaria', x: 4, y: 6, hp: 100, acted: false },
    { id: 'sol-trb-1', type: 'trebuchet', owner: 'solaria', x: 2, y: 4, hp: 100, acted: false },
    { id: 'sol-mag-1', type: 'battle_mage', owner: 'solaria', x: 3, y: 7, hp: 100, acted: false },
    { id: 'sol-gry-1', type: 'gryphon_riders', owner: 'solaria', x: 3, y: 1, hp: 100, acted: false },

    // Ironhold Occupation Garrison (East)
    {
      id: 'irn-hero',
      type: 'hero_warlord',
      owner: 'ironhold',
      x: 15,
      y: 3,
      hp: 100,
      acted: false,
      heroId: 'garrick',
    },
    { id: 'irn-knt-1', type: 'knights', owner: 'ironhold', x: 11, y: 2, hp: 100, acted: false },
    { id: 'irn-knt-2', type: 'knights', owner: 'ironhold', x: 11, y: 10, hp: 100, acted: false },
    { id: 'irn-swd-1', type: 'swordsmen', owner: 'ironhold', x: 12, y: 3, hp: 100, acted: false },
    { id: 'irn-swd-2', type: 'swordsmen', owner: 'ironhold', x: 12, y: 10, hp: 100, acted: false },
    { id: 'irn-bal-1', type: 'ballista', owner: 'ironhold', x: 15, y: 6, hp: 100, acted: false },
    { id: 'irn-mag-1', type: 'battle_mage', owner: 'ironhold', x: 15, y: 10, hp: 100, acted: false },
    { id: 'irn-gry-1', type: 'gryphon_riders', owner: 'ironhold', x: 16, y: 1, hp: 100, acted: false },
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
        gold: 6000,
        heroId: 'wren',
        valor: 0,
        heroPowerActive: false,
        heroCooldown: 0,
      },
      ironhold: {
        realm: 'ironhold',
        name: 'Ironhold Empire',
        isCpu: cpuOpponent,
        gold: 6000,
        heroId: 'garrick',
        valor: 0,
        heroPowerActive: false,
        heroCooldown: 0,
      },
    },
    winner: null,
    winReason: null,
    nextUnitSeq: 1,
    log: ["Solaria's Dawn (20×14) — Liberate the ancient capital from the Iron Crown!"],
  };
}
