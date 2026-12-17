import { mkEnemy, type EnemyArchetypeKey } from '@/engine/chronicles/enemyFactory';
import type { ChroniclesAct, ChroniclesBattleDef, ChroniclesBiome, ChroniclesChest, ChroniclesObjective } from '@/engine/chronicles/types';

// Reusable large-scale Book II map silhouettes — every Act mixes distinct shapes so no two battles feel samey!
const MAPS_B2 = {
  harborPier: [
    '####..======..~~~~',
    '#..R..=....=..~~~~',
    '#.....=..T.=..~~~~',
    '====..=.S..===BBBB',
    '....==......==~~~~',
    '====..=..R.=..BBBB',
    '#.....=....=..~~~~',
    '#..T..======..~~~~',
    '####..=....===BBBB',
    '......=..R.=..~~~~',
    '====..=....=..~~~~',
    '....==========BBBB',
    '~~....=....=..~~~~',
    '~~~~~~~~~~~~~~~~~~',
  ],
  twinShips: [
    '~~~~~~~~~~~~~~~~~~~~~~~~',
    '~~~~~~~~~~~~~~~~~~~~~~~~',
    '~~###==============###~~',
    '~======================~',
    '~==========S===========~',
    '~======================~',
    '~~~BB~~~~~BBBB~~~~~BB~~~',
    '~======================~',
    '~======================~',
    '~~###==============###~~',
  ],
  /** B27: Harbor Dock (left) + Moored Ironwake Warship (right) linked by twin boarding gangplanks! */
  dockAndShip: [
    '####......=~~~####~~~~',
    '#.........=~~======~~~',
    '..........=~~=======~~',
    '===========BB========~',
    '..........=~~========~',
    '.....S....=~~===S====~',
    '..........=~~========~',
    '===========BB========~',
    '..........=~~=======~~',
    '#.........=~~======~~~',
    '####......=~~~####~~~~',
    '~~~~~~~~~~~~~~~~~~~~~~',
  ],
  /** B28: Wide sandy southern beach & rocky sea shoals (no awkward donut!) */
  coastalShoals: [
    'TTTT..^^........^^..TT',
    'TT.................TTT',
    '....====......====....',
    '...=....======....=...',
    '..=..^..........^..=..',
    '..=.......S........=..',
    '..=....========....=..',
    '...=..~........~..=...',
    '~~~..~~~..^^..~~~..~~~',
    '~~~~~~~........~~~~~~~',
    '~~~~~~~~~....~~~~~~~~~',
    '~~~~~~~~~~~~~~~~~~~~~~',
  ],
  /** B29: Crescent palm-lined coastal bay & rocky headland */
  palmCove: [
    'TTT..^^..====..^^..TTT',
    'TT......======......TT',
    'T...===........===...T',
    '...=..^...S....^..=...',
    '..=................=..',
    '..=...~~~....~~~...=..',
    '..=..~~~~~..~~~~~..=..',
    '..=..~~~~~~~~~~~~..=..',
    '...=.BBBBBBBBBBBB.=...',
    '~~...~~~~~~~~~~~~...~~',
    '~~~~~...~~~~~~...~~~~~',
    '~~~~~~~~~~~~~~~~~~~~~~',
  ],
  /** B30: The Southern Mayan Jungle Temple overlooking Stormport Harbor! */
  mayanCoastTemple: [
    'TT..###========###..TT',
    'T...#....====....#...T',
    '....#..R..==..R..#....',
    '....##==######==##....',
    'T.....==..S...==.....T',
    '...T..==......==..T...',
    '..###============###..',
    '..#....R......R....#..',
    '..###====####====###..',
    'T.......======.......T',
    'TT..T...======...T..TT',
    'TTT....========....TTT',
  ],
  archipelago: [
    '~~~~..R...~~~~...^^.~~',
    '~~~.......~~~~......~~',
    '===BB====BB====BB====~',
    '===..~~~~..R...~~..==~',
    '.....~~~~......~~.....',
    '~~~..~~~~..^^..~~~~..~',
    '===BB....S.....BB====~',
    '===BB....R.....BB====~',
    '~~~..~~~~..^^..~~~~..~',
    '.....~~~~......~~.....',
    '===..~~~~..R...~~..==~',
    '===BB====BB====BB====~',
    '~~~.......~~~~......~~',
    '~~~~..^^..~~~~...R..~~',
  ],
  whirlpoolDonut: [
    '~~~~..====..~~~~',
    '~~..R.====.R..~~',
    '~..=........=..~',
    '..=..~~~~~~..=..',
    '.=.~~~~~~~~~~.=.',
    'R=.~~~~~~~~~~.=R',
    '.=.~~~~~~~~~~.=.',
    '.=.~~~~~~~~~~.=.',
    '.=.~~~~~~~~~~.=.',
    'R=.~~~~~~~~~~.=R',
    '.=.~~~~~~~~~~.=.',
    '..=..~~~~~~..=..',
    '~..=..S..R..=..~',
    '~~..========..~~',
    '~~~..........~~~',
    '~~~~~~~~~~~~~~~~',
  ],
  lighthouseRescue: [
    '~~..R...~~....R...~~',
    '~.......~~..====...~',
    '..===...~~..=..R....',
    '..=..===BB===.......',
    '..=...R.~~..##=##...',
    '..=.....~~..#...#..R',
    '..=.R...~~..=.S.=...',
    '..=.....~~..=...=...',
    '..=...R.~~..#...#..R',
    '..=.....~~..##=##...',
    '..=..===BB===.......',
    '..===...~~..=..R....',
    '~.......~~..====...~',
    '~~..R...~~....R...~~',
  ],
  jungleBeach: [
    '~~...TTT....TT...^^^',
    '~~..T...R..T..T...^^',
    '~~..====..====..R..^',
    '~~..=..T..=..T..=...',
    '~~..=.....=.....=..T',
    '~~..=...S.=..R..=...',
    '~~..======.======...',
    '~~..=.....=.....=..T',
    '~~..=..R..=..T..=...',
    '~~..====..====..R..^',
    '~~..T...T..T..T...^^',
    '~~...TTT....TT...^^^',
    '~~~..............^^^',
    '~~~~~~~~~~~~~~~~^^^^',
  ],
  canopyBridges: [
    'TT..~~~~..TT..~~~~..TT',
    'T...~~~~..R...~~~~...T',
    '====BBBB======BBBB====',
    '....~~~~..T...~~~~....',
    'T.R.~~~~......~~~~.R.T',
    '====BBBB==S===BBBB====',
    '====BBBB==R===BBBB====',
    'T.R.~~~~......~~~~.R.T',
    '....~~~~..T...~~~~....',
    '====BBBB======BBBB====',
    'T...~~~~..R...~~~~...T',
    'TT..~~~~..TT..~~~~..TT',
  ],
  verticalZiggurat: [
    'TTTT..====..TTTT',
    'TT..##====##..TT',
    'T...#..R...#...T',
    '...==..==..==...',
    '..=..##==##..=..',
    '..=..#....#..=..',
    '.T===..S...===T.',
    '..=..R....R..=..',
    '..=..##==##..=..',
    '...==..==..==...',
    'T...=..R...=...T',
    'TT..========..TT',
    'T..T...==...T..T',
    '......====......',
    'T..R..====..R..T',
    'TT....====....TT',
    'TTT...====...TTT',
    'TTTT........TTTT',
  ],
  cruciformTemple: [
    '################',
    '####...==...####',
    '####.R.==.R.####',
    '####...==...####',
    '####.R.==.R.####',
    '#......==......#',
    '#.R..R.==.R..R.#',
    '#======SS======#',
    '#======SS======#',
    '#.R..R.==.R..R.#',
    '#......==......#',
    '####...==...####',
    '####.R.==.R.####',
    '####...==...####',
    '####...==...####',
    '################',
  ],
  twinGateCoral: [
    '~~....~~~~~~~~..~~',
    '~.....########...~',
    '..===.#..R...#....',
    '..=..===.....###..',
    '..=...#......#.=..',
    '..=..##..R...#.#..',
    '..=..~~#.....#.#..',
    '..=.R~~#..S..===..',
    '..=.R~~#.....===..',
    '..=..~~#.....#.#..',
    '..=..##..R...#.#..',
    '..=...#......#.=..',
    '..=..===.....###..',
    '..===.#..R...#....',
    '~.....########...~',
    '~~....~~~~~~~~..~~',
  ],
  sunkenAqueduct: [
    '~~~~~~~~~~.R..~~~~~~~~~~',
    '~~~~~~~~~~.==.~~~~~~~~~~',
    '~~~~====BB====BB====~~~~',
    '====..R.~~.S..~~.R..====',
    '========BB====BB========',
    '========BB====BB========',
    '====..R.~~.R..~~.R..====',
    '~~~~====BB====BB====~~~~',
    '~~~~~~~~~~.==.~~~~~~~~~~',
    '~~~~~~~~~~.R..~~~~~~~~~~',
  ],
  centerAlamo: [
    '~~....======....~~',
    '~..R..=....=..R..~',
    '......=....=......',
    '....####==####....',
    '....#........#....',
    '....#.R....R.#....',
    '====...=..=...====',
    '....=...SS...=....',
    '....=...SS...=....',
    '====...=..=...====',
    '....#.R....R.#....',
    '....#........#....',
    '....####==####....',
    '......=....=......',
    '~..R..=....=..R..~',
    '~~....======....~~',
  ],
  abyssalAscent: [
    '##################',
    '##~~~~......~~~~##',
    '##~~~..R==R..~~~##',
    '##~~..S.==.S..~~##',
    '##~~....==....~~##',
    '##~~~..====..~~~##',
    '#...BB..==..BB...#',
    '#.R.~~..==..~~.R.#',
    '#...~~.R==R.~~...#',
    '#...~~..==..~~...#',
    '#...~~..==..~~...#',
    '#...BB.====.BB...#',
    '#.R.~~..==..~~.R.#',
    '#...~~..==..~~...#',
    '#...~~.====.~~...#',
    '#...BB======BB...#',
    '#..R...====...R..#',
    '#......====......#',
    '#......====......#',
    '##################',
  ],
};

