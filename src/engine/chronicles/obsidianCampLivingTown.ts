import type { LivingTileTownDef, LivingTownRoomDef } from '@/engine/chronicles/timbermillLivingTown';

// ============================================================================
// OBSIDIAN SIEGE CAMP — ACT V FINAL ASSAULT STAGING (36×26 + 4 INTERIORS)
// ============================================================================

const OBSIDIAN_EXTERIOR_TILES: Partial<Record<string, string>> = {
  '.': './chronicles/tiles/obsidian/plains.png',
  '=': './chronicles/tiles/town/obsidian_cobble.png',
  r: './chronicles/tiles/town/obsidian_road.png',
  E: './chronicles/tiles/town/obsidian_road.png',
  D: './chronicles/tiles/town/obsidian_cobble.png',
  W: './chronicles/tiles/town/obsidian_cobble.png',
  F: './chronicles/tiles/town/obsidian_cobble.png',
  T: './chronicles/tiles/obsidian/hill.png',
  '#': './chronicles/tiles/obsidian/wall.png',
  w: './chronicles/tiles/obsidian/wall.png',
  '~': './chronicles/tiles/obsidian/water.png',
  B: './chronicles/tiles/bridge.png',
};

const OBSIDIAN_INTERIOR_TILES: Partial<Record<string, string>> = {
  '#': './chronicles/tiles/town/obsidian_wall.png',
  o: './chronicles/tiles/town/obsidian_floor.png',
  m: './chronicles/tiles/town/obsidian_floor.png',
  D: './chronicles/tiles/town/obsidian_floor.png',
  S: './chronicles/tiles/shrine.png',
};

