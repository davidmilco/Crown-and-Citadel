import { WING_GRANDMASTER_PUZZLES } from '@/data/puzzles/wingGrandmaster';
import { WING_HEROIC_PUZZLES } from '@/data/puzzles/wingHeroic';
import { WING_SIEGE_PUZZLES } from '@/data/puzzles/wingSiege';
import { WING_SKY_SEA_PUZZLES } from '@/data/puzzles/wingSkySea';
import type { PuzzleObjective, PuzzleTrial, PuzzleWingId } from '@/engine/puzzleEngine';
import type { GameState, HeroId, TerrainType, Tile, Unit } from '@/engine/types';

export type { PuzzleObjective, PuzzleTrial, PuzzleWingId };

export const PUZZLE_WINGS: Array<{ id: PuzzleWingId; icon: string }> = [
  { id: 'foundations', icon: '⚔' },
  { id: 'heroic', icon: '★' },
  { id: 'siege', icon: '⛏' },
  { id: 'sky_sea', icon: '⛵' },
  { id: 'grandmaster', icon: '♛' },
];

type LegacyPuzzleDef = Omit<PuzzleTrial, 'wing' | 'stars' | 'objective'>;

function makeGrid(width: number, height: number, fill: TerrainType = 'plains'): Tile[][] {
  const tiles: Tile[][] = [];
  for (let y = 0; y < height; y++) {
    const row: Tile[] = [];
    for (let x = 0; x < width; x++) {
      row.push({ x, y, terrain: fill });
    }
    tiles.push(row);
  }
  return tiles;
}

function buildPuzzleState(opts: {
  seed?: number;
  width: number;
  height: number;
  tiles: Tile[][];
  units: Unit[];
  solariaHero: HeroId;
  ironholdHero: HeroId;
  solariaValor?: number;
  fogOfWar?: boolean;
  introLog: string;
}): GameState {
  const seed = opts.seed ?? 7001;
  return {
    seed,
    rngState: seed,
    turn: 1,
    activeRealm: 'solaria',
    turnOrder: ['solaria', 'ironhold'],
    width: opts.width,
    height: opts.height,
    tiles: opts.tiles,
    units: opts.units,
    players: {
      solaria: {
        realm: 'solaria',
        name: 'Kingdom of Solaria',
        gold: 0,
        isCpu: false,
        heroId: opts.solariaHero,
        valor: opts.solariaValor ?? 0,
        heroPowerActive: false,
        heroCooldown: 0,
      },
      ironhold: {
        realm: 'ironhold',
        name: 'Ironhold Dominion',
        gold: 0,
        isCpu: true,
        heroId: opts.ironholdHero,
        valor: 0,
        heroPowerActive: false,
        heroCooldown: 0,
      },
    },
    winner: null,
    winReason: null,
    nextUnitSeq: 50,
    log: [opts.introLog],
    modifiers: opts.fogOfWar ? { fogOfWar: true, weather: 'clear', startingGold: 'standard' } : undefined,
  };
}

