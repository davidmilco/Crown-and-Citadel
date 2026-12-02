import { buildGridMapState, type GridMapBlueprint } from '@/data/maps/mapBuilder';
import type { GameState, HeroId } from '@/engine/types';

/**
 * Branch B — Bulwark ("Hold & Fortify") Maps (10 unique defensive & counter-strike maps)
 */

const BORDER_WATCH_BP: GridMapBlueprint = {
  // 20 x 14 — Asymmetric Two-Front Siege Defense! Solaria holds SW L-Fortress vs North + East assaults
  rows: [
    'mm.2.i..f..!..f.2.mm', // 0
    'm...===...f....===i.', // 1
    'm.2..=...v..mm..===I', // 2
    '..f..=..f...mm..2...', // 3
    '...v.===....f....i..', // 4
    '####g###~..*...f....', // 5
    '1...=...~..f..===.2.', // 6
    '.s..=..1B=====...i..', // 7
    '..f.=...#..~..@.....', // 8
    '.1..===.g==B=====.2.', // 9
    'S====...#..~..f..i..', // 10
    '.1..s..1#..~..$.....', // 11
    'm..f....#..~..f..2.m', // 12
    'mm.1.s..#..~....mmmm', // 13
  ],
  solariaHero: 'wren',
  ironholdHero: 'garrick',
  solariaGold: 6500,
  ironholdGold: 8000,
  introLog: 'The Border Watch (20×14) — Defend the Southwest L-Fortress against Ironhold’s twin North & East assaults for 8 turns!',
  units: [
    { type: 'hero_paladin', owner: 'solaria', x: 3, y: 10, heroId: 'wren' },
    { type: 'pikemen', owner: 'solaria', x: 4, y: 6 },
    { type: 'pikemen', owner: 'solaria', x: 7, y: 9 },
    { type: 'pikemen', owner: 'solaria', x: 6, y: 7 },
    { type: 'ballista', owner: 'solaria', x: 3, y: 8 },
    { type: 'trebuchet', owner: 'solaria', x: 2, y: 11 },
    { type: 'knights', owner: 'solaria', x: 5, y: 10 },
    { type: 'hero_warlord', owner: 'ironhold', x: 16, y: 2, heroId: 'garrick' },
    { type: 'war_golem', owner: 'ironhold', x: 13, y: 7 },
    { type: 'knights', owner: 'ironhold', x: 5, y: 2 },
    { type: 'knights', owner: 'ironhold', x: 13, y: 9 },
    { type: 'swordsmen', owner: 'ironhold', x: 6, y: 3 },
    { type: 'trebuchet', owner: 'ironhold', x: 15, y: 8 },
    { type: 'battle_mage', owner: 'ironhold', x: 12, y: 5 },
  ],
};

const RELIEF_HARBOR_BP: GridMapBlueprint = {
  // 20 x 14 — Break Vespera's naval blockade around Harbor Town
  rows: [
    'mmf.1...f..v..2.fmmm',
    '1.s===....f...===i.2',
    'S===..1..v..2..===.I',
    '.s...=..f...f..=..i.',
    '..1.._=========_..2.',
    '..H__WWWWWWWWWWW__P.',
    '..__WWWR__v__RWWW__.',
    '...WWWW_.1.1._WWWW..',
    '...WWWW__h.h__WWWW..',
    '..HWWWWWW___WWWWWWP.',
    '..WWWRWWWWWWWWWRWWW.',
    '..WWWWWWWWWWWWWWWWW.',
    '.HWWWWWRWWWWWRWWWWP.',
    '..WWWWWWWWWWWWWWWWW.',
  ],
  solariaHero: 'tilly',
  ironholdHero: 'vespera',
  solariaGold: 7500,
  ironholdGold: 7500,
  introLog: 'Relief of Harbor Town (20×14) — Break Vespera’s blockade and secure the port villages!',
  units: [
    { type: 'hero_paladin', owner: 'solaria', x: 3, y: 2, heroId: 'tilly' },
    { type: 'knights', owner: 'solaria', x: 5, y: 1 },
    { type: 'swordsmen', owner: 'solaria', x: 5, y: 3 },
    { type: 'battle_mage', owner: 'solaria', x: 4, y: 4 },
    { type: 'longship', owner: 'solaria', x: 4, y: 5 },
    { type: 'war_galley', owner: 'solaria', x: 5, y: 9 },
    { type: 'galleon', owner: 'solaria', x: 4, y: 12 },
    { type: 'hero_stormmage', owner: 'ironhold', x: 16, y: 2, heroId: 'vespera' },
    { type: 'knights', owner: 'ironhold', x: 14, y: 1 },
    { type: 'swordsmen', owner: 'ironhold', x: 14, y: 3 },
    { type: 'war_galley', owner: 'ironhold', x: 14, y: 5 },
    { type: 'galleon', owner: 'ironhold', x: 14, y: 10 },
    { type: 'longship', owner: 'ironhold', x: 15, y: 9 },
  ],
};

