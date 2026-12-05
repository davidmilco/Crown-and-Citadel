import { HERO_DEFS } from '@/data/heroes';
import { MAX_CAPTURE_POINTS } from '@/data/terrain';
import type { GameState, TerrainType, Tile, Unit, UnitTypeId } from '@/engine/types';

/**
 * Dedicated 16×10 Sprite Polish Lab showcase map:
 * Displays all 8 Heroes (4 Solaria Sisters + 4 Ironhold Commanders) and all 18 Army Units
 * across Plains, Roads, Woods, Mountains, and Sea so every polish pass can be compared live.
 */
const LAB_ROWS: string[] = [
  'S..............I', // 0: Citadels
  '..====....====..', // 1: All 8 Heroes on sunlit road
  '................', // 2: Spacer
  '..ff..==..ff..==', // 3: Solaria Ground Units (10)
  '..ff..==..ff..==', // 4: Ironhold Ground Units (10)
  '................', // 5: Spacer
  '..mm..ff..mm..ff', // 6: Air Wing (Solaria left, Ironhold right)
  'WWWWWWWWWWWWWWWW', // 7: Open sea buffer
  'WWWRWWWWWWWWRWWW', // 8: Naval Fleet (Solaria left, Ironhold right)
  'WWWWWWWWWWWWWWWW', // 9: Open sea
];

const CHAR_TERRAIN: Record<string, { terrain: TerrainType; owner?: 'solaria' | 'ironhold' }> = {
  '.': { terrain: 'plains' },
  '=': { terrain: 'road' },
  'f': { terrain: 'woods' },
  'm': { terrain: 'mountain' },
  'W': { terrain: 'sea' },
  'R': { terrain: 'reef' },
  'S': { terrain: 'citadel', owner: 'solaria' },
  'I': { terrain: 'citadel', owner: 'ironhold' },
};

export function createSpriteLabState(): GameState {
  const height = LAB_ROWS.length;
  const width = LAB_ROWS[0].length;

  const tiles: Tile[][] = LAB_ROWS.map((row, y) =>
    row.split('').map((ch, x) => {
      const def = CHAR_TERRAIN[ch] ?? { terrain: 'plains' as TerrainType };
      const tile: Tile = { x, y, terrain: def.terrain, owner: def.owner };
      if (def.terrain === 'citadel') tile.capturePoints = MAX_CAPTURE_POINTS;
      return tile;
    })
  );

  const units: Unit[] = [];
  let seq = 1;

  // Row 1: All 8 Heroes (Solaria 4 Sisters on left, Ironhold 4 Commanders on right)
  const solHeroes = ['wren', 'percy', 'mona', 'tilly'] as const;
  solHeroes.forEach((hid, i) => {
    units.push({
      id: `lab-hero-${hid}`,
      type: HERO_DEFS[hid].unitType,
      owner: 'solaria',
      x: 2 + i,
      y: 1,
      hp: 100,
      acted: false,
      heroId: hid,
    });
  });

  const irnHeroes = ['garrick', 'vespera', 'kael', 'malakor'] as const;
  irnHeroes.forEach((hid, i) => {
    units.push({
      id: `lab-hero-${hid}`,
      type: HERO_DEFS[hid].unitType,
      owner: 'ironhold',
      x: 10 + i,
      y: 1,
      hp: 100,
      acted: false,
      heroId: hid,
    });
  });

  // Rows 3 & 4: All 10 Ground & Support Units (Solaria on row 3, Ironhold on row 4)
  const groundTypes: UnitTypeId[] = [
    'swordsmen',
    'pikemen',
    'outriders',
    'knights',
    'war_wagon',
    'war_golem',
    'ballista',
    'trebuchet',
    'battle_mage',
    'sun_cleric',
  ];
  groundTypes.forEach((ut, i) => {
    units.push({
      id: `lab-sol-${ut}-${seq++}`,
      type: ut,
      owner: 'solaria',
      x: 3 + i,
      y: 3,
      hp: 100,
      acted: false,
    });
    units.push({
      id: `lab-irn-${ut}-${seq++}`,
      type: ut,
      owner: 'ironhold',
      x: 3 + i,
      y: 4,
      hp: 100,
      acted: false,
    });
  });

  // Row 6: All 4 Air Units (Solaria left, Ironhold right)
  const airTypes: UnitTypeId[] = ['pegasus_skiff', 'gryphon_riders', 'wind_drakes', 'dragon'];
  airTypes.forEach((ut, i) => {
    units.push({
      id: `lab-sol-${ut}-${seq++}`,
      type: ut,
      owner: 'solaria',
      x: 2 + i,
      y: 6,
      hp: 100,
      acted: false,
    });
    units.push({
      id: `lab-irn-${ut}-${seq++}`,
      type: ut,
      owner: 'ironhold',
      x: 10 + i,
      y: 6,
      hp: 100,
      acted: false,
    });
  });

  // Row 8: All 4 Naval Units (Solaria left, Ironhold right)
  const navalTypes: UnitTypeId[] = ['longship', 'war_galley', 'galleon', 'sea_serpent'];
  navalTypes.forEach((ut, i) => {
    units.push({
      id: `lab-sol-${ut}-${seq++}`,
      type: ut,
      owner: 'solaria',
      x: 2 + i,
      y: 8,
      hp: 100,
      acted: false,
    });
    units.push({
      id: `lab-irn-${ut}-${seq++}`,
      type: ut,
      owner: 'ironhold',
      x: 10 + i,
      y: 8,
      hp: 100,
      acted: false,
    });
  });

  return {
    seed: 7600,
    rngState: 7600,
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
        gold: 99999,
        heroId: 'wren',
        valor: 100,
        heroPowerActive: false,
        heroCooldown: 0,
      },
      ironhold: {
        realm: 'ironhold',
        name: 'Ironhold Dominion',
        isCpu: false,
        gold: 99999,
        heroId: 'malakor',
        valor: 100,
        heroPowerActive: false,
        heroCooldown: 0,
      },
    },
    winner: null,
    winReason: null,
    nextUnitSeq: seq + 10,
    log: [
      'Sprite Polish Lab loaded — all 8 Heroes & 18 Army Units across both realms. Use [ / ] or the Pass Bar above to compare Passes 0–6 live!',
    ],
  };
}
