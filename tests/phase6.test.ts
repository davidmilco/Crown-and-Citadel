import { describe, expect, it } from 'vitest';
import { MAP_REGISTRY } from '@/data/maps';
import { executeAction } from '@/engine/actions';
import { computeCombatPreview, getPositionalCrit } from '@/engine/combat';
import { getCombatModifiers } from '@/engine/heroes';

describe('Phase 6.1 — Signature Hero Powers (Board-Changing Identity)', () => {
  it('grants Wren Aegis Shield (+25% extra Def in aura) during Aegis Rally', () => {
    const state = MAP_REGISTRY.border_keep.create(101, true, 'wren', 'garrick');
    const wren = state.units.find((u) => u.heroId === 'wren')!;
    const ally = state.units.find((u) => u.owner === 'solaria' && u.id !== wren.id)!;
    ally.x = wren.x + 1;
    ally.y = wren.y;

    const defBefore = getCombatModifiers(state, 'solaria', ally).defense;
    state.players.solaria.valor = 100;
    const after = executeAction(state, { type: 'ACTIVATE_HERO_POWER' }).state;
    const defAfter = getCombatModifiers(after, 'solaria', ally).defense;

    // +20% global powerDefenseBonus + +25% powerAuraDefenseBonus = +45%
    expect(defAfter).toBe(Math.min(145, defBefore + 45));
  });

  it('triggers Mona Solar Starfall non-lethal AoE damage on nearby enemies', () => {
    const state = MAP_REGISTRY.border_keep.create(102, true, 'mona', 'kael');
    const mona = state.units.find((u) => u.heroId === 'mona')!;
    const enemy = state.units.find((u) => u.owner === 'ironhold')!;
    enemy.x = mona.x + 2;
    enemy.y = mona.y;
    enemy.hp = 50;

    // Also test non-lethal clamp at 10 HP
    const lowEnemy = state.units.find((u) => u.owner === 'ironhold' && u.id !== enemy.id)!;
    lowEnemy.x = mona.x + 1;
    lowEnemy.y = mona.y;
    lowEnemy.hp = 15;

    state.players.solaria.valor = 100;
    const res = executeAction(state, { type: 'ACTIVATE_HERO_POWER' });
    expect(res.state.units.find((u) => u.id === enemy.id)!.hp).toBe(30);
    expect(res.state.units.find((u) => u.id === lowEnemy.id)!.hp).toBe(10);
    const powerEv = res.events.find((e) => e.type === 'hero_power');
    expect(powerEv && powerEv.type === 'hero_power' && powerEv.damagedEnemyIds).toContain(enemy.id);
  });

  it('triggers Tilly Twin Thunder Breakthrough once per turn on KO', () => {
    const state = MAP_REGISTRY.border_keep.create(103, true, 'tilly', 'garrick');
    const tilly = state.units.find((u) => u.heroId === 'tilly')!;
    const victim1 = state.units.find((u) => u.owner === 'ironhold')!;
    const victim2 = state.units.find((u) => u.owner === 'ironhold' && u.id !== victim1.id)!;

    // Place two weakened enemies right next to Tilly
    victim1.x = tilly.x + 1;
    victim1.y = tilly.y;
    victim1.hp = 10;
    victim2.x = tilly.x;
    victim2.y = tilly.y + 1;
    victim2.hp = 10;

    state.players.solaria.valor = 100;
    const powered = executeAction(state, { type: 'ACTIVATE_HERO_POWER' }).state;

    // First KO triggers Breakthrough -> Tilly stays unacted!
    const afterKo1 = executeAction(powered, {
      type: 'MOVE_AND_ATTACK',
      unitId: tilly.id,
      to: { x: tilly.x, y: tilly.y },
      targetUnitId: victim1.id,
    });
    expect(afterKo1.events.some((e) => e.type === 'hero_breakthrough')).toBe(true);
    expect(afterKo1.state.units.find((u) => u.id === tilly.id)!.acted).toBe(false);
    expect(afterKo1.state.players.solaria.heroBreakthroughUsed).toBe(true);

    // Second KO in the same turn does NOT trigger Breakthrough a second time
    const afterKo2 = executeAction(afterKo1.state, {
      type: 'MOVE_AND_ATTACK',
      unitId: tilly.id,
      to: { x: tilly.x, y: tilly.y },
      targetUnitId: victim2.id,
    });
    expect(afterKo2.events.some((e) => e.type === 'hero_breakthrough')).toBe(false);
    expect(afterKo2.state.units.find((u) => u.id === tilly.id)!.acted).toBe(true);
  });

  it('triggers Percy Gale Gust bonus damage vs Air/indirect and Malakor Obsidian Drain heal', () => {
    const state = MAP_REGISTRY.border_keep.create(104, true, 'percy', 'malakor');
    const percy = state.units.find((u) => u.heroId === 'percy')!;
    const enemyBal = state.units.find((u) => u.owner === 'ironhold' && u.type === 'ballista')!;
    enemyBal.x = percy.x + 2;
    enemyBal.y = percy.y;
    enemyBal.hp = 100;

    state.players.solaria.valor = 100;
    const afterPercy = executeAction(state, { type: 'ACTIVATE_HERO_POWER' }).state;
    // 20 base + 10 bonus vs indirect = 30 damage -> 70 HP left
    expect(afterPercy.units.find((u) => u.id === enemyBal.id)!.hp).toBe(70);

    // Now test Malakor Obsidian Drain on Ironhold's turn
    const turn2 = executeAction(afterPercy, { type: 'END_TURN' }).state;
    const malakor = turn2.units.find((u) => u.heroId === 'malakor')!;
    malakor.hp = 60;
    const solUnit = turn2.units.find((u) => u.owner === 'solaria')!;
    solUnit.x = malakor.x - 1;
    solUnit.y = malakor.y;
    solUnit.hp = 80;

    turn2.players.ironhold.valor = 100;
    const afterMalakor = executeAction(turn2, { type: 'ACTIVATE_HERO_POWER' }).state;
    expect(afterMalakor.units.find((u) => u.id === solUnit.id)!.hp).toBe(65);
    expect(afterMalakor.units.find((u) => u.id === malakor.id)!.hp).toBeGreaterThanOrEqual(70);
  });
});