const SABOTEUR_BRIDGE_BP: GridMapBlueprint = {
  // 26 x 10 — Ultra-Wide Panoramic S-Curve River Valley Chase (Slay Kael!)
  rows: [
    'mm.1..f...~..v..f..mm.2.mm', // 0
    '1.s===....~...f....~===i.2', // 1
    'S===...f..B========B....=I', // 2
    '.1...v....~..b..v..~..f.2.', // 3
    '..s....f..~..f.....~...i..', // 4
    '.....v....B========B..f...', // 5
    '..f.....mm~...v....~...v..', // 6
    '.1..s===..~..f..b..~===i.2', // 7
    'm......===B========B===..m', // 8
    'mmf.......~..mm....~...fmm', // 9
  ],
  solariaHero: 'mona',
  ironholdHero: 'kael',
  solariaGold: 7500,
  ironholdGold: 7500,
  introLog: 'The Saboteur’s Bridge (26×10) — Panoramic valley chase! Catch Artificer Kael across the twin rivers!',
  units: [
    { type: 'hero_stormmage', owner: 'solaria', x: 3, y: 2, heroId: 'mona' },
    { type: 'knights', owner: 'solaria', x: 5, y: 1 },
    { type: 'outriders', owner: 'solaria', x: 6, y: 5 },
    { type: 'pikemen', owner: 'solaria', x: 5, y: 7 },
    { type: 'ballista', owner: 'solaria', x: 3, y: 4 },
    { type: 'battle_mage', owner: 'solaria', x: 6, y: 8 },
    { type: 'hero_warlord', owner: 'ironhold', x: 21, y: 5, heroId: 'kael' },
    { type: 'war_golem', owner: 'ironhold', x: 17, y: 2 },
    { type: 'knights', owner: 'ironhold', x: 17, y: 8 },
    { id: 'irn-courier', type: 'outriders', owner: 'ironhold', x: 14, y: 4 },
    { type: 'ballista', owner: 'ironhold', x: 22, y: 2 },
    { type: 'swordsmen', owner: 'ironhold', x: 21, y: 7 },
  ],
};

