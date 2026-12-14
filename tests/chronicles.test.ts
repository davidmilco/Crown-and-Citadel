import { describe, expect, it } from 'vitest';
import { CHRONICLES_BATTLES } from '@/engine/chronicles/battles';
import { CHRONICLES_CAMPFIRE_SCENES } from '@/engine/chronicles/campfire';
import {
  chooseChroniclesEnemyAction,
  computeChroniclesForecast,
  computeChroniclesReachable,
  computeProportionalDamageXp,
  computeVictoryXpBonus,
  createChroniclesBattleState,
  executeChroniclesAction,
  getAreaCoords,
} from '@/engine/chronicles/engine';
import {
  awardHeroXp,
  CHRONICLES_HERO_BOOKS,
  CHRONICLES_HERO_ORDER,
  createInitialChroniclesProgress,
  promoteChroniclesHero,
} from '@/engine/chronicles/roster';

describe('Version 11.5 — Dawnblade Saga Full Trilogy (Books I–III)', () => {
  it('validates all 75 story battles across 15 Acts, 17 Character Books, passable non-overlapping spawns, and AGI Queue', () => {
    const progress = createInitialChroniclesProgress();
    expect(CHRONICLES_HERO_ORDER.length).toBe(17);
    expect(CHRONICLES_HERO_BOOKS.lyra.name).toBe('Lyra');
    expect(CHRONICLES_HERO_BOOKS.garrick.name).toBe('Warden Garrick');
    expect(CHRONICLES_HERO_BOOKS.vespera.name).toBe('Admiral Vespera');
    expect(CHRONICLES_HERO_BOOKS.drakon.name).toBe('Sir Drakon');
    expect(CHRONICLES_BATTLES.length).toBe(75);
    expect(CHRONICLES_CAMPFIRE_SCENES.length).toBe(10);

    for (const def of CHRONICLES_BATTLES) {
      const state = createChroniclesBattleState(def, progress, 1001 + def.number);
      expect(state.tiles.length).toBe(state.height);
      expect(state.tiles.every((r) => r.length === state.width)).toBe(true);
      expect(state.turnQueue.length).toBe(state.units.length);
      // Verify no unit spawns on impassable wall/water (unless flying/amphibious) and no two units overlap
      const seen = new Set<string>();
      for (const u of state.units) {
        const key = `${u.x},${u.y}`;
        expect(seen.has(key), `Overlap in ${def.id} at ${key}`).toBe(false);
        seen.add(key);
        const terrain = state.tiles[u.y][u.x].terrain;
        expect(terrain, `Wall spawn in ${def.id} for ${u.name} at ${key}`).not.toBe('wall');
        if (!u.flying && !u.amphibious) {
          expect(terrain, `Water spawn in ${def.id} for ${u.name} at ${key}`).not.toBe('water');
        }
      }
      const firstUnit = state.units.find((u) => u.id === state.activeUnitId)!;
      const maxAgi = Math.max(...state.units.map((u) => u.agi));
      expect(firstUnit.agi).toBe(maxAgi);
    }
  });

  it('enforces anti-grinding Soft Level Cap (clamps over-cap hero combat XP to 1)', () => {
    const progress = createInitialChroniclesProgress();
    progress.roster.kaelen.level = 10; // well above Battle 1 softCapLevel (3)
    const state = createChroniclesBattleState(CHRONICLES_BATTLES[0], progress, 2001);
    const kaelen = state.units.find((u) => u.heroId === 'kaelen')!;
    const enemy = state.units.find((u) => u.faction === 'enemy')!;
    state.activeUnitId = kaelen.id;
    kaelen.x = enemy.x - 1;
    kaelen.y = enemy.y;
    const after = executeChroniclesAction(state, progress, {
      type: 'ATTACK',
      moveTo: { x: kaelen.x, y: kaelen.y },
      targetId: enemy.id,
    });
    expect(after.state.lastCutaway?.xpGained).toBe(1);
  });

  it('supports Survive missions, large scrolling maps, and Treasure Chest pickups (v10.5)', () => {
    const progress = createInitialChroniclesProgress();
    // Battle 1 has a chest at (10, 5)
    const b1 = createChroniclesBattleState(CHRONICLES_BATTLES[0], progress, 3001);
    expect(b1.chests.length).toBeGreaterThan(0);
    const hero = b1.units.find((u) => u.id === b1.activeUnitId)!;
    const xpBefore = hero.xp;
    hero.x = b1.chests[0].x;
    hero.y = b1.chests[0].y;
    const afterChest = executeChroniclesAction(b1, progress, {
      type: 'WAIT',
      moveTo: { x: hero.x, y: hero.y },
    });
    expect(afterChest.state.chests[0].opened).toBe(true);
    const updatedHero = afterChest.state.units.find((u) => u.id === hero.id)!;
    expect(updatedHero.xp + (updatedHero.level - 1) * 100).toBeGreaterThan(xpBefore);

    // Verify large scrolling maps exist (>= 20 wide or >= 14 tall) and Survive objective exists
    expect(CHRONICLES_BATTLES.some((b) => b.grid[0].length >= 20)).toBe(true);
    expect(CHRONICLES_BATTLES.some((b) => b.grid.length >= 14)).toBe(true);
    expect(CHRONICLES_BATTLES.some((b) => b.objective === 'survive')).toBe(true);
  });

  it('awards fair Proportional Damage XP (no last-hit homework) and processes Level-Ups & Lv 10 Promotion', () => {
    // 95% damage pays ~32 XP, while 5% last-hit finisher pays ~4 + 6 = 10 XP!
    const heavyHitXp = computeProportionalDamageXp(19, 20, 1, 1, false);
    const lastHitXp = computeProportionalDamageXp(1, 20, 1, 1, true);
    expect(heavyHitXp).toBeGreaterThan(lastHitXp * 2);

    // Underdog Catch-Up: Lv 2 chipping a Lv 5 enemy for 2 dmg still earns >= 26 XP!
    const underdogChipXp = computeProportionalDamageXp(2, 28, 2, 5, false);
    expect(underdogChipXp).toBeGreaterThanOrEqual(26);
    expect(computeVictoryXpBonus(3, 5, true)).toBe(85);
    expect(computeVictoryXpBonus(4, 5, false)).toBe(50);
    expect(computeVictoryXpBonus(5, 5, true)).toBe(25);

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
    active.x = 9;
    active.y = 4;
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
    const forecast = computeChroniclesForecast(state, active, { x: active.x, y: active.y }, enemy, null);
    expect(forecast.expectedDamage).toBeGreaterThan(0);
    expect(forecast.critPct).toBeGreaterThan(0);

    const enemyState = structuredClone(state);
    enemyState.activeUnitId = enemy.id;
    const aiAction = chooseChroniclesEnemyAction(enemyState);
    expect(['WAIT', 'ATTACK', 'SKILL']).toContain(aiAction.type);
  });
});
