import { buildGridMapState, type GridMapBlueprint } from '@/data/maps/mapBuilder';
import type { GameState, HeroId } from '@/engine/types';

/**
 * Branch A — Vanguard ("Push On") Maps (9 new maps; M7A uses Shattered Archipelago)
 */

const CINDER_COAST_BP: GridMapBlueprint = {
  // 20 x 14 — Coastal harbor liberation (Land + Naval)
  rows: [
    'mmf.1...f.v...2.fmmm',
    '1.s===....f...===i.2',
    'S===..f..v..f..===.I',
    '.1..s=.......=i...2.',
    '..f..=...v...=..f...',
    '...._.=======._.....',
    '...__WWWWWWWWW__....',
    '..H_WWWRWWWWRWW_P...',
    '..__WWWW_v_WWWW__...',
    '...WWWW__h__WWWW....',
    '..RWWWWWW_WWWWWWWR..',
    '..WWWWWRWWWRWWWWWW..',
    '.HWWWWWWWWWWWWWWWWP.',
    '..WWWWWWWWWWWWWWWW..',
  ],
  solariaHero: 'tilly',
  ironholdHero: 'vespera',
  solariaGold: 7000,
  ironholdGold: 7000,
  introLog: 'Cinder Coast (20×14) — Liberate the coastal Harbors and break Vespera’s blockade!',
  units: [
    { type: 'hero_paladin', owner: 'solaria', x: 3, y: 2, heroId: 'tilly' },
    { type: 'knights', owner: 'solaria', x: 5, y: 1 },
    { type: 'swordsmen', owner: 'solaria', x: 5, y: 3 },
    { type: 'pikemen', owner: 'solaria', x: 6, y: 5 },
    { type: 'ballista', owner: 'solaria', x: 3, y: 4 },
    { type: 'longship', owner: 'solaria', x: 4, y: 7 },
    { type: 'war_galley', owner: 'solaria', x: 5, y: 9 },
    { type: 'hero_stormmage', owner: 'ironhold', x: 16, y: 2, heroId: 'vespera' },
    { type: 'knights', owner: 'ironhold', x: 14, y: 1 },
    { type: 'swordsmen', owner: 'ironhold', x: 14, y: 3 },
    { type: 'battle_mage', owner: 'ironhold', x: 14, y: 5 },
    { type: 'longship', owner: 'ironhold', x: 15, y: 7 },
    { type: 'war_galley', owner: 'ironhold', x: 14, y: 9 },
    { type: 'galleon', owner: 'ironhold', x: 13, y: 11 },
  ],
};

const GOLEM_FOUNDRY_BP: GridMapBlueprint = {
  // 20 x 16 — Artificer Kael's fortified War Golem foundry (Land + Siege)
  rows: [
    'mmmf...f..m..#2.immm',
    '1.s===...v...#...2.m',
    'S===..f..b...G===..I',
    '.1..f........#..===.',
    '..s===..f....#..i...',
    '....=...mm...#..2...',
    '...f=...mm...#..f...',
    '....=.v.==.v.G===...',
    '....=.v.==.v.#..2...',
    '...f=...mm...#..f...',
    '....=...mm...#..i...',
    '..s===..f....#..===.',
    '.1..f........G===..2',
    '1...===..b...#...i.m',
    'm....f...v...#2..mmm',
    'mmmf......m..#mmmmmm',
  ],
  solariaHero: 'mona',
  ironholdHero: 'kael',
  solariaGold: 8000,
  ironholdGold: 8000,
  introLog: 'The Golem Foundry (20×16) — Breach Kael’s triple-gate workshop before his War Golems deploy!',
  units: [
    { type: 'hero_stormmage', owner: 'solaria', x: 3, y: 2, heroId: 'mona' },
    { type: 'knights', owner: 'solaria', x: 5, y: 1 },
    { type: 'pikemen', owner: 'solaria', x: 5, y: 4 },
    { type: 'swordsmen', owner: 'solaria', x: 5, y: 7 },
    { type: 'swordsmen', owner: 'solaria', x: 5, y: 11 },
    { type: 'trebuchet', owner: 'solaria', x: 2, y: 6 },
    { type: 'ballista', owner: 'solaria', x: 3, y: 9 },
    { type: 'battle_mage', owner: 'solaria', x: 4, y: 12 },
    { type: 'hero_warlord', owner: 'ironhold', x: 15, y: 2, heroId: 'kael' },
    { type: 'war_golem', owner: 'ironhold', x: 11, y: 7 },
    { type: 'knights', owner: 'ironhold', x: 12, y: 2 },
    { type: 'swordsmen', owner: 'ironhold', x: 12, y: 12 },
    { type: 'ballista', owner: 'ironhold', x: 15, y: 5 },
    { type: 'trebuchet', owner: 'ironhold', x: 16, y: 11 },
  ],
};

