import { UNIT_DEFS } from '@/data/units';
import type {
  ActionEvent,
  Coord,
  GameState,
  HeroId,
  RealmId,
  SisterMasteryId,
  Unit,
  UnitTypeId,
} from '@/engine/types';
import type { AiDifficulty } from '@/ai/profiles';
import type { MapId } from '@/data/maps';

export type PortraitId = HeroId | 'scout' | 'sage';
export type PortraitExpression =
  | 'neutral'
  | 'determined'
  | 'surprised'
  | 'smug'
  | 'smiling'
  | 'worried';

export interface DialogueLine {
  speaker: string;
  portraitId: PortraitId;
  side: 'left' | 'right';
  expression: PortraitExpression;
  text: string;
}

export type TriggerCondition =
  | { type: 'turn_start'; turn: number; realm: RealmId }
  | { type: 'gate_breached' }
  | { type: 'property_captured'; realm: RealmId; coord?: Coord }
  | { type: 'hero_defeated'; realm: RealmId }
  | { type: 'unit_destroyed'; unitId: string; maxTurn?: number }
  | { type: 'unit_reached'; realm: RealmId; coord: Coord };

export type TriggerEffect =
  | { type: 'dialogue'; lines: DialogueLine[] }
  | {
      type: 'spawn_units';
      units: Array<{ type: UnitTypeId; owner: RealmId; x: number; y: number }>;
    }
  | { type: 'unlock_secret'; missionId: string };

export interface MissionTrigger {
  id: string;
  once: boolean;
  condition: TriggerCondition;
  effects: TriggerEffect[];
}

export type MissionObjective =
  | { type: 'capture_or_rout'; summary: string }
  | { type: 'survive_turns'; targetTurns: number; summary: string }
  | { type: 'slay_hero'; targetRealm: RealmId; summary: string }
  | { type: 'breach_all_gates'; summary: string }
  | { type: 'capture_shrines'; targetCount: number; summary: string };

export interface MissionDef {
  id: string;
  act: 1 | 2 | 3;
  branch?: 'shared' | 'vanguard' | 'bulwark';
  number: number;
  title: string;
  subtitle: string;
  mapId: MapId;
  /** Percentage coordinates (0..100) on the Campaign Realm Map */
  realmMapPos: { x: number; y: number };
  solariaHero: HeroId;
  ironholdHero: HeroId;
  allowHeroChoice?: boolean;
  difficulty: AiDifficulty;
  objective: MissionObjective;
  parTurns: number;
  introDialogue: DialogueLine[];
  victoryDialogue: DialogueLine[];
  triggers: MissionTrigger[];
  requiresMissionId?: string;
  /** Marks a hidden Act Secret Mission unlocked via an in-battle secret clue */
  isSecret?: boolean;
  /** Permanent Sister Mastery unlocked upon clearing this Secret Mission (and active during it!) */
  unlocksMastery?: SisterMasteryId;
  /** Short in-battle coach banner explaining the Mastery introduced in this Secret Mission */
  masteryCoachTip?: string;
  /** Optional glowing Clue Tile coordinate highlighted on the battlefield to telegraph a secret */
  clueTile?: Coord;
}

export type MissionRank = 'S' | 'A' | 'B' | 'C';

export interface MissionGrade {
  rank: MissionRank;
  speedScore: number;
  powerScore: number;
  techniqueScore: number;
  totalScore: number;
  turnsTaken: number;
}

export interface MissionStats {
  enemiesDefeated: number;
  alliesLost: number;
}

/**
 * Pure mission trigger evaluator.
 * Inspects ActionEvents from the last action, mutates a cloned GameState only if reinforcements spawn,
 * and returns queued dialogue lines + newly fired trigger IDs.
 */
