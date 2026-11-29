import { HERO_DEFS } from '@/data/heroes';
import { MAX_GATE_HP } from '@/data/terrain';
import type { DialogueLine, PortraitId } from '@/engine/campaign';
import type { Coord, GameState, TerrainType, Tile, Unit, UnitTypeId } from '@/engine/types';

export type TutorialStepKind =
  | { type: 'click_tile'; coord: Coord }
  | { type: 'confirm_capture' }
  | { type: 'confirm_attack'; targetUnitId: string }
  | { type: 'confirm_gate'; gateCoord: Coord }
  | { type: 'confirm_wait' }
  | { type: 'recruit_unit'; unitType: UnitTypeId }
  | { type: 'hero_power' }
  | { type: 'end_turn' };

export interface TutorialStep {
  speaker: string;
  portraitId: PortraitId;
  instruction: string;
  action: TutorialStepKind;
}

export interface TutorialLesson {
  id: 'tut_1' | 'tut_2' | 'tut_3';
  number: 1 | 2 | 3;
  title: string;
  subtitle: string;
  nextLessonId?: 'tut_2' | 'tut_3';
  introDialogue: DialogueLine[];
  outroDialogue: DialogueLine[];
  createState: () => GameState;
  steps: TutorialStep[];
}

function buildTinyGrid(
  width: number,
  height: number,
  overrides: {
    x: number;
    y: number;
    terrain: TerrainType;
    owner?: 'solaria' | 'ironhold';
    capturePoints?: number;
    gateHp?: number;
  }[]
): Tile[][] {
  const tiles: Tile[][] = [];
  for (let y = 0; y < height; y++) {
    const row: Tile[] = [];
    for (let x = 0; x < width; x++) {
      row.push({ x, y, terrain: 'plains' });
    }
    tiles.push(row);
  }
  for (const o of overrides) {
    tiles[o.y][o.x] = {
      x: o.x,
      y: o.y,
      terrain: o.terrain,
      owner: o.owner,
      capturePoints: o.capturePoints ?? (o.terrain === 'village' || o.terrain === 'barracks' || o.terrain === 'citadel' ? 20 : undefined),
      gateHp: o.gateHp ?? (o.terrain === 'gate' ? MAX_GATE_HP : undefined),
    };
  }
  return tiles;
}

function baseTutorialState(
  tiles: Tile[][],
  units: Unit[],
  opts: {
    solariaGold?: number;
    solariaValor?: number;
    solariaHero?: 'wren' | 'percy' | 'mona' | 'tilly';
    ironholdHero?: 'garrick' | 'percy';
  } = {}
): GameState {
  const solHero = opts.solariaHero ?? 'wren';
  const irnHero = opts.ironholdHero ?? 'percy';
  return {
    width: tiles[0].length,
    height: tiles.length,
    tiles,
    units,
    players: {
      solaria: {
        realm: 'solaria',
        name: 'Team Wren',
        gold: opts.solariaGold ?? 2000,
        heroId: solHero,
        valor: opts.solariaValor ?? 0,
        heroPowerActive: false,
        heroCooldown: 0,
        isCpu: false,
      },
      ironhold: {
        realm: 'ironhold',
        name: 'Practice Squad',
        gold: 0,
        heroId: irnHero,
        valor: 0,
        heroPowerActive: false,
        heroCooldown: 0,
        isCpu: true,
      },
    },
    activeRealm: 'solaria',
    turnOrder: ['solaria', 'ironhold'],
    turn: 1,
    seed: 12345,
    rngState: 12345,
    nextUnitSeq: 50,
    winner: null,
    winReason: null,
    log: ['Courtyard War-Games drill started!'],
  };
}