const TWIN_TIDE_STRAIT_BP: GridMapBlueprint = {
  // 22 x 16 — Double-channel naval & aerial chokepoint (Slay Vespera!)
  rows: [
    'mm.1.HWWWWWWWWWWP.2.mm',
    '1.A.._WWWRWWWRWW_..E.2',
    'S===._WWW_.v._WW_.===I',
    '.s..._WWW_.a._WW_...i.',
    '..f..HWWWW___WWWP..f..',
    '.....WWWWWWWWWWWW.....',
    '.1.._WWWRWWWWWRWW_..2.',
    '..s._WWWW_.b._WWW_.i..',
    '..s._WWWW_.v._WWW_.i..',
    '.1.._WWWRWWWWWRWW_..2.',
    '.....WWWWWWWWWWWW.....',
    '..f..HWWWW___WWWP..f..',
    '.s..._WWW_.v._WW_...i.',
    '1.A.._WWW_.h._WW_..E.2',
    'm...._WWWRWWWRWW_....m',
    'mm...HWWWWWWWWWWP...mm',
  ],
  solariaHero: 'wren',
  ironholdHero: 'vespera',
  solariaGold: 9000,
  ironholdGold: 9000,
  introLog: 'Twin-Tide Strait (22×16) — Cut through Vespera’s blockade and defeat Admiral Vespera!',
  units: [
    { type: 'hero_paladin', owner: 'solaria', x: 3, y: 2, heroId: 'wren' },
    { type: 'swordsmen', owner: 'solaria', x: 4, y: 3 },
    { type: 'knights', owner: 'solaria', x: 3, y: 7 },
    { type: 'battle_mage', owner: 'solaria', x: 4, y: 8 },
    { type: 'gryphon_riders', owner: 'solaria', x: 3, y: 1 },
    { type: 'wind_drakes', owner: 'solaria', x: 4, y: 13 },
    { type: 'longship', owner: 'solaria', x: 6, y: 4 },
    { type: 'war_galley', owner: 'solaria', x: 7, y: 6 },
    { type: 'galleon', owner: 'solaria', x: 6, y: 11 },
    { type: 'hero_stormmage', owner: 'ironhold', x: 18, y: 2, heroId: 'vespera' },
    { type: 'swordsmen', owner: 'ironhold', x: 17, y: 3 },
    { type: 'battle_mage', owner: 'ironhold', x: 17, y: 8 },
    { type: 'dragon', owner: 'ironhold', x: 18, y: 13 },
    { type: 'gryphon_riders', owner: 'ironhold', x: 18, y: 1 },
    { type: 'war_galley', owner: 'ironhold', x: 14, y: 6 },
    { type: 'galleon', owner: 'ironhold', x: 15, y: 11 },
  ],
};

