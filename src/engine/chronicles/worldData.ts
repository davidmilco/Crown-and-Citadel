import type {
  ChroniclesAct,
  ChroniclesBiome,
  ChroniclesCoord,
  ChroniclesHeroId,
  ChroniclesProgress,
} from '@/engine/chronicles/types';
import type { LanguageId } from '@/i18n';

export type LocText = { en: string; es: string; pt: string };

export function pickLoc(text: LocText, lang: LanguageId): string {
  return text[lang] ?? text.en;
}

export type Book1TownId =
  | 'timbermill'
  | 'stormport'
  | 'dustwater'
  | 'snowdrift'
  | 'obsidian_camp';

export interface TownNpcDef {
  id: string;
  name: LocText;
  x: number;
  y: number;
  /** Real 2.5-head chibi villager sprite key in public/chronicles/sprites/ */
  spriteKey:
    | 'npc_elder'
    | 'npc_guard'
    | 'npc_merchant'
    | 'npc_sailor'
    | 'npc_priestess'
    | 'npc_blacksmith'
    | 'npc_villager'
    | 'npc_scholar'
    | 'npc_innkeeper'
    | 'npc_bard'
    | 'npc_child'
    | 'npc_captain'
    | 'npc_caravan_master'
    | 'npc_nomad_scholar'
    | 'npc_frost_smith'
    | 'npc_quartermaster';
  /** Legacy fallback badge color & icon */
  color: string;
  icon: string;
  portraitUrl: string;
  /** Default greeting before the Act's finale is cleared */
  dialogue: LocText;
  /** Optional celebratory dialogue after a battle number is cleared */
  afterBattle?: number;
  afterDialogue?: LocText;
  /** Optional quest hint when a specific recruitment quest is currently active */
  questHintId?: string;
  questHintDialogue?: LocText;
}

export interface TownInspectableDef {
  id: string;
  x: number;
  y: number;
  icon: string;
  title: LocText;
  text: LocText;
  /** Optional one-time permanent micro-blessing for Kaelen (zero inventory needed!) */
  blessing?: {
    id: string;
    stat: 'maxHp' | 'atk' | 'def' | 'agi' | 'maxMp';
    amount: number;
    banner: LocText;
  };
}

export interface Book1TownDef {
  id: Book1TownId;
  act: 1 | 2 | 3 | 4 | 5;
  biome: ChroniclesBiome;
  /** Illustrated 16:9 top-down JRPG town backdrop */
  backdropUrl: string;
  name: LocText;
  subtitle: LocText;
  /** Position on the 36x24 legacy grid (kept for compatibility) */
  overworldPos: ChroniclesCoord;
  /** Exact percentage position (0..100) on the illustrated 16:9 Solaria Continent Map */
  mapPos: { x: number; y: number };
  /** Minimum battle cleared to unlock this town (0 = available from start) */
  unlockAfterBattle: number;
  /** 20x14 scrollable town tile grid:
   *  '.' ground | '=' road | 'T' trees/palms/pines | '#' cottage/wall | '~' water/lava
   *  'S' sanctuary | 'W' war tent | 'F' campfire | 'E' overworld exit gate | 'R' ruins/statue
   */
  grid: string[];
  spawn: ChroniclesCoord;
  /** Companion spots for recruited heroes strolling in town */
  companionSpots: ChroniclesCoord[];
  npcs: TownNpcDef[];
  inspectables: TownInspectableDef[];
}

export interface Book1RecruitQuestDef {
  id: string;
  heroId: ChroniclesHeroId;
  townId: Book1TownId;
  /** Battle number that MUST be cleared before this recruit appears in town */
  availableAfterBattle: number;
  /** Battle number that is BLOCKED until this quest is completed */
  unlocksBattleNumber: number;
  x: number;
  y: number;
  objectiveHint: LocText;
  lines: Array<{
    speaker: string;
    portraitUrl: string;
    text: LocText;
  }>;
}

export interface OverworldBattleNode {
  battleNumber: number;
  battleId: string;
  act: 1 | 2 | 3 | 4 | 5;
  x: number;
  y: number;
  /** Exact percentage position (0..100) on the illustrated 16:9 Solaria Continent Map */
  mapPos: { x: number; y: number };
  shortName: LocText;
}

export interface OverworldGateDef {
  x: number;
  y: number;
  /** Cleared battle number required to open this border pass */
  requiredBattleNumber: number;
  label: LocText;
}

// ============================================================================
// 5 REQUIRED "FIND & RECRUIT" TOWN QUESTS (BOOK I)
// (Warden Garrick remains his iconic Battle 18 battlefield defection!)
// ============================================================================