const FOUNDATIONS_RAW: LegacyPuzzleDef[] = [
  // INTENT: Teach Knights' Charge Crit (+15% Atk after moving 4+ tiles). Riding down the road 4 tiles to (6,3) is required to 1-shot the 75 HP Ballista.
  {
    id: 'puzzle_1_thunder_charge',
    number: 1,
    title: 'Trial I: The Thunder Charge',
    subtitle: 'Win in 1 Turn using Knights’ Charge Crit (+15% Atk)',
    conceptTag: '⚡ Charge Crit',
    hint: 'Knights trigger ⚡ Charge (+15% Atk) when moving 4+ tiles before attacking. Ride down the road from the left to strike with full momentum!',
    maxTurns: 1,
    solariaHero: 'wren',
    ironholdHero: 'garrick',
    createState: (seed = 7001) => {
      const tiles = makeGrid(10, 7, 'plains');
      for (let x = 1; x <= 7; x++) tiles[3][x].terrain = 'road';
      tiles[3][1] = { x: 1, y: 3, terrain: 'citadel', owner: 'solaria' };
      tiles[3][8] = { x: 8, y: 3, terrain: 'citadel', owner: 'ironhold' };
      return buildPuzzleState({
        seed,
        width: 10,
        height: 7,
        tiles,
        solariaHero: 'wren',
        ironholdHero: 'garrick',
        introLog: 'Puzzle Trial I: Defeat the Ironhold Ballista in 1 turn!',
        units: [
          { id: 'p1-knt', type: 'knights', owner: 'solaria', x: 2, y: 3, hp: 100, acted: false },
          { id: 'p1-bal', type: 'ballista', owner: 'ironhold', x: 7, y: 3, hp: 75, acted: false },
        ],
      });
    },
    solutionActions: [
      { type: 'MOVE_AND_ATTACK', unitId: 'p1-knt', to: { x: 6, y: 3 }, targetUnitId: 'p1-bal' },
    ],
  },
  // INTENT: Teach Tilly's Twin Thunder Hero Power (Breakthrough grants a 2nd action after breaching a Gate or scoring a KO). Must pop Hero Power, smash the Gate, then ride through to KO the Swordsmen.
  {
    id: 'puzzle_2_breakthrough',
    number: 2,
    title: 'Trial II: Twin Thunder Breakthrough',
    subtitle: 'Win in 1 Turn using Tilly’s Signature Breakthrough Power',
    conceptTag: '⚡ Hero Breakthrough',
    hint: 'Activate Tilly’s Twin Thunder (100 Valor) first! Breaching the Castle Gate or scoring a KO triggers ⚡ Breakthrough so Tilly can act a second time!',
    maxTurns: 1,
    solariaHero: 'tilly',
    ironholdHero: 'garrick',
    createState: (seed = 7002) => {
      const tiles = makeGrid(10, 7, 'plains');
      for (let y = 0; y < 7; y++) tiles[y][5].terrain = 'wall';
      tiles[3][5] = { x: 5, y: 3, terrain: 'gate', owner: 'ironhold', gateHp: 60 };
      tiles[3][1] = { x: 1, y: 3, terrain: 'citadel', owner: 'solaria' };
      tiles[3][8] = { x: 8, y: 3, terrain: 'citadel', owner: 'ironhold' };
      return buildPuzzleState({
        seed,
        width: 10,
        height: 7,
        tiles,
        solariaHero: 'tilly',
        ironholdHero: 'garrick',
        solariaValor: 100,
        introLog: 'Puzzle Trial II: Breach the Gate and rout the defender in 1 turn!',
        units: [
          { id: 'p2-tilly', type: 'hero_paladin', heroId: 'tilly', owner: 'solaria', x: 3, y: 3, hp: 100, acted: false },
          { id: 'p2-enemy', type: 'swordsmen', owner: 'ironhold', x: 7, y: 3, hp: 60, acted: false },
        ],
      });
    },
    solutionActions: [
      { type: 'ACTIVATE_HERO_POWER' },
      { type: 'MOVE_AND_ATTACK_GATE', unitId: 'p2-tilly', to: { x: 4, y: 3 }, gateCoord: { x: 5, y: 3 } },
      { type: 'MOVE_AND_ATTACK', unitId: 'p2-tilly', to: { x: 6, y: 3 }, targetUnitId: 'p2-enemy' },
    ],
  },
  // INTENT: Teach combining Mona's Starfall Ward AoE Hero Power with Pikemen Phalanx Crit (+15% Atk) to rout two healthy Ironhold Knights in 1 turn.
  {
    id: 'puzzle_3_starfall_phalanx',
    number: 3,
    title: 'Trial III: Starfall & Phalanx',
    subtitle: 'Win in 1 Turn combining Mona’s Solar Starfall AoE with Phalanx Crit',
    conceptTag: '✦ AoE + Phalanx',
    hint: 'Unleash Mona’s Starfall Ward to soften both Ironhold Knights (-2 HP AoE), then move your Pikemen adjacent to your Swordsmen for ⚡ Phalanx (+15% Atk)!',
    maxTurns: 1,
    solariaHero: 'mona',
    ironholdHero: 'kael',
    createState: (seed = 7003) => {
      const tiles = makeGrid(10, 7, 'plains');
      tiles[3][1] = { x: 1, y: 3, terrain: 'citadel', owner: 'solaria' };
      tiles[3][8] = { x: 8, y: 3, terrain: 'citadel', owner: 'ironhold' };
      return buildPuzzleState({
        seed,
        width: 10,
        height: 7,
        tiles,
        solariaHero: 'mona',
        ironholdHero: 'kael',
        solariaValor: 100,
        introLog: 'Puzzle Trial III: Rout both Ironhold Knights in 1 turn!',
        units: [
          { id: 'p3-mona', type: 'hero_stormmage', heroId: 'mona', owner: 'solaria', x: 4, y: 3, hp: 100, acted: false },
          { id: 'p3-pike', type: 'pikemen', owner: 'solaria', x: 4, y: 2, hp: 100, acted: false },
          { id: 'p3-swd', type: 'swordsmen', owner: 'solaria', x: 5, y: 4, hp: 100, acted: false },
          { id: 'p3-k1', type: 'knights', owner: 'ironhold', x: 6, y: 3, hp: 85, acted: false },
          { id: 'p3-k2', type: 'knights', owner: 'ironhold', x: 6, y: 4, hp: 90, acted: false },
        ],
      });
    },
    solutionActions: [
      { type: 'ACTIVATE_HERO_POWER' },
      { type: 'MOVE_AND_ATTACK', unitId: 'p3-pike', to: { x: 5, y: 3 }, targetUnitId: 'p3-k1' },
      { type: 'MOVE_AND_ATTACK', unitId: 'p3-swd', to: { x: 5, y: 4 }, targetUnitId: 'p3-k2' },
      { type: 'MOVE_AND_ATTACK', unitId: 'p3-mona', to: { x: 6, y: 5 }, targetUnitId: 'p3-k2' },
    ],
  },
  // INTENT: Teach order of operations with Sun Cleric healing + Mountain High Ground Crit (+15% Atk). Must heal the 50 HP Ballista BEFORE firing so it deals full damage to the 48 HP War Golem.
  {
    id: 'puzzle_4_high_ground_heal',
    number: 4,
    title: 'Trial IV: High Ground Siege',
    subtitle: 'Win in 1 Turn by healing a Mountain Ballista before firing',
    conceptTag: '✦ Order of Operations',
    hint: 'A wounded Ballista deals half damage! Have your Sun Cleric mend the Ballista (+5 HP) FIRST, then fire from the Mountain (⚡ High Ground +15% Atk)!',
    maxTurns: 1,
    solariaHero: 'wren',
    ironholdHero: 'kael',
    createState: (seed = 7004) => {
      const tiles = makeGrid(10, 7, 'plains');
      tiles[3][3].terrain = 'mountain';
      tiles[3][1] = { x: 1, y: 3, terrain: 'citadel', owner: 'solaria' };
      tiles[3][8] = { x: 8, y: 3, terrain: 'citadel', owner: 'ironhold' };
      return buildPuzzleState({
        seed,
        width: 10,
        height: 7,
        tiles,
        solariaHero: 'wren',
        ironholdHero: 'kael',
        introLog: 'Puzzle Trial IV: Destroy the Ironhold War Golem in 1 turn!',
        units: [
          { id: 'p4-clr', type: 'sun_cleric', owner: 'solaria', x: 2, y: 3, hp: 100, acted: false },
          { id: 'p4-bal', type: 'ballista', owner: 'solaria', x: 3, y: 3, hp: 50, acted: false },
          { id: 'p4-golem', type: 'war_golem', owner: 'ironhold', x: 6, y: 3, hp: 48, acted: false },
        ],
      });
    },
    solutionActions: [
      { type: 'MOVE_AND_HEAL', unitId: 'p4-clr', to: { x: 2, y: 3 }, targetUnitId: 'p4-bal' },
      { type: 'MOVE_AND_ATTACK', unitId: 'p4-bal', to: { x: 3, y: 3 }, targetUnitId: 'p4-golem' },
    ],
  },
  // INTENT: Teach Sister Resonance (2x Hero Power bonus when two Sisters stand adjacent). Must move Wren beside Percy BEFORE popping Percy's Hero Power so the boosted Tailwind Gust + strike KO's the 90 HP Dragon.
  {
    id: 'puzzle_5_sister_resonance',
    number: 5,
    title: 'Trial V: Sky-Shield Resonance',
    subtitle: 'Win in 1 Turn with 2× Sister Resonance + Percy’s Gale Gust',
    conceptTag: '★ 2× Sister Resonance',
    hint: 'Position Wren beside Percy to activate Sky-Shield Phalanx, unleash Percy’s Gale Dive (hitting the Dragon with -3 HP Tailwind Gust & 2× Resonance), then strike!',
    maxTurns: 1,
    solariaHero: 'percy',
    ironholdHero: 'vespera',
    createState: (seed = 7005) => {
      const tiles = makeGrid(10, 7, 'plains');
      tiles[3][1] = { x: 1, y: 3, terrain: 'citadel', owner: 'solaria' };
      tiles[3][8] = { x: 8, y: 3, terrain: 'citadel', owner: 'ironhold' };
      return buildPuzzleState({
        seed,
        width: 10,
        height: 7,
        tiles,
        solariaHero: 'percy',
        ironholdHero: 'vespera',
        solariaValor: 100,
        introLog: 'Puzzle Trial V: Bring down the Ironhold Dragon in 1 turn!',
        units: [
          { id: 'p5-percy', type: 'hero_gryphon', heroId: 'percy', owner: 'solaria', x: 4, y: 3, hp: 100, acted: false },
          { id: 'p5-wren', type: 'hero_paladin', heroId: 'wren', owner: 'solaria', x: 2, y: 3, hp: 100, acted: false },
          { id: 'p5-dragon', type: 'dragon', owner: 'ironhold', x: 6, y: 3, hp: 90, acted: false },
        ],
      });
    },
    solutionActions: [
      { type: 'MOVE_AND_WAIT', unitId: 'p5-wren', to: { x: 4, y: 2 } },
      { type: 'ACTIVATE_HERO_POWER' },
      { type: 'MOVE_AND_ATTACK', unitId: 'p5-percy', to: { x: 5, y: 3 }, targetUnitId: 'p5-dragon' },
    ],
  },
  // INTENT: Teach Fog of War Woods scouting. Enemies in Woods are invisible until an ally stands adjacent, so Outriders must scout beside (6,3) first so the Mountain Ballista can see and fire.
  {
    id: 'puzzle_6_mist_ambush',
    number: 6,
    title: 'Trial VI: Mist of the Woods',
    subtitle: 'Win in 1 Turn by spotting a hidden Woods ambush in Fog of War',
    conceptTag: '🌫 Fog of War',
    hint: 'In Fog of War, enemies hiding in Woods can only be spotted by an adjacent ally! Ride your Outriders beside the Woods at (6,3) so your Mountain Ballista can fire!',
    maxTurns: 1,
    solariaHero: 'wren',
    ironholdHero: 'garrick',
    createState: (seed = 7006) => {
      const tiles = makeGrid(10, 7, 'plains');
      tiles[3][3].terrain = 'mountain';
      tiles[3][6].terrain = 'woods';
      tiles[3][1] = { x: 1, y: 3, terrain: 'citadel', owner: 'solaria' };
      tiles[3][8] = { x: 8, y: 3, terrain: 'citadel', owner: 'ironhold' };
      return buildPuzzleState({
        seed,
        width: 10,
        height: 7,
        tiles,
        solariaHero: 'wren',
        ironholdHero: 'garrick',
        fogOfWar: true,
        introLog: 'Puzzle Trial VI: Reveal the hidden enemy in the Woods and defeat it in 1 turn!',
        units: [
          { id: 'p6-scout', type: 'outriders', owner: 'solaria', x: 3, y: 4, hp: 100, acted: false },
          { id: 'p6-bal', type: 'ballista', owner: 'solaria', x: 3, y: 3, hp: 100, acted: false },
          { id: 'p6-ambush', type: 'swordsmen', owner: 'ironhold', x: 6, y: 3, hp: 60, acted: false },
        ],
      });
    },
    solutionActions: [
      { type: 'MOVE_AND_WAIT', unitId: 'p6-scout', to: { x: 6, y: 4 } },
      { type: 'MOVE_AND_ATTACK', unitId: 'p6-bal', to: { x: 3, y: 3 }, targetUnitId: 'p6-ambush' },
    ],
  },
];

const WING_FOUNDATIONS_PUZZLES: PuzzleTrial[] = FOUNDATIONS_RAW.map((p) => ({
  ...p,
  wing: 'foundations' as const,
  stars: 1 as const,
  objective: { type: 'rout' as const },
}));

export const PUZZLE_TRIALS: PuzzleTrial[] = [
  ...WING_FOUNDATIONS_PUZZLES,
  ...WING_HEROIC_PUZZLES,
  ...WING_SIEGE_PUZZLES,
  ...WING_SKY_SEA_PUZZLES,
  ...WING_GRANDMASTER_PUZZLES,
];

export function getPuzzleById(id: string): PuzzleTrial | undefined {
  return PUZZLE_TRIALS.find((p) => p.id === id);
}