export function evaluateMissionTriggers(
  state: GameState,
  mission: MissionDef,
  events: ActionEvent[],
  firedTriggerIds: string[]
): {
  state: GameState;
  dialogue: DialogueLine[];
  firedTriggerIds: string[];
  unlockedSecretIds: string[];
} {
  let nextState = state;
  const firedSet = new Set(firedTriggerIds);
  const queuedDialogue: DialogueLine[] = [];
  const unlockedSecretIds: string[] = [];

  for (const trigger of mission.triggers) {
    if (trigger.once && firedSet.has(trigger.id)) continue;

    let matched = false;
    const c = trigger.condition;
    if (c.type === 'turn_start') {
      matched = events.some(
        (e) => e.type === 'turn_start' && e.turn === c.turn && e.realm === c.realm
      );
    } else if (c.type === 'gate_breached') {
      matched = events.some((e) => e.type === 'gate_breached');
    } else if (c.type === 'property_captured') {
      matched = events.some(
        (e) =>
          e.type === 'property_captured' &&
          e.newOwner === c.realm &&
          (!c.coord || (e.coord.x === c.coord.x && e.coord.y === c.coord.y))
      );
    } else if (c.type === 'hero_defeated') {
      matched = events.some((e) => e.type === 'hero_retreated' && e.realm === c.realm);
    } else if (c.type === 'unit_destroyed') {
      matched =
        (c.maxTurn === undefined || nextState.turn <= c.maxTurn) &&
        events.some((e) => e.type === 'unit_destroyed' && e.unitId === c.unitId);
    } else if (c.type === 'unit_reached') {
      matched = events.some((e) => {
        if (e.type !== 'move' || e.path.length === 0) return false;
        const dest = e.path[e.path.length - 1];
        if (dest.x !== c.coord.x || dest.y !== c.coord.y) return false;
        const unit = nextState.units.find((u) => u.id === e.unitId);
        return Boolean(unit && unit.owner === c.realm);
      });
    }

    if (!matched) continue;
    firedSet.add(trigger.id);

    for (const eff of trigger.effects) {
      if (eff.type === 'dialogue') {
        queuedDialogue.push(...eff.lines);
      } else if (eff.type === 'unlock_secret') {
        unlockedSecretIds.push(eff.missionId);
      } else if (eff.type === 'spawn_units') {
        const clonedUnits: Unit[] = nextState.units.map((u) => ({
          ...u,
          cargo: u.cargo ? u.cargo.map((cu) => ({ ...cu })) : undefined,
        }));
        let seq = nextState.nextUnitSeq;
        const newLog = [...nextState.log];

        for (const sp of eff.units) {
          const occupied = clonedUnits.some((u) => u.x === sp.x && u.y === sp.y);
          if (!occupied) {
            clonedUnits.push({
              id: `${sp.owner}-reinf-${seq++}`,
              type: sp.type,
              owner: sp.owner,
              x: sp.x,
              y: sp.y,
              hp: 100,
              acted: false,
            });
            newLog.push(
              `Reinforcements arrived: ${UNIT_DEFS[sp.type].name} at (${sp.x},${sp.y})!`
            );
          }
        }
        nextState = {
          ...nextState,
          units: clonedUnits,
          nextUnitSeq: seq,
          log: newLog,
        };
      }
    }
  }

  // Check custom mission objectives (survive_turns / slay_hero)
  if (!nextState.winner) {
    if (
      mission.objective.type === 'survive_turns' &&
      nextState.turn >= mission.objective.targetTurns &&
      nextState.activeRealm === 'solaria'
    ) {
      nextState = {
        ...nextState,
        winner: 'solaria',
        winReason: `Survived ${mission.objective.targetTurns} turns!`,
      };
    } else if (
      mission.objective.type === 'slay_hero' &&
      events.some(
        (e) =>
          e.type === 'hero_retreated' &&
          e.realm === (mission.objective as { targetRealm: RealmId }).targetRealm
      )
    ) {
      nextState = {
        ...nextState,
        winner: 'solaria',
        winReason: 'Enemy Commander defeated!',
      };
    } else if (
      mission.objective.type === 'breach_all_gates' &&
      events.some((e) => e.type === 'gate_breached')
    ) {
      let remainingGates = 0;
      for (let y = 0; y < nextState.height; y++) {
        for (let x = 0; x < nextState.width; x++) {
          const t = nextState.tiles[y][x];
          if (t.terrain === 'gate' && t.owner === 'ironhold' && (t.gateHp ?? 0) > 0) {
            remainingGates += 1;
          }
        }
      }
      if (remainingGates === 0) {
        nextState = {
          ...nextState,
          winner: 'solaria',
          winReason: 'All Ironhold Castle Gates shattered!',
        };
      }
    } else if (mission.objective.type === 'capture_shrines') {
      let heldShrines = 0;
      for (let y = 0; y < nextState.height; y++) {
        for (let x = 0; x < nextState.width; x++) {
          const t = nextState.tiles[y][x];
          if (
            t.owner === 'solaria' &&
            (t.terrain === 'war_shrine' ||
              t.terrain === 'aegis_shrine' ||
              t.terrain === 'sun_shrine')
          ) {
            heldShrines += 1;
          }
        }
      }
      if (heldShrines >= mission.objective.targetCount) {
        nextState = {
          ...nextState,
          winner: 'solaria',
          winReason: `Seized ${mission.objective.targetCount} Sacred Shrines!`,
        };
      }
    }
  }

  return {
    state: nextState,
    dialogue: queuedDialogue,
    firedTriggerIds: Array.from(firedSet),
    unlockedSecretIds,
  };
}