export const BOOK1_RECRUIT_QUESTS: Book1RecruitQuestDef[] = [
  {
    id: 'recruit_sera',
    heroId: 'sera',
    townId: 'timbermill',
    availableAfterBattle: 2,
    unlocksBattleNumber: 3,
    x: 10,
    y: 2,
    objectiveHint: {
      en: 'Find Sun Cleric Sera at the Northern Chapel Glade in Timbermill Village.',
      es: 'Encuentra a la Clériga Solar Sera en la Capilla del Norte en Aldea Timbermill.',
      pt: 'Encontre a Clériga Solar Sera na Capela do Norte na Vila Timbermill.',
    },
    lines: [
      {
        speaker: 'Sera',
        portraitUrl: './portraits/sera.jpg',
        text: {
          en: 'You must be Kaelen of the Dawnblade Company! I was tending wounded travelers from Whispering Woods when Ironhold scouts swept through.',
          es: '¡Debes ser Kaelen de la Compañía del Alba! Estaba curando a los viajeros heridos del Bosque Susurrante cuando pasaron los exploradores de Ironhold.',
          pt: 'Você deve ser Kaelen da Companhia da Aurora! Eu estava curando viajantes feridos da Floresta Sussurrante quando os batedores de Ironhold passaram.',
        },
      },
      {
        speaker: 'Kaelen',
        portraitUrl: './portraits/kaelen.jpg',
        text: {
          en: 'We’re marching into Whispering Woods right now to push them back. A healer like you could save lives out there!',
          es: 'Marchamos al Bosque Susurrante ahora mismo para hacerlos retroceder. ¡Una sanadora como tú salvaría vidas allá afuera!',
          pt: 'Estamos marchando para a Floresta Sussurrante agora para expulsá-los. Uma curandeira como você salvaria vidas lá fora!',
        },
      },
      {
        speaker: 'Sera',
        portraitUrl: './portraits/sera.jpg',
        text: {
          en: 'Then my staff is yours! Let the Sun’s light shield the Dawnblade Company — lead the way to Whispering Woods!',
          es: '¡Entonces mi bastón es tuyo! Que la luz del Sol proteja a la Compañía del Alba — ¡guía el camino al Bosque Susurrante!',
          pt: 'Então meu cajado é seu! Que a luz do Sol proteja a Companhia da Aurora — lidere o caminho para a Floresta Sussurrante!',
        },
      },
    ],
  },
  {
    id: 'recruit_rowan',
    heroId: 'rowan',
    townId: 'timbermill',
    availableAfterBattle: 4,
    unlocksBattleNumber: 5,
    x: 15,
    y: 3,
    objectiveHint: {
      en: 'Meet Border Ranger Rowan at Timbermill’s Eastern Watchtower before assaulting Border Keep.',
      es: 'Reúnete con el Montaraz Rowan en la Torre Este de Timbermill antes de asaltar el Fuerte Fronterizo.',
      pt: 'Encontre o Patrulheiro Rowan na Torre Leste de Timbermill antes de atacar o Forte da Fronteira.',
    },
    lines: [
      {
        speaker: 'Rowan',
        portraitUrl: './portraits/rowan.jpg',
        text: {
          en: 'Keep your head low, Commander. Captain Varek’s wyverns have been circling Border Keep all morning — my arrows are already notched.',
          es: 'Mantén la cabeza baja, Comandante. Los guivernos del Capitán Varek llevan toda la mañana rondando el Fuerte Fronterizo — mis flechas ya están listas.',
          pt: 'Abaixe a cabeça, Comandante. Os wyverns do Capitão Varek estão circulando o Forte da Fronteira a manhã toda — minhas flechas já estão prontas.',
        },
      },
      {
        speaker: 'Kaelen',
        portraitUrl: './portraits/kaelen.jpg',
        text: {
          en: 'We need a sharpshooter who can bring those wyverns down. Ride with us to Border Keep, Rowan!',
          es: 'Necesitamos un tirador capaz de derribar esos guivernos. ¡Cabalga con nosotros al Fuerte Fronterizo, Rowan!',
          pt: 'Precisamos de um atirador capaz de derrubar esses wyverns. Venha conosco até o Forte da Fronteira, Rowan!',
        },
      },
      {
        speaker: 'Rowan',
        portraitUrl: './portraits/rowan.jpg',
        text: {
          en: 'Count me in. Leave the skies to my Sky Piercer bow — Border Keep falls today!',
          es: 'Cuenta conmigo. Deja los cielos a mi arco Perforacielos — ¡el Fuerte Fronterizo cae hoy!',
          pt: 'Conte comigo. Deixe os céus para o meu arco Perfuracéus — o Forte da Fronteira cai hoje!',
        },
      },
    ],
  },
  {
    id: 'recruit_bram',
    heroId: 'bram',
    townId: 'stormport',
    availableAfterBattle: 5,
    unlocksBattleNumber: 6,
    x: 12,
    y: 8,
    objectiveHint: {
      en: 'Find veteran Axe-Master Bram down on the Southern Pier in Stormport Harbor.',
      es: 'Encuentra al veterano Maestro del Hacha Bram en el Muelle Sur de Puerto Tormenta.',
      pt: 'Encontre o veterano Mestre do Machado Bram no Píer Sul de Porto Tempestade.',
    },
    lines: [
      {
        speaker: 'Bram',
        portraitUrl: './portraits/bram.jpg',
        text: {
          en: 'Hmph! Black Ironhold sails in Stormport Harbor… I hung up my greataxe five winters ago, kid, yet my knuckles are itching again.',
          es: '¡Hmph! Velas negras de Ironhold en Puerto Tormenta… Colgué mi gran hacha hace cinco inviernos, chico, pero ya me pican los nudillos.',
          pt: 'Hmph! Velas negras de Ironhold em Porto Tempestade… Pendurei meu machado há cinco invernos, garoto, mas meus punhos já estão coçando.',
        },
      },
      {
        speaker: 'Kaelen',
        portraitUrl: './portraits/kaelen.jpg',
        text: {
          en: 'Admiral Vespera’s armada is landing at the docks right now. The Dawnblade Company needs a heavy frontline cleaver!',
          es: 'La armada de la Almirante Vespera está desembarcando ahora mismo. ¡La Compañía del Alba necesita un guerrero de primera línea!',
          pt: 'A armada da Almirante Vespera está desembarcando agora mesmo. A Companhia da Aurora precisa de um guerreiro de linha de frente!',
        },
      },
      {
        speaker: 'Bram',
        portraitUrl: './portraits/bram.jpg',
        text: {
          en: 'Hah! Spoken like a true captain! Stand back when I swing — let’s toss Ironhold’s fleet straight into the sea!',
          es: '¡Ja! ¡Hablado como un verdadero capitán! ¡Apártense cuando blanda el hacha — arrojemos la flota de Ironhold al mar!',
          pt: 'Ha! Falou como um verdadeiro capitão! Afastem-se quando eu girar o machado — vamos jogar a frota de Ironhold no mar!',
        },
      },
    ],
  },
  {
    id: 'recruit_aldric',
    heroId: 'aldric',
    townId: 'dustwater',
    availableAfterBattle: 10,
    unlocksBattleNumber: 11,
    x: 15,
    y: 3,
    objectiveHint: {
      en: 'Seek out Elder Aldric studying the Ancient Obelisk in Dustwater Oasis.',
      es: 'Busca al Sabio Aldric estudiando el Obelisco Antiguo en el Oasis de Dustwater.',
      pt: 'Procure o Ancião Aldric estudando o Obelisco Antigo no Oásis Dustwater.',
    },
    lines: [
      {
        speaker: 'Elder Aldric',
        portraitUrl: './portraits/sage.jpg',
        text: {
          en: 'Ah, the bearers of the Dawnblade! These desert runes warn that Malakor is mining star-iron deep inside the Redrock Canyons.',
          es: '¡Ah, los portadores de la Hoja del Alba! Estas runas advierten que Malakor extrae hierro estelar en los Cañones Roca Roja.',
          pt: 'Ah, os portadores da Lâmina da Aurora! Estas runas alertam que Malakor extrai ferro estelar nos Cânions Pedra Vermelha.',
        },
      },
      {
        speaker: 'Kaelen',
        portraitUrl: './portraits/kaelen.jpg',
        text: {
          en: 'We’re crossing the Redrock Trail to stop him, Elder. Your lightning magic and counsel would turn the tide!',
          es: 'Cruzaremos el Sendero Roca Roja para detenerlo, Sabio. ¡Tu magia de rayo y tu consejo cambiarían el rumbo!',
          pt: 'Vamos cruzar a Trilha Pedra Vermelha para detê-lo, Ancião. Sua magia de raio e sabedoria mudariam o rumo!',
        },
      },
      {
        speaker: 'Elder Aldric',
        portraitUrl: './portraits/sage.jpg',
        text: {
          en: 'Then this old scholar shall march once more! My lightning and haste spells are at your command, young Kaelen.',
          es: '¡Entonces este viejo erudito marchará una vez más! Mis hechizos de rayo y celeridad están a tus órdenes, joven Kaelen.',
          pt: 'Então este velho estudioso marchará mais uma vez! Minhas magias de raio e pressa estão às suas ordens, jovem Kaelen.',
        },
      },
    ],
  },
  {
    id: 'recruit_lyra',
    heroId: 'lyra',
    townId: 'snowdrift',
    availableAfterBattle: 15,
    unlocksBattleNumber: 16,
    x: 12,
    y: 3,
    objectiveHint: {
      en: 'Find silver-haired Blade-Dancer Lyra meditating by the Frozen Lake Shrine in Snowdrift Village.',
      es: 'Encuentra a la Bailarina de Espadas Lyra meditando junto al Santuario del Lago Helado en Aldea Snowdrift.',
      pt: 'Encontre a Dançarina de Lâminas Lyra meditando junto ao Santuário do Lago Congelado na Vila Snowdrift.',
    },
    lines: [
      {
        speaker: 'Lyra',
        portraitUrl: './portraits/lyra.jpg',
        text: {
          en: 'Quiet footsteps on fresh snow… Not bad, Commander. High Artificer Kael’s war golems have sealed off Frostpeak Pass just north of here.',
          es: 'Pasos silenciosos sobre la nieve fresca… Nada mal, Comandante. Los gólems del Alto Artífice Kael bloquearon el Paso Picohelado al norte.',
          pt: 'Passos silenciosos na neve fresca… Nada mal, Comandante. Os golens do Alto Artífice Kael bloquearam a Passagem Pico Gelado ao norte.',
        },
      },
      {
        speaker: 'Kaelen',
        portraitUrl: './portraits/kaelen.jpg',
        text: {
          en: 'We’re scaling Frostpeak Pass to break Kael’s forge. Will you lend us your blade, Lyra?',
          es: 'Escalaremos el Paso Picohelado para destruir la forja de Kael. ¿Nos prestarás tu espada, Lyra?',
          pt: 'Vamos escalar a Passagem Pico Gelado para destruir a forja de Kael. Emprestaria sua lâmina, Lyra?',
        },
      },
      {
        speaker: 'Lyra',
        portraitUrl: './portraits/lyra.jpg',
        text: {
          en: 'Ironhold took my mountain home — I’ve waited long enough to repay them. Lead on; my Frost Waltz is ready!',
          es: 'Ironhold me arrebató mi hogar en la montaña — ya esperé demasiado para devolvérselo. ¡Adelante; mi Vals Helado está listo!',
          pt: 'Ironhold tomou meu lar nas montanhas — esperei demais para retribuir. Siga em frente; minha Valsa Gélida está pronta!',
        },
      },
    ],
  },
];

