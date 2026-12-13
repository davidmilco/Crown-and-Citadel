import { HERO_DEFS } from '@/data/heroes';
import { MAX_CAPTURE_POINTS, TERRAIN_DEFS } from '@/data/terrain';
import { BASE_DAMAGE, UNIT_DEFS } from '@/data/units';
import {
  canUnitAttackCoord,
  computeGateDamage,
  computeRawDamage,
  displayedHp,
  getGuardCounterMultiplier,
  getPositionalCrit,
  getSurroundShredStars,
  isPursuitActive,
  VETERAN_STAT_BONUS,
} from '@/engine/combat';
import {
  canActivateHeroPower,
  canResummonHero,
  getActiveBondAt,
  getCombatModifiers,
  getGaleSwoopTarget,
  getRealmCitadel,
  getRealmHero,
  getShrineBonuses,
  hasSisterResonance,
  isProtectedByRoyalAegis,
  manhattan,
} from '@/engine/heroes';
import {
  canBoardTransport,
  canMergeUnits,
  computeReachableTiles,
  coordKey,
  getUnloadableTiles,
  getUnitAt,
  reconstructPath,
} from '@/engine/pathfinding';
import { rollInt } from '@/engine/rng';
import type {
  ActionEvent,
  ActionResult,
  Coord,
  GameAction,
  GameState,
  RealmId,
  Unit,
} from '@/engine/types';

function cloneState(state: GameState): GameState {
  return {
    ...state,
    tiles: state.tiles.map((row) => row.map((tile) => ({ ...tile }))),
    units: state.units.map((u) => ({
      ...u,
      cargo: u.cargo ? u.cargo.map((c) => ({ ...c })) : undefined,
    })),
    players: {
      solaria: { ...state.players.solaria },
      ironhold: { ...state.players.ironhold },
    },
    log: [...state.log],
  };
}

function resetTileCaptureIfNeeded(state: GameState, coord: Coord): void {
  const tile = state.tiles[coord.y][coord.x];
  if (TERRAIN_DEFS[tile.terrain].capturable && tile.capturePoints !== MAX_CAPTURE_POINTS) {
    tile.capturePoints = MAX_CAPTURE_POINTS;
  }
}

function addValor(state: GameState, realm: RealmId, amount: number): void {
  const player = state.players[realm];
  if (!player.heroPowerActive) {
    player.valor = Math.min(100, player.valor + Math.round(amount));
  }
}

function checkRoutVictory(state: GameState, events: ActionEvent[]): void {
  if (state.winner) return;
  for (const realm of state.turnOrder) {
    const remaining = state.units.filter((u) => u.owner === realm);
    if (remaining.length === 0) {
      const winner = state.turnOrder.find((r) => r !== realm)!;
      state.winner = winner;
      state.winReason = `All ${state.players[realm].name} forces routed!`;
      state.log.push(`${state.players[winner].name} wins: ${state.winReason}`);
      events.push({ type: 'victory', winner, reason: state.winReason });
      return;
    }
  }
}

function moveUnitInternal(
  state: GameState,
  unit: Unit,
  to: Coord,
  events: ActionEvent[]
): void {
  const reachable = computeReachableTiles(state, unit);
  const path = reconstructPath(reachable, to);
  const validDest = reachable.destinations.some((d) => d.x === to.x && d.y === to.y);
  if (!path || !validDest) {
    throw new Error(`Illegal move for ${unit.id} to (${to.x},${to.y})`);
  }
  const moved = unit.x !== to.x || unit.y !== to.y;
  if (moved) {
    resetTileCaptureIfNeeded(state, { x: unit.x, y: unit.y });
    unit.x = to.x;
    unit.y = to.y;
  }
  events.push({ type: 'move', unitId: unit.id, path });

  // Claim one-time Gold Supply Cache chest if present on the destination tile
  const destTile = state.tiles[unit.y][unit.x];
  if (destTile.supplyGold && destTile.supplyGold > 0) {
    const claimed = destTile.supplyGold;
    destTile.supplyGold = undefined;
    state.players[unit.owner].gold += claimed;
    state.log.push(
      `${state.players[unit.owner].name} claimed a Supply Cache (+${claimed.toLocaleString()}G)!`
    );
    events.push({
      type: 'supply_claimed',
      realm: unit.owner,
      coord: { x: unit.x, y: unit.y },
      gold: claimed,
    });
  }
}

function handleUnitDestruction(
  state: GameState,
  unit: Unit,
  events: ActionEvent[]
): void {
  resetTileCaptureIfNeeded(state, { x: unit.x, y: unit.y });
  state.units = state.units.filter((u) => u.id !== unit.id);
  events.push({ type: 'unit_destroyed', unitId: unit.id, coord: { x: unit.x, y: unit.y } });

  if (unit.heroId) {
    const heroDef = HERO_DEFS[unit.heroId];
    const player = state.players[unit.owner];
    // 2 ticks = sits out 1 full own turn, then auto-respawns at the start of the turn after
    player.heroCooldown = 2;
    player.valor = 0;
    player.heroPowerActive = false;
    if (unit.tandemPartnerHeroId) {
      const partnerDef = HERO_DEFS[unit.tandemPartnerHeroId];
      state.log.push(
        `${heroDef.name} & ${partnerDef.name} both retreated to the Citadel (recovering for 1 turn)!`
      );
      events.push({ type: 'hero_retreated', heroId: unit.heroId, realm: unit.owner });
      events.push({
        type: 'hero_retreated',
        heroId: unit.tandemPartnerHeroId,
        realm: unit.owner,
      });
    } else {
      state.log.push(`${heroDef.name} retreated to the Citadel (recovering for 1 turn)!`);
      events.push({ type: 'hero_retreated', heroId: unit.heroId, realm: unit.owner });
    }
  }
}

