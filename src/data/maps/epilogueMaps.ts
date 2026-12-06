import { HERO_DEFS } from '@/data/heroes';
import { MAX_CAPTURE_POINTS, MAX_GATE_HP } from '@/data/terrain';
import type { GameState, HeroId, RealmId, TerrainType, Tile, Unit } from '@/engine/types';

const LEGEND: Record<string, { terrain: TerrainType; owner?: RealmId }> = {
  '.': { terrain: 'plains' },
  'f': { terrain: 'woods' },
  'm': { terrain: 'mountain' },
  '=': { terrain: 'road' },
  '~': { terrain: 'river' },
  'W': { terrain: 'sea' },
  'R': { terrain: 'reef' },
  'H': { terrain: 'shoal' },
  'B': { terrain: 'bridge' },
  '#': { terrain: 'wall' },
  'G': { terrain: 'gate', owner: 'ironhold' },
  'v': { terrain: 'village' },
  'b': { terrain: 'barracks' },
  'a': { terrain: 'aerie' },
  'p': { terrain: 'harbor' },
  'S': { terrain: 'citadel', owner: 'solaria' },
  's': { terrain: 'barracks', owner: 'solaria' },
  'A': { terrain: 'aerie', owner: 'solaria' },
  'P': { terrain: 'harbor', owner: 'solaria' },
  '1': { terrain: 'village', owner: 'solaria' },
  'I': { terrain: 'citadel', owner: 'ironhold' },
  'i': { terrain: 'barracks', owner: 'ironhold' },
  'Q': { terrain: 'aerie', owner: 'ironhold' },
  'K': { terrain: 'harbor', owner: 'ironhold' },
  '2': { terrain: 'village', owner: 'ironhold' },
  'w': { terrain: 'war_shrine' },
  'e': { terrain: 'aegis_shrine' },
  'u': { terrain: 'sun_shrine' },
  'X': { terrain: 'waygate' },
  'c': { terrain: 'cursed_bog' },
};

function buildEpilogueMap(
  rows: string[],
  units: Unit[],
  seed: number,
  cpuOpponent: boolean,
  solariaHero: HeroId,
  ironholdHero: HeroId,
  solariaGold = 5000,
  ironholdGold = 4500,
  supplyCoord?: { x: number; y: number; gold: number }
): GameState {
  const height = rows.length;
  const width = rows[0].length;
  const tiles: Tile[][] = rows.map((row, y) =>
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
        entry.terrain === 'aerie' ||
        entry.terrain === 'harbor' ||
        entry.terrain === 'war_shrine' ||
        entry.terrain === 'aegis_shrine' ||
        entry.terrain === 'sun_shrine'
      ) {
        tile.capturePoints = MAX_CAPTURE_POINTS;
      }
      if (entry.terrain === 'gate') {
        tile.gateHp = MAX_GATE_HP;
      }
      if (entry.terrain === 'waygate') {
        tile.waygatePairId = 'alpha';
      }
      return tile;
    })
  );

  if (supplyCoord) {
    tiles[supplyCoord.y][supplyCoord.x].supplyGold = supplyCoord.gold;
  }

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
    nextUnitSeq: units.length + 1,
    players: {
      solaria: {
        realm: 'solaria',
        name: 'Kingdom of Solaria',
        gold: solariaGold,
        isCpu: false,
        heroId: solariaHero,
        valor: 0,
        heroPowerActive: false,
        heroCooldown: 0,
      },
      ironhold: {
        realm: 'ironhold',
        name: 'Ironhold Dominion',
        gold: ironholdGold,
        isCpu: cpuOpponent,
        heroId: ironholdHero,
        valor: 0,
        heroPowerActive: false,
        heroCooldown: 0,
      },
    },
    winner: null,
    winReason: null,
    log: [],
  };
}

/**
 * Epilogue I — Oathkeeper's Bastion (16x10)
 * Wren's Oath: Twin-gate fortress across a border moat with Aegis Shrine center.
 * Trigger spawns: (1,4) pikemen, (1,6) sun_cleric, plus gate_breached trigger.
 */