// ============================================================================
// 5 HANDCRAFTED EXPLORABLE BOOK I TOWNS (20x14 SCROLLABLE BIOME HUBS)
// ============================================================================

export const BOOK1_TOWNS: Record<Book1TownId, Book1TownDef> = {
  timbermill: {
    id: 'timbermill',
    act: 1,
    biome: 'heartland',
    backdropUrl: './chronicles/towns/timbermill.jpg',
    name: {
      en: 'Timbermill Village',
      es: 'Aldea Timbermill',
      pt: 'Vila Timbermill',
    },
    subtitle: {
      en: 'Act I • Solarian Heartland Hub',
      es: 'Acto I • Corazón de Solaria',
      pt: 'Ato I • Coração de Solaria',
    },
    overworldPos: { x: 4, y: 11 },
    mapPos: { x: 28.5, y: 41.0 },
    unlockAfterBattle: 0,
    // 20 cols x 11 rows walkable mask over painted timbermill.jpg
    grid: [
      '############.#######',
      '#######.....=..#####',
      '######.......=.#####',
      '####.S........=..###',
      '####.............###',
      '#####.....F.......E#',
      '####...............#',
      '#########.....W#####',
      '#########...########',
      '##########..########',
      '###########E########',
    ],
    spawn: { x: 9, y: 6 },
    companionSpots: [
      { x: 8, y: 5 },
      { x: 12, y: 5 },
      { x: 8, y: 6 },
      { x: 12, y: 6 },
      { x: 10, y: 4 },
      { x: 10, y: 7 },
      { x: 13, y: 3 },
      { x: 6, y: 5 },
      { x: 14, y: 5 },
      { x: 11, y: 8 },
    ],
    npcs: [
      {
        id: 'tm_elder',
        name: { en: 'Village Elder Orin', es: 'Anciano Orin', pt: 'Ancião Orin' },
        x: 7,
        y: 4,
        spriteKey: 'npc_elder',
        color: '#b45309',
        icon: '👴',
        portraitUrl: './portraits/sage.jpg',
        dialogue: {
          en: 'Solaria has known peace for twenty years, Kaelen. Walk east or south through the stone gate to reach the Solaria Overworld!',
          es: 'Solaria conoció veinte años de paz, Kaelen. ¡Sal por la puerta este o sur para recorrer el mapa de Solaria!',
          pt: 'Solaria viveu vinte anos de paz, Kaelen. Saia pelo portão leste ou sul para percorrer o mapa de Solaria!',
        },
        questHintId: 'recruit_sera',
        questHintDialogue: {
          en: 'Sun Cleric Sera came back from the woods! Look for her north of the plaza in the wildflower Chapel Glade.',
          es: '¡La Clériga Solar Sera volvió del bosque! Búscala al norte de la plaza, en el Claro de la Capilla.',
          pt: 'A Clériga Solar Sera voltou da floresta! Procure por ela ao norte da praça, na Clareira da Capela.',
        },
        afterBattle: 5,
        afterDialogue: {
          en: 'Border Keep is ours again! The road south to Stormport Harbor is now open on the Overworld!',
          es: '¡El Fuerte Fronterizo es nuestro otra vez! ¡El camino al sur hacia Puerto Tormenta ya está abierto!',
          pt: 'O Forte da Fronteira é nosso de novo! A estrada ao sul para Porto Tempestade agora está aberta!',
        },
      },
      {
        id: 'tm_guard',
        name: { en: 'Gatekeeper Hal', es: 'Guardia Hal', pt: 'Guarda Hal' },
        x: 16,
        y: 5,
        spriteKey: 'npc_guard',
        color: '#2563eb',
        icon: '🛡️',
        portraitUrl: './portraits/wren.jpg',
        dialogue: {
          en: 'Step onto the Eastern or Southern Gate to march out onto the Solaria Overworld! Keep your steel sharp.',
          es: '¡Cruza la Puerta Este o Sur para salir al mapa de Solaria! Mantén tu espada afilada.',
          pt: 'Atravesse o Portão Leste ou Sul para sair ao mapa de Solaria! Mantenha sua lâmina afiada.',
        },
        questHintId: 'recruit_rowan',
        questHintDialogue: {
          en: 'A ranger named Rowan is up by the Eastern Watchtower right behind me — go talk to him before marching on Border Keep!',
          es: 'Un montaraz llamado Rowan está junto a la Torre Este justo detrás de mí — ¡habla con él antes de ir al Fuerte Fronterizo!',
          pt: 'Um patrulheiro chamado Rowan está junto à Torre Leste logo atrás de mim — fale com ele antes de ir ao Forte da Fronteira!',
        },
      },
      {
        id: 'tm_baker',
        name: { en: 'Baker Maren', es: 'Panadera Maren', pt: 'Padeira Maren' },
        x: 5,
        y: 6,
        spriteKey: 'npc_villager',
        color: '#d97706',
        icon: '🥖',
        portraitUrl: './portraits/sera.jpg',
        dialogue: {
          en: 'Fresh honey loaves for the Dawnblade Company! Visit the glowing Sun Chapel Sanctuary whenever a hero reaches Level 10.',
          es: '¡Pan de miel fresco para la Compañía del Alba! Visita el Santuario de la Capilla cuando un héroe alcance el Nivel 10.',
          pt: 'Pães de mel frescos para a Companhia da Aurora! Visite o Santuário da Capela quando um herói chegar ao Nível 10.',
        },
        afterBattle: 2,
        afterDialogue: {
          en: 'Thank you for saving Timbermill from those raiders! Everyone in the square is cheering your name!',
          es: '¡Gracias por salvar a Timbermill de esos invasores! ¡Toda la plaza vitorea tu nombre!',
          pt: 'Obrigado por salvar Timbermill daqueles invasores! Toda a praça está comemorando o seu nome!',
        },
      },
    ],
    inspectables: [
      {
        id: 'tm_sign',
        x: 13,
        y: 4,
        icon: '🪧',
        title: { en: 'Timbermill Signpost', es: 'Cartel de Timbermill', pt: 'Placa de Timbermill' },
        text: {
          en: 'East: Dawnbridge & Border Keep • South: Stormport Harbor Road • North: Chapel Glade of the First Dawn.',
          es: 'Este: Puente del Alba y Fuerte Fronterizo • Sur: Camino a Puerto Tormenta • Norte: Claro de la Capilla.',
          pt: 'Leste: Ponte da Aurora e Forte da Fronteira • Sul: Estrada de Porto Tempestade • Norte: Clareira da Capela.',
        },
      },
      {
        id: 'tm_blessing',
        x: 9,
        y: 1,
        icon: '✨',
        title: { en: 'Dawnlight Basin', es: 'Fuente del Alba', pt: 'Fonte da Aurora' },
        text: {
          en: 'Warm sunlight shimmers inside the ancient chapel glade stone. Touching it fills Kaelen with vitality!',
          es: 'Una cálida luz solar brilla en la piedra antigua del claro. ¡Tocarla llena a Kaelen de vitalidad!',
          pt: 'A luz quente do sol brilha na pedra antiga da clareira. Tocá-la enche Kaelen de vitalidade!',
        },
        blessing: {
          id: 'blessing_timbermill_hp',
          stat: 'maxHp',
          amount: 2,
          banner: {
            en: '✨ Dawnlight Blessing: Kaelen gained +2 Max HP!',
            es: '✨ Bendición del Alba: ¡Kaelen ganó +2 HP Máx!',
            pt: '✨ Bênção da Aurora: Kaelen ganhou +2 HP Máx!',
          },
        },
      },
    ],
  },

  stormport: {
    id: 'stormport',
    act: 2,
    biome: 'coast',
    backdropUrl: './chronicles/towns/stormport.jpg',
    name: {
      en: 'Stormport Harbor',
      es: 'Puerto Tormenta',
      pt: 'Porto Tempestade',
    },
    subtitle: {
      en: 'Act II • Sunken Coast Port',
      es: 'Acto II • Costa Hundida',
      pt: 'Ato II • Costa Submersa',
    },
    overworldPos: { x: 8, y: 19 },
    mapPos: { x: 37.5, y: 69.0 },
    unlockAfterBattle: 5,
    // 20 cols x 11 rows walkable mask over painted stormport.jpg
    grid: [
      '#########=E#########',
      '#########==#####==E#',
      '#########==####===##',
      '######....F...==####',
      '####............W###',
      '###.............####',
      '###S...........#####',
      '######===##===######',
      '######===##===######',
      '######===##===######',
      '~~~~~~~~~~~~~~~~~~~~',
    ],
    spawn: { x: 10, y: 5 },
    companionSpots: [
      { x: 6, y: 3 },
      { x: 13, y: 3 },
      { x: 4, y: 4 },
      { x: 14, y: 5 },
      { x: 5, y: 6 },
      { x: 10, y: 6 },
      { x: 6, y: 7 },
      { x: 13, y: 7 },
      { x: 9, y: 1 },
      { x: 14, y: 3 },
    ],
    npcs: [
      {
        id: 'sp_harbormaster',
        name: { en: 'Harbormaster Cole', es: 'Capitán de Puerto Cole', pt: 'Mestre do Porto Cole' },
        x: 8,
        y: 4,
        spriteKey: 'npc_merchant',
        color: '#0284c7',
        icon: '⚓',
        portraitUrl: './portraits/corvus.jpg',
        dialogue: {
          en: 'Ironhold’s black galleys blockaded the outer reef! Step north or northeast to return to the Solaria Overworld.',
          es: '¡Las galeras negras de Ironhold bloquearon el arrecife! Sal al norte o noreste para volver al mapa de Solaria.',
          pt: 'As galés negras de Ironhold bloquearam o recife! Saia ao norte ou nordeste para voltar ao mapa de Solaria.',
        },
        questHintId: 'recruit_bram',
        questHintDialogue: {
          en: 'Old Axe-Master Bram is down on the Right Pier by the harbor bell staring down the enemy fleet — go recruit him before storming the docks!',
          es: 'El viejo Maestro del Hacha Bram está en el Muelle Derecho junto a la campana mirando la flota — ¡reclútalo antes de atacar!',
          pt: 'O velho Mestre do Machado Bram está no Píer Direito junto ao sino encarando a frota — recrute-o antes de atacar!',
        },
        afterBattle: 10,
        afterDialogue: {
          en: 'You drove Vespera from the Temple of Tides! The road into the Redrock Canyons is open on the Overworld!',
          es: '¡Expulsaste a Vespera del Templo de las Mareas! ¡El camino a los Cañones Roca Roja está abierto!',
          pt: 'Você expulsou Vespera do Templo das Marés! A estrada para os Cânions Pedra Vermelha está aberta!',
        },
      },
      {
        id: 'sp_sailor',
        name: { en: 'Deckhand Pip', es: 'Marinero Pip', pt: 'Marinheiro Pip' },
        x: 7,
        y: 8,
        spriteKey: 'npc_sailor',
        color: '#0d9488',
        icon: '🧭',
        portraitUrl: './portraits/percy.jpg',
        dialogue: {
          en: 'The sea wind carries iron smoke from the Temple of Tides. Watch out for Admiral Vespera’s lightning spells!',
          es: 'El viento marino trae humo de hierro del Templo de las Mareas. ¡Cuidado con los rayos de la Almirante Vespera!',
          pt: 'O vento do mar traz fumaça de ferro do Templo das Marés. Cuidado com os raios da Almirante Vespera!',
        },
      },
    ],
    inspectables: [
      {
        id: 'sp_bell',
        x: 12,
        y: 9,
        icon: '✨',
        title: { en: 'Tidecaller Bell', es: 'Campana de las Mareas', pt: 'Sino das Marés' },
        text: {
          en: 'Ringing the weathered bronze harbor bell steadies the Dawnblade Company’s footing!',
          es: '¡Tocar la antigua campana de bronce del puerto fortalece el paso de la Compañía!',
          pt: 'Tocar o antigo sino de bronze do porto firma o passo da Companhia!',
        },
        blessing: {
          id: 'blessing_stormport_agi',
          stat: 'agi',
          amount: 1,
          banner: {
            en: '✨ Sea-Wind Blessing: Kaelen gained +1 AGI!',
            es: '✨ Bendición del Viento Marino: ¡Kaelen ganó +1 AGI!',
            pt: '✨ Bênção do Vento Marinho: Kaelen ganhou +1 AGI!',
          },
        },
      },
    ],
  },

  dustwater: {
    id: 'dustwater',
    act: 3,
    biome: 'canyon',
    backdropUrl: './chronicles/towns/dustwater.jpg',
    name: {
      en: 'Dustwater Oasis',
      es: 'Oasis de Dustwater',
      pt: 'Oásis Dustwater',
    },
    subtitle: {
      en: 'Act III • Redrock Caravan Hub',
      es: 'Acto III • Caravanas de Roca Roja',
      pt: 'Ato III • Caravanas de Pedra Vermelha',
    },
    overworldPos: { x: 18, y: 14 },
    mapPos: { x: 56.5, y: 54.0 },
    unlockAfterBattle: 10,
    // 20 cols x 11 rows walkable mask over painted dustwater.jpg
    grid: [
      '##########.#########',
      '#########..#########',
      '########....###..###',
      '#####.S..........###',
      '#E................E#',
      '#####....~~~~......#',
      '######...~~~~......#',
      '######...~~~~....W##',
      '#######...........##',
      '########...F..######',
      '####################',
    ],
    spawn: { x: 9, y: 8 },
    companionSpots: [
      { x: 8, y: 3 },
      { x: 10, y: 3 },
      { x: 13, y: 3 },
      { x: 16, y: 5 },
      { x: 16, y: 6 },
      { x: 8, y: 9 },
      { x: 13, y: 9 },
      { x: 6, y: 5 },
      { x: 17, y: 5 },
      { x: 11, y: 2 },
    ],
    npcs: [
      {
        id: 'dw_guide',
        name: { en: 'Caravan Master Tariq', es: 'Maestro de Caravana Tariq', pt: 'Mestre de Caravana Tariq' },
        x: 7,
        y: 6,
        spriteKey: 'npc_merchant',
        color: '#d97706',
        icon: '🐫',
        portraitUrl: './portraits/bram.jpg',
        dialogue: {
          en: 'Welcome to Dustwater! Rest by the oasis pool, promote your Level 10 heroes at the Sanctuary, and brave the canyons.',
          es: '¡Bienvenido a Dustwater! Descansa junto al oasis, asciende a tus héroes Nivel 10 en el Santuario y cruza los cañones.',
          pt: 'Bem-vindo a Dustwater! Descanse junto ao oásis, promova seus heróis Nível 10 no Santuário e atravesse os cânions.',
        },
        questHintId: 'recruit_aldric',
        questHintDialogue: {
          en: 'Elder Aldric is studying the Ancient Obelisk in the northeast ruins of the oasis — speak with him before taking the Redrock Trail!',
          es: 'El Sabio Aldric estudia el Obelisco Antiguo en las ruinas al noreste — ¡habla con él antes de tomar el Sendero Roca Roja!',
          pt: 'O Ancião Aldric está estudando o Obelisco Antigo nas ruínas a nordeste — fale com ele antes de pegar a Trilha Pedra Vermelha!',
        },
        afterBattle: 15,
        afterDialogue: {
          en: 'Warden Garrick yielded the Canyon Gate! The northern road up into the Frostpeak Alps is finally clear!',
          es: '¡El Guardián Garrick cedió la Puerta del Cañón! ¡El camino al norte hacia los Alpes Picohelado está despejado!',
          pt: 'O Guardião Garrick cedeu o Portão do Cânion! A estrada ao norte para os Alpes Pico Gelado está livre!',
        },
      },
      {
        id: 'dw_miner',
        name: { en: 'Freed Miner Dax', es: 'Minero Libre Dax', pt: 'Mineiro Livre Dax' },
        x: 14,
        y: 8,
        spriteKey: 'npc_guard',
        color: '#92400e',
        icon: '⛏️',
        portraitUrl: './portraits/garrick.jpg',
        dialogue: {
          en: 'Ironhold is hauling star-iron out of the Ironvein Mine day and night. Warden Garrick guards the gate himself.',
          es: 'Ironhold extrae hierro estelar de la Mina Venahierro día y noche. El propio Guardián Garrick custodia la puerta.',
          pt: 'Ironhold extrai ferro estelar da Mina Veioferro dia e noite. O próprio Guardião Garrick guarda o portão.',
        },
      },
    ],
    inspectables: [
      {
        id: 'dw_whetstone',
        x: 16,
        y: 2,
        icon: '✨',
        title: { en: 'Star-Iron Whetstone', es: 'Piedra de Hierro Estelar', pt: 'Pedra de Ferro Estelar' },
        text: {
          en: 'Kaelen hones the Dawnblade on a fallen shard of meteoric iron beside the obelisk — its edge gleams brighter than ever!',
          es: 'Kaelen afila la Hoja del Alba en un fragmento de hierro meteórico junto al obelisco — ¡su filo brilla más que nunca!',
          pt: 'Kaelen afia a Lâmina da Aurora em um fragmento de ferro meteórico junto ao obelisco — seu fio brilha mais do que nunca!',
        },
        blessing: {
          id: 'blessing_dustwater_atk',
          stat: 'atk',
          amount: 1,
          banner: {
            en: '✨ Star-Iron Honing: Kaelen gained +1 ATK!',
            es: '✨ Afilado Estelar: ¡Kaelen ganó +1 ATK!',
            pt: '✨ Afiação Estelar: Kaelen ganhou +1 ATK!',
          },
        },
      },
    ],
  },

  snowdrift: {
    id: 'snowdrift',
    act: 4,
    biome: 'alpine',
    backdropUrl: './chronicles/towns/snowdrift.jpg',
    name: {
      en: 'Snowdrift Village',
      es: 'Aldea Snowdrift',
      pt: 'Vila Snowdrift',
    },
    subtitle: {
      en: 'Act IV • Frostpeak Frontier',
      es: 'Acto IV • Frontera Picohelado',
      pt: 'Ato IV • Fronteira Pico Gelado',
    },
    overworldPos: { x: 22, y: 5 },
    mapPos: { x: 72.5, y: 33.5 },
    unlockAfterBattle: 15,
    // 20 cols x 11 rows walkable mask over painted snowdrift.jpg
    grid: [
      '####################',
      '#######~~~~~~~######',
      '##########...#######',
      '#####.S.......######',
      '#####.........######',
      '######....F.......E#',
      '######.............#',
      '######........W#####',
      '#########...########',
      '##########..########',
      '###########E########',
    ],
    spawn: { x: 9, y: 6 },
    companionSpots: [
      { x: 7, y: 5 },
      { x: 12, y: 5 },
      { x: 8, y: 6 },
      { x: 12, y: 6 },
      { x: 10, y: 4 },
      { x: 10, y: 7 },
      { x: 14, y: 5 },
      { x: 16, y: 6 },
      { x: 10, y: 8 },
      { x: 9, y: 3 },
    ],
    npcs: [
      {
        id: 'sd_elder',
        name: { en: 'Elder Freya', es: 'Anciana Freya', pt: 'Anciã Freya' },
        x: 9,
        y: 4,
        spriteKey: 'npc_priestess',
        color: '#0ea5e9',
        icon: '❄️',
        portraitUrl: './portraits/mona.jpg',
        dialogue: {
          en: 'The mountain winds bite hard, Kaelen. Warm yourselves at our hearth before marching toward the Ice Spire Citadel.',
          es: 'El viento de la montaña muerde fuerte, Kaelen. Caliéntense en nuestra hoguera antes de marchar a la Ciudadela Aguja de Hielo.',
          pt: 'O vento da montanha corta fundo, Kaelen. Aqueçam-se na fogueira antes de marchar para a Cidadela Pico de Gelo.',
        },
        questHintId: 'recruit_lyra',
        questHintDialogue: {
          en: 'A silver-haired swordswoman named Lyra is meditating right in front of the Frozen Lake Ice Shrine — go speak with her!',
          es: 'Una espadachina de cabello plateado llamada Lyra medita frente al Santuario de Hielo del lago — ¡ve a hablar con ella!',
          pt: 'Uma espadachim de cabelos prateados chamada Lyra está meditando em frente ao Santuário de Gelo do lago — vá falar com ela!',
        },
        afterBattle: 20,
        afterDialogue: {
          en: 'High Artificer Kael is defeated! The eastern ridge to the Obsidian Frontier lies open before the Dawnblade Company!',
          es: '¡El Alto Artífice Kael ha caído! ¡La cresta este hacia la Frontera Obsidiana está abierta!',
          pt: 'O Alto Artífice Kael foi derrotado! A crista leste para a Fronteira Obsidiana está aberta!',
        },
      },
      {
        id: 'sd_smith',
        name: { en: 'Frost-Smith Tor', es: 'Herrero Tor', pt: 'Ferreiro Tor' },
        x: 7,
        y: 7,
        spriteKey: 'npc_blacksmith',
        color: '#475569',
        icon: '🔨',
        portraitUrl: './portraits/tilly.jpg',
        dialogue: {
          en: 'Word says Warden Garrick himself is questioning Malakor’s orders. Keep your eyes open in the snowfields!',
          es: 'Dicen que el propio Guardián Garrick duda de las órdenes de Malakor. ¡Mantén los ojos abiertos en la nieve!',
          pt: 'Dizem que o próprio Guardião Garrick está questionando as ordens de Malakor. Fique atento nos campos nevados!',
        },
      },
    ],
    inspectables: [
      {
        id: 'sd_hearth',
        x: 11,
        y: 2,
        icon: '✨',
        title: { en: 'Glacial Wardstone', es: 'Piedra Guardiana Glacial', pt: 'Pedra Guardiã Glacial' },
        text: {
          en: 'An ancient alpine wardstone at the ice shrine imbues Kaelen’s armor with frost-forged resilience!',
          es: '¡Una antigua piedra alpina en el santuario imbuye la armadura de Kaelen con resistencia forjada en escarcha!',
          pt: 'Uma antiga pedra alpina no santuário fortalece a armadura de Kaelen com resistência forjada no gelo!',
        },
        blessing: {
          id: 'blessing_snowdrift_def',
          stat: 'def',
          amount: 1,
          banner: {
            en: '✨ Alpine Ward: Kaelen gained +1 DEF!',
            es: '✨ Guarda Alpina: ¡Kaelen ganó +1 DEF!',
            pt: '✨ Proteção Alpina: Kaelen ganhou +1 DEF!',
          },
        },
      },
    ],
  },

  obsidian_camp: {
    id: 'obsidian_camp',
    act: 5,
    biome: 'obsidian',
    backdropUrl: './chronicles/towns/obsidian_camp.jpg',
    name: {
      en: 'Obsidian Siege Camp',
      es: 'Campamento de Asedio Obsidiana',
      pt: 'Acampamento de Cerco Obsidiana',
    },
    subtitle: {
      en: 'Act V • Final Assault Staging',
      es: 'Acto V • Asalto Final',
      pt: 'Ato V • Assalto Final',
    },
    overworldPos: { x: 29, y: 11 },
    mapPos: { x: 75.0, y: 56.5 },
    unlockAfterBattle: 20,
    // 20 cols x 11 rows walkable mask over painted obsidian_camp.jpg
    grid: [
      '####################',
      '####################',
      '#########...########',
      '###.S........#######',
      '####...........W####',
      '##E.......F.......E#',
      '####..............##',
      '######...........###',
      '#########...########',
      '##########E#########',
      '####################',
    ],
    spawn: { x: 10, y: 7 },
    companionSpots: [
      { x: 7, y: 5 },
      { x: 14, y: 6 },
      { x: 7, y: 6 },
      { x: 13, y: 7 },
      { x: 8, y: 4 },
      { x: 10, y: 3 },
      { x: 8, y: 7 },
      { x: 12, y: 7 },
      { x: 5, y: 4 },
      { x: 15, y: 6 },
    ],
    npcs: [
      {
        id: 'ob_quartermaster',
        name: { en: 'Marshal Bren', es: 'Mariscal Bren', pt: 'Marechal Bren' },
        x: 12,
        y: 4,
        spriteKey: 'npc_guard',
        color: '#dc2626',
        icon: '⚔️',
        portraitUrl: './portraits/garrick.jpg',
        dialogue: {
          en: 'The Obsidian Citadel looms just east of camp. Make sure every hero is promoted at the Sanctuary before crossing the Ashfall Wastes!',
          es: 'La Ciudadela Obsidiana se alza al este. ¡Asegúrate de ascender a todos tus héroes en el Santuario antes de cruzar!',
          pt: 'A Cidadela Obsidiana ergue-se ao leste. Promova todos os heróis no Santuário antes de cruzar as Terras das Cinzas!',
        },
        afterBattle: 25,
        afterDialogue: {
          en: 'High Regent Malakor is vanquished! Solaria is free — and Book II: The Sunken Crown awaits in the War Tent!',
          es: '¡El Alto Regente Malakor fue vencido! ¡Solaria es libre — y el Libro II: La Corona Hundida espera en la Tienda de Guerra!',
          pt: 'O Alto Regente Malakor foi derrotado! Solaria está livre — e o Livro II: A Coroa Submersa aguarda na Tenda de Guerra!',
        },
      },
    ],
    inspectables: [
      {
        id: 'ob_banner',
        x: 10,
        y: 2,
        icon: '✨',
        title: { en: 'Standard of the First Dawn', es: 'Estandarte del Primer Alba', pt: 'Estandarte da Primeira Aurora' },
        text: {
          en: 'Touching the golden Dawnblade battle standard fills Kaelen with unshakable arcane resolve!',
          es: '¡Tocar el estandarte dorado de la Hoja del Alba llena a Kaelen de determinación arcana!',
          pt: 'Tocar o estandarte dourado da Lâmina da Aurora enche Kaelen de determinação arcana!',
        },
        blessing: {
          id: 'blessing_obsidian_mp',
          stat: 'maxMp',
          amount: 4,
          banner: {
            en: '✨ Dawnblade Resolve: Kaelen gained +4 Max MP!',
            es: '✨ Determinación del Alba: ¡Kaelen ganó +4 MP Máx!',
            pt: '✨ Determinação da Aurora: Kaelen ganhou +4 MP Máx!',
          },
        },
      },
    ],
  },
};