describe('Phase 6.2 — In-Battle Unit Veterancy & Positional Crits', () => {
  it('promotes a unit to ★ Veteran on KO and boosts its combat forecast damage', () => {
    const state = MAP_REGISTRY.border_keep.create(105, true, 'wren', 'garrick');
    const swd = state.units.find((u) => u.owner === 'solaria' && u.type === 'swordsmen')!;
    const victim = state.units.find((u) => u.owner === 'ironhold' && u.type === 'swordsmen')!;
    const target2 = state.units.find(
      (u) => u.owner === 'ironhold' && u.id !== victim.id
    )!;

    victim.x = swd.x + 1;
    victim.y = swd.y;
    victim.hp = 10;
    target2.x = swd.x;
    target2.y = swd.y + 1;
    target2.hp = 100;

    const previewBefore = computeCombatPreview(state, swd, swd, target2);
    expect(previewBefore.attackerVeteran).toBe(false);

    const res = executeAction(state, {
      type: 'MOVE_AND_ATTACK',
      unitId: swd.id,
      to: { x: swd.x, y: swd.y },
      targetUnitId: victim.id,
    });
    expect(res.events.some((e) => e.type === 'unit_promoted' && e.unitId === swd.id)).toBe(true);
    const promotedSwd = res.state.units.find((u) => u.id === swd.id)!;
    expect(promotedSwd.veteran).toBe(true);

    const previewAfter = computeCombatPreview(res.state, promotedSwd, promotedSwd, target2);
    expect(previewAfter.attackerVeteran).toBe(true);
    expect(previewAfter.attackerDamageExpected).toBeGreaterThan(
      previewBefore.attackerDamageExpected
    );
  });

  it('triggers transparent Charge, Phalanx, High Ground, and Flank Dive positional crits', () => {
    const state = MAP_REGISTRY.border_keep.create(106, true, 'wren', 'garrick');
    const enemy = state.units.find((u) => u.owner === 'ironhold')!;
    enemy.x = 10;
    enemy.y = 5;
    // Isolate enemy for Flank Dive test
    state.units = state.units.filter(
      (u) => u.owner === 'solaria' || u.id === enemy.id
    );

    // 1. Charge Crit: Knight moving 4 tiles
    const knight = {
      id: 'k-test',
      type: 'knights' as const,
      owner: 'solaria' as const,
      x: 5,
      y: 5,
      hp: 100,
      acted: false,
    };
    expect(getPositionalCrit(state, knight, { x: 9, y: 5 }, enemy)).toEqual({
      label: 'Charge',
      bonus: 15,
    });
    expect(getPositionalCrit(state, knight, { x: 7, y: 5 }, enemy)).toBeNull();

    // 2. Phalanx Crit: Pikemen adjacent to another allied foot unit
    const pike = {
      id: 'p-test',
      type: 'pikemen' as const,
      owner: 'solaria' as const,
      x: 9,
      y: 5,
      hp: 100,
      acted: false,
    };
    const footBuddy = {
      id: 'f-test',
      type: 'swordsmen' as const,
      owner: 'solaria' as const,
      x: 9,
      y: 6,
      hp: 100,
      acted: false,
    };
    state.units.push(pike, footBuddy);
    expect(getPositionalCrit(state, pike, pike, enemy)).toEqual({
      label: 'Phalanx',
      bonus: 15,
    });

    // 3. High Ground Crit: Ballista on a Mountain tile
    const mtn = state.tiles.flat().find((t) => t.terrain === 'mountain')!;
    const bal = {
      id: 'b-test',
      type: 'ballista' as const,
      owner: 'solaria' as const,
      x: mtn.x,
      y: mtn.y,
      hp: 100,
      acted: false,
    };
    expect(getPositionalCrit(state, bal, bal, enemy)).toEqual({
      label: 'High Ground',
      bonus: 15,
    });

    // 4. Flank Dive Crit: Gryphon Riders attacking an isolated enemy
    const gry = {
      id: 'g-test',
      type: 'gryphon_riders' as const,
      owner: 'solaria' as const,
      x: 9,
      y: 5,
      hp: 100,
      acted: false,
    };
    expect(getPositionalCrit(state, gry, gry, enemy)).toEqual({
      label: 'Flank Dive',
      bonus: 15,
    });
  });
});
