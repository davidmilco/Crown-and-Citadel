import type { LivingTileTownDef, LivingTownRoomDef } from '@/engine/chronicles/timbermillLivingTown';

// ============================================================================
// DUSTWATER OASIS — ACT III LIVING DESERT CARAVAN HUB (36×26 + 4 INTERIORS)
// ============================================================================

const DESERT_EXTERIOR_TILES: Partial<Record<string, string>> = {
  '.': './chronicles/tiles/canyon/plains.png',
  '=': './chronicles/tiles/town/desert_cobble.png',
  r: './chronicles/tiles/town/desert_mosaic.png',
  E: './chronicles/tiles/town/desert_mosaic.png',
  D: './chronicles/tiles/town/desert_cobble.png',
  W: './chronicles/tiles/town/desert_cobble.png',
  F: './chronicles/tiles/town/desert_cobble.png',
  T: './chronicles/tiles/canyon/woods.png',
  P: './chronicles/tiles/coast/woods.png',
  '#': './chronicles/tiles/canyon/wall.png',
  w: './chronicles/tiles/canyon/wall.png',
  '~': './chronicles/tiles/coast/water.png',
  B: './chronicles/tiles/bridge.png',
};

const DESERT_INTERIOR_TILES: Partial<Record<string, string>> = {
  '#': './chronicles/tiles/town/desert_wall.png',
  o: './chronicles/tiles/town/desert_floor.png',
  m: './chronicles/tiles/town/desert_floor.png',
  D: './chronicles/tiles/town/desert_floor.png',
  S: './chronicles/tiles/shrine.png',
};