const OBSIDIAN_EXTERIOR: LivingTownRoomDef = {
  id: 'exterior',
  name: {
    en: 'Obsidian Siege Camp',
    es: 'Campamento Obsidiana',
    pt: 'Acampamento Obsidiana',
  },
  isInterior: false,
  waterStyle: 'lava',
  backdropColor: '#140c0c',
  tileOverrides: OBSIDIAN_EXTERIOR_TILES,
  exitBanner: {
    x: 17.5,
    y: 24.7,
    label: {
      en: '🗺 Siege Gate → Obsidian Citadel',
      es: '🗺 Puerta de Asedio → Ciudadela Obsidiana',
      pt: '🗺 Portão de Cerco → Cidadela Obsidiana',
    },
  },
  // 36 columns × 26 rows:
  // - West & East rims: Glowing volcanic lava rivers (~) framing the fortified basalt plateau
  // - North (cols 6–28, rows 2–9): Fortified Command Bastion (door 10,7), Field Chapel Tent (door 18,7), Siege Watchtower (door 26,7)
  // - Center (cols 8–27, rows 10–18): Basalt Siege Courtyard, Campfire (17,13), Sun War-Monument (17,10), Dawnblade War Tent (24,15)
  // - West-South (cols 7–13, rows 12–17): Siege Armory Shed (door 9,15), Weapon Racks, Siege Ballistae
  grid: [
    '####################################', // 0
    '##~~~..........................~~~##', // 1
    '#~~~~......==============......~~~~#', // 2
    '#~~~~....==================....~~~~#', // 3
    '#~~~.....==================.....~~~#', // 4
    '#~~~.....==================.....~~~#', // 5
    '#~~~.....==================.....~~~#', // 6
    '#~~~.....==================.....~~~#', // 7
    '#~~~.....========rr========.....~~~#', // 8
    '#~~~....=========rr=========....~~~#', // 9
    '#~~~....=========rr=========....~~~#', // 10
    '#~~~....=========rr=========....~~~#', // 11
    '#~~~....=========rr=========....~~~#', // 12
    '#~~~....=========Fr=========....~~~#', // 13
    '#~~~....=====rrrrrrrrrr=====....~~~#', // 14
    '#~~~....=====r========r=W===....~~~#', // 15
    '#~~~....=====r========r=====....~~~#', // 16
    '#~~~....=====r========r=====....~~~#', // 17
    '#~~~....=====rrrrrr=========....~~~#', // 18
    '#~~~~...........rr.............~~~~#', // 19
    '#~~~~...........rr.............~~~~#', // 20
    '#~~~~~..........rr............~~~~~#', // 21
    '#~~~~~..........rr............~~~~~#', // 22
    '#~~~~~~.........rr...........~~~~~~#', // 23
    '#~~~~~~.........rr...........~~~~~~#', // 24
    '################EE##################', // 25
  ],
  props: [
    // Fortified Command Bastion Keep (door directly at 10,7)
    {
      id: 'ob_bastion_ext',
      spriteUrl: './chronicles/tiles/town/building_siege_bastion.png',
      x: 7.8,
      y: 3.0,
      tileW: 4.5,
      tileH: 4.6,
      solidRect: { x: 8, y: 4, w: 4, h: 4 },
      lanternGlow: true,
    },
    // White-and-Gold Military Field Chapel Tent (door directly at 18,7)
    {
      id: 'ob_chapel_ext',
      spriteUrl: './chronicles/tiles/town/building_field_chapel.png',
      x: 15.8,
      y: 3.0,
      tileW: 4.6,
      tileH: 4.4,
      solidRect: { x: 16, y: 4, w: 4, h: 4 },
      lanternGlow: true,
    },
    // Iron-Plated Siege Watchtower (door directly at 25,7)
    {
      id: 'ob_tower_ext',
      spriteUrl: './chronicles/tiles/town/building_siege_tower.png',
      x: 24.0,
      y: 2.6,
      tileW: 2.8,
      tileH: 4.6,
      solidRect: { x: 24, y: 5, w: 2, h: 3 },
      lanternGlow: true,
    },
    // Timber-and-Steel Siege Armory Shed (door directly at 9,15)
    {
      id: 'ob_armory_ext',
      spriteUrl: './chronicles/tiles/town/building_siege_armory.png',
      x: 7.2,
      y: 11.4,
      tileW: 4.6,
      tileH: 4.2,
      solidRect: { x: 8, y: 12, w: 4, h: 4 },
    },
    // Sun War-Monument Stone (+1 ATK blessing right beside it)
    {
      id: 'ob_monument_prop',
      spriteUrl: './chronicles/tiles/town/prop_war_monument.png',
      x: 20.5,
      y: 9.2,
      tileW: 2.0,
      tileH: 2.6,
      solidRect: { x: 21, y: 10, w: 1, h: 2 },
      lanternGlow: true,
    },
    // Siege Ballistae flanking the southern gate road
    {
      id: 'ob_ballista_west',
      spriteUrl: './chronicles/tiles/town/prop_ballista.png',
      x: 10.5,
      y: 19.6,
      tileW: 3.2,
      tileH: 2.8,
      solidRect: { x: 11, y: 20, w: 3, h: 2 },
    },
    {
      id: 'ob_ballista_east',
      spriteUrl: './chronicles/tiles/town/prop_ballista.png',
      x: 21.5,
      y: 19.6,
      tileW: 3.2,
      tileH: 2.8,
      solidRect: { x: 22, y: 20, w: 3, h: 2 },
    },
    // Dawnblade Weapon Racks & Volcanic Braziers
    {
      id: 'ob_rack_1',
      spriteUrl: './chronicles/tiles/town/prop_weapon_rack.png',
      x: 13.0,
      y: 11.4,
      tileW: 2.2,
      tileH: 2.4,
      solidRect: { x: 13, y: 12, w: 2, h: 1 },
    },
    {
      id: 'ob_brazier_1',
      spriteUrl: './chronicles/tiles/town/prop_obsidian_brazier.png',
      x: 14.2,
      y: 19.0,
      tileW: 1.2,
      tileH: 2.2,
      solidRect: { x: 14, y: 20, w: 1, h: 1 },
      lanternGlow: true,
    },
    {
      id: 'ob_brazier_2',
      spriteUrl: './chronicles/tiles/town/prop_obsidian_brazier.png',
      x: 19.8,
      y: 19.0,
      tileW: 1.2,
      tileH: 2.2,
      solidRect: { x: 20, y: 20, w: 1, h: 1 },
      lanternGlow: true,
    },
  ],
  doors: [
    {
      x: 10,
      y: 7,
      targetRoomId: 'bastion',
      targetX: 6,
      targetY: 8,
      label: { en: 'Command Bastion', es: 'Bastión de Mando', pt: 'Bastião de Comando' },
    },
    {
      x: 18,
      y: 7,
      targetRoomId: 'chapel',
      targetX: 6,
      targetY: 8,
      label: { en: 'Field Sun Chapel', es: 'Capilla de Campaña', pt: 'Capela de Campanha' },
    },
    {
      x: 25,
      y: 7,
      targetRoomId: 'tower',
      targetX: 5,
      targetY: 7,
      label: { en: 'Obsidian Watchtower', es: 'Torre de Asedio', pt: 'Torre de Cerco' },
    },
    {
      x: 9,
      y: 15,
      targetRoomId: 'armory',
      targetX: 5,
      targetY: 7,
      label: { en: 'Siege Armory', es: 'Armería de Asedio', pt: 'Arsenal de Cerco' },
    },
  ],
  npcs: [
    {
      id: 'ob_quartermaster',
      name: { en: 'Quartermaster Vance', es: 'Intendente Vance', pt: 'Intendente Vance' },
      x: 17,
      y: 10,
      spriteKey: 'npc_quartermaster',
      color: '#ef4444',
      icon: '📋',
      portraitUrl: './portraits/warden.jpg',
      dialogue: {
        en: 'Malakor’s Obsidian Citadel looms just beyond the south gate, Commander. Promote your vanguard at the Field Chapel and check the Siege Armory before the final push!',
        es: 'La Ciudadela Obsidiana de Malakor se alza tras la puerta sur, Comandante. ¡Asciende a tu vanguardia en la Capilla de Campaña antes del asalto final!',
        pt: 'A Cidadela Obsidiana de Malakor se ergue logo após o portão sul, Comandante. Promova sua vanguarda na Capela de Campanha antes do ataque final!',
      },
      afterBattle: 25,
      afterDialogue: {
        en: 'Emperor Malakor has fallen and Solaria is free! The Dawnblade Company’s banner will fly over these ashes for a thousand years!',
        es: '¡El Emperador Malakor ha caído y Solaria es libre! ¡El estandarte de la Compañía del Alba ondeará por mil años!',
        pt: 'O Imperador Malakor caiu e Solaria está livre! O estandarte da Companhia da Aurora tremulará por mil anos!',
      },
      patrol: [
        { x: 17, y: 10 },
        { x: 19, y: 10 },
        { x: 19, y: 11 },
        { x: 17, y: 11 },
      ],
    },
    {
      id: 'ob_captain',
      name: { en: 'Siege Captain Dorel', es: 'Capitán Dorel', pt: 'Capitão Dorel' },
      x: 23,
      y: 16,
      spriteKey: 'npc_captain',
      color: '#3b82f6',
      icon: '⚔️',
      portraitUrl: './portraits/warden.jpg',
      dialogue: {
        en: 'Ballistae are strung and the War Tent maps are laid out. Give the word and we march straight into the Citadel throne room!',
        es: 'Las balistas están tensadas y los mapas listos en la Tienda de Guerra. ¡Da la orden y marchamos al salón del trono!',
        pt: 'As balistas estão armadas e os mapas prontos na Tenda de Guerra. Dê a ordem e marcharemos direto para a sala do trono!',
      },
    },
    {
      id: 'ob_guard',
      name: { en: 'Vanguard Sentinel', es: 'Centinela de Vanguardia', pt: 'Sentinela da Vanguarda' },
      x: 15,
      y: 18,
      spriteKey: 'npc_guard',
      color: '#f59e0b',
      icon: '🛡️',
      portraitUrl: './portraits/kaelen.jpg',
      dialogue: {
        en: 'Volcanic heat rises off the lava chasm, yet not a single soldier has wavered. Everyone believes in the Dawnblade.',
        es: 'El calor volcánico sube de la grieta de lava, pero ningún soldado ha vacilado. Todos creen en la Hoja del Alba.',
        pt: 'O calor vulcânico sobe da fenda de lava, mas nenhum soldado recuou. Todos acreditam na Lâmina da Aurora.',
      },
    },
  ],
  inspectables: [
    {
      id: 'ob_monument_blessing',
      x: 20,
      y: 11,
      icon: '✨',
      title: { en: 'Dawnblade War-Monument', es: 'Monumento del Alba', pt: 'Monumento da Aurora' },
      text: {
        en: 'Kaelen lays a hand upon the sun-inlaid basalt stone carved by fallen Solarian knights — fierce resolve surges through his blade!',
        es: '¡Kaelen apoya la mano en la piedra de basalto grabada con el sol — una feroz determinación recorre su espada!',
        pt: 'Kaelen pousa a mão na pedra de basalto gravada com o sol — uma determinação feroz percorre sua lâmina!',
      },
      blessing: {
        id: 'blessing_obsidian_atk',
        stat: 'atk',
        amount: 1,
        banner: {
          en: '✨ Vanguard Resolve: Kaelen gained +1 ATK!',
          es: '✨ Determinación de Vanguardia: ¡Kaelen ganó +1 ATQ!',
          pt: '✨ Determinação da Vanguarda: Kaelen ganhou +1 ATQ!',
        },
      },
    },
  ],
  companionSpots: [
    { x: 14, y: 14 },
    { x: 19, y: 14 },
    { x: 14, y: 17 },
    { x: 19, y: 17 },
    { x: 13, y: 9 },
    { x: 22, y: 12 },
    { x: 16, y: 20 },
    { x: 23, y: 9 },
  ],
};

