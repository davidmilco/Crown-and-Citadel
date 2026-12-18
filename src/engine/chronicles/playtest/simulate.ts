import { CHRONICLES_SKILLS } from '@/engine/chronicles/roster';
import {
  chooseChroniclesEnemyAction,
  createChroniclesBattleState,
  executeChroniclesAction,
} from '@/engine/chronicles/engine';
import type { ChroniclesBattleDef, ChroniclesHeroId, ChroniclesProgress } from '@/engine/chronicles/types';
import { choosePartyAction, hasLegalAttack, isLegalAction, type PartyPolicyName } from '@/engine/chronicles/playtest/policy';
import type { PlayStyle } from '@/engine/chronicles/playtest/style';
import { prepareProgress } from '@/engine/chronicles/playtest/roster';

export interface HeroLedger {
  damage: number;
  heal: number;
  buffs: number;
  damageTaken: number;
  turns: number;
  waitedWithAttack: number;
}

export interface SkillLedger {
  affordable: number;
  casts: number;
  damage: number;
  heal: number;
}

export interface BattleRunResult {
  battleNumber: number;
  title: string;
  seed: number;
  policy: PartyPolicyName;
  status: 'victory' | 'retreat' | 'timeout';
  rounds: number;
  illegalParty: number;
  illegalEnemy: number;
  heroesDown: number;
  partyHpPct: number;
  enemyHpPct: number;
  arrivalLevel: number;
  illegalNotes: string[];
  heroes: Partial<Record<ChroniclesHeroId, HeroLedger>>;
  skills: Record<string, SkillLedger>;
}

const ROUND_CAP = 40;
const ACTION_CAP = 2500;

function blankHero(): HeroLedger {
  return { damage: 0, heal: 0, buffs: 0, damageTaken: 0, turns: 0, waitedWithAttack: 0 };
}

function blankSkill(): SkillLedger {
  return { affordable: 0, casts: 0, damage: 0, heal: 0 };
}