/**
 * Returns a compact live progress badge string for non-standard campaign objectives.
 */
export function getObjectiveProgressLabel(
  state: GameState,
  objective: MissionObjective
): string | null {
  if (objective.type === 'survive_turns') {
    return `🛡 Hold: Turn ${Math.min(state.turn, objective.targetTurns)}/${objective.targetTurns}`;
  }
  if (objective.type === 'slay_hero') {
    return `⚔ Target: Enemy Boss`;
  }
  if (objective.type === 'breach_all_gates') {
    let remaining = 0;
    for (let y = 0; y < state.height; y++) {
      for (let x = 0; x < state.width; x++) {
        const t = state.tiles[y][x];
        if (t.terrain === 'gate' && t.owner === 'ironhold' && (t.gateHp ?? 0) > 0) {
          remaining += 1;
        }
      }
    }
    return `⛏ Gates Left: ${remaining}`;
  }
  if (objective.type === 'capture_shrines') {
    let held = 0;
    for (let y = 0; y < state.height; y++) {
      for (let x = 0; x < state.width; x++) {
        const t = state.tiles[y][x];
        if (
          t.owner === 'solaria' &&
          (t.terrain === 'war_shrine' ||
            t.terrain === 'aegis_shrine' ||
            t.terrain === 'sun_shrine')
        ) {
          held += 1;
        }
      }
    }
    return `⛩ Shrines: ${held}/${objective.targetCount}`;
  }
  return null;
}

/**
 * Classic S / A / B / C mission grading based on Speed, Power, and Technique (max 300 pts).
 */
export function computeMissionGrade(
  turnsTaken: number,
  parTurns: number,
  stats: MissionStats
): MissionGrade {
  const overPar = Math.max(0, turnsTaken - parTurns);
  const speedScore = Math.max(20, Math.min(100, 100 - overPar * 10));
  const powerScore = Math.max(30, Math.min(100, 50 + stats.enemiesDefeated * 10));
  const techniqueScore = Math.max(20, Math.min(100, 100 - stats.alliesLost * 12));
  const totalScore = speedScore + powerScore + techniqueScore;

  let rank: MissionRank = 'C';
  if (totalScore >= 265) rank = 'S';
  else if (totalScore >= 225) rank = 'A';
  else if (totalScore >= 180) rank = 'B';

  return {
    rank,
    speedScore,
    powerScore,
    techniqueScore,
    totalScore,
    turnsTaken,
  };
}