type MapKey = keyof typeof MAPS_B2;

interface B2Spec {
  id: string;
  number: number;
  act: ChroniclesAct;
  biome: ChroniclesBiome;
  recommendedLevel: number;
  objective: ChroniclesObjective;
  surviveRounds?: number;
  title: string;
  subtitle: string;
  backdropUrl: string;
  mapKey: MapKey;
  chest?: ChroniclesChest;
  intro: Array<{ speaker: string; portraitUrl: string; text: string }>;
  victory: Array<{ speaker: string; portraitUrl: string; text: string }>;
  boss?: {
    name: string;
    className: string;
    portraitUrl: string;
    hp?: number;
    skills?: string[];
  };
  rosterMix: [EnemyArchetypeKey, EnemyArchetypeKey, EnemyArchetypeKey, EnemyArchetypeKey];
  unitPrefix: string;
}

function getLayoutSpawns(mapKey: MapKey): {
  party: Array<{ x: number; y: number }>;
  enemies: Array<{ x: number; y: number }>;
  bossPos: { x: number; y: number };
} {
  switch (mapKey) {
    case 'harborPier':
      return {
        party: [
          { x: 1, y: 3 }, { x: 2, y: 3 }, { x: 3, y: 3 },
          { x: 1, y: 5 }, { x: 2, y: 5 }, { x: 3, y: 5 },
          { x: 1, y: 4 }, { x: 2, y: 4 }, { x: 3, y: 4 },
          { x: 2, y: 2 }, { x: 2, y: 6 },
        ],
        enemies: [
          { x: 8, y: 1 }, { x: 11, y: 1 }, { x: 9, y: 3 }, { x: 12, y: 3 },
          { x: 15, y: 3 }, { x: 9, y: 5 }, { x: 12, y: 5 }, { x: 15, y: 5 },
          { x: 9, y: 7 }, { x: 11, y: 8 }, { x: 15, y: 8 }, { x: 10, y: 10 },
          { x: 12, y: 11 }, { x: 15, y: 11 },
        ],
        bossPos: { x: 16, y: 5 },
      };
    case 'twinShips':
      return {
        party: [
          { x: 1, y: 3 }, { x: 2, y: 3 }, { x: 3, y: 3 },
          { x: 1, y: 4 }, { x: 2, y: 4 }, { x: 3, y: 4 },
          { x: 1, y: 5 }, { x: 2, y: 5 }, { x: 3, y: 5 },
          { x: 4, y: 4 }, { x: 5, y: 4 },
        ],
        enemies: [
          { x: 11, y: 3 }, { x: 14, y: 3 }, { x: 18, y: 3 }, { x: 21, y: 3 },
          { x: 12, y: 4 }, { x: 16, y: 4 }, { x: 20, y: 4 },
          { x: 11, y: 5 }, { x: 15, y: 5 }, { x: 19, y: 5 },
          { x: 9, y: 7 }, { x: 13, y: 7 }, { x: 17, y: 7 }, { x: 20, y: 8 },
        ],
        bossPos: { x: 21, y: 4 },
      };
    case 'dockAndShip':
      return {
        party: [
          { x: 1, y: 3 }, { x: 2, y: 3 }, { x: 3, y: 3 },
          { x: 1, y: 5 }, { x: 2, y: 5 }, { x: 3, y: 5 },
          { x: 1, y: 7 }, { x: 2, y: 7 }, { x: 3, y: 7 },
          { x: 2, y: 4 }, { x: 2, y: 6 },
        ],
        enemies: [
          // Dock guards holding the pier edge
          { x: 8, y: 2 }, { x: 9, y: 3 }, { x: 8, y: 5 }, { x: 9, y: 7 }, { x: 8, y: 8 },
          // Boarding crew & casters on the Ironwake Warship deck
          { x: 14, y: 2 }, { x: 16, y: 3 }, { x: 18, y: 3 },
          { x: 15, y: 5 }, { x: 18, y: 5 }, { x: 19, y: 5 },
          { x: 14, y: 7 }, { x: 17, y: 7 }, { x: 15, y: 9 },
        ],
        bossPos: { x: 19, y: 5 },
      };
    case 'coastalShoals':
      return {
        party: [
          { x: 1, y: 3 }, { x: 2, y: 3 }, { x: 3, y: 3 },
          { x: 1, y: 4 }, { x: 2, y: 4 }, { x: 3, y: 4 },
          { x: 1, y: 5 }, { x: 2, y: 5 }, { x: 3, y: 5 },
          { x: 2, y: 6 }, { x: 3, y: 6 },
        ],
        enemies: [
          { x: 9, y: 2 }, { x: 13, y: 2 }, { x: 17, y: 2 },
          { x: 11, y: 3 }, { x: 15, y: 3 }, { x: 18, y: 4 },
          { x: 12, y: 5 }, { x: 16, y: 5 }, { x: 19, y: 5 },
          { x: 11, y: 7 }, { x: 14, y: 7 }, { x: 18, y: 7 },
          { x: 10, y: 9 }, { x: 13, y: 9 },
        ],
        bossPos: { x: 18, y: 5 },
      };
    case 'palmCove':
      return {
        party: [
          { x: 1, y: 4 }, { x: 2, y: 4 }, { x: 3, y: 4 },
          { x: 1, y: 5 }, { x: 2, y: 5 }, { x: 3, y: 5 },
          { x: 1, y: 6 }, { x: 2, y: 6 }, { x: 3, y: 6 },
          { x: 2, y: 3 }, { x: 2, y: 7 },
        ],
        enemies: [
          { x: 9, y: 1 }, { x: 12, y: 1 }, { x: 15, y: 2 },
          { x: 10, y: 3 }, { x: 14, y: 3 }, { x: 18, y: 3 },
          { x: 12, y: 4 }, { x: 16, y: 4 }, { x: 19, y: 5 },
          { x: 18, y: 6 }, { x: 19, y: 7 }, { x: 10, y: 8 },
          { x: 11, y: 8 }, { x: 17, y: 8 },
        ],
        bossPos: { x: 18, y: 4 },
      };
    case 'mayanCoastTemple':
      return {
        party: [
          { x: 8, y: 10 }, { x: 9, y: 10 }, { x: 10, y: 10 }, { x: 11, y: 10 },
          { x: 12, y: 10 }, { x: 13, y: 10 },
          { x: 8, y: 11 }, { x: 9, y: 11 }, { x: 10, y: 11 }, { x: 11, y: 11 },
          { x: 12, y: 11 },
        ],
        enemies: [
          { x: 6, y: 8 }, { x: 15, y: 8 },
          { x: 5, y: 7 }, { x: 9, y: 7 }, { x: 12, y: 7 }, { x: 16, y: 7 },
          { x: 6, y: 6 }, { x: 15, y: 6 },
          { x: 7, y: 4 }, { x: 14, y: 4 },
          { x: 7, y: 2 }, { x: 14, y: 2 },
          { x: 9, y: 1 }, { x: 12, y: 1 },
        ],
        bossPos: { x: 10, y: 0 },
      };
    case 'archipelago':
      return {
        party: [
          { x: 1, y: 6 }, { x: 2, y: 6 }, { x: 3, y: 6 },
          { x: 1, y: 7 }, { x: 2, y: 7 }, { x: 3, y: 7 },
          { x: 1, y: 2 }, { x: 2, y: 2 }, { x: 1, y: 11 }, { x: 2, y: 11 },
          { x: 2, y: 4 },
        ],
        enemies: [
          { x: 7, y: 2 }, { x: 11, y: 2 }, { x: 17, y: 2 },
          { x: 11, y: 4 }, { x: 18, y: 4 },
          { x: 9, y: 6 }, { x: 12, y: 6 }, { x: 17, y: 6 },
          { x: 9, y: 7 }, { x: 12, y: 7 }, { x: 17, y: 7 },
          { x: 11, y: 9 }, { x: 11, y: 11 }, { x: 17, y: 11 },
        ],
        bossPos: { x: 19, y: 6 },
      };
    case 'whirlpoolDonut':
      return {
        party: [
          { x: 5, y: 13 }, { x: 6, y: 13 }, { x: 7, y: 13 }, { x: 8, y: 13 },
          { x: 9, y: 13 }, { x: 10, y: 13 }, { x: 4, y: 13 }, { x: 11, y: 13 },
          { x: 6, y: 14 }, { x: 7, y: 14 }, { x: 8, y: 14 },
        ],
        enemies: [
          { x: 1, y: 9 }, { x: 14, y: 9 }, { x: 1, y: 7 }, { x: 14, y: 7 },
          { x: 1, y: 5 }, { x: 14, y: 5 }, { x: 2, y: 3 }, { x: 13, y: 3 },
          { x: 4, y: 2 }, { x: 11, y: 2 }, { x: 6, y: 1 }, { x: 9, y: 1 },
          { x: 7, y: 0 }, { x: 8, y: 0 },
        ],
        bossPos: { x: 7, y: 1 },
      };
    case 'lighthouseRescue':
      return {
        party: [
          // Kaelen + defenders inside eastern lighthouse fort!
          { x: 14, y: 6 },
          // Western relief column
          { x: 5, y: 3 }, { x: 5, y: 10 }, { x: 3, y: 5 }, { x: 6, y: 6 }, { x: 3, y: 7 },
          // Eastern defenders
          { x: 14, y: 5 }, { x: 14, y: 8 }, { x: 13, y: 7 },
          // West vanguard
          { x: 4, y: 6 },
          // East gate anchor
          { x: 15, y: 6 },
        ],
        enemies: [
          { x: 11, y: 3 }, { x: 11, y: 10 }, { x: 12, y: 2 }, { x: 12, y: 11 },
          { x: 15, y: 1 }, { x: 15, y: 12 }, { x: 17, y: 3 }, { x: 17, y: 10 },
          { x: 18, y: 4 }, { x: 18, y: 6 }, { x: 18, y: 7 }, { x: 18, y: 9 },
          { x: 17, y: 5 }, { x: 17, y: 8 },
        ],
        bossPos: { x: 18, y: 6 },
      };
    case 'jungleBeach':
      return {
        party: [
          { x: 3, y: 5 }, { x: 4, y: 5 }, { x: 3, y: 6 }, { x: 4, y: 6 },
          { x: 5, y: 6 }, { x: 3, y: 7 }, { x: 4, y: 7 }, { x: 4, y: 3 },
          { x: 4, y: 8 }, { x: 5, y: 4 }, { x: 5, y: 8 },
        ],
        enemies: [
          { x: 10, y: 2 }, { x: 14, y: 2 }, { x: 11, y: 4 }, { x: 15, y: 4 },
          { x: 11, y: 6 }, { x: 14, y: 6 }, { x: 17, y: 6 },
          { x: 11, y: 8 }, { x: 15, y: 8 }, { x: 10, y: 9 }, { x: 14, y: 9 },
          { x: 16, y: 3 }, { x: 16, y: 9 }, { x: 17, y: 5 },
        ],
        bossPos: { x: 18, y: 6 },
      };
    case 'canopyBridges':
      return {
        party: [
          { x: 1, y: 5 }, { x: 2, y: 5 }, { x: 3, y: 5 },
          { x: 1, y: 6 }, { x: 2, y: 6 }, { x: 3, y: 6 },
          { x: 1, y: 2 }, { x: 2, y: 2 }, { x: 1, y: 9 }, { x: 2, y: 9 },
          { x: 2, y: 4 },
        ],
        enemies: [
          { x: 9, y: 2 }, { x: 12, y: 2 }, { x: 18, y: 2 },
          { x: 10, y: 4 }, { x: 19, y: 4 },
          { x: 9, y: 5 }, { x: 12, y: 5 }, { x: 18, y: 5 },
          { x: 9, y: 6 }, { x: 12, y: 6 }, { x: 18, y: 6 },
          { x: 10, y: 7 }, { x: 12, y: 9 }, { x: 18, y: 9 },
        ],
        bossPos: { x: 20, y: 5 },
      };
    case 'verticalZiggurat':
      return {
        party: [
          { x: 6, y: 14 }, { x: 7, y: 14 }, { x: 8, y: 14 }, { x: 9, y: 14 },
          { x: 6, y: 15 }, { x: 7, y: 15 }, { x: 8, y: 15 }, { x: 9, y: 15 },
          { x: 7, y: 16 }, { x: 8, y: 16 }, { x: 5, y: 14 },
        ],
        enemies: [
          { x: 4, y: 11 }, { x: 11, y: 11 }, { x: 6, y: 9 }, { x: 9, y: 9 },
          { x: 3, y: 7 }, { x: 12, y: 7 }, { x: 6, y: 6 }, { x: 9, y: 6 },
          { x: 4, y: 3 }, { x: 11, y: 3 }, { x: 7, y: 3 }, { x: 8, y: 3 },
          { x: 6, y: 1 }, { x: 9, y: 1 },
        ],
        bossPos: { x: 7, y: 0 },
      };
    case 'cruciformTemple':
      return {
        party: [
          { x: 7, y: 12 }, { x: 8, y: 12 }, { x: 6, y: 12 }, { x: 9, y: 12 },
          { x: 7, y: 13 }, { x: 8, y: 13 }, { x: 5, y: 13 }, { x: 10, y: 13 },
          { x: 7, y: 14 }, { x: 8, y: 14 }, { x: 6, y: 14 },
        ],
        enemies: [
          { x: 6, y: 9 }, { x: 9, y: 9 }, { x: 2, y: 7 }, { x: 13, y: 7 },
          { x: 4, y: 8 }, { x: 11, y: 8 }, { x: 2, y: 8 }, { x: 13, y: 8 },
          { x: 7, y: 6 }, { x: 8, y: 6 }, { x: 6, y: 4 }, { x: 9, y: 4 },
          { x: 6, y: 2 }, { x: 9, y: 2 },
        ],
        bossPos: { x: 7, y: 1 },
      };
    case 'twinGateCoral':
      return {
        party: [
          { x: 2, y: 2 }, { x: 3, y: 2 }, { x: 2, y: 3 }, { x: 3, y: 3 }, { x: 4, y: 3 },
          { x: 3, y: 7 },
          { x: 2, y: 12 }, { x: 3, y: 12 }, { x: 4, y: 12 }, { x: 2, y: 13 }, { x: 3, y: 13 },
        ],
        enemies: [
          { x: 8, y: 3 }, { x: 8, y: 12 }, { x: 9, y: 2 }, { x: 9, y: 13 },
          { x: 11, y: 4 }, { x: 11, y: 11 }, { x: 11, y: 6 }, { x: 11, y: 9 },
          { x: 12, y: 7 }, { x: 12, y: 8 }, { x: 10, y: 8 }, { x: 15, y: 7 },
          { x: 15, y: 8 }, { x: 10, y: 5 },
        ],
        bossPos: { x: 15, y: 7 },
      };
    case 'sunkenAqueduct':
      return {
        party: [
          { x: 0, y: 4 }, { x: 1, y: 4 }, { x: 2, y: 4 }, { x: 3, y: 4 },
          { x: 0, y: 5 }, { x: 1, y: 5 }, { x: 2, y: 5 }, { x: 3, y: 5 },
          { x: 1, y: 3 }, { x: 1, y: 6 }, { x: 4, y: 4 },
        ],
        enemies: [
          { x: 11, y: 2 }, { x: 11, y: 7 }, { x: 12, y: 4 }, { x: 12, y: 5 },
          { x: 11, y: 0 }, { x: 11, y: 9 }, { x: 16, y: 2 }, { x: 16, y: 7 },
          { x: 18, y: 4 }, { x: 18, y: 5 }, { x: 20, y: 4 }, { x: 20, y: 5 },
          { x: 21, y: 3 }, { x: 21, y: 6 },
        ],
        bossPos: { x: 22, y: 4 },
      };
    case 'centerAlamo':
      return {
        party: [
          { x: 8, y: 7 }, { x: 9, y: 7 }, { x: 8, y: 8 }, { x: 9, y: 8 },
          { x: 7, y: 7 }, { x: 10, y: 7 }, { x: 7, y: 8 }, { x: 10, y: 8 },
          { x: 8, y: 6 }, { x: 9, y: 6 }, { x: 8, y: 9 },
        ],
        enemies: [
          { x: 8, y: 1 }, { x: 9, y: 1 }, { x: 8, y: 14 }, { x: 9, y: 14 },
          { x: 1, y: 6 }, { x: 1, y: 9 }, { x: 16, y: 6 }, { x: 16, y: 9 },
          { x: 3, y: 6 }, { x: 3, y: 9 }, { x: 14, y: 6 }, { x: 14, y: 9 },
          { x: 6, y: 2 }, { x: 11, y: 13 },
        ],
        bossPos: { x: 9, y: 1 },
      };
    case 'abyssalAscent':
    default:
      return {
        party: [
          { x: 8, y: 16 }, { x: 9, y: 16 }, { x: 7, y: 16 }, { x: 10, y: 16 },
          { x: 8, y: 17 }, { x: 9, y: 17 }, { x: 6, y: 17 }, { x: 11, y: 17 },
          { x: 8, y: 18 }, { x: 9, y: 18 }, { x: 5, y: 17 },
        ],
        enemies: [
          { x: 7, y: 11 }, { x: 10, y: 11 }, { x: 2, y: 12 }, { x: 15, y: 12 },
          { x: 2, y: 8 }, { x: 15, y: 8 }, { x: 2, y: 6 }, { x: 15, y: 6 },
          { x: 7, y: 8 }, { x: 10, y: 8 }, { x: 8, y: 5 }, { x: 9, y: 5 },
          { x: 6, y: 3 }, { x: 11, y: 3 },
        ],
        bossPos: { x: 8, y: 2 },
      };
  }
}