export function simulateBattle(
  def: ChroniclesBattleDef,
  progress: ChroniclesProgress,
  seed: number,
  style: PlayStyle,
  contribution: Partial<Record<ChroniclesHeroId, number>> = {},
  lineupOverride?: ChroniclesHeroId[]
): { result: BattleRunResult; progress: ChroniclesProgress } {
  const prepared = prepareProgress(progress, def, contribution, lineupOverride);
  const arrivalLevel = prepared.roster.kaelen?.level ?? 1;
  let state = createChroniclesBattleState(def, prepared, seed);
  let current = prepared;

  const heroes: Partial<Record<ChroniclesHeroId, HeroLedger>> = {};
  for (const unit of state.units) {
    if (unit.faction === 'party' && unit.heroId) heroes[unit.heroId] = blankHero();
  }
  const skills: Record<string, SkillLedger> = {};
  let illegalParty = 0;
  let illegalEnemy = 0;
  const illegalNotes: string[] = [];
  let actions = 0;

  while (state.status === 'active' && state.round <= ROUND_CAP && actions < ACTION_CAP) {
    const actor = state.units.find((u) => u.id === state.activeUnitId && u.hp > 0);
    if (!actor) break;
    actions += 1;

    let action =
      actor.faction === 'enemy' ? chooseChroniclesEnemyAction(state) : choosePartyAction(state, style);
    const legal = isLegalAction(state, actor, action);
    if (!legal) {
      if (actor.faction === 'enemy') illegalEnemy += 1;
      else illegalParty += 1;
      if (illegalNotes.length < 5) {
        illegalNotes.push(
          `R${state.round} ${actor.faction}:${actor.name} ${action.type}@(${action.moveTo.x},${action.moveTo.y})`
        );
      }
      action = { type: 'WAIT', moveTo: { x: actor.x, y: actor.y } };
    }

    const before = new Map(state.units.map((u) => [u.id, u.hp]));
    const beforeStatus = new Map(
      state.units.map((u) => [
        u.id,
        `${u.atkBuffPct ?? 0},${u.defBuffPct ?? 0},${u.agiMod ?? 0},${u.movMod ?? 0},${u.statusRounds ?? 0}`,
      ])
    );
    const waitedWithAttack =
      actor.faction === 'party' && action.type === 'WAIT' && hasLegalAttack(state, actor);

    if (actor.faction === 'party' && actor.heroId) {
      const book = heroes[actor.heroId] ?? blankHero();
      book.turns += 1;
      if (waitedWithAttack) book.waitedWithAttack += 1;
      heroes[actor.heroId] = book;
      for (const sid of actor.skills) {
        const skill = CHRONICLES_SKILLS[sid];
        if (!skill || skill.isEgress || actor.mp < skill.mpCost) continue;
        const row = skills[sid] ?? blankSkill();
        row.affordable += 1;
        skills[sid] = row;
      }
    }

    const skillId = action.type === 'SKILL' ? action.skillId : null;
    const next = executeChroniclesAction(state, current, action);
    state = next.state;
    current = next.progress;

    if (actor.faction === 'party' && actor.heroId) {
      let damage = 0;
      let heal = 0;
      let buffs = 0;
      for (const unit of state.units) {
        const prevHp = before.get(unit.id);
        if (prevHp !== undefined) {
          const delta = prevHp - unit.hp;
          if (unit.faction === 'enemy' && delta > 0) damage += delta;
          if (unit.faction === 'party' && delta < 0) heal += -delta;
        }
        const statusNow = `${unit.atkBuffPct ?? 0},${unit.defBuffPct ?? 0},${unit.agiMod ?? 0},${unit.movMod ?? 0},${unit.statusRounds ?? 0}`;
        if (skillId && statusNow !== beforeStatus.get(unit.id) && (unit.statusRounds ?? 0) > 0) {
          buffs += 1;
        }
      }
      const book = heroes[actor.heroId] ?? blankHero();
      book.damage += damage;
      book.heal += heal;
      book.buffs += buffs;
      heroes[actor.heroId] = book;
      if (skillId) {
        const row = skills[skillId] ?? blankSkill();
        row.casts += 1;
        row.damage += damage;
        row.heal += heal;
        skills[skillId] = row;
      }
    } else if (actor.faction === 'enemy') {
      for (const unit of state.units) {
        if (unit.faction !== 'party' || !unit.heroId) continue;
        const prevHp = before.get(unit.id);
        if (prevHp === undefined) continue;
        const taken = prevHp - unit.hp;
        if (taken > 0) {
          const book = heroes[unit.heroId] ?? blankHero();
          book.damageTaken += taken;
          heroes[unit.heroId] = book;
        }
      }
    }
  }

  const status: BattleRunResult['status'] =
    state.status === 'victory' ? 'victory' : state.status === 'retreat' ? 'retreat' : 'timeout';
  const party = state.units.filter((u) => u.faction === 'party');
  const enemies = state.units.filter((u) => u.faction === 'enemy');
  const maxHp = party.reduce((sum, u) => sum + u.maxHp, 0);
  const hp = party.reduce((sum, u) => sum + Math.max(0, u.hp), 0);
  const enemyMaxHp = enemies.reduce((sum, u) => sum + u.maxHp, 0);
  const enemyHp = enemies.reduce((sum, u) => sum + Math.max(0, u.hp), 0);

  return {
    progress: current,
    result: {
      battleNumber: def.number,
      title: def.title,
      seed,
      policy: style.name as PartyPolicyName,
      status,
      rounds: state.round,
      illegalParty,
      illegalEnemy,
      heroesDown: party.filter((u) => u.hp <= 0).length,
      partyHpPct: maxHp > 0 ? hp / maxHp : 0,
      enemyHpPct: enemyMaxHp > 0 ? enemyHp / enemyMaxHp : 0,
      arrivalLevel,
      illegalNotes,
      heroes,
      skills,
    },
  };
}