const DUSTWATER_EXTERIOR: LivingTownRoomDef = {
  id: 'exterior',
  name: {
    en: 'Dustwater Oasis',
    es: 'Oasis de Dustwater',
    pt: 'Oásis Dustwater',
  },
  isInterior: false,
  waterStyle: 'oasis',
  backdropColor: '#2d1c10',
  tileOverrides: DESERT_EXTERIOR_TILES,
  exitBanner: {
    x: 17.5,
    y: 24.7,
    label: {
      en: '🗺 South Caravan Gate → Redrock Canyons',
      es: '🗺 Puerta Caravana → Cañones Roca Roja',
      pt: '🗺 Portão Caravana → Cânions Pedra Vermelha',
    },
  },
  // 36 columns × 26 rows:
  // - Northwest (cols 2–13, rows 2–9): Sun-Sanctuary Dome Chapel (door 7,7) & Adobe Cottage (door 14,7)
  // - Northeast (cols 20–33, rows 2–10): Ancient Ruin Obelisk Glade (Elder Aldric at 27,6; Star-Iron Whetstone at 30,6)
  // - Center (cols 10–25, rows 10–18): Sandstone Oasis Plaza, Caravan Bazaar (door 10,14), Oasis Pool (~), Campfire (17,12)
  // - East (cols 26–33, rows 12–19): Dawnblade War Tent (29,15) & Caravan Pavilion (door 24,14)
  // - South (rows 19–25): Oasis Palms, Caravan Wagon Yard & Southern Caravan Gate (cols 16–19, row 25)
  grid: [
    '####################################', // 0
    '##....PP....................PP....##', // 1
    '#..P........========........P......#', // 2
    '#......==================..........#', // 3
    '#......==================....==....#', // 4
    '#......==================...====...#', // 5
    '#......==================...====...#', // 6
    '#......==================..======..#', // 7
    '#......========rr========..======..#', // 8
    '#....==========rr==========..rr....#', // 9
    '#...===========rr===========.rr....#', // 10
    '#...===========rr===========.rr....#', // 11
    '#...===========Fr===========.rr....#', // 12
    '#...======rrrrrrrrrrrr======.rr....#', // 13
    '#...======r==========r======.rr....#', // 14
    '#...======r==~~~~~~==r======W==....#', // 15
    '#...======r==~~~~~~==r=========....#', // 16
    '#...======r==~~~~~~==r=========....#', // 17
    '#...======r==========r=========....#', // 18
    '#...PP====rrrrrBBrrrrr====PP.......#', // 19
    '#.........=====rr=====.............#', // 20
    '#...P..........rr..........P.......#', // 21
    '#..............rr..................#', // 22
    '#..P...........rr..............P...#', // 23
    '#..............rr..................#', // 24
    '###############EE###################', // 25
  ],
  props: [
    // Desert Sun-Sanctuary Chapel (door directly at 8,7)
    {
      id: 'dw_chapel_ext',
      spriteUrl: './chronicles/tiles/town/building_desert_chapel.png',
      x: 6,
      y: 3,
      tileW: 4.4,
      tileH: 4.5,
      solidRect: { x: 6, y: 4, w: 4, h: 4 },
      lanternGlow: true,
    },
    // Adobe Cottage (door directly at 14,7)
    {
      id: 'dw_cottage_ext',
      spriteUrl: './chronicles/tiles/town/building_desert_cottage.png',
      x: 12.5,
      y: 3.3,
      tileW: 3.8,
      tileH: 4.0,
      solidRect: { x: 13, y: 4, w: 3, h: 4 },
    },
    // Caravan Bazaar Hall (door directly at 7,15)
    {
      id: 'dw_bazaar_ext',
      spriteUrl: './chronicles/tiles/town/building_desert_bazaar.png',
      x: 4.5,
      y: 11.2,
      tileW: 4.8,
      tileH: 4.2,
      solidRect: { x: 5, y: 12, w: 4, h: 4 },
      lanternGlow: true,
    },
    // Ornate Oasis Silk Pavilion (door directly at 23,14)
    {
      id: 'dw_pavilion_ext',
      spriteUrl: './chronicles/tiles/town/building_desert_pavilion.png',
      x: 21.2,
      y: 10.3,
      tileW: 4.4,
      tileH: 4.0,
      solidRect: { x: 22, y: 11, w: 3, h: 4 },
      lanternGlow: true,
    },
    // Ancient Runed Sandstone Obelisk (NE ruins — Elder Aldric studies here!)
    {
      id: 'dw_obelisk_prop',
      spriteUrl: './chronicles/tiles/town/prop_desert_obelisk.png',
      x: 28.2,
      y: 2.2,
      tileW: 2.0,
      tileH: 3.6,
      solidRect: { x: 29, y: 4, w: 1, h: 2 },
      lanternGlow: true,
    },
    // Glowing Star-Iron Whetstone Pedestal (+1 ATK blessing right beside it)
    {
      id: 'dw_whetstone_prop',
      spriteUrl: './chronicles/tiles/town/prop_star_whetstone.png',
      x: 31.0,
      y: 5.0,
      tileW: 1.8,
      tileH: 2.4,
      solidRect: { x: 31, y: 6, w: 1, h: 1 },
      lanternGlow: true,
    },
    // Desert Merchant Caravan Wagon (South-West plaza)
    {
      id: 'dw_wagon_prop',
      spriteUrl: './chronicles/tiles/town/prop_caravan_wagon.png',
      x: 5.5,
      y: 19.8,
      tileW: 3.4,
      tileH: 3.0,
      solidRect: { x: 6, y: 21, w: 3, h: 2 },
    },
    // Carved Sandstone Well (South-East plaza)
    {
      id: 'dw_well_prop',
      spriteUrl: './chronicles/tiles/town/prop_desert_well.png',
      x: 25.0,
      y: 20.0,
      tileW: 2.0,
      tileH: 2.5,
      solidRect: { x: 25, y: 21, w: 2, h: 1 },
    },
  ],
  doors: [
    {
      x: 8,
      y: 7,
      targetRoomId: 'chapel',
      targetX: 6,
      targetY: 8,
      label: { en: 'Oasis Sun Chapel', es: 'Capilla Solar del Oasis', pt: 'Capela Solar do Oásis' },
    },
    {
      x: 14,
      y: 7,
      targetRoomId: 'cottage',
      targetX: 5,
      targetY: 7,
      label: { en: 'Adobe Cottage', es: 'Casa de Adobe', pt: 'Casa de Adobe' },
    },
    {
      x: 7,
      y: 15,
      targetRoomId: 'bazaar',
      targetX: 6,
      targetY: 8,
      label: { en: 'Caravan Bazaar', es: 'Bazar de Caravanas', pt: 'Bazar de Caravanas' },
    },
    {
      x: 23,
      y: 14,
      targetRoomId: 'pavilion',
      targetX: 5,
      targetY: 7,
      label: { en: 'Oasis Silk Pavilion', es: 'Pabellón del Oasis', pt: 'Pavilhão do Oásis' },
    },
  ],
  questAnchors: {
    recruit_aldric: { x: 28, y: 6 },
  },
  npcs: [
    {
      id: 'dw_tariq',
      name: { en: 'Caravan Master Tariq', es: 'Maestro de Caravana Tariq', pt: 'Mestre de Caravana Tariq' },
      x: 17,
      y: 10,
      spriteKey: 'npc_caravan_master',
      color: '#f59e0b',
      icon: '👳',
      portraitUrl: './portraits/merchant.jpg',
      dialogue: {
        en: 'Welcome to Dustwater Oasis, Commander! Step into the Sun Chapel to promote your veterans, or browse the Caravan Bazaar before braving Redrock Canyon.',
        es: '¡Bienvenido al Oasis de Dustwater, Comandante! Entra a la Capilla Solar para ascender a tus veteranos, o visita el Bazar antes de cruzar el Cañón Roca Roja.',
        pt: 'Bem-vindo ao Oásis Dustwater, Comandante! Entre na Capela Solar para promover seus veteranos ou visite o Bazar antes de encarar o Cânion Pedra Vermelha.',
      },
      questHintId: 'recruit_aldric',
      questHintDialogue: {
        en: 'Elder Aldric is studying the Ancient Runed Obelisk up in the northeast ruins! Speak with him before marching onto the Redrock Trail.',
        es: '¡El Sabio Aldric está estudiando el Obelisco Antiguo en las ruinas del noreste! Habla con él antes de marchar hacia el Sendero Roca Roja.',
        pt: 'O Ancião Aldric está estudando o Obelisco Antigo nas ruínas a nordeste! Fale com ele antes de marchar pela Trilha Pedra Vermelha.',
      },
      afterBattle: 15,
      afterDialogue: {
        en: 'Warden Garrick yielded the Canyon Gate! The northern road up into the Frostpeak Alps is open at last!',
        es: '¡El Guardián Garrick cedió la Puerta del Cañón! ¡El camino al norte hacia los Alpes Picohelado está abierto!',
        pt: 'O Guardião Garrick cedeu o Portão do Cânion! A estrada norte para os Alpes Pico Gelado está aberta!',
      },
      patrol: [
        { x: 17, y: 10 },
        { x: 19, y: 10 },
        { x: 19, y: 12 },
        { x: 17, y: 11 },
      ],
    },
    {
      id: 'dw_nomad',
      name: { en: 'Nomad Scholar Zoya', es: 'Erudita Nómada Zoya', pt: 'Estudiosa Nômade Zoya' },
      x: 27,
      y: 8,
      spriteKey: 'npc_nomad_scholar',
      color: '#06b6d4',
      icon: '🔭',
      portraitUrl: './portraits/sage.jpg',
      dialogue: {
        en: 'The runes on this obelisk predate Solaria itself. They tell of star-iron meteors buried deep beneath Redrock Canyon.',
        es: 'Las runas de este obelisco son más antiguas que Solaria. Hablan de meteoritos de hierro estelar enterrados bajo el Cañón Roca Roja.',
        pt: 'As runas deste obelisco são mais antigas que a própria Solaria. Falam de meteoritos de ferro estelar enterrados sob o Cânion Pedra Vermelha.',
      },
    },
    {
      id: 'dw_miner',
      name: { en: 'Freed Miner Dax', es: 'Minero Libre Dax', pt: 'Mineiro Livre Dax' },
      x: 11,
      y: 18,
      spriteKey: 'npc_blacksmith',
      color: '#d97706',
      icon: '⛏️',
      portraitUrl: './portraits/bram.jpg',
      dialogue: {
        en: 'Ironhold is hauling star-iron out of Ironvein Mine day and night. Warden Garrick holds the canyon gate with iron discipline.',
        es: 'Ironhold saca hierro estelar de la Mina Vetahierro día y noche. El Guardián Garrick defiende la puerta del cañón con mano de hierro.',
        pt: 'Ironhold extrai ferro estelar da Mina Veio de Ferro dia e noite. O Guardião Garrick guarda o portão do cânion com punho de ferro.',
      },
    },
    {
      id: 'dw_guard',
      name: { en: 'Oasis Watchman', es: 'Vigilante del Oasis', pt: 'Guarda do Oásis' },
      x: 26,
      y: 16,
      spriteKey: 'npc_guard',
      color: '#3b82f6',
      icon: '🛡️',
      portraitUrl: './portraits/warden.jpg',
      dialogue: {
        en: 'Your Dawnblade War Tent is pitched right here by the east ridge. Whenever you’re ready to deploy, step inside.',
        es: 'Vuestra Tienda de Guerra del Alba está instalada junto a la cresta este. Entra cuando estés listo para desplegar.',
        pt: 'Sua Tenda de Guerra da Aurora está montada junto à crista leste. Entre quando estiver pronto para partir.',
      },
    },
  ],
  inspectables: [
    {
      id: 'dw_whetstone',
      x: 31,
      y: 7,
      icon: '✨',
      title: { en: 'Star-Iron Whetstone', es: 'Piedra de Hierro Estelar', pt: 'Pedra de Ferro Estelar' },
      text: {
        en: 'Kaelen hones the Dawnblade on a fallen shard of meteoric star-iron beside the obelisk — its edge gleams brighter than ever!',
        es: '¡Kaelen afila la Hoja del Alba en un fragmento de hierro estelar junto al obelisco — su filo brilla más que nunca!',
        pt: 'Kaelen afia a Lâmina da Aurora em um fragmento de ferro estelar junto ao obelisco — seu fio brilha mais do que nunca!',
      },
      blessing: {
        id: 'blessing_dustwater_atk',
        stat: 'atk',
        amount: 1,
        banner: {
          en: '✨ Star-Iron Honing: Kaelen gained +1 ATK!',
          es: '✨ Afilado Estelar: ¡Kaelen ganó +1 ATQ!',
          pt: '✨ Afiação Estelar: Kaelen ganhou +1 ATQ!',
        },
      },
    },
    {
      id: 'dw_well_lore',
      x: 24,
      y: 21,
      icon: '💧',
      title: { en: 'Dustwater Spring Well', es: 'Pozo del Manantial', pt: 'Poço da Nascente' },
      text: {
        en: 'Cool, sweet desert spring water drawn from fifty feet beneath the red sandstone.',
        es: 'Agua fresca y dulce extraída de cincuenta pies bajo la arenisca roja.',
        pt: 'Água fresca e doce retirada de quinze metros abaixo do arenito vermelho.',
      },
    },
  ],
  companionSpots: [
    { x: 14, y: 12 },
    { x: 19, y: 13 },
    { x: 15, y: 18 },
    { x: 20, y: 18 },
    { x: 12, y: 10 },
    { x: 24, y: 16 },
    { x: 16, y: 20 },
    { x: 21, y: 10 },
  ],
};