function buildBook2Battle(s: B2Spec): ChroniclesBattleDef {
  const layout = getLayoutSpawns(s.mapKey);
  const enemies: ChroniclesBattleDef['enemies'] = [];
  const used = new Set<string>(layout.party.map((p) => `${p.x},${p.y}`));
  if (s.boss) {
    used.add(`${layout.bossPos.x},${layout.bossPos.y}`);
  }
  const archNames: Record<EnemyArchetypeKey, string> = {
    raider: 'Raider',
    archer: 'Marksman',
    mage: 'Archmage',
    knight: 'Vanguard',
    wyvern: 'Drake',
    leviathan: 'Leviathan',
    assassin: 'Shadow',
    colossus: 'Colossus',
    boss: 'Lord',
    goblin: 'Goblin',
    ogre: 'Ogre',
    harpy: 'Birdman',
    lizardman: 'Lizardman',
    skeleton: 'Skeleton',
    gargoyle: 'Gargoyle',
    golem: 'Golem',
    lich: 'Lich',
    wolf: 'Direwolf',
    minotaur: 'Minotaur',
    scorpion: 'Scorpion',
    yeti: 'Yeti',
    siren: 'Siren',
    hellhound: 'Hellhound',
    chimera: 'Chimera',
    demon: 'Demon',
  };
  let idx = 0;
  for (const pos of layout.enemies) {
    const k = `${pos.x},${pos.y}`;
    if (used.has(k)) continue;
    used.add(k);
    const arch = s.rosterMix[idx % s.rosterMix.length];
    const lv = s.recommendedLevel + (idx % 3 === 2 ? 1 : 0);
    enemies.push(
      mkEnemy(`b${s.number}-e${idx + 1}`, `${s.unitPrefix} ${archNames[arch]}`, arch, lv, pos.x, pos.y)
    );
    idx++;
  }
  if (s.boss) {
    enemies.push(
      mkEnemy(`b${s.number}-boss`, s.boss.name, 'boss', s.recommendedLevel + 2, layout.bossPos.x, layout.bossPos.y, {
        className: s.boss.className,
        portraitUrl: s.boss.portraitUrl,
        ...(s.boss.hp ? { hp: s.boss.hp } : {}),
        ...(s.boss.skills ? { skills: s.boss.skills } : {}),
      })
    );
  }
  return {
    id: s.id,
    number: s.number,
    book: 2,
    act: s.act,
    biome: s.biome,
    recommendedLevel: s.recommendedLevel,
    softCapLevel: s.recommendedLevel + 3,
    objective: s.objective,
    surviveRounds: s.surviveRounds,
    chests: s.chest ? [s.chest] : undefined,
    title: s.title,
    subtitle: s.subtitle,
    backdropUrl: s.backdropUrl,
    introLines: s.intro,
    victoryLines: s.victory,
    grid: MAPS_B2[s.mapKey],
    partySpawns: layout.party,
    maxPartySize: 11,
    enemies,
  };
}

