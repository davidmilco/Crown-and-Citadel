import { MAX_CAPTURE_POINTS, MAX_GATE_HP } from '@/data/terrain';
import type { GameState, RealmId, TerrainType, Tile, Unit } from '@/engine/types';

/**
 * Map 1: "Border Keep" (14 x 10)
 *
 * A classic medieval castle-skirmish map designed to showcase every Phase 1 system:
 * - Kingdom of Solaria (West) vs. Ironhold Empire (East)
 * - River with two Stone Bridges
 * - Neutral Villages to contest
 * - An Ironhold Castle Wall with a destructible Castle Gate guarding the eastern keep
 * - Field Heroes Sir Aldric (Solaria) and Warlord Garrick (Ironhold)
 */

const TERRAIN_LEGEND: Record<string, { terrain: TerrainType; owner?: RealmId }> = {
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
  '1': { terrain: 'village', owner: 'solaria' },
  'I': { terrain: 'citadel', owner: 'ironhold' },
  'i': { terrain: 'barracks', owner: 'ironhold' },
  '2': { terrain: 'village', owner: 'ironhold' },
};

const MAP_ROWS: string[] = [
  'mmf.~...f.#2mm',
  '1...~...v.#.im',
  '.s==B=====#..I',
  'S===~....=G===',
  '.s..~f.v..#..2',
  '.f..~f.f..#..f',
  'm...~..v..#.i.',
  'm.f.B=====G===',
  '....~..f..#2..',
  'mm..~....m#mmm',
];

export function createBorderKeepState(seed = 20261129, cpuOpponent = true): GameState {
  const height = MAP_ROWS.length;
  const width = MAP_ROWS[0].length;

  const tiles: Tile[][] = MAP_ROWS.map((row, y) =>
    row.split('').map((ch, x) => {
      const entry = TERRAIN_LEGEND[ch] ?? { terrain: 'plains' as TerrainType };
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
      if (entry.terrain === 'gate') {
        tile.gateHp = MAX_GATE_HP;
      }
      return tile;
    })
  );

  const units: Unit[] = [
    // Kingdom of Solaria (Blue, West)
    {
      id: 'sol-hero',
      type: 'hero_paladin',
      owner: 'solaria',
      x: 2,
      y: 3,
      hp: 100,
      acted: false,
      heroId: 'wren',
    },
    { id: 'sol-knt-1', type: 'knights', owner: 'solaria', x: 3, y: 2, hp: 100, acted: false },
    { id: 'sol-swd-1', type: 'swordsmen', owner: 'solaria', x: 3, y: 3, hp: 100, acted: false },
    { id: 'sol-pik-1', type: 'pikemen', owner: 'solaria', x: 3, y: 6, hp: 100, acted: false },
    { id: 'sol-bal-1', type: 'ballista', owner: 'solaria', x: 2, y: 4, hp: 100, acted: false },
    { id: 'sol-mag-1', type: 'battle_mage', owner: 'solaria', x: 3, y: 7, hp: 100, acted: false },

    // Ironhold Empire (Red, East)
    {
      id: 'irn-hero',
      type: 'hero_warlord',
      owner: 'ironhold',
      x: 11,
      y: 3,
      hp: 100,
      acted: false,
      heroId: 'garrick',
    },
    { id: 'irn-knt-1', type: 'knights', owner: 'ironhold', x: 9, y: 2, hp: 100, acted: false },
    { id: 'irn-swd-1', type: 'swordsmen', owner: 'ironhold', x: 9, y: 3, hp: 100, acted: false },
    { id: 'irn-pik-1', type: 'pikemen', owner: 'ironhold', x: 9, y: 7, hp: 100, acted: false },
    { id: 'irn-bal-1', type: 'ballista', owner: 'ironhold', x: 11, y: 6, hp: 100, acted: false },
    { id: 'irn-out-1', type: 'outriders', owner: 'ironhold', x: 8, y: 4, hp: 100, acted: false },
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
        heroId: 'wren',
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
    log: ['Battle of Border Keep begins! Breach the Ironhold Gate and seize the Citadel.'],
  };
}
