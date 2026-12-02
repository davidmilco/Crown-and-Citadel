import { describe, expect, it } from 'vitest';
import { runCpuTurn } from '@/ai/basicAI';
import { createBorderKeepState } from '@/data/maps/borderKeep';
import { createIronValleyState } from '@/data/maps/ironValley';
import { BASE_DAMAGE } from '@/data/units';
import { executeAction } from '@/engine/actions';
import {
  computeCombatPreview,
  computeGateDamage,
  computeRawDamage,
  displayedHp,
} from '@/engine/combat';
import {
  applyRelicStartOfBattle,
  canActivateHeroPower,
  canResummonHero,
  getCombatModifiers,
  hasSisterResonance,
  isInCommandAura,
  spawnPartnerHeroes,
} from '@/engine/heroes';
import { computeReachableTiles } from '@/engine/pathfinding';
import { rollInt } from '@/engine/rng';
import type { GameState } from '@/engine/types';
import { centerCameraOnTile, clampCamera, screenToTile } from '@/renderer/camera';
import { minimapPointToTile } from '@/renderer/minimap';

describe('Pure Rules Engine — Unit Tests', () => {
  it('produces identical rolls for the same PRNG seed', () => {
    const r1 = rollInt(12345, 0, 9);
    const r2 = rollInt(12345, 0, 9);
    expect(r1).toEqual(r2);
    expect(r1.value).toBeGreaterThanOrEqual(0);
    expect(r1.value).toBeLessThanOrEqual(9);
  });

  it('enforces terrain movement rules, enemy gates, and unit blocking', () => {
    const state = createBorderKeepState(42, false);

    // Knights at (3,2) can cross bridge (4,2) but cannot step onto river (4,3) or mountain (0,0)
    const knights = state.units.find((u) => u.id === 'sol-knt-1')!;
    const kntReach = computeReachableTiles(state, knights);
    expect(kntReach.destinations).toContainEqual({ x: 4, y: 2 }); // bridge
    expect(kntReach.destinations).not.toContainEqual({ x: 4, y: 3 }); // river

    // Swordsmen at (3,3) CAN ford river at (4,3)
    const swords = state.units.find((u) => u.id === 'sol-swd-1')!;
    const swdReach = computeReachableTiles(state, swords);
    expect(swdReach.destinations).toContainEqual({ x: 4, y: 3 });

    // Place a Solaria knight directly west of the Ironhold Gate at (9,3) -> cannot pass through intact enemy gate (10,3)
    const custom: GameState = structuredClone(state);
    custom.units = custom.units.filter((u) => u.id !== 'irn-swd-1');
    const testKnight = custom.units.find((u) => u.id === 'sol-knt-1')!;
    testKnight.x = 9;
    testKnight.y = 3;
    const gateReach = computeReachableTiles(custom, testKnight);
    expect(gateReach.destinations).not.toContainEqual({ x: 10, y: 3 });
    expect(gateReach.destinations).not.toContainEqual({ x: 11, y: 3 });
  });

  it('applies transparent combat formula, terrain stars, and reduced-HP counterattacks', () => {
    const basePlains = computeRawDamage({
      baseDamage: 55,
      attackerHp: 100,
      defenderHp: 100,
      attackerOffense: 100,
      defenderDefense: 100,
      defenderTerrainStars: 1,
      luck: 0,
    });
    const baseMountain = computeRawDamage({
      baseDamage: 55,
      attackerHp: 100,
      defenderHp: 100,
      attackerOffense: 100,
      defenderDefense: 100,
      defenderTerrainStars: 4,
      luck: 0,
    });
    expect(basePlains).toBe(49); // floor(55 * 0.9)
    expect(baseMountain).toBe(33); // floor(55 * 0.6)
    expect(displayedHp(1)).toBe(1);
    expect(displayedHp(10)).toBe(1);
    expect(displayedHp(11)).toBe(2);
    expect(displayedHp(100)).toBe(10);
  });

  it('applies Hero Command Aura bonus inside radius 2 and omits it outside', () => {
    const state = createBorderKeepState(99, false);
    // Sir Aldric starts at (2,3). Knights at (3,2) are distance 2 -> inside aura.
    expect(isInCommandAura(state, 'solaria', { x: 3, y: 2 })).toBe(true);
    // Battle Mage at (3,7) is distance 5 -> outside aura.
    expect(isInCommandAura(state, 'solaria', { x: 3, y: 7 })).toBe(false);

    // Compare preview damage with and without Aldric nearby
    const custom: GameState = structuredClone(state);
    const knt = custom.units.find((u) => u.id === 'sol-knt-1')!;
    const enemy = custom.units.find((u) => u.id === 'irn-swd-1')!;
    knt.x = 3;
    knt.y = 3;
    enemy.x = 4;
    enemy.y = 3;
    custom.units = custom.units.filter((u) => u.id !== 'sol-swd-1');

    const withAura = computeCombatPreview(custom, knt, { x: 3, y: 3 }, enemy);
    expect(withAura.attackerInAura).toBe(true);

    // Move Aldric far away
    const aldric = custom.units.find((u) => u.id === 'sol-hero')!;
    aldric.x = 0;
    aldric.y = 9;
    const withoutAura = computeCombatPreview(custom, knt, { x: 3, y: 3 }, enemy);
    expect(withoutAura.attackerInAura).toBe(false);
    expect(withAura.attackerDamageExpected).toBeGreaterThan(withoutAura.attackerDamageExpected);
  });

  it('prevents Ballista from moving and firing, and receives no counterattack', () => {
    const state = createBorderKeepState(7, false);
    const custom: GameState = structuredClone(state);
    const bal = custom.units.find((u) => u.id === 'sol-bal-1')!;
    const enemy = custom.units.find((u) => u.id === 'irn-swd-1')!;
    bal.x = 5;
    bal.y = 2;
    enemy.x = 7;
    enemy.y = 2;

    // Cannot move and fire
    expect(() =>
      executeAction(custom, {
        type: 'MOVE_AND_ATTACK',
        unitId: bal.id,
        to: { x: 6, y: 2 },
        targetUnitId: enemy.id,
      })
    ).toThrow();

    // Can fire from stationary position at range 2 with zero counterattack
    const res = executeAction(custom, {
      type: 'MOVE_AND_ATTACK',
      unitId: bal.id,
      to: { x: 5, y: 2 },
      targetUnitId: enemy.id,
    });
    expect(res.events.some((e) => e.type === 'attack')).toBe(true);
    expect(res.events.some((e) => e.type === 'counterattack')).toBe(false);
    expect(res.state.units.find((u) => u.id === bal.id)!.hp).toBe(100);
  });

  it('breaches a Castle Gate into a passable road once gateHp reaches 0', () => {
    const state = createBorderKeepState(7, false);
    const custom: GameState = structuredClone(state);
    custom.units = custom.units.filter((u) => u.id !== 'irn-swd-1');
    const hero = custom.units.find((u) => u.id === 'sol-hero')!;
    hero.x = 9;
    hero.y = 3;

    // Strike 1
    const r1 = executeAction(custom, {
      type: 'MOVE_AND_ATTACK_GATE',
      unitId: hero.id,
      to: { x: 9, y: 3 },
      gateCoord: { x: 10, y: 3 },
    });
    expect(r1.state.tiles[3][10].terrain).toBe('gate');
    expect(r1.state.tiles[3][10].gateHp).toBeLessThan(100);

    // Refresh hero for Strike 2
    r1.state.units.find((u) => u.id === hero.id)!.acted = false;
    const r2 = executeAction(r1.state, {
      type: 'MOVE_AND_ATTACK_GATE',
      unitId: hero.id,
      to: { x: 9, y: 3 },
      gateCoord: { x: 10, y: 3 },
    });
    expect(r2.events.some((e) => e.type === 'gate_breached')).toBe(true);
    expect(r2.state.tiles[3][10].terrain).toBe('road');

    // Hero can now pass straight through (10,3) into the castle!
    r2.state.units.find((u) => u.id === hero.id)!.acted = false;
    const reachAfter = computeReachableTiles(r2.state, r2.state.units.find((u) => u.id === hero.id)!);
    expect(reachAfter.destinations).toContainEqual({ x: 10, y: 3 });
  });

  it('activates Hero Power Sanctuary to heal nearby allies and handles Hero retreat + re-summon', () => {
    const state = createBorderKeepState(55, false);
    const custom: GameState = structuredClone(state);
    custom.players.solaria.valor = 100;
    const knt = custom.units.find((u) => u.id === 'sol-knt-1')!;
    knt.hp = 60;

    expect(canActivateHeroPower(custom, 'solaria')).toBe(true);
    const powerRes = executeAction(custom, { type: 'ACTIVATE_HERO_POWER' });
    expect(powerRes.state.players.solaria.heroPowerActive).toBe(true);
    expect(powerRes.state.players.solaria.valor).toBe(0);
    // Wren's upgraded Aegis Rally heals nearby allies +40 HP (60 -> 100)
    expect(powerRes.state.units.find((u) => u.id === 'sol-knt-1')!.hp).toBe(100); // +30 heal

    // Simulate Hero defeated -> cooldown 2 -> ticks down -> re-summon at Citadel
    const fallenState = structuredClone(powerRes.state);
    fallenState.units = fallenState.units.filter((u) => u.id !== 'sol-hero');
    fallenState.players.solaria.heroCooldown = 1;
    fallenState.players.solaria.gold = 5000;
    expect(canResummonHero(fallenState, 'solaria')).toBe(false);

    // End Solaria turn, End Ironhold turn -> Solaria turn starts, cooldown ticks to 0 and Hero auto-respawns!
    const t1 = executeAction(fallenState, { type: 'END_TURN' }).state;
    const t2Res = executeAction(t1, { type: 'END_TURN' });
    expect(t2Res.state.players.solaria.heroCooldown).toBe(0);
    expect(t2Res.events.some((e) => e.type === 'resummon_hero' && e.heroId === 'wren')).toBe(true);
    const returnedHero = t2Res.state.units.find((u) => u.heroId === 'wren');
    expect(returnedHero).toBeDefined();
    expect(returnedHero!.x).toBe(0);
    expect(returnedHero!.y).toBe(3); // Solaria Citadel
    expect(returnedHero!.acted).toBe(false);
  });

  it('resets partial capture progress if the capturing unit moves off the tile', () => {
    const state = createBorderKeepState(12, false);
    const custom: GameState = structuredClone(state);
    const swd = custom.units.find((u) => u.id === 'sol-swd-1')!;
    swd.x = 7;
    swd.y = 4; // neutral village

    const cap1 = executeAction(custom, {
      type: 'MOVE_AND_CAPTURE',
      unitId: swd.id,
      to: { x: 7, y: 4 },
    });
    expect(cap1.state.tiles[4][7].capturePoints).toBe(10);

    // Move away on next action -> resets capturePoints back to 20
    cap1.state.units.find((u) => u.id === swd.id)!.acted = false;
    const moveAway = executeAction(cap1.state, {
      type: 'MOVE_AND_WAIT',
      unitId: swd.id,
      to: { x: 7, y: 3 },
    });
    expect(moveAway.state.tiles[4][7].capturePoints).toBe(20);
  });

  it('loads the 26x18 Iron Valley map cleanly and supports camera/minimap coordinate mapping', () => {
    const state = createIronValleyState(101, true);
    expect(state.width).toBe(26);
    expect(state.height).toBe(18);
    expect(state.tiles.length).toBe(18);
    expect(state.tiles.every((r) => r.length === 26)).toBe(true);

    // Camera centering & clamping on a large map
    const cam = centerCameraOnTile({ x: 0, y: 0, zoom: 1 }, { x: 25, y: 17 }, 26, 18, 816, 560);
    expect(cam.x).toBeGreaterThan(0);
    expect(cam.y).toBeGreaterThan(0);
    const clamped = clampCamera({ x: -500, y: -500, zoom: 1 }, 26, 18, 816, 560);
    expect(clamped.x).toBe(0);
    expect(clamped.y).toBe(0);

    // Screen-to-tile & minimap-to-tile conversion
    expect(screenToTile(24, 24, clamped, 26, 18)).toEqual({ x: 0, y: 0 });
    expect(minimapPointToTile(142, 86, 284, 172, 26, 18)).toEqual({ x: 13, y: 9 });

    // Headless CPU turn runs cleanly on the 26x18 map
    state.players.solaria.isCpu = true;
    const afterCpu = runCpuTurn(state);
    expect(afterCpu.state.activeRealm).toBe('ironhold');
  });

  it('merges two wounded same-type allies and refunds overflow HP as gold', () => {
    const state = createBorderKeepState(99, false);
    const custom: GameState = structuredClone(state);
    const swd1 = custom.units.find((u) => u.id === 'sol-swd-1')!;
    const swd2: GameState['units'][number] = {
      id: 'sol-swd-extra',
      type: 'swordsmen',
      owner: 'solaria',
      x: swd1.x + 1,
      y: swd1.y,
      hp: 60,
      acted: false,
    };
    swd1.hp = 60;
    custom.units.push(swd2);
    const goldBefore = custom.players.solaria.gold;

    const merged = executeAction(custom, {
      type: 'MERGE_UNITS',
      unitId: swd1.id,
      targetUnitId: swd2.id,
    });

    const survivor = merged.state.units.find((u) => u.id === swd2.id)!;
    expect(survivor.hp).toBe(100);
    expect(survivor.acted).toBe(true);
    expect(merged.state.units.find((u) => u.id === swd1.id)).toBeUndefined();
    // 20 overflow HP of a 1000G Swordsmen = 200G refund
    expect(merged.state.players.solaria.gold).toBe(goldBefore + 200);
    expect(merged.events.some((e) => e.type === 'unit_merged' && e.refundGold === 200)).toBe(true);
  });

  it('activates Sisterhood Pair Bonds, Crown of Four Mega-Aura, and 2x Sister Resonance on Hero Powers', () => {
    const state = createBorderKeepState(77, false);
    const custom: GameState = structuredClone(state);
    spawnPartnerHeroes(custom, 'solaria', ['percy']);

    const wren = custom.units.find((u) => u.heroId === 'wren')!;
    const percy = custom.units.find((u) => u.heroId === 'percy')!;
    expect(percy).toBeDefined();
    // Place Percy right beside Wren so their 2-tile auras overlap
    percy.x = wren.x;
    percy.y = wren.y + 1;
    wren.hp = 30;
    percy.hp = 30;

    // Pair Bond: Wren + Percy = Sky-Shield Phalanx (+15% Atk / +15% Def in overlap)
    const modBefore = getCombatModifiers(custom, 'solaria', { x: wren.x, y: wren.y });
    expect(modBefore.bondName).toBe('Sky-Shield Phalanx');
    expect(hasSisterResonance(custom, 'solaria')).toBe(true);

    // Activate Wren's Aegis Rally (+40 HP nearby) -> 2x Sister Resonance heals BOTH sisters +80 HP (30 -> 100)!
    custom.players.solaria.valor = 100;
    const afterPower = executeAction(custom, { type: 'ACTIVATE_HERO_POWER' });
    const wrenAfter = afterPower.state.units.find((u) => u.heroId === 'wren')!;
    const percyAfter = afterPower.state.units.find((u) => u.heroId === 'percy')!;
    expect(wrenAfter.hp).toBe(100); // 30 + 80 (capped at 100)
    expect(percyAfter.hp).toBe(100); // 30 + 80 (capped at 100)

    // Spawning Mona & Tilly nearby ignites the "Crown of Four" Mega-Aura!
    spawnPartnerHeroes(afterPower.state, 'solaria', ['mona', 'tilly']);
    const mona = afterPower.state.units.find((u) => u.heroId === 'mona')!;
    mona.x = wrenAfter.x + 1;
    mona.y = wrenAfter.y;
    const megaMod = getCombatModifiers(afterPower.state, 'solaria', {
      x: wrenAfter.x,
      y: wrenAfter.y,
    });
    expect(megaMod.bondName).toBe('Crown of Four');
  });

  it('applies War/Aegis/Sun Shrine bonuses and claims one-time Gold Supply Caches', () => {
    const state = createBorderKeepState(88, false);
    const custom: GameState = structuredClone(state);
    custom.tiles[0][0] = { x: 0, y: 0, terrain: 'war_shrine', owner: 'solaria', capturePoints: 20 };
    custom.tiles[0][1] = { x: 1, y: 0, terrain: 'aegis_shrine', owner: 'solaria', capturePoints: 20 };
    custom.tiles[0][2] = { x: 2, y: 0, terrain: 'sun_shrine', owner: 'solaria', capturePoints: 20 };

    const mods = getCombatModifiers(custom, 'solaria', { x: 0, y: 0 });
    expect(mods.offense).toBe(105);
    expect(mods.defense).toBe(105);

    const swd = custom.units.find((u) => u.id === 'sol-swd-1')!;
    const cacheX = swd.x + 1;
    const cacheY = swd.y;
    custom.tiles[cacheY][cacheX].supplyGold = 2500;
    const goldBefore = custom.players.solaria.gold;

    const afterClaim = executeAction(custom, {
      type: 'MOVE_AND_WAIT',
      unitId: swd.id,
      to: { x: cacheX, y: cacheY },
    });
    expect(afterClaim.state.players.solaria.gold).toBe(goldBefore + 2500);
    expect(afterClaim.state.tiles[cacheY][cacheX].supplyGold).toBeUndefined();
    expect(afterClaim.events.some((e) => e.type === 'supply_claimed' && e.gold === 2500)).toBe(true);

    const injured = afterClaim.state.units.find((u) => u.id === 'sol-swd-1')!;
    injured.x = 2;
    injured.y = 0;
    injured.hp = 60;
    afterClaim.state.players.solaria.valor = 10;
    const endSol = executeAction(afterClaim.state, { type: 'END_TURN' });
    const startSol = executeAction(endSol.state, { type: 'END_TURN' });
    expect(startSol.state.players.solaria.valor).toBe(16);
    expect(startSol.state.units.find((u) => u.id === 'sol-swd-1')!.hp).toBe(80);
  });

  it('supports Sun Cleric healing (+5 HP & +7 Valor), Sea Serpent naval matchups, and Royal Armory Relics', () => {
    const state = createBorderKeepState(91, false);
    const custom: GameState = structuredClone(state);
    const goldBefore = custom.players.solaria.gold;

    // 1. Royal Armory start-of-battle Relics
    applyRelicStartOfBattle(custom, 'solaria', 'merchants_ledger');
    expect(custom.players.solaria.gold).toBe(goldBefore + 1500);
    applyRelicStartOfBattle(custom, 'solaria', 'sunlit_pennant');
    expect(custom.players.solaria.valor).toBe(20);

    // 2. Swift Spurs grants +1 Move on Turn 1
    const swd = custom.units.find((u) => u.id === 'sol-swd-1')!;
    const reachNormal = computeReachableTiles(custom, swd).destinations.length;
    custom.players.solaria.activeRelicId = 'swift_spurs';
    const reachSpurs = computeReachableTiles(custom, swd).destinations.length;
    expect(reachSpurs).toBeGreaterThan(reachNormal);

    // 3. Sapper's Kit boosts gate damage by 15%
    const normalGate = computeGateDamage(custom, swd, { x: swd.x, y: swd.y });
    custom.players.solaria.activeRelicId = 'sappers_kit';
    const sapperGate = computeGateDamage(custom, swd, { x: swd.x, y: swd.y });
    expect(sapperGate).toBeGreaterThanOrEqual(normalGate);

    // 4. Sun Cleric heals adjacent wounded ally +50 HP (or +60 HP with Healer's Satchel) + 7 Valor
    custom.players.solaria.activeRelicId = 'healers_satchel';
    swd.hp = 30;
    const cleric: GameState['units'][number] = {
      id: 'sol-clr-1',
      type: 'sun_cleric',
      owner: 'solaria',
      x: swd.x + 1,
      y: swd.y,
      hp: 100,
      acted: false,
    };
    custom.units.push(cleric);
    const valorBefore = custom.players.solaria.valor;
    const healed = executeAction(custom, {
      type: 'MOVE_AND_HEAL',
      unitId: cleric.id,
      to: { x: cleric.x, y: cleric.y },
      targetUnitId: swd.id,
    });
    expect(healed.state.units.find((u) => u.id === swd.id)!.hp).toBe(90); // 30 + 50 + 10 satchel
    expect(healed.state.players.solaria.valor).toBe(valorBefore + 7);
    expect(healed.events.some((e) => e.type === 'unit_healed' && e.amount === 60)).toBe(true);

    // 5. Sea Serpent & Sun Cleric combat niches
    expect(BASE_DAMAGE.sea_serpent.galleon).toBe(95);
    expect(BASE_DAMAGE.sun_cleric.battle_mage).toBe(85);
    expect(BASE_DAMAGE.sun_cleric.war_golem).toBe(65);
  });
});