export function createOathkeepersBastionState(seed = 8401, cpuOpponent = true): GameState {
  const rows = [
    'mm..f..~..#..2.m',
    '1.s.===B==G==i.2',
    '..1.=f.~..#..==.',
    '....=..~e.#..=.i',
    'S.s.=..B..G..=.I',
    '....=..~..#..=..',
    '..1.=f.~v.#..=.2',
    '1.s.===B==#==i..',
    '..f....~..#..2..',
    'mm..v..~..#...mm',
  ];
  const units: Unit[] = [
    { id: 'ep1-wren', type: HERO_DEFS.wren.unitType, owner: 'solaria', heroId: 'wren', x: 2, y: 4, hp: 100, acted: false },
    { id: 'ep1-s-sw1', type: 'swordsmen', owner: 'solaria', x: 3, y: 2, hp: 100, acted: false },
    { id: 'ep1-s-pk1', type: 'pikemen', owner: 'solaria', x: 4, y: 4, hp: 100, acted: false },
    { id: 'ep1-s-kn1', type: 'knights', owner: 'solaria', x: 4, y: 6, hp: 100, acted: false },
    { id: 'ep1-s-bl1', type: 'ballista', owner: 'solaria', x: 2, y: 5, hp: 100, acted: false },
    { id: 'ep1-garrick', type: HERO_DEFS.garrick.unitType, owner: 'ironhold', heroId: 'garrick', x: 13, y: 4, hp: 100, acted: false },
    { id: 'ep1-i-sw1', type: 'swordsmen', owner: 'ironhold', x: 11, y: 1, hp: 100, acted: false },
    { id: 'ep1-i-pk1', type: 'pikemen', owner: 'ironhold', x: 11, y: 4, hp: 100, acted: false },
    { id: 'ep1-i-kn1', type: 'knights', owner: 'ironhold', x: 12, y: 7, hp: 100, acted: false },
    { id: 'ep1-i-tr1', type: 'trebuchet', owner: 'ironhold', x: 14, y: 5, hp: 100, acted: false },
  ];
  return buildEpilogueMap(rows, units, seed, cpuOpponent, 'wren', 'garrick', 5500, 4000, { x: 8, y: 6, gold: 2500 });
}

/**
 * Epilogue II — Horizon Straits (20x12)
 * Percy's Horizon: Open-sky archipelago with dual harbors, Aeries, and island relays.
 * Trigger spawns: (18,2) wind_drakes.
 */
export function createHorizonStraitsState(seed = 8402, cpuOpponent = true): GameState {
  const rows = [
    'WWWWWWRWWWWWWRWWWWWW',
    'W1sHWWWWvHWWWWWWH2iW',
    'WSAPWWWH.fHWWWWWKQIW',
    'W1.HWWWW.vWWWWWW2.iW',
    'WWWHWWWRWWWWRWWWHWWW',
    'WWWWWWWHv.vHWWWWWWWW',
    'WWWWWWWH.u.HWWWWWWWW',
    'WWWHWWWRWWWWRWWWHWWW',
    'W1.HWWWWv.WWWWWW2.iW',
    'W.sPWWWHf.HWWWWWKi.W',
    'W1AHWWWWWHvWWWWWH2QW',
    'WWWWWWRWWWWWWRWWWWWW',
  ];
  const units: Unit[] = [
    { id: 'ep2-percy', type: HERO_DEFS.percy.unitType, owner: 'solaria', heroId: 'percy', x: 3, y: 2, hp: 100, acted: false },
    { id: 'ep2-s-gry1', type: 'gryphon_riders', owner: 'solaria', x: 4, y: 4, hp: 100, acted: false },
    { id: 'ep2-s-sw1', type: 'swordsmen', owner: 'solaria', x: 2, y: 3, hp: 100, acted: false },
    { id: 'ep2-s-sky1', type: 'pegasus_skiff', owner: 'solaria', x: 3, y: 9, hp: 100, acted: false },
    { id: 'ep2-s-frg1', type: 'war_galley', owner: 'solaria', x: 4, y: 2, hp: 100, acted: false },
    { id: 'ep2-vespera', type: HERO_DEFS.vespera.unitType, owner: 'ironhold', heroId: 'vespera', x: 16, y: 2, hp: 100, acted: false },
    { id: 'ep2-i-drk1', type: 'wind_drakes', owner: 'ironhold', x: 15, y: 4, hp: 100, acted: false },
    { id: 'ep2-i-sw1', type: 'swordsmen', owner: 'ironhold', x: 17, y: 3, hp: 100, acted: false },
    { id: 'ep2-i-frg1', type: 'war_galley', owner: 'ironhold', x: 15, y: 9, hp: 100, acted: false },
    { id: 'ep2-i-war1', type: 'galleon', owner: 'ironhold', x: 15, y: 2, hp: 100, acted: false },
  ];
  return buildEpilogueMap(rows, units, seed, cpuOpponent, 'percy', 'vespera', 6000, 5000, { x: 9, y: 5, gold: 3000 });
}

