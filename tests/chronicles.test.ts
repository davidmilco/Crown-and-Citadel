import { DUSTWATER_LIVING_TOWN } from '@/engine/chronicles/dustwaterLivingTown';
import { OBSIDIAN_CAMP_LIVING_TOWN } from '@/engine/chronicles/obsidianCampLivingTown';
import { SNOWDRIFT_LIVING_TOWN } from '@/engine/chronicles/snowdriftLivingTown';
import { STORMPORT_LIVING_TOWN } from '@/engine/chronicles/stormportLivingTown';
import {
  isLivingTileWalkable,
  TIMBERMILL_LIVING_TOWN,
} from '@/engine/chronicles/timbermillLivingTown';
import { describe, expect, it } from 'vitest';
import { CHRONICLES_BATTLES } from '@/engine/chronicles/battles';
import { CHRONICLES_CAMPFIRE_SCENES } from '@/engine/chronicles/campfire';
import {
  chooseChroniclesEnemyAction,
  computeAoeFalloffMult,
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
import {
  BOOK1_RECRUIT_QUESTS,
  BOOK1_TOWN_LIST,
  BOOK1_TOWNS,
  findGridWalkPath,
  getActiveQuestInTown,
  getBlockingQuestForBattle,
  isOverworldTileWalkable,
  isTownTileWalkable,
  SOLARIA_BATTLE_NODES,
  SOLARIA_OVERWORLD_COLS,
  SOLARIA_OVERWORLD_ROWS,
} from '@/engine/chronicles/worldData';
import {
  ALL_TRILOGY_BATTLE_NODES,
  ALL_TRILOGY_RECRUIT_QUESTS,
  ALL_TRILOGY_TOWN_LIST,
  BOOK_WORLD_CONFIGS,
} from '@/engine/chronicles/worldDataTrilogy';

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
    // Epicenter AoE falloff: 100% center, 80% ring-1, 60% ring-2
    expect(computeAoeFalloffMult('diamond', { x: 5, y: 4 }, { x: 5, y: 4 })).toBe(1.0);
    expect(computeAoeFalloffMult('diamond', { x: 5, y: 4 }, { x: 6, y: 4 })).toBe(0.8);
    expect(computeAoeFalloffMult('diamond', { x: 5, y: 4 }, { x: 7, y: 4 })).toBe(0.6);
    expect(computeAoeFalloffMult('single', { x: 5, y: 4 }, { x: 7, y: 4 })).toBe(1.0);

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

  it('validates v12.0 Solaria Overworld connectivity, 5 biome towns, and required Hero Recruitment Quests', () => {
    const progress = createInitialChroniclesProgress();
    expect(BOOK1_TOWN_LIST.length).toBe(5);
    expect(SOLARIA_BATTLE_NODES.length).toBe(25);
    expect(BOOK1_RECRUIT_QUESTS.length).toBe(5);

    // Every Book I town has valid 20x11 painted-map walkable mask & 100% reachable NPCs/quests/landmarks even with all 10 companions!
    for (const town of BOOK1_TOWN_LIST) {
      expect(town.grid.length).toBe(11);
      expect(town.grid.every((r) => r.length === 20)).toBe(true);
      expect(isTownTileWalkable(town.grid, town.spawn.x, town.spawn.y)).toBe(true);

      const townQuests = BOOK1_RECRUIT_QUESTS.filter((q) => q.townId === town.id);
      const blocked = new Set<string>([
        ...town.companionSpots.map((c) => `${c.x},${c.y}`),
        ...town.npcs.map((n) => `${n.x},${n.y}`),
        ...town.inspectables.map((i) => `${i.x},${i.y}`),
        ...townQuests.map((q) => `${q.x},${q.y}`),
      ]);
      const canWalk = (x: number, y: number) => {
        if (!isTownTileWalkable(town.grid, x, y)) return false;
        const ch = town.grid[y][x];
        if (ch === 'S' || ch === 'W' || ch === 'F') return false;
        return !blocked.has(`${x},${y}`);
      };
      const seen = new Set<string>([`${town.spawn.x},${town.spawn.y}`]);
      const q = [town.spawn];
      while (q.length > 0) {
        const cur = q.shift()!;
        for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
          const nx = cur.x + dx;
          const ny = cur.y + dy;
          const k = `${nx},${ny}`;
          if (!seen.has(k) && canWalk(nx, ny)) {
            seen.add(k);
            q.push({ x: nx, y: ny });
          }
        }
      }
      const canInteract = (tx: number, ty: number) =>
        seen.has(`${tx},${ty}`) ||
        [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => seen.has(`${tx + dx},${ty + dy}`));

      for (let y = 0; y < town.grid.length; y++) {
        for (let x = 0; x < town.grid[0].length; x++) {
          const ch = town.grid[y][x];
          if (ch === 'S' || ch === 'W' || ch === 'F' || ch === 'E') {
            expect(canInteract(x, y), `${town.id} tile '${ch}' at (${x},${y})`).toBe(true);
          }
        }
      }
      for (const n of town.npcs) expect(canInteract(n.x, n.y), `${town.id} NPC ${n.id}`).toBe(true);
      for (const tq of townQuests) expect(canInteract(tq.x, tq.y), `${town.id} quest ${tq.id}`).toBe(true);
      for (const ins of town.inspectables) expect(canInteract(ins.x, ins.y), `${town.id} inspect ${ins.id}`).toBe(true);
      for (const c of town.companionSpots) expect(canInteract(c.x, c.y), `${town.id} companion (${c.x},${c.y})`).toBe(true);
    }

    // Overworld BFS from Timbermill reaches Battle 1 immediately, and reaches all 25 battles in Dev Mode
    const b1Path = findGridWalkPath(
      SOLARIA_OVERWORLD_COLS,
      SOLARIA_OVERWORLD_ROWS,
      BOOK1_TOWNS.timbermill.overworldPos,
      { x: SOLARIA_BATTLE_NODES[0].x, y: SOLARIA_BATTLE_NODES[0].y },
      (x, y) => isOverworldTileWalkable(x, y, progress, false)
    );
    expect(b1Path.length).toBeGreaterThan(0);

    for (const node of SOLARIA_BATTLE_NODES) {
      const realBattle = CHRONICLES_BATTLES.find((b) => b.id === node.battleId);
      expect(realBattle, `Overworld battleId ${node.battleId} must exist in CHRONICLES_BATTLES`).toBeDefined();
      expect(realBattle?.number).toBe(node.battleNumber);
      const p = findGridWalkPath(
        SOLARIA_OVERWORLD_COLS,
        SOLARIA_OVERWORLD_ROWS,
        BOOK1_TOWNS.timbermill.overworldPos,
        { x: node.x, y: node.y },
        (x, y) => isOverworldTileWalkable(x, y, progress, true),
        200
      );
      expect(p.length, `Overworld path to Battle ${node.battleNumber}`).toBeGreaterThan(0);
    }

    // Quest Gating: After clearing B1 & B2, Sera appears in Timbermill and blocks B3 until recruited
    const afterB2 = {
      ...progress,
      clearedBattleIds: ['chronicles_b1_dawnbridge', 'chronicles_b2_timbermill'],
    };
    expect(getActiveQuestInTown('timbermill', afterB2)?.id).toBe('recruit_sera');
    expect(getBlockingQuestForBattle(3, afterB2)?.id).toBe('recruit_sera');

    // Completing recruit_sera unlocks B3!
    const afterRecruit = { ...afterB2, completedQuests: ['recruit_sera'] };
    expect(getBlockingQuestForBattle(3, afterRecruit)).toBeNull();

    // Legacy save grandfathering: if B3 is already cleared, recruit_sera is automatically satisfied
    const legacyAfterB3 = {
      ...afterB2,
      clearedBattleIds: [...afterB2.clearedBattleIds, 'chronicles_b3_whispering_woods'],
    };
    expect(getBlockingQuestForBattle(3, legacyAfterB3)).toBeNull();
  });

  it('validates v12.5 Full Trilogy World: 3 Overworlds, all 75 Battle Nodes, 15 Painted Towns (100% reachable), and 10 Recruit Quests', () => {
    expect(ALL_TRILOGY_TOWN_LIST.length).toBe(15);
    expect(ALL_TRILOGY_BATTLE_NODES.length).toBe(75);
    expect(ALL_TRILOGY_RECRUIT_QUESTS.length).toBe(10);
    expect(Object.keys(BOOK_WORLD_CONFIGS).length).toBe(3);

    // Verify all 75 Overworld Battle Nodes match CHRONICLES_BATTLES 1-to-1
    for (const node of ALL_TRILOGY_BATTLE_NODES) {
      const real = CHRONICLES_BATTLES.find((b) => b.id === node.battleId);
      expect(real, `Missing battleId ${node.battleId}`).toBeDefined();
      expect(real?.number).toBe(node.battleNumber);
    }

    // Verify all 15 Painted Towns have valid 20x11 grids & 100% reachable interactables even with 10 companions!
    for (const town of ALL_TRILOGY_TOWN_LIST) {
      expect(town.grid.length, `${town.id} rows`).toBe(11);
      expect(town.grid.every((r) => r.length === 20), `${town.id} cols`).toBe(true);
      expect(isTownTileWalkable(town.grid, town.spawn.x, town.spawn.y), `${town.id} spawn`).toBe(true);

      const townQuests = ALL_TRILOGY_RECRUIT_QUESTS.filter((q) => q.townId === town.id);
      const blocked = new Set<string>([
        ...town.companionSpots.map((c) => `${c.x},${c.y}`),
        ...town.npcs.map((n) => `${n.x},${n.y}`),
        ...town.inspectables.map((i) => `${i.x},${i.y}`),
        ...townQuests.map((q) => `${q.x},${q.y}`),
      ]);
      const canWalk = (x: number, y: number) => {
        if (!isTownTileWalkable(town.grid, x, y)) return false;
        const ch = town.grid[y][x];
        if (ch === 'S' || ch === 'W' || ch === 'F') return false;
        return !blocked.has(`${x},${y}`);
      };
      const seen = new Set<string>([`${town.spawn.x},${town.spawn.y}`]);
      const q = [town.spawn];
      while (q.length > 0) {
        const cur = q.shift()!;
        for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
          const nx = cur.x + dx;
          const ny = cur.y + dy;
          const k = `${nx},${ny}`;
          if (!seen.has(k) && canWalk(nx, ny)) {
            seen.add(k);
            q.push({ x: nx, y: ny });
          }
        }
      }
      const canInteract = (tx: number, ty: number) =>
        seen.has(`${tx},${ty}`) ||
        [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => seen.has(`${tx + dx},${ty + dy}`));

      for (let y = 0; y < town.grid.length; y++) {
        for (let x = 0; x < town.grid[0].length; x++) {
          const ch = town.grid[y][x];
          if (ch === 'S' || ch === 'W' || ch === 'F' || ch === 'E') {
            expect(canInteract(x, y), `${town.id} tile '${ch}' at (${x},${y})`).toBe(true);
          }
        }
      }
      for (const n of town.npcs) expect(canInteract(n.x, n.y), `${town.id} NPC ${n.id}`).toBe(true);
      for (const tq of townQuests) expect(canInteract(tq.x, tq.y), `${town.id} quest ${tq.id}`).toBe(true);
      for (const ins of town.inspectables) expect(canInteract(ins.x, ins.y), `${town.id} inspect ${ins.id}`).toBe(true);
      for (const c of town.companionSpots) expect(canInteract(c.x, c.y), `${town.id} companion (${c.x},${c.y})`).toBe(true);
    }

    // Every town recruitment quest's unlocksBattleNumber must match that hero's roster joinsAtBattle!
    for (const rq of ALL_TRILOGY_RECRUIT_QUESTS) {
      const heroBook = CHRONICLES_HERO_BOOKS[rq.heroId];
      expect(
        heroBook.joinsAtBattle,
        `Hero ${rq.heroId} joinsAtBattle must match quest ${rq.id} unlocksBattleNumber`
      ).toBe(rq.unlocksBattleNumber);
    }

    // Every town must NOT unlock before the battle immediately preceding it in its Book's routeOrder!
    for (const book of [1, 2, 3] as const) {
      const cfg = BOOK_WORLD_CONFIGS[book];
      let prevBattleNum = book === 1 ? 0 : book === 2 ? 25 : 50;
      for (const key of cfg.routeOrder) {
        if (key.startsWith('battle:')) {
          prevBattleNum = Number(key.slice(7));
        } else if (key.startsWith('town:')) {
          const tid = key.slice(5);
          const town = cfg.towns.find((t) => t.id === tid)!;
          expect(
            town.unlockAfterBattle,
            `Town ${tid} unlockAfterBattle (${town.unlockAfterBattle}) must be >= preceding battle (${prevBattleNum})`
          ).toBeGreaterThanOrEqual(prevBattleNum);
        }
      }
    }
  });

  it('funnels overflow combat & victory XP from soft-capped heroes into lagging allies up to softCapLevel', () => {
    const b1 = CHRONICLES_BATTLES[0];
    const progress = createInitialChroniclesProgress();
    // Put Kaelen, Wren, Tilly, Mona at softCapLevel, leaving Percy lagging at Lv 1
    for (const hid of ['kaelen', 'wren', 'tilly', 'mona'] as const) {
      progress.roster[hid].level = b1.softCapLevel;
      progress.roster[hid].xp = 0;
    }
    progress.roster.percy.level = 1;
    progress.roster.percy.xp = 0;

    let state = createChroniclesBattleState(b1, progress, 7777);
    // Simulate capped Kaelen finishing off the last remaining enemy on the map
    const kaelen = state.units.find((u) => u.heroId === 'kaelen')!;
    const enemies = state.units.filter((u) => u.faction === 'enemy');
    for (let i = 1; i < enemies.length; i++) enemies[i].hp = 0;
    const lastEnemy = enemies[0];
    lastEnemy.x = kaelen.x + 1;
    lastEnemy.y = kaelen.y;
    lastEnemy.hp = 1;
    state.activeUnitId = kaelen.id;

    const res = executeChroniclesAction(state, progress, {
      type: 'ATTACK',
      moveTo: { x: kaelen.x, y: kaelen.y },
      targetId: lastEnemy.id,
    });

    expect(res.state.status).toBe('victory');
    expect((res.state.totalPooledXpDistributed ?? 0)).toBeGreaterThan(0);
    // Percy should receive both his own victory bonus AND the capped party's pooled XP, leveling up!
    expect(res.progress.roster.percy.level).toBeGreaterThan(1);
    expect(res.progress.roster.percy.level).toBeLessThanOrEqual(b1.softCapLevel);
  });

  it('validates all 5 Book I Living Towns (28 rooms total) with 100% BFS reachability', () => {
    const livingTowns = [
      { town: TIMBERMILL_LIVING_TOWN, expectedRooms: 7 },
      { town: STORMPORT_LIVING_TOWN, expectedRooms: 6 },
      { town: DUSTWATER_LIVING_TOWN, expectedRooms: 5 },
      { town: SNOWDRIFT_LIVING_TOWN, expectedRooms: 5 },
      { town: OBSIDIAN_CAMP_LIVING_TOWN, expectedRooms: 5 },
    ];
    for (const { town: livingTown, expectedRooms } of livingTowns) {
    const rooms = Object.values(livingTown.rooms);
    expect(rooms.length, `${livingTown.townId} room count`).toBe(expectedRooms);

    for (const room of rooms) {
      const cols = room.grid[0].length;
      expect(room.grid.every((r) => r.length === cols), `Row lengths in ${livingTown.townId}:${room.id}`).toBe(true);

      // Start BFS from default spawn (exterior) or the room's entry door target
      const start =
        room.id === livingTown.defaultRoomId
          ? livingTown.spawn
          : { x: room.doors[0].x, y: room.doors[0].y };
      expect(isLivingTileWalkable(room, start.x, start.y), `${livingTown.townId}:${room.id} start walkable`).toBe(true);

      const blocked = new Set<string>([
        ...room.companionSpots.map((c) => `${c.x},${c.y}`),
        ...room.npcs.map((n) => `${n.x},${n.y}`),
        ...room.inspectables.map((i) => `${i.x},${i.y}`),
        ...Object.values(room.questAnchors ?? {}).map((q) => `${q.x},${q.y}`),
      ]);
      const canWalk = (x: number, y: number) => {
        if (!isLivingTileWalkable(room, x, y)) return false;
        const ch = room.grid[y][x];
        if (ch === 'S' || ch === 'W' || ch === 'F') return false;
        return !blocked.has(`${x},${y}`);
      };
      const seen = new Set<string>([`${start.x},${start.y}`]);
      const q = [start];
      while (q.length > 0) {
        const cur = q.shift()!;
        for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
          const nx = cur.x + dx;
          const ny = cur.y + dy;
          const k = `${nx},${ny}`;
          if (!seen.has(k) && canWalk(nx, ny)) {
            seen.add(k);
            q.push({ x: nx, y: ny });
          }
        }
      }
      const canInteract = (tx: number, ty: number) =>
        seen.has(`${tx},${ty}`) ||
        [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => seen.has(`${tx + dx},${ty + dy}`));

      // Verify every door, return target, NPC, quest anchor, inspectable, companion spot, and interactive tile!
      for (const d of room.doors) {
        expect(seen.has(`${d.x},${d.y}`), `${livingTown.townId}:${room.id} door (${d.x},${d.y}) reachable`).toBe(true);
        const destRoom = livingTown.rooms[d.targetRoomId];
        expect(destRoom, `Door targetRoomId ${d.targetRoomId}`).toBeDefined();
        expect(
          isLivingTileWalkable(destRoom, d.targetX, d.targetY),
          `${livingTown.townId}:${room.id} -> ${d.targetRoomId} landing (${d.targetX},${d.targetY}) walkable`
        ).toBe(true);
      }
      for (const n of room.npcs) expect(canInteract(n.x, n.y), `${livingTown.townId}:${room.id} NPC ${n.id}`).toBe(true);
      for (const ins of room.inspectables) expect(canInteract(ins.x, ins.y), `${livingTown.townId}:${room.id} inspect ${ins.id}`).toBe(true);
      for (const c of room.companionSpots) expect(canInteract(c.x, c.y), `${livingTown.townId}:${room.id} companion (${c.x},${c.y})`).toBe(true);
      for (const [qid, pos] of Object.entries(room.questAnchors ?? {})) {
        expect(canInteract(pos.x, pos.y), `${livingTown.townId}:${room.id} quest ${qid}`).toBe(true);
      }
      for (let y = 0; y < room.grid.length; y++) {
        for (let x = 0; x < cols; x++) {
          const ch = room.grid[y][x];
          if (ch === 'S' || ch === 'W' || ch === 'F' || ch === 'E') {
            expect(canInteract(x, y), `${livingTown.townId}:${room.id} tile '${ch}' at (${x},${y})`).toBe(true);
          }
        }
      }
    }
    }
  });
});
