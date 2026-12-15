import type { ChroniclesBattleDef } from '@/engine/chronicles/types';

export type EnemyArchetypeKey =
  | 'raider'
  | 'archer'
  | 'mage'
  | 'knight'
  | 'wyvern'
  | 'boss'
  | 'leviathan'
  | 'assassin'
  | 'colossus';

const ARCHETYPE_DEFAULTS: Record<
  EnemyArchetypeKey,
  {
    className: string;
    portraitUrl: string;
    accentColor: string;
    flying?: boolean;
    amphibious?: boolean;
    mov: number;
    minRange: number;
    maxRange: number;
    hpBase: number;
    hpPerLv: number;
    mpBase: number;
    atkBase: number;
    atkPerLv: number;
    defBase: number;
    defPerLv: number;
    agiBase: number;
    agiPerLv: number;
    skills: string[];
  }
> = {
  raider: {
    className: 'Footman',
    portraitUrl: './portraits/enemy_raider.jpg',
    accentColor: '#dc2626',
    mov: 4,
    minRange: 1,
    maxRange: 1,
    hpBase: 17,
    hpPerLv: 2.3,
    mpBase: 0,
    atkBase: 10,
    atkPerLv: 1.45,
    defBase: 6,
    defPerLv: 1.0,
    agiBase: 7,
    agiPerLv: 0.7,
    skills: [],
  },
  archer: {
    className: 'Crossbowman',
    portraitUrl: './portraits/enemy_archer.jpg',
    accentColor: '#b91c1c',
    mov: 4,
    minRange: 2,
    maxRange: 2,
    hpBase: 15,
    hpPerLv: 2.0,
    mpBase: 4,
    atkBase: 11,
    atkPerLv: 1.45,
    defBase: 5,
    defPerLv: 0.85,
    agiBase: 9,
    agiPerLv: 0.8,
    skills: [],
  },
  mage: {
    className: 'Dark Mage',
    portraitUrl: './portraits/enemy_mage.jpg',
    accentColor: '#9333ea',
    mov: 4,
    minRange: 1,
    maxRange: 2,
    hpBase: 15,
    hpPerLv: 1.9,
    mpBase: 16,
    atkBase: 9,
    atkPerLv: 1.2,
    defBase: 5,
    defPerLv: 0.8,
    agiBase: 8,
    agiPerLv: 0.75,
    skills: ['blaze_1'],
  },
  knight: {
    className: 'Dread Knight',
    portraitUrl: './portraits/enemy_knight.jpg',
    accentColor: '#7f1d1d',
    mov: 4,
    minRange: 1,
    maxRange: 1,
    hpBase: 22,
    hpPerLv: 2.7,
    mpBase: 4,
    atkBase: 12,
    atkPerLv: 1.55,
    defBase: 9,
    defPerLv: 1.25,
    agiBase: 6,
    agiPerLv: 0.6,
    skills: [],
  },
  wyvern: {
    className: 'Wyvern Rider',
    portraitUrl: './portraits/enemy_wyvern.jpg',
    accentColor: '#be123c',
    flying: true,
    mov: 6,
    minRange: 1,
    maxRange: 1,
    hpBase: 18,
    hpPerLv: 2.2,
    mpBase: 4,
    atkBase: 11,
    atkPerLv: 1.5,
    defBase: 6,
    defPerLv: 0.9,
    agiBase: 10,
    agiPerLv: 0.85,
    skills: [],
  },
  leviathan: {
    className: 'Abyssal Serpent',
    portraitUrl: './portraits/enemy_leviathan.jpg',
    accentColor: '#0e7490',
    amphibious: true,
    mov: 5,
    minRange: 1,
    maxRange: 1,
    hpBase: 24,
    hpPerLv: 2.8,
    mpBase: 8,
    atkBase: 13,
    atkPerLv: 1.55,
    defBase: 8,
    defPerLv: 1.05,
    agiBase: 9,
    agiPerLv: 0.75,
    skills: ['freeze_1'],
  },
  assassin: {
    className: 'Reef Stalker',
    portraitUrl: './portraits/enemy_assassin.jpg',
    accentColor: '#0f766e',
    mov: 5,
    minRange: 1,
    maxRange: 1,
    hpBase: 16,
    hpPerLv: 2.0,
    mpBase: 6,
    atkBase: 13,
    atkPerLv: 1.6,
    defBase: 5,
    defPerLv: 0.8,
    agiBase: 13,
    agiPerLv: 0.95,
    skills: ['gale_slash'],
  },
  colossus: {
    className: 'Drowned Colossus',
    portraitUrl: './portraits/enemy_colossus.jpg',
    accentColor: '#334155',
    mov: 3,
    minRange: 1,
    maxRange: 1,
    hpBase: 32,
    hpPerLv: 3.3,
    mpBase: 8,
    atkBase: 14,
    atkPerLv: 1.65,
    defBase: 11,
    defPerLv: 1.35,
    agiBase: 5,
    agiPerLv: 0.5,
    skills: ['armor_crush'],
  },
  boss: {
    className: 'Commander',
    portraitUrl: './portraits/malakor.jpg',
    accentColor: '#7c3aed',
    mov: 4,
    minRange: 1,
    maxRange: 2,
    hpBase: 30,
    hpPerLv: 3.5,
    mpBase: 24,
    atkBase: 13,
    atkPerLv: 1.75,
    defBase: 9,
    defPerLv: 1.25,
    agiBase: 9,
    agiPerLv: 0.8,
    skills: ['blaze_2'],
  },
};

export function mkEnemy(
  id: string,
  name: string,
  archetype: EnemyArchetypeKey,
  level: number,
  x: number,
  y: number,
  overrides?: Partial<ChroniclesBattleDef['enemies'][number]>
): ChroniclesBattleDef['enemies'][number] {
  const d = ARCHETYPE_DEFAULTS[archetype];
  const lvOffset = Math.max(0, level - 1);
  const defaultSkills =
    archetype === 'mage'
      ? level >= 32
        ? ['freeze_3', 'bolt_2']
        : level >= 22
          ? ['blaze_3', 'bolt_2']
          : level >= 12
            ? ['blaze_2', 'bolt_1']
            : level >= 7
              ? ['blaze_2']
              : ['blaze_1']
      : archetype === 'boss'
        ? level >= 42
          ? ['starfall', 'blaze_4', 'freeze_3']
          : level >= 30
            ? ['blaze_3', 'bolt_3', 'freeze_2']
            : level >= 16
              ? ['blaze_2', 'bolt_2']
              : level >= 10
                ? ['blaze_2', 'freeze_1']
                : ['blaze_1']
        : d.skills;

  return {
    id,
    name,
    archetype,
    className: d.className,
    portraitUrl: d.portraitUrl,
    accentColor: d.accentColor,
    isBoss: archetype === 'boss',
    flying: d.flying,
    amphibious: d.amphibious,
    level,
    hp: Math.round(d.hpBase + lvOffset * d.hpPerLv),
    mp: d.mpBase + Math.floor(lvOffset * 0.6),
    atk: Math.round(d.atkBase + lvOffset * d.atkPerLv),
    def: Math.round(d.defBase + lvOffset * d.defPerLv),
    agi: Math.round(d.agiBase + lvOffset * d.agiPerLv),
    mov: d.mov,
    minRange: d.minRange,
    maxRange: d.maxRange,
    skills: defaultSkills,
    x,
    y,
    ...overrides,
  };
}