const FALL_OF_ARMADA_BP: GridMapBlueprint = {
  // 24 x 18 — Act II-A Climax: Full Combined-Arms Armada Battle
  rows: [
    'mm.1.HWWWWWWWWWWWWP.2.mm',
    '1.A.._WWWRWWWWWRWW_..E.2',
    'S===._WWWW__v__WWW_#===I',
    '.s..._WWWW_.a._WWW_G===.',
    '..f..HWWWW_____WWWP#..i.',
    '.....WWWWWWWRWWWWWW#..2.',
    '.1.._WWWWWWWWWWWWWW#....',
    '..s._WWWR__b__RWWWW#..i.',
    '..f._WWWW_.v._WWWWW#..f.',
    '..f._WWWW_.v._WWWWW#..f.',
    '..s._WWWR__b__RWWWW#..i.',
    '.1.._WWWWWWWWWWWWWW#....',
    '.....WWWWWWWRWWWWWW#..2.',
    '..f..HWWWW_____WWWP#..i.',
    '.s..._WWWW_.a._WWW_G===.',
    '1.A.._WWWW__v__WWW_#===2',
    'm...._WWWRWWWWWRWW_..E.m',
    'mm...HWWWWWWWWWWWWP...mm',
  ],
  solariaHero: 'percy',
  ironholdHero: 'vespera',
  solariaGold: 10000,
  ironholdGold: 10000,
  introLog: 'Fall of the Armada (24×18) — Act II-A Climax! Shatter Vespera’s fleet and seize the coastal citadel!',
  units: [
    { type: 'hero_gryphon', owner: 'solaria', x: 4, y: 3, heroId: 'percy' },
    { type: 'swordsmen', owner: 'solaria', x: 4, y: 2 },
    { type: 'swordsmen', owner: 'solaria', x: 4, y: 14 },
    { type: 'knights', owner: 'solaria', x: 3, y: 7 },
    { type: 'battle_mage', owner: 'solaria', x: 3, y: 10 },
    { type: 'pegasus_skiff', owner: 'solaria', x: 3, y: 15 },
    { type: 'gryphon_riders', owner: 'solaria', x: 4, y: 1 },
    { type: 'wind_drakes', owner: 'solaria', x: 5, y: 5 },
    { type: 'dragon', owner: 'solaria', x: 4, y: 12 },
    { type: 'longship', owner: 'solaria', x: 6, y: 4 },
    { type: 'war_galley', owner: 'solaria', x: 7, y: 8 },
    { type: 'galleon', owner: 'solaria', x: 6, y: 13 },
    { type: 'hero_stormmage', owner: 'ironhold', x: 20, y: 3, heroId: 'vespera' },
    { type: 'swordsmen', owner: 'ironhold', x: 20, y: 4 },
    { type: 'knights', owner: 'ironhold', x: 20, y: 14 },
    { type: 'battle_mage', owner: 'ironhold', x: 20, y: 7 },
    { type: 'dragon', owner: 'ironhold', x: 19, y: 1 },
    { type: 'wind_drakes', owner: 'ironhold', x: 19, y: 16 },
    { type: 'war_galley', owner: 'ironhold', x: 16, y: 6 },
    { type: 'galleon', owner: 'ironhold', x: 17, y: 11 },
  ],
};

const ASHEN_WALL_BP: GridMapBlueprint = {
  // 22 x 14 — Breaching Malakor's triple-gate Ironhold border wall
  rows: [
    'mmf.1...~...f..#2.immm',
    '1.s===..~..v...#....2m',
    'S===..f.B====..G====.I',
    '.1...s..~..v...#..===.',
    '..f.....~..f...#..i...',
    '....v...~..mm..#..2...',
    '........B====..G====..',
    '........~..mm..#..2...',
    '....v...~..f...#..i...',
    '..f..s..~..v...#..===.',
    '.1.===..B====..G====.2',
    '1....f..~..v...#...i.m',
    'm...f...~...f..#2..mmm',
    'mmf.....~..mmmm#mmmmmm',
  ],
  solariaHero: 'tilly',
  ironholdHero: 'garrick',
  solariaGold: 8000,
  ironholdGold: 8000,
  introLog: 'The Ashen Wall (22×14) — Breach the outer Ironhold wall across three fortified gates!',
  units: [
    { type: 'hero_paladin', owner: 'solaria', x: 3, y: 2, heroId: 'tilly' },
    { type: 'knights', owner: 'solaria', x: 5, y: 1 },
    { type: 'knights', owner: 'solaria', x: 5, y: 10 },
    { type: 'swordsmen', owner: 'solaria', x: 6, y: 2 },
    { type: 'pikemen', owner: 'solaria', x: 6, y: 6 },
    { type: 'trebuchet', owner: 'solaria', x: 3, y: 6 },
    { type: 'war_golem', owner: 'solaria', x: 5, y: 9 },
    { type: 'battle_mage', owner: 'solaria', x: 4, y: 4 },
    { type: 'hero_warlord', owner: 'ironhold', x: 17, y: 2, heroId: 'garrick' },
    { type: 'war_golem', owner: 'ironhold', x: 16, y: 6 },
    { type: 'knights', owner: 'ironhold', x: 14, y: 2 },
    { type: 'pikemen', owner: 'ironhold', x: 14, y: 10 },
    { type: 'trebuchet', owner: 'ironhold', x: 18, y: 5 },
    { type: 'ballista', owner: 'ironhold', x: 18, y: 9 },
  ],
};