const BOOK2_SPECS: B2Spec[] = [
  // =========================================================================
  // ACT VI — THE SHATTERED SEA (Battles 26–30 • Lv 22–25)
  // =========================================================================
  {
    id: 'chronicles_b26_stormport_reckoning',
    number: 26,
    act: 6,
    biome: 'coast',
    recommendedLevel: 22,
    objective: 'rout',
    title: 'Battle 26: Stormport Reckoning',
    subtitle: 'Book II Begins • Black Tides Surge Into Stormport Harbor',
    backdropUrl: './chronicles/backdrops/sunken_shrine.jpg',
    mapKey: 'harborPier',
    unitPrefix: 'Tideborn',
    rosterMix: ['lizardman', 'raider', 'archer', 'siren'],
    intro: [
      { speaker: 'Elder Aldric', portraitUrl: './portraits/sage.jpg', text: 'The Obsidian Seal was not a weapon, Kaelen — it was a lock! Breaking it has woken an ancient empire beneath the Shattered Sea!' },
      { speaker: 'Kaelen', portraitUrl: './portraits/kaelen.jpg', text: 'Serpents are swarming Stormport’s piers! Dawnblade Company, hold the harbor and board the galleon!' },
    ],
    victory: [
      { speaker: 'Wren', portraitUrl: './portraits/wren.jpg', text: 'The docks are clear, but black sails fill the southern horizon. Set sail — we meet them at sea!' },
    ],
  },
  {
    id: 'chronicles_b27_boarding_ironwake',
    number: 27,
    act: 6,
    biome: 'coral',
    recommendedLevel: 23,
    objective: 'rout',
    title: 'Battle 27: Boarding the Ironwake',
    subtitle: 'Clear the Harbor Docks & Storm Across the Gangplanks onto the Warship!',
    backdropUrl: './chronicles/backdrops/sunken_shrine.jpg',
    mapKey: 'dockAndShip',
    unitPrefix: 'Abyssal',
    rosterMix: ['raider', 'lizardman', 'assassin', 'siren'],
    intro: [
      { speaker: 'Tilly', portraitUrl: './portraits/tilly.jpg', text: 'Their warship Ironwake is moored right off the pier! Clear the dock guards and charge across the gangplanks!' },
    ],
    victory: [
      { speaker: 'Percy', portraitUrl: './portraits/percy.jpg', text: 'The Ironwake is ours — and look at their charts! More raiders are landing along the southern coastal shoals!' },
    ],
  },
  {
    id: 'chronicles_b28_reef_broken_masts',
    number: 28,
    act: 6,
    biome: 'coast',
    recommendedLevel: 24,
    objective: 'rout',
    title: 'Battle 28: Reef of Broken Masts',
    subtitle: 'Coastal Beachhead Assault Across Rocky Shipwreck Shoals',
    backdropUrl: './chronicles/backdrops/sunken_shrine.jpg',
    mapKey: 'coastalShoals',
    chest: { id: 'c_b28_1', x: 10, y: 6, label: 'Sunken Captain’s Chest', rewardXp: 50 },
    unitPrefix: 'Reef',
    rosterMix: ['leviathan', 'lizardman', 'harpy', 'siren'],
    intro: [
      { speaker: 'Rowan', portraitUrl: './portraits/rowan.jpg', text: 'Abyssal scouts are digging in along the rocky beach! Push across the coastal road and clear the shoals!' },
    ],
    victory: [
      { speaker: 'Mona', portraitUrl: './portraits/mona.jpg', text: 'Look east along the palm cove — another Abyssal vanguard is securing the bay!' },
    ],
  },
  {
    id: 'chronicles_b29_eye_of_maelstrom',
    number: 29,
    act: 6,
    biome: 'coast',
    recommendedLevel: 24,
    objective: 'rout',
    title: 'Battle 29: Crescent Palm Cove',
    subtitle: 'Coastal Bay Ambush Along the Eastern Headland',
    backdropUrl: './chronicles/backdrops/sunken_shrine.jpg',
    mapKey: 'palmCove',
    unitPrefix: 'Tidebreaker',
    rosterMix: ['lizardman', 'harpy', 'siren', 'wyvern'],
    intro: [
      { speaker: 'Sera', portraitUrl: './portraits/sera.jpg', text: 'They’ve fortified both sides of the palm cove! Hold the coastal road and sweep around the bay!' },
    ],
    victory: [
      { speaker: 'Percy', portraitUrl: './portraits/percy.jpg', text: 'Signal flare from the ancient Sunstone Temple overlooking the harbor! That’s Admiral Vespera, surrounded by Herald Vorak!' },
    ],
  },
  {
    id: 'chronicles_b30_vesperas_last_stand',
    number: 30,
    act: 6,
    biome: 'jungle',
    recommendedLevel: 25,
    objective: 'boss',
    title: 'Battle 30: Vespera’s Last Stand',
    subtitle: 'Act VI Finale • Storm the Sunstone Temple & Ally with Admiral Vespera!',
    backdropUrl: './chronicles/backdrops/sunken_shrine.jpg',
    mapKey: 'mayanCoastTemple',
    unitPrefix: 'Abyssal',
    rosterMix: ['leviathan', 'lizardman', 'knight', 'siren'],
    boss: {
      name: 'Herald Vorak',
      className: 'Abyssal Herald',
      portraitUrl: './portraits/eclipse_archon.jpg',
      skills: ['freeze_2', 'bolt_2'],
    },
    intro: [
      { speaker: 'Admiral Vespera', portraitUrl: './portraits/vespera_hero.jpg', text: 'Malakor was a fool — I never meant to wake the Tide-Sovereign! Help me break this siege on the temple steps and my storm magic is yours!' },
      { speaker: 'Kaelen', portraitUrl: './portraits/kaelen.jpg', text: 'Stand beside us, Admiral! Dawnblade Company, storm the temple stairs and crush Herald Vorak!' },
    ],
    victory: [
      { speaker: 'Admiral Vespera', portraitUrl: './portraits/vespera_hero.jpg', text: 'Thank you, Dawnblade Company. Cross the bridge north of this temple — the Sovereign’s first beacon lies deep inside the Emerald Canopy!' },
    ],
  },

  // =========================================================================
  // ACT VII — THE EMERALD CANOPY (Battles 31–35 • Lv 26–29)
  // =========================================================================
  {
    id: 'chronicles_b31_verdant_landing',
    number: 31,
    act: 7,
    biome: 'jungle',
    recommendedLevel: 26,
    objective: 'rout',
    title: 'Battle 31: Verdant Landing',
    subtitle: 'Pushing Off the Beachhead Into the Overgrown Jungle',
    backdropUrl: './chronicles/backdrops/dawnbridge.jpg',
    mapKey: 'jungleBeach',
    unitPrefix: 'Canopy',
    rosterMix: ['goblin', 'wolf', 'archer', 'mage'],
    intro: [
      { speaker: 'Lyra', portraitUrl: './portraits/lyra.jpg', text: 'Shadows moving in the ferns — Coral Assassins! Keep our casters shielded as we push off the beach!' },
    ],
    victory: [
      { speaker: 'Bram', portraitUrl: './portraits/bram.jpg', text: 'Hacked our way onto the old temple trail! Ahead lie the suspended Canopy Bridges!' },
    ],
  },
  {
    id: 'chronicles_b32_canopy_bridges',
    number: 32,
    act: 7,
    biome: 'jungle',
    recommendedLevel: 27,
    objective: 'rout',
    title: 'Battle 32: The Canopy Bridges',
    subtitle: 'Three-Span Crossing Over Emerald Lagoon Chasms',
    backdropUrl: './chronicles/backdrops/dawnbridge.jpg',
    mapKey: 'canopyBridges',
    unitPrefix: 'Jungle',
    rosterMix: ['goblin', 'lizardman', 'harpy', 'ogre'],
    intro: [
      { speaker: 'Rowan', portraitUrl: './portraits/rowan.jpg', text: 'Three narrow bridges over flooded ravines — perfect ground for Rain of Arrows!' },
    ],
    victory: [
      { speaker: 'Elder Aldric', portraitUrl: './portraits/sage.jpg', text: 'There — rising above the treetops! The Temple of the Overgrown Sun!' },
    ],
  },
  {
    id: 'chronicles_b33_overgrown_ziggurat',
    number: 33,
    act: 7,
    biome: 'jungle',
    recommendedLevel: 27,
    objective: 'rout',
    title: 'Battle 33: Overgrown Ziggurat',
    subtitle: 'Vertical Terraced Ascent Up the Ancient Jungle Steps',
    backdropUrl: './chronicles/backdrops/dawnbridge.jpg',
    mapKey: 'verticalZiggurat',
    chest: { id: 'c_b33_1', x: 7, y: 6, label: 'Emerald Relic Chest', rewardXp: 50, healPartyPct: 40 },
    unitPrefix: 'Ziggurat',
    rosterMix: ['ogre', 'assassin', 'archer', 'siren'],
    intro: [
      { speaker: 'Warden Garrick', portraitUrl: './portraits/garrick.jpg', text: 'Stone colossi guarding the upper terraces! Advance terrace by terrace and hold the Sun Shrine mid-climb!' },
    ],
    victory: [
      { speaker: 'Admiral Vespera', portraitUrl: './portraits/vespera_hero.jpg', text: 'A corsair captain is fighting off abyssal raiders in the cove below — let’s lend him a blade!' },
    ],
  },
  {
    id: 'chronicles_b34_corsairs_cove',
    number: 34,
    act: 7,
    biome: 'coast',
    recommendedLevel: 28,
    objective: 'rout',
    title: 'Battle 34: Corsair’s Cove',
    subtitle: 'Captain Corvus Joins on the Palm-Lined Jungle Cove!',
    backdropUrl: './chronicles/backdrops/sunken_shrine.jpg',
    mapKey: 'palmCove',
    unitPrefix: 'Lagoon',
    rosterMix: ['lizardman', 'goblin', 'harpy', 'ogre'],
    intro: [
      { speaker: 'Captain Corvus', portraitUrl: './portraits/corvus.jpg', text: 'Name’s Corvus! These tide-freaks sank half my fleet — point me at the nearest sea serpent and watch me work!' },
    ],
    victory: [
      { speaker: 'Captain Corvus', portraitUrl: './portraits/corvus.jpg', text: 'Count me in, Kaelen! I know the secret tunnel right into the Heart of the Ziggurat!' },
    ],
  },
  {
    id: 'chronicles_b35_heart_of_ziggurat',
    number: 35,
    act: 7,
    biome: 'jungle',
    recommendedLevel: 29,
    objective: 'boss',
    title: 'Battle 35: Heart of the Ziggurat',
    subtitle: 'Act VII Finale • Shattering the Jungle Beacon vs. Vine Matriarch!',
    backdropUrl: './chronicles/backdrops/dawnbridge.jpg',
    mapKey: 'cruciformTemple',
    unitPrefix: 'Blighted',
    rosterMix: ['golem', 'ogre', 'siren', 'harpy'],
    boss: {
      name: 'Vine Matriarch',
      className: 'Abyssal Druid',
      portraitUrl: './portraits/vine_matriarch.jpg',
      skills: ['blaze_3', 'freeze_2'],
    },
    intro: [
      { speaker: 'Mona', portraitUrl: './portraits/mona.jpg', text: 'The Abyssal Beacon is pulsing at the northern altar! Clear both temple wings and strike down the Matriarch!' },
    ],
    victory: [
      { speaker: 'Elder Aldric', portraitUrl: './portraits/sage.jpg', text: 'The first beacon is shattered — and our heroes are nearing Level 30! Visit the Sanctuary to unlock Tier-2 Ascension!' },
    ],
  },

  // =========================================================================
  // ACT VIII — THE CORAL CITADEL (Battles 36–40 • Lv 30–32 • Ascension Window!)
  // =========================================================================
  {
    id: 'chronicles_b36_tidewall_gate',
    number: 36,
    act: 8,
    biome: 'coral',
    recommendedLevel: 30,
    objective: 'rout',
    title: 'Battle 36: The Tidewall Gate',
    subtitle: 'Twin-Gate Breach Into the Bioluminescent Coral Citadel',
    backdropUrl: './chronicles/backdrops/sunken_shrine.jpg',
    mapKey: 'twinGateCoral',
    unitPrefix: 'Coral',
    rosterMix: ['lizardman', 'golem', 'archer', 'siren'],
    intro: [
      { speaker: 'Warden Garrick', portraitUrl: './portraits/garrick.jpg', text: 'Twin coral barbicans ahead! Hit both gates at once — and unleash our newly Ascended arts!' },
    ],
    victory: [
      { speaker: 'Kaelen', portraitUrl: './portraits/kaelen.jpg', text: 'We’re inside the outer reef! Ahead stretches the Sunken Aqueduct!' },
    ],
  },
  {
    id: 'chronicles_b37_sunken_aqueduct',
    number: 37,
    act: 8,
    biome: 'coral',
    recommendedLevel: 30,
    objective: 'rout',
    title: 'Battle 37: Sunken Aqueduct',
    subtitle: 'Triple-Span Gauntlet Across Glowing Reef Channels',
    backdropUrl: './chronicles/backdrops/sunken_shrine.jpg',
    mapKey: 'sunkenAqueduct',
    unitPrefix: 'Aqueduct',
    rosterMix: ['leviathan', 'lizardman', 'siren', 'harpy'],
    intro: [
      { speaker: 'Captain Corvus', portraitUrl: './portraits/corvus.jpg', text: 'Snipers in both side alcoves! I’ll wade the reef channels while the heavy knights smash the center!' },
    ],
    victory: [
      { speaker: 'Tilly', portraitUrl: './portraits/tilly.jpg', text: 'Aqueduct secured! Down below lies the Trench of Whispers!' },
    ],
  },
  {
    id: 'chronicles_b38_trench_of_whispers',
    number: 38,
    act: 8,
    biome: 'coral',
    recommendedLevel: 31,
    objective: 'rout',
    title: 'Battle 38: Trench of Whispers',
    subtitle: 'Vertical Pincer Around a Flooded Abyssal Basin',
    backdropUrl: './chronicles/backdrops/sunken_shrine.jpg',
    mapKey: 'whirlpoolDonut',
    unitPrefix: 'Trench',
    rosterMix: ['lizardman', 'assassin', 'siren', 'wyvern'],
    intro: [
      { speaker: 'Admiral Vespera', portraitUrl: './portraits/vespera_hero.jpg', text: 'Ancient currents echo down here. Watch for Leviathans emerging from the central abyss!' },
    ],
    victory: [
      { speaker: 'Sera', portraitUrl: './portraits/sera.jpg', text: 'Ahead stands the Monastery of the Pearl — and a lone monk is holding the shrine against an entire garrison!' },
    ],
  },
  {
    id: 'chronicles_b39_monastery_of_pearl',
    number: 39,
    act: 8,
    biome: 'coral',
    recommendedLevel: 31,
    objective: 'survive',
    surviveRounds: 5,
    title: 'Battle 39: Monastery of the Pearl',
    subtitle: '360° Shrine Defense • Sister Naya Joins the Company!',
    backdropUrl: './chronicles/backdrops/sunken_shrine.jpg',
    mapKey: 'centerAlamo',
    unitPrefix: 'Abyssal',
    rosterMix: ['skeleton', 'golem', 'siren', 'leviathan'],
    intro: [
      { speaker: 'Sister Naya', portraitUrl: './portraits/naya.jpg', text: 'Hold the four monastery gates for five rounds! My Tidal Palm and healing arts are with you!' },
    ],
    victory: [
      { speaker: 'Sister Naya', portraitUrl: './portraits/naya.jpg', text: 'Their assault broke against our wall! Come — the Reef Bastion is all that guards the Drowned Empire!' },
    ],
  },
  {
    id: 'chronicles_b40_reef_bastion',
    number: 40,
    act: 8,
    biome: 'coral',
    recommendedLevel: 32,
    objective: 'boss',
    title: 'Battle 40: The Reef Bastion',
    subtitle: 'Act VIII Finale • Storming the Inner Keep vs. Coral Warlord!',
    backdropUrl: './chronicles/backdrops/sunken_shrine.jpg',
    mapKey: 'twinGateCoral',
    chest: { id: 'c_b40_1', x: 10, y: 7, label: 'Pearl Sovereign Chest', rewardXp: 55, healPartyPct: 50 },
    unitPrefix: 'Bastion',
    rosterMix: ['colossus', 'lizardman', 'siren', 'harpy'],
    boss: {
      name: 'Coral Warlord',
      className: 'Abyssal Titan',
      portraitUrl: './portraits/coral_warlord.jpg',
      skills: ['armor_crush', 'freeze_3'],
    },
    intro: [
      { speaker: 'Bram', portraitUrl: './portraits/bram.jpg', text: 'That Coral Warlord is built like a fortress! Let’s crack his shell and open the road to the Drowned Empire!' },
    ],
    victory: [
      { speaker: 'Kaelen', portraitUrl: './portraits/kaelen.jpg', text: 'The Reef Bastion has fallen! Below us lie the flooded streets of the Drowned Empire!' },
    ],
  },

  // =========================================================================
  // ACT IX — THE DROWNED EMPIRE (Battles 41–45 • Lv 33–35)
  // =========================================================================
  {
    id: 'chronicles_b41_avenue_drowned_kings',
    number: 41,
    act: 9,
    biome: 'interior',
    recommendedLevel: 33,
    objective: 'rout',
    title: 'Battle 41: Avenue of Drowned Kings',
    subtitle: 'Advancing Through the Pillared Boulevards of the Sunken Capital',
    backdropUrl: './chronicles/backdrops/obsidian_throne.jpg',
    mapKey: 'cruciformTemple',
    unitPrefix: 'Imperial',
    rosterMix: ['skeleton', 'golem', 'lich', 'archer'],
    intro: [
      { speaker: 'Elder Aldric', portraitUrl: './portraits/sage.jpg', text: 'We walk the halls of an empire older than Solaria itself. Their constructs know neither fear nor fatigue!' },
    ],
    victory: [
      { speaker: 'Wren', portraitUrl: './portraits/wren.jpg', text: 'The boulevard is clear — forward to the Leviathan Pens!' },
    ],
  },
  {
    id: 'chronicles_b42_leviathan_pens',
    number: 42,
    act: 9,
    biome: 'coral',
    recommendedLevel: 33,
    objective: 'rout',
    title: 'Battle 42: The Leviathan Pens',
    subtitle: 'Multi-Island Canal Assault Against Amphibian Packs',
    backdropUrl: './chronicles/backdrops/sunken_shrine.jpg',
    mapKey: 'archipelago',
    unitPrefix: 'Abyssal',
    rosterMix: ['leviathan', 'siren', 'lich', 'wyvern'],
    intro: [
      { speaker: 'Captain Corvus', portraitUrl: './portraits/corvus.jpg', text: 'A whole nest of sea serpents! Use our lightning mages and hold the bridgeheads!' },
    ],
    victory: [
      { speaker: 'Admiral Vespera', portraitUrl: './portraits/vespera_hero.jpg', text: 'The pens are neutralized! Next lies the Hall of Mirrors!' },
    ],
  },
  {
    id: 'chronicles_b43_hall_of_mirrors',
    number: 43,
    act: 9,
    biome: 'interior',
    recommendedLevel: 34,
    objective: 'rout',
    title: 'Battle 43: Hall of Mirrors',
    subtitle: 'Cruciform Sanctum Swarmed by Shadow Assassins & Archmages',
    backdropUrl: './chronicles/backdrops/obsidian_throne.jpg',
    mapKey: 'cruciformTemple',
    unitPrefix: 'Mirror',
    rosterMix: ['skeleton', 'lich', 'golem', 'assassin'],
    intro: [
      { speaker: 'Lyra', portraitUrl: './portraits/lyra.jpg', text: 'Assassins in both mirrored wings! Sweep left and right together so they can’t flank our center!' },
    ],
    victory: [
      { speaker: 'Sister Naya', portraitUrl: './portraits/naya.jpg', text: 'The illusions shattered! Ahead rises the Abyssal Spire!' },
    ],
  },
  {
    id: 'chronicles_b44_abyssal_spire',
    number: 44,
    act: 9,
    biome: 'obsidian',
    recommendedLevel: 35,
    objective: 'rout',
    title: 'Battle 44: The Abyssal Spire',
    subtitle: 'Vertical Ascent Up the Lava-Lit Sovereign Tower',
    backdropUrl: './chronicles/backdrops/obsidian_throne.jpg',
    mapKey: 'abyssalAscent',
    unitPrefix: 'Spire',
    rosterMix: ['colossus', 'gargoyle', 'siren', 'lich'],
    intro: [
      { speaker: 'Percy', portraitUrl: './portraits/percy.jpg', text: 'Archmages on both side balconies! I’ll sweep the ledges while the ground squad storms the causeway!' },
    ],
    victory: [
      { speaker: 'Kaelen', portraitUrl: './portraits/kaelen.jpg', text: 'Only the Gate of the Tides stands between us and the Sovereign’s inner sanctum!' },
    ],
  },
  {
    id: 'chronicles_b45_gate_of_tides',
    number: 45,
    act: 9,
    biome: 'coral',
    recommendedLevel: 35,
    objective: 'boss',
    title: 'Battle 45: Gate of the Tides',
    subtitle: 'Act IX Finale • Breaking the Inner Sanctum vs. Abyssal Warden!',
    backdropUrl: './chronicles/backdrops/sunken_shrine.jpg',
    mapKey: 'twinGateCoral',
    unitPrefix: 'Tidegate',
    rosterMix: ['golem', 'leviathan', 'lich', 'knight'],
    boss: {
      name: 'Abyssal Warden',
      className: 'Drowned Sentinel',
      portraitUrl: './portraits/enemy_colossus.jpg',
      skills: ['bolt_3', 'freeze_3'],
    },
    intro: [
      { speaker: 'Warden Garrick', portraitUrl: './portraits/garrick.jpg', text: 'Every hero at full strength — break the Gate of the Tides and march on the Sunken Crown!' },
    ],
    victory: [
      { speaker: 'Elder Aldric', portraitUrl: './portraits/sage.jpg', text: 'The inner doors are open... yet I sense a power beyond anything we have faced. Stay sharp, Kaelen!' },
    ],
  },

  // =========================================================================
  // ACT X — THE ABYSSAL CROWN (Battles 46–50 • Lv 36–38 • Book II Climax!)
  // =========================================================================
  {
    id: 'chronicles_b46_sunken_causeway',
    number: 46,
    act: 10,
    biome: 'eclipse',
    recommendedLevel: 36,
    objective: 'rout',
    title: 'Battle 46: The Sunken Causeway',
    subtitle: 'Desperate Crossing Over the Collapsing Abyssal Trench',
    backdropUrl: './chronicles/backdrops/obsidian_throne.jpg',
    mapKey: 'sunkenAqueduct',
    unitPrefix: 'Sovereign',
    rosterMix: ['gargoyle', 'leviathan', 'lich', 'siren'],
    intro: [
      { speaker: 'Tilly', portraitUrl: './portraits/tilly.jpg', text: 'The whole trench is shaking! Punch across the triple span before the Sovereign completes his ritual!' },
    ],
    victory: [
      { speaker: 'Rowan', portraitUrl: './portraits/rowan.jpg', text: 'We made it across — ahead lies the Ring of the Conclave!' },
    ],
  },
  {
    id: 'chronicles_b47_ring_of_conclave',
    number: 47,
    act: 10,
    biome: 'obsidian',
    recommendedLevel: 36,
    objective: 'rout',
    title: 'Battle 47: Ring of the Conclave',
    subtitle: 'Pincer Siege Around the Abyssal Ritual Basin',
    backdropUrl: './chronicles/backdrops/obsidian_throne.jpg',
    mapKey: 'whirlpoolDonut',
    unitPrefix: 'Conclave',
    rosterMix: ['lich', 'colossus', 'gargoyle', 'demon'],
    intro: [
      { speaker: 'Mona', portraitUrl: './portraits/mona.jpg', text: 'High Conclave mages lining the entire ring! Match their fire with Blaze 4 and Freeze 3!' },
    ],
    victory: [
      { speaker: 'Admiral Vespera', portraitUrl: './portraits/vespera_hero.jpg', text: 'The Conclave is broken, yet the darkness only deepens ahead...' },
    ],
  },
  {
    id: 'chronicles_b48_shattered_altar',
    number: 48,
    act: 10,
    biome: 'eclipse',
    recommendedLevel: 37,
    objective: 'rout',
    title: 'Battle 48: The Shattered Altar',
    subtitle: 'Split-Party Ambush at the Threshold of the Crown',
    backdropUrl: './chronicles/backdrops/obsidian_throne.jpg',
    mapKey: 'lighthouseRescue',
    chest: { id: 'c_b48_1', x: 14, y: 6, label: 'Abyssal Relic Chest', rewardXp: 60, healPartyPct: 50 },
    unitPrefix: 'Abyssal',
    rosterMix: ['colossus', 'demon', 'leviathan', 'lich'],
    intro: [
      { speaker: 'Kaelen', portraitUrl: './portraits/kaelen.jpg', text: 'The floor split beneath us — half the squad is cut off on the far altar! Hold together until we link up!' },
    ],
    victory: [
      { speaker: 'Sera', portraitUrl: './portraits/sera.jpg', text: 'Everyone is back together! Only the Sovereign’s Royal Guard stands before his throne!' },
    ],
  },
  {
    id: 'chronicles_b49_sovereigns_guard',
    number: 49,
    act: 10,
    biome: 'interior',
    recommendedLevel: 37,
    objective: 'rout',
    title: 'Battle 49: Sovereign’s Guard',
    subtitle: 'Cruciform Grand Nave Before the Drowned Throne',
    backdropUrl: './chronicles/backdrops/obsidian_throne.jpg',
    mapKey: 'cruciformTemple',
    unitPrefix: 'Royal Abyss',
    rosterMix: ['golem', 'gargoyle', 'lich', 'demon'],
    intro: [
      { speaker: 'Wren', portraitUrl: './portraits/wren.jpg', text: 'Every elite champion Thalassor commands is in this hall. Stand shoulder to shoulder — for Solaria!' },
    ],
    victory: [
      { speaker: 'Kaelen', portraitUrl: './portraits/kaelen.jpg', text: 'The great doors stand open. Beyond waits Tide-Sovereign Thalassor himself!' },
    ],
  },
  {
    id: 'chronicles_b50_throne_sunken_crown',
    number: 50,
    act: 10,
    biome: 'obsidian',
    recommendedLevel: 38,
    objective: 'boss',
    title: 'Battle 50: Throne of the Sunken Crown',
    subtitle: 'Book II Finale • All-Out Clash vs. Tide-Sovereign Thalassor!',
    backdropUrl: './chronicles/backdrops/obsidian_throne.jpg',
    mapKey: 'abyssalAscent',
    unitPrefix: 'Crown',
    rosterMix: ['colossus', 'leviathan', 'siren', 'demon'],
    boss: {
      name: 'Sovereign Thalassor',
      className: 'Tide-Sovereign',
      portraitUrl: './portraits/thalassor.jpg',
      hp: 210,
      skills: ['blaze_4', 'freeze_3', 'bolt_3'],
    },
    intro: [
      { speaker: 'Sovereign Thalassor', portraitUrl: './portraits/thalassor.jpg', text: 'Mortals with bright steel? You broke my prison and now dare climb my dais alone? Come — learn how small your dawn truly is!' },
      { speaker: 'Kaelen', portraitUrl: './portraits/kaelen.jpg', text: 'We stopped Malakor and we’ll stop you too! Dawnblade Company, ascend!' },
    ],
    victory: [
      { speaker: 'Sovereign Thalassor', portraitUrl: './portraits/thalassor.jpg', text: 'Impressive... you shattered my mortal shell! Yet without the First Dawn’s light, you cannot slay an Eclipse Sovereign! BEHOLD THE SKY CITADEL!' },
      { speaker: 'Elder Aldric', portraitUrl: './portraits/sage.jpg', text: 'The entire sanctum is rising into the clouds — our blades can’t pierce his astral ward! Kaelen, cast Egress! We failed to stop him alone...' },
      { speaker: 'Kaelen', portraitUrl: './portraits/kaelen.jpg', text: 'We live to fight another day. Aldric — tell us where to find the Ancient Solarian Allies. Book III begins now!' },
    ],
  },
];

export const CHRONICLES_BOOK2_BATTLES: ChroniclesBattleDef[] = BOOK2_SPECS.map(buildBook2Battle);
