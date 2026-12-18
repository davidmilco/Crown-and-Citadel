import type {
  LivingTileTownDef,
  LivingTownRoomDef,
} from '@/engine/chronicles/timbermillLivingTown';

// ============================================================================
// STORMPORT HARBOR — FULL-SCALE MEDITERRANEAN PORT TOWN (36×26 + 5 INTERIORS)
// ============================================================================

const STORMPORT_EXTERIOR: LivingTownRoomDef = {
  id: 'exterior',
  name: {
    en: 'Stormport Harbor',
    es: 'Puerto Tormenta',
    pt: 'Porto Tempestade',
  },
  isInterior: false,
  waterStyle: 'coast',
  exitBanner: {
    x: 18,
    y: 1.5,
    label: {
      en: '🗺 North Road → Solaria Overworld',
      es: '🗺 Camino Norte → Mapa de Solaria',
      pt: '🗺 Estrada Norte → Mapa de Solaria',
    },
  },
  // 36 columns × 26 rows faithful to the Stormport Harbor layout:
  // - North (rows 0-8): North Overworld Gate (E), Coastal Villa (NW), Harbor Tavern (N-Center), Harbormaster's Villa (NE), East Road (E)
  // - West Headland (cols 1-8, rows 9-16): Seaside Sun Chapel + sandy beach cove + palms
  // - Center (cols 9-24, rows 9-15): Cobblestone Harbor Plaza with central Campfire (F at 17,11)
  // - East Quay (cols 25-33, rows 10-15): Dawnblade War Tent (W at 29,12), cargo crates, palms & sandy cove
  // - South Harbor (rows 16-25): Turquoise sea (~), Twin Wooden Piers (West Pier x:11-13, East Pier x:20-22),
  //   Moored Sailing Caravel (enterable!), bobbing Rowboat, and Bronze Harbor Bell!
  grid: [
    'TTTTT...........EEE...........TTTTTT', // 0  <- North Overworld Exit (16-18,0)
    'TT..............EEE.............TTTT', // 1
    'TT..............===.............TTTT', // 2
    'TT..............===...............TT', // 3
    'TT....===.......===...............TT', // 4  <- Coastal Villa door (5,4)
    'TT....===.......===........rrrrrrrEE', // 5  <- East Road Overworld Exit (34-35,5-6)
    'TT....=============....====r.....rEE', // 6  <- Harbormaster's Villa door (23,6)
    'TT....=============....====r.....PTT', // 7
    'TT....==============..=====r....PPTT', // 8  <- Harbor Tavern door (12,8)
    'TT..========================....PPTT', // 9
    'TT..==========================..PsTT', // 10
    'TT..=============F==============PssT', // 11 <- Central Plaza Campfire (17,11)
    'TT..=========================W==PssT', // 12 <- East Quay War Tent (29,12)
    'TT..============================PssT', // 13 <- Seaside Sun Chapel door (3,13)
    'TP..============================sss~', // 14
    'TP.=============================ss~~', // 15
    'Ts..=======ddd~~~~~~ddd=========s~~~', // 16 <- Twin Wooden Piers jutting south!
    'ss~~~~~~~~~ddd~~~~~~ddd~~~~~~~~ss~~~', // 17
    's~~~~~~~~~~ddd~~~~~~ddd~~~~~~~~~s~~~', // 18
    '~~~~~~~~~~~ddd~~~~~~ddd~~~~~~~~~~~~~', // 19
    '~~~~~~~~~~~ddd~~~~~~ddd~~~~~~~~~~~~~', // 20 <- West Pier Caravel boarding (10,20) & Bram (12,20)
    '~~~~~~~~~~~ddd~~~~~~ddd~~~~~~~~~~~~~', // 21 <- East Pier Bronze Bell (21,21)
    '~~~~~~~~~~~ddd~~~~~~ddd~~~~~~~~~~~~~', // 22
    '~~~~~~~~~~~ddd~~~~~~ddd~~~~~~~~~~~~~', // 23
    '~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~', // 24
    '~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~', // 25
  ],
  props: [
    // Seaside Sun Chapel (West Headland, door at 3,13)
    {
      id: 'port_bldg_chapel',
      spriteUrl: './chronicles/tiles/town/building_port_chapel.png',
      x: 2,
      y: 9,
      tileW: 5,
      tileH: 5,
      solidRect: { x: 2, y: 10, w: 5, h: 4 },
    },
    // Harbor Tavern & Inn (Northwest Plaza, door at 12,8)
    {
      id: 'port_bldg_tavern',
      spriteUrl: './chronicles/tiles/town/building_port_tavern.png',
      x: 9,
      y: 4,
      tileW: 5,
      tileH: 5,
      solidRect: { x: 9, y: 5, w: 5, h: 4 },
    },
    // Harbormaster's Villa (Northeast Terrace, door at 23,6)
    {
      id: 'port_bldg_harbormaster',
      spriteUrl: './chronicles/tiles/town/building_port_house.png',
      x: 21,
      y: 3,
      tileW: 4,
      tileH: 4,
      solidRect: { x: 21, y: 4, w: 4, h: 3 },
    },
    // Upper-West Coastal Villa (door at 5,4)
    {
      id: 'port_bldg_west_villa',
      spriteUrl: './chronicles/tiles/town/building_port_house.png',
      x: 3,
      y: 1,
      tileW: 4,
      tileH: 4,
      solidRect: { x: 3, y: 2, w: 4, h: 3 },
    },
    // Moored Sailing Caravel beside West Pier (gently bobbing, enterable at 10,20!)
    {
      id: 'port_prop_ship',
      spriteUrl: './chronicles/tiles/town/prop_harbor_ship.png',
      x: 6,
      y: 18,
      tileW: 5,
      tileH: 5,
      solidRect: { x: 6, y: 19, w: 4, h: 4 },
      bobbing: true,
    },
    // Moored Rowboat between the two piers
    {
      id: 'port_prop_rowboat',
      spriteUrl: './chronicles/tiles/town/prop_rowboat.png',
      x: 15,
      y: 18,
      tileW: 2,
      tileH: 2,
      bobbing: true,
    },
    // Iconic Bronze Harbor Bell on the East Pier
    {
      id: 'port_prop_bell',
      spriteUrl: './chronicles/tiles/town/prop_harbor_bell.png',
      x: 20,
      y: 20,
      tileW: 3,
      tileH: 3,
      solidRect: { x: 20, y: 21, w: 3, h: 1 },
    },
    // Maritime Cargo Crates & Barrels near East Quay War Tent & West Pier
    {
      id: 'port_cargo_east',
      spriteUrl: './chronicles/tiles/town/prop_dock_cargo.png',
      x: 26,
      y: 13,
      tileW: 2,
      tileH: 2,
      solidRect: { x: 26, y: 14, w: 2, h: 1 },
    },
    {
      id: 'port_cargo_west',
      spriteUrl: './chronicles/tiles/town/prop_dock_cargo.png',
      x: 9,
      y: 14,
      tileW: 2,
      tileH: 2,
      solidRect: { x: 9, y: 15, w: 2, h: 1 },
    },
    // Warm Harbor Street Lanterns
    {
      id: 'port_lantern_plaza_w',
      spriteUrl: './chronicles/tiles/town/prop_lantern.png',
      x: 14,
      y: 10,
      tileW: 1,
      tileH: 2,
      solidRect: { x: 14, y: 11, w: 1, h: 1 },
      lanternGlow: true,
    },
    {
      id: 'port_lantern_plaza_e',
      spriteUrl: './chronicles/tiles/town/prop_lantern.png',
      x: 21,
      y: 10,
      tileW: 1,
      tileH: 2,
      solidRect: { x: 21, y: 11, w: 1, h: 1 },
      lanternGlow: true,
    },
    {
      id: 'port_lantern_pier_w',
      spriteUrl: './chronicles/tiles/town/prop_lantern.png',
      x: 13,
      y: 15,
      tileW: 1,
      tileH: 2,
      solidRect: { x: 13, y: 16, w: 1, h: 1 },
      lanternGlow: true,
    },
  ],
  doors: [
    {
      x: 3,
      y: 13,
      targetRoomId: 'port_chapel',
      targetX: 7,
      targetY: 7,
      label: { en: 'Seaside Sun Chapel', es: 'Capilla del Puerto', pt: 'Capela do Porto' },
    },
    {
      x: 12,
      y: 8,
      targetRoomId: 'port_tavern',
      targetX: 7,
      targetY: 7,
      label: { en: 'Stormport Tavern', es: 'Taberna del Puerto', pt: 'Taverna do Porto' },
    },
    {
      x: 23,
      y: 6,
      targetRoomId: 'harbormaster',
      targetX: 6,
      targetY: 7,
      label: { en: 'Harbormaster’s Villa', es: 'Casa del Capitán', pt: 'Casa do Capitão' },
    },
    {
      x: 5,
      y: 4,
      targetRoomId: 'west_villa',
      targetX: 5,
      targetY: 6,
      label: { en: 'Navigator’s Cottage', es: 'Casa de la Navegante', pt: 'Casa da Navegadora' },
    },
    {
      x: 10,
      y: 20,
      targetRoomId: 'ship_cabin',
      targetX: 5,
      targetY: 6,
      label: { en: 'Board Sailing Caravel', es: 'Abordar Carabela', pt: 'Embarcar na Caravela' },
    },
  ],
  npcs: [
    {
      id: 'sp_cole',
      name: { en: 'Trader Cole', es: 'Mercader Cole', pt: 'Mercador Cole' },
      x: 15,
      y: 12,
      spriteKey: 'npc_merchant',
      color: '#0284c7',
      icon: '⚓',
      portraitUrl: './portraits/kaelen.jpg',
      patrol: [
        { x: 15, y: 12 },
        { x: 15, y: 14 },
        { x: 19, y: 14 },
        { x: 19, y: 12 },
      ],
      dialogue: {
        en: 'Black Ironhold sails were spotted off the outer lighthouse! Veteran Axe-Master Bram is down on the West Pier sharpening his greataxe — go speak with him!',
        es: '¡Se avistaron velas negras de Ironhold! El veterano Bram está en el Muelle Oeste — ¡ve a hablar con él!',
        pt: 'Velas negras de Ironhold foram avistadas! O veterano Bram está no Píer Oeste — vá falar com ele!',
      },
      questHintId: 'recruit_bram',
      dialogueStages: [
        {
          minCleared: 10,
          text: {
            en: 'Admiral Vespera’s blockade is broken and our merchant caravels can sail again! Stormport will never forget the Dawnblade Company!',
            es: '¡El bloqueo de Vespera está roto y nuestras naves vuelven a navegar! ¡Puerto Tormenta jamás los olvidará!',
            pt: 'O bloqueio de Vespera foi quebrado e nossos navios voltaram a navegar! Porto Tempestade nunca esquecerá!',
          },
        },
      ],
    },
    {
      id: 'sp_pip_sailor',
      name: { en: 'Bosun Pip', es: 'Contramaestre Pip', pt: 'Contramestre Pip' },
      x: 12,
      y: 22,
      spriteKey: 'npc_sailor',
      color: '#0d9488',
      icon: '🧭',
      portraitUrl: './portraits/corvus.jpg',
      dialogue: {
        en: 'Aye, Commander! Feel free to step aboard the Dawnblade Caravel moored right here on the West Pier — our captain left a lucky compass in the cabin!',
        es: '¡A la orden, Comandante! Puedes subir a la Carabela amarrada en el Muelle Oeste — ¡el capitán dejó una brújula de la suerte en el camarote!',
        pt: 'Às ordens, Comandante! Pode subir na Caravela atracada no Píer Oeste — o capitão deixou uma bússola da sorte na cabine!',
      },
    },
    {
      id: 'sp_east_guard',
      name: { en: 'Quay Watchman', es: 'Guardia del Muelle', pt: 'Guarda do Cais' },
      x: 26,
      y: 11,
      spriteKey: 'npc_captain',
      color: '#2563eb',
      icon: '🛡️',
      portraitUrl: './portraits/wren.jpg',
      patrol: [
        { x: 26, y: 11 },
        { x: 28, y: 10 },
        { x: 26, y: 11 },
      ],
      dialogue: {
        en: 'Our War Tent is pitched right here on the East Bastion overlooking the bay. Check the Seaside Sun Chapel on the western cliffs whenever your heroes are ready to promote!',
        es: 'Nuestra Tienda de Guerra está en el Bastión Este. ¡Visita la Capilla Solar en los acantilados del oeste para ascender a tus héroes!',
        pt: 'Nossa Tenda de Guerra está no Bastião Leste. Visite a Capela Solar nos penhascos a oeste para promover seus heróis!',
      },
    },
  ],
  inspectables: [
    {
      id: 'sp_harbor_bell',
      x: 21,
      y: 21,
      icon: '🔔',
      title: { en: 'Stormport Bronze Bell', es: 'Campana de Bronce', pt: 'Sino de Bronze' },
      text: {
        en: 'You toll the great bronze harbor bell — its deep golden chime echoes across the Shattered Sea, steadying the Dawnblade Company’s resolve!',
        es: 'Tocas la gran campana de bronce — ¡su tañido resuena por el mar y fortalece a la Compañía del Alba!',
        pt: 'Você toca o grande sino de bronze — seu som ecoa pelo mar e fortalece a Companhia da Aurora!',
      },
      blessing: {
        id: 'sp_harbor_bell',
        stat: 'def',
        amount: 1,
        banner: {
          en: 'Kaelen gained +1 DEF from the Stormport Bronze Bell!',
          es: '¡Kaelen ganó +1 DEF de la Campana de Bronce!',
          pt: 'Kaelen ganhou +1 DEF do Sino de Bronze!',
        },
      },
    },
  ],
  companionSpots: [
    { x: 17, y: 6 },
    { x: 10, y: 10 },
    { x: 13, y: 10 },
    { x: 22, y: 9 },
    { x: 24, y: 9 },
    { x: 8, y: 12 },
    { x: 25, y: 13 },
    { x: 17, y: 15 },
    { x: 21, y: 18 },
    { x: 12, y: 18 },
  ],
  questAnchors: {
    // Classic Stormport recruitment: Bram waiting right on the West Pier!
    recruit_bram: { x: 12, y: 20 },
  },
};