const SKIES_SOLARIA_BP: GridMapBlueprint = {
  // 22 x 16 — Intercept Vespera's Dragon raid across the heartland Aeries (Survive 8 Turns!)
  rows: [
    'mm.1.A...f..v...E.2.mm',
    '1.s===..1...f..===i..2',
    'S===..f..v..mm..f..==I',
    '.1...A...1..mm....E.2.',
    '..s......f......i.....',
    '....1..f...v..f...2...',
    '..A...====.v.====...E.',
    '.....=..1..b..2..=....',
    '.....=..1..b..2..=....',
    '..A...====.v.====...E.',
    '....1..f...v..f...2...',
    '..s......f......i.....',
    '.1...A...1..mm....E.2.',
    '1.s===..f..v.mm.===i.2',
    'm........1..f.......mm',
    'mm...A......v....E..mm',
  ],
  solariaHero: 'percy',
  ironholdHero: 'vespera',
  solariaGold: 9000,
  ironholdGold: 10000,
  introLog: 'Skies Over Solaria (22×16) — Intercept Vespera’s Dragon raid and hold the heartland for 8 turns!',
  units: [
    { type: 'hero_gryphon', owner: 'solaria', x: 4, y: 3, heroId: 'percy' },
    { type: 'wind_drakes', owner: 'solaria', x: 5, y: 0 },
    { type: 'wind_drakes', owner: 'solaria', x: 5, y: 12 },
    { type: 'gryphon_riders', owner: 'solaria', x: 6, y: 6 },
    { type: 'battle_mage', owner: 'solaria', x: 6, y: 2 },
    { type: 'battle_mage', owner: 'solaria', x: 6, y: 9 },
    { type: 'knights', owner: 'solaria', x: 5, y: 7 },
    { type: 'hero_stormmage', owner: 'ironhold', x: 18, y: 3, heroId: 'vespera' },
    { type: 'dragon', owner: 'ironhold', x: 17, y: 0 },
    { type: 'dragon', owner: 'ironhold', x: 17, y: 6 },
    { type: 'dragon', owner: 'ironhold', x: 17, y: 12 },
    { type: 'gryphon_riders', owner: 'ironhold', x: 16, y: 9 },
    { type: 'wind_drakes', owner: 'ironhold', x: 17, y: 15 },
    { type: 'knights', owner: 'ironhold', x: 16, y: 2 },
  ],
};

const PRISONER_EXCHANGE_BP: GridMapBlueprint = {
  // 22 x 16 — Act II-B Climax: Honorable clash at the river fortress
  rows: [
    'mmf.1..f..~..f..2..fmm',
    '1.A.s===..~..===i..E.2',
    'S===...f..B..f....===I',
    '.1..v.....~.....v...2.',
    '..s....f..~..f.....i..',
    '....v.....~.....v.....',
    '..===..b..B..b..===...',
    '.....f....~....f......',
    '.....f....~....f......',
    '..===..b..B..b..===...',
    '....v.....~.....v.....',
    '..s....f..~..f.....i..',
    '.1..v.....~.....v...2.',
    '1.A.===f..B..f===..E.2',
    'm......f..~..f.......m',
    'mmf.......~........fmm',
  ],
  solariaHero: 'wren',
  ironholdHero: 'garrick',
  solariaGold: 8500,
  ironholdGold: 8500,
  introLog: 'The Prisoner Exchange (22×16) — Act II-B Climax! Defeat Garrick’s honor guard cleanly.',
  units: [
    { type: 'hero_paladin', owner: 'solaria', x: 3, y: 2, heroId: 'wren' },
    { type: 'knights', owner: 'solaria', x: 5, y: 1 },
    { type: 'knights', owner: 'solaria', x: 5, y: 13 },
    { type: 'swordsmen', owner: 'solaria', x: 6, y: 6 },
    { type: 'pikemen', owner: 'solaria', x: 6, y: 9 },
    { type: 'trebuchet', owner: 'solaria', x: 3, y: 7 },
    { type: 'gryphon_riders', owner: 'solaria', x: 3, y: 1 },
    { type: 'battle_mage', owner: 'solaria', x: 5, y: 4 },
    { type: 'hero_warlord', owner: 'ironhold', x: 18, y: 2, heroId: 'garrick' },
    { type: 'war_golem', owner: 'ironhold', x: 16, y: 6 },
    { type: 'knights', owner: 'ironhold', x: 16, y: 1 },
    { type: 'knights', owner: 'ironhold', x: 16, y: 13 },
    { type: 'swordsmen', owner: 'ironhold', x: 15, y: 9 },
    { type: 'gryphon_riders', owner: 'ironhold', x: 18, y: 13 },
    { type: 'ballista', owner: 'ironhold', x: 17, y: 7 },
  ],
};

