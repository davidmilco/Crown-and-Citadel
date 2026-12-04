import { executeAction } from '@/engine/actions';
import type {
  Coord,
  GameAction,
  GameState,
  HeroId,
  SisterMasteryId,
  TerrainType,
  Tile,
  Unit,
} from '@/engine/types';

export type PuzzleWingId = 'foundations' | 'heroic' | 'siege' | 'sky_sea' | 'grandmaster';

export type PuzzleObjective =
  | { type: 'rout' }
  | { type: 'assassinate'; targetUnitId: string }
  | { type: 'capture_tile'; coord: Coord }
  | { type: 'breach_gate'; coord: Coord }
  | { type: 'escort_survive'; vipUnitId: string };

export interface PuzzleTrial {
  id: string;
  number: number;
  wing: PuzzleWingId;
  stars: 1 | 2 | 3;
  title: string;
  subtitle: string;
  conceptTag: string;
  /** Primary hint (kept for backwards compatibility with v7.7 i18n) */
  hint: string;
  /** Optional progressive hints (Step 1 nudge -> Step 2 clue -> Step 3 opener) */
  hints?: string[];
  maxTurns: number;
  objective: PuzzleObjective;
  solariaHero: HeroId;
  ironholdHero: HeroId;
  createState: (seed?: number) => GameState;
  /**
   * Optional deterministic enemy actions per Ironhold turn (1-indexed turn number).
   * Executed safely in order, then ends Ironhold's turn cleanly.
   */
  enemyTurnScripts?: Record<number, GameAction[]>;
  /** Verified winning sequence (may span multiple turns via END_TURN; tested across 10 PRNG seeds) */
  solutionActions: GameAction[];
}

export interface AsciiPuzzleSpec {
  id: string;
  number: number;
  wing: PuzzleWingId;
  stars: 1 | 2 | 3;
  title: string;
  subtitle: string;
  conceptTag: string;
  hint: string;
  hints?: string[];
  maxTurns: number;
  objective: PuzzleObjective;
  solariaHero: HeroId;
  ironholdHero: HeroId;
  solariaGold?: number;
  solariaValor?: number;
  unlockedMasteries?: SisterMasteryId[];
  fogOfWar?: boolean;
  /** Default HP for any 'G' Ironhold Castle Gate tiles on the map */
  gateHp?: number;
  /** Optional per-coordinate gate HP or capturePoints overrides */
  tileOverrides?: Array<{
    x: number;
    y: number;
    gateHp?: number;
    capturePoints?: number;
    owner?: 'solaria' | 'ironhold';
  }>;
  /** ASCII rows where each character maps to a TerrainType + default owner */
  grid: string[];
  units: Unit[];
  introLog?: string;
  enemyTurnScripts?: Record<number, GameAction[]>;
  solutionActions: GameAction[];
}

function charToTile(ch: string, x: number, y: number, gateHp = 100): Tile {
  const map: Record<string, { terrain: TerrainType; owner?: 'solaria' | 'ironhold' }> = {
    '.': { terrain: 'plains' },
    'W': { terrain: 'woods' },
    'M': { terrain: 'mountain' },
    'R': { terrain: 'road' },
    '~': { terrain: 'river' },
    '=': { terrain: 'bridge' },
    'S': { terrain: 'sea' },
    ',': { terrain: 'shoal' },
    '^': { terrain: 'reef' },
    '#': { terrain: 'wall', owner: 'ironhold' },
    'G': { terrain: 'gate', owner: 'ironhold' },
    'C': { terrain: 'citadel', owner: 'solaria' },
    'E': { terrain: 'citadel', owner: 'ironhold' },
    'v': { terrain: 'village' },
    'V': { terrain: 'village', owner: 'solaria' },
    'e': { terrain: 'village', owner: 'ironhold' },
    'B': { terrain: 'barracks', owner: 'solaria' },
    'b': { terrain: 'barracks', owner: 'ironhold' },
    'A': { terrain: 'aerie', owner: 'solaria' },
    'H': { terrain: 'harbor', owner: 'solaria' },
    '$': { terrain: 'war_shrine' },
    '%': { terrain: 'aegis_shrine' },
    '*': { terrain: 'sun_shrine' },
  };
  const entry = map[ch] ?? { terrain: 'plains' };
  const tile: Tile = { x, y, terrain: entry.terrain };
  if (entry.owner) tile.owner = entry.owner;
  if (entry.terrain === 'gate') tile.gateHp = gateHp;
  return tile;
}

/**
 * Declarative ASCII-grid puzzle constructor: turns a ~20-line spec into a deterministic PuzzleTrial.
 */