export function executeAction(prevState: GameState, action: GameAction): ActionResult {
  if (prevState.winner) {
    throw new Error('Cannot execute actions after battle has ended');
  }

  const state = cloneState(prevState);
  const events: ActionEvent[] = [];
  const activeRealm = state.activeRealm;

  switch (action.type) {
    case 'MOVE_AND_WAIT': {
      const unit = state.units.find((u) => u.id === action.unitId);
      if (!unit || unit.owner !== activeRealm || unit.acted) {
        throw new Error(`Invalid unit for MOVE_AND_WAIT: ${action.unitId}`);
      }
      moveUnitInternal(state, unit, action.to, events);
      unit.acted = true;
      break;
    }

    case 'MOVE_AND_ATTACK': {
      const attacker = state.units.find((u) => u.id === action.unitId);
      const defender = state.units.find((u) => u.id === action.targetUnitId);
      if (!attacker || attacker.owner !== activeRealm || attacker.acted) {
        throw new Error(`Invalid attacker: ${action.unitId}`);
      }
      if (!defender || defender.owner === activeRealm) {
        throw new Error(`Invalid defender: ${action.targetUnitId}`);
      }
      if (BASE_DAMAGE[attacker.type][defender.type] <= 0) {
        throw new Error(`${attacker.type} cannot attack ${defender.type}`);
      }
      if (!canUnitAttackCoord(attacker, action.to, defender)) {
        throw new Error(`Target ${defender.id} out of range from (${action.to.x},${action.to.y})`);
      }

      const startCoord = { x: attacker.x, y: attacker.y };
      const movedDist = manhattan(startCoord, action.to);
      moveUnitInternal(state, attacker, action.to, events);

      // Compute primary attack
      const luckRoll = rollInt(state.rngState, 0, 9);
      state.rngState = luckRoll.nextState;

      const atkMods = getCombatModifiers(state, attacker.owner, attacker);
      const defMods = getCombatModifiers(state, defender.owner, defender);
      const crit = getPositionalCrit(state, attacker, attacker, defender, movedDist);
      const atkVet = attacker.veteran ? VETERAN_STAT_BONUS : 0;
      const defVet = defender.veteran ? VETERAN_STAT_BONUS : 0;
      const effectiveAtkOff = atkMods.offense + atkVet + (crit?.bonus ?? 0);
      const effectiveAtkDef = atkMods.defense + atkVet;
      const effectiveDefOff = defMods.offense + defVet;
      const brokenMoraleActive = isPursuitActive(state, attacker.owner);
      const isArmorPiercing =
        attacker.type === 'battle_mage' ||
        attacker.type === 'ballista' ||
        attacker.type === 'trebuchet';
      const piercedPowerDef = isArmorPiercing ? Math.floor(defMods.powerDefenseAdded * 0.5) : 0;
      const effectiveDefDef = Math.max(
        40,
        defMods.defense + defVet - piercedPowerDef - (brokenMoraleActive ? 25 : 0)
      );
      const baseDefStars =
        TERRAIN_DEFS[state.tiles[defender.y][defender.x].terrain].defenseStars;
      const surroundShredStars = getSurroundShredStars(state, defender, attacker.id, attacker);
      const defTerrainStars = Math.max(0, baseDefStars - surroundShredStars);
      const guardMult = getGuardCounterMultiplier(defender);

      const effectiveAtkHp = attacker.tandemPartnerHeroId
        ? Math.min(100, Math.ceil(attacker.hp / 2))
        : attacker.hp;
      const effectiveDefHp = defender.tandemPartnerHeroId
        ? Math.min(100, Math.ceil(defender.hp / 2))
        : defender.hp;

      const defHasRoyalAegis = isProtectedByRoyalAegis(state, defender);
      const atkHasRoyalAegis = isProtectedByRoyalAegis(state, attacker);
      const galeBehind = getGaleSwoopTarget(state, attacker, attacker, defender);
      const galeSwoopActive = Boolean(
        galeBehind && BASE_DAMAGE[attacker.type][galeBehind.type] > 0
      );

      let strike1Dmg = computeRawDamage({
        baseDamage: BASE_DAMAGE[attacker.type][defender.type],
        attackerHp: effectiveAtkHp,
        defenderHp: effectiveDefHp,
        attackerOffense: effectiveAtkOff,
        defenderDefense: effectiveDefDef,
        defenderTerrainStars: defTerrainStars,
        luck: luckRoll.value,
      });
      let strike2Dmg = 0;

      // Tandem Ride-Along double attack: Mona fires an arcane follow-up strike!
      if (attacker.tandemPartnerHeroId && attacker.tandemPartnerUnitType) {
        const remHp = Math.max(0, defender.hp - strike1Dmg);
        if (remHp > 0) {
          const base2 = BASE_DAMAGE[attacker.tandemPartnerUnitType][defender.type];
          if (base2 > 0) {
            const luck2 = rollInt(state.rngState, 0, 9);
            state.rngState = luck2.nextState;
            strike2Dmg = computeRawDamage({
              baseDamage: base2,
              attackerHp: effectiveAtkHp,
              defenderHp: Math.min(100, remHp),
              attackerOffense: effectiveAtkOff,
              defenderDefense: effectiveDefDef,
              defenderTerrainStars: defTerrainStars,
              luck: luck2.value,
            });
          }
        }
      }

      if (defHasRoyalAegis) {
        strike1Dmg = Math.floor(strike1Dmg * 0.8);
        strike2Dmg = Math.floor(strike2Dmg * 0.8);
      }

      const appliedStrike1 = Math.min(defender.hp, strike1Dmg);
      const appliedStrike2 = Math.min(Math.max(0, defender.hp - appliedStrike1), strike2Dmg);
      const appliedDmg = appliedStrike1 + appliedStrike2;
      defender.hp -= appliedDmg;

      // Valor charge: attacker gains valor for damage dealt (2x under Pursuit!); defender gains valor for damage taken
      const pursuitValorMult = brokenMoraleActive ? 2 : 1;
      addValor(state, attacker.owner, (appliedDmg * 0.18 + (atkMods.inAura ? 3 : 0)) * pursuitValorMult);
      addValor(state, defender.owner, appliedDmg * 0.28);

      events.push({
        type: 'attack',
        attackerId: attacker.id,
        defenderId: defender.id,
        damage: appliedDmg,
        luck: luckRoll.value,
        attackerAura: atkMods.inAura,
        defenderAura: defMods.inAura,
        critLabel: crit?.label,
        tandemPartnerHeroId: appliedStrike2 > 0 ? attacker.tandemPartnerHeroId : undefined,
        tandemFollowUpDamage: appliedStrike2 > 0 ? appliedStrike2 : undefined,
      });
      state.log.push(
        appliedStrike2 > 0 && attacker.tandemPartnerHeroId
          ? `${HERO_DEFS[attacker.heroId!].name} (${appliedStrike1}) + ${HERO_DEFS[attacker.tandemPartnerHeroId].name} (${appliedStrike2}) dealt ${appliedDmg} Tandem 2× dmg to ${UNIT_DEFS[defender.type].name}!`
          : `${UNIT_DEFS[attacker.type].name}${crit ? ` [⚡ ${crit.label}]` : ''} dealt ${appliedDmg} dmg to ${UNIT_DEFS[defender.type].name}.`
      );

      if (defender.hp <= 0) {
        handleUnitDestruction(state, defender, events);
        if (!attacker.veteran && attacker.hp > 0) {
          attacker.veteran = true;
          state.log.push(
            `${attacker.heroId ? HERO_DEFS[attacker.heroId].name : UNIT_DEFS[attacker.type].name} earned ★ Veteran status (+10% Atk/Def)!`
          );
          events.push({
            type: 'unit_promoted',
            unitId: attacker.id,
            coord: { x: attacker.x, y: attacker.y },
          });
        }
      } else {
        // Counterattack for direct-combat units that can target the attacker
        const atkDef = UNIT_DEFS[attacker.type];
        const defDef = UNIT_DEFS[defender.type];
        const dist = manhattan(attacker, defender);
        const isDirectAttack = atkDef.minRange === 1 && atkDef.maxRange === 1 && dist === 1;
        if (isDirectAttack) {
          defender.defendedCountThisTurn = (defender.defendedCountThisTurn ?? 0) + 1;
        }
        if (
          isDirectAttack &&
          defDef.minRange === 1 &&
          defDef.maxRange === 1 &&
          BASE_DAMAGE[defender.type][attacker.type] > 0 &&
          guardMult > 0
        ) {
          const counterLuck = rollInt(state.rngState, 0, 9);
          state.rngState = counterLuck.nextState;

          const atkTerrainStars =
            TERRAIN_DEFS[state.tiles[attacker.y][attacker.x].terrain].defenseStars;

          const defCounterHp = defender.tandemPartnerHeroId
            ? Math.min(100, Math.ceil(defender.hp / 2))
            : Math.min(100, defender.hp);
          let cStrike1 = computeRawDamage({
            baseDamage: BASE_DAMAGE[defender.type][attacker.type],
            attackerHp: defCounterHp,
            defenderHp: effectiveAtkHp,
            attackerOffense: effectiveDefOff,
            defenderDefense: effectiveAtkDef,
            defenderTerrainStars: atkTerrainStars,
            luck: counterLuck.value,
          });
          let cStrike2 = 0;
          // Tandem Ride-Along double counterattack: Mona fires an arcane counter!
          if (defender.tandemPartnerHeroId && defender.tandemPartnerUnitType) {
            const remAtkHp = Math.max(0, attacker.hp - cStrike1);
            if (remAtkHp > 0) {
              const cBase2 = BASE_DAMAGE[defender.tandemPartnerUnitType][attacker.type];
              if (cBase2 > 0) {
                const cLuck2 = rollInt(state.rngState, 0, 9);
                state.rngState = cLuck2.nextState;
                cStrike2 = computeRawDamage({
                  baseDamage: cBase2,
                  attackerHp: defCounterHp,
                  defenderHp: Math.min(100, remAtkHp),
                  attackerOffense: effectiveDefOff,
                  defenderDefense: effectiveAtkDef,
                  defenderTerrainStars: atkTerrainStars,
                  luck: cLuck2.value,
                });
              }
            }
          }
          if (atkHasRoyalAegis) {
            cStrike1 = Math.floor(cStrike1 * 0.8);
            cStrike2 = Math.floor(cStrike2 * 0.8);
          }
          if (galeSwoopActive) {
            cStrike1 = Math.floor(cStrike1 * 0.5);
            cStrike2 = Math.floor(cStrike2 * 0.5);
          }
          if (guardMult < 1) {
            cStrike1 = Math.floor(cStrike1 * guardMult);
            cStrike2 = Math.floor(cStrike2 * guardMult);
          }
          const appliedC1 = Math.min(attacker.hp, cStrike1);
          const appliedC2 = Math.min(Math.max(0, attacker.hp - appliedC1), cStrike2);
          const appliedCDmg = appliedC1 + appliedC2;
          attacker.hp -= appliedCDmg;

          addValor(state, defender.owner, appliedCDmg * 0.16);
          addValor(state, attacker.owner, appliedCDmg * 0.26);

          events.push({
            type: 'counterattack',
            attackerId: defender.id,
            defenderId: attacker.id,
            damage: appliedCDmg,
            luck: counterLuck.value,
            tandemPartnerHeroId: appliedC2 > 0 ? defender.tandemPartnerHeroId : undefined,
            tandemFollowUpDamage: appliedC2 > 0 ? appliedC2 : undefined,
          });

          if (attacker.hp <= 0) {
            handleUnitDestruction(state, attacker, events);
            if (!defender.veteran && defender.hp > 0) {
              defender.veteran = true;
              state.log.push(
                `${defender.heroId ? HERO_DEFS[defender.heroId].name : UNIT_DEFS[defender.type].name} earned ★ Veteran status (+10% Atk/Def)!`
              );
              events.push({
                type: 'unit_promoted',
                unitId: defender.id,
                coord: { x: defender.x, y: defender.y },
              });
            }
          }
        }
      }

      // Patch 7.5.4 — Percy's Gale Swoop Mastery: strike the enemy directly behind the primary target!
      if (galeSwoopActive && galeBehind && attacker.hp > 0) {
        const secLuck = rollInt(state.rngState, 0, 9);
        state.rngState = secLuck.nextState;
        const secMods = getCombatModifiers(state, galeBehind.owner, galeBehind);
        const secVet = galeBehind.veteran ? VETERAN_STAT_BONUS : 0;
        const secStars =
          TERRAIN_DEFS[state.tiles[galeBehind.y][galeBehind.x].terrain].defenseStars;
        let secDmg = computeRawDamage({
          baseDamage: BASE_DAMAGE[attacker.type][galeBehind.type],
          attackerHp: effectiveAtkHp,
          defenderHp: galeBehind.tandemPartnerHeroId
            ? Math.min(100, Math.ceil(galeBehind.hp / 2))
            : galeBehind.hp,
          attackerOffense: effectiveAtkOff,
          defenderDefense: secMods.defense + secVet,
          defenderTerrainStars: secStars,
          luck: secLuck.value,
        });
        if (isProtectedByRoyalAegis(state, galeBehind)) {
          secDmg = Math.floor(secDmg * 0.8);
        }
        const appliedSec = Math.min(galeBehind.hp, secDmg);
        galeBehind.hp -= appliedSec;
        addValor(state, attacker.owner, appliedSec * 0.14);
        addValor(state, galeBehind.owner, appliedSec * 0.22);
        events.push({
          type: 'gale_swoop',
          attackerId: attacker.id,
          secondaryDefenderId: galeBehind.id,
          damage: appliedSec,
          coord: { x: galeBehind.x, y: galeBehind.y },
        });
        state.log.push(
          `Percy's Gale Swoop swept through ${UNIT_DEFS[galeBehind.type].name} behind for ${appliedSec} dmg (½ counter taken)!`
        );
        if (galeBehind.hp <= 0) {
          handleUnitDestruction(state, galeBehind, events);
          if (!attacker.veteran && attacker.hp > 0) {
            attacker.veteran = true;
            events.push({
              type: 'unit_promoted',
              unitId: attacker.id,
              coord: { x: attacker.x, y: attacker.y },
            });
          }
        }
      }

      if (attacker.hp > 0) {
        const atkPlayer = state.players[attacker.owner];
        const scoredKo = defender.hp <= 0 || Boolean(galeBehind && galeBehind.hp <= 0);
        const canBreakthrough =
          scoredKo &&
          attacker.heroId === atkPlayer.heroId &&
          atkPlayer.heroPowerActive &&
          Boolean(HERO_DEFS[atkPlayer.heroId].powerBreakthrough) &&
          !atkPlayer.heroBreakthroughUsed;
        const canRelentlessCharge =
          scoredKo &&
          attacker.heroId === 'tilly' &&
          Boolean(atkPlayer.unlockedMasteries?.includes('tilly_relentless_charge')) &&
          !atkPlayer.relentlessChargeUsed;
        if (canBreakthrough) {
          atkPlayer.heroBreakthroughUsed = true;
          attacker.acted = false;
          state.log.push(`${HERO_DEFS[atkPlayer.heroId].name} triggered ⚡ Breakthrough and can act again!`);
          events.push({
            type: 'hero_breakthrough',
            unitId: attacker.id,
            heroId: atkPlayer.heroId,
            coord: { x: attacker.x, y: attacker.y },
          });
        } else if (canRelentlessCharge) {
          atkPlayer.relentlessChargeUsed = true;
          attacker.acted = false;
          const label = attacker.tandemPartnerHeroId
            ? `Tilly & ${HERO_DEFS[attacker.tandemPartnerHeroId].name}`
            : 'Tilly';
          state.log.push(`${label} triggered ⚡ Relentless Charge and can move & attack again!`);
          events.push({
            type: 'relentless_charge',
            unitId: attacker.id,
            heroId: 'tilly',
            coord: { x: attacker.x, y: attacker.y },
          });
        } else {
          attacker.acted = true;
        }
      }

      checkRoutVictory(state, events);
      break;
    }

    case 'MOVE_AND_ATTACK_GATE': {
      const attacker = state.units.find((u) => u.id === action.unitId);
      if (!attacker || attacker.owner !== activeRealm || attacker.acted) {
        throw new Error(`Invalid attacker for gate attack: ${action.unitId}`);
      }
      const gateTile = state.tiles[action.gateCoord.y]?.[action.gateCoord.x];
      if (!gateTile || gateTile.terrain !== 'gate' || gateTile.owner === activeRealm) {
        throw new Error('Target tile is not an enemy Castle Gate');
      }
      if (!canUnitAttackCoord(attacker, action.to, action.gateCoord)) {
        throw new Error('Castle Gate is out of range');
      }

      moveUnitInternal(state, attacker, action.to, events);

      const dmg = computeGateDamage(state, attacker, attacker);
      const currentHp = gateTile.gateHp ?? 100;
      const nextHp = Math.max(0, currentHp - dmg);
      gateTile.gateHp = nextHp;

      addValor(state, attacker.owner, Math.min(currentHp, dmg) * 0.15);

      events.push({
        type: 'gate_attack',
        attackerId: attacker.id,
        gateCoord: action.gateCoord,
        damage: Math.min(currentHp, dmg),
        remainingHp: nextHp,
      });

      if (nextHp <= 0) {
        gateTile.terrain = 'road';
        gateTile.owner = undefined;
        gateTile.gateHp = undefined;
        state.log.push(`${UNIT_DEFS[attacker.type].name} breached the Castle Gate!`);
        events.push({ type: 'gate_breached', gateCoord: action.gateCoord });
      } else {
        state.log.push(
          `${UNIT_DEFS[attacker.type].name} struck the Castle Gate (${nextHp} HP left).`
        );
      }

      const atkPlayer = state.players[attacker.owner];
      const canGateBreakthrough =
        nextHp <= 0 &&
        attacker.heroId === atkPlayer.heroId &&
        atkPlayer.heroPowerActive &&
        Boolean(HERO_DEFS[atkPlayer.heroId].powerBreakthrough) &&
        !atkPlayer.heroBreakthroughUsed;
      if (canGateBreakthrough) {
        atkPlayer.heroBreakthroughUsed = true;
        attacker.acted = false;
        state.log.push(`${HERO_DEFS[atkPlayer.heroId].name} breached the gate with ⚡ Breakthrough and can act again!`);
        events.push({
          type: 'hero_breakthrough',
          unitId: attacker.id,
          heroId: atkPlayer.heroId,
          coord: { x: attacker.x, y: attacker.y },
        });
      } else {
        attacker.acted = true;
      }
      break;
    }

    case 'MOVE_AND_HEAL': {
      const healer = state.units.find((u) => u.id === action.unitId);
      if (!healer || healer.owner !== activeRealm || healer.acted || healer.type !== 'sun_cleric') {
        throw new Error(`Invalid Sun Cleric for MOVE_AND_HEAL: ${action.unitId}`);
      }
      moveUnitInternal(state, healer, action.to, events);
      const target = state.units.find((u) => u.id === action.targetUnitId);
      const targetMaxHp = target?.tandemPartnerHeroId ? 200 : 100;
      if (!target || target.owner !== activeRealm || target.id === healer.id || target.hp >= targetMaxHp) {
        throw new Error(`Invalid heal target: ${action.targetUnitId}`);
      }
      if (manhattan(healer, target) !== 1) {
        throw new Error(`Heal target ${target.id} is not adjacent to ${healer.id}`);
      }
      const bonusHeal = state.players[activeRealm].activeRelicId === 'healers_satchel' ? 10 : 0;
      const healAmount = Math.min(50 + bonusHeal, targetMaxHp - target.hp);
      target.hp += healAmount;
      healer.acted = true;
      addValor(state, activeRealm, 7);
      state.log.push(
        `Sun Cleric mended ${UNIT_DEFS[target.type].name} (+${Math.ceil(healAmount / 10)} HP, +7 Valor)!`
      );
      events.push({
        type: 'unit_healed',
        healerId: healer.id,
        targetId: target.id,
        amount: healAmount,
        coord: { x: target.x, y: target.y },
      });
      break;
    }

    case 'MOVE_AND_CAPTURE': {
      const unit = state.units.find((u) => u.id === action.unitId);
      if (!unit || unit.owner !== activeRealm || unit.acted) {
        throw new Error(`Invalid unit for capture: ${action.unitId}`);
      }
      if (!UNIT_DEFS[unit.type].canCapture) {
        throw new Error(`${unit.type} cannot capture properties`);
      }

      moveUnitInternal(state, unit, action.to, events);

      const tile = state.tiles[unit.y][unit.x];
      const terrainDef = TERRAIN_DEFS[tile.terrain];
      if (!terrainDef.capturable || tile.owner === activeRealm) {
        throw new Error('Target tile is not capturable');
      }

      const prevPoints = tile.capturePoints ?? MAX_CAPTURE_POINTS;
      const nextPoints = Math.max(0, prevPoints - displayedHp(unit.hp));
      tile.capturePoints = nextPoints;
      unit.acted = true;

      if (nextPoints <= 0) {
        tile.owner = activeRealm;
        tile.capturePoints = MAX_CAPTURE_POINTS;
        addValor(state, activeRealm, 8);
        state.log.push(
          `${state.players[activeRealm].name} captured ${terrainDef.name} at (${tile.x},${tile.y})!`
        );
        events.push({
          type: 'property_captured',
          coord: { x: tile.x, y: tile.y },
          newOwner: activeRealm,
          terrain: tile.terrain,
        });

        if (tile.terrain === 'citadel') {
          state.winner = activeRealm;
          state.winReason = 'Enemy Citadel captured!';
          state.log.push(`${state.players[activeRealm].name} wins: ${state.winReason}`);
          events.push({ type: 'victory', winner: activeRealm, reason: state.winReason });
        }
      } else {
        events.push({
          type: 'capture_progress',
          unitId: unit.id,
          coord: { x: tile.x, y: tile.y },
          remainingPoints: nextPoints,
        });
      }
      break;
    }

    case 'ACTIVATE_HERO_POWER': {
      if (!canActivateHeroPower(state, activeRealm)) {
        throw new Error('Hero Power cannot be activated right now');
      }
      const player = state.players[activeRealm];
      const hero = getRealmHero(state, activeRealm)!;
      const heroDef = HERO_DEFS[player.heroId];

      player.valor = 0;
      player.heroPowerActive = true;
      player.heroBreakthroughUsed = false;

      const resonant = hasSisterResonance(state, activeRealm);
      const affectedUnitIds: string[] = [];
      const damagedEnemyIds: string[] = [];
      const relicBonus = player.activeRelicId === 'healers_satchel' ? 10 : 0;

      for (const u of state.units) {
        if (u.owner === activeRealm) {
          affectedUnitIds.push(u.id);
          const dist = manhattan(hero, u);
          const uMaxHp = u.tandemPartnerHeroId ? 200 : 100;
          if (heroDef.powerHealAmount > 0 && dist <= heroDef.powerHealRadius) {
            // 2× Sister Resonance: double heal on Lead & any allied Sister within her Command Aura!
            const isResonantSister =
              resonant && Boolean(u.heroId) && dist <= heroDef.auraRadius;
            const healAmt =
              (isResonantSister ? heroDef.powerHealAmount * 2 : heroDef.powerHealAmount) +
              relicBonus;
            u.hp = Math.min(uMaxHp, u.hp + healAmt);
          } else if ((heroDef.powerGlobalHealAmount ?? 0) > 0) {
            u.hp = Math.min(uMaxHp, u.hp + (heroDef.powerGlobalHealAmount ?? 0) + relicBonus);
          }
          // Kael Overclock Forge: repair allied constructs & siege engines
          if (
            heroDef.powerRepairSiegeAmount &&
            (u.type === 'war_golem' || u.type === 'ballista' || u.type === 'trebuchet')
          ) {
            u.hp = Math.min(100, u.hp + heroDef.powerRepairSiegeAmount);
          }
        } else if (heroDef.powerAoEDamage && heroDef.powerAoERadius) {
          // Signature non-lethal AoE strike (Mona Starfall, Percy Gale Gust, Vespera Maelstrom, Malakor Drain)
          const dist = manhattan(hero, u);
          if (dist <= heroDef.powerAoERadius) {
            const uDef = UNIT_DEFS[u.type];
            const bonus =
              heroDef.powerAoEBonusVsAirOrRanged &&
              (uDef.domain === 'air' || uDef.maxRange > 1)
                ? heroDef.powerAoEBonusVsAirOrRanged
                : 0;
            const dmg = heroDef.powerAoEDamage + bonus;
            const prevHp = u.hp;
            u.hp = Math.max(10, u.hp - dmg);
            if (u.hp < prevHp) {
              damagedEnemyIds.push(u.id);
            }
          }
        }
      }

      if (heroDef.powerDrainHeal && damagedEnemyIds.length > 0) {
        hero.hp = Math.min(100, hero.hp + damagedEnemyIds.length * 10);
      }

      const aoeNote =
        damagedEnemyIds.length > 0
          ? ` (${damagedEnemyIds.length} ${damagedEnemyIds.length === 1 ? 'enemy' : 'enemies'} struck!)`
          : '';
      state.log.push(
        resonant
          ? `${heroDef.name} unleashed ${heroDef.powerName} with ★ 2× Sister Resonance!${aoeNote}`
          : `${heroDef.name} unleashed ${heroDef.powerName}!${aoeNote}`
      );
      events.push({
        type: 'hero_power',
        heroId: heroDef.id,
        realm: activeRealm,
        powerName: heroDef.powerName,
        affectedUnitIds,
        damagedEnemyIds: damagedEnemyIds.length > 0 ? damagedEnemyIds : undefined,
      });
      break;
    }

    case 'MOUNT_TANDEM': {
      const rider = state.units.find((u) => u.id === action.unitId);
      const carrier = state.units.find((u) => u.id === action.carrierId);
      if (
        !rider ||
        !carrier ||
        rider.owner !== activeRealm ||
        carrier.owner !== activeRealm ||
        rider.acted ||
        rider.heroId !== 'mona' ||
        !carrier.heroId ||
        carrier.tandemPartnerHeroId
      ) {
        throw new Error(`Invalid MOUNT_TANDEM: ${action.unitId} -> ${action.carrierId}`);
      }
      if (!state.players[activeRealm].unlockedMasteries?.includes('mona_ride_along')) {
        throw new Error('Mona Arcane Ride-Along mastery is not unlocked');
      }
      const reachable = computeReachableTiles(state, rider);
      if (!reachable.costByKey.has(`${carrier.x},${carrier.y}`)) {
        throw new Error(`Carrier ${carrier.id} out of reach for Mona`);
      }

      resetTileCaptureIfNeeded(state, { x: rider.x, y: rider.y });
      const combinedHp = Math.min(200, carrier.hp + rider.hp);
      carrier.hp = combinedHp;
      carrier.tandemPartnerHeroId = rider.heroId;
      carrier.tandemPartnerUnitType = rider.type;
      if (rider.veteran) carrier.veteran = true;
      state.units = state.units.filter((u) => u.id !== rider.id);

      state.log.push(
        `Mona mounted up with ${HERO_DEFS[carrier.heroId].name} (${combinedHp} HP · Double Strike & Aura Overlap)!`
      );
      events.push({
        type: 'tandem_mounted',
        riderHeroId: rider.heroId,
        carrierId: carrier.id,
        coord: { x: carrier.x, y: carrier.y },
        combinedHp,
      });
      break;
    }

    case 'DISMOUNT_TANDEM': {
      const carrier = state.units.find((u) => u.id === action.unitId);
      if (
        !carrier ||
        carrier.owner !== activeRealm ||
        carrier.acted ||
        !carrier.tandemPartnerHeroId ||
        !carrier.tandemPartnerUnitType
      ) {
        throw new Error(`Invalid DISMOUNT_TANDEM: ${action.unitId}`);
      }
      moveUnitInternal(state, carrier, action.to, events);
      const dismountTile = state.tiles[action.dismountTo.y]?.[action.dismountTo.x];
      if (
        !dismountTile ||
        manhattan(carrier, action.dismountTo) !== 1 ||
        TERRAIN_DEFS[dismountTile.terrain].moveCost.foot === null ||
        getUnitAt(state, action.dismountTo.x, action.dismountTo.y)
      ) {
        throw new Error(`Invalid dismount tile (${action.dismountTo.x},${action.dismountTo.y})`);
      }

      // Split remaining HP equally between both Sisters!
      const monaHp = Math.max(1, Math.min(100, Math.floor(carrier.hp / 2)));
      const carrierHp = Math.max(1, Math.min(100, carrier.hp - monaHp));
      const riderHeroId = carrier.tandemPartnerHeroId;
      const riderUnitType = carrier.tandemPartnerUnitType;

      carrier.hp = carrierHp;
      carrier.tandemPartnerHeroId = undefined;
      carrier.tandemPartnerUnitType = undefined;
      carrier.acted = true;

      const monaUnit: Unit = {
        id: `${activeRealm}-hero-mona-${state.nextUnitSeq++}`,
        type: riderUnitType,
        owner: activeRealm,
        x: action.dismountTo.x,
        y: action.dismountTo.y,
        hp: monaHp,
        acted: true,
        heroId: riderHeroId,
        veteran: carrier.veteran,
      };
      state.units.push(monaUnit);

      state.log.push(
        `${HERO_DEFS[riderHeroId].name} dismounted from ${HERO_DEFS[carrier.heroId!].name} (${carrierHp} / ${monaHp} HP split).`
      );
      events.push({
        type: 'tandem_dismounted',
        riderHeroId,
        carrierId: carrier.id,
        dismountTo: action.dismountTo,
        splitHp: monaHp,
      });
      break;
    }

    case 'LOAD_INTO_TRANSPORT': {
      const unit = state.units.find((u) => u.id === action.unitId);
      const transport = state.units.find((u) => u.id === action.transportId);
      if (!unit || unit.owner !== activeRealm || unit.acted) {
        throw new Error(`Invalid unit to load: ${action.unitId}`);
      }
      if (!transport || !canBoardTransport(unit, transport)) {
        throw new Error(`Unit ${action.unitId} cannot board transport ${action.transportId}`);
      }
      const reachable = computeReachableTiles(state, unit);
      if (!reachable.costByKey.has(coordKey(transport))) {
        throw new Error(`Transport ${transport.id} is out of movement range`);
      }
      const path = reconstructPath(reachable, transport) ?? [{ x: unit.x, y: unit.y }, { x: transport.x, y: transport.y }];
      resetTileCaptureIfNeeded(state, { x: unit.x, y: unit.y });
      state.units = state.units.filter((u) => u.id !== unit.id);
      unit.x = transport.x;
      unit.y = transport.y;
      unit.acted = true;
      transport.cargo = [...(transport.cargo ?? []), unit];

      state.log.push(`${UNIT_DEFS[unit.type].name} boarded ${UNIT_DEFS[transport.type].name}.`);
      events.push({ type: 'move', unitId: unit.id, path });
      events.push({
        type: 'unit_loaded',
        unitId: unit.id,
        transportId: transport.id,
        coord: { x: transport.x, y: transport.y },
      });
      break;
    }

    case 'MOVE_AND_UNLOAD': {
      const transport = state.units.find((u) => u.id === action.unitId);
      if (!transport || transport.owner !== activeRealm || transport.acted) {
        throw new Error(`Invalid transport for unload: ${action.unitId}`);
      }
      const cargoUnit = transport.cargo?.find((c) => c.id === action.cargoUnitId);
      if (!cargoUnit) {
        throw new Error(`Cargo unit ${action.cargoUnitId} not found in ${transport.id}`);
      }

      moveUnitInternal(state, transport, action.to, events);

      const validUnload = getUnloadableTiles(state, transport, action.to, cargoUnit);
      if (!validUnload.some((c) => c.x === action.unloadTo.x && c.y === action.unloadTo.y)) {
        throw new Error(`Illegal unload destination (${action.unloadTo.x},${action.unloadTo.y})`);
      }

      transport.cargo = (transport.cargo ?? []).filter((c) => c.id !== cargoUnit.id);
      cargoUnit.x = action.unloadTo.x;
      cargoUnit.y = action.unloadTo.y;
      cargoUnit.acted = true;
      state.units.push(cargoUnit);
      transport.acted = true;

      state.log.push(
        `${UNIT_DEFS[transport.type].name} unloaded ${UNIT_DEFS[cargoUnit.type].name}.`
      );
      events.push({
        type: 'unit_unloaded',
        transportId: transport.id,
        cargoUnitId: cargoUnit.id,
        to: action.unloadTo,
      });
      break;
    }

    case 'MERGE_UNITS': {
      const mover = state.units.find((u) => u.id === action.unitId);
      const target = state.units.find((u) => u.id === action.targetUnitId);
      if (!mover || mover.owner !== activeRealm || mover.acted) {
        throw new Error(`Invalid unit for MERGE_UNITS: ${action.unitId}`);
      }
      if (!target || !canMergeUnits(mover, target)) {
        throw new Error(`Cannot merge ${action.unitId} into ${action.targetUnitId}`);
      }
      const reachable = computeReachableTiles(state, mover);
      const path = reconstructPath(reachable, target);
      if (!path) {
        throw new Error(`Merge target ${target.id} out of movement range`);
      }

      resetTileCaptureIfNeeded(state, { x: mover.x, y: mover.y });
      const totalHp = mover.hp + target.hp;
      const newHp = Math.min(100, totalHp);
      const overflow = Math.max(0, totalHp - 100);
      const unitCost = UNIT_DEFS[mover.type].cost;
      const refundGold = overflow > 0 ? Math.floor((overflow / 100) * unitCost) : 0;

      target.hp = newHp;
      target.acted = true;
      if (mover.veteran) target.veteran = true;
      if (refundGold > 0) {
        state.players[activeRealm].gold += refundGold;
      }
      state.units = state.units.filter((u) => u.id !== mover.id);

      const name = UNIT_DEFS[mover.type].name;
      state.log.push(
        `${state.players[activeRealm].name} merged ${name} (${newHp} HP${refundGold > 0 ? `, +${refundGold}G refund` : ''}).`
      );
      events.push({ type: 'move', unitId: mover.id, path });
      events.push({
        type: 'unit_merged',
        moverId: mover.id,
        targetId: target.id,
        coord: { x: target.x, y: target.y },
        newHp,
        refundGold,
      });
      break;
    }

    case 'RECRUIT': {
      const { barracksCoord, unitType } = action;
      const tile = state.tiles[barracksCoord.y]?.[barracksCoord.x];
      const terrainDef = tile ? TERRAIN_DEFS[tile.terrain] : undefined;
      if (!tile || !terrainDef?.recruitsDomain || tile.owner !== activeRealm) {
        throw new Error('Selected tile is not an allied recruitment building');
      }
      if (getUnitAt(state, barracksCoord.x, barracksCoord.y)) {
        throw new Error('Recruitment tile is occupied');
      }
      const def = UNIT_DEFS[unitType];
      if (!def.recruitable || def.domain !== terrainDef.recruitsDomain) {
        throw new Error(`${unitType} cannot be recruited at ${terrainDef.name}`);
      }
      const player = state.players[activeRealm];
      if (player.gold < def.cost) {
        throw new Error('Not enough gold');
      }

      player.gold -= def.cost;
      const newUnit: Unit = {
        id: `${activeRealm}-${unitType}-${state.nextUnitSeq++}`,
        type: unitType,
        owner: activeRealm,
        x: barracksCoord.x,
        y: barracksCoord.y,
        hp: 100,
        acted: true,
      };
      state.units.push(newUnit);
      state.log.push(`${player.name} recruited ${def.name} (-${def.cost}G).`);
      events.push({
        type: 'recruit',
        unitId: newUnit.id,
        unitType,
        coord: barracksCoord,
        cost: def.cost,
      });
      break;
    }

    case 'RESUMMON_HERO': {
      if (!canResummonHero(state, activeRealm)) {
        throw new Error('Cannot re-summon Hero right now');
      }
      const player = state.players[activeRealm];
      const heroDef = HERO_DEFS[player.heroId];
      const citadel = getRealmCitadel(state, activeRealm)!;

      player.gold -= heroDef.resummonCost;
      const heroUnit: Unit = {
        id: `${activeRealm}-hero-${state.nextUnitSeq++}`,
        type: heroDef.unitType,
        owner: activeRealm,
        x: citadel.x,
        y: citadel.y,
        hp: 100,
        acted: true,
        heroId: heroDef.id,
      };
      state.units.push(heroUnit);
      state.log.push(`${heroDef.name} returned to the battlefield!`);
      events.push({
        type: 'resummon_hero',
        unitId: heroUnit.id,
        heroId: heroDef.id,
        coord: citadel,
      });
      break;
    }

    case 'END_TURN': {
      const currentIdx = state.turnOrder.indexOf(activeRealm);
      const nextIdx = (currentIdx + 1) % state.turnOrder.length;
      const nextRealm = state.turnOrder[nextIdx];
      if (nextIdx === 0) {
        state.turn += 1;
      }
      state.activeRealm = nextRealm;

      const nextPlayer = state.players[nextRealm];
      nextPlayer.heroPowerActive = false;
      nextPlayer.heroBreakthroughUsed = false;
      nextPlayer.relentlessChargeUsed = false;
      if (nextPlayer.heroCooldown > 0) {
        nextPlayer.heroCooldown -= 1;
      }

      // Automatic 1-turn Hero Respawn: if Lead Hero is off-field and cooldown hit 0,
      // return them at full HP onto the Citadel (or nearest open passable tile) for free!
      if (nextPlayer.heroCooldown === 0 && !getRealmHero(state, nextRealm)) {
        const citadel = getRealmCitadel(state, nextRealm);
        if (citadel) {
          const heroDef = HERO_DEFS[nextPlayer.heroId];
          const moveType = UNIT_DEFS[heroDef.unitType].moveType;
          let spawnCoord: Coord | null = null;
          outerSpawn: for (let r = 0; r <= 3; r++) {
            for (let dy = -r; dy <= r; dy++) {
              for (let dx = -r; dx <= r; dx++) {
                if (Math.abs(dx) + Math.abs(dy) !== r) continue;
                const sx = citadel.x + dx;
                const sy = citadel.y + dy;
                const t = state.tiles[sy]?.[sx];
                if (!t) continue;
                if (TERRAIN_DEFS[t.terrain].moveCost[moveType] === null) continue;
                if (getUnitAt(state, sx, sy)) continue;
                spawnCoord = { x: sx, y: sy };
                break outerSpawn;
              }
            }
          }
          if (spawnCoord) {
            const heroUnit: Unit = {
              id: `${nextRealm}-hero-${state.nextUnitSeq++}`,
              type: heroDef.unitType,
              owner: nextRealm,
              x: spawnCoord.x,
              y: spawnCoord.y,
              hp: 100,
              acted: false,
              heroId: heroDef.id,
            };
            state.units.push(heroUnit);
            state.log.push(`${heroDef.name} returned to the battlefield!`);
            events.push({
              type: 'resummon_hero',
              unitId: heroUnit.id,
              heroId: heroDef.id,
              coord: spawnCoord,
            });
          }
        }
      }

      // Collect gold income from owned properties
      let income = 0;
      for (let y = 0; y < state.height; y++) {
        for (let x = 0; x < state.width; x++) {
          const tile = state.tiles[y][x];
          if (tile.owner === nextRealm) {
            income += TERRAIN_DEFS[tile.terrain].income;
          }
        }
      }
      nextPlayer.gold += income;

      // Grant turn-start Valor from owned Sun Shrines
      const shrines = getShrineBonuses(state, nextRealm);
      if (shrines.valorPerTurn > 0) {
        addValor(state, nextRealm, shrines.valorPerTurn);
      }

      // Refresh units & heal units standing on matching allied properties or owned Sun Shrines
      const healedUnitIds: string[] = [];
      for (const u of state.units) {
        u.defendedCountThisTurn = 0;
        if (u.owner === nextRealm) {
          u.acted = false;
          const tile = state.tiles[u.y][u.x];
          const healsDomain = TERRAIN_DEFS[tile.terrain].healsDomain;
          const maxUnitHp = u.tandemPartnerHeroId ? 200 : 100;
          if (tile.owner === nextRealm && tile.terrain === 'sun_shrine' && u.hp < maxUnitHp) {
            u.hp = Math.min(maxUnitHp, u.hp + 20);
            healedUnitIds.push(u.id);
          } else if (
            tile.owner === nextRealm &&
            healsDomain === UNIT_DEFS[u.type].domain &&
            u.hp < maxUnitHp
          ) {
            const maxPropertyHeal = nextPlayer.activeRelicId === 'masonry_charter' ? 30 : 20;
            const healPts = Math.min(maxPropertyHeal, maxUnitHp - u.hp);
            const unitCost = UNIT_DEFS[u.type].cost || 4000;
            const repairCost = Math.floor(unitCost * (healPts / 100) * 0.5);
            if (nextPlayer.gold >= repairCost) {
              nextPlayer.gold -= repairCost;
              u.hp += healPts;
              healedUnitIds.push(u.id);
            }
          }
          // Free turn-start heal from Sunlit Bastion (Wren+Mona) or Crown of Four Mega-Aura!
          if (u.hp < maxUnitHp) {
            const bond = getActiveBondAt(state, nextRealm, u);
            if (bond && bond.turnHeal > 0) {
              u.hp = Math.min(maxUnitHp, u.hp + bond.turnHeal);
              if (!healedUnitIds.includes(u.id)) healedUnitIds.push(u.id);
            }
            // Patch 7.5.4 — Wren's Royal Aegis Mastery: adjacent allies passively heal +2 HP/turn
            if (isProtectedByRoyalAegis(state, u) && u.hp < maxUnitHp) {
              u.hp = Math.min(maxUnitHp, u.hp + 20);
              if (!healedUnitIds.includes(u.id)) healedUnitIds.push(u.id);
            }
          }
          // Phase 8.5 — Cursed Bog mire attrition (-10 HP at turn start for non-air units,
          // negated by adjacent allied Sun Cleric or Wren's Royal Aegis; never drops below 1 HP)
          if (tile.terrain === 'cursed_bog' && UNIT_DEFS[u.type].domain === 'land') {
            const hasSunClericWard = state.units.some(
              (ally) =>
                ally.owner === nextRealm &&
                ally.type === 'sun_cleric' &&
                manhattan(ally, u) <= 1
            );
            if (!hasSunClericWard && !isProtectedByRoyalAegis(state, u) && u.hp > 1) {
              u.hp = Math.max(1, u.hp - 10);
            }
          }
        }
      }

      state.log.push(`Turn ${state.turn}: ${nextPlayer.name} (+${income}G).`);
      events.push({
        type: 'turn_start',
        turn: state.turn,
        realm: nextRealm,
        income,
        healedUnitIds,
      });
      break;
    }
  }

  return { state, events };
}