const STORMPORT_CHAPEL: LivingTownRoomDef = {
  id: 'port_chapel',
  name: { en: 'Seaside Sun Chapel', es: 'Capilla del Puerto', pt: 'Capela do Porto' },
  isInterior: true,
  grid: [
    '##############',
    '#mmmmmmmmmmmm#',
    '#mmmmmmSmmmmm#',
    '#mmmmmmmmmmmm#',
    '#mm..mmmm..mm#',
    '#mm..mmmm..mm#',
    '#mmmmmmmmmmmm#',
    '#mmmmmmmmmmmm#',
    '#mmmmmmDmmmmm#',
    '##############',
  ],
  props: [
    {
      id: 'sp_chapel_l',
      spriteUrl: './chronicles/tiles/town/prop_lantern.png',
      x: 4,
      y: 1,
      tileW: 1,
      tileH: 2,
      solidRect: { x: 4, y: 2, w: 1, h: 1 },
      lanternGlow: true,
    },
    {
      id: 'sp_chapel_r',
      spriteUrl: './chronicles/tiles/town/prop_lantern.png',
      x: 10,
      y: 1,
      tileW: 1,
      tileH: 2,
      solidRect: { x: 10, y: 2, w: 1, h: 1 },
      lanternGlow: true,
    },
  ],
  doors: [
    {
      x: 7,
      y: 8,
      targetRoomId: 'exterior',
      targetX: 3,
      targetY: 14,
      label: { en: 'Exit to Stormport', es: 'Salir a Puerto Tormenta', pt: 'Sair para Porto Tempestade' },
    },
  ],
  npcs: [
    {
      id: 'sp_priestess',
      name: { en: 'Sister Marina', es: 'Hermana Marina', pt: 'Irmã Marina' },
      x: 5,
      y: 3,
      spriteKey: 'npc_priestess',
      color: '#facc15',
      icon: '☀️',
      portraitUrl: './portraits/sera.jpg',
      dialogue: {
        en: 'Sailors light candles here before braving the Shattered Sea. Step to the Sun Altar whenever a hero reaches Level 10, 30, or 46 to ascend their class!',
        es: 'Los marineros encienden velas aquí antes de zarpar. ¡Acércate al Altar Solar cuando un héroe alcance el Nivel 10, 30 o 46!',
        pt: 'Marinheiros acendem velas aqui antes de zarpar. Aproxime-se do Altar Solar quando um herói atingir o Nível 10, 30 ou 46!',
      },
    },
  ],
  inspectables: [],
  companionSpots: [],
};