export const BOOK1_TOWN_LIST: Book1TownDef[] = [
  BOOK1_TOWNS.timbermill,
  BOOK1_TOWNS.stormport,
  BOOK1_TOWNS.dustwater,
  BOOK1_TOWNS.snowdrift,
  BOOK1_TOWNS.obsidian_camp,
];

// ============================================================================
// SOLARIA OVERWORLD MAP (36 COLS x 24 ROWS — CONTINUOUS BOOK I CONTINENT)
// Tile legend:
//   'g' heartland grass   | 'T' forest/woods   | '=' road / bridge
//   '~' ocean / river     | 'c' coast sand     | 'd' canyon desert
//   '^' mountain / cliff  | 's' alpine snow    | 'o' obsidian volcanic
//   'l' lava chasm        | 'H' town hub tile
// ============================================================================

export const SOLARIA_OVERWORLD_COLS = 36;
export const SOLARIA_OVERWORLD_ROWS = 24;

export const SOLARIA_OVERWORLD_GRID: string[] = [
  '~~~~~~TTTTTTTT^^^^^^ssssssssss^^^^^^',
  '~~~~TTTTggggTT^^^^sssss===sssss^^^oo',
  '~~~TTggggggggT^^^sss=======ssss^^ooo',
  '~~TTgggTgggggT^^sss==~~~~==ssss^^ooo',
  '~~TggggggggggT^^ss==~~~~~~==sss^^ooo',
  '~~TggTTggggggT^^ss===sH=====sss^^ooo',
  '~~TggggggggggT^^sss==ssssss==ss^^ooo',
  '~~TggggTgggggT^^^ss==ssssss==ss^^ooo',
  '~~TggggggggggT^^^ss==ssssss==ss^^ooo',
  '~~Tgg=======gT^^^dd==dd^^^d==oo^^ooo',
  '~~Tg==ggggg==T^^^dd==dd^^^d==ooooooo',
  '~~TgH============dd==dd^^^o==H===ooo',
  '~~Tg==ggggg==T^^^dd==dd^^^o==oooo=oo',
  '~~Tgg=ggggg==T^^^dd==dd^^^o==lool=oo',
  '~~Tgg=ggggg==^^^^dH====^^^ooo====ooo',
  '~~Tgg=ggggggg^^^^dd==dd^^^oo==l==ooo',
  '~~Tcc=ccccccc^^^^dd==dd^^^oo==o==ooo',
  '~~ccc=ccccccc^^^^dd====^^^oo=====ooo',
  '~~ccc====cccc^^^^dddddd^^^oooooooooo',
  '~~ccccccH====~~~~dddddd^^^oooooooooo',
  '~~~ccccccc==~~~~~dddddd^^^^ooooooooo',
  '~~~~cccccc========ddddd^^^^^oooooooo',
  '~~~~~cccccccccc~~~ddddd^^^^^^ooooooo',
  '~~~~~~~~~~~~~~~~~~ddddd~~~~~~~oooooo',
];