const OBSIDIAN_CHAPEL: LivingTownRoomDef = {
  id: 'chapel',
  name: { en: 'Field Sun Chapel', es: 'Capilla de Campaña', pt: 'Capela de Campanha' },
  isInterior: true,
  backdropColor: '#171110',
  tileOverrides: OBSIDIAN_INTERIOR_TILES,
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
      targetX: 18,
      targetY: 8,
      label: { en: 'Exit to Siege Camp', es: 'Salir al Campamento', pt: 'Sair para o Acampamento' },
    },
  ],
  npcs: [
    {
      id: 'ob_priestess',
      name: { en: 'Battle-Chaplain Elena', es: 'Capellana Elena', pt: 'Capelã Elena' },
      x: 4,
      y: 3,
      spriteKey: 'npc_priestess',
      color: '#fbbf24',
      icon: '☀️',
      portraitUrl: './portraits/sera.jpg',
      dialogue: {
        en: 'Before the final assault on Malakor, let every hero receive their highest Promotion at the Sanctuary Altar!',
        es: '¡Antes del asalto final contra Malakor, deja que cada héroe reciba su máximo Ascenso en el Altar!',
        pt: 'Antes do ataque final contra Malakor, deixe cada herói receber sua Promoção máxima no Altar!',
      },
    },
  ],
  inspectables: [],
  companionSpots: [],
};

