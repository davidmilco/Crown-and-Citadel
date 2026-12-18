import type { LivingTileTownDef, LivingTownRoomDef } from '@/engine/chronicles/timbermillLivingTown';

// ============================================================================
// SNOWDRIFT VILLAGE — ACT IV LIVING ALPINE FRONTIER HUB (36×26 + 4 INTERIORS)
// ============================================================================

const ALPINE_EXTERIOR_TILES: Partial<Record<string, string>> = {
  '.': './chronicles/tiles/alpine/plains.png',
  '=': './chronicles/tiles/town/alpine_cobble.png',
  r: './chronicles/tiles/alpine/road.png',
  E: './chronicles/tiles/alpine/road.png',
  D: './chronicles/tiles/town/alpine_cobble.png',
  W: './chronicles/tiles/town/alpine_cobble.png',
  F: './chronicles/tiles/town/alpine_cobble.png',
  T: './chronicles/tiles/alpine/woods.png',
  '#': './chronicles/tiles/alpine/hill.png',
  '~': './chronicles/tiles/town/alpine_ice.png',
  B: './chronicles/tiles/bridge.png',
};

const ALPINE_INTERIOR_TILES: Partial<Record<string, string>> = {
  '#': './chronicles/tiles/town/alpine_wall.png',
  o: './chronicles/tiles/town/alpine_floor.png',
  m: './chronicles/tiles/town/alpine_floor.png',
  D: './chronicles/tiles/town/alpine_floor.png',
  S: './chronicles/tiles/shrine.png',
};