/**
 * Epilogue III — Sunlit Archive (18x12)
 * Mona's Archive: Arcane shrine valley with forge choke points and mountain terraces.
 * Trigger spawns: (16,6) war_golem.
 */
export function createSunlitArchiveState(seed = 8403, cpuOpponent = true): GameState {
  const rows = [
    'mmm..v..mm..v..mmm',
    '1.s.====cc====.i.2',
    '..A.=X.f..f..=.Q..',
    'm...=..v..v..=...m',
    'S.s.=..w..e..=.i.I',
    '....====uu====....',
    '..1.=..f..f..=..2.',
    'm...=..v..v..=...m',
    '..s.=..f..f.X=.i..',
    '1...====cc====...2',
    'mm..v..m..m..v..mm',
    'mmm....mmmm....mmm',
  ];
  const units: Unit[] = [
    { id: 'ep3-mona', type: HERO_DEFS.mona.unitType, owner: 'solaria', heroId: 'mona', x: 2, y: 4, hp: 100, acted: false },
    { id: 'ep3-s-bm1', type: 'battle_mage', owner: 'solaria', x: 4, y: 4, hp: 100, acted: false },
    { id: 'ep3-s-sc1', type: 'sun_cleric', owner: 'solaria', x: 3, y: 5, hp: 100, acted: false },
    { id: 'ep3-s-pk1', type: 'pikemen', owner: 'solaria', x: 4, y: 2, hp: 100, acted: false },
    { id: 'ep3-s-kn1', type: 'knights', owner: 'solaria', x: 4, y: 7, hp: 100, acted: false },
    { id: 'ep3-kael', type: HERO_DEFS.kael.unitType, owner: 'ironhold', heroId: 'kael', x: 15, y: 4, hp: 100, acted: false },
    { id: 'ep3-i-wg1', type: 'war_golem', owner: 'ironhold', x: 13, y: 5, hp: 100, acted: false },
    { id: 'ep3-i-bm1', type: 'battle_mage', owner: 'ironhold', x: 13, y: 4, hp: 100, acted: false },
    { id: 'ep3-i-sw1', type: 'swordsmen', owner: 'ironhold', x: 13, y: 2, hp: 100, acted: false },
    { id: 'ep3-i-tr1', type: 'trebuchet', owner: 'ironhold', x: 15, y: 6, hp: 100, acted: false },
  ];
  return buildEpilogueMap(rows, units, seed, cpuOpponent, 'mona', 'kael', 6000, 5000, { x: 8, y: 5, gold: 3000 });
}

/**
 * Epilogue IV — Thunder Highway (18x12)
 * Tilly's Thunder: Wide twin-lane cavalry highway with wooded ridges and river crossings.
 * Trigger spawns: (1,5) outriders, (2,7) knights.
 */
