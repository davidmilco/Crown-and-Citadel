import { HERO_DEFS } from '@/data/heroes';
import { TERRAIN_DEFS } from '@/data/terrain';
import { UNIT_DEFS } from '@/data/units';
import { isPursuitActive } from '@/engine/combat';
import { getActiveBondAt } from '@/engine/heroes';
import type { Coord, GameState, RealmId, Unit } from '@/engine/types';

export function coordKey(c: Coord): string {
  return `${c.x},${c.y}`;
}

export function inBounds(state: GameState, x: number, y: number): boolean {
  return x >= 0 && y >= 0 && x < state.width && y < state.height;
}

export function getUnitAt(state: GameState, x: number, y: number): Unit | undefined {
  return state.units.find((u) => u.x === x && u.y === y);
}

const DIRS: Coord[] = [
  { x: 0, y: -1 },
  { x: 1, y: 0 },
  { x: 0, y: 1 },
  { x: -1, y: 0 },
];

export interface ReachableMap {
  /** Coordinates the unit can legally stop on (excludes tiles occupied by other units) */
  destinations: Coord[];
  /** Best movement cost to reach each visited tile key */
  costByKey: Map<string, number>;
  /** Parent tile key for shortest path reconstruction */
  parentByKey: Map<string, string | null>;
}

/**
 * Dijkstra movement calculation.
 * - Enemy units block movement.
 * - Enemy Castle Gates block movement until breached.
 * - Allied units can be passed through, but you cannot stop on an occupied tile.
 */
export function computeReachableTiles(state: GameState, unit: Unit): ReachableMap {
  const def = UNIT_DEFS[unit.type];
  const bond = getActiveBondAt(state, unit.owner, unit);
  const player = state.players[unit.owner];
  const relicMove =
    state.turn === 1 && player.activeRelicId === 'swift_spurs' ? 1 : 0;
  const heroPowerMove =
    player.heroPowerActive &&
    HERO_DEFS[player.heroId].powerMoveBonusDomains?.includes(def.domain)
      ? 1
      : 0;
  const weather = state.modifiers?.weather ?? 'clear';
  const weatherMovePenalty =
    (weather === 'rain' && (def.moveType === 'horse' || def.moveType === 'wheel')) ||
    (weather === 'stormy_seas' && (def.moveType === 'ship' || def.moveType === 'lander')) ||
    (weather === 'alpine_gale' && def.moveType === 'air')
      ? -1
      : 0;
  const pursuitMove = isPursuitActive(state, unit.owner) ? 2 : 0;
  const maxMove = Math.max(
    2,
    def.move + (bond?.moveBonus ?? 0) + relicMove + heroPowerMove + pursuitMove + weatherMovePenalty
  );
  const startKey = coordKey(unit);
  const costByKey = new Map<string, number>([[startKey, 0]]);
  const parentByKey = new Map<string, string | null>([[startKey, null]]);

  const queue: Array<{ x: number; y: number; cost: number }> = [
    { x: unit.x, y: unit.y, cost: 0 },
  ];

  while (queue.length > 0) {
    // Small grids (< 25x25): simple min extraction is fast and zero-dependency
    let bestIdx = 0;
    for (let i = 1; i < queue.length; i++) {
      if (queue[i].cost < queue[bestIdx].cost) bestIdx = i;
    }
    const current = queue.splice(bestIdx, 1)[0];
    const currentKey = coordKey(current);

    if (current.cost > (costByKey.get(currentKey) ?? Infinity)) {
      continue;
    }

    for (const dir of DIRS) {
      const nx = current.x + dir.x;
      const ny = current.y + dir.y;
      if (!inBounds(state, nx, ny)) continue;

      const tile = state.tiles[ny][nx];
      // Enemy Castle Gates block enemy ground movement until destroyed (Air units fly over!)
      if (
        def.moveType !== 'air' &&
        tile.terrain === 'gate' &&
        tile.owner &&
        tile.owner !== unit.owner
      ) {
        continue;
      }

      const terrainDef = TERRAIN_DEFS[tile.terrain];
      const stepCost = terrainDef.moveCost[def.moveType];
      if (stepCost === null) continue;

      const occupant = getUnitAt(state, nx, ny);
      if (occupant && occupant.owner !== unit.owner) {
        continue;
      }

      const newCost = current.cost + stepCost;
      if (newCost > maxMove) continue;

      const nKey = `${nx},${ny}`;
      if (newCost < (costByKey.get(nKey) ?? Infinity)) {
        costByKey.set(nKey, newCost);
        parentByKey.set(nKey, currentKey);
        queue.push({ x: nx, y: ny, cost: newCost });
      }
    }

    // Phase 8.5 — Paired Waygate teleport edge (1 move cost to linked portal for land units)
    const curTile = state.tiles[current.y][current.x];
    if (
      curTile.terrain === 'waygate' &&
      curTile.waygatePairId &&
      def.domain === 'land'
    ) {
      const warpCost = current.cost + 1;
      if (warpCost <= maxMove) {
        for (let py = 0; py < state.height; py++) {
          for (let px = 0; px < state.width; px++) {
            if (px === current.x && py === current.y) continue;
            const partner = state.tiles[py][px];
            if (
              partner.terrain === 'waygate' &&
              partner.waygatePairId === curTile.waygatePairId
            ) {
              const occupant = getUnitAt(state, px, py);
              if (occupant && occupant.owner !== unit.owner) continue;
              const pKey = `${px},${py}`;
              if (warpCost < (costByKey.get(pKey) ?? Infinity)) {
                costByKey.set(pKey, warpCost);
                parentByKey.set(pKey, currentKey);
                queue.push({ x: px, y: py, cost: warpCost });
              }
            }
          }
        }
      }
    }
  }

  const destinations: Coord[] = [];
  for (const key of costByKey.keys()) {
    const [xs, ys] = key.split(',');
    const x = Number(xs);
    const y = Number(ys);
    const occupant = getUnitAt(state, x, y);
    if (!occupant || occupant.id === unit.id) {
      destinations.push({ x, y });
    }
  }

  return { destinations, costByKey, parentByKey };
}