const DUSTWATER_CHAPEL: LivingTownRoomDef = {
  id: 'chapel',
  name: { en: 'Oasis Sun Chapel', es: 'Capilla Solar del Oasis', pt: 'Capela Solar do Oásis' },
  isInterior: true,
  backdropColor: '#1f140c',
  tileOverrides: DESERT_INTERIOR_TILES,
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
      label: { en: 'Exit to Dustwater Oasis', es: 'Salir al Oasis', pt: 'Sair para o Oásis' },
    },
  ],
  npcs: [
    {
      id: 'dw_priestess',
      name: { en: 'Sun Sister Amara', es: 'Hermana Solar Amara', pt: 'Irmã Solar Amara' },
      x: 4,
      y: 3,
      spriteKey: 'npc_priestess',
      color: '#fbbf24',
      icon: '☀️',
      portraitUrl: './portraits/sera.jpg',
      dialogue: {
        en: 'May the desert sun temper your spirit, Kaelen. Approach the Sanctuary Altar whenever a hero is ready to promote or needs revival.',
        es: 'Que el sol del desierto temple tu espíritu, Kaelen. Acércate al Altar cuando un héroe esté listo para ascender o necesite revivir.',
        pt: 'Que o sol do deserto fortaleça seu espírito, Kaelen. Aproxime-se do Altar quando um herói estiver pronto para promover ou precisar reviver.',
      },
    },
  ],
  inspectables: [],
  companionSpots: [],
};