export const SOLARIA_OVERWORLD_GATES: OverworldGateDef[] = [
  {
    x: 5,
    y: 16,
    requiredBattleNumber: 5,
    label: {
      en: 'Southern Coast Road (Clear Battle 5: Border Keep)',
      es: 'Camino Costero Sur (Supera Batalla 5: Fuerte Fronterizo)',
      pt: 'Estrada Costeira Sul (Vença Batalha 5: Forte da Fronteira)',
    },
  },
  {
    x: 15,
    y: 11,
    requiredBattleNumber: 10,
    label: {
      en: 'Redrock Canyon Pass (Clear Battle 10: Temple of Tides)',
      es: 'Paso del Cañón Roca Roja (Supera Batalla 10: Templo de las Mareas)',
      pt: 'Passagem Pedra Vermelha (Vença Batalha 10: Templo das Marés)',
    },
  },
  {
    x: 19,
    y: 8,
    requiredBattleNumber: 15,
    label: {
      en: 'Frostpeak Ascent (Clear Battle 15: Canyon Gate)',
      es: 'Ascenso a Picohelado (Supera Batalla 15: Puerta del Cañón)',
      pt: 'Subida Pico Gelado (Vença Batalha 15: Portão do Cânion)',
    },
  },
  {
    x: 27,
    y: 9,
    requiredBattleNumber: 20,
    label: {
      en: 'Obsidian Frontier Gate (Clear Battle 20: Ice Spire)',
      es: 'Puerta Obsidiana (Supera Batalla 20: Aguja de Hielo)',
      pt: 'Portão Obsidiana (Vença Batalha 20: Pico de Gelo)',
    },
  },
];

