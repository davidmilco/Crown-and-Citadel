import { mkEnemy, type EnemyArchetypeKey } from '@/engine/chronicles/enemyFactory';
import type { ChroniclesAct, ChroniclesBattleDef, ChroniclesBiome, ChroniclesChest, ChroniclesObjective } from '@/engine/chronicles/types';

// Signature large-scale Book III maps — Sky Islands, Sun Sanctuaries, Astral Bridges, and the Eclipse Citadel!
const MAPS_B3 = {
  skyIslands: [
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
  sunSanctuary: [
    '^^^^..====..^^^^',
    '^^..##====##..^^',
    '^...#..R...#...^',
    '...==..==..==...',
    '..=..##==##..=..',
    '..=..#....#..=..',
    '.R===..S...===R.',
    '..=..R....R..=..',
    '..=..##==##..=..',
    '...==..==..==...',
    '^...=..R...=...^',
    '^^..========..^^',
    '^..R...==...R..^',
    '......====......',
    '^..R..====..R..^',
    '^^....====....^^',
    '^^^...====...^^^',
    '^^^^........^^^^',
  ],
  cloudBridge: [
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
  astralRing: [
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
  splitSanctuary: [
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
  eclipseFort: [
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
  eclipseAlamo: [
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
  eclipseCathedral: [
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
  eclipseFinale: [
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

type MapKey3 = keyof typeof MAPS_B3;

interface B3Spec {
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
  mapKey: MapKey3;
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

function getLayoutSpawns3(mapKey: MapKey3): {
  party: Array<{ x: number; y: number }>;
  enemies: Array<{ x: number; y: number }>;
  bossPos: { x: number; y: number };
} {
  switch (mapKey) {
    case 'skyIslands':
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
          { x: 11, y: 9 }, { x: 11, y: 11 }, { x: 17, y: 11 }, { x: 19, y: 7 },
        ],
        bossPos: { x: 19, y: 6 },
      };
    case 'sunSanctuary':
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
          { x: 6, y: 1 }, { x: 9, y: 1 }, { x: 8, y: 0 },
        ],
        bossPos: { x: 7, y: 0 },
      };
    case 'cloudBridge':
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
          { x: 21, y: 3 }, { x: 21, y: 6 }, { x: 22, y: 5 },
        ],
        bossPos: { x: 22, y: 4 },
      };
    case 'astralRing':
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
          { x: 7, y: 0 }, { x: 8, y: 0 }, { x: 2, y: 11 },
        ],
        bossPos: { x: 7, y: 1 },
      };
    case 'splitSanctuary':
      return {
        party: [
          { x: 14, y: 6 },
          { x: 5, y: 3 }, { x: 5, y: 10 }, { x: 3, y: 5 }, { x: 6, y: 6 }, { x: 3, y: 7 },
          { x: 14, y: 5 }, { x: 14, y: 8 }, { x: 13, y: 7 },
          { x: 4, y: 6 },
          { x: 15, y: 6 },
        ],
        enemies: [
          { x: 11, y: 3 }, { x: 11, y: 10 }, { x: 12, y: 2 }, { x: 12, y: 11 },
          { x: 15, y: 1 }, { x: 15, y: 12 }, { x: 17, y: 3 }, { x: 17, y: 10 },
          { x: 18, y: 4 }, { x: 18, y: 6 }, { x: 18, y: 7 }, { x: 18, y: 9 },
          { x: 17, y: 5 }, { x: 17, y: 8 }, { x: 14, y: 1 },
        ],
        bossPos: { x: 18, y: 6 },
      };
    case 'eclipseFort':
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
          { x: 15, y: 8 }, { x: 10, y: 5 }, { x: 10, y: 10 },
        ],
        bossPos: { x: 15, y: 7 },
      };
    case 'eclipseAlamo':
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
          { x: 6, y: 2 }, { x: 11, y: 13 }, { x: 11, y: 2 },
        ],
        bossPos: { x: 9, y: 1 },
      };
    case 'eclipseCathedral':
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
          { x: 6, y: 2 }, { x: 9, y: 2 }, { x: 8, y: 1 },
        ],
        bossPos: { x: 7, y: 1 },
      };
    case 'eclipseFinale':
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
          { x: 6, y: 3 }, { x: 11, y: 3 }, { x: 2, y: 10 },
        ],
        bossPos: { x: 8, y: 2 },
      };
  }
}