export function reconstructPath(reachable: ReachableMap, target: Coord): Coord[] | null {
  const targetKey = coordKey(target);
  if (!reachable.costByKey.has(targetKey)) return null;

  const path: Coord[] = [];
  let cursor: string | null = targetKey;
  while (cursor !== null) {
    const [xs, ys] = cursor.split(',');
    path.push({ x: Number(xs), y: Number(ys) });
    cursor = reachable.parentByKey.get(cursor) ?? null;
  }
  path.reverse();
  return path;
}

export function canBoardTransport(passenger: Unit, transport: Unit): boolean {
  if (passenger.id === transport.id || passenger.owner !== transport.owner) return false;
  const tDef = UNIT_DEFS[transport.type];
  const pDef = UNIT_DEFS[passenger.type];
  if (tDef.transportCapacity <= 0 || pDef.transportCapacity > 0) return false;
  const currentCargo = transport.cargo?.length ?? 0;
  if (currentCargo >= tDef.transportCapacity) return false;
  return Boolean(tDef.canCarryMoveTypes?.includes(pDef.moveType));
}

export function getLoadableTransports(
  state: GameState,
  unit: Unit,
  reachable: ReachableMap
): Unit[] {
  return state.units.filter(
    (other) =>
      canBoardTransport(unit, other) && reachable.costByKey.has(coordKey(other))
  );
}

export function canMergeUnits(mover: Unit, target: Unit): boolean {
  if (mover.id === target.id) return false;
  if (mover.owner !== target.owner || mover.type !== target.type) return false;
  if (mover.heroId || target.heroId) return false;
  if ((mover.cargo?.length ?? 0) > 0 || (target.cargo?.length ?? 0) > 0) return false;
  if (target.hp >= 100) return false;
  return true;
}

export function getMergeableAllies(
  state: GameState,
  unit: Unit,
  reachable: ReachableMap
): Unit[] {
  return state.units.filter(
    (other) =>
      canMergeUnits(unit, other) && reachable.costByKey.has(coordKey(other))
  );
}

/**
 * Returns allied mounted Sisters (Wren, Percy, Tilly) that Mona can mount onto
 * when the `mona_ride_along` Secret Mastery is unlocked.
 */
export function getMountableTandemSisters(
  state: GameState,
  unit: Unit,
  reachable: ReachableMap
): Unit[] {
  if (unit.heroId !== 'mona') return [];
  const masteries = state.players[unit.owner].unlockedMasteries;
  if (!masteries?.includes('mona_ride_along')) return [];
  const validCarriers = new Set(['wren', 'percy', 'tilly']);
  return state.units.filter((other) => {
    if (
      other.owner !== unit.owner ||
      other.id === unit.id ||
      !other.heroId ||
      !validCarriers.has(other.heroId) ||
      other.tandemPartnerHeroId
    ) {
      return false;
    }
    return reachable.costByKey.has(coordKey(other));
  });
}

/**
 * Returns adjacent passable tiles where a Tandem carrier can dismount Mona.
 */
export function getDismountableTiles(
  state: GameState,
  carrier: Unit,
  fromCoord: Coord
): Coord[] {
  if (!carrier.tandemPartnerHeroId) return [];
  const out: Coord[] = [];
  for (const dir of DIRS) {
    const nx = fromCoord.x + dir.x;
    const ny = fromCoord.y + dir.y;
    if (!inBounds(state, nx, ny)) continue;
    const tile = state.tiles[ny][nx];
    if (TERRAIN_DEFS[tile.terrain].moveCost.foot === null) continue;
    const occ = getUnitAt(state, nx, ny);
    if (occ && occ.id !== carrier.id) continue;
    out.push({ x: nx, y: ny });
  }
  return out;
}