export function defineAsciiPuzzle(spec: AsciiPuzzleSpec): PuzzleTrial {
  return {
    id: spec.id,
    number: spec.number,
    wing: spec.wing,
    stars: spec.stars,
    title: spec.title,
    subtitle: spec.subtitle,
    conceptTag: spec.conceptTag,
    hint: spec.hint,
    hints: spec.hints,
    maxTurns: spec.maxTurns,
    objective: spec.objective,
    solariaHero: spec.solariaHero,
    ironholdHero: spec.ironholdHero,
    enemyTurnScripts: spec.enemyTurnScripts,
    solutionActions: spec.solutionActions,
    createState: (seed = 7000 + spec.number) => {
      const height = spec.grid.length;
      const width = spec.grid[0].length;
      const tiles: Tile[][] = [];
      for (let y = 0; y < height; y++) {
        const row: Tile[] = [];
        for (let x = 0; x < width; x++) {
          row.push(charToTile(spec.grid[y][x] ?? '.', x, y, spec.gateHp ?? 100));
        }
        tiles.push(row);
      }
      if (spec.tileOverrides) {
        for (const ov of spec.tileOverrides) {
          const t = tiles[ov.y]?.[ov.x];
          if (!t) continue;
          if (ov.gateHp !== undefined) t.gateHp = ov.gateHp;
          if (ov.capturePoints !== undefined) t.capturePoints = ov.capturePoints;
          if (ov.owner !== undefined) t.owner = ov.owner;
        }
      }
      const hasSolHero = spec.units.some((u) => u.owner === 'solaria' && Boolean(u.heroId));
      const hasIrnHero = spec.units.some((u) => u.owner === 'ironhold' && Boolean(u.heroId));
      return {
        seed,
        rngState: seed,
        turn: 1,
        activeRealm: 'solaria',
        turnOrder: ['solaria', 'ironhold'],
        width,
        height,
        tiles,
        units: spec.units.map((u) => ({
          ...u,
          cargo: u.cargo ? u.cargo.map((c) => ({ ...c })) : undefined,
        })),
        players: {
          solaria: {
            realm: 'solaria',
            name: 'Kingdom of Solaria',
            gold: spec.solariaGold ?? 0,
            isCpu: false,
            heroId: spec.solariaHero,
            valor: spec.solariaValor ?? 0,
            heroPowerActive: false,
            heroCooldown: hasSolHero ? 0 : 99,
            unlockedMasteries: spec.unlockedMasteries ? [...spec.unlockedMasteries] : undefined,
          },
          ironhold: {
            realm: 'ironhold',
            name: 'Ironhold Dominion',
            gold: 0,
            isCpu: true,
            heroId: spec.ironholdHero,
            valor: 0,
            heroPowerActive: false,
            heroCooldown: hasIrnHero ? 0 : 99,
          },
        },
        winner: null,
        winReason: null,
        nextUnitSeq: 50,
        log: [spec.introLog ?? `${spec.title} — ${spec.subtitle}`],
        modifiers: spec.fogOfWar
          ? { fogOfWar: true, weather: 'clear', startingGold: 'standard' }
          : undefined,
      };
    },
  };
}

/**
 * Evaluates custom Puzzle Objectives after any action or turn transition.
 */
export function evaluatePuzzleObjective(state: GameState, puzzle: PuzzleTrial): GameState {
  if (state.winner) return state;
  const obj = puzzle.objective;

  if (obj.type === 'assassinate') {
    const alive = state.units.some((u) => u.id === obj.targetUnitId);
    if (!alive) {
      return {
        ...state,
        winner: 'solaria',
        winReason: 'Priority target eliminated! Puzzle solved!',
      };
    }
  } else if (obj.type === 'capture_tile') {
    const tile = state.tiles[obj.coord.y]?.[obj.coord.x];
    if (tile && tile.owner === 'solaria') {
      return {
        ...state,
        winner: 'solaria',
        winReason: 'Objective stronghold captured! Puzzle solved!',
      };
    }
  } else if (obj.type === 'breach_gate') {
    const tile = state.tiles[obj.coord.y]?.[obj.coord.x];
    if (tile && tile.terrain !== 'gate') {
      return {
        ...state,
        winner: 'solaria',
        winReason: 'Ironhold Castle Gate breached! Puzzle solved!',
      };
    }
  } else if (obj.type === 'escort_survive') {
    const vipAlive = state.units.some((u) => u.id === obj.vipUnitId);
    if (!vipAlive) {
      return {
        ...state,
        winner: 'ironhold',
        winReason: 'VIP unit was defeated! Protect them and try again.',
      };
    }
    if (state.activeRealm === 'solaria' && state.turn > puzzle.maxTurns) {
      return {
        ...state,
        winner: 'solaria',
        winReason: 'VIP survived the ambush! Puzzle solved!',
      };
    }
  }

  // Turn-limit check for non-escort puzzles once Solaria's final turn ends
  if (
    obj.type !== 'escort_survive' &&
    state.activeRealm === 'ironhold' &&
    state.turn >= puzzle.maxTurns
  ) {
    return {
      ...state,
      winner: 'ironhold',
      winReason: `Turn limit reached (${puzzle.maxTurns} turn${puzzle.maxTurns === 1 ? '' : 's'}). Retry and look for the tactical combo!`,
    };
  }

  return state;
}

/**
 * Executes Ironhold's deterministic scripted turn for multi-turn puzzles,
 * safely skipping any order whose unit was defeated or blocked, then returns turn to Solaria.
 */
export function runScriptedPuzzleEnemyTurn(
  initialState: GameState,
  puzzle: PuzzleTrial
): { state: GameState; actions: GameAction[] } {
  let state = initialState;
  const executed: GameAction[] = [];

  if (state.winner || state.activeRealm !== 'ironhold') {
    return { state, actions: executed };
  }

  const script = puzzle.enemyTurnScripts?.[state.turn] ?? [];
  for (const act of script) {
    if (state.winner || state.activeRealm !== 'ironhold') break;
    try {
      const res = executeAction(state, act);
      state = evaluatePuzzleObjective(res.state, puzzle);
      executed.push(act);
    } catch {
      // Unit was destroyed, blocked, or target already gone — safely skip
    }
  }

  if (!state.winner && state.activeRealm === 'ironhold') {
    const endRes = executeAction(state, { type: 'END_TURN' });
    state = evaluatePuzzleObjective(endRes.state, puzzle);
    executed.push({ type: 'END_TURN' });
  }

  return { state, actions: executed };
}
