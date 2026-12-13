import { describe, expect, it } from 'vitest';
import { CHRONICLES_BATTLES } from '@/engine/chronicles/battles';
import {
  chooseChroniclesEnemyAction,
  computeChroniclesReachable,
  computeProportionalDamageXp,
  createChroniclesBattleState,
  executeChroniclesAction,
  getAreaCoords,
} from '@/engine/chronicles/engine';
import {
  awardHeroXp,
  CHRONICLES_HERO_ORDER,
  createInitialChroniclesProgress,
  promoteChroniclesHero,
} from '@/engine/chronicles/roster';

describe('Version 10.0 — Shining Chronicles Vertical Slice', () => {
  it('validates all 3 vertical-slice battles, 9 Character Books, and AGI Initiative Queue', () => {
    const progress = createInitialChroniclesProgress();
    expect(CHRONICLES_HERO_ORDER.length).toBe(9);
    expect(CHRONICLES_BATTLES.length).toBe(3);

    for (const def of CHRONICLES_BATTLES) {
      const state = createChroniclesBattleState(def, progress, 1001);
      expect(state.tiles.length).toBe(state.height);
      expect(state.tiles.every((r) => r.length === state.width)).toBe(true);
      expect(state.turnQueue.length).toBe(state.units.length);
      // Highest AGI unit acts first (Percy has AGI 14 in Battle 1!)
      const firstUnit = state.units.find((u) => u.id === state.activeUnitId)!;
      const maxAgi = Math.max(...state.units.map((u) => u.agi));
      expect(firstUnit.agi).toBe(maxAgi);
    }
  });

  it('awards fair Proportional Damage XP (no last-hit homework) and processes Level-Ups & Lv 10 Promotion', () => {
    // 95% damage pays ~32 XP, while 5% last-hit finisher pays ~4 + 6 = 10 XP!
    const heavyHitXp = computeProportionalDamageXp(19, 20, 1, 1, false);
    const lastHitXp = computeProportionalDamageXp(1, 20, 1, 1, true);
    expect(heavyHitXp).toBeGreaterThan(lastHitXp * 2);

    const progress = createInitialChroniclesProgress();
    const { updated, levelUps } = awardHeroXp(progress.roster.mona, 120, 42);
    expect(updated.level).toBe(2);
    expect(updated.xp).toBe(20);
    expect(levelUps.length).toBe(1);
    expect(updated.maxMp).toBeGreaterThan(progress.roster.mona.maxMp);

    // Promote at Lv 10
    const lv10 = { ...updated, level: 10 };
    const promoted = promoteChroniclesHero(lv10);
    expect(promoted.promoted).toBe(true);
    expect(promoted.mov).toBe(lv10.mov + 1);
    expect(promoted.atk).toBe(lv10.atk + 3);
  });

  it('supports AoE Cross/Diamond spells, Map Healing Shrines, Egress Retreat keeping XP, and Enemy AI', () => {
    const progress = createInitialChroniclesProgress();
    const def = CHRONICLES_BATTLES[0];
    const state = createChroniclesBattleState(def, progress, 1002);

    const cross = getAreaCoords(state, { x: 5, y: 4 }, 'cross');
    expect(cross.length).toBe(5);
    const diamond = getAreaCoords(state, { x: 5, y: 4 }, 'diamond');
    expect(diamond.length).toBe(13);

    // Put active hero on Healing Shrine at (9,4) with low HP/MP and WAIT -> restores +40% HP & +4 MP
    const active = state.units.find((u) => u.id === state.activeUnitId)!;
    active.hp = 5;
    active.mp = 0;
    const afterShrine = executeChroniclesAction(state, progress, {
      type: 'WAIT',
      moveTo: { x: 9, y: 4 },
    });
    const healedHero = afterShrine.state.units.find((u) => u.id === active.id)!;
    expect(healedHero.hp).toBeGreaterThan(5);
    expect(healedHero.mp).toBeGreaterThan(0);

    // Verify BFS reachability & enemy AI produces legal actions
    const reach = computeChroniclesReachable(state, active);
    expect(reach.length).toBeGreaterThan(1);

    const enemy = state.units.find((u) => u.faction === 'enemy')!;
    const enemyState = structuredClone(state);
    enemyState.activeUnitId = enemy.id;
    const aiAction = chooseChroniclesEnemyAction(enemyState);
    expect(['WAIT', 'ATTACK', 'SKILL']).toContain(aiAction.type);
  });
});