const STORMPORT_TAVERN: LivingTownRoomDef = {
  id: 'port_tavern',
  name: { en: 'Stormport Tavern', es: 'Taberna del Puerto', pt: 'Taverna do Porto' },
  isInterior: true,
  grid: [
    '##############',
    '#oooooooooooo#',
    '#oooooooooooo#',
    '#oooooooooooo#',
    '#oooooooooooo#',
    '#oooooooooooo#',
    '#oooooooooooo#',
    '#oooooooooooo#',
    '#mmmmmmDmmmmm#',
    '##############',
  ],
  props: [
    {
      id: 'sp_tavern_bar',
      spriteUrl: './chronicles/tiles/town/prop_dock_cargo.png',
      x: 2,
      y: 1,
      tileW: 2,
      tileH: 2,
      solidRect: { x: 2, y: 1, w: 2, h: 2 },
    },
    {
      id: 'sp_tavern_lantern',
      spriteUrl: './chronicles/tiles/town/prop_lantern.png',
      x: 11,
      y: 1,
      tileW: 1,
      tileH: 2,
      solidRect: { x: 11, y: 2, w: 1, h: 1 },
      lanternGlow: true,
    },
  ],
  doors: [
    {
      x: 7,
      y: 8,
      targetRoomId: 'exterior',
      targetX: 12,
      targetY: 9,
      label: { en: 'Exit to Stormport', es: 'Salir a Puerto Tormenta', pt: 'Sair para Porto Tempestade' },
    },
  ],
  npcs: [
    {
      id: 'sp_innkeeper',
      name: { en: 'Barkeep Gorm', es: 'Tabernero Gorm', pt: 'Taverneiro Gorm' },
      x: 5,
      y: 3,
      spriteKey: 'npc_innkeeper',
      color: '#d97706',
      icon: '🍺',
      portraitUrl: './portraits/bram.jpg',
      dialogue: {
        en: 'Spiced sea-chowder and fresh cider! Careful fighting Admiral Vespera’s Coral Lizardmen and Sirens — they’re amphibious and swim straight across deep water!',
        es: '¡Cuidado con los hombres-lagarto y sirenas de Vespera — son anfibios y nadan por aguas profundas!',
        pt: 'Cuidado com os homens-lagarto e sereias de Vespera — são anfíbios e nadam em águas profundas!',
      },
    },
    {
      id: 'sp_bard',
      name: { en: 'Shanty Singer Kai', es: 'Cantor Kai', pt: 'Cantor Kai' },
      x: 10,
      y: 5,
      spriteKey: 'npc_bard',
      color: '#06b6d4',
      icon: '🎵',
      portraitUrl: './portraits/percy.jpg',
      patrol: [
        { x: 10, y: 5 },
        { x: 9, y: 6 },
        { x: 10, y: 5 },
      ],
      dialogue: {
        en: '♪ Haul away, Dawnblade, haul away! ♪ Lightning magic fries sea serpents and armored knights alike — keep Tilly’s Thunder Lance and Aldric’s Bolt ready!',
        es: '♪ ¡El rayo golpea fuerte a serpientes marinas y caballeros acorazados — usa la Lanza del Trueno de Tilly!',
        pt: '♪ O raio atinge forte serpentes marinhas e cavaleiros — use a Lança Trovão de Tilly!',
      },
    },
  ],
  inspectables: [],
  companionSpots: [],
};