const GARRICKS_HONOR_BP: GridMapBlueprint = {
  // 20 x 16 — Wren spares Ironhold towns; Garrick tests her resolve
  rows: [
    'mmf.1..f..v..f..2.mm',
    '1.A..s===...===i..E2',
    'S===....f...f....==I',
    '.1...v..~...~..v..2.',
    '..s.....~...~.....i.',
    '....f...B===B...f...',
    '...v....~...~....v..',
    '......b.~.v.~.b.....',
    '......b.~.v.~.b.....',
    '...v....~...~....v..',
    '....f...B===B...f...',
    '..s.....~...~.....i.',
    '.1...v..~...~..v..2.',
    '1.A..===f...f===..E2',
    'm......f..v..f.....m',
    'mmf......mmm......mm',
  ],
  solariaHero: 'wren',
  ironholdHero: 'garrick',
  solariaGold: 8000,
  ironholdGold: 8000,
  introLog: 'Garrick’s Honor (20×16) — Defeat Garrick’s garrison while protecting the valley towns!',
  units: [
    { type: 'hero_paladin', owner: 'solaria', x: 3, y: 2, heroId: 'wren' },
    { type: 'knights', owner: 'solaria', x: 5, y: 1 },
    { type: 'swordsmen', owner: 'solaria', x: 4, y: 5 },
    { type: 'pikemen', owner: 'solaria', x: 4, y: 10 },
    { type: 'ballista', owner: 'solaria', x: 3, y: 7 },
    { type: 'gryphon_riders', owner: 'solaria', x: 3, y: 13 },
    { type: 'battle_mage', owner: 'solaria', x: 5, y: 12 },
    { type: 'hero_warlord', owner: 'ironhold', x: 16, y: 2, heroId: 'garrick' },
    { type: 'knights', owner: 'ironhold', x: 14, y: 1 },
    { type: 'war_golem', owner: 'ironhold', x: 15, y: 5 },
    { type: 'swordsmen', owner: 'ironhold', x: 15, y: 10 },
    { type: 'gryphon_riders', owner: 'ironhold', x: 16, y: 13 },
    { type: 'ballista', owner: 'ironhold', x: 16, y: 8 },
  ],
};

const SKYSPIRE_BASTION_BP: GridMapBlueprint = {
  // 24 x 16 — High-altitude Dragon Aerie fortress clash (Air + Land)
  rows: [
    'mm.1.A...mmmmmm...E.2.mm',
    '1.s===..mm.vv.mm..===i.2',
    'S===..f.m..a...m.#===..I',
    '.1...A..m.====.m.G===...',
    '..f.....mm.ff.mm.#..E...',
    '....v..mmm....mmm#..i...',
    '..s===..m..vv..m.#..2...',
    '....===.m.====.m.G===...',
    '....===.m.====.m.#..2...',
    '..s===..m..vv..m.#..i...',
    '....v..mmm....mmm#..E...',
    '..f.....mm.ff.mm.G===...',
    '.1...A..m.====.m.#===..2',
    '1.s===..m..a...m.#===i.2',
    'm.......mm.vv.mm..E....m',
    'mm...A...mmmmmm......mmm',
  ],
  solariaHero: 'percy',
  ironholdHero: 'vespera',
  solariaGold: 10000,
  ironholdGold: 10000,
  introLog: 'Sky-Spire Bastion (24×16) — Seize the high-altitude Aeries and break Vespera’s Dragon wing!',
  units: [
    { type: 'hero_gryphon', owner: 'solaria', x: 4, y: 3, heroId: 'percy' },
    { type: 'wind_drakes', owner: 'solaria', x: 5, y: 0 },
    { type: 'wind_drakes', owner: 'solaria', x: 5, y: 12 },
    { type: 'gryphon_riders', owner: 'solaria', x: 6, y: 3 },
    { type: 'dragon', owner: 'solaria', x: 5, y: 7 },
    { type: 'pegasus_skiff', owner: 'solaria', x: 4, y: 13 },
    { type: 'swordsmen', owner: 'solaria', x: 5, y: 13 },
    { type: 'battle_mage', owner: 'solaria', x: 5, y: 8 },
    { type: 'hero_stormmage', owner: 'ironhold', x: 19, y: 3, heroId: 'vespera' },
    { type: 'dragon', owner: 'ironhold', x: 18, y: 0 },
    { type: 'dragon', owner: 'ironhold', x: 18, y: 11 },
    { type: 'wind_drakes', owner: 'ironhold', x: 18, y: 4 },
    { type: 'gryphon_riders', owner: 'ironhold', x: 18, y: 7 },
    { type: 'battle_mage', owner: 'ironhold', x: 19, y: 8 },
    { type: 'knights', owner: 'ironhold', x: 19, y: 13 },
  ],
};

