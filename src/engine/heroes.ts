import {
  getSisterBondDef,
  HERO_DEFS,
  type HeroDef,
  type SisterBondDef,
} from '@/data/heroes';
import { TERRAIN_DEFS } from '@/data/terrain';
import { UNIT_DEFS } from '@/data/units';
import type { Coord, GameState, HeroId, RealmId, Unit } from '@/engine/types';

export function manhattan(a: Coord, b: Coord): number {
  return Math.abs(a.x - b.x) + Math.abs(a.y - b.y);
}

/** Returns all living Field Heroes belonging to `realm` (including Tandem-mounted Sisters!). */
export function getRealmHeroes(state: GameState, realm: RealmId): Unit[] {
  const out: Unit[] = [];
  for (const u of state.units) {
    if (u.owner !== realm || u.heroId === undefined) continue;
    out.push(u);
    if (u.tandemPartnerHeroId) {
      out.push({ ...u, id: `${u.id}:tandem`, heroId: u.tandemPartnerHeroId });
    }
  }
  return out;
}

/** Returns the realm's Lead Field Hero (or first living Hero if Lead retreated). */
export function getRealmHero(state: GameState, realm: RealmId): Unit | undefined {
  const leadId = state.players[realm].heroId;
  const heroes = getRealmHeroes(state, realm);
  return heroes.find((u) => u.heroId === leadId) ?? heroes[0];
}

export function getHeroDefForRealm(state: GameState, realm: RealmId): HeroDef {
  return HERO_DEFS[state.players[realm].heroId];
}

/** Returns all living Heroes of `realm` whose Command Aura covers `coord`. */
export function getCoveringHeroes(
  state: GameState,
  realm: RealmId,
  coord: Coord
): Unit[] {
  return getRealmHeroes(state, realm).filter((h) => {
    const def = HERO_DEFS[h.heroId!];
    return manhattan(h, coord) <= def.auraRadius;
  });
}

/**
 * Returns true if the unit at `coord` (belonging to `realm`) is within any living
 * allied Hero's Command Aura.
 */
export function isInCommandAura(state: GameState, realm: RealmId, coord: Coord): boolean {
  return getCoveringHeroes(state, realm, coord).length > 0;
}

/** Returns the active Sisterhood Pair Bond (2 heroes) or Crown of Four Mega-Aura (3+ heroes) at `coord`. */
export function getActiveBondAt(
  state: GameState,
  realm: RealmId,
  coord: Coord
): SisterBondDef | null {
  const covering = getCoveringHeroes(state, realm, coord);
  if (covering.length < 2) return null;
  return getSisterBondDef(covering.map((h) => h.heroId!));
}

/**
 * Returns true if the Lead Hero has at least one allied Sister/Hero within her Command Aura
 * (triggering 2× Hero Power Resonance on both Heroes!).
 */
export function hasSisterResonance(state: GameState, realm: RealmId): boolean {
  const lead = getRealmHero(state, realm);
  if (!lead) return false;
  const radius = HERO_DEFS[lead.heroId!].auraRadius;
  return getRealmHeroes(state, realm).some(
    (other) => other.id !== lead.id && manhattan(lead, other) <= radius
  );
}

/**
 * Computes all tiles inside any living Hero's Command Aura, plus overlapping Bond & Mega-Aura tiles.
 */
export function getCommandAuraCoverage(
  state: GameState,
  realm: RealmId
): { auraTiles: Coord[]; bondTiles: Coord[]; megaTiles: Coord[] } {
  const heroes = getRealmHeroes(state, realm);
  if (heroes.length === 0) return { auraTiles: [], bondTiles: [], megaTiles: [] };

  const auraTiles: Coord[] = [];
  const bondTiles: Coord[] = [];
  const megaTiles: Coord[] = [];

  for (let y = 0; y < state.height; y++) {
    for (let x = 0; x < state.width; x++) {
      let count = 0;
      for (const h of heroes) {
        if (manhattan(h, { x, y }) <= HERO_DEFS[h.heroId!].auraRadius) {
          count += 1;
        }
      }
      if (count >= 1) auraTiles.push({ x, y });
      if (count === 2) bondTiles.push({ x, y });
      if (count >= 3) megaTiles.push({ x, y });
    }
  }
  return { auraTiles, bondTiles, megaTiles };
}

export function getCommandAuraTiles(state: GameState, realm: RealmId): Coord[] {
  return getCommandAuraCoverage(state, realm).auraTiles;
}