const STORMPORT_HARBORMASTER: LivingTownRoomDef = {
  id: 'harbormaster',
  name: { en: 'Harbormaster’s Villa', es: 'Casa del Capitán', pt: 'Casa do Capitão' },
  isInterior: true,
  grid: [
    '##############',
    '#oooooooooooo#',
    '#oooooooooooo#',
    '#oooooooooooo#',
    '#oooWoooooooo#',
    '#oooooooooooo#',
    '#oooooooooooo#',
    '#oooooooooooo#',
    '#oooooDoooooo#',
    '##############',
  ],
  props: [
    {
      id: 'sp_hm_lantern',
      spriteUrl: './chronicles/tiles/town/prop_lantern.png',
      x: 10,
      y: 1,
      tileW: 1,
      tileH: 2,
      solidRect: { x: 10, y: 2, w: 1, h: 1 },
      lanternGlow: true,
    },
  ],
  doors: [
    {
      x: 6,
      y: 8,
      targetRoomId: 'exterior',
      targetX: 23,
      targetY: 7,
      label: { en: 'Exit to Stormport', es: 'Salir a Puerto Tormenta', pt: 'Sair para Porto Tempestade' },
    },
  ],
  npcs: [
    {
      id: 'sp_harbormaster',
      name: { en: 'Harbormaster Vance', es: 'Capitán Vance', pt: 'Capitão Vance' },
      x: 7,
      y: 3,
      spriteKey: 'npc_elder',
      color: '#0369a1',
      icon: '📜',
      portraitUrl: './portraits/sage.jpg',
      dialogue: {
        en: 'Admiral Vespera seized the outer lighthouse and locked down our shipping lanes. Break her hold on the Sunken Seal and the coastal road to Dustwater Oasis will open!',
        es: 'La Almirante Vespera tomó el faro exterior. ¡Rompe su dominio en el Sello Hundido para abrir el camino a Dustwater!',
        pt: 'A Almirante Vespera tomou o farol exterior. Quebre o domínio dela no Selo Submerso para abrir a estrada a Dustwater!',
      },
      dialogueStages: [
        {
          minCleared: 6,
          text: {
            en: 'The docks are holding. An axe-sentinel named Bram is still fighting on the southern pier — he will not last another tide alone.',
            es: 'Los muelles resisten. Un centinela con hacha llamado Bram sigue peleando en el muelle sur — no aguantará otra marea solo.',
            pt: 'As docas estão resistindo. Um sentinela de machado chamado Bram ainda luta no píer sul — ele não aguenta outra maré sozinho.',
          },
        },
        {
          minCleared: 7,
          text: {
            en: 'Bram took the company’s banner. The saltmarsh is the last dry road to the Sunken Seal.',
            es: 'Bram tomó el estandarte de la compañía. El pantano salado es el último camino seco hacia el Sello Hundido.',
            pt: 'Bram tomou o estandarte da companhia. O pântano salgado é a última estrada seca até o Selo Submerso.',
          },
        },
        {
          minCleared: 10,
          text: {
            en: 'Vespera has fled, and the outer ward of the Sunken Seal is shattered. Two Seals remain — one past the Redrock Canyons, one in Frostpeak. Our charts still point inland to Dustwater Oasis, where Elder Aldric is waiting.',
            es: 'Vespera huyó y el recinto exterior del Sello Hundido se rompió. Quedan dos Sellos: uno tras los Cañones Rojos y otro en Cumbre Helada. Nuestras cartas siguen señalando el Oasis de Dustwater, donde espera el Anciano Aldric.',
            pt: 'Vespera fugiu, e a ala externa do Selo Submerso se quebrou. Restam dois Selos — um além dos Desfiladeiros Rubros, outro no Pico Gelado. Nossas cartas ainda apontam para o Oásis Dustwater, onde o Ancião Aldric espera.',
          },
        },
        {
          minCleared: 25,
          text: {
            en: 'So the Obsidian Seal was a lock keeping the Sunken Empire asleep… Our galleons stand ready to carry you across the Shattered Sea whenever you enter Book II!',
            es: 'Así que el Sello de Obsidiana mantenía dormido al Imperio Hundido… ¡Nuestros galeones están listos para el Libro II!',
            pt: 'Então o Selo de Obsidiana mantinha o Império Submerso adormecido… Nossos galeões estão prontos para o Livro II!',
          },
        },
      ],
    },
  ],
  inspectables: [],
  companionSpots: [],
};

