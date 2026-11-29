import { HERO_DEFS, type HeroDef } from '@/data/heroes';
import type { Coord, GameState, RealmId, Unit } from '@/engine/types';

export function manhattan(a: Coord, b: Coord): number {
  return Math.abs(a.x - b.x) + Math.abs(a.y - b.y);
}

export function getRealmHero(state: GameState, realm: RealmId): Unit | undefined {
  return state.units.find((u) => u.owner === realm && u.heroId !== undefined);
}

export function getHeroDefForRealm(state: GameState, realm: RealmId): HeroDef {
  return HERO_DEFS[state.players[realm].heroId];
}

/**
 * Returns true if the unit at `coord` (belonging to `realm`) is within its realm's living Hero's Command Aura.
 * The Hero unit itself is always inside its own aura.
 */
export function isInCommandAura(state: GameState, realm: RealmId, coord: Coord): boolean {
  const hero = getRealmHero(state, realm);
  if (!hero) return false;
  const heroDef = HERO_DEFS[hero.heroId!];
  return manhattan(hero, coord) <= heroDef.auraRadius;
}

/**
 * Computes all tiles inside a living Hero's Command Aura for visual rendering.
 */
export function getCommandAuraTiles(state: GameState, realm: RealmId): Coord[] {
  const hero = getRealmHero(state, realm);
  if (!hero) return [];
  const radius = HERO_DEFS[hero.heroId!].auraRadius;
  const result: Coord[] = [];
  for (let y = 0; y < state.height; y++) {
    for (let x = 0; x < state.width; x++) {
      if (manhattan(hero, { x, y }) <= radius) {
        result.push({ x, y });
      }
    }
  }
  return result;
}

/**
 * Computes total Offense and Defense multipliers (default 100) for a unit at `coord`.
 */
export function getCombatModifiers(
  state: GameState,
  realm: RealmId,
  coord: Coord
): { offense: number; defense: number; inAura: boolean } {
  const player = state.players[realm];
  const heroDef = HERO_DEFS[player.heroId];
  const inAura = isInCommandAura(state, realm, coord);

  let offense = 100;
  let defense = 100;

  if (inAura) {
    offense += heroDef.auraOffenseBonus;
    defense += heroDef.auraDefenseBonus;
  }

  if (player.heroPowerActive) {
    offense += heroDef.powerOffenseBonus;
    defense += heroDef.powerDefenseBonus;
  }

  return { offense, defense, inAura };
}

export function canActivateHeroPower(state: GameState, realm: RealmId): boolean {
  const player = state.players[realm];
  const heroDef = HERO_DEFS[player.heroId];
  const hero = getRealmHero(state, realm);
  return Boolean(
    hero &&
      !player.heroPowerActive &&
      player.valor >= heroDef.powerCost
  );
}

export function getRealmCitadel(state: GameState, realm: RealmId): Coord | null {
  for (let y = 0; y < state.height; y++) {
    for (let x = 0; x < state.width; x++) {
      const tile = state.tiles[y][x];
      if (tile.terrain === 'citadel' && tile.owner === realm) {
        return { x, y };
      }
    }
  }
  return null;
}

export function canResummonHero(state: GameState, realm: RealmId): boolean {
  const player = state.players[realm];
  if (getRealmHero(state, realm)) return false;
  if (player.heroCooldown > 0) return false;
  const heroDef = HERO_DEFS[player.heroId];
  if (player.gold < heroDef.resummonCost) return false;
  const citadel = getRealmCitadel(state, realm);
  if (!citadel) return false;
  const occupied = state.units.some((u) => u.x === citadel.x && u.y === citadel.y);
  return !occupied;
}