/**
 * Patch 7.5.4 — Wren's Royal Aegis Mastery:
 * Returns true if `unit` is an allied unit standing orthogonally adjacent (distance 1) to Wren
 * while `wren_royal_aegis` is unlocked (takes -20% damage & heals +2 HP/turn).
 */
export function isProtectedByRoyalAegis(state: GameState, unit: Unit): boolean {
  const player = state.players[unit.owner];
  if (!player.unlockedMasteries?.includes('wren_royal_aegis')) return false;
  const wren = getRealmHeroes(state, unit.owner).find((h) => h.heroId === 'wren');
  if (!wren) return false;
  if (wren.id === unit.id) return false;
  return manhattan(wren, unit) === 1;
}

/**
 * Patch 7.5.4 — Percy's Gale Swoop Mastery:
 * When Percy attacks an adjacent enemy and another enemy stands directly behind them in a straight
 * line, returns that secondary enemy unit (Percy hits both & takes only 1/2 counter damage!).
 */
export function getGaleSwoopTarget(
  state: GameState,
  attacker: Unit,
  fromCoord: Coord,
  primaryDefender: Unit
): Unit | null {
  if (attacker.heroId !== 'percy') return null;
  if (!state.players[attacker.owner].unlockedMasteries?.includes('percy_gale_swoop')) {
    return null;
  }
  if (manhattan(fromCoord, primaryDefender) !== 1) return null;
  const dx = primaryDefender.x - fromCoord.x;
  const dy = primaryDefender.y - fromCoord.y;
  const bx = primaryDefender.x + dx;
  const by = primaryDefender.y + dy;
  if (bx < 0 || by < 0 || bx >= state.width || by >= state.height) return null;
  const behind = state.units.find(
    (u) => u.x === bx && u.y === by && u.owner !== attacker.owner
  );
  if (!behind) return null;
  return behind;
}

/**
 * Computes army-wide Shrine bonuses currently held by `realm`.
 */
export function getShrineBonuses(
  state: GameState,
  realm: RealmId
): {
  offense: number;
  defense: number;
  valorPerTurn: number;
  warCount: number;
  aegisCount: number;
  sunCount: number;
} {
  let warCount = 0;
  let aegisCount = 0;
  let sunCount = 0;
  for (let y = 0; y < state.height; y++) {
    for (let x = 0; x < state.width; x++) {
      const tile = state.tiles[y][x];
      if (tile.owner !== realm) continue;
      if (tile.terrain === 'war_shrine') warCount += 1;
      else if (tile.terrain === 'aegis_shrine') aegisCount += 1;
      else if (tile.terrain === 'sun_shrine') sunCount += 1;
    }
  }
  return {
    offense: Math.min(15, warCount * 5),
    defense: Math.min(15, aegisCount * 5),
    valorPerTurn: Math.min(18, sunCount * 6),
    warCount,
    aegisCount,
    sunCount,
  };
}

/**
 * Computes total Offense and Defense multipliers (default 100) for a unit at `coord`,
 * including Command Auras, overlapping Sisterhood Bonds, 2× Sister Resonance, and held Shrines.
 */