const DUSTWATER_BAZAAR: LivingTownRoomDef = {
  id: 'bazaar',
  name: { en: 'Caravan Bazaar Hall', es: 'Bazar de Caravanas', pt: 'Bazar de Caravanas' },
  isInterior: true,
  backdropColor: '#21150c',
  tileOverrides: DESERT_INTERIOR_TILES,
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
  props: [
    {
      id: 'dw_bazaar_stall',
      spriteUrl: './chronicles/tiles/town/prop_market.png',
      x: 2,
      y: 1.5,
      tileW: 2.6,
      tileH: 2.2,
      solidRect: { x: 2, y: 2, w: 3, h: 2 },
    },
  ],
  doors: [
    {
      x: 6,
      y: 8,
      targetRoomId: 'exterior',
      targetX: 7,
      targetY: 16,
      label: { en: 'Exit to Oasis Plaza', es: 'Salir a la Plaza', pt: 'Sair para a Praça' },
    },
  ],
  npcs: [
    {
      id: 'dw_merchant_in',
      name: { en: 'Spice Trader Farid', es: 'Mercader Farid', pt: 'Mercador Farid' },
      x: 8,
      y: 3,
      spriteKey: 'npc_merchant',
      color: '#f59e0b',
      icon: '🏺',
      portraitUrl: './portraits/merchant.jpg',
      dialogue: {
        en: 'Saffron, star-glass, and canyon maps! Since Ironhold seized the mines, travelers are scarce — may the Dawnblade clear the pass!',
        es: '¡Azafrán, cristal estelar y mapas del cañón! Desde que Ironhold tomó las minas, escasean los viajeros — ¡que la Hoja del Alba despeje el paso!',
        pt: 'Açafrão, cristal estelar e mapas do cânion! Desde que Ironhold tomou as minas, os viajantes sumiram — que a Lâmina da Aurora abra a passagem!',
      },
    },
    {
      id: 'dw_bard_in',
      name: { en: 'Desert Minstrel', es: 'Trovador del Desierto', pt: 'Trovador do Deserto' },
      x: 3,
      y: 6,
      spriteKey: 'npc_bard',
      color: '#a855f7',
      icon: '🎵',
      portraitUrl: './portraits/lyra.jpg',
      dialogue: {
        en: 'I sing of Warden Garrick, the Ironhold knight who still remembers honor. Perhaps he can yet be swayed on the field!',
        es: 'Canto sobre el Guardián Garrick, el caballero de Ironhold que aún recuerda el honor. ¡Tal vez pueda cambiar de bando en batalla!',
        pt: 'Canto sobre o Guardião Garrick, o cavaleiro de Ironhold que ainda se lembra da honra. Talvez ele possa ser convencido em batalha!',
      },
    },
  ],
  inspectables: [],
  companionSpots: [],
};

