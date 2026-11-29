import { HERO_DEFS } from '@/data/heroes';
import { MAX_CAPTURE_POINTS, MAX_GATE_HP } from '@/data/terrain';
import type { GameState, HeroId, RealmId, TerrainType, Tile, Unit } from '@/engine/types';

/**
 * Map 3: "Shattered Archipelago" (24 x 18)
 *
 * Full Phase 2 Combined-Arms showcase:
 * - Land, Air (Gryphons, Pegasus, Wind Drakes, Dragons) & Naval (Longships, War Galleys, Galleons)
 * - Barracks, Aeries (Air recruitment), Harbors (Naval recruitment), Sea, Reefs & Shoals
 * - Sky-Marshal Lyra (Flying Hero) vs. Admiral Vespera (Storm-Archmage Hero)
 */

const LEGEND: Record<string, { terrain: TerrainType; owner?: RealmId }> = {
  '.': { terrain: 'plains' },
  'f': { terrain: 'woods' },
  'm': { terrain: 'mountain' },
  '=': { terrain: 'road' },
  'W': { terrain: 'sea' },
  'R': { terrain: 'reef' },
  '_': { terrain: 'shoal' },
  '#': { terrain: 'wall' },
  'G': { terrain: 'gate', owner: 'ironhold' },
  'v': { terrain: 'village' },
  'a': { terrain: 'aerie' },
  'S': { terrain: 'citadel', owner: 'solaria' },
  's': { terrain: 'barracks', owner: 'solaria' },
  'A': { terrain: 'aerie', owner: 'solaria' },
  'H': { terrain: 'harbor', owner: 'solaria' },
  '1': { terrain: 'village', owner: 'solaria' },
  'I': { terrain: 'citadel', owner: 'ironhold' },
  'i': { terrain: 'barracks', owner: 'ironhold' },
  'E': { terrain: 'aerie', owner: 'ironhold' },
  'P': { terrain: 'harbor', owner: 'ironhold' },
  '2': { terrain: 'village', owner: 'ironhold' },
};

// 24 columns x 18 rows
const MAP_ROWS: string[] = [
  'mmf.1WWWWWWRWWWWWW2.fmmm',
  'm...._WWWWWWWWWWW_....im',
  '.A===_WWWR___RWWW_#===.I',
  '.1...HWWW_.v._WWWP#..2..',
  '.s===_WWW_.a._WWW_G===..',
  'S...._WWWW___WWWW_#..E..',
  '.s..fWWWWWWRWWWWWW#..i..',
  '.1..._WWWWWWWWWWW_#..2..',
  'm.f..WWWRWWWWWRWWW...f.m',
  'm.f..WWWRWWWWWRWWW...f.m',
  '.1..._WWWWWWWWWWW_#..2..',
  '.s..fWWWWWWRWWWWWW#..i..',
  '..A.._WWWW___WWWW_#..E..',
  '....=_WWW_.v._WWW_G===..',
  '.1...HWWW_.v._WWWP#..2..',
  '.f..._WWWR___RWWW_#.....',
  'm...._WWWWWWWWWWW_....mm',
  'mmf..WWWWWWRWWWWWW..fmmm',
];