const GARRICKS_DEFECTION_BP: GridMapBlueprint = {
  // 20 x 16 — Garrick joins the sisters against Kael's scorched-earth column!
  rows: [
    'mmf.1..f..v..#2.immm',
    '1.s===...f...#...2.m',
    'S===..1..b...G===..I',
    '.1...s.......#..===.',
    '..f....mm....#..i...',
    '...1...mm.v..#..2...',
    '.....====....G===...',
    '...s.....v...#..f...',
    '...s.....v...#..f...',
    '.....====....G===...',
    '...1...mm.v..#..2...',
    '..f....mm....#..i...',
    '.1...s.......#..===.',
    '1.===.1..b...G===..2',
    'm.....f..v...#2..i.m',
    'mmf.......mmm#mmmmmm',
  ],
  solariaHero: 'mona',
  ironholdHero: 'kael',
  solariaGold: 9000,
  ironholdGold: 9000,
  introLog: 'Garrick’s Defection (20×16) — Stop Kael’s scorched-earth War Golems with Garrick’s veterans!',
  units: [
    { type: 'hero_stormmage', owner: 'solaria', x: 3, y: 2, heroId: 'mona' },
    { type: 'war_golem', owner: 'solaria', x: 5, y: 6 }, // Garrick's defecting vanguard!
    { type: 'knights', owner: 'solaria', x: 5, y: 2 },
    { type: 'knights', owner: 'solaria', x: 5, y: 13 },
    { type: 'swordsmen', owner: 'solaria', x: 6, y: 7 },
    { type: 'trebuchet', owner: 'solaria', x: 2, y: 8 },
    { type: 'battle_mage', owner: 'solaria', x: 4, y: 11 },
    { type: 'hero_warlord', owner: 'ironhold', x: 16, y: 2, heroId: 'kael' },
    { type: 'war_golem', owner: 'ironhold', x: 12, y: 6 },
    { type: 'war_golem', owner: 'ironhold', x: 12, y: 9 },
    { type: 'knights', owner: 'ironhold', x: 14, y: 13 },
    { type: 'trebuchet', owner: 'ironhold', x: 16, y: 8 },
    { type: 'battle_mage', owner: 'ironhold', x: 15, y: 12 },
  ],
};

const TIDE_OF_IRON_BP: GridMapBlueprint = {
  // 24 x 16 — Hold Solaria's coast against Vespera's desperate full-armada landing (Survive 9 Turns!)
  rows: [
    'mm.1.A.#.._WWWWWWWWWP2mm',
    '1.s===.#.._WWWRWWWWWW..2',
    'S===..1g==_WWWW_v_WWWE.I',
    '.s...1.#.._WWWW___WWWP..',
    '..f....#..HWWWWWWWWWW.i.',
    '...1...#.._WWWRWWWRWW.2.',
    '..s===.g==_WWWWWWWWWW...',
    '...1...#.._WWWW_a_WWW.E.',
    '...1...#.._WWWW_v_WWW.E.',
    '..s===.g==_WWWWWWWWWW...',
    '...1...#.._WWWRWWWRWW.2.',
    '..f....#..HWWWWWWWWWW.i.',
    '.s...1.#.._WWWW___WWWP..',
    '1.A===.g==_WWWW_v_WWWE.2',
    'm......#.._WWWRWWWWWW..m',
    'mm.1...#.._WWWWWWWWWPmmm',
  ],
  solariaHero: 'tilly',
  ironholdHero: 'vespera',
  solariaGold: 9500,
  ironholdGold: 11000,
  introLog: 'Tide of Iron (24×16) — Hold Solaria’s coastal fortresses for 9 turns against Vespera’s armada!',
  units: [
    { type: 'hero_paladin', owner: 'solaria', x: 4, y: 2, heroId: 'tilly' },
    { type: 'pikemen', owner: 'solaria', x: 6, y: 2 },
    { type: 'pikemen', owner: 'solaria', x: 6, y: 6 },
    { type: 'pikemen', owner: 'solaria', x: 6, y: 13 },
    { type: 'trebuchet', owner: 'solaria', x: 4, y: 7 },
    { type: 'battle_mage', owner: 'solaria', x: 5, y: 9 },
    { type: 'wind_drakes', owner: 'solaria', x: 5, y: 0 },
    { type: 'war_galley', owner: 'solaria', x: 11, y: 4 },
    { type: 'hero_stormmage', owner: 'ironhold', x: 21, y: 2, heroId: 'vespera' },
    { type: 'dragon', owner: 'ironhold', x: 19, y: 2 },
    { type: 'dragon', owner: 'ironhold', x: 19, y: 13 },
    { type: 'galleon', owner: 'ironhold', x: 15, y: 4 },
    { type: 'galleon', owner: 'ironhold', x: 15, y: 11 },
    { type: 'war_galley', owner: 'ironhold', x: 14, y: 7 },
    { type: 'longship', owner: 'ironhold', x: 13, y: 6 },
  ],
};