const DUSTWATER_COTTAGE: LivingTownRoomDef = {
  id: 'cottage',
  name: { en: 'Adobe Cottage', es: 'Casa de Adobe', pt: 'Casa de Adobe' },
  isInterior: true,
  backdropColor: '#21150c',
  tileOverrides: DESERT_INTERIOR_TILES,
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
      label: { en: 'Exit to Dustwater Oasis', es: 'Salir al Oasis', pt: 'Sair para o Oásis' },
    },
  ],
  npcs: [
    {
      id: 'dw_villager_in',
      name: { en: 'Weaver Nadia', es: 'Tejedora Nadia', pt: 'Tecelã Nadia' },
      x: 5,
      y: 3,
      spriteKey: 'npc_villager',
      color: '#ec4899',
      icon: '🧶',
      portraitUrl: './portraits/sera.jpg',
      dialogue: {
        en: 'Thick mudbrick walls keep the desert heat outside. Rest here as long as you wish, heroes!',
        es: 'Los gruesos muros de adobe mantienen fuera el calor del desierto. ¡Descansad aquí cuanto queráis, héroes!',
        pt: 'As grossas paredes de adobe mantêm o calor do deserto lá fora. Descansem aqui o quanto quiserem, heróis!',
      },
    },
  ],
  inspectables: [],
  companionSpots: [],
};