const ARCANE_CRUCIBLE_BP: GridMapBlueprint = {
  // 22 x 16 — Shatter Kael's final War Golem & Siege fortress (Slay Kael!)
  rows: [
    'mmf.1..~..f..m..#2.Emm',
    '1.A.s==B====.v..#..i.2',
    'S===...~...f....G===.I',
    '.1..f..~..v..b..#..===',
    '..s=...~..mm....#..2..',
    '....=..~..mm.f..#..i..',
    '...f===B======..G===..',
    '....=..~..v..f..#..2..',
    '....=..~..v..f..#..2..',
    '...f===B======..G===..',
    '....=..~..mm.f..#..i..',
    '..s=...~..mm....#..2..',
    '.1..f..~..v..b..#..===',
    '1.A.===B====.f..G===.2',
    'm......~..f..v..#2.Emm',
    'mmf....~....mmmm#mmmmm',
  ],
  solariaHero: 'mona',
  ironholdHero: 'kael',
  solariaGold: 10000,
  ironholdGold: 10000,
  introLog: 'The Arcane Crucible (22×16) — Breach Kael’s inner forge and defeat High Artificer Kael!',
  units: [
    { type: 'hero_stormmage', owner: 'solaria', x: 3, y: 2, heroId: 'mona' },
    { type: 'war_golem', owner: 'solaria', x: 5, y: 6 },
    { type: 'knights', owner: 'solaria', x: 5, y: 1 },
    { type: 'trebuchet', owner: 'solaria', x: 3, y: 9 },
    { type: 'battle_mage', owner: 'solaria', x: 4, y: 13 },
    { type: 'gryphon_riders', owner: 'solaria', x: 3, y: 1 },
    { type: 'swordsmen', owner: 'solaria', x: 5, y: 13 },
    { type: 'hero_warlord', owner: 'ironhold', x: 18, y: 2, heroId: 'kael' },
    { type: 'war_golem', owner: 'ironhold', x: 14, y: 6 },
    { type: 'war_golem', owner: 'ironhold', x: 14, y: 9 },
    { type: 'trebuchet', owner: 'ironhold', x: 18, y: 7 },
    { type: 'battle_mage', owner: 'ironhold', x: 18, y: 12 },
    { type: 'dragon', owner: 'ironhold', x: 19, y: 14 },
  ],
};