const BROKEN_SIEGE_BP: GridMapBlueprint = {
  // 22 x 16 — Counter-strike Kael's forward siege camp (Slay Kael!)
  rows: [
    'mm.1.A..f...m..#2.E.mm',
    '1.s===..v..mm..#..i..2',
    'S===..f....mm..G===..I',
    '.1...s..v......#..===.',
    '..f.....===....#..2...',
    '....1..=..f....#..i...',
    '..s===.=..b....G===...',
    '.....=.=...mm..#..2...',
    '.....=.=...mm..#..2...',
    '..s===.=..b....G===...',
    '....1..=..f....#..i...',
    '..f.....===....#..2...',
    '.1...s..v......#..===.',
    '1.A===..f..mm..G===..2',
    'm.......v..mm..#..i..m',
    'mm...A..f...m..#2.Emmm',
  ],
  solariaHero: 'percy',
  ironholdHero: 'kael',
  solariaGold: 10000,
  ironholdGold: 10000,
  introLog: 'The Broken Siege (22×16) — Strike Kael’s forward Trebuchet camp and defeat Artificer Kael!',
  units: [
    { type: 'hero_gryphon', owner: 'solaria', x: 4, y: 1, heroId: 'percy' },
    { type: 'dragon', owner: 'solaria', x: 5, y: 13 },
    { type: 'gryphon_riders', owner: 'solaria', x: 5, y: 6 },
    { type: 'knights', owner: 'solaria', x: 5, y: 2 },
    { type: 'war_golem', owner: 'solaria', x: 5, y: 9 },
    { type: 'battle_mage', owner: 'solaria', x: 4, y: 12 },
    { type: 'trebuchet', owner: 'solaria', x: 3, y: 7 },
    { type: 'hero_warlord', owner: 'ironhold', x: 18, y: 2, heroId: 'kael' },
    { type: 'trebuchet', owner: 'ironhold', x: 17, y: 6 },
    { type: 'trebuchet', owner: 'ironhold', x: 17, y: 9 },
    { type: 'war_golem', owner: 'ironhold', x: 14, y: 2 },
    { type: 'war_golem', owner: 'ironhold', x: 14, y: 13 },
    { type: 'battle_mage', owner: 'ironhold', x: 18, y: 12 },
    { type: 'wind_drakes', owner: 'ironhold', x: 18, y: 0 },
  ],
};