const SNOWDRIFT_EXTERIOR: LivingTownRoomDef = {
  id: 'exterior',
  name: {
    en: 'Snowdrift Village',
    es: 'Aldea Snowdrift',
    pt: 'Vila Snowdrift',
  },
  isInterior: false,
  waterStyle: 'ice',
  backdropColor: '#132030',
  tileOverrides: ALPINE_EXTERIOR_TILES,
  exitBanner: {
    x: 17.5,
    y: 24.7,
    label: {
      en: '🗺 South Pass → Frostpeak Alps',
      es: '🗺 Paso Sur → Alpes Picohelado',
      pt: '🗺 Passo Sul → Alpes Pico Gelado',
    },
  },
  // 36 columns × 26 rows:
  // - North-West (cols 3–13, rows 2–9): Nordic Sun-Shrine Chapel (door 7,7) & Snow-Roof Cottage (door 14,7)
  // - North-East (cols 20–33, rows 2–10): Frozen Mountain Lake (~) + Glacial Wardstone (27,4) + Lyra (26,6)
  // - Center (cols 8–26, rows 10–18): Frosted Cobble Square, Timber Mead-Hall (door 8,15), Central Hearth/Campfire (17,13)
  // - East (cols 25–33, rows 12–19): Frost-Smith Forge (door 27,15) & Dawnblade War Tent (22,18)
  grid: [
    'TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT', // 0
    'TT..TT...................TTTTTT...TT', // 1
    'T.........==========....~~~~~~~~...T', // 2
    'T.....================..~~~~~~~~...T', // 3
    'T.....================..~~~~~~~~...T', // 4
    'T.....================..~~~~~~~~...T', // 5
    'T.....================..==~~~~==...T', // 6
    'T.....================..========...T', // 7
    'T.....========rr======..========...T', // 8
    'T....=========rr================...T', // 9
    'T....=========rr================...T', // 10
    'T....=========rr================...T', // 11
    'T....=========rr================...T', // 12
    'T....=========Fr================...T', // 13
    'T....=====rrrrrrrrrr============...T', // 14
    'T....=====r========r============...T', // 15
    'T....=====r========r============...T', // 16
    'T....=====r========r============...T', // 17
    'T....=====rrrrrr====W===========...T', // 18
    'T.............rr===================T', // 19
    'T...TT........rr..........TT.......T', // 20
    'T.............rr...................T', // 21
    'T..T..........rr...............T...T', // 22
    'T.............rr...................T', // 23
    'T.............rr...................T', // 24
    'TTTTTTTTTTTTTTEETTTTTTTTTTTTTTTTTTTT', // 25
  ],
  props: [
    // Nordic Sun-Shrine Chapel (door directly at 8,7)
    {
      id: 'sd_chapel_ext',
      spriteUrl: './chronicles/tiles/town/building_alpine_chapel.png',
      x: 5.5,
      y: 3,
      tileW: 4.5,
      tileH: 4.6,
      solidRect: { x: 6, y: 4, w: 4, h: 4 },
      lanternGlow: true,
    },
    // Cozy Snow-Roof Mountain Cottage (door directly at 14,7)
    {
      id: 'sd_cottage_ext',
      spriteUrl: './chronicles/tiles/town/building_alpine_cottage.png',
      x: 12.2,
      y: 3.4,
      tileW: 4.2,
      tileH: 4.0,
      solidRect: { x: 13, y: 4, w: 3, h: 4 },
    },
    // Grand Timber Mead-Hall Tavern (door directly at 8,15)
    {
      id: 'sd_hall_ext',
      spriteUrl: './chronicles/tiles/town/building_alpine_hall.png',
      x: 5.2,
      y: 11.2,
      tileW: 4.8,
      tileH: 4.4,
      solidRect: { x: 6, y: 12, w: 4, h: 4 },
      lanternGlow: true,
    },
    // Rugged Frost-Smith Mountain Forge (door directly at 28,15)
    {
      id: 'sd_forge_ext',
      spriteUrl: './chronicles/tiles/town/building_alpine_forge.png',
      x: 25.0,
      y: 11.2,
      tileW: 4.8,
      tileH: 4.4,
      solidRect: { x: 25, y: 12, w: 4, h: 4 },
      lanternGlow: true,
    },
    // Glacial Wardstone Monolith beside the Frozen Lake (+1 DEF blessing)
    {
      id: 'sd_wardstone_prop',
      spriteUrl: './chronicles/tiles/town/prop_glacial_wardstone.png',
      x: 29.2,
      y: 5.0,
      tileW: 2.0,
      tileH: 2.8,
      solidRect: { x: 30, y: 6, w: 1, h: 2 },
      lanternGlow: true,
    },
    // Alpine Cargo Sled (South-West square)
    {
      id: 'sd_sled_prop',
      spriteUrl: './chronicles/tiles/town/prop_alpine_sled.png',
      x: 8.5,
      y: 19.5,
      tileW: 3.0,
      tileH: 2.6,
      solidRect: { x: 9, y: 20, w: 2, h: 2 },
    },
    // Roaring Mountain Stone Hearth (East plaza)
    {
      id: 'sd_hearth_prop',
      spriteUrl: './chronicles/tiles/town/prop_alpine_hearth.png',
      x: 21.0,
      y: 11.2,
      tileW: 2.0,
      tileH: 2.2,
      solidRect: { x: 21, y: 12, w: 2, h: 1 },
      lanternGlow: true,
    },
    // Decorative frosted pine accents
    {
      id: 'sd_pine_1',
      spriteUrl: './chronicles/tiles/town/prop_snow_pine.png',
      x: 3.0,
      y: 17.5,
      tileW: 2.0,
      tileH: 3.0,
      solidRect: { x: 3, y: 19, w: 1, h: 1 },
    },
    {
      id: 'sd_pine_2',
      spriteUrl: './chronicles/tiles/town/prop_snow_pine.png',
      x: 31.5,
      y: 17.0,
      tileW: 2.0,
      tileH: 3.0,
      solidRect: { x: 32, y: 19, w: 1, h: 1 },
    },
  ],
  doors: [
    {
      x: 8,
      y: 7,
      targetRoomId: 'chapel',
      targetX: 6,
      targetY: 8,
      label: { en: 'Alpine Sun Shrine', es: 'Santuario Solar Alpino', pt: 'Santuário Solar Alpino' },
    },
    {
      x: 14,
      y: 7,
      targetRoomId: 'cottage',
      targetX: 5,
      targetY: 7,
      label: { en: 'Elder Freya’s Cottage', es: 'Cabaña de Freya', pt: 'Cabana da Anciã Freya' },
    },
    {
      x: 8,
      y: 15,
      targetRoomId: 'hall',
      targetX: 6,
      targetY: 8,
      label: { en: 'Snowdrift Mead-Hall', es: 'Salón de Hidromiel', pt: 'Salão de Hidromel' },
    },
    {
      x: 28,
      y: 15,
      targetRoomId: 'forge',
      targetX: 5,
      targetY: 7,
      label: { en: 'Frost-Smith Forge', es: 'Forja de Escarcha', pt: 'Forja de Geada' },
    },
  ],
  questAnchors: {
    recruit_lyra: { x: 27, y: 7 },
  },
  npcs: [
    {
      id: 'sd_elder',
      name: { en: 'Elder Freya', es: 'Anciana Freya', pt: 'Anciã Freya' },
      x: 17,
      y: 10,
      spriteKey: 'npc_elder',
      color: '#60a5fa',
      icon: '❄️',
      portraitUrl: './portraits/sage.jpg',
      dialogue: {
        en: 'The mountain winds bite hard, Kaelen. Warm yourselves by our stone hearth and visit the Alpine Sun Shrine before marching on Ice Spire Citadel.',
        es: 'Los vientos de la montaña muerden fuerte, Kaelen. Calentaos junto al hogar y visitad el Santuario antes de marchar a la Ciudadela.',
        pt: 'Os ventos da montanha cortam fundo, Kaelen. Aqueçam-se na lareira e visitem o Santuário antes de marchar à Cidadela Espiral de Gelo.',
      },
      questHintId: 'recruit_lyra',
      questHintDialogue: {
        en: 'A silver-haired swordswoman named Lyra is meditating beside the Frozen Lake and the Glacial Wardstone in the northeast — go speak with her!',
        es: '¡Una espadachina de cabello plateado llamada Lyra medita junto al Lago Helado al noreste — ve a hablar con ella!',
        pt: 'Uma espadachim de cabelos prateados chamada Lyra está meditando junto ao Lago Congelado a nordeste — vá falar com ela!',
      },
      afterBattle: 20,
      afterDialogue: {
        en: 'High Artificer Kael is defeated! The eastern ridge down to the Obsidian Frontier lies open before the Dawnblade Company!',
        es: '¡El Alto Artífice Kael ha caído! ¡La cresta este hacia la Frontera Obsidiana se abre ante la Compañía del Alba!',
        pt: 'O Alto Artífice Kael foi derrotado! A crista leste para a Fronteira Obsidiana está aberta para a Companhia da Aurora!',
      },
      patrol: [
        { x: 17, y: 10 },
        { x: 19, y: 10 },
        { x: 19, y: 11 },
        { x: 17, y: 11 },
      ],
    },
    {
      id: 'sd_smith_ext',
      name: { en: 'Frost-Smith Tor', es: 'Herrero Tor', pt: 'Ferreiro Tor' },
      x: 26,
      y: 16,
      spriteKey: 'npc_frost_smith',
      color: '#38bdf8',
      icon: '🔨',
      portraitUrl: './portraits/bram.jpg',
      dialogue: {
        en: 'Step inside my forge if you want your blades tempered for alpine ice! Word says Warden Garrick himself is questioning Malakor’s orders.',
        es: '¡Entra en mi forja si quieres templar tus hojas contra el hielo! Dicen que el propio Guardián Garrick duda de las órdenes de Malakor.',
        pt: 'Entre na minha forja se quiser temperar suas lâminas para o gelo alpino! Dizem que o próprio Guardião Garrick questiona as ordens de Malakor.',
      },
    },
    {
      id: 'sd_guard',
      name: { en: 'Alpine Scout', es: 'Explorador Alpino', pt: 'Batedor Alpino' },
      x: 20,
      y: 18,
      spriteKey: 'npc_captain',
      color: '#3b82f6',
      icon: '🛡️',
      portraitUrl: './portraits/warden.jpg',
      dialogue: {
        en: 'Kael’s war golems are weak to lightning and thunder — make sure Elder Aldric and Tilly are ready inside the War Tent!',
        es: 'Los gólems de Kael son débiles al rayo — ¡asegúrate de preparar al Sabio Aldric y a Tilly en la Tienda de Guerra!',
        pt: 'Os golens de Kael são fracos contra trovão — certifique-se de preparar o Ancião Aldric e Tilly na Tenda de Guerra!',
      },
    },
  ],
  inspectables: [
    {
      id: 'sd_wardstone_blessing',
      x: 29,
      y: 7,
      icon: '✨',
      title: { en: 'Glacial Wardstone', es: 'Piedra Guardiana Glacial', pt: 'Pedra Guardiã Glacial' },
      text: {
        en: 'An ancient alpine wardstone at the frozen lake imbues Kaelen’s armor with frost-forged resilience!',
        es: '¡Una antigua piedra guardiana junto al lago helado imbuye la armadura de Kaelen con temple glacial!',
        pt: 'Uma antiga pedra guardiã junto ao lago congelado imbui a armadura de Kaelen com resistência glacial!',
      },
      blessing: {
        id: 'blessing_snowdrift_def',
        stat: 'def',
        amount: 1,
        banner: {
          en: '✨ Alpine Ward: Kaelen gained +1 DEF!',
          es: '✨ Protección Alpina: ¡Kaelen ganó +1 DEF!',
          pt: '✨ Proteção Alpina: Kaelen ganhou +1 DEF!',
        },
      },
    },
    {
      id: 'sd_hearth_lore',
      x: 20,
      y: 12,
      icon: '🔥',
      title: { en: 'Snowdrift Watch-Hearth', es: 'Hogar de Vigilancia', pt: 'Lareira da Vigília' },
      text: {
        en: 'Kept burning through every winter storm so travelers crossing Frostpeak Pass can find shelter.',
        es: 'Mantenido encendido en cada tormenta invernal para guiar a los viajeros del Paso Picohelado.',
        pt: 'Mantida acesa em cada tempestade de inverno para guiar os viajantes do Passo Pico Gelado.',
      },
    },
  ],
  companionSpots: [
    { x: 14, y: 12 },
    { x: 19, y: 14 },
    { x: 13, y: 17 },
    { x: 18, y: 17 },
    { x: 24, y: 9 },
    { x: 11, y: 10 },
    { x: 23, y: 15 },
    { x: 15, y: 20 },
  ],
};