export const SOLARIA_BATTLE_NODES: OverworldBattleNode[] = [
  // Act I — Solarian Heartland
  { battleNumber: 1, battleId: 'chronicles_b1_dawnbridge', act: 1, x: 7, y: 11, mapPos: { x: 22.5, y: 35.5 }, shortName: { en: 'B1: Dawnbridge', es: 'B1: Puente del Alba', pt: 'B1: Ponte da Aurora' } },
  { battleNumber: 2, battleId: 'chronicles_b2_timbermill', act: 1, x: 10, y: 11, mapPos: { x: 31.5, y: 47.0 }, shortName: { en: 'B2: Timbermill', es: 'B2: Timbermill', pt: 'B2: Timbermill' } },
  { battleNumber: 3, battleId: 'chronicles_b3_whispering_woods', act: 1, x: 11, y: 9, mapPos: { x: 36.0, y: 38.0 }, shortName: { en: 'B3: Whispering Woods', es: 'B3: Bosque Susurrante', pt: 'B3: Floresta Sussurrante' } },
  { battleNumber: 4, battleId: 'chronicles_b4_suncrest_ford', act: 1, x: 12, y: 13, mapPos: { x: 38.5, y: 33.5 }, shortName: { en: 'B4: Suncrest Ford', es: 'B4: Vado Crestasol', pt: 'B4: Vau Cristassol' } },
  { battleNumber: 5, battleId: 'chronicles_b5_border_keep', act: 1, x: 13, y: 11, mapPos: { x: 43.5, y: 31.5 }, shortName: { en: 'B5: Border Keep', es: 'B5: Fuerte Fronterizo', pt: 'B5: Forte da Fronteira' } },
  // Act II — Sunken Coast
  { battleNumber: 6, battleId: 'chronicles_b6_stormport', act: 2, x: 5, y: 18, mapPos: { x: 26.5, y: 57.5 }, shortName: { en: 'B6: Stormport', es: 'B6: Puerto Tormenta', pt: 'B6: Porto Tempestade' } },
  { battleNumber: 7, battleId: 'chronicles_b7_pier_of_iron', act: 2, x: 11, y: 19, mapPos: { x: 33.5, y: 73.5 }, shortName: { en: 'B7: Pier of Iron', es: 'B7: Muelle de Hierro', pt: 'B7: Píer de Ferro' } },
  { battleNumber: 8, battleId: 'chronicles_b8_saltmarsh', act: 2, x: 10, y: 21, mapPos: { x: 40.5, y: 77.5 }, shortName: { en: 'B8: Saltmarsh', es: 'B8: Marisma Salada', pt: 'B8: Pântano Salgado' } },
  { battleNumber: 9, battleId: 'chronicles_b9_sunken_courtyard', act: 2, x: 13, y: 21, mapPos: { x: 32.5, y: 85.0 }, shortName: { en: 'B9: Sunken Courtyard', es: 'B9: Patio Hundido', pt: 'B9: Pátio Submerso' } },
  { battleNumber: 10, battleId: 'chronicles_b10_sunken_temple_hall', act: 2, x: 16, y: 21, mapPos: { x: 22.5, y: 89.5 }, shortName: { en: 'B10: Sunken Temple', es: 'B10: Templo Hundido', pt: 'B10: Templo Submerso' } },
  // Act III — Redrock Canyons
  { battleNumber: 11, battleId: 'chronicles_b11_sunscorched_mesa', act: 3, x: 19, y: 11, mapPos: { x: 46.5, y: 62.5 }, shortName: { en: 'B11: Sunscorched Mesa', es: 'B11: Meseta Abrasada', pt: 'B11: Planalto Abrasado' } },
  { battleNumber: 12, battleId: 'chronicles_b12_redrock_ambush', act: 3, x: 19, y: 13, mapPos: { x: 48.5, y: 56.0 }, shortName: { en: 'B12: Canyon Ambush', es: 'B12: Emboscada Cañón', pt: 'B12: Emboscada Cânion' } },
  { battleNumber: 13, battleId: 'chronicles_b13_dustwater_town', act: 3, x: 21, y: 14, mapPos: { x: 58.5, y: 64.0 }, shortName: { en: 'B13: Dustwater Town', es: 'B13: Pueblo Dustwater', pt: 'B13: Vila Dustwater' } },
  { battleNumber: 14, battleId: 'chronicles_b14_ironvein_mine', act: 3, x: 20, y: 17, mapPos: { x: 64.0, y: 52.0 }, shortName: { en: 'B14: Ironvein Mine', es: 'B14: Mina Venahierro', pt: 'B14: Mina Veioferro' } },
  { battleNumber: 15, battleId: 'chronicles_b15_canyon_fortress', act: 3, x: 19, y: 9, mapPos: { x: 51.5, y: 38.5 }, shortName: { en: 'B15: Canyon Fortress', es: 'B15: Fortaleza Cañón', pt: 'B15: Fortaleza Cânion' } },
  // Act IV — Frostpeak Alps
  { battleNumber: 16, battleId: 'chronicles_b16_frostpeak_pass', act: 4, x: 19, y: 6, mapPos: { x: 51.0, y: 27.5 }, shortName: { en: 'B16: Frostpeak Pass', es: 'B16: Paso Picohelado', pt: 'B16: Passagem Pico Gelado' } },
  { battleNumber: 17, battleId: 'chronicles_b17_frozen_lake', act: 4, x: 22, y: 2, mapPos: { x: 69.5, y: 25.5 }, shortName: { en: 'B17: Mirror Lake', es: 'B17: Lago Espejo', pt: 'B17: Lago Espelho' } },
  { battleNumber: 18, battleId: 'chronicles_b18_snowdrift_village', act: 4, x: 25, y: 5, mapPos: { x: 63.0, y: 31.0 }, shortName: { en: 'B18: Snowdrift Relief', es: 'B18: Rescate Snowdrift', pt: 'B18: Resgate Snowdrift' } },
  { battleNumber: 19, battleId: 'chronicles_b19_artificer_foundry', act: 4, x: 27, y: 4, mapPos: { x: 77.0, y: 22.0 }, shortName: { en: 'B19: Artificer Forge', es: 'B19: Forja Artífice', pt: 'B19: Forja Artífice' } },
  { battleNumber: 20, battleId: 'chronicles_b20_ice_spire_citadel', act: 4, x: 27, y: 7, mapPos: { x: 79.5, y: 13.5 }, shortName: { en: 'B20: Ice Spire', es: 'B20: Aguja de Hielo', pt: 'B20: Pico de Gelo' } },
  // Act V — Obsidian Frontier
  { battleNumber: 21, battleId: 'chronicles_b21_ashfall_wastes', act: 5, x: 27, y: 11, mapPos: { x: 72.5, y: 64.5 }, shortName: { en: 'B21: Ashfall Wastes', es: 'B21: Tierras Ceniza', pt: 'B21: Terras Cinzas' } },
  { battleNumber: 22, battleId: 'chronicles_b22_shattered_causeway', act: 5, x: 32, y: 11, mapPos: { x: 81.5, y: 56.5 }, shortName: { en: 'B22: Shattered Span', es: 'B22: Calzada Rota', pt: 'B22: Ponte Quebrada' } },
  { battleNumber: 23, battleId: 'chronicles_b23_obsidian_bastion', act: 5, x: 33, y: 14, mapPos: { x: 86.5, y: 53.0 }, shortName: { en: 'B23: Obsidian Bastion', es: 'B23: Bastión Obsidiana', pt: 'B23: Bastião Obsidiana' } },
  { battleNumber: 24, battleId: 'chronicles_b24_obsidian_cathedral', act: 5, x: 30, y: 17, mapPos: { x: 88.0, y: 48.0 }, shortName: { en: 'B24: Obsidian Hall', es: 'B24: Catedral Obsidiana', pt: 'B24: Catedral Obsidiana' } },
  { battleNumber: 25, battleId: 'chronicles_b25_obsidian_throne', act: 5, x: 33, y: 17, mapPos: { x: 90.5, y: 40.5 }, shortName: { en: 'B25: Obsidian Throne', es: 'B25: Trono Obsidiana', pt: 'B25: Trono Obsidiana' } },
];

