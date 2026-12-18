import {
  CHRONICLES_TERRAIN_INFO,
  CHRONICLES_SKILLS,
} from '@/engine/chronicles/roster';
import type { ChroniclesAction } from '@/engine/chronicles/engine';
import {
  chroniclesManhattan,
  computeAoeFalloffMult,
  computeChroniclesReachable,
  computeElementalAffinity,
  computeHealSkillAmount,
  computeMagicSkillDamage,
  computePhysicalBaseDamage,
  enemyHoldsPosition,
  getAreaCoords,
} from '@/engine/chronicles/engine';
import type { ChroniclesBattleState, ChroniclesCoord, ChroniclesUnit } from '@/engine/chronicles/types';
import { PRESET_STYLES, type PlayStyle } from '@/engine/chronicles/playtest/style';

export type PartyPolicyName = string;

interface ScoredAction {
  score: number;
  action: ChroniclesAction;
}

function enemiesOf(state: ChroniclesBattleState): ChroniclesUnit[] {
  return state.units.filter((u) => u.faction === 'enemy' && u.hp > 0);
}

function alliesOf(state: ChroniclesBattleState): ChroniclesUnit[] {
  return state.units.filter((u) => u.faction === 'party' && u.hp > 0);
}

function inRange(from: ChroniclesCoord, to: ChroniclesCoord, min: number, max: number): boolean {
  const dist = chroniclesManhattan(from, to);
  return dist >= min && dist <= max;
}

function estimateSkillDamage(
  state: ChroniclesBattleState,
  actor: ChroniclesUnit,
  dest: ChroniclesCoord,
  skillId: string,
  center: ChroniclesCoord
): { damage: number; hits: number; kills: number; bossDamage: number; bossKill: number } {
  const skill = CHRONICLES_SKILLS[skillId];
  if (!skill || skill.targetKind !== 'enemy' || skill.isEgress) {
    return { damage: 0, hits: 0, kills: 0, bossDamage: 0, bossKill: 0 };
  }
  const area = getAreaCoords(state, center, skill.area, dest);
  const critEv = skill.critMult && skill.critMult > 1 ? 1 + 0.08 * (skill.critMult - 1) : 1;
  let damage = 0;
  let hits = 0;
  let kills = 0;
  let bossDamage = 0;
  let bossKill = 0;
  for (const foe of enemiesOf(state)) {
    if (!area.some((c) => c.x === foe.x && c.y === foe.y)) continue;
    const elem = computeElementalAffinity(foe, skill.element).mult;
    const falloff = computeAoeFalloffMult(skill.area, center, foe);
    const land = CHRONICLES_TERRAIN_INFO[state.tiles[foe.y][foe.x].terrain].landEffect;
    const raw =
      skill.power > 0
        ? Math.round(computeMagicSkillDamage(actor, skill.power, foe) * elem * falloff)
        : Math.max(
            2,
            Math.round(
              computePhysicalBaseDamage(actor, foe, land, skill.ignoreDefPct ?? 0) *
                (skill.physicalMult ?? 1) *
                (skill.bonusVsFlyerMult && foe.flying ? skill.bonusVsFlyerMult : 1) *
                elem *
                critEv
            )
          );
    const effective = Math.min(raw, foe.hp);
    damage += effective;
    hits += 1;
    if (raw >= foe.hp) {
      kills += 1;
      if (state.objective === 'boss' && foe.isBoss) bossKill += 1;
    }
    if (state.objective === 'boss' && foe.isBoss) bossDamage += effective;
  }
  return { damage, hits, kills, bossDamage, bossKill };
}

function attackScore(
  damage: number,
  hits: number,
  kills: number,
  bossDamage = 0,
  bossKill = 0,
  mpCost = 0
): number {
  return hits * 18 + kills * 46 + damage + bossDamage * 0.45 + bossKill * 90 - mpCost * 1.2;
}

export function hasLegalAttack(state: ChroniclesBattleState, actor: ChroniclesUnit): boolean {
  const reachable = computeChroniclesReachable(state, actor);
  const foes = enemiesOf(state);
  for (const dest of reachable) {
    for (const foe of foes) {
      if (inRange(dest, foe, actor.minRange, actor.maxRange)) return true;
    }
    for (const sid of actor.skills) {
      const skill = CHRONICLES_SKILLS[sid];
      if (!skill || skill.isEgress || skill.targetKind !== 'enemy' || actor.mp < skill.mpCost) continue;
      if (skill.power <= 0 && !skill.physicalMult) continue;
      for (const foe of foes) {
        if (!inRange(dest, foe, skill.minRange, skill.maxRange)) continue;
        if (estimateSkillDamage(state, actor, dest, sid, foe).damage > 0) return true;
      }
    }
  }
  return false;
}

