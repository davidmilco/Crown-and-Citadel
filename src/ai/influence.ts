import { HERO_DEFS } from '@/data/heroes';
import { TERRAIN_DEFS } from '@/data/terrain';
import { BASE_DAMAGE, UNIT_DEFS } from '@/data/units';
import { manhattan } from '@/engine/heroes';
import { computeReachableTiles } from '@/engine/pathfinding';
import type { Coord, GameState, RealmId } from '@/engine/types';

export interface InfluenceMaps {
  /** Approximate enemy threat score at threat[y][x] (0..300+) */
  enemyThreat: number[][];
  /** Allied unit coverage at control[y][x] */
  alliedControl: number[][];
  /** Capturable neutral/enemy properties sorted by strategic priority */
  captureTargets: Array<{ coord: Coord; priority: number }>;
  /** Enemy Citadel coordinate if present */
  enemyCitadel: Coord | null;
}

export function buildInfluenceMaps(state: GameState, realm: RealmId): InfluenceMaps {
  const enemyThreat: number[][] = Array.from({ length: state.height }, () =>
    Array(state.width).fill(0)
  );
  const alliedControl: number[][] = Array.from({ length: state.height }, () =>
    Array(state.width).fill(0)
  );

  for (const unit of state.units) {
    const def = UNIT_DEFS[unit.type];
    if (def.maxRange <= 0) continue;

    const hpFactor = unit.hp / 100;
    const baseThreat = Math.max(25, (def.cost || 12000) / 180) * hpFactor;
    const isEnemy = unit.owner !== realm;
    const grid = isEnemy ? enemyThreat : alliedControl;

    if (def.canMoveAndAttack) {
      const reach = computeReachableTiles(state, unit);
      for (const dest of reach.destinations) {
        // Direct attack threatens adjacent tiles from reachable positions
        for (const [dx, dy] of [
          [0, 0],
          [1, 0],
          [-1, 0],
          [0, 1],
          [0, -1],
        ]) {
          const tx = dest.x + dx;
          const ty = dest.y + dy;
          if (tx >= 0 && ty >= 0 && tx < state.width && ty < state.height) {
            grid[ty][tx] = Math.max(grid[ty][tx], baseThreat);
          }
        }
      }
    } else {
      // Indirect units threaten their range ring from current position
      for (let y = 0; y < state.height; y++) {
        for (let x = 0; x < state.width; x++) {
          const dist = Math.abs(unit.x - x) + Math.abs(unit.y - y);
          if (dist >= def.minRange && dist <= def.maxRange) {
            grid[y][x] = Math.max(grid[y][x], baseThreat * 1.15);
          }
        }
      }
    }
  }

  const captureTargets: Array<{ coord: Coord; priority: number }> = [];
  let enemyCitadel: Coord | null = null;

  for (let y = 0; y < state.height; y++) {
    for (let x = 0; x < state.width; x++) {
      const tile = state.tiles[y][x];
      if (!TERRAIN_DEFS[tile.terrain].capturable || tile.owner === realm) continue;

      let priority = 100;
      if (tile.terrain === 'citadel') {
        priority = 1000;
        enemyCitadel = { x, y };
      } else if (tile.terrain === 'barracks' || tile.terrain === 'aerie' || tile.terrain === 'harbor') {
        priority = 320;
      } else if (tile.terrain === 'village') {
        priority = tile.owner ? 210 : 180;
      }
      captureTargets.push({ coord: { x, y }, priority });
    }
  }

  captureTargets.sort((a, b) => b.priority - a.priority);

  return { enemyThreat, alliedControl, captureTargets, enemyCitadel };
}

/**
 * Counts how many other allied combat units would receive the Hero's Command Aura if Hero stands at `pos`.
 */
export function countAuraAlliesAt(
  state: GameState,
  realm: RealmId,
  heroUnitId: string,
  pos: Coord
): number {
  const heroDef = HERO_DEFS[state.players[realm].heroId];
  let count = 0;
  for (const u of state.units) {
    if (u.owner === realm && u.id !== heroUnitId && BASE_DAMAGE[u.type] !== undefined) {
      if (manhattan(pos, u) <= heroDef.auraRadius) {
        count += 1;
      }
    }
  }
  return count;
}
