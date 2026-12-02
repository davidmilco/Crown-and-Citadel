import { describe, expect, it } from 'vitest';
import { getMissionById } from '@/data/campaign';
import { MAP_REGISTRY } from '@/data/maps';
import { executeAction } from '@/engine/actions';
import { evaluateMissionTriggers } from '@/engine/campaign';
import { computeCombatPreview, getHealableAllies } from '@/engine/combat';
import { getActiveBondAt, getCombatModifiers, getCoveringHeroes, hasSisterResonance } from '@/engine/heroes';
import {
  computeReachableTiles,
  getDismountableTiles,
  getMountableTandemSisters,
} from '@/engine/pathfinding';

describe('Phase 7.5 — Auto Hero Respawn, Act I Secret Trigger & Mona Tandem Mount', () => {
  it('sits out 1 full turn when a Hero falls, then automatically respawns even if the Citadel is occupied', () => {
    const state = MAP_REGISTRY.border_keep.create(7501, true, 'wren', 'garrick');
    // Simulate Wren falling on the enemy turn -> heroCooldown = 2
    state.units = state.units.filter((u) => u.heroId !== 'wren');
    state.players.solaria.heroCooldown = 2;
    state.players.solaria.gold = 0; // Free respawn!
    state.activeRealm = 'ironhold';
    state.units.push({
      id: 'citadel-blocker',
      type: 'swordsmen',
      owner: 'solaria',
      x: 0,
      y: 3,
      hp: 100,
      acted: false,
    });

    // Enemy ends turn -> Solaria's very next turn starts: Wren must STILL sit out 1 full turn!
    const solTurn1 = executeAction(state, { type: 'END_TURN' });
    expect(solTurn1.state.players.solaria.heroCooldown).toBe(1);
    expect(solTurn1.state.units.find((u) => u.heroId === 'wren')).toBeUndefined();

    // Solaria ends turn -> Ironhold ends turn -> Solaria's following turn starts: Wren auto-respawns!
    const irnTurn2 = executeAction(solTurn1.state, { type: 'END_TURN' }).state;
    const solTurn2 = executeAction(irnTurn2, { type: 'END_TURN' });
    const respawned = solTurn2.state.units.find((u) => u.heroId === 'wren');
    expect(respawned).toBeDefined();
    expect(respawned!.hp).toBe(100);
    expect(respawned!.acted).toBe(false);
    // Spawned adjacent to the occupied Citadel (0,3)
    expect(Math.abs(respawned!.x - 0) + Math.abs(respawned!.y - 3)).toBe(1);
    expect(solTurn2.events.some((e) => e.type === 'resummon_hero' && e.heroId === 'wren')).toBe(true);
  });

  it('unlocks Act I Secret Mission when capturing the lower-right Village (20,16) in M4 Iron Valley', () => {
    const m4 = getMissionById('act1_m4')!;
    expect(m4.clueTile).toEqual({ x: 20, y: 16 });
    const state = MAP_REGISTRY.iron_valley.create(7502, true);

    const trig = evaluateMissionTriggers(
      state,
      m4,
      [
        {
          type: 'property_captured',
          coord: { x: 20, y: 16 },
          newOwner: 'solaria',
          terrain: 'village',
        },
      ],
      []
    );
    expect(trig.unlockedSecretIds).toContain('act1_secret');
    expect(trig.dialogue.length).toBeGreaterThanOrEqual(2);
  });

  it('supports Mona Arcane Ride-Along: 200 HP mount, perfect Aura/Bond overlap, double strike, equal HP split on dismount, and dual retreat on KO', () => {
    const state = MAP_REGISTRY.timber_keep_trail.create(7503, true, 'mona', 'garrick');
    // Spawn Percy right beside Mona
    state.units.push({
      id: 'sol-percy',
      type: 'hero_gryphon',
      owner: 'solaria',
      x: 3,
      y: 4,
      hp: 80,
      acted: false,
      heroId: 'percy',
    });
    const mona = state.units.find((u) => u.heroId === 'mona')!;
    mona.hp = 60;
    const percy = state.units.find((u) => u.id === 'sol-percy')!;

    // 1. Mount Mona onto Percy -> 80 + 60 = 140 HP, flying carrier, 100% overlapping Aura & Bond!
    const reach = computeReachableTiles(state, mona);
    expect(getMountableTandemSisters(state, mona, reach).map((u) => u.id)).toContain('sol-percy');

    const mountedRes = executeAction(state, {
      type: 'MOUNT_TANDEM',
      unitId: mona.id,
      carrierId: percy.id,
    });
    expect(mountedRes.events.some((e) => e.type === 'tandem_mounted' && e.combinedHp === 140)).toBe(
      true
    );
    const tandem = mountedRes.state.units.find((u) => u.id === 'sol-percy')!;
    expect(tandem.hp).toBe(140);
    expect(tandem.tandemPartnerHeroId).toBe('mona');
    expect(mountedRes.state.units.find((u) => u.id === mona.id)).toBeUndefined();

    // Perfect Aura Overlap + Sisterhood Bond + 2x Resonance!
    expect(getCoveringHeroes(mountedRes.state, 'solaria', tandem).length).toBe(2);
    expect(getActiveBondAt(mountedRes.state, 'solaria', tandem)).not.toBeNull();
    expect(hasSisterResonance(mountedRes.state, 'solaria')).toBe(true);

    // 2. Double Attack deals significantly more damage than solo Percy
    const enemy = mountedRes.state.units.find((u) => u.owner === 'ironhold')!;
    enemy.x = tandem.x + 1;
    enemy.y = tandem.y;
    enemy.hp = 100;
    const tandemPreview = computeCombatPreview(mountedRes.state, tandem, tandem, enemy);
    const soloCopy = structuredClone(mountedRes.state);
    const soloPercy = soloCopy.units.find((u) => u.id === 'sol-percy')!;
    soloPercy.tandemPartnerHeroId = undefined;
    soloPercy.tandemPartnerUnitType = undefined;
    soloPercy.hp = 70;
    const soloPreview = computeCombatPreview(soloCopy, soloPercy, soloPercy, enemy);
    expect(tandemPreview.attackerDamageExpected).toBeGreaterThan(
      soloPreview.attackerDamageExpected
    );

    // 2b. Sun Cleric can heal a wounded 200-HP Tandem unit (e.g. 120/200 -> 170/200)!
    const healCopy = structuredClone(mountedRes.state);
    const woundedTandem = healCopy.units.find((u) => u.id === 'sol-percy')!;
    woundedTandem.hp = 120;
    const cleric = healCopy.units.find((u) => u.type === 'sun_cleric')!;
    const adjTile = getDismountableTiles(healCopy, woundedTandem, woundedTandem)[0];
    healCopy.units = healCopy.units.filter(
      (u) => u.id === cleric.id || u.x !== adjTile.x || u.y !== adjTile.y
    );
    cleric.x = adjTile.x;
    cleric.y = adjTile.y;
    cleric.acted = false;
    expect(getHealableAllies(healCopy, cleric, cleric).some((u) => u.id === woundedTandem.id)).toBe(
      true
    );
    const healedRes = executeAction(healCopy, {
      type: 'MOVE_AND_HEAL',
      unitId: cleric.id,
      to: { x: cleric.x, y: cleric.y },
      targetUnitId: woundedTandem.id,
    });
    expect(healedRes.state.units.find((u) => u.id === woundedTandem.id)!.hp).toBe(170);

    // 3. Dismount splits remaining 140 HP equally -> 70 HP Percy + 70 HP Mona, both acted!
    const dismountTiles = getDismountableTiles(mountedRes.state, tandem, tandem);
    expect(dismountTiles.length).toBeGreaterThan(0);
    const dismountRes = executeAction(mountedRes.state, {
      type: 'DISMOUNT_TANDEM',
      unitId: tandem.id,
      to: { x: tandem.x, y: tandem.y },
      dismountTo: dismountTiles[0],
    });
    const percyAfter = dismountRes.state.units.find((u) => u.id === 'sol-percy')!;
    const monaAfter = dismountRes.state.units.find((u) => u.heroId === 'mona')!;
    expect(percyAfter.hp).toBe(70);
    expect(monaAfter.hp).toBe(70);
    expect(percyAfter.acted).toBe(true);
    expect(monaAfter.acted).toBe(true);
    expect(percyAfter.tandemPartnerHeroId).toBeUndefined();

    // 4. If Tandem mega-unit falls, BOTH Heroes retreat!
    const lethalState = structuredClone(mountedRes.state);
    const weakTandem = lethalState.units.find((u) => u.id === 'sol-percy')!;
    weakTandem.hp = 1;
    const killer = lethalState.units.find((u) => u.owner === 'ironhold')!;
    killer.type = 'battle_mage';
    killer.acted = false;
    const targetTile = dismountTiles[0];
    lethalState.units = lethalState.units.filter(
      (u) => u.id === killer.id || u.x !== targetTile.x || u.y !== targetTile.y
    );
    killer.x = targetTile.x;
    killer.y = targetTile.y;
    lethalState.activeRealm = 'ironhold';
    const koRes = executeAction(lethalState, {
      type: 'MOVE_AND_ATTACK',
      unitId: killer.id,
      to: { x: killer.x, y: killer.y },
      targetUnitId: weakTandem.id,
    });
    const retreats = koRes.events.filter((e) => e.type === 'hero_retreated');
    expect(retreats.length).toBe(2);
  });

  it('executes Percy Gale Swoop: hits enemy directly behind and halves primary counterattack damage', () => {
    const baseState = MAP_REGISTRY.beacon_spire.create(7510, true, 'percy', 'vespera');
    const percy = baseState.units.find((u) => u.heroId === 'percy')!;
    const front = baseState.units.find((u) => u.id === 'irn-pik-1')!; // (8,3)
    const behind = baseState.units.find((u) => u.id === 'irn-mag-1')!; // (9,3)
    percy.x = 7;
    percy.y = 3;

    // Compare counter damage without vs with Gale Swoop
    const previewNoMastery = computeCombatPreview(baseState, percy, { x: 7, y: 3 }, front);
    expect(previewNoMastery.galeSwoopActive).toBe(false);

    baseState.players.solaria.unlockedMasteries = ['percy_gale_swoop'];
    const previewSwoop = computeCombatPreview(baseState, percy, { x: 7, y: 3 }, front);
    expect(previewSwoop.galeSwoopActive).toBe(true);
    expect(previewSwoop.galeSwoopSecondaryDamage).toBeGreaterThan(0);
    expect(previewSwoop.counterDamageExpected).toBe(
      Math.floor(previewNoMastery.counterDamageExpected * 0.5)
    );

    const res = executeAction(baseState, {
      type: 'MOVE_AND_ATTACK',
      unitId: percy.id,
      to: { x: 7, y: 3 },
      targetUnitId: front.id,
    });
    const swoopEv = res.events.find((e) => e.type === 'gale_swoop');
    expect(swoopEv).toBeDefined();
    const behindAfter = res.state.units.find((u) => u.id === behind.id);
    expect(!behindAfter || behindAfter.hp < 100).toBe(true);
  });

  it('executes Wren Royal Aegis: -20% damage taken and +2 HP/turn passive heal on adjacent allies', () => {
    const state = MAP_REGISTRY.high_watch_ruin.create(7511, true, 'wren', 'kael');
    const adjAlly = state.units.find((u) => u.id === 'sol-pik-1')!; // adjacent to Wren at (6,10), hp 70
    const enemy = state.units.find((u) => u.id === 'irn-swd-1')!;
    enemy.x = 6;
    enemy.y = 9;

    const noAegisPreview = computeCombatPreview(state, enemy, { x: 6, y: 9 }, adjAlly);
    state.players.solaria.unlockedMasteries = ['wren_royal_aegis'];
    const withAegisPreview = computeCombatPreview(state, enemy, { x: 6, y: 9 }, adjAlly);
    expect(withAegisPreview.royalAegisActive).toBe(true);
    expect(withAegisPreview.attackerDamageExpected).toBe(
      Math.floor(noAegisPreview.attackerDamageExpected * 0.8)
    );

    // Passive +20 internal HP (+2 displayed HP) heal at start of Solaria's turn
    const t1 = executeAction(state, { type: 'END_TURN' }).state;
    const t2 = executeAction(t1, { type: 'END_TURN' });
    const healedAlly = t2.state.units.find((u) => u.id === 'sol-pik-1')!;
    expect(healedAlly.hp).toBe(90); // 70 + 20 = 90
  });

  it('executes Tilly Relentless Charge once per turn on KO, including when carrying her twin Mona', () => {
    const state = MAP_REGISTRY.glacier_basin.create(7512, true, 'tilly', 'malakor');
    state.players.solaria.unlockedMasteries = ['mona_ride_along', 'tilly_relentless_charge'];
    const tilly = state.units.find((u) => u.heroId === 'tilly')!;
    // Twin-mount Mona onto Tilly!
    tilly.hp = 200;
    tilly.tandemPartnerHeroId = 'mona';
    tilly.tandemPartnerUnitType = 'hero_stormmage';

    const target1 = state.units.find((u) => u.id === 'irn-swd-1')!;
    target1.x = tilly.x + 1;
    target1.y = tilly.y;
    target1.hp = 10;

    const target2 = state.units.find((u) => u.id === 'irn-mag-1')!;
    target2.x = tilly.x + 2;
    target2.y = tilly.y;
    target2.hp = 10;

    // First KO triggers Relentless Charge -> Twin-Mounted Tilly + Mona stays ready (acted === false)!
    const ko1 = executeAction(state, {
      type: 'MOVE_AND_ATTACK',
      unitId: tilly.id,
      to: { x: tilly.x, y: tilly.y },
      targetUnitId: target1.id,
    });
    expect(ko1.events.some((e) => e.type === 'relentless_charge' && e.heroId === 'tilly')).toBe(
      true
    );
    const tillyAfter1 = ko1.state.units.find((u) => u.id === tilly.id)!;
    expect(tillyAfter1.acted).toBe(false);

    // Second KO in the same turn consumes the turn (only 1 refresh per turn!)
    const ko2 = executeAction(ko1.state, {
      type: 'MOVE_AND_ATTACK',
      unitId: tilly.id,
      to: { x: target1.x, y: target1.y },
      targetUnitId: target2.id,
    });
    const tillyAfter2 = ko2.state.units.find((u) => u.id === tilly.id)!;
    expect(tillyAfter2.acted).toBe(true);
  });

  it('boosts overlapping Sisterhood Pair Bonds by +10% Atk/Def with Royal Citadel Blessing', () => {
    const state = MAP_REGISTRY.river_wall_dockyard.create(7513, true, 'wren', 'malakor');
    const wren = state.units.find((u) => u.heroId === 'wren')!;
    state.units.push({
      id: 'sol-percy',
      type: 'hero_gryphon',
      owner: 'solaria',
      x: wren.x + 1,
      y: wren.y,
      hp: 100,
      acted: false,
      heroId: 'percy',
    });

    const before = getCombatModifiers(state, 'solaria', { x: wren.x, y: wren.y });
    state.players.solaria.unlockedMasteries = ['royal_citadel_blessing'];
    const after = getCombatModifiers(state, 'solaria', { x: wren.x, y: wren.y });
    expect(after.offense).toBe(before.offense + 10);
    expect(after.defense).toBe(before.defense + 10);
  });

  it('unlocks all 4 Act II & III Secret Missions via their fair telegraphed triggers', () => {
    // Act II-A M8: KO irn-courier on Turn 4 -> unlocks act2a_secret (Turn 6 does NOT)
    const m8a = getMissionById('act2a_m8')!;
    const s8a = MAP_REGISTRY.golem_foundry.create(7514, true);
    s8a.turn = 6;
    const late8a = evaluateMissionTriggers(
      s8a,
      m8a,
      [{ type: 'unit_destroyed', unitId: 'irn-courier', coord: { x: 10, y: 7 } }],
      []
    );
    expect(late8a.unlockedSecretIds).not.toContain('act2a_secret');
    s8a.turn = 4;
    const onTime8a = evaluateMissionTriggers(
      s8a,
      m8a,
      [{ type: 'unit_destroyed', unitId: 'irn-courier', coord: { x: 10, y: 7 } }],
      []
    );
    expect(onTime8a.unlockedSecretIds).toContain('act2a_secret');

    // Act II-B M8B: KO irn-courier on Turn 5 -> unlocks act2b_secret
    const m8b = getMissionById('act2b_m8')!;
    const s8b = MAP_REGISTRY.saboteur_bridge.create(7515, true);
    s8b.turn = 5;
    const onTime8b = evaluateMissionTriggers(
      s8b,
      m8b,
      [{ type: 'unit_destroyed', unitId: 'irn-courier', coord: { x: 14, y: 4 } }],
      []
    );
    expect(onTime8b.unlockedSecretIds).toContain('act2b_secret');

    // Act III-A M12A: Reach glowing Sun-Cairn (10,12) -> unlocks act3a_secret
    const m12a = getMissionById('act3a_m12')!;
    const s12a = MAP_REGISTRY.garricks_honor.create(7516, true);
    const solUnitA = s12a.units.find((u) => u.owner === 'solaria')!;
    const reach12a = evaluateMissionTriggers(
      s12a,
      m12a,
      [{ type: 'move', unitId: solUnitA.id, path: [{ x: 10, y: 11 }, { x: 10, y: 12 }] }],
      []
    );
    expect(reach12a.unlockedSecretIds).toContain('act3a_secret');

    // Act III-B M12B: Reach glowing Sun-Vault Pier (10,11) -> unlocks act3b_secret
    const m12b = getMissionById('act3b_m12')!;
    const s12b = MAP_REGISTRY.tide_of_iron.create(7517, true);
    const solUnitB = s12b.units.find((u) => u.owner === 'solaria')!;
    const reach12b = evaluateMissionTriggers(
      s12b,
      m12b,
      [{ type: 'move', unitId: solUnitB.id, path: [{ x: 9, y: 11 }, { x: 10, y: 11 }] }],
      []
    );
    expect(reach12b.unlockedSecretIds).toContain('act3b_secret');
  });
});