const SNOWDRIFT_CHAPEL: LivingTownRoomDef = {
  id: 'chapel',
  name: { en: 'Alpine Sun Shrine', es: 'Santuario Solar Alpino', pt: 'Santuário Solar Alpino' },
  isInterior: true,
  backdropColor: '#0e1726',
  tileOverrides: ALPINE_INTERIOR_TILES,
  grid: [
    '#############',
    '#mmmmmmmmmmm#',
    '#mmmmmSmmmmm#',
    '#mmmmmmmmmmm#',
    '#mmmmmmmmmmm#',
    '#mmmmmmmmmmm#',
    '#mmmmmmmmmmm#',
    '#mmmmmmmmmmm#',
    '#mmmmmDmmmmm#',
    '#############',
  ],
  props: [],
  doors: [
    {
      x: 6,
      y: 8,
      targetRoomId: 'exterior',
      targetX: 8,
      targetY: 8,
      label: { en: 'Exit to Snowdrift Village', es: 'Salir a Aldea Snowdrift', pt: 'Sair para Vila Snowdrift' },
    },
  ],
  npcs: [
    {
      id: 'sd_priestess',
      name: { en: 'Keeper Ingrid', es: 'Guardiana Ingrid', pt: 'Guardiã Ingrid' },
      x: 4,
      y: 3,
      spriteKey: 'npc_priestess',
      color: '#fbbf24',
      icon: '☀️',
      portraitUrl: './portraits/sera.jpg',
      dialogue: {
        en: 'Even on the highest snow-bound peaks, the Sun’s Sanctuary warms the faithful. Step to the altar for promotions and revivals.',
        es: 'Incluso en las cumbres nevadas, el Santuario Solar abriga a los fieles. Acércate al altar para ascensos y curaciones.',
        pt: 'Mesmo nos picos nevados, o Santuário Solar aquece os fiéis. Aproxime-se do altar para promoções e reviver aliados.',
      },
    },
  ],
  inspectables: [],
  companionSpots: [],
};