export function createThunderHighwayState(seed = 8404, cpuOpponent = true): GameState {
  const rows = [
    'mm..f..~..~..f..mm',
    '1.s.===B==B===.i.2',
    '..1.=f.~v.~f.=.2..',
    '....=..~..~..=....',
    'S.s.===B==B===.i.I',
    '....=..~w.~..=....',
    '..1.=f.~..~f.=.2..',
    '....===B==B===....',
    '..s.=..~v.~..=.i..',
    '1...===B==B===...2',
    '..f....~..~....f..',
    'mm..v..~..~..v..mm',
  ];
  const units: Unit[] = [
    { id: 'ep4-tilly', type: HERO_DEFS.tilly.unitType, owner: 'solaria', heroId: 'tilly', x: 3, y: 4, hp: 100, acted: false },
    { id: 'ep4-s-kn1', type: 'knights', owner: 'solaria', x: 4, y: 1, hp: 100, acted: false },
    { id: 'ep4-s-out1', type: 'outriders', owner: 'solaria', x: 4, y: 7, hp: 100, acted: false },
    { id: 'ep4-s-sw1', type: 'swordsmen', owner: 'solaria', x: 3, y: 8, hp: 100, acted: false },
    { id: 'ep4-s-bl1', type: 'ballista', owner: 'solaria', x: 2, y: 4, hp: 100, acted: false },
    { id: 'ep4-garrick', type: HERO_DEFS.garrick.unitType, owner: 'ironhold', heroId: 'garrick', x: 14, y: 4, hp: 100, acted: false },
    { id: 'ep4-i-kn1', type: 'knights', owner: 'ironhold', x: 13, y: 1, hp: 100, acted: false },
    { id: 'ep4-i-pk1', type: 'pikemen', owner: 'ironhold', x: 13, y: 4, hp: 100, acted: false },
    { id: 'ep4-i-kn2', type: 'knights', owner: 'ironhold', x: 13, y: 7, hp: 100, acted: false },
    { id: 'ep4-i-tr1', type: 'trebuchet', owner: 'ironhold', x: 15, y: 5, hp: 100, acted: false },
  ];
  return buildEpilogueMap(rows, units, seed, cpuOpponent, 'tilly', 'garrick', 6000, 5000, { x: 8, y: 5, gold: 3000 });
}

/**
 * Epilogue V — Crown Arena (20x14)
 * Crown of Four: Grand Solaria tournament amphitheater featuring all 4 Sisters together!
 * Trigger spawns: (2,8) sun_cleric, (2,6) gryphon_riders.
 */
export function createCrownArenaState(seed = 8405, cpuOpponent = true): GameState {
  const rows = [
    'mmm..v...~~...v..mmm',
    '1.s.====fBBf====.i.2',
    '..A.=..f....f..=.Q..',
    '....=..v.ww.v..=....',
    '..1.=...f..f...=.2..',
    'S.s.=====ee=====.i.I',
    '....=..f....f..=....',
    '....=..f....f..=....',
    '..s.=====uu=====.i..',
    '..1.=...f..f...=.2..',
    '....=..v....v..=....',
    '..A.=..f....f..=.Q..',
    '1.s.====fBBf====.i.2',
    'mmm..v...~~...v..mmm',
  ];
  const units: Unit[] = [
    // All Four Sisters together for the Grand Peace Wargame!
    { id: 'ep5-wren', type: HERO_DEFS.wren.unitType, owner: 'solaria', heroId: 'wren', x: 3, y: 5, hp: 100, acted: false },
    { id: 'ep5-percy', type: HERO_DEFS.percy.unitType, owner: 'solaria', heroId: 'percy', x: 3, y: 2, hp: 100, acted: false },
    { id: 'ep5-mona', type: HERO_DEFS.mona.unitType, owner: 'solaria', heroId: 'mona', x: 3, y: 8, hp: 100, acted: false },
    { id: 'ep5-tilly', type: HERO_DEFS.tilly.unitType, owner: 'solaria', heroId: 'tilly', x: 4, y: 11, hp: 100, acted: false },
    { id: 'ep5-s-sw1', type: 'swordsmen', owner: 'solaria', x: 4, y: 5, hp: 100, acted: false },
    { id: 'ep5-s-kn1', type: 'knights', owner: 'solaria', x: 4, y: 8, hp: 100, acted: false },
    { id: 'ep5-malakor', type: HERO_DEFS.malakor.unitType, owner: 'ironhold', heroId: 'malakor', x: 16, y: 5, hp: 100, acted: false },
    { id: 'ep5-i-drg1', type: 'dragon', owner: 'ironhold', x: 16, y: 2, hp: 100, acted: false },
    { id: 'ep5-i-wg1', type: 'war_golem', owner: 'ironhold', x: 15, y: 5, hp: 100, acted: false },
    { id: 'ep5-i-kn1', type: 'knights', owner: 'ironhold', x: 15, y: 8, hp: 100, acted: false },
    { id: 'ep5-i-bm1', type: 'battle_mage', owner: 'ironhold', x: 15, y: 11, hp: 100, acted: false },
    { id: 'ep5-i-sw1', type: 'swordsmen', owner: 'ironhold', x: 16, y: 8, hp: 100, acted: false },
  ];
  return buildEpilogueMap(rows, units, seed, cpuOpponent, 'wren', 'malakor', 7000, 6500, { x: 9, y: 6, gold: 4000 });
}