const DUSTWATER_PAVILION: LivingTownRoomDef = {
  id: 'pavilion',
  name: { en: 'Oasis Silk Pavilion', es: 'Pabellón del Oasis', pt: 'Pavilhão do Oásis' },
  isInterior: true,
  backdropColor: '#172226',
  tileOverrides: DESERT_INTERIOR_TILES,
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
      targetX: 23,
      targetY: 15,
      label: { en: 'Exit to Oasis Plaza', es: 'Salir a la Plaza', pt: 'Sair para a Praça' },
    },
  ],
  npcs: [
    {
      id: 'dw_elder_in',
      name: { en: 'Oasis Hostess', es: 'Anfitriona del Oasis', pt: 'Anfitriã do Oásis' },
      x: 3,
      y: 3,
      spriteKey: 'npc_nomad_scholar',
      color: '#14b8a6',
      icon: '🫖',
      portraitUrl: './portraits/mona.jpg',
      dialogue: {
        en: 'Mint tea and cool shade for the Dawnblade Company! Drink from the Star-Crystal Chalice on the pillow rug to sharpen your focus.',
        es: '¡Té de menta y sombra fresca para la Compañía del Alba! Bebe del Cáliz Estelar para agudizar tu concentración.',
        pt: 'Chá de hortelã e sombra fresca para a Companhia da Aurora! Beba do Cálice Estelar para aguçar seu foco.',
      },
    },
  ],
  inspectables: [
    {
      id: 'dw_pavilion_tea',
      x: 7,
      y: 3,
      icon: '✨',
      title: { en: 'Star-Mint Elixir', es: 'Elixir de Menta Estelar', pt: 'Elixir de Hortelã Estelar' },
      text: {
        en: 'A fragrant cup of desert star-mint tea clears Kaelen’s mind and expands his arcane reserves!',
        es: '¡Una fragante taza de té de menta estelar despeja la mente de Kaelen y amplía su reserva arcana!',
        pt: 'Uma xícara perfumada de chá de hortelã estelar clareia a mente de Kaelen e amplia suas reservas arcanas!',
      },
      blessing: {
        id: 'blessing_dustwater_mp',
        stat: 'maxMp',
        amount: 2,
        banner: {
          en: '✨ Oasis Clarity: Kaelen gained +2 Max MP!',
          es: '✨ Claridad del Oasis: ¡Kaelen ganó +2 PM Máx!',
          pt: '✨ Clareza do Oásis: Kaelen ganhou +2 PM Máx!',
        },
      },
    },
  ],
  companionSpots: [],
};

export const DUSTWATER_LIVING_TOWN: LivingTileTownDef = {
  townId: 'dustwater',
  title: {
    en: 'Dustwater Oasis',
    es: 'Oasis de Dustwater',
    pt: 'Oásis Dustwater',
  },
  defaultRoomId: 'exterior',
  spawn: { x: 17, y: 14 },
  rooms: {
    exterior: DUSTWATER_EXTERIOR,
    chapel: DUSTWATER_CHAPEL,
    bazaar: DUSTWATER_BAZAAR,
    cottage: DUSTWATER_COTTAGE,
    pavilion: DUSTWATER_PAVILION,
  },
};