const STORMPORT_WEST_VILLA: LivingTownRoomDef = {
  id: 'west_villa',
  name: { en: 'Navigator’s Cottage', es: 'Casa de la Navegante', pt: 'Casa da Navegadora' },
  isInterior: true,
  grid: [
    '############',
    '#oooooooooo#',
    '#oooooooooo#',
    '#oooooooooo#',
    '#oooooooooo#',
    '#oooooooooo#',
    '#oooooooooo#',
    '#ooooDooooo#',
    '############',
  ],
  props: [
    {
      id: 'sp_villa_lantern',
      spriteUrl: './chronicles/tiles/town/prop_lantern.png',
      x: 9,
      y: 1,
      tileW: 1,
      tileH: 2,
      solidRect: { x: 9, y: 2, w: 1, h: 1 },
      lanternGlow: true,
    },
  ],
  doors: [
    {
      x: 5,
      y: 7,
      targetRoomId: 'exterior',
      targetX: 5,
      targetY: 5,
      label: { en: 'Exit to Stormport', es: 'Salir a Puerto Tormenta', pt: 'Sair para Porto Tempestade' },
    },
  ],
  npcs: [
    {
      id: 'sp_navigator',
      name: { en: 'Navigator Tessa', es: 'Navegante Tessa', pt: 'Navegadora Tessa' },
      x: 5,
      y: 3,
      spriteKey: 'npc_scholar',
      color: '#4f46e5',
      icon: '🔭',
      portraitUrl: './portraits/aldric.jpg',
      dialogue: {
        en: 'I chart every reef and current between Stormport and the Sunken Isles. Even beneath the calmest turquoise waves, ancient coral citadels sleep below.',
        es: 'Trazo cada arrecife entre Puerto Tormenta y las Islas Hundidas. Bajo estas aguas duermen ciudadelas de coral.',
        pt: 'Traço cada recife entre Porto Tempestade e as Ilhas Submersas. Sob estas águas dormem cidadelas de coral.',
      },
    },
  ],
  inspectables: [],
  companionSpots: [],
};