const SNOWDRIFT_HALL: LivingTownRoomDef = {
  id: 'hall',
  name: { en: 'Snowdrift Mead-Hall', es: 'Salón de Hidromiel', pt: 'Salão de Hidromel' },
  isInterior: true,
  backdropColor: '#1b1410',
  tileOverrides: ALPINE_INTERIOR_TILES,
  grid: [
    '#############',
    '#ooooooooooo#',
    '#ooooooooooo#',
    '#ooooooooooo#',
    '#ooooooooooo#',
    '#ooooooooooo#',
    '#ooooooooooo#',
    '#ooooooooooo#',
    '#oooooDooooo#',
    '#############',
  ],
  props: [],
  doors: [
    {
      x: 6,
      y: 8,
      targetRoomId: 'exterior',
      targetX: 8,
      targetY: 16,
      label: { en: 'Exit to Snowdrift Square', es: 'Salir a la Plaza', pt: 'Sair para a Praça' },
    },
  ],
  npcs: [
    {
      id: 'sd_innkeeper',
      name: { en: 'Mead-Keeper Bjorn', es: 'Tabernero Bjorn', pt: 'Taberneiro Bjorn' },
      x: 6,
      y: 2,
      spriteKey: 'npc_innkeeper',
      color: '#f59e0b',
      icon: '🍺',
      portraitUrl: './portraits/bram.jpg',
      dialogue: {
        en: 'Spiced honey-mead on the house for the Dawnblade Company! Push Kael’s golems off our mountain!',
        es: '¡Hidromiel especiado gratis para la Compañía del Alba! ¡Expulsad a los gólems de Kael de nuestra montaña!',
        pt: 'Hidromel temperado por conta da casa para a Companhia da Aurora! Expulsem os golens de Kael da nossa montanha!',
      },
    },
    {
      id: 'sd_bard',
      name: { en: 'Skald Halvor', es: 'Escaldo Halvor', pt: 'Escaldo Halvor' },
      x: 9,
      y: 5,
      spriteKey: 'npc_bard',
      color: '#a855f7',
      icon: '🎵',
      portraitUrl: './portraits/rowan.jpg',
      dialogue: {
        en: 'Lyra’s blade dances faster than the northern wind. With her beside Kaelen, no frost fortress can stand!',
        es: 'La espada de Lyra danza más rápido que el viento del norte. ¡Con ella junto a Kaelen, ninguna fortaleza resistirá!',
        pt: 'A lâmina de Lyra dança mais rápido que o vento norte. Com ela ao lado de Kaelen, nenhuma fortaleza de gelo resistirá!',
      },
    },
  ],
  inspectables: [],
  companionSpots: [],
};