function actionKey(action: ChroniclesAction): string {
  if (action.type === 'WAIT') return `W:${action.moveTo.x},${action.moveTo.y}`;
  if (action.type === 'ATTACK') return `A:${action.moveTo.x},${action.moveTo.y}:${action.targetId}`;
  return `S:${action.moveTo.x},${action.moveTo.y}:${action.skillId}:${action.targetCoord.x},${action.targetCoord.y}`;
}

function remember(pool: Map<string, ScoredAction>, score: number, action: ChroniclesAction) {
  const key = actionKey(action);
  const prev = pool.get(key);
  if (!prev || score > prev.score) pool.set(key, { score, action });
}

function heroesAt(allies: ChroniclesUnit[], actor: ChroniclesUnit, dest: ChroniclesCoord): ChroniclesUnit[] {
  return allies.map((hero) => (hero.id === actor.id ? { ...hero, x: dest.x, y: dest.y } : hero));
}

/** Bosses who are still on their dais, plus anyone holding within the boss's own 6-tile keep. */
function holdingBossGroup(state: ChroniclesBattleState, allies: ChroniclesUnit[]): Set<string> {
  const foes = enemiesOf(state);
  const bosses = foes.filter((foe) => foe.isBoss && enemyHoldsPosition(state, foe, allies));
  const group = new Set<string>();
  for (const boss of bosses) group.add(boss.id);
  for (const foe of foes) {
    if (!enemyHoldsPosition(state, foe, allies)) continue;
    if (bosses.some((boss) => chroniclesManhattan(boss, foe) <= 6)) group.add(foe.id);
  }
  return group;
}

/**
 * Passing scores above a step that would wake a boss who is still holding, or the
 * squad standing with that boss, while another fight is already coming. Once that
 * fight is over, walking up to the dais is allowed again.
 */
function holdAdjustment(
  state: ChroniclesBattleState,
  actor: ChroniclesUnit,
  dest: ChroniclesCoord,
  allies: ChroniclesUnit[]
): number {
  const foes = enemiesOf(state);
  const fighting = foes.some((foe) => !enemyHoldsPosition(state, foe, allies));
  if (!fighting) return 0;
  const group = holdingBossGroup(state, allies);
  if (group.size === 0) return 0;
  const moved = heroesAt(allies, actor, dest);
  let woken = 0;
  for (const foe of foes) {
    if (!group.has(foe.id)) continue;
    if (!enemyHoldsPosition(state, foe, moved)) woken += 1;
  }
  return woken * -36;
}

function moveScore(
  state: ChroniclesBattleState,
  actor: ChroniclesUnit,
  dest: ChroniclesCoord,
  style: PlayStyle
): number {
  const foes = enemiesOf(state);
  let nearest = Infinity;
  for (const foe of foes) nearest = Math.min(nearest, chroniclesManhattan(dest, foe));
  if (!Number.isFinite(nearest)) nearest = 0;
  const ranged = actor.minRange >= 2;
  const ideal = Math.min(actor.maxRange, 3);
  const terrain = state.tiles[dest.y][dest.x].terrain;
  const landEffect = CHRONICLES_TERRAIN_INFO[terrain].landEffect;
  let score: number;
  if (state.objective === 'survive') {
    const holdBand = ranged ? 16 - Math.abs(nearest - ideal) * 3 : 14 - Math.abs(nearest - 2) * 3;
    score = holdBand + landEffect * 0.4;
  } else {
    const kite = ranged ? 16 - Math.abs(nearest - ideal) * 4 - (nearest <= 1 ? 10 : 0) : 18 - nearest * 3;
    const charge = 18 - nearest * 3;
    score = charge * (1 - style.safety) + kite * style.safety;
  }
  if (style.shrine > 0 && actor.hp < actor.maxHp * 0.55 && terrain === 'shrine') score += 32 * style.shrine;
  return score - chroniclesManhattan(actor, dest) * 0.05;
}

function roll01(state: ChroniclesBattleState, actorId: string): number {
  let hash = (state.rngState ^ Math.imul(state.round + 1, 997) ^ actorId.length * 131) >>> 0;
  for (let i = 0; i < actorId.length; i++) hash = Math.imul(hash ^ actorId.charCodeAt(i), 16777619) >>> 0;
  return hash / 4294967296;
}