const MARCH_OF_TYRANT_BP: GridMapBlueprint = {
  // 24 x 18 — Malakor personally crosses the river; hold Solaria's outer ring for 10 turns!
  rows: [
    'mm.1.A.#...~...f..2.E.mm',
    '1.s===.#..v~..f...===i.2',
    'S===..1g===B======..===I',
    '.1...s.#...~..v.....i.2.',
    '..f....#..f~..mm....2...',
    '...1...#...~..mm..f.....',
    '..s===.g===B======..i...',
    '...1...#...~..v.....2...',
    '..A....#..f~..b....f....',
    '..A....#..f~..b....f....',
    '...1...#...~..v.....2...',
    '..s===.g===B======..i...',
    '...1...#...~..mm..f.....',
    '..f....#..f~..mm....2...',
    '.1...s.#...~..v.....i.2.',
    '1.s===.g===B======..===2',
    'm..A...#..v~..f...===i.m',
    'mm.1...#...~...f..2.Emmm',
  ],
  solariaHero: 'wren',
  ironholdHero: 'malakor',
  solariaGold: 11000,
  ironholdGold: 13000,
  introLog: 'March of the Tyrant (24×18) — High Regent Malakor crosses the river! Hold the outer ring for 10 turns!',
  units: [
    { type: 'hero_paladin', owner: 'solaria', x: 4, y: 2, heroId: 'wren' },
    { type: 'war_golem', owner: 'solaria', x: 6, y: 6 },
    { type: 'war_golem', owner: 'solaria', x: 6, y: 11 },
    { type: 'pikemen', owner: 'solaria', x: 6, y: 2 },
    { type: 'pikemen', owner: 'solaria', x: 6, y: 15 },
    { type: 'trebuchet', owner: 'solaria', x: 4, y: 7 },
    { type: 'trebuchet', owner: 'solaria', x: 4, y: 10 },
    { type: 'wind_drakes', owner: 'solaria', x: 4, y: 0 },
    { type: 'battle_mage', owner: 'solaria', x: 5, y: 8 },
    { type: 'hero_warlord', owner: 'ironhold', x: 18, y: 2, heroId: 'malakor' },
    { type: 'war_golem', owner: 'ironhold', x: 15, y: 2 },
    { type: 'war_golem', owner: 'ironhold', x: 15, y: 6 },
    { type: 'war_golem', owner: 'ironhold', x: 15, y: 11 },
    { type: 'knights', owner: 'ironhold', x: 15, y: 15 },
    { type: 'dragon', owner: 'ironhold', x: 19, y: 0 },
    { type: 'dragon', owner: 'ironhold', x: 19, y: 17 },
    { type: 'trebuchet', owner: 'ironhold', x: 18, y: 8 },
    { type: 'battle_mage', owner: 'ironhold', x: 17, y: 10 },
  ],
};