export const TUTORIAL_LESSONS: TutorialLesson[] = [
  // =========================================================================
  // LESSON 1: BOOTS & BANNERS (Movement, 2-Turn Capturing & Gold Income)
  // =========================================================================
  {
    id: 'tut_1',
    number: 1,
    title: 'Boots & Banners',
    subtitle: 'Moving, Capturing Villages & Gold Income',
    nextLessonId: 'tut_2',
    introDialogue: [
      {
        speaker: 'Wren',
        portraitId: 'wren',
        side: 'left',
        expression: 'neutral',
        text: 'Welcome to the Solarian Courtyard War-Games! Before we race horses, Tilly, every commander starts with capturing Villages.',
      },
      {
        speaker: 'Tilly',
        portraitId: 'tilly',
        side: 'right',
        expression: 'smug',
        text: 'Walking on foot?! Fine, fine — show me how to claim that Village so we can collect Gold every turn!',
      },
    ],
    outroDialogue: [
      {
        speaker: 'Wren',
        portraitId: 'wren',
        side: 'left',
        expression: 'determined',
        text: 'Well done! Every Village you capture earns +1,000 Gold every turn AND heals your wounded ground troops.',
      },
      {
        speaker: 'Tilly',
        portraitId: 'tilly',
        side: 'right',
        expression: 'neutral',
        text: 'Easy! Now let’s go spar with Percy and Mona — I want to swing some wooden swords!',
      },
    ],
    createState: () => {
      const tiles = buildTinyGrid(9, 6, [
        { x: 1, y: 2, terrain: 'citadel', owner: 'solaria' },
        { x: 2, y: 2, terrain: 'road' },
        { x: 3, y: 2, terrain: 'road' },
        { x: 4, y: 2, terrain: 'village' },
        { x: 7, y: 2, terrain: 'citadel', owner: 'ironhold' },
        { x: 3, y: 1, terrain: 'woods' },
        { x: 5, y: 4, terrain: 'woods' },
        { x: 6, y: 1, terrain: 'mountain' },
      ]);
      const units: Unit[] = [
        { id: 'tut-swd-1', type: 'swordsmen', owner: 'solaria', x: 2, y: 2, hp: 100, acted: false },
        { id: 'tut-hero-wren', type: HERO_DEFS.wren.unitType, owner: 'solaria', x: 1, y: 3, hp: 100, acted: true, heroId: 'wren' },
        { id: 'tut-dummy-1', type: 'swordsmen', owner: 'ironhold', x: 7, y: 3, hp: 100, acted: false },
      ];
      return baseTutorialState(tiles, units, { solariaGold: 1000 });
    },
    steps: [
      {
        speaker: 'Wren',
        portraitId: 'wren',
        instruction: 'Step 1: Click your glowing Swordsmen to see where they can move.',
        action: { type: 'click_tile', coord: { x: 2, y: 2 } },
      },
      {
        speaker: 'Wren',
        portraitId: 'wren',
        instruction: 'Step 2: Click the glowing neutral Village to march onto it.',
        action: { type: 'click_tile', coord: { x: 4, y: 2 } },
      },
      {
        speaker: 'Wren',
        portraitId: 'wren',
        instruction: 'Step 3: Click "⚑ Capture" to start claiming the Village (it takes 2 turns).',
        action: { type: 'confirm_capture' },
      },
      {
        speaker: 'Tilly',
        portraitId: 'tilly',
        instruction: 'Step 4: See the ⚑10 badge? Click "End Turn" so we can finish capturing next turn!',
        action: { type: 'end_turn' },
      },
      {
        speaker: 'Wren',
        portraitId: 'wren',
        instruction: 'Step 5: Turn 2! Click your Swordsmen on the Village again.',
        action: { type: 'click_tile', coord: { x: 4, y: 2 } },
      },
      {
        speaker: 'Wren',
        portraitId: 'wren',
        instruction: 'Step 6: Click "⚑ Capture" one more time to claim the Village for Solaria!',
        action: { type: 'confirm_capture' },
      },
    ],
  },

  // =========================================================================
  // LESSON 2: COUNTERS & AURAS (Matchup ▲ Pips, Command Aura & Hero Power)
  // =========================================================================
  {
    id: 'tut_2',
    number: 2,
    title: 'Counters & Auras',
    subtitle: 'Unit Matchups, Command Auras & Hero Powers',
    nextLessonId: 'tut_3',
    introDialogue: [
      {
        speaker: 'Percy',
        portraitId: 'percy',
        side: 'right',
        expression: 'smug',
        text: 'Hope you’re ready! My practice Knights are charging right down the middle!',
      },
      {
        speaker: 'Mona',
        portraitId: 'mona',
        side: 'left',
        expression: 'determined',
        text: 'Knights are weak to Pikemen! Move Wren close first for her Command Aura, then watch that green ▲ advantage!',
      },
    ],
    outroDialogue: [
      {
        speaker: 'Percy',
        portraitId: 'percy',
        side: 'right',
        expression: 'surprised',
        text: 'Whoa — Pikemen + Wren’s Aura + Aegis Rally?! Okay, that was a textbook counter!',
      },
      {
        speaker: 'Mona',
        portraitId: 'mona',
        side: 'left',
        expression: 'neutral',
        text: 'One last drill! Next, we’ll practice recruiting from a Barracks and breaching a Castle Gate.',
      },
    ],
    createState: () => {
      const tiles = buildTinyGrid(9, 6, [
        { x: 1, y: 2, terrain: 'citadel', owner: 'solaria' },
        { x: 7, y: 2, terrain: 'citadel', owner: 'ironhold' },
        { x: 2, y: 2, terrain: 'road' },
        { x: 3, y: 2, terrain: 'road' },
        { x: 4, y: 2, terrain: 'road' },
        { x: 5, y: 2, terrain: 'road' },
        { x: 6, y: 2, terrain: 'road' },
        { x: 3, y: 4, terrain: 'woods' },
      ]);
      const units: Unit[] = [
        { id: 'tut-wren', type: HERO_DEFS.wren.unitType, owner: 'solaria', x: 2, y: 3, hp: 100, acted: false, heroId: 'wren' },
        { id: 'tut-pike', type: 'pikemen', owner: 'solaria', x: 4, y: 2, hp: 100, acted: false },
        { id: 'tut-enemy-knt', type: 'knights', owner: 'ironhold', x: 6, y: 2, hp: 100, acted: false },
      ];
      return baseTutorialState(tiles, units, { solariaGold: 2000, solariaValor: 90 });
    },
    steps: [
      {
        speaker: 'Mona',
        portraitId: 'mona',
        instruction: 'Step 1: Click Wren to move her closer — allies within 2 tiles get her golden Command Aura!',
        action: { type: 'click_tile', coord: { x: 2, y: 3 } },
      },
      {
        speaker: 'Mona',
        portraitId: 'mona',
        instruction: 'Step 2: Move Wren to the glowing tile right beside your Pikemen.',
        action: { type: 'click_tile', coord: { x: 4, y: 3 } },
      },
      {
        speaker: 'Mona',
        portraitId: 'mona',
        instruction: 'Step 3: Now click your Pikemen! Notice the green ▲ pip over the enemy Knights.',
        action: { type: 'click_tile', coord: { x: 4, y: 2 } },
      },
      {
        speaker: 'Wren',
        portraitId: 'wren',
        instruction: 'Step 4: Move your Pikemen onto the glowing tile next to the practice Knights.',
        action: { type: 'click_tile', coord: { x: 5, y: 2 } },
      },
      {
        speaker: 'Wren',
        portraitId: 'wren',
        instruction: 'Step 5: Click "⚔ Attack Knights" to strike with Pikemen + Command Aura!',
        action: { type: 'confirm_attack', targetUnitId: 'tut-enemy-knt' },
      },
      {
        speaker: 'Mona',
        portraitId: 'mona',
        instruction: 'Step 6: Combat charged Valor to 100%! Click the glowing "★ Aegis Rally" button at the top!',
        action: { type: 'hero_power' },
      },
    ],
  },

  // =========================================================================
  // LESSON 3: BARRACKS & SIEGE (Recruiting, Castle Gates & Capturing Citadel)
  // =========================================================================
  {
    id: 'tut_3',
    number: 3,
    title: 'Barracks & Siege',
    subtitle: 'Recruiting Units, Breaching Castle Gates & Winning',
    introDialogue: [
      {
        speaker: 'Wren',
        portraitId: 'wren',
        side: 'left',
        expression: 'neutral',
        text: 'Final courtyard drill, sisters! We have 8,000 Gold in our treasury, a Ballista, and a mock Castle Gate ahead.',
      },
      {
        speaker: 'Tilly',
        portraitId: 'tilly',
        side: 'left',
        expression: 'determined',
        text: 'First let’s recruit Knights from our Barracks, blast that wooden Gate open, and capture the Citadel flag!',
      },
    ],
    outroDialogue: [
      {
        speaker: 'Solaria Scout',
        portraitId: 'scout',
        side: 'right',
        expression: 'surprised',
        text: 'Princesses! Drop the wooden swords — real Ironhold banners just crossed the river at Border Keep!',
      },
      {
        speaker: 'Wren',
        portraitId: 'wren',
        side: 'left',
        expression: 'determined',
        text: 'The war-games are over. Sisters, to Border Keep — Solaria needs us!',
      },
    ],
    createState: () => {
      const tiles = buildTinyGrid(9, 6, [
        { x: 1, y: 2, terrain: 'citadel', owner: 'solaria' },
        { x: 1, y: 3, terrain: 'barracks', owner: 'solaria' },
        { x: 2, y: 2, terrain: 'road' },
        { x: 3, y: 2, terrain: 'road' },
        { x: 4, y: 2, terrain: 'road' },
        // Mock castle wall & weakened wooden practice gate (35 HP so 1 Ballista volley breaches it!)
        { x: 5, y: 0, terrain: 'wall' },
        { x: 5, y: 1, terrain: 'wall' },
        { x: 5, y: 2, terrain: 'gate', owner: 'ironhold', gateHp: 35 },
        { x: 5, y: 3, terrain: 'wall' },
        { x: 5, y: 4, terrain: 'wall' },
        { x: 5, y: 5, terrain: 'wall' },
        // Mock Citadel with 10 capture points left so 1 capture wins the drill cleanly
        { x: 6, y: 2, terrain: 'citadel', owner: 'ironhold', capturePoints: 10 },
      ]);
      const units: Unit[] = [
        { id: 'tut-ballista', type: 'ballista', owner: 'solaria', x: 3, y: 2, hp: 100, acted: false },
        { id: 'tut-swd-win', type: 'swordsmen', owner: 'solaria', x: 4, y: 2, hp: 100, acted: false },
        { id: 'tut-wren-3', type: HERO_DEFS.wren.unitType, owner: 'solaria', x: 2, y: 3, hp: 100, acted: true, heroId: 'wren' },
        { id: 'tut-dummy-3', type: 'swordsmen', owner: 'ironhold', x: 7, y: 4, hp: 100, acted: false },
      ];
      return baseTutorialState(tiles, units, { solariaGold: 8000 });
    },
    steps: [
      {
        speaker: 'Tilly',
        portraitId: 'tilly',
        instruction: 'Step 1: Click your glowing Barracks to open the Recruitment menu.',
        action: { type: 'click_tile', coord: { x: 1, y: 3 } },
      },
      {
        speaker: 'Tilly',
        portraitId: 'tilly',
        instruction: 'Step 2: Click "Knights (7,000G)" to recruit a fresh cavalry squad!',
        action: { type: 'recruit_unit', unitType: 'knights' },
      },
      {
        speaker: 'Mona',
        portraitId: 'mona',
        instruction: 'Step 3: Enemy Castle Gates block ground troops! Click your Ballista to siege it.',
        action: { type: 'click_tile', coord: { x: 3, y: 2 } },
      },
      {
        speaker: 'Mona',
        portraitId: 'mona',
        instruction: 'Step 4: Click the glowing Castle Gate to shatter it with a Ballista bolt!',
        action: { type: 'click_tile', coord: { x: 5, y: 2 } },
      },
      {
        speaker: 'Wren',
        portraitId: 'wren',
        instruction: 'Step 5: The Gate is open! Click your Swordsmen right outside the breach.',
        action: { type: 'click_tile', coord: { x: 4, y: 2 } },
      },
      {
        speaker: 'Wren',
        portraitId: 'wren',
        instruction: 'Step 6: March through the open Gate onto the glowing Citadel!',
        action: { type: 'click_tile', coord: { x: 6, y: 2 } },
      },
      {
        speaker: 'Wren',
        portraitId: 'wren',
        instruction: 'Step 7: Click "⚑ Capture" to claim the Citadel and win the battle!',
        action: { type: 'confirm_capture' },
      },
    ],
  },
];

export function getTutorialLessonById(id: string): TutorialLesson | undefined {
  return TUTORIAL_LESSONS.find((l) => l.id === id);
}