const STORMPORT_SHIP_CABIN: LivingTownRoomDef = {
  id: 'ship_cabin',
  name: { en: 'Dawnblade Caravel Cabin', es: 'Camarote de la Carabela', pt: 'Cabine da Caravela' },
  isInterior: true,
  grid: [
    '############',
    '#oooooooooo#',
    '#oooooooooo#',
    '#oooooooooo#',
    '#oooooooooo#',
    '#oooooooooo#',
    '#oooooooooo#',
    '#ooooDooooo#',
    '############',
  ],
  props: [
    {
      id: 'sp_cabin_cargo',
      spriteUrl: './chronicles/tiles/town/prop_dock_cargo.png',
      x: 2,
      y: 1,
      tileW: 2,
      tileH: 2,
      solidRect: { x: 2, y: 1, w: 2, h: 2 },
    },
    {
      id: 'sp_cabin_lantern',
      spriteUrl: './chronicles/tiles/town/prop_lantern.png',
      x: 9,
      y: 1,
      tileW: 1,
      tileH: 2,
      solidRect: { x: 9, y: 2, w: 1, h: 1 },
      lanternGlow: true,
    },
  ],
  doors: [
    {
      x: 5,
      y: 7,
      targetRoomId: 'exterior',
      targetX: 11,
      targetY: 20,
      label: { en: 'Disembark to West Pier', es: 'Bajar al Muelle Oeste', pt: 'Desembarcar no Píer Oeste' },
    },
  ],
  npcs: [],
  inspectables: [
    {
      id: 'sp_ship_compass',
      x: 6,
      y: 2,
      icon: '🧭',
      title: { en: 'Captain’s Brass Compass', es: 'Brújula del Capitán', pt: 'Bússola do Capitão' },
      text: {
        en: 'You open the oak sea-chest in the Caravel’s aft cabin and claim a finely balanced Navigator’s Brass Compass!',
        es: '¡Abres el cofre marino del camarote y encuentras una Brújula de Latón del Navegante!',
        pt: 'Você abre o baú marinho da cabine e encontra uma Bússola de Latão do Navegador!',
      },
      blessing: {
        id: 'sp_ship_compass',
        stat: 'agi',
        amount: 1,
        banner: {
          en: 'Kaelen gained +1 AGI from the Captain’s Brass Compass!',
          es: '¡Kaelen ganó +1 AGI de la Brújula del Capitán!',
          pt: 'Kaelen ganhou +1 AGI da Bússola do Capitão!',
        },
      },
    },
  ],
  companionSpots: [],
};

export const STORMPORT_LIVING_TOWN: LivingTileTownDef = {
  townId: 'stormport',
  title: {
    en: 'Stormport Harbor',
    es: 'Puerto Tormenta',
    pt: 'Porto Tempestade',
  },
  defaultRoomId: 'exterior',
  spawn: { x: 17, y: 13 },
  rooms: {
    exterior: STORMPORT_EXTERIOR,
    port_chapel: STORMPORT_CHAPEL,
    port_tavern: STORMPORT_TAVERN,
    harbormaster: STORMPORT_HARBORMASTER,
    west_villa: STORMPORT_WEST_VILLA,
    ship_cabin: STORMPORT_SHIP_CABIN,
  },
};