const SNOWDRIFT_COTTAGE: LivingTownRoomDef = {
  id: 'cottage',
  name: { en: 'Elder Freya’s Cottage', es: 'Cabaña de Freya', pt: 'Cabana da Anciã Freya' },
  isInterior: true,
  backdropColor: '#1b1410',
  tileOverrides: ALPINE_INTERIOR_TILES,
  grid: [
    '###########',
    '#ooooooooo#',
    '#ooooooooo#',
    '#ooooooooo#',
    '#ooooooooo#',
    '#ooooooooo#',
    '#ooooooooo#',
    '#ooooDoooo#',
    '###########',
  ],
  props: [],
  doors: [
    {
      x: 5,
      y: 7,
      targetRoomId: 'exterior',
      targetX: 14,
      targetY: 8,
      label: { en: 'Exit to Snowdrift Village', es: 'Salir a Aldea Snowdrift', pt: 'Sair para Vila Snowdrift' },
    },
  ],
  npcs: [
    {
      id: 'sd_child',
      name: { en: 'Young Astrid', es: 'Pequeña Astrid', pt: 'Pequena Astrid' },
      x: 5,
      y: 3,
      spriteKey: 'npc_child',
      color: '#38bdf8',
      icon: '🧣',
      portraitUrl: './portraits/kaelen.jpg',
      dialogue: {
        en: 'Are you really the Dawnblade heroes? When I grow up, I’m gonna swing a sword just like Lyra!',
        es: '¿De verdad sois los héroes de la Hoja del Alba? ¡Cuando crezca usaré una espada igual que Lyra!',
        pt: 'Vocês são mesmo os heróis da Lâmina da Aurora? Quando eu crescer, vou lutar com espada igual à Lyra!',
      },
    },
  ],
  inspectables: [],
  companionSpots: [],
};