export function createShatteredArchipelagoState(
  seed = 20261201,
  cpuOpponent = true,
  solariaHeroId: HeroId = 'percy'
): GameState {
  const height = MAP_ROWS.length;
  const width = MAP_ROWS[0].length;
  const solHeroDef = HERO_DEFS[solariaHeroId];

  const tiles: Tile[][] = MAP_ROWS.map((row, y) =>
    row.split('').map((ch, x) => {
      const entry = LEGEND[ch] ?? { terrain: 'sea' as TerrainType };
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
        entry.terrain === 'aerie' ||
        entry.terrain === 'harbor'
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
    // Kingdom of Solaria (West Island + Fleet + Air Wing)
    {
      id: 'sol-hero',
      type: solHeroDef.unitType,
      owner: 'solaria',
      x: 3,
      y: 5,
      hp: 100,
      acted: false,
      heroId: solariaHeroId,
    },
    { id: 'sol-swd-1', type: 'swordsmen', owner: 'solaria', x: 4, y: 4, hp: 100, acted: false },
    { id: 'sol-swd-2', type: 'swordsmen', owner: 'solaria', x: 4, y: 13, hp: 100, acted: false },
    { id: 'sol-knt-1', type: 'knights', owner: 'solaria', x: 3, y: 2, hp: 100, acted: false },
    { id: 'sol-wgn-1', type: 'war_wagon', owner: 'solaria', x: 2, y: 4, hp: 100, acted: false, cargo: [] },
    { id: 'sol-trb-1', type: 'trebuchet', owner: 'solaria', x: 2, y: 7, hp: 100, acted: false },
    { id: 'sol-mag-1', type: 'battle_mage', owner: 'solaria', x: 4, y: 7, hp: 100, acted: false },
    { id: 'sol-peg-1', type: 'pegasus_skiff', owner: 'solaria', x: 3, y: 12, hp: 100, acted: false, cargo: [] },
    { id: 'sol-gry-1', type: 'gryphon_riders', owner: 'solaria', x: 5, y: 5, hp: 100, acted: false },
    { id: 'sol-drk-1', type: 'wind_drakes', owner: 'solaria', x: 5, y: 2, hp: 100, acted: false },
    { id: 'sol-lng-1', type: 'longship', owner: 'solaria', x: 6, y: 4, hp: 100, acted: false, cargo: [] },
    { id: 'sol-gal-1', type: 'war_galley', owner: 'solaria', x: 7, y: 7, hp: 100, acted: false },
    { id: 'sol-gln-1', type: 'galleon', owner: 'solaria', x: 6, y: 11, hp: 100, acted: false },

    // Ironhold Empire (East Island + Fleet + Air Wing)
    {
      id: 'irn-hero',
      type: 'hero_stormmage',
      owner: 'ironhold',
      x: 20,
      y: 4,
      hp: 100,
      acted: false,
      heroId: 'vespera',
    },
    { id: 'irn-swd-1', type: 'swordsmen', owner: 'ironhold', x: 19, y: 4, hp: 100, acted: false },
    { id: 'irn-swd-2', type: 'swordsmen', owner: 'ironhold', x: 19, y: 13, hp: 100, acted: false },
    { id: 'irn-knt-1', type: 'knights', owner: 'ironhold', x: 20, y: 2, hp: 100, acted: false },
    { id: 'irn-mag-1', type: 'battle_mage', owner: 'ironhold', x: 19, y: 7, hp: 100, acted: false },
    { id: 'irn-gry-1', type: 'gryphon_riders', owner: 'ironhold', x: 18, y: 5, hp: 100, acted: false },
    { id: 'irn-drg-1', type: 'dragon', owner: 'ironhold', x: 18, y: 12, hp: 100, acted: false },
    { id: 'irn-lng-1', type: 'longship', owner: 'ironhold', x: 16, y: 4, hp: 100, acted: false, cargo: [] },
    { id: 'irn-gal-1', type: 'war_galley', owner: 'ironhold', x: 16, y: 8, hp: 100, acted: false },
    { id: 'irn-gln-1', type: 'galleon', owner: 'ironhold', x: 16, y: 13, hp: 100, acted: false },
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
        gold: 8000,
        heroId: solariaHeroId,
        valor: 0,
        heroPowerActive: false,
        heroCooldown: 0,
      },
      ironhold: {
        realm: 'ironhold',
        name: 'Ironhold Empire',
        isCpu: cpuOpponent,
        gold: 8000,
        heroId: 'vespera',
        valor: 0,
        heroPowerActive: false,
        heroCooldown: 0,
      },
    },
    winner: null,
    winReason: null,
    nextUnitSeq: 1,
    log: [
      'Battle of Shattered Archipelago (24×18) begins! Command Land, Air, and Naval forces to seize the Ironhold Citadel.',
    ],
  };
}