export function getCombatModifiers(
  state: GameState,
  realm: RealmId,
  coord: Coord
): {
  offense: number;
  defense: number;
  inAura: boolean;
  bondName?: string;
  powerDefenseAdded: number;
} {
  const player = state.players[realm];
  const leadDef = HERO_DEFS[player.heroId];
  const covering = getCoveringHeroes(state, realm, coord);
  const inAura = covering.length > 0;
  const shrines = getShrineBonuses(state, realm);

  let offense = 100 + shrines.offense;
  let defense = 100 + shrines.defense;
  let bondName: string | undefined;

  if (inAura) {
    // Use the highest single-hero offense & defense aura covering this tile
    let bestOff = 0;
    let bestDef = 0;
    for (const h of covering) {
      const d = HERO_DEFS[h.heroId!];
      if (d.auraOffenseBonus > bestOff) bestOff = d.auraOffenseBonus;
      if (d.auraDefenseBonus > bestDef) bestDef = d.auraDefenseBonus;
    }
    offense += bestOff;
    defense += bestDef;

    // Overlapping Sisterhood Pair Bond or Crown of Four Mega-Aura
    if (covering.length >= 2) {
      const bond = getSisterBondDef(covering.map((h) => h.heroId!));
      if (bond) {
        const blessingBonus = player.unlockedMasteries?.includes('royal_citadel_blessing')
          ? 10
          : 0;
        offense += bond.offenseBonus + blessingBonus;
        defense += bond.defenseBonus + blessingBonus;
        bondName = bond.name;
      }
    }
  }

  let powerDefenseAdded = 0;
  if (player.heroPowerActive) {
    // 2× Sister Resonance: if a Hero is fighting while another Sister is inside the aura, double the Hero Power buff!
    const unitHere = state.units.find(
      (u) => u.owner === realm && u.x === coord.x && u.y === coord.y
    );
    const isResonantSister =
      Boolean(unitHere?.heroId) && covering.length >= 2;
    const mult = isResonantSister ? 2 : 1;
    // Hero Power Offense applies on the caster's own turn only (prevents oppressive boosted counterattacks!)
    if (state.activeRealm === realm) {
      offense += leadDef.powerOffenseBonus * mult;
    }
    const pDef =
      leadDef.powerDefenseBonus * mult +
      (inAura && leadDef.powerAuraDefenseBonus ? leadDef.powerAuraDefenseBonus : 0);
    defense += pDef;
    powerDefenseAdded = pDef;
  }

  // Royal Armory Relic combat modifiers
  const tileTerrain = state.tiles[coord.y]?.[coord.x]?.terrain;
  if (
    player.activeRelicId === 'vanguard_horn' &&
    (tileTerrain === 'plains' || tileTerrain === 'road')
  ) {
    offense += 5;
  }
  if (
    player.activeRelicId === 'bastion_crest' &&
    (tileTerrain === 'woods' || tileTerrain === 'mountain' || tileTerrain === 'wall')
  ) {
    defense += 5;
  }

  // Optional War Room Weather modifiers (applied identically to both realms)
  const weather = state.modifiers?.weather ?? 'clear';
  if (weather !== 'clear') {
    const unitHere = state.units.find(
      (u) => u.owner === realm && u.x === coord.x && u.y === coord.y
    );
    const uDef = unitHere ? UNIT_DEFS[unitHere.type] : null;
    if (weather === 'rain' && uDef && uDef.maxRange > 1) {
      offense -= 10;
    } else if (weather === 'stormy_seas' && uDef && uDef.domain === 'air') {
      offense -= 10;
    } else if (
      weather === 'alpine_gale' &&
      (tileTerrain === 'woods' || tileTerrain === 'mountain' || tileTerrain === 'wall')
    ) {
      defense += 5;
    }
  }

  // Global Defense Soft-Cap (145% max before terrain) so stacked shields never freeze combat
  defense = Math.min(145, defense);
  return { offense, defense, inAura, bondName, powerDefenseAdded };
}

/**
 * Applies start-of-battle Royal Armory Relic effects (Sunlit Pennant, Merchant's Ledger).
 */
export function applyRelicStartOfBattle(
  state: GameState,
  realm: RealmId,
  relicId: GameState['players'][RealmId]['activeRelicId']
): void {
  if (!relicId) return;
  const player = state.players[realm];
  player.activeRelicId = relicId;
  if (relicId === 'sunlit_pennant') {
    player.valor = Math.min(100, player.valor + 20);
  } else if (relicId === 'merchants_ledger') {
    player.gold += 1500;
  }
}

/**
 * Spawns 1 or more Partner Sisters onto the nearest open passable tiles beside the realm's Lead Hero/Citadel.
 */
export function spawnPartnerHeroes(
  state: GameState,
  realm: RealmId,
  partnerHeroIds: HeroId[]
): GameState {
  const lead = getRealmHero(state, realm);
  const citadel = getRealmCitadel(state, realm);
  const anchor: Coord = lead ?? citadel ?? { x: 1, y: Math.floor(state.height / 2) };

  for (const pid of partnerHeroIds) {
    if (state.units.some((u) => u.owner === realm && u.heroId === pid)) continue;
    const def = HERO_DEFS[pid];
    const moveType = UNIT_DEFS[def.unitType].moveType;

    // Find closest unoccupied, passable tile to anchor
    let best: Coord | null = null;
    let bestDist = Infinity;
    for (let y = 0; y < state.height; y++) {
      for (let x = 0; x < state.width; x++) {
        if (state.units.some((u) => u.x === x && u.y === y)) continue;
        const tile = state.tiles[y][x];
        if (TERRAIN_DEFS[tile.terrain].moveCost[moveType] === null) continue;
        const d = manhattan(anchor, { x, y });
        if (d < bestDist) {
          bestDist = d;
          best = { x, y };
        }
      }
    }

    if (best) {
      state.units.push({
        id: `${realm}-partner-${pid}`,
        type: def.unitType,
        owner: realm,
        x: best.x,
        y: best.y,
        hp: 100,
        acted: false,
        heroId: pid,
      });
    }
  }
  return state;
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