function pickFromPool(pool: ScoredAction[], style: PlayStyle, roll: number): ChroniclesAction {
  const ranked = [...pool].sort((a, b) => b.score - a.score);
  if (ranked.length === 0) return { type: 'WAIT', moveTo: { x: 0, y: 0 } };
  if (style.mistake <= 0 || ranked.length === 1) return ranked[0].action;
  const reach = Math.max(1, Math.ceil(Math.min(1, style.mistake) * ranked.length));
  const index = Math.min(ranked.length - 1, Math.floor(roll * reach));
  return ranked[index].action;
}

/**
 * Scores every sensible legal action, then picks one.
 * `mistake` 0 always takes the best score. A higher mistake draws uniformly from a longer
 * prefix of the ranked list, down to any legal action, including standing still.
 */
export function choosePartyAction(state: ChroniclesBattleState, style: PlayStyle = PRESET_STYLES.direct): ChroniclesAction {
  const actor = state.units.find((u) => u.id === state.activeUnitId && u.hp > 0);
  if (!actor || actor.faction !== 'party') return { type: 'WAIT', moveTo: { x: 0, y: 0 } };

  const reachable = computeChroniclesReachable(state, actor);
  if (!reachable.some((c) => c.x === actor.x && c.y === actor.y)) {
    reachable.push({ x: actor.x, y: actor.y });
  }

  const foes = enemiesOf(state);
  const allies = alliesOf(state);
  const pool = new Map<string, ScoredAction>();
  const adjustCache = new Map<string, number>();
  const offer = (score: number, action: ChroniclesAction) => {
    const key = `${action.moveTo.x},${action.moveTo.y}`;
    let adjustment = adjustCache.get(key);
    if (adjustment === undefined) {
      adjustment = holdAdjustment(state, actor, action.moveTo, allies);
      adjustCache.set(key, adjustment);
    }
    remember(pool, score + adjustment, action);
  };

  for (const dest of reachable) {
    const movedAllies = heroesAt(allies, actor, dest);

    for (const foe of foes) {
      if (!inRange(dest, foe, actor.minRange, actor.maxRange)) continue;
      const land = CHRONICLES_TERRAIN_INFO[state.tiles[foe.y][foe.x].terrain].landEffect;
      const raw = computePhysicalBaseDamage(actor, foe, land);
      const dmg = Math.min(raw, foe.hp);
      const kills = raw >= foe.hp ? 1 : 0;
      const bossDamage = state.objective === 'boss' && foe.isBoss ? dmg : 0;
      const bossKill = state.objective === 'boss' && foe.isBoss && kills > 0 ? 1 : 0;
      const wounded = style.focusWounded * 22 * (1 - foe.hp / foe.maxHp);
      offer((attackScore(dmg, 1, kills, bossDamage, bossKill, 0) + wounded) * style.aggression, {
        type: 'ATTACK',
        moveTo: dest,
        targetId: foe.id,
      });
    }

    for (const sid of actor.skills) {
      const skill = CHRONICLES_SKILLS[sid];
      if (!skill || skill.isEgress || actor.mp < skill.mpCost) continue;

      if (skill.targetKind === 'enemy' && (skill.power > 0 || skill.physicalMult)) {
        const centers: ChroniclesCoord[] = [];
        const seen = new Set<string>();
        const addCenter = (x: number, y: number) => {
          if (x < 0 || y < 0 || x >= state.width || y >= state.height) return;
          if (!inRange(dest, { x, y }, skill.minRange, skill.maxRange)) return;
          const key = `${x},${y}`;
          if (seen.has(key)) return;
          seen.add(key);
          centers.push({ x, y });
        };
        for (const foe of foes) {
          addCenter(foe.x, foe.y);
          if (skill.area !== 'single') {
            for (let dy = -1; dy <= 1; dy++) {
              for (let dx = -1; dx <= 1; dx++) {
                if (dx === 0 && dy === 0) continue;
                addCenter(foe.x + dx, foe.y + dy);
              }
            }
          }
        }
        for (const center of centers) {
          const est = estimateSkillDamage(state, actor, dest, sid, center);
          if (est.damage <= 0) continue;
          const wounded = style.focusWounded * 12 * est.kills;
          offer(
            (attackScore(est.damage, est.hits, est.kills, est.bossDamage, est.bossKill, skill.mpCost) + wounded) *
              style.aggression,
            { type: 'SKILL', moveTo: dest, skillId: sid, targetCoord: center }
          );
        }
      } else if (
        style.buff > 0 &&
        skill.targetKind === 'enemy' &&
        (skill.debuffAgi || skill.debuffMov || skill.debuffDefPct)
      ) {
        for (const foe of foes) {
          if (!inRange(dest, foe, skill.minRange, skill.maxRange)) continue;
          const alreadyDebuffed =
            (foe.statusRounds ?? 0) > 0 &&
            ((skill.debuffAgi && (foe.agiMod ?? 0) < 0) ||
              (skill.debuffMov && (foe.movMod ?? 0) < 0) ||
              (skill.debuffDefPct && (foe.defBuffPct ?? 0) < 0));
          if (alreadyDebuffed) continue;
          const bossWeight = foe.isBoss ? 1.6 : 1;
          offer(16 * bossWeight * style.buff, {
            type: 'SKILL',
            moveTo: dest,
            skillId: sid,
            targetCoord: { x: foe.x, y: foe.y },
          });
        }
      }

      if (skill.targetKind === 'enemy' || (style.heal <= 0 && style.buff <= 0)) continue;
      const targets = skill.targetKind === 'self' ? [movedAllies.find((u) => u.id === actor.id) ?? actor] : movedAllies;
      for (const ally of targets) {
        const center = skill.targetKind === 'self' ? dest : { x: ally.x, y: ally.y };
        if (!inRange(dest, center, skill.minRange, skill.maxRange)) continue;
        const area = getAreaCoords(state, center, skill.area, dest);
        const caught = movedAllies.filter((u) => area.some((c) => c.x === u.x && c.y === u.y));
        if ((skill.healAmount || skill.healPct) && style.heal > 0) {
          let restored = 0;
          let worst = 1;
          for (const unit of caught) {
            const amount = Math.min(unit.maxHp - unit.hp, computeHealSkillAmount(actor, unit, skill));
            restored += Math.max(0, amount);
            worst = Math.min(worst, unit.hp / unit.maxHp);
          }
          if (restored < 4) continue;
          const urgent = worst < 0.35 ? 36 : 0;
          offer((restored * 1.4 + urgent) * style.heal, {
            type: 'SKILL',
            moveTo: dest,
            skillId: sid,
            targetCoord: { x: center.x, y: center.y },
          });
        } else if (style.buff > 0 && (skill.buffAtkPct || skill.buffDefPct)) {
          const fresh = caught.filter((u) => {
            if ((u.statusRounds ?? 0) <= 0) return true;
            const atkAlready = !skill.buffAtkPct || (u.atkBuffPct ?? 0) >= skill.buffAtkPct;
            const defAlready = !skill.buffDefPct || (u.defBuffPct ?? 0) >= skill.buffDefPct;
            return !(atkAlready && defAlready);
          });
          if (fresh.length <= 0) continue;
          offer((10 + fresh.length * 8) * style.buff, {
            type: 'SKILL',
            moveTo: dest,
            skillId: sid,
            targetCoord: { x: center.x, y: center.y },
          });
        }
      }
    }

    offer(moveScore(state, actor, dest, style) * 0.35, { type: 'WAIT', moveTo: dest });
  }

  const ranked = [...pool.values()].sort((a, b) => b.score - a.score);
  if (ranked.length > 0) {
    remember(pool, ranked[0].score - 28, { type: 'WAIT', moveTo: { x: actor.x, y: actor.y } });
  }
  return pickFromPool([...pool.values()], style, roll01(state, actor.id));
}

export function isLegalAction(state: ChroniclesBattleState, actor: ChroniclesUnit, action: ChroniclesAction): boolean {
  const reachable = computeChroniclesReachable(state, actor);
  if (!reachable.some((c) => c.x === action.moveTo.x && c.y === action.moveTo.y)) return false;
  if (action.type === 'WAIT') return true;
  if (action.type === 'ATTACK') {
    const target = state.units.find((u) => u.id === action.targetId && u.hp > 0);
    if (!target || target.faction === actor.faction) return false;
    return inRange(action.moveTo, target, actor.minRange, actor.maxRange);
  }
  const skill = CHRONICLES_SKILLS[action.skillId];
  if (!skill || skill.isEgress || actor.mp < skill.mpCost || !actor.skills.includes(action.skillId)) return false;
  if (
    action.targetCoord.x < 0 ||
    action.targetCoord.y < 0 ||
    action.targetCoord.x >= state.width ||
    action.targetCoord.y >= state.height
  ) {
    return false;
  }
  return inRange(action.moveTo, action.targetCoord, skill.minRange, skill.maxRange);
}