/** Ordered landmark route connecting Towns & Battle Nodes along the painted Solaria roads */
export const SOLARIA_ROUTE_ORDER: string[] = [
  'town:timbermill',
  'battle:1',
  'battle:2',
  'battle:3',
  'battle:4',
  'battle:5',
  'town:stormport',
  'battle:6',
  'battle:7',
  'battle:8',
  'battle:9',
  'battle:10',
  'town:dustwater',
  'battle:11',
  'battle:12',
  'battle:13',
  'battle:14',
  'battle:15',
  'town:snowdrift',
  'battle:16',
  'battle:17',
  'battle:18',
  'battle:19',
  'battle:20',
  'town:obsidian_camp',
  'battle:21',
  'battle:22',
  'battle:23',
  'battle:24',
  'battle:25',
];

// ============================================================================
// PROGRESSION, QUEST GATING & SHARED A* PATHFINDING HELPERS
// ============================================================================

export function getHighestBook1ClearedNumber(progress: ChroniclesProgress): number {
  let highest = 0;
  for (const node of SOLARIA_BATTLE_NODES) {
    if (progress.clearedBattleIds.includes(node.battleId)) {
      highest = Math.max(highest, node.battleNumber);
    }
  }
  return highest;
}

/**
 * Checks whether a recruitment quest is already satisfied (either completed explicitly
 * or grandfathered in because an existing save already cleared its unlocked battle).
 */