function buildBook3Battle(s: B3Spec): ChroniclesBattleDef {
  const layout = getLayoutSpawns3(s.mapKey);
  const enemies: ChroniclesBattleDef['enemies'] = [];
  const used = new Set<string>(layout.party.map((p) => `${p.x},${p.y}`));
  if (s.boss) {
    used.add(`${layout.bossPos.x},${layout.bossPos.y}`);
  }
  const archNames: Record<EnemyArchetypeKey, string> = {
    raider: 'Zealot',
    archer: 'Starbow',
    mage: 'Voidmage',
    knight: 'Sentinel',
    wyvern: 'Voidwyrm',
    leviathan: 'Abyssal',
    assassin: 'Shade',
    colossus: 'Titan',
    boss: 'Overlord',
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
    book: 3,
    act: s.act,
    biome: s.biome,
    recommendedLevel: s.recommendedLevel,
    softCapLevel: s.number === 75 ? 99 : s.recommendedLevel + 3,
    objective: s.objective,
    surviveRounds: s.surviveRounds,
    chests: s.chest ? [s.chest] : undefined,
    title: s.title,
    subtitle: s.subtitle,
    backdropUrl: s.backdropUrl,
    introLines: s.intro,
    victoryLines: s.victory,
    grid: MAPS_B3[s.mapKey],
    partySpawns: layout.party,
    maxPartySize: 11,
    enemies,
  };
}