const SNOWDRIFT_FORGE: LivingTownRoomDef = {
  id: 'forge',
  name: { en: 'Frost-Smith Forge', es: 'Forja de Escarcha', pt: 'Forja de Geada' },
  isInterior: true,
  backdropColor: '#1b1410',
  tileOverrides: ALPINE_INTERIOR_TILES,
  grid: [
    '###########',
    '#ooooooooo#',
    '#ooooooooo#',
    '#ooooooooo#',
    '#ooooooooo#',
    '#ooooooooo#',
    '#ooooooooo#',
    '#ooooDoooo#',
    '###########',
  ],
  props: [],
  doors: [
    {
      x: 5,
      y: 7,
      targetRoomId: 'exterior',
      targetX: 28,
      targetY: 16,
      label: { en: 'Exit to Snowdrift Village', es: 'Salir a Aldea Snowdrift', pt: 'Sair para Vila Snowdrift' },
    },
  ],
  npcs: [
    {
      id: 'sd_apprentice',
      name: { en: 'Forge Apprentice', es: 'Aprendiz de Forja', pt: 'Aprendiz da Forja' },
      x: 3,
      y: 3,
      spriteKey: 'npc_blacksmith',
      color: '#f97316',
      icon: '🔥',
      portraitUrl: './portraits/bram.jpg',
      dialogue: {
        en: 'Master Tor brewed a warm glacier-iron tonic by the hearth — take a sip to fortify your stamina for the pass!',
        es: 'El Maestro Tor preparó un tónico cálido junto a la fragua — ¡toma un sorbo para fortalecer tu resistencia!',
        pt: 'Mestre Tor preparou um tônico quente junto à fornalha — beba um gole para fortalecer seu vigor no passo!',
      },
    },
  ],
  inspectables: [
    {
      id: 'sd_forge_tonic',
      x: 7,
      y: 3,
      icon: '✨',
      title: { en: 'Hearth-Tempered Tonic', es: 'Tónico del Hogar', pt: 'Tônico da Fornalha' },
      text: {
        en: 'Warm mountain herbs and frost-forged vitality steel Kaelen’s endurance against the blizzard!',
        es: '¡Hierbas cálidas de montaña fortalecen la resistencia de Kaelen contra la ventisca!',
        pt: 'Ervas quentes da montanha fortalecem a resistência de Kaelen contra a nevasca!',
      },
      blessing: {
        id: 'blessing_snowdrift_hp',
        stat: 'maxHp',
        amount: 3,
        banner: {
          en: '✨ Frost-Forged Vigor: Kaelen gained +3 Max HP!',
          es: '✨ Vigor Glacial: ¡Kaelen ganó +3 PV Máx!',
          pt: '✨ Vigor Glacial: Kaelen ganhou +3 PV Máx!',
        },
      },
    },
  ],
  companionSpots: [],
};

export const SNOWDRIFT_LIVING_TOWN: LivingTileTownDef = {
  townId: 'snowdrift',
  title: {
    en: 'Snowdrift Village',
    es: 'Aldea Snowdrift',
    pt: 'Vila Snowdrift',
  },
  defaultRoomId: 'exterior',
  spawn: { x: 17, y: 15 },
  rooms: {
    exterior: SNOWDRIFT_EXTERIOR,
    chapel: SNOWDRIFT_CHAPEL,
    hall: SNOWDRIFT_HALL,
    cottage: SNOWDRIFT_COTTAGE,
    forge: SNOWDRIFT_FORGE,
  },
};