const OBSIDIAN_BASTION: LivingTownRoomDef = {
  id: 'bastion',
  name: { en: 'Command Bastion', es: 'Bastión de Mando', pt: 'Bastião de Comando' },
  isInterior: true,
  backdropColor: '#120e0e',
  tileOverrides: OBSIDIAN_INTERIOR_TILES,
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
      targetX: 10,
      targetY: 8,
      label: { en: 'Exit to Siege Camp', es: 'Salir al Campamento', pt: 'Sair para o Acampamento' },
    },
  ],
  npcs: [
    {
      id: 'ob_tactician',
      name: { en: 'War Tactician', es: 'Estratega de Guerra', pt: 'Estrategista de Guerra' },
      x: 6,
      y: 3,
      spriteKey: 'npc_scholar',
      color: '#60a5fa',
      icon: '📜',
      portraitUrl: './portraits/sage.jpg',
      dialogue: {
        en: 'Obsidian Citadel’s throne room is guarded by elite Shadow Knights and Flame Mages. Spread your formation against AoE spells!',
        es: 'El salón del trono está protegido por Caballeros Sombríos y Magos de Llama. ¡Separa tu formación contra hechizos en área!',
        pt: 'A sala do trono é guardada por Cavaleiros Sombrios e Magos de Chama. Espalhe sua formação contra magias em área!',
      },
    },
  ],
  inspectables: [],
  companionSpots: [],
};