export function isRecruitQuestComplete(
  quest: Book1RecruitQuestDef,
  progress: ChroniclesProgress
): boolean {
  if (progress.completedQuests?.includes(quest.id)) return true;
  const highest = getHighestBook1ClearedNumber(progress);
  return highest >= quest.unlocksBattleNumber;
}

/**
 * Returns the active (available & not yet completed) recruitment quest in a specific town, if any.
 */
export function getActiveQuestInTown(
  townId: Book1TownId,
  progress: ChroniclesProgress
): Book1RecruitQuestDef | null {
  const highest = getHighestBook1ClearedNumber(progress);
  return (
    BOOK1_RECRUIT_QUESTS.find(
      (q) =>
        q.townId === townId &&
        highest >= q.availableAfterBattle &&
        !isRecruitQuestComplete(q, progress)
    ) ?? null
  );
}

/**
 * Returns the recruitment quest currently blocking a given Book I battle number, or null if unlocked.
 */
export function getBlockingQuestForBattle(
  battleNumber: number,
  progress: ChroniclesProgress
): Book1RecruitQuestDef | null {
  return (
    BOOK1_RECRUIT_QUESTS.find(
      (q) =>
        battleNumber >= q.unlocksBattleNumber &&
        !isRecruitQuestComplete(q, progress)
    ) ?? null
  );
}

/**
 * Returns the current highest-priority story objective banner for Book I exploration.
 */
export function getBook1Objective(
  progress: ChroniclesProgress,
  lang: LanguageId
): { text: string; townId?: Book1TownId; battleNumber?: number; isQuest: boolean } {
  const highest = getHighestBook1ClearedNumber(progress);
  const nextBattleNumber = Math.min(25, highest + 1);

  if (highest >= 25) {
    return {
      text: pickLoc(
        {
          en: 'Book I Complete! Open the War Tent to begin Book II: The Sunken Crown or replay any battle.',
          es: '¡Libro I Completo! Abre la Tienda de Guerra para empezar el Libro II o repetir batallas.',
          pt: 'Livro I Completo! Abra a Tenda de Guerra para iniciar o Livro II ou repetir batalhas.',
        },
        lang
      ),
      isQuest: false,
    };
  }

  const blockingQuest = getBlockingQuestForBattle(nextBattleNumber, progress);
  if (blockingQuest && highest >= blockingQuest.availableAfterBattle) {
    return {
      text: pickLoc(blockingQuest.objectiveHint, lang),
      townId: blockingQuest.townId,
      isQuest: true,
    };
  }

  const nextNode = SOLARIA_BATTLE_NODES.find((n) => n.battleNumber === nextBattleNumber);
  if (nextNode) {
    const label = pickLoc(nextNode.shortName, lang);
    return {
      text: pickLoc(
        {
          en: `March on the Solaria Overworld to ${label}!`,
          es: `¡Marcha por el mapa de Solaria hacia ${label}!`,
          pt: `Marche pelo mapa de Solaria até ${label}!`,
        },
        lang
      ),
      battleNumber: nextNode.battleNumber,
      isQuest: false,
    };
  }

  return { text: '', isQuest: false };
}

export function getTownForBook1Act(act: ChroniclesAct): Book1TownDef {
  if (act === 2) return BOOK1_TOWNS.stormport;
  if (act === 3) return BOOK1_TOWNS.dustwater;
  if (act === 4) return BOOK1_TOWNS.snowdrift;
  if (act >= 5) return BOOK1_TOWNS.obsidian_camp;
  return BOOK1_TOWNS.timbermill;
}

export function isOverworldTileWalkable(
  x: number,
  y: number,
  progress: ChroniclesProgress,
  devMode = false
): boolean {
  if (y < 0 || y >= SOLARIA_OVERWORLD_ROWS || x < 0 || x >= SOLARIA_OVERWORLD_COLS) return false;
  const ch = SOLARIA_OVERWORLD_GRID[y][x];
  if (ch === '~' || ch === '^' || ch === 'l' || ch === 'T') return false;
  if (!devMode) {
    const highest = getHighestBook1ClearedNumber(progress);
    const gate = SOLARIA_OVERWORLD_GATES.find((g) => g.x === x && g.y === y);
    if (gate && highest < gate.requiredBattleNumber) return false;
  }
  return true;
}

export function isTownTileWalkable(grid: string[], x: number, y: number): boolean {
  if (y < 0 || y >= grid.length || x < 0 || x >= grid[0].length) return false;
  const ch = grid[y][x];
  return ch !== 'T' && ch !== '#' && ch !== '~' && ch !== 'R';
}

/**
 * Simple BFS shortest-path finder for click-to-walk on Overworld and Town grids.
 */
export function findGridWalkPath(
  cols: number,
  rows: number,
  start: ChroniclesCoord,
  goal: ChroniclesCoord,
  canStep: (x: number, y: number) => boolean,
  maxSteps = 90
): ChroniclesCoord[] {
  if (start.x === goal.x && start.y === goal.y) return [];
  if (!canStep(goal.x, goal.y)) return [];

  const key = (x: number, y: number) => `${x},${y}`;
  const queue: Array<{ x: number; y: number; dist: number }> = [{ x: start.x, y: start.y, dist: 0 }];
  const parent = new Map<string, ChroniclesCoord | null>();
  parent.set(key(start.x, start.y), null);

  const dirs = [
    { dx: 1, dy: 0 },
    { dx: -1, dy: 0 },
    { dx: 0, dy: 1 },
    { dx: 0, dy: -1 },
  ];

  while (queue.length > 0) {
    const cur = queue.shift()!;
    if (cur.x === goal.x && cur.y === goal.y) {
      const path: ChroniclesCoord[] = [];
      let p: ChroniclesCoord | null = { x: goal.x, y: goal.y };
      while (p && !(p.x === start.x && p.y === start.y)) {
        path.push(p);
        p = parent.get(key(p.x, p.y)) ?? null;
      }
      path.reverse();
      return path;
    }
    if (cur.dist >= maxSteps) continue;
    for (const d of dirs) {
      const nx = cur.x + d.dx;
      const ny = cur.y + d.dy;
      if (nx < 0 || nx >= cols || ny < 0 || ny >= rows) continue;
      const nk = key(nx, ny);
      if (parent.has(nk)) continue;
      if (!canStep(nx, ny)) continue;
      parent.set(nk, { x: cur.x, y: cur.y });
      queue.push({ x: nx, y: ny, dist: cur.dist + 1 });
    }
  }
  return [];
}