const OBSIDIAN_KEEP_BP: GridMapBlueprint = {
  // 28 x 20 — Branch A Grand Finale: Storming High Regent Malakor's Obsidian Keep!
  rows: [
    'mm.1.A...~...f..v..m..#2.E.m',
    '1.s===...~..v...f.....#..i.2',
    'S===..f..B======..b...G===.I',
    '.1...s...~...f...v....#..===',
    '..f......~..mm...f....#..2..',
    '....v....~..mm..===...#..i..',
    '..s===...B======..=..#G===..',
    '.....=...~...v....=..#...2..',
    '.1..H_WWWRWWWWWWRW_..#..i...',
    '..f._WWWW_.a._WWWWW_P#..E...',
    '..f._WWWW_.v._WWWWW_P#..E...',
    '.1..H_WWWRWWWWWWRW_..#..i...',
    '.....=...~...v....=..#...2..',
    '..s===...B======..=..#G===..',
    '....v....~..mm..===...#..i..',
    '..f......~..mm...f....#..2..',
    '.1...s...~...f...v....#..===',
    '1.A.===..B======..b...G===.2',
    'm........~..v...f.....#..i.m',
    'mm...A...~...f..v..m..#2.Emm',
  ],
  solariaHero: 'wren',
  ironholdHero: 'malakor',
  solariaGold: 12000,
  ironholdGold: 12000,
  introLog: 'Storming the Obsidian Keep (28×20) — VANGUARD FINALE! Topple High Regent Malakor’s throne!',
  units: [
    { type: 'hero_paladin', owner: 'solaria', x: 3, y: 2, heroId: 'wren' },
    { type: 'war_golem', owner: 'solaria', x: 5, y: 2 },
    { type: 'knights', owner: 'solaria', x: 5, y: 6 },
    { type: 'knights', owner: 'solaria', x: 5, y: 13 },
    { type: 'swordsmen', owner: 'solaria', x: 6, y: 2 },
    { type: 'swordsmen', owner: 'solaria', x: 6, y: 17 },
    { type: 'trebuchet', owner: 'solaria', x: 3, y: 6 },
    { type: 'battle_mage', owner: 'solaria', x: 4, y: 13 },
    { type: 'dragon', owner: 'solaria', x: 4, y: 0 },
    { type: 'wind_drakes', owner: 'solaria', x: 4, y: 19 },
    { type: 'war_galley', owner: 'solaria', x: 6, y: 9 },
    { type: 'galleon', owner: 'solaria', x: 6, y: 10 },
    { type: 'hero_warlord', owner: 'ironhold', x: 24, y: 2, heroId: 'malakor' },
    { type: 'war_golem', owner: 'ironhold', x: 20, y: 6 },
    { type: 'war_golem', owner: 'ironhold', x: 20, y: 13 },
    { type: 'knights', owner: 'ironhold', x: 20, y: 2 },
    { type: 'knights', owner: 'ironhold', x: 20, y: 17 },
    { type: 'trebuchet', owner: 'ironhold', x: 24, y: 6 },
    { type: 'battle_mage', owner: 'ironhold', x: 24, y: 13 },
    { type: 'dragon', owner: 'ironhold', x: 25, y: 0 },
    { type: 'wind_drakes', owner: 'ironhold', x: 25, y: 19 },
    { type: 'galleon', owner: 'ironhold', x: 18, y: 9 },
  ],
};

export function createCinderCoastState(seed = 20261210, cpu = true, sol?: HeroId, irn?: HeroId): GameState {
  return buildGridMapState(CINDER_COAST_BP, seed, cpu, sol, irn);
}
export function createGolemFoundryState(seed = 20261211, cpu = true, sol?: HeroId, irn?: HeroId): GameState {
  return buildGridMapState(GOLEM_FOUNDRY_BP, seed, cpu, sol, irn);
}
export function createTwinTideStraitState(seed = 20261212, cpu = true, sol?: HeroId, irn?: HeroId): GameState {
  return buildGridMapState(TWIN_TIDE_STRAIT_BP, seed, cpu, sol, irn);
}
export function createFallOfArmadaState(seed = 20261213, cpu = true, sol?: HeroId, irn?: HeroId): GameState {
  return buildGridMapState(FALL_OF_ARMADA_BP, seed, cpu, sol, irn);
}
export function createAshenWallState(seed = 20261214, cpu = true, sol?: HeroId, irn?: HeroId): GameState {
  return buildGridMapState(ASHEN_WALL_BP, seed, cpu, sol, irn);
}
export function createGarricksHonorState(seed = 20261215, cpu = true, sol?: HeroId, irn?: HeroId): GameState {
  return buildGridMapState(GARRICKS_HONOR_BP, seed, cpu, sol, irn);
}
export function createSkyspireBastionState(seed = 20261216, cpu = true, sol?: HeroId, irn?: HeroId): GameState {
  return buildGridMapState(SKYSPIRE_BASTION_BP, seed, cpu, sol, irn);
}
export function createArcaneCrucibleState(seed = 20261217, cpu = true, sol?: HeroId, irn?: HeroId): GameState {
  return buildGridMapState(ARCANE_CRUCIBLE_BP, seed, cpu, sol, irn);
}
export function createObsidianKeepState(seed = 20261218, cpu = true, sol?: HeroId, irn?: HeroId): GameState {
  return buildGridMapState(OBSIDIAN_KEEP_BP, seed, cpu, sol, irn);
}