const OBSIDIAN_ARMORY: LivingTownRoomDef = {
  id: 'armory',
  name: { en: 'Siege Armory', es: 'Armería de Asedio', pt: 'Arsenal de Cerco' },
  isInterior: true,
  backdropColor: '#140f0e',
  tileOverrides: OBSIDIAN_INTERIOR_TILES,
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
  props: [
    {
      id: 'ob_armory_rack',
      spriteUrl: './chronicles/tiles/town/prop_weapon_rack.png',
      x: 2,
      y: 1.5,
      tileW: 2.2,
      tileH: 2.4,
      solidRect: { x: 2, y: 2, w: 2, h: 2 },
    },
  ],
  doors: [
    {
      x: 5,
      y: 7,
      targetRoomId: 'exterior',
      targetX: 9,
      targetY: 16,
      label: { en: 'Exit to Siege Camp', es: 'Salir al Campamento', pt: 'Sair para o Acampamento' },
    },
  ],
  npcs: [
    {
      id: 'ob_smith',
      name: { en: 'Armorer Gareth', es: 'Armero Gareth', pt: 'Armeiro Gareth' },
      x: 5,
      y: 2,
      spriteKey: 'npc_blacksmith',
      color: '#f97316',
      icon: '🛡️',
      portraitUrl: './portraits/bram.jpg',
      dialogue: {
        en: 'I reinforced a set of basalt-plated pauldrons on the east rack — strap them on before facing Malakor’s wrath!',
        es: '¡Reforcé unas hombreras de basalto en el estante este — póntelas antes de enfrentar la ira de Malakor!',
        pt: 'Reforcei ombreiras de basalto no suporte leste — equipe-as antes de enfrentar a fúria de Malakor!',
      },
    },
  ],
  inspectables: [
    {
      id: 'ob_armory_plate',
      x: 8,
      y: 3,
      icon: '✨',
      title: { en: 'Siege-Forged Pauldrons', es: 'Hombreras de Asedio', pt: 'Ombreiras de Cerco' },
      text: {
        en: 'Kaelen clasps the fire-quenched steel pauldrons onto his armor, ready for the Citadel’s fiercest blows!',
        es: '¡Kaelen ajusta las hombreras de acero templado al fuego, listo para los golpes más duros de la Ciudadela!',
        pt: 'Kaelen ajusta as ombreiras de aço temperado no fogo, pronto para os golpes mais duros da Cidadela!',
      },
      blessing: {
        id: 'blessing_obsidian_def',
        stat: 'def',
        amount: 1,
        banner: {
          en: '✨ Siege Plate: Kaelen gained +1 DEF!',
          es: '✨ Armadura de Asedio: ¡Kaelen ganó +1 DEF!',
          pt: '✨ Armadura de Cerco: Kaelen ganhou +1 DEF!',
        },
      },
    },
  ],
  companionSpots: [],
};

const OBSIDIAN_TOWER: LivingTownRoomDef = {
  id: 'tower',
  name: { en: 'Obsidian Watchtower', es: 'Torre de Asedio', pt: 'Torre de Cerco' },
  isInterior: true,
  backdropColor: '#120e0e',
  tileOverrides: OBSIDIAN_INTERIOR_TILES,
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
      targetX: 25,
      targetY: 8,
      label: { en: 'Exit to Siege Camp', es: 'Salir al Campamento', pt: 'Sair para o Acampamento' },
    },
  ],
  npcs: [
    {
      id: 'ob_lookout',
      name: { en: 'Tower Lookout', es: 'Vigía de la Torre', pt: 'Vigia da Torre' },
      x: 5,
      y: 2,
      spriteKey: 'npc_guard',
      color: '#ef4444',
      icon: '🔭',
      portraitUrl: './portraits/rowan.jpg',
      dialogue: {
        en: 'From up here you can see the crimson beacon atop Obsidian Citadel. Our signal fires are lit — the whole realm is watching!',
        es: 'Desde aquí se ve la baliza carmesí sobre la Ciudadela Obsidiana. ¡Nuestras hogueras arden — todo el reino nos observa!',
        pt: 'Daqui de cima vê-se o farol carmesim sobre a Cidadela Obsidiana. Nossas fogueiras estão acesas — todo o reino está olhando!',
      },
    },
  ],
  inspectables: [],
  companionSpots: [],
};

export const OBSIDIAN_CAMP_LIVING_TOWN: LivingTileTownDef = {
  townId: 'obsidian_camp',
  title: {
    en: 'Obsidian Siege Camp',
    es: 'Campamento Obsidiana',
    pt: 'Acampamento Obsidiana',
  },
  defaultRoomId: 'exterior',
  spawn: { x: 17, y: 15 },
  rooms: {
    exterior: OBSIDIAN_EXTERIOR,
    chapel: OBSIDIAN_CHAPEL,
    bastion: OBSIDIAN_BASTION,
    armory: OBSIDIAN_ARMORY,
    tower: OBSIDIAN_TOWER,
  },
};
