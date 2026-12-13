import { HERO_DEFS } from '@/data/heroes';
import { MAX_CAPTURE_POINTS, MAX_GATE_HP } from '@/data/terrain';
import { UNIT_DEFS } from '@/data/units';
import type { GameState, HeroId, RealmId, TerrainType, Tile, Unit, UnitTypeId } from '@/engine/types';

const FULL_LEGEND: Record<
  string,
  { terrain: TerrainType; owner?: RealmId; supplyGold?: number }
> = {
  '.': { terrain: 'plains' },
  'f': { terrain: 'woods' },
  'm': { terrain: 'mountain' },
  '=': { terrain: 'road' },
  '~': { terrain: 'river' },
  'B': { terrain: 'bridge' },
  'W': { terrain: 'sea' },
  'R': { terrain: 'reef' },
  '_': { terrain: 'shoal' },
  '#': { terrain: 'wall' },
  'g': { terrain: 'gate', owner: 'solaria' },
  'G': { terrain: 'gate', owner: 'ironhold' },
  'v': { terrain: 'village' },
  'b': { terrain: 'barracks' },
  'a': { terrain: 'aerie' },
  'h': { terrain: 'harbor' },
  '!': { terrain: 'war_shrine' },
  '@': { terrain: 'aegis_shrine' },
  '*': { terrain: 'sun_shrine' },
  '$': { terrain: 'plains', supplyGold: 2500 },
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
  'X': { terrain: 'waygate' },
  'c': { terrain: 'cursed_bog' },
};

export interface UnitPlacement {
  id?: string;
  type: UnitTypeId;
  owner: RealmId;
  x: number;
  y: number;
  heroId?: HeroId;
}

export interface GridMapBlueprint {
  rows: string[];
  solariaHero: HeroId;
  ironholdHero: HeroId;
  solariaGold?: number;
  ironholdGold?: number;
  introLog: string;
  units: UnitPlacement[];
}

export function buildGridMapState(
  bp: GridMapBlueprint,
  seed: number,
  cpuOpponent = true,
  solHeroOverride?: HeroId,
  irnHeroOverride?: HeroId
): GameState {
  const height = bp.rows.length;
  const width = bp.rows[0].length;
  const solHero = solHeroOverride ?? bp.solariaHero;
  const irnHero = irnHeroOverride ?? bp.ironholdHero;

  const tiles: Tile[][] = bp.rows.map((row, y) =>
    row.split('').map((ch, x) => {
      const entry = FULL_LEGEND[ch] ?? { terrain: 'plains' as TerrainType };
      const tile: Tile = {
        x,
        y,
        terrain: entry.terrain,
        owner: entry.owner,
        supplyGold: entry.supplyGold,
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

  // Guarantee every Harbor has direct deep-water ('sea') access so War Galleys & Galleons
  // are never trapped behind a ring of 'shoal' beach tiles.
  const dirs = [
    [1, 0],
    [-1, 0],
    [0, 1],
    [0, -1],
  ];
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      if (tiles[y][x].terrain !== 'harbor') continue;
      const neighbors = dirs
        .map(([dx, dy]) => tiles[y + dy]?.[x + dx])
        .filter((t): t is Tile => Boolean(t));
      const hasOpenWater = neighbors.some((t) => t.terrain === 'sea' || t.terrain === 'reef');
      if (hasOpenWater) continue;

      // Dredge a narrow channel through adjacent shoal tiles until the harbor connects to open sea
      let cursor: Tile = tiles[y][x];
      for (let step = 0; step < 3; step++) {
        const adj = dirs
          .map(([dx, dy]) => tiles[cursor.y + dy]?.[cursor.x + dx])
          .filter((t): t is Tile => Boolean(t));
        const touchesOpenSea = adj.some(
          (t) =>
            (t.terrain === 'sea' || t.terrain === 'reef') &&
            dirs.some(([dx, dy]) => {
              const nt = tiles[t.y + dy]?.[t.x + dx]?.terrain;
              return nt === 'sea' || nt === 'reef';
            })
        );
        if (touchesOpenSea) break;
        const shoals = adj.filter((t) => t.terrain === 'shoal');
        if (shoals.length === 0) break;
        shoals.sort((a, b) => {
          const score = (t: Tile) =>
            dirs.filter(([dx, dy]) => {
              const nt = tiles[t.y + dy]?.[t.x + dx]?.terrain;
              return nt === 'sea' || nt === 'reef';
            }).length * 3 +
            dirs.filter(([dx, dy]) => tiles[t.y + dy]?.[t.x + dx]?.terrain === 'shoal').length;
          return score(b) - score(a);
        });
        shoals[0].terrain = 'sea';
        cursor = shoals[0];
      }
    }
  }

  let seq = 1;
  const units: Unit[] = bp.units.map((u) => {
    const resolvedHero =
      u.heroId !== undefined
        ? u.owner === 'solaria'
          ? solHero
          : irnHero
        : undefined;
    const resolvedType = resolvedHero ? HERO_DEFS[resolvedHero].unitType : u.type;
    const isTransport = UNIT_DEFS[resolvedType].transportCapacity > 0;
    return {
      id:
        u.id ??
        (resolvedHero
          ? `${u.owner === 'solaria' ? 'sol' : 'irn'}-hero`
          : `${u.owner === 'solaria' ? 'sol' : 'irn'}-${resolvedType}-${seq++}`),
      type: resolvedType,
      owner: u.owner,
      x: u.x,
      y: u.y,
      hp: 100,
      acted: false,
      heroId: resolvedHero,
      cargo: isTransport ? [] : undefined,
    };
  });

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
        gold: bp.solariaGold ?? 6000,
        heroId: solHero,
        valor: 0,
        heroPowerActive: false,
        heroCooldown: 0,
      },
      ironhold: {
        realm: 'ironhold',
        name: 'Ironhold Empire',
        isCpu: cpuOpponent,
        gold: bp.ironholdGold ?? 6000,
        heroId: irnHero,
        valor: 0,
        heroPowerActive: false,
        heroCooldown: 0,
      },
    },
    winner: null,
    winReason: null,
    nextUnitSeq: seq,
    log: [bp.introLog],
  };
}