const BOOK3_SPECS: B3Spec[] = [
  // =========================================================================
  // ACT XI — THE DRAGON SANCTUARY (Battles 51–55 • Lv 38–41)
  // =========================================================================
  {
    id: 'chronicles_b51_ashen_retreat',
    number: 51,
    act: 11,
    biome: 'sky',
    recommendedLevel: 38,
    objective: 'rout',
    title: 'Battle 51: Shadows Over Solaria',
    subtitle: 'Book III Begins • Fighting Through Eclipse Scouts to the High Peaks',
    backdropUrl: './chronicles/backdrops/frostpeak.jpg',
    mapKey: 'sunSanctuary',
    unitPrefix: 'Eclipse',
    rosterMix: ['harpy', 'knight', 'archer', 'wyvern'],
    intro: [
      { speaker: 'Elder Aldric', portraitUrl: './portraits/sage.jpg', text: 'Thalassor’s Sky Citadel darkens the sun above Solaria! To shatter his astral ward, we must wake the three Ancient Solarian Allies — starting at the Dragon Aerie!' },
    ],
    victory: [
      { speaker: 'Kaelen', portraitUrl: './portraits/kaelen.jpg', text: 'The ridge is clear! Up into the clouds — the Astral Sky Bridges await!' },
    ],
  },
  {
    id: 'chronicles_b52_cloudstep_bridge',
    number: 52,
    act: 11,
    biome: 'sky',
    recommendedLevel: 39,
    objective: 'rout',
    title: 'Battle 52: Cloudstep Bridge',
    subtitle: 'Crossing the Sunlit Marble Spans Above the Clouds',
    backdropUrl: './chronicles/backdrops/frostpeak.jpg',
    mapKey: 'cloudBridge',
    unitPrefix: 'Void',
    rosterMix: ['chimera', 'harpy', 'archer', 'mage'],
    intro: [
      { speaker: 'Percy', portraitUrl: './portraits/percy.jpg', text: 'We’re fighting above the clouds! Watch the voidwyrms swooping out of the mist!' },
    ],
    victory: [
      { speaker: 'Wren', portraitUrl: './portraits/wren.jpg', text: 'Look — golden wings circling the Dragon Aerie ahead! Sir Drakon is waking!' },
    ],
  },
  {
    id: 'chronicles_b53_dragon_aerie',
    number: 53,
    act: 11,
    biome: 'sky',
    recommendedLevel: 40,
    objective: 'rout',
    title: 'Battle 53: The Astral Dragon Aerie',
    subtitle: 'Ancient Ally Sir Drakon Awakens & Joins the Dawnblade Company!',
    backdropUrl: './chronicles/backdrops/frostpeak.jpg',
    mapKey: 'skyIslands',
    chest: { id: 'c_b53_1', x: 10, y: 6, label: 'Sunscale Relic', rewardXp: 65 },
    unitPrefix: 'Eclipse',
    rosterMix: ['chimera', 'golem', 'assassin', 'mage'],
    intro: [
      { speaker: 'Sir Drakon', portraitUrl: './portraits/drakon.jpg', text: 'For a thousand years I slumbered awaiting the true Dawnblade! Mount up — my solar dragon and I fly with you!' },
    ],
    victory: [
      { speaker: 'Sir Drakon', portraitUrl: './portraits/drakon.jpg', text: 'The Aerie is free! Next we fly to the Spire of Dawn to awaken Oracle Aurelia!' },
    ],
  },
  {
    id: 'chronicles_b54_wind_ring',
    number: 54,
    act: 11,
    biome: 'sky',
    recommendedLevel: 40,
    objective: 'rout',
    title: 'Battle 54: Ring of the First Wind',
    subtitle: 'Pincer Advance Around a Floating Cloud Atoll',
    backdropUrl: './chronicles/backdrops/frostpeak.jpg',
    mapKey: 'astralRing',
    unitPrefix: 'Astral',
    rosterMix: ['harpy', 'chimera', 'mage', 'archer'],
    intro: [
      { speaker: 'Sir Drakon', portraitUrl: './portraits/drakon.jpg', text: 'Percy and I will dominate the sky over the ring while the ground company sweeps both marble arcs!' },
    ],
    victory: [
      { speaker: 'Rowan', portraitUrl: './portraits/rowan.jpg', text: 'Skies clear! Ahead rises the Gate of the First Dragon!' },
    ],
  },
  {
    id: 'chronicles_b55_aerie_gate',
    number: 55,
    act: 11,
    biome: 'sky',
    recommendedLevel: 41,
    objective: 'boss',
    title: 'Battle 55: Warden of the Clouds',
    subtitle: 'Act XI Finale • Breaking the Sky Blockade vs. Eclipse Archon!',
    backdropUrl: './chronicles/backdrops/frostpeak.jpg',
    mapKey: 'eclipseFort',
    unitPrefix: 'Eclipse',
    rosterMix: ['golem', 'chimera', 'mage', 'knight'],
    boss: {
      name: 'Archon Malvex',
      className: 'Eclipse Archon',
      portraitUrl: './portraits/eclipse_archon.jpg',
      skills: ['bolt_3', 'blaze_4'],
    },
    intro: [
      { speaker: 'Kaelen', portraitUrl: './portraits/kaelen.jpg', text: 'Thalassor’s Archon is trying to seal the sky-way! Break both gates and shatter his blockade!' },
    ],
    victory: [
      { speaker: 'Elder Aldric', portraitUrl: './portraits/sage.jpg', text: 'One Ancient Ally stands with us — now onward to the Sanctuary of the Oracle!' },
    ],
  },

  // =========================================================================
  // ACT XII — SANCTUARY OF THE ORACLE (Battles 56–60 • Lv 42–45)
  // =========================================================================
  {
    id: 'chronicles_b56_starlight_steps',
    number: 56,
    act: 12,
    biome: 'sky',
    recommendedLevel: 42,
    objective: 'rout',
    title: 'Battle 56: The Starlight Steps',
    subtitle: 'Vertical Marble Ascent Toward the Temple of Dawn',
    backdropUrl: './chronicles/backdrops/sunken_shrine.jpg',
    mapKey: 'sunSanctuary',
    unitPrefix: 'Void',
    rosterMix: ['harpy', 'mage', 'golem', 'archer'],
    intro: [
      { speaker: 'Mona', portraitUrl: './portraits/mona.jpg', text: 'Eclipse Voidmages hold the upper marble terraces — advance step by step and keep Aura 3 ready!' },
    ],
    victory: [
      { speaker: 'Sera', portraitUrl: './portraits/sera.jpg', text: 'I can hear Oracle Aurelia’s hymn echoing from the sanctuary ahead!' },
    ],
  },
  {
    id: 'chronicles_b57_shattered_skyway',
    number: 57,
    act: 12,
    biome: 'sky',
    recommendedLevel: 42,
    objective: 'rout',
    title: 'Battle 57: The Shattered Skyway',
    subtitle: 'Split-Squad Rescue Across Floating Sanctuary Bridges',
    backdropUrl: './chronicles/backdrops/sunken_shrine.jpg',
    mapKey: 'splitSanctuary',
    unitPrefix: 'Eclipse',
    rosterMix: ['chimera', 'assassin', 'knight', 'lich'],
    intro: [
      { speaker: 'Wren', portraitUrl: './portraits/wren.jpg', text: 'Kaelen’s vanguard is cut off on the eastern altar! Cross both cloud bridges and break their encirclement!' },
    ],
    victory: [
      { speaker: 'Kaelen', portraitUrl: './portraits/kaelen.jpg', text: 'We held the line — now into the Sun Oracle’s Sanctuary!' },
    ],
  },
  {
    id: 'chronicles_b58_oracle_sanctuary',
    number: 58,
    act: 12,
    biome: 'sky',
    recommendedLevel: 43,
    objective: 'survive',
    surviveRounds: 5,
    title: 'Battle 58: Awakening the Oracle',
    subtitle: '360° Sanctuary Defense • Oracle Aurelia Joins the Company!',
    backdropUrl: './chronicles/backdrops/sunken_shrine.jpg',
    mapKey: 'eclipseAlamo',
    unitPrefix: 'Eclipse',
    rosterMix: ['gargoyle', 'golem', 'mage', 'chimera'],
    intro: [
      { speaker: 'Oracle Aurelia', portraitUrl: './portraits/solaris.jpg', text: 'My Starfall ritual needs five rounds to cleanse this sanctuary! Hold all four gates and I shall lend Solaria the light of the First Sun!' },
    ],
    victory: [
      { speaker: 'Oracle Aurelia', portraitUrl: './portraits/solaris.jpg', text: 'The First Sun shines once more! Only Bastion Valen in the Sun-Forge remains to be awakened!' },
    ],
  },
  {
    id: 'chronicles_b59_celestial_nave',
    number: 59,
    act: 12,
    biome: 'interior',
    recommendedLevel: 44,
    objective: 'rout',
    title: 'Battle 59: The Celestial Nave',
    subtitle: 'Purging the Cruciform Temple of Eclipse Inquisitors',
    backdropUrl: './chronicles/backdrops/sunken_shrine.jpg',
    mapKey: 'eclipseCathedral',
    chest: { id: 'c_b59_1', x: 1, y: 6, label: 'Chalice of First Dawn', rewardXp: 70, healPartyPct: 50 },
    unitPrefix: 'Eclipse',
    rosterMix: ['golem', 'knight', 'lich', 'harpy'],
    intro: [
      { speaker: 'Oracle Aurelia', portraitUrl: './portraits/solaris.jpg', text: 'Clear both transept chapels and watch Starfall scatter their dark choir!' },
    ],
    victory: [
      { speaker: 'Admiral Vespera', portraitUrl: './portraits/vespera_hero.jpg', text: 'The temple is pure again — ahead guards the Sun-Forge Warden!' },
    ],
  },
  {
    id: 'chronicles_b60_dawn_vault',
    number: 60,
    act: 12,
    biome: 'sky',
    recommendedLevel: 45,
    objective: 'boss',
    title: 'Battle 60: Vault of the First Sun',
    subtitle: 'Act XII Finale • Shattering the Eclipse Seal vs. Void High Priest!',
    backdropUrl: './chronicles/backdrops/sunken_shrine.jpg',
    mapKey: 'skyIslands',
    unitPrefix: 'Void',
    rosterMix: ['lich', 'golem', 'chimera', 'assassin'],
    boss: {
      name: 'High Priestess Nyx',
      className: 'Eclipse Oracle',
      portraitUrl: './portraits/priestess_nyx.jpg',
      skills: ['starfall', 'freeze_3'],
    },
    intro: [
      { speaker: 'Elder Aldric', portraitUrl: './portraits/sage.jpg', text: 'Defeat High Priestess Nyx — and our heroes will be ready for **Tier-3 Paragon Promotion at Level 46**!' },
    ],
    victory: [
      { speaker: 'Oracle Aurelia', portraitUrl: './portraits/solaris.jpg', text: 'The Sun Vault is open! Visit the Camp Sanctuary at Level 46 to claim your final Paragon vows!' },
    ],
  },

  // =========================================================================
  // ACT XIII — THE SUN-FORGE BASTION (Battles 61–65 • Lv 46–48 • Paragon Window!)
  // =========================================================================
  {
    id: 'chronicles_b61_solar_causeway',
    number: 61,
    act: 13,
    biome: 'sky',
    recommendedLevel: 46,
    objective: 'rout',
    title: 'Battle 61: The Solar Causeway',
    subtitle: 'Paragon Heroes Charge Across the Triple Sky-Forge Span',
    backdropUrl: './chronicles/backdrops/obsidian_throne.jpg',
    mapKey: 'cloudBridge',
    unitPrefix: 'Forge-Void',
    rosterMix: ['hellhound', 'minotaur', 'archer', 'mage'],
    intro: [
      { speaker: 'Bram', portraitUrl: './portraits/bram.jpg', text: 'Paragon steel in our hands! Let’s test it on Thalassor’s war titans!' },
    ],
    victory: [
      { speaker: 'Tilly', portraitUrl: './portraits/tilly.jpg', text: 'Right through the middle! Ahead lies the Forge Ring!' },
    ],
  },
  {
    id: 'chronicles_b62_forge_ring',
    number: 62,
    act: 13,
    biome: 'sky',
    recommendedLevel: 46,
    objective: 'rout',
    title: 'Battle 62: The Sun-Forge Ring',
    subtitle: 'Pincer Assault Around the Ancient Molten Crucible',
    backdropUrl: './chronicles/backdrops/obsidian_throne.jpg',
    mapKey: 'astralRing',
    unitPrefix: 'Crucible',
    rosterMix: ['gargoyle', 'chimera', 'lich', 'assassin'],
    intro: [
      { speaker: 'Warden Garrick', portraitUrl: './portraits/garrick.jpg', text: 'Split around the molten crucible — Bastion Valen’s chamber is on the northern rim!' },
    ],
    victory: [
      { speaker: 'Sister Naya', portraitUrl: './portraits/naya.jpg', text: 'The crucible seals are breaking — the Sun-Forged Colossus is waking!' },
    ],
  },
  {
    id: 'chronicles_b63_bastion_awakening',
    number: 63,
    act: 13,
    biome: 'sky',
    recommendedLevel: 47,
    objective: 'rout',
    title: 'Battle 63: Bastion of the First Dawn',
    subtitle: 'Ancient Ally Bastion Valen Awakens — All 17 Heroes United!',
    backdropUrl: './chronicles/backdrops/obsidian_throne.jpg',
    mapKey: 'eclipseFort',
    unitPrefix: 'Eclipse',
    rosterMix: ['hellhound', 'golem', 'lich', 'archer'],
    intro: [
      { speaker: 'Bastion Valen', portraitUrl: './portraits/valen.jpg', text: 'THE SUN-FORGE LIVES. THALASSOR’S WARD SHALL CRUMBLE BENEATH MY HAMMER. FORWARD, DAWNBLADE!' },
    ],
    victory: [
      { speaker: 'Kaelen', portraitUrl: './portraits/kaelen.jpg', text: 'All three Ancient Allies stand with us — Drakon, Aurelia, and Valen! Now we take the fight to the Eclipse Citadel!' },
    ],
  },
  {
    id: 'chronicles_b64_void_threshold',
    number: 64,
    act: 13,
    biome: 'eclipse',
    recommendedLevel: 48,
    objective: 'rout',
    title: 'Battle 64: Threshold of the Eclipse',
    subtitle: 'First Landing Upon the Starlit Obsidian Isles',
    backdropUrl: './chronicles/backdrops/obsidian_throne.jpg',
    mapKey: 'skyIslands',
    unitPrefix: 'Eclipse',
    rosterMix: ['gargoyle', 'hellhound', 'demon', 'lich'],
    intro: [
      { speaker: 'Sir Drakon', portraitUrl: './portraits/drakon.jpg', text: 'We’ve touched down on the Eclipse Citadel! Stars beneath our boots and voidwyrms overhead — charge!' },
    ],
    victory: [
      { speaker: 'Captain Corvus', portraitUrl: './portraits/corvus.jpg', text: 'Beachhead secured! Ahead looms the Starlight Bastion!' },
    ],
  },
  {
    id: 'chronicles_b65_starlight_bastion',
    number: 65,
    act: 13,
    biome: 'eclipse',
    recommendedLevel: 48,
    objective: 'boss',
    title: 'Battle 65: The Starlight Bastion',
    subtitle: 'Act XIII Finale • Breaching the Outer Void Keep vs. Eclipse General!',
    backdropUrl: './chronicles/backdrops/obsidian_throne.jpg',
    mapKey: 'eclipseFort',
    unitPrefix: 'Eclipse',
    rosterMix: ['golem', 'minotaur', 'lich', 'demon'],
    boss: {
      name: 'General Vorthak',
      className: 'Void Commander',
      portraitUrl: './portraits/enemy_general_vorthak.jpg',
      skills: ['eclipse_cleave', 'starfall'],
    },
    intro: [
      { speaker: 'Bastion Valen', portraitUrl: './portraits/valen.jpg', text: 'TWIN GATES DETECTED. BREACH BOTH FLANKS SIMULTANEOUSLY!' },
    ],
    victory: [
      { speaker: 'Wren', portraitUrl: './portraits/wren.jpg', text: 'The outer bastion is ours! Into the Astral Wastes of the Citadel!' },
    ],
  },

  // =========================================================================
  // ACT XIV — THE ASTRAL WASTES (Battles 66–70 • Lv 49–52)
  // =========================================================================
  {
    id: 'chronicles_b66_void_causeway',
    number: 66,
    act: 14,
    biome: 'eclipse',
    recommendedLevel: 49,
    objective: 'rout',
    title: 'Battle 66: Causeway of Fallen Stars',
    subtitle: 'Triple-Span Gauntlet Over the Cosmic Void',
    backdropUrl: './chronicles/backdrops/obsidian_throne.jpg',
    mapKey: 'cloudBridge',
    unitPrefix: 'Astral Void',
    rosterMix: ['skeleton', 'gargoyle', 'archer', 'lich'],
    intro: [
      { speaker: 'Rowan', portraitUrl: './portraits/rowan.jpg', text: 'Starbows in both void alcoves! Cover our frontline and push across!' },
    ],
    victory: [
      { speaker: 'Lyra', portraitUrl: './portraits/lyra.jpg', text: 'Across the void! Next lies the Spiral of Silence!' },
    ],
  },
  {
    id: 'chronicles_b67_spiral_of_silence',
    number: 67,
    act: 14,
    biome: 'eclipse',
    recommendedLevel: 50,
    objective: 'rout',
    title: 'Battle 67: The Spiral of Silence',
    subtitle: 'Vertical Stepped Ascent Through Starlit Ruins',
    backdropUrl: './chronicles/backdrops/obsidian_throne.jpg',
    mapKey: 'sunSanctuary',
    unitPrefix: 'Eclipse',
    rosterMix: ['demon', 'lich', 'golem', 'knight'],
    intro: [
      { speaker: 'Oracle Aurelia', portraitUrl: './portraits/solaris.jpg', text: 'Thalassor’s void wardens are channeling darkness from the top terrace — ascend and silence them!' },
    ],
    victory: [
      { speaker: 'Mona', portraitUrl: './portraits/mona.jpg', text: 'Their ritual collapsed! Look ahead — a split sanctuary over the void!' },
    ],
  },
  {
    id: 'chronicles_b68_shattered_eclipse',
    number: 68,
    act: 14,
    biome: 'eclipse',
    recommendedLevel: 50,
    objective: 'rout',
    title: 'Battle 68: Split of the Eclipse',
    subtitle: 'Two-Front Void Rescue With Kaelen Holding the Far Keep',
    backdropUrl: './chronicles/backdrops/obsidian_throne.jpg',
    mapKey: 'splitSanctuary',
    chest: { id: 'c_b68_1', x: 14, y: 6, label: 'Astral Crown Chest', rewardXp: 80, healPartyPct: 50 },
    unitPrefix: 'Void',
    rosterMix: ['gargoyle', 'chimera', 'demon', 'lich'],
    intro: [
      { speaker: 'Kaelen', portraitUrl: './portraits/kaelen.jpg', text: 'Hold the far sanctuary! Relief squad, smash across the astral bridges!' },
    ],
    victory: [
      { speaker: 'Sir Drakon', portraitUrl: './portraits/drakon.jpg', text: 'Reunited and unbroken! Ahead stands the Eclipse Choir!' },
    ],
  },
  {
    id: 'chronicles_b69_eclipse_choir',
    number: 69,
    act: 14,
    biome: 'interior',
    recommendedLevel: 51,
    objective: 'rout',
    title: 'Battle 69: Cathedral of the Eclipse',
    subtitle: 'Cruciform Sanctum Guarded by Void Archmages & Titans',
    backdropUrl: './chronicles/backdrops/obsidian_throne.jpg',
    mapKey: 'eclipseCathedral',
    unitPrefix: 'Eclipse',
    rosterMix: ['lich', 'golem', 'demon', 'gargoyle'],
    intro: [
      { speaker: 'Admiral Vespera', portraitUrl: './portraits/vespera_hero.jpg', text: 'Both cathedral wings are packed with Voidmages — sweep the wings and break their center!' },
    ],
    victory: [
      { speaker: 'Elder Aldric', portraitUrl: './portraits/sage.jpg', text: 'One more gate — the Herald of the Eclipse awaits!' },
    ],
  },
  {
    id: 'chronicles_b70_eclipse_herald',
    number: 70,
    act: 14,
    biome: 'eclipse',
    recommendedLevel: 52,
    objective: 'boss',
    title: 'Battle 70: Gate of Eternal Night',
    subtitle: 'Act XIV Finale • Opening the Inner Citadel vs. Eclipse Seraph!',
    backdropUrl: './chronicles/backdrops/obsidian_throne.jpg',
    mapKey: 'eclipseFinale',
    unitPrefix: 'Night',
    rosterMix: ['demon', 'colossus', 'lich', 'chimera'],
    boss: {
      name: 'Eclipse Seraph',
      className: 'Astral Herald',
      portraitUrl: './portraits/enemy_eclipse_seraph.jpg',
      skills: ['starfall', 'blaze_4'],
    },
    intro: [
      { speaker: 'Kaelen', portraitUrl: './portraits/kaelen.jpg', text: 'Five battles left until dawn returns forever! Break the Eclipse Seraph!' },
    ],
    victory: [
      { speaker: 'Oracle Aurelia', portraitUrl: './portraits/solaris.jpg', text: 'The Inner Eclipse Sanctum lies open! Prepare every Paragon hero for the final five battles!' },
    ],
  },

  // =========================================================================
  // ACT XV — THE ECLIPSE SANCTUM (Battles 71–75 • Lv 53–55 • TRILOGY FINALE!)
  // =========================================================================
  {
    id: 'chronicles_b71_void_archipelago',
    number: 71,
    act: 15,
    biome: 'eclipse',
    recommendedLevel: 53,
    objective: 'rout',
    title: 'Battle 71: Shattered Constellations',
    subtitle: 'Island-Hopping Across Floating Starlit Ruins',
    backdropUrl: './chronicles/backdrops/obsidian_throne.jpg',
    mapKey: 'skyIslands',
    unitPrefix: 'Astral',
    rosterMix: ['chimera', 'demon', 'gargoyle', 'lich'],
    intro: [
      { speaker: 'Percy', portraitUrl: './portraits/percy.jpg', text: 'Three floating island paths across the void — let’s sweep them clean!' },
    ],
    victory: [
      { speaker: 'Tilly', portraitUrl: './portraits/tilly.jpg', text: 'Forward to the Ring of the Eclipse!' },
    ],
  },
  {
    id: 'chronicles_b72_ring_of_eclipse',
    number: 72,
    act: 15,
    biome: 'eclipse',
    recommendedLevel: 53,
    objective: 'rout',
    title: 'Battle 72: Ring of the Eclipse',
    subtitle: 'Pincer Advance Around the Cosmic Chasm',
    backdropUrl: './chronicles/backdrops/obsidian_throne.jpg',
    mapKey: 'astralRing',
    unitPrefix: 'Eclipse',
    rosterMix: ['golem', 'lich', 'demon', 'chimera'],
    intro: [
      { speaker: 'Bastion Valen', portraitUrl: './portraits/valen.jpg', text: 'ENCIRCLE THE CHASM. NO ENEMY ESCAPES THE LIGHT.' },
    ],
    victory: [
      { speaker: 'Sera', portraitUrl: './portraits/sera.jpg', text: 'The ring is broken! Hold tight — they’re launching a desperate counter-assault!' },
    ],
  },
  {
    id: 'chronicles_b73_last_stand_of_night',
    number: 73,
    act: 15,
    biome: 'eclipse',
    recommendedLevel: 54,
    objective: 'survive',
    surviveRounds: 5,
    title: 'Battle 73: Last Stand of Night',
    subtitle: '360° Citadel Square Defense Against Thalassor’s Final Wave!',
    backdropUrl: './chronicles/backdrops/obsidian_throne.jpg',
    mapKey: 'eclipseAlamo',
    unitPrefix: 'Eclipse',
    rosterMix: ['colossus', 'demon', 'lich', 'wyvern'],
    intro: [
      { speaker: 'Wren', portraitUrl: './portraits/wren.jpg', text: 'They’re throwing everything they have left from all four directions! Hold the plaza for five rounds!' },
    ],
    victory: [
      { speaker: 'Bram', portraitUrl: './portraits/bram.jpg', text: 'Ha! Their last wave shattered like glass! Two battles left!' },
    ],
  },
  {
    id: 'chronicles_b74_royal_eclipse_guard',
    number: 74,
    act: 15,
    biome: 'interior',
    recommendedLevel: 54,
    objective: 'rout',
    title: 'Battle 74: Hall of Eternal Dawn',
    subtitle: 'Cruciform Grand Nave Before the Eclipse Throne',
    backdropUrl: './chronicles/backdrops/obsidian_throne.jpg',
    mapKey: 'eclipseCathedral',
    chest: { id: 'c_b74_1', x: 1, y: 6, label: 'Crown of Solaria', rewardXp: 90, healPartyPct: 50 },
    unitPrefix: 'Sovereign',
    rosterMix: ['demon', 'knight', 'lich', 'gargoyle'],
    intro: [
      { speaker: 'Kaelen', portraitUrl: './portraits/kaelen.jpg', text: 'Break Thalassor’s final royal guard — and then we end this trilogy once and for all!' },
    ],
    victory: [
      { speaker: 'Oracle Aurelia', portraitUrl: './portraits/solaris.jpg', text: 'The First Dawn burns bright within all of us! Step through the final doors!' },
    ],
  },
  {
    id: 'chronicles_b75_eclipse_of_solaria',
    number: 75,
    act: 15,
    biome: 'eclipse',
    recommendedLevel: 55,
    objective: 'boss',
    title: 'Battle 75: The Eclipse of Solaria',
    subtitle: 'Grand Trilogy Finale • Dawnblade & Ancient Allies vs. Ascended Thalassor!',
    backdropUrl: './chronicles/backdrops/obsidian_throne.jpg',
    mapKey: 'eclipseFinale',
    unitPrefix: 'Eclipse',
    rosterMix: ['demon', 'chimera', 'lich', 'golem'],
    boss: {
      name: 'Ascended Thalassor',
      className: 'Eclipse God-King',
      portraitUrl: './portraits/thalassor.jpg',
      hp: 320,
      skills: ['starfall', 'blaze_4', 'freeze_3'],
    },
    intro: [
      { speaker: 'Ascended Thalassor', portraitUrl: './portraits/thalassor.jpg', text: 'You crawled back from defeat bearing ancient ghosts? No matter — dragon, oracle, golem, and squire alike shall drown in eternal eclipse!' },
      { speaker: 'Oracle Aurelia', portraitUrl: './portraits/solaris.jpg', text: 'His astral ward is shattered by the light of the First Dawn — now strike true, Kaelen!' },
      { speaker: 'Kaelen', portraitUrl: './portraits/kaelen.jpg', text: 'Seventy-five battles, three Books, seventeen heroes united! Dawnblade Company — BRING BACK THE SUN!' },
    ],
    victory: [
      { speaker: 'Ascended Thalassor', portraitUrl: './portraits/thalassor.jpg', text: 'Impossible... the First Dawn... burns too bright...' },
      { speaker: 'Wren', portraitUrl: './portraits/wren.jpg', text: 'The Eclipse Citadel is dissolving into golden light! The sun is shining over Solaria once again!' },
      { speaker: 'Kaelen', portraitUrl: './portraits/kaelen.jpg', text: 'From Dawnbridge to the Sunken Crown to the Eclipse of Solaria — thank you for leading the Dawnblade Company through the entire trilogy, Commander!' },
    ],
  },
];

export const CHRONICLES_BOOK3_BATTLES: ChroniclesBattleDef[] = BOOK3_SPECS.map(buildBook3Battle);