const SOLARIAS_GATES_BP: GridMapBlueprint = {
  // 26 x 18 — Branch B Grand Finale: Shatter Malakor's Grand Invasion at Solaria's Gates!
  rows: [
    'mm.1.A.#..1..~..f..v..2Emm',
    '1.s===.#....v~..f....===i2',
    'S===..1g=====B======..===I',
    '.1...s.#..f..~..v..b..i.2.',
    '..f....#.....~..mm....2...',
    '...1...#..1..~..mm.f......',
    '..s===.g=====B======..i...',
    '...1...#..f..~..v.....2...',
    '..A....#..H_WWWW_P...f....',
    '..A....#..H_WWWW_P...f....',
    '...1...#..f..~..v.....2...',
    '..s===.g=====B======..i...',
    '...1...#..1..~..mm.f......',
    '..f....#.....~..mm....2...',
    '.1...s.#..f..~..v..b..i.2.',
    '1.s===.g=====B======..===2',
    'm..A...#....v~..f....===im',
    'mm.1...#..1..~..f..v..2Emm',
  ],
  solariaHero: 'wren',
  ironholdHero: 'malakor',
  solariaGold: 13000,
  ironholdGold: 13000,
  introLog: 'Stand at Solaria’s Gates (26×18) — BULWARK FINALE! Defeat High Regent Malakor on Solarian soil!',
  units: [
    { type: 'hero_paladin', owner: 'solaria', x: 4, y: 2, heroId: 'wren' },
    { type: 'war_golem', owner: 'solaria', x: 6, y: 6 },
    { type: 'war_golem', owner: 'solaria', x: 6, y: 11 },
    { type: 'knights', owner: 'solaria', x: 6, y: 2 },
    { type: 'knights', owner: 'solaria', x: 6, y: 15 },
    { type: 'trebuchet', owner: 'solaria', x: 4, y: 6 },
    { type: 'trebuchet', owner: 'solaria', x: 4, y: 11 },
    { type: 'battle_mage', owner: 'solaria', x: 5, y: 8 },
    { type: 'dragon', owner: 'solaria', x: 4, y: 0 },
    { type: 'wind_drakes', owner: 'solaria', x: 4, y: 16 },
    { type: 'hero_warlord', owner: 'ironhold', x: 20, y: 2, heroId: 'malakor' },
    { type: 'war_golem', owner: 'ironhold', x: 17, y: 2 },
    { type: 'war_golem', owner: 'ironhold', x: 17, y: 6 },
    { type: 'war_golem', owner: 'ironhold', x: 17, y: 11 },
    { type: 'knights', owner: 'ironhold', x: 17, y: 15 },
    { type: 'dragon', owner: 'ironhold', x: 22, y: 0 },
    { type: 'dragon', owner: 'ironhold', x: 22, y: 17 },
    { type: 'wind_drakes', owner: 'ironhold', x: 20, y: 6 },
    { type: 'trebuchet', owner: 'ironhold', x: 20, y: 11 },
    { type: 'battle_mage', owner: 'ironhold', x: 19, y: 15 },
  ],
};

export function createBorderWatchState(seed = 20261220, cpu = true, sol?: HeroId, irn?: HeroId): GameState {
  return buildGridMapState(BORDER_WATCH_BP, seed, cpu, sol, irn);
}
export function createReliefHarborState(seed = 20261221, cpu = true, sol?: HeroId, irn?: HeroId): GameState {
  return buildGridMapState(RELIEF_HARBOR_BP, seed, cpu, sol, irn);
}
export function createSaboteurBridgeState(seed = 20261222, cpu = true, sol?: HeroId, irn?: HeroId): GameState {
  return buildGridMapState(SABOTEUR_BRIDGE_BP, seed, cpu, sol, irn);
}
export function createSkiesSolariaState(seed = 20261223, cpu = true, sol?: HeroId, irn?: HeroId): GameState {
  return buildGridMapState(SKIES_SOLARIA_BP, seed, cpu, sol, irn);
}
export function createPrisonerExchangeState(seed = 20261224, cpu = true, sol?: HeroId, irn?: HeroId): GameState {
  return buildGridMapState(PRISONER_EXCHANGE_BP, seed, cpu, sol, irn);
}
export function createGarricksDefectionState(seed = 20261225, cpu = true, sol?: HeroId, irn?: HeroId): GameState {
  return buildGridMapState(GARRICKS_DEFECTION_BP, seed, cpu, sol, irn);
}
export function createTideOfIronState(seed = 20261226, cpu = true, sol?: HeroId, irn?: HeroId): GameState {
  return buildGridMapState(TIDE_OF_IRON_BP, seed, cpu, sol, irn);
}
export function createBrokenSiegeState(seed = 20261227, cpu = true, sol?: HeroId, irn?: HeroId): GameState {
  return buildGridMapState(BROKEN_SIEGE_BP, seed, cpu, sol, irn);
}
export function createMarchOfTyrantState(seed = 20261228, cpu = true, sol?: HeroId, irn?: HeroId): GameState {
  return buildGridMapState(MARCH_OF_TYRANT_BP, seed, cpu, sol, irn);
}
export function createSolariasGatesState(seed = 20261229, cpu = true, sol?: HeroId, irn?: HeroId): GameState {
  return buildGridMapState(SOLARIAS_GATES_BP, seed, cpu, sol, irn);
}