export function getUnloadableTiles(
  state: GameState,
  transport: Unit,
  atCoord: Coord,
  cargoUnit: Unit
): Coord[] {
  const cDef = UNIT_DEFS[cargoUnit.type];
  const results: Coord[] = [];
  for (const dir of DIRS) {
    const nx = atCoord.x + dir.x;
    const ny = atCoord.y + dir.y;
    if (!inBounds(state, nx, ny)) continue;
    const occupant = getUnitAt(state, nx, ny);
    if (occupant && occupant.id !== transport.id) continue;
    const tile = state.tiles[ny][nx];
    if (
      cDef.moveType !== 'air' &&
      tile.terrain === 'gate' &&
      tile.owner &&
      tile.owner !== cargoUnit.owner
    ) {
      continue;
    }
    const stepCost = TERRAIN_DEFS[tile.terrain].moveCost[cDef.moveType];
    if (stepCost !== null) {
      results.push({ x: nx, y: ny });
    }
  }
  return results;
}

/**
 * Computes every tile key (`"x,y"`) that any living enemy unit in `enemyRealm`
 * can attack on its next turn (used by the Enemy Danger Zone overlay).
 */
export function computeDangerZone(
  state: GameState,
  enemyRealm: RealmId
): Set<string> {
  const danger = new Set<string>();

  for (const unit of state.units) {
    if (unit.owner !== enemyRealm) continue;
    const def = UNIT_DEFS[unit.type];
    if (def.maxRange <= 0) continue; // pure transports cannot attack

    const origins: Coord[] = [];
    if (def.canMoveAndAttack) {
      const reach = computeReachableTiles(state, unit);
      for (const key of reach.costByKey.keys()) {
        const [xs, ys] = key.split(',');
        const x = Number(xs);
        const y = Number(ys);
        const occ = getUnitAt(state, x, y);
        if (!occ || occ.id === unit.id) {
          origins.push({ x, y });
        }
      }
    } else {
      origins.push({ x: unit.x, y: unit.y });
    }

    for (const orig of origins) {
      for (let dy = -def.maxRange; dy <= def.maxRange; dy++) {
        const rem = def.maxRange - Math.abs(dy);
        for (let dx = -rem; dx <= rem; dx++) {
          const dist = Math.abs(dx) + Math.abs(dy);
          if (dist < def.minRange || dist > def.maxRange) continue;
          const tx = orig.x + dx;
          const ty = orig.y + dy;
          if (!inBounds(state, tx, ty)) continue;
          danger.add(`${tx},${ty}`);
        }
      }
    }
  }

  return danger;
}

/**
 * Computes a single unit's distinct movement range (`moveTiles`) and attack reach
 * (`attackTiles`) for click-to-inspect tactical overlays.
 */
export function computeUnitThreatZones(
  state: GameState,
  unit: Unit
): { moveTiles: Set<string>; attackTiles: Set<string> } {
  const def = UNIT_DEFS[unit.type];
  const reach = computeReachableTiles(state, unit);
  const moveTiles = new Set<string>(reach.costByKey.keys());
  const attackTiles = new Set<string>();

  if (def.maxRange <= 0) {
    return { moveTiles, attackTiles };
  }

  const origins: Coord[] = [];
  if (def.canMoveAndAttack) {
    for (const key of reach.costByKey.keys()) {
      const [xs, ys] = key.split(',');
      const x = Number(xs);
      const y = Number(ys);
      const occ = getUnitAt(state, x, y);
      if (!occ || occ.id === unit.id) {
        origins.push({ x, y });
      }
    }
  } else {
    origins.push({ x: unit.x, y: unit.y });
  }

  for (const orig of origins) {
    for (let dy = -def.maxRange; dy <= def.maxRange; dy++) {
      const rem = def.maxRange - Math.abs(dy);
      for (let dx = -rem; dx <= rem; dx++) {
        const dist = Math.abs(dx) + Math.abs(dy);
        if (dist < def.minRange || dist > def.maxRange) continue;
        const tx = orig.x + dx;
        const ty = orig.y + dy;
        if (!inBounds(state, tx, ty)) continue;
        const key = `${tx},${ty}`;
        // For direct units, only mark tiles outside moveTiles as outer attack reach;
        // for indirect units, mark the full firing ring so players see exact volley range.
        if (!def.canMoveAndAttack || !moveTiles.has(key)) {
          attackTiles.add(key);
        }
      }
    }
  }

  return { moveTiles, attackTiles };
}
