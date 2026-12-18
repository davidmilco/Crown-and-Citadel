import type {
  ChroniclesAct,
  ChroniclesBiome,
  ChroniclesBook,
  ChroniclesCoord,
  ChroniclesHeroId,
  ChroniclesProgress,
} from '@/engine/chronicles/types';
import {
  BOOK1_RECRUIT_QUESTS,
  BOOK1_TOWN_LIST,
  BOOK1_TOWNS,
  pickLoc,
  SOLARIA_BATTLE_NODES,
  SOLARIA_ROUTE_ORDER,
  type LocText,
  type TownInspectableDef,
  type TownNpcDef,
} from '@/engine/chronicles/worldData';
import { getActGoal } from '@/engine/chronicles/prologue';
import type { LanguageId } from '@/i18n';

export type TrilogyTownId =
  | 'timbermill'
  | 'stormport'
  | 'dustwater'
  | 'snowdrift'
  | 'obsidian_camp'
  | 'galleon_wharf'
  | 'emerald_canopy'
  | 'coral_outpost'
  | 'drowned_staging'
  | 'abyssal_threshold'
  | 'dragon_aerie'
  | 'dawn_sanctuary'
  | 'sunforge_bastion'
  | 'astral_outpost'
  | 'eclipse_threshold';

export interface TrilogyTownDef {
  id: TrilogyTownId;
  book: ChroniclesBook;
  act: ChroniclesAct;
  biome: ChroniclesBiome;
  backdropUrl: string;
  name: LocText;
  subtitle: LocText;
  overworldPos: ChroniclesCoord;
  mapPos: { x: number; y: number };
  unlockAfterBattle: number;
  grid: string[];
  spawn: ChroniclesCoord;
  companionSpots: ChroniclesCoord[];
  npcs: TownNpcDef[];
  inspectables: TownInspectableDef[];
}

export interface TrilogyBattleNode {
  battleNumber: number;
  battleId: string;
  book: ChroniclesBook;
  act: ChroniclesAct;
  x: number;
  y: number;
  mapPos: { x: number; y: number };
  shortName: LocText;
}

export interface TrilogyRecruitQuestDef {
  id: string;
  heroId: ChroniclesHeroId;
  book: ChroniclesBook;
  townId: TrilogyTownId;
  availableAfterBattle: number;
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

export interface BookWorldConfig {
  book: ChroniclesBook;
  title: LocText;
  backdropUrl: string;
  unlockAfterBattle: number;
  firstBattleNumber: number;
  lastBattleNumber: number;
  towns: TrilogyTownDef[];
  battleNodes: TrilogyBattleNode[];
  routeOrder: string[];
}

// ============================================================================
// BOOK II & BOOK III REQUIRED RECRUITMENT QUESTS (5 NEW QUESTS -> 10 TOTAL!)
// ============================================================================

export const BOOK2_3_RECRUIT_QUESTS: TrilogyRecruitQuestDef[] = [
  {
    id: 'recruit_corvus',
    heroId: 'corvus',
    book: 2,
    townId: 'emerald_canopy',
    availableAfterBattle: 33,
    unlocksBattleNumber: 34,
    x: 15,
    y: 3,
    objectiveHint: {
      en: 'Meet Corsair Captain Corvus by the overgrown Stone Arch in Emerald Canopy Camp.',
      es: 'Reúnete con el Capitán Corvus junto al Arco de Piedra en el Campamento Selva Esmeralda.',
      pt: 'Encontre o Capitão Corvus junto ao Arco de Pedra no Acampamento Selva Esmeralda.',
    },
    lines: [
      {
        speaker: 'Captain Corvus',
        portraitUrl: './portraits/corvus.jpg',
        text: {
          en: 'Well, well — the famous Dawnblade Company! Abyssal raiders boxed my crew into Corsair’s Cove just east of these ruins.',
          es: 'Vaya, vaya — ¡la famosa Compañía del Alba! Incursores abisales acorralaron a mi tripulación en la Cala del Corsario al este.',
          pt: 'Ora, ora — a famosa Companhia da Aurora! Invasores abissais encurralaram minha tripulação na Enseada do Corsário a leste.',
        },
      },
      {
        speaker: 'Kaelen',
        portraitUrl: './portraits/kaelen.jpg',
        text: {
          en: 'Help us break the blockade and chart the reef channels, Captain — we’ll free your cove together!',
          es: 'Ayúdanos a romper el bloqueo y trazar los canales del arrecife, Capitán — ¡liberaremos tu cala juntos!',
          pt: 'Ajude-nos a romper o bloqueio e navegar pelos recifes, Capitão — libertaremos sua enseada juntos!',
        },
      },
      {
        speaker: 'Captain Corvus',
        portraitUrl: './portraits/corvus.jpg',
        text: {
          en: 'Deal! My twin cutlasses are yours — let’s go remind those sea-monsters who owns these waters!',
          es: '¡Trato hecho! Mis sables gemelos son tuyos — ¡recordémosles a esos monstruos quién manda en estas aguas!',
          pt: 'Fechado! Meus sabres gêmeos são seus — vamos lembrar a esses monstros quem manda nestas águas!',
        },
      },
    ],
  },
  {
    id: 'recruit_naya',
    heroId: 'naya',
    book: 2,
    townId: 'coral_outpost',
    availableAfterBattle: 38,
    unlocksBattleNumber: 39,
    x: 10,
    y: 2,
    objectiveHint: {
      en: 'Find Tide Monk Sister Naya meditating by the Pearl Tidepool in Coral Reef Outpost.',
      es: 'Encuentra a la Monja de Mareas Naya meditando junto a la Poza de Perlas en el Puesto Arrecife de Coral.',
      pt: 'Encontre a Monja das Marés Naya meditando junto à Piscina de Pérolas no Posto Recife de Coral.',
    },
    lines: [
      {
        speaker: 'Sister Naya',
        portraitUrl: './portraits/naya.jpg',
        text: {
          en: 'The tidepools tremble with Thalassor’s wrath. The Monastery of the Pearl stands surrounded by his coral vanguard.',
          es: 'Las pozas tiemblan con la ira de Thalassor. El Monasterio de la Perla está rodeado por su vanguardia de coral.',
          pt: 'As piscinas tremem com a ira de Thalassor. O Monastério da Pérola está cercado pela sua vanguarda de coral.',
        },
      },
      {
        speaker: 'Kaelen',
        portraitUrl: './portraits/kaelen.jpg',
        text: {
          en: 'We’re marching to defend the Monastery right now, Sister Naya. Will you fight beside the Dawnblade Company?',
          es: 'Marchamos a defender el Monasterio ahora mismo, Hermana Naya. ¿Lucharás junto a la Compañía del Alba?',
          pt: 'Estamos marchando para defender o Monastério agora, Irmã Naya. Lutará ao lado da Companhia da Aurora?',
        },
      },
      {
        speaker: 'Sister Naya',
        portraitUrl: './portraits/naya.jpg',
        text: {
          en: 'Like flowing water, my palms shall shatter their armor. Lead the way to the Monastery!',
          es: 'Como el agua que fluye, mis palmas quebrarán su armadura. ¡Guía el camino al Monasterio!',
          pt: 'Como água corrente, minhas palmas estilhaçarão suas armaduras. Lidere o caminho ao Monastério!',
        },
      },
    ],
  },
  {
    id: 'recruit_drakon',
    heroId: 'drakon',
    book: 3,
    townId: 'dragon_aerie',
    availableAfterBattle: 52,
    unlocksBattleNumber: 53,
    x: 15,
    y: 3,
    objectiveHint: {
      en: 'Awaken Ancient Dragon Knight Sir Drakon at the Golden Dragon Roost in Dragon Aerie Overlook.',
      es: 'Despierta al Caballero Dragón Sir Drakon en el Nido del Dragón Dorado en el Mirador del Dragón.',
      pt: 'Desperte o Cavaleiro Dragão Sir Drakon no Poleiro do Dragão Dourado no Mirante do Dragão.',
    },
    lines: [
      {
        speaker: 'Sir Drakon',
        portraitUrl: './portraits/drakon.jpg',
        text: {
          en: 'Five hundred years of slumber… and the Dawnblade calls once more! Look to the east — an Eclipse darkens Solaria’s skies!',
          es: 'Quinientos años de sueño… ¡y la Hoja del Alba llama de nuevo! Mira al este — ¡un Eclipse oscurece los cielos!',
          pt: 'Quinhentos anos de sono… e a Lâmina da Aurora chama novamente! Olhe a leste — um Eclipse escurece os céus!',
        },
      },
      {
        speaker: 'Kaelen',
        portraitUrl: './portraits/kaelen.jpg',
        text: {
          en: 'Thalassor shattered the sea floor and ascended to the sky citadel. We need the Ancient Allies of the First Dawn!',
          es: 'Thalassor rompió el lecho marino y ascendió a la ciudadela celeste. ¡Necesitamos a los Antiguos Aliados!',
          pt: 'Thalassor partiu o fundo do mar e subiu à cidadela celeste. Precisamos dos Antigos Aliados da Primeira Aurora!',
        },
      },
      {
        speaker: 'Sir Drakon',
        portraitUrl: './portraits/drakon.jpg',
        text: {
          en: 'Then my wings and solar flame are sworn to your banner, Kaelen! Let us reclaim the Astral Dragon Aerie!',
          es: '¡Entonces mis alas y llama solar juran lealtad a tu estandarte, Kaelen! ¡Recuperemos el Nido Astral!',
          pt: 'Então minhas asas e chama solar juram lealdade ao seu estandarte, Kaelen! Vamos retomar o Ninho Astral!',
        },
      },
    ],
  },
  {
    id: 'recruit_solaris',
    heroId: 'solaris',
    book: 3,
    townId: 'dawn_sanctuary',
    availableAfterBattle: 57,
    unlocksBattleNumber: 58,
    x: 4,
    y: 3,
    objectiveHint: {
      en: 'Awaken Oracle Aurelia at the Crystal Sundial Pavilion in the Sanctuary of the First Dawn.',
      es: 'Despierta al Oráculo Aurelia en el Pabellón del Reloj Solar en el Santuario del Primer Alba.',
      pt: 'Desperte o Oráculo Aurelia no Pavilhão do Relógio Solar no Santuário da Primeira Aurora.',
    },
    lines: [
      {
        speaker: 'Oracle Aurelia',
        portraitUrl: './portraits/solaris.jpg',
        text: {
          en: 'At last, the mortal bearers of the First Dawn stand before my sundial. I have watched your courage across sea and mountain.',
          es: 'Al fin, los portadores mortales del Primer Alba están ante mi reloj solar. He observado su valor por mar y montaña.',
          pt: 'Enfim, os portadores mortais da Primeira Aurora estão diante do meu relógio solar. Observei sua coragem por mar e montanha.',
        },
      },
      {
        speaker: 'Kaelen',
        portraitUrl: './portraits/kaelen.jpg',
        text: {
          en: 'Oracle Aurelia — without the light of the First Dawn, we cannot break Thalassor’s astral ward. Stand with us!',
          es: 'Oráculo Aurelia — sin la luz del Primer Alba no podremos romper el escudo astral de Thalassor. ¡Lucha con nosotros!',
          pt: 'Oráculo Aurelia — sem a luz da Primeira Aurora não podemos quebrar o escudo astral de Thalassor. Lute conosco!',
        },
      },
      {
        speaker: 'Oracle Aurelia',
        portraitUrl: './portraits/solaris.jpg',
        text: {
          en: 'My Starfall and Solar Judgment shall illuminate your path. Together, we will banish the Eclipse forever!',
          es: 'Mi Lluvia Estelar y Juicio Solar iluminarán su camino. ¡Juntos desterraremos el Eclipse para siempre!',
          pt: 'Minha Chuva Estelar e Julgamento Solar iluminarão seu caminho. Juntos, baniremos o Eclipse para sempre!',
        },
      },
    ],
  },
  {
    id: 'recruit_valen',
    heroId: 'valen',
    book: 3,
    townId: 'sunforge_bastion',
    availableAfterBattle: 62,
    unlocksBattleNumber: 63,
    x: 5,
    y: 6,
    objectiveHint: {
      en: 'Awaken Sun-Forged Paladin Bastion Valen in the Golem Awakening Bay at Sun-Forge Bastion.',
      es: 'Despierta al Paladín Solar Bastión Valen en la Bahía del Gólem en el Bastión Forja Solar.',
      pt: 'Desperte o Paladino Solar Bastião Valen na Baía do Golem no Bastião Forja Solar.',
    },
    lines: [
      {
        speaker: 'Bastion Valen',
        portraitUrl: './portraits/valen.jpg',
        text: {
          en: 'SOLAR CORE IGNITED. DAWNBLADE SIGNAL VERIFIED. THREAT DETECTED: ECLIPSE CITADEL.',
          es: 'NÚCLEO SOLAR ENCENDIDO. SEÑAL DE LA HOJA DEL ALBA VERIFICADA. AMENAZA: CIUDADELA ECLIPSE.',
          pt: 'NÚCLEO SOLAR ACESO. SINAL DA LÂMINA DA AURORA VERIFICADO. AMEAÇA: CIDADELA ECLIPSE.',
        },
      },
      {
        speaker: 'Kaelen',
        portraitUrl: './portraits/kaelen.jpg',
        text: {
          en: 'Bastion Valen — all three Ancient Allies are finally awake! Join our vanguard for the final push!',
          es: 'Bastión Valen — ¡los tres Antiguos Aliados están despiertos! ¡Únete a nuestra vanguardia para el asalto final!',
          pt: 'Bastião Valen — os três Antigos Aliados finalmente despertaram! Junte-se à vanguarda para o ataque final!',
        },
      },
      {
        speaker: 'Bastion Valen',
        portraitUrl: './portraits/valen.jpg',
        text: {
          en: 'AEGIS PROTOCOLS ACTIVE. NONE SHALL PASS MY SHIELD. MARCHING WITH DAWNBLADE COMPANY.',
          es: 'PROTOCOLOS ÉGIDA ACTIVOS. NADIE PASARÁ MI ESCUDO. MARCHANDO CON LA COMPAÑÍA DEL ALBA.',
          pt: 'PROTOCOLOS ÉGIDE ATIVOS. NINGUÉM PASSARÁ MEU ESCUDO. MARCHANDO COM A COMPANHIA DA AURORA.',
        },
      },
    ],
  },
];

// ============================================================================
// BOOK II — 5 PAINTED HUBS (ACTS VI–X)
// ============================================================================

export const BOOK2_TOWNS: Record<
  'galleon_wharf' | 'emerald_canopy' | 'coral_outpost' | 'drowned_staging' | 'abyssal_threshold',
  TrilogyTownDef
> = {
  galleon_wharf: {
    id: 'galleon_wharf',
    book: 2,
    act: 6,
    biome: 'coast',
    backdropUrl: './chronicles/towns/galleon_wharf.jpg',
    name: { en: 'Dawnblade Galleon Wharf', es: 'Muelle del Galeón', pt: 'Cais do Galeão' },
    subtitle: { en: 'Book II • Act VI Staging Wharf', es: 'Libro II • Acto VI', pt: 'Livro II • Ato VI' },
    overworldPos: { x: 4, y: 18 },
    mapPos: { x: 20.5, y: 71.0 },
    unlockAfterBattle: 25,
    grid: [
      '#########=E#########',
      '#########==#########',
      '####.S...==...W#####',
      '####.............###',
      '#####.....F.......##',
      '#####..............E',
      '######............##',
      '######...........###',
      '~~~~~~~~~~~~~~~~~~~~',
      '~~~~~~~~~~~~~~~~~~~~',
      '~~~~~~~~~~~~~~~~~~~~',
    ],
    spawn: { x: 10, y: 6 },
    companionSpots: [
      { x: 7, y: 4 }, { x: 13, y: 4 }, { x: 7, y: 6 }, { x: 13, y: 6 },
      { x: 8, y: 3 }, { x: 12, y: 3 }, { x: 15, y: 4 }, { x: 16, y: 6 },
      { x: 8, y: 7 }, { x: 12, y: 7 },
    ],
    npcs: [
      {
        id: 'gw_bosun',
        name: { en: 'Bosun Maris', es: 'Contramaestre Maris', pt: 'Contramestre Maris' },
        x: 6, y: 5, spriteKey: 'npc_sailor', color: '#0284c7', icon: '⚓', portraitUrl: './portraits/corvus.jpg',
        dialogue: {
          en: 'The Dawnblade Galleon is moored and ready! Step north or east to sail across the Sunken Isles Overworld.',
          es: '¡El Galeón del Alba está listo! Sal al norte o al este para recorrer las Islas Hundidas.',
          pt: 'O Galeão da Aurora está pronto! Saia ao norte ou leste para percorrer as Ilhas Submersas.',
        },
      },
      {
        id: 'gw_guard',
        name: { en: 'Marine Watchman', es: 'Guardia Marino', pt: 'Guarda Marinho' },
        x: 14, y: 5, spriteKey: 'npc_guard', color: '#2563eb', icon: '🛡️', portraitUrl: './portraits/wren.jpg',
        dialogue: {
          en: 'Admiral Vespera sent word from the outer reef — dark tides are rising from the Abyssal Trench!',
          es: 'La Almirante Vespera envió aviso desde el arrecife — ¡mareas oscuras surgen de la Fosa Abisal!',
          pt: 'A Almirante Vespera mandou aviso do recife — marés sombrias sobem da Fossa Abissal!',
        },
      },
    ],
    inspectables: [
      {
        id: 'gw_compass',
        x: 11, y: 7, icon: '✨',
        title: { en: 'Navigator’s Brass Compass', es: 'Brújula del Navegante', pt: 'Bússola do Navegador' },
        text: {
          en: 'Charting the ancient sea-currents sharpens Kaelen’s instincts!',
          es: '¡Trazar las corrientes marinas agudiza los instintos de Kaelen!',
          pt: 'Traçar as correntes marítimas aguça os instintos de Kaelen!',
        },
        blessing: {
          id: 'blessing_galleon_agi', stat: 'agi', amount: 1,
          banner: { en: '✨ Sea-Chart Insight: Kaelen gained +1 AGI!', es: '✨ Sabiduría Marina: ¡Kaelen ganó +1 AGI!', pt: '✨ Sabedoria Marinha: Kaelen ganhou +1 AGI!' },
        },
      },
    ],
  },

  emerald_canopy: {
    id: 'emerald_canopy',
    book: 2,
    act: 7,
    biome: 'jungle',
    backdropUrl: './chronicles/towns/emerald_canopy.jpg',
    name: { en: 'Emerald Canopy Camp', es: 'Campamento Selva Esmeralda', pt: 'Acampamento Selva Esmeralda' },
    subtitle: { en: 'Book II • Act VII Jungle Ruins', es: 'Libro II • Acto VII', pt: 'Livro II • Ato VII' },
    overworldPos: { x: 10, y: 8 },
    mapPos: { x: 25.0, y: 37.0 },
    unlockAfterBattle: 31,
    grid: [
      '##########.#########',
      '#########..#########',
      '#####.S.......######',
      '#####...........####',
      '######....F.......##',
      '###...............E#',
      '##E...............##',
      '#####.........W#####',
      '########...#########',
      '#########..#########',
      '##########E#########',
    ],
    spawn: { x: 10, y: 6 },
    companionSpots: [
      { x: 7, y: 4 }, { x: 13, y: 4 }, { x: 7, y: 6 }, { x: 13, y: 6 },
      { x: 9, y: 2 }, { x: 12, y: 3 }, { x: 15, y: 6 }, { x: 8, y: 7 },
      { x: 11, y: 7 }, { x: 9, y: 8 },
    ],
    npcs: [
      {
        id: 'ec_scout',
        name: { en: 'Jungle Scout Kipp', es: 'Explorador Kipp', pt: 'Batedor Kipp' },
        x: 13, y: 3, spriteKey: 'npc_sailor', color: '#15803d', icon: '🌿', portraitUrl: './portraits/rowan.jpg',
        dialogue: {
          en: 'Ancient ziggurats hide beneath these giant vines — watch for ambushers on the canopy bridges!',
          es: 'Antiguos zigurats se ocultan bajo estas lianas — ¡cuidado con emboscadas en los puentes!',
          pt: 'Antigos zigurates se escondem sob estas vinhas — cuidado com emboscadas nas pontes!',
        },
        questHintId: 'recruit_corvus',
        questHintDialogue: {
          en: 'A sharp-eyed pirate captain named Corvus is inspecting the overgrown Stone Arch right beside me — go recruit him!',
          es: 'Un capitán pirata llamado Corvus inspecciona el Arco de Piedra justo a mi lado — ¡ve a reclutarlo!',
          pt: 'Um capitão pirata chamado Corvus está no Arco de Pedra bem ao meu lado — vá recrutá-lo!',
        },
      },
      {
        id: 'ec_herbalist',
        name: { en: 'Botanist Sena', es: 'Botánica Sena', pt: 'Botânica Sena' },
        x: 6, y: 4, spriteKey: 'npc_villager', color: '#16a34a', icon: '🌺', portraitUrl: './portraits/sera.jpg',
        dialogue: {
          en: 'When your heroes reach Level 30, visit the Sanctuary shrine for Tier-2 Ascension!',
          es: '¡Cuando tus héroes alcancen el Nivel 30, visita el Santuario para la Ascensión de Nivel 2!',
          pt: 'Quando seus heróis chegarem ao Nível 30, visite o Santuário para a Ascensão de Nível 2!',
        },
      },
    ],
    inspectables: [
      {
        id: 'ec_totem',
        x: 10, y: 1, icon: '✨',
        title: { en: 'Emerald Vitality Spring', es: 'Manantial Esmeralda', pt: 'Fonte Esmeralda' },
        text: {
          en: 'Pure jungle springwater refreshes Kaelen’s stamina for the climb ahead!',
          es: '¡El agua pura de la selva renueva el vigor de Kaelen!',
          pt: 'A água pura da selva renova o vigor de Kaelen!',
        },
        blessing: {
          id: 'blessing_emerald_hp', stat: 'maxHp', amount: 3,
          banner: { en: '✨ Canopy Vitality: Kaelen gained +3 Max HP!', es: '✨ Vitalidad Selvática: ¡Kaelen ganó +3 HP Máx!', pt: '✨ Vitalidade da Selva: Kaelen ganhou +3 HP Máx!' },
        },
      },
    ],
  },

  coral_outpost: {
    id: 'coral_outpost',
    book: 2,
    act: 8,
    biome: 'coral',
    backdropUrl: './chronicles/towns/coral_outpost.jpg',
    name: { en: 'Coral Reef Outpost', es: 'Puesto Arrecife de Coral', pt: 'Posto Recife de Coral' },
    subtitle: { en: 'Book II • Act VIII Reef Sanctuary', es: 'Libro II • Acto VIII', pt: 'Livro II • Ato VIII' },
    overworldPos: { x: 18, y: 11 },
    mapPos: { x: 58.0, y: 46.5 },
    unlockAfterBattle: 38,
    grid: [
      '####################',
      '########....########',
      '####.S.........#####',
      '####...........W####',
      '#####.....F.......##',
      '#E................E#',
      '######............##',
      '########...#########',
      '#########..#########',
      '#########..#########',
      '#########E##########',
    ],
    spawn: { x: 10, y: 6 },
    companionSpots: [
      { x: 7, y: 4 }, { x: 13, y: 4 }, { x: 7, y: 6 }, { x: 13, y: 6 },
      { x: 8, y: 3 }, { x: 12, y: 3 }, { x: 15, y: 6 }, { x: 8, y: 7 },
      { x: 11, y: 7 }, { x: 10, y: 8 },
    ],
    npcs: [
      {
        id: 'co_monk',
        name: { en: 'Reef Elder Lin', es: 'Anciano Lin', pt: 'Ancião Lin' },
        x: 8, y: 2, spriteKey: 'npc_elder', color: '#0891b2', icon: '🐚', portraitUrl: './portraits/sage.jpg',
        dialogue: {
          en: 'The Coral Citadel lies just east across the tidewalls. Prepare your Tier-2 Ascended heroes!',
          es: 'La Ciudadela de Coral está al este. ¡Prepara a tus héroes Ascendidos de Nivel 2!',
          pt: 'A Cidadela de Coral fica a leste. Prepare seus heróis Ascendidos de Nível 2!',
        },
        questHintId: 'recruit_naya',
        questHintDialogue: {
          en: 'Sister Naya is meditating right beside the Pearl Tidepool to the north — speak with her before defending the Monastery!',
          es: 'La Hermana Naya medita junto a la Poza de Perlas al norte — ¡habla con ella antes de defender el Monasterio!',
          pt: 'A Irmã Naya está meditando junto à Piscina de Pérolas ao norte — fale com ela antes de defender o Monastério!',
        },
      },
    ],
    inspectables: [
      {
        id: 'co_pearl',
        x: 11, y: 1, icon: '✨',
        title: { en: 'Luminous Tide Pearl', es: 'Perla Luminosa', pt: 'Pérola Luminosa' },
        text: {
          en: 'Soft bioluminescent energy flows from the pearl into Kaelen’s spirit!',
          es: '¡Energía bioluminiscente fluye de la perla al espíritu de Kaelen!',
          pt: 'Energia bioluminescente flui da pérola para o espírito de Kaelen!',
        },
        blessing: {
          id: 'blessing_coral_mp', stat: 'maxMp', amount: 4,
          banner: { en: '✨ Pearl Resonance: Kaelen gained +4 Max MP!', es: '✨ Resonancia Perla: ¡Kaelen ganó +4 MP Máx!', pt: '✨ Ressonância Pérola: Kaelen ganhou +4 MP Máx!' },
        },
      },
    ],
  },

  drowned_staging: {
    id: 'drowned_staging',
    book: 2,
    act: 9,
    biome: 'interior',
    backdropUrl: './chronicles/towns/drowned_staging.jpg',
    name: { en: 'Drowned Empire Staging', es: 'Base Imperio Hundido', pt: 'Base Império Submerso' },
    subtitle: { en: 'Book II • Act IX Sunken Capital', es: 'Libro II • Acto IX', pt: 'Livro II • Ato IX' },
    overworldPos: { x: 25, y: 16 },
    mapPos: { x: 73.0, y: 69.0 },
    unlockAfterBattle: 42,
    grid: [
      '####################',
      '#########..#########',
      '####.S........W#####',
      '####.............###',
      '#####.....F.......##',
      '#####..............#',
      '###E..............E#',
      '#####............###',
      '########....########',
      '#########..#########',
      '#########E##########',
    ],
    spawn: { x: 10, y: 6 },
    companionSpots: [
      { x: 7, y: 4 }, { x: 13, y: 4 }, { x: 7, y: 6 }, { x: 13, y: 6 },
      { x: 8, y: 3 }, { x: 12, y: 3 }, { x: 15, y: 5 }, { x: 8, y: 7 },
      { x: 12, y: 7 }, { x: 10, y: 8 },
    ],
    npcs: [
      {
        id: 'ds_scholar',
        name: { en: 'Historian Vael', es: 'Historiador Vael', pt: 'Historiador Vael' },
        x: 6, y: 5, spriteKey: 'npc_scholar', color: '#0369a1', icon: '📜', portraitUrl: './portraits/sage.jpg',
        dialogue: {
          en: 'These marble colonnades stood before Solaria was founded. Thalassor’s Abyssal Spire rises just ahead!',
          es: 'Estas columnas existían antes de Solaria. ¡La Aguja Abisal de Thalassor se alza adelante!',
          pt: 'Estas colunas existiam antes de Solaria. A Torre Abissal de Thalassor ergue-se à frente!',
        },
      },
    ],
    inspectables: [
      {
        id: 'ds_statue',
        x: 16, y: 6, icon: '✨',
        title: { en: 'Fallen Imperial Ward', es: 'Guarda Imperial Caída', pt: 'Guarda Imperial Caída' },
        text: {
          en: 'An ancient sea-king’s bronze gauntlet reinforces Kaelen’s guard!',
          es: '¡Un antiguo guantelete refuerza la defensa de Kaelen!',
          pt: 'Uma antiga manopla reforça a defesa de Kaelen!',
        },
        blessing: {
          id: 'blessing_drowned_def', stat: 'def', amount: 1,
          banner: { en: '✨ Imperial Aegis: Kaelen gained +1 DEF!', es: '✨ Égida Imperial: ¡Kaelen ganó +1 DEF!', pt: '✨ Égide Imperial: Kaelen ganhou +1 DEF!' },
        },
      },
    ],
  },

  abyssal_threshold: {
    id: 'abyssal_threshold',
    book: 2,
    act: 10,
    biome: 'obsidian',
    backdropUrl: './chronicles/towns/abyssal_threshold.jpg',
    name: { en: 'Abyssal Threshold Camp', es: 'Umbral Abisal', pt: 'Limiar Abissal' },
    subtitle: { en: 'Book II • Act X Final Push', es: 'Libro II • Acto X', pt: 'Livro II • Ato X' },
    overworldPos: { x: 28, y: 9 },
    mapPos: { x: 78.5, y: 40.5 },
    unlockAfterBattle: 45,
    grid: [
      '####################',
      '####################',
      '####.S........W#####',
      '#####............###',
      '#####.....F.......##',
      '#E................E#',
      '#####.............##',
      '#######..........###',
      '########....########',
      '#########..#########',
      '##########E#########',
    ],
    spawn: { x: 10, y: 6 },
    companionSpots: [
      { x: 7, y: 4 }, { x: 13, y: 4 }, { x: 7, y: 6 }, { x: 13, y: 6 },
      { x: 8, y: 3 }, { x: 12, y: 3 }, { x: 15, y: 6 }, { x: 8, y: 7 },
      { x: 12, y: 7 }, { x: 10, y: 8 },
    ],
    npcs: [
      {
        id: 'at_guard',
        name: { en: 'Vanguard Captain', es: 'Capitán de Vanguardia', pt: 'Capitão de Vanguarda' },
        x: 12, y: 3, spriteKey: 'npc_guard', color: '#0e7490', icon: '⚔️', portraitUrl: './portraits/garrick.jpg',
        dialogue: {
          en: 'The Throne of the Sunken Crown lies across the trench! Rally every Ascended hero before facing Tide-Sovereign Thalassor!',
          es: '¡El Trono de la Corona Hundida está tras la fosa! ¡Reúne a cada héroe Ascendido antes de enfrentar a Thalassor!',
          pt: 'O Trono da Coroa Submersa fica após a fossa! Reúna cada herói Ascendido antes de enfrentar Thalassor!',
        },
      },
    ],
    inspectables: [
      {
        id: 'at_overlook',
        x: 10, y: 3, icon: '✨',
        title: { en: 'Tidebreaker Rune', es: 'Runa Rompeolas', pt: 'Runa Quebra-Marés' },
        text: {
          en: 'Kaelen channels the Dawnblade against the abyssal chill, sharpening its strike!',
          es: '¡Kaelen canaliza la Hoja del Alba contra el frío abisal, afilando su golpe!',
          pt: 'Kaelen canaliza a Lâmina da Aurora contra o frio abissal, afiando seu golpe!',
        },
        blessing: {
          id: 'blessing_abyssal_atk', stat: 'atk', amount: 1,
          banner: { en: '✨ Tidebreaker Edge: Kaelen gained +1 ATK!', es: '✨ Filo Rompeolas: ¡Kaelen ganó +1 ATK!', pt: '✨ Fio Quebra-Marés: Kaelen ganhou +1 ATK!' },
        },
      },
    ],
  },
};

// ============================================================================
// BOOK III — 5 UNIQUE ARCHITECTURAL SANCTUARIES (ACTS XI–XV)
// ============================================================================

export const BOOK3_TOWNS: Record<
  'dragon_aerie' | 'dawn_sanctuary' | 'sunforge_bastion' | 'astral_outpost' | 'eclipse_threshold',
  TrilogyTownDef
> = {
  dragon_aerie: {
    id: 'dragon_aerie',
    book: 3,
    act: 11,
    biome: 'sky',
    backdropUrl: './chronicles/towns/dragon_aerie.jpg',
    name: { en: 'Dragon Aerie Overlook', es: 'Mirador del Dragón', pt: 'Mirante do Dragão' },
    subtitle: { en: 'Book III • Act XI Sky-Cliff Promenade', es: 'Libro III • Acto XI', pt: 'Livro III • Ato XI' },
    overworldPos: { x: 6, y: 12 },
    mapPos: { x: 18.0, y: 55.0 },
    unlockAfterBattle: 52,
    // Diagonal cliff-edge promenade (bottom-left -> top-right), War Tent upper-left, Dragon Head right, Sanctuary bottom-right!
    grid: [
      '##################E#',
      '#############....==#',
      '####W.......#####..#',
      '#####......#......##',
      '#######.....F....###',
      '######..........####',
      '#####..........#####',
      '####..........######',
      '##E.....####.S######',
      '#########....#######',
      '####################',
    ],
    spawn: { x: 9, y: 5 },
    companionSpots: [
      { x: 7, y: 3 }, { x: 10, y: 3 }, { x: 7, y: 5 }, { x: 12, y: 5 },
      { x: 6, y: 6 }, { x: 10, y: 6 }, { x: 5, y: 7 }, { x: 8, y: 7 },
      { x: 12, y: 7 }, { x: 14, y: 2 },
    ],
    npcs: [
      {
        id: 'da_keeper',
        name: { en: 'Wind-Keeper Orla', es: 'Guardiana Orla', pt: 'Guardiã Orla' },
        x: 13, y: 3, spriteKey: 'npc_elder', color: '#ca8a04', icon: '🐉', portraitUrl: './portraits/sage.jpg',
        dialogue: {
          en: 'The sky-bridges lead across all five celestial islands. Step onto either golden bridge to enter the Astral Skies Overworld!',
          es: 'Los puentes celestes unen las cinco islas. ¡Cruza cualquiera para entrar al Mapa Astral!',
          pt: 'As pontes celestes unem as cinco ilhas. Atravesse qualquer uma para entrar no Mapa Astral!',
        },
        questHintId: 'recruit_drakon',
        questHintDialogue: {
          en: 'Sir Drakon is stirring atop the Golden Dragon Head overlook right beside me — awaken him!',
          es: 'Sir Drakon despierta sobre el mirador del Dragón Dorado junto a mí — ¡despiértalo!',
          pt: 'Sir Drakon está despertando sobre o mirante do Dragão Dourado ao meu lado — desperte-o!',
        },
      },
    ],
    inspectables: [
      {
        id: 'da_chime',
        x: 13, y: 1, icon: '✨',
        title: { en: 'Sky-Wind Chimes', es: 'Campanas del Viento', pt: 'Sinos do Vento' },
        text: {
          en: 'The golden wind-chimes resonate with swift tailwinds!',
          es: '¡Las campanas doradas resuenan con vientos veloces!',
          pt: 'Os sinos dourados ressoam com ventos velozes!',
        },
        blessing: {
          id: 'blessing_aerie_agi', stat: 'agi', amount: 1,
          banner: { en: '✨ Tailwind Grace: Kaelen gained +1 AGI!', es: '✨ Gracia del Viento: ¡Kaelen ganó +1 AGI!', pt: '✨ Graça do Vento: Kaelen ganhou +1 AGI!' },
        },
      },
    ],
  },

  dawn_sanctuary: {
    id: 'dawn_sanctuary',
    book: 3,
    act: 12,
    biome: 'sky',
    backdropUrl: './chronicles/towns/dawn_sanctuary.jpg',
    name: { en: 'Sanctuary of the First Dawn', es: 'Santuario del Primer Alba', pt: 'Santuário da Primeira Aurora' },
    subtitle: { en: 'Book III • Act XII Reflecting Garden', es: 'Libro III • Acto XII', pt: 'Livro III • Ato XII' },
    overworldPos: { x: 14, y: 6 },
    mapPos: { x: 41.0, y: 31.0 },
    unlockAfterBattle: 57,
    // Twin-bridge reflecting pool garden: Oracle Sundial left, Sun-Fountain Sanctuary right, Silk War Table bottom-left!
    grid: [
      '#########=E#########',
      '#########..#########',
      '###........F...S.###',
      '###..............###',
      '#####............###',
      '~~~~~~==~~~~==~~~~~~',
      '~~~~~~==~~~~==~~~~~~',
      '###..............###',
      '###W.............###',
      '#########..#########',
      '#########E##########',
    ],
    spawn: { x: 10, y: 4 },
    companionSpots: [
      { x: 6, y: 3 }, { x: 13, y: 3 }, { x: 8, y: 4 }, { x: 11, y: 4 },
      { x: 5, y: 7 }, { x: 14, y: 7 }, { x: 8, y: 8 }, { x: 11, y: 8 },
      { x: 15, y: 4 }, { x: 15, y: 8 },
    ],
    npcs: [
      {
        id: 'ds_acolyte',
        name: { en: 'Dawn Acolyte', es: 'Acólito del Alba', pt: 'Acólito da Aurora' },
        x: 8, y: 3, spriteKey: 'npc_priestess', color: '#eab308', icon: '☀️', portraitUrl: './portraits/sera.jpg',
        dialogue: {
          en: 'Sunlight never fades inside the First Dawn gardens. Visit the Sun-Fountain to the east for promotions!',
          es: 'La luz solar nunca se apaga aquí. ¡Visita la Fuente Solar al este para ascensos!',
          pt: 'A luz solar nunca se apaga aqui. Visite a Fonte Solar a leste para promoções!',
        },
        questHintId: 'recruit_solaris',
        questHintDialogue: {
          en: 'Oracle Aurelia awaits beneath the Crystal Sundial Pavilion on the western terrace — go awaken her!',
          es: 'El Oráculo Aurelia aguarda bajo el Pabellón del Reloj Solar al oeste — ¡ve a despertarla!',
          pt: 'O Oráculo Aurelia aguarda sob o Pavilhão do Relógio Solar a oeste — vá despertá-la!',
        },
      },
    ],
    inspectables: [
      {
        id: 'ds_pool',
        x: 10, y: 3, icon: '✨',
        title: { en: 'Mirror of First Light', es: 'Espejo de Primera Luz', pt: 'Espelho da Primeira Luz' },
        text: {
          en: 'Gazing into the radiant garden waters restores Kaelen’s arcane reservoir!',
          es: '¡Contemplar las aguas radiantes amplía el poder arcano de Kaelen!',
          pt: 'Contemplar as águas radiantes amplia o poder arcano de Kaelen!',
        },
        blessing: {
          id: 'blessing_dawn_mp', stat: 'maxMp', amount: 4,
          banner: { en: '✨ First-Light Clarity: Kaelen gained +4 Max MP!', es: '✨ Claridad Solar: ¡Kaelen ganó +4 MP Máx!', pt: '✨ Clareza Solar: Kaelen ganhou +4 MP Máx!' },
        },
      },
    ],
  },

  sunforge_bastion: {
    id: 'sunforge_bastion',
    book: 3,
    act: 13,
    biome: 'sky',
    backdropUrl: './chronicles/towns/sunforge_bastion.jpg',
    name: { en: 'Sun-Forge Bastion Camp', es: 'Bastión Forja Solar', pt: 'Bastião Forja Solar' },
    subtitle: { en: 'Book III • Act XIII Celestial Foundry', es: 'Libro III • Acto XIII', pt: 'Livro III • Ato XIII' },
    overworldPos: { x: 18, y: 17 },
    mapPos: { x: 50.0, y: 71.0 },
    unlockAfterBattle: 62,
    // Celestial bronze foundry: War Awning top-left, Golem Bay left, Solar Furnace/Anvil upper-right, Sanctuary bottom-right!
    grid: [
      '####################',
      '####################',
      '######W....#########',
      '######.......#######',
      '########....F...####',
      '###.............####',
      '###.............####',
      '###...........S.####',
      '#########.........##',
      '#########..#####..E#',
      '#########E##########',
    ],
    spawn: { x: 10, y: 6 },
    companionSpots: [
      { x: 8, y: 3 }, { x: 11, y: 3 }, { x: 9, y: 5 }, { x: 13, y: 5 },
      { x: 7, y: 6 }, { x: 13, y: 6 }, { x: 8, y: 7 }, { x: 11, y: 7 },
      { x: 10, y: 8 }, { x: 4, y: 5 },
    ],
    npcs: [
      {
        id: 'sf_artificer',
        name: { en: 'Master Forger Sol', es: 'Maestro Forjador Sol', pt: 'Mestre Forjador Sol' },
        x: 11, y: 5, spriteKey: 'npc_blacksmith', color: '#d97706', icon: '🔨', portraitUrl: './portraits/bram.jpg',
        dialogue: {
          en: 'At Level 46, bring your heroes to the Sun-Crest Sanctuary to unlock their final Tier-3 Paragon form!',
          es: '¡En Nivel 46, lleva a tus héroes al Santuario para desbloquear su forma Paragón de Nivel 3!',
          pt: 'No Nível 46, leve seus heróis ao Santuário para desbloquear sua forma Paragão de Nível 3!',
        },
        questHintId: 'recruit_valen',
        questHintDialogue: {
          en: 'The Sun-Forged Paladin Bastion Valen stands dormant in the Golem Bay to the left — go awaken him!',
          es: 'El Paladín Solar Bastión Valen reposa en la Bahía del Gólem a la izquierda — ¡ve a despertarlo!',
          pt: 'O Paladino Solar Bastião Valen repousa na Baía do Golem à esquerda — vá despertá-lo!',
        },
      },
    ],
    inspectables: [
      {
        id: 'sf_anvil',
        x: 14, y: 4, icon: '✨',
        title: { en: 'Solar Forge Anvil', es: 'Yunque de la Forja Solar', pt: 'Bigorna da Forja Solar' },
        text: {
          en: 'Tempered in liquid sun-gold, the Dawnblade burns with Paragon strength!',
          es: '¡Templada en oro solar líquido, la Hoja del Alba arde con fuerza Paragón!',
          pt: 'Temperada em ouro solar líquido, a Lâmina da Aurora arde com força Paragão!',
        },
        blessing: {
          id: 'blessing_sunforge_atk', stat: 'atk', amount: 2,
          banner: { en: '✨ Sun-Forged Tempering: Kaelen gained +2 ATK!', es: '✨ Temple Solar: ¡Kaelen ganó +2 ATK!', pt: '✨ Têmpera Solar: Kaelen ganhou +2 ATK!' },
        },
      },
    ],
  },

  astral_outpost: {
    id: 'astral_outpost',
    book: 3,
    act: 14,
    biome: 'eclipse',
    backdropUrl: './chronicles/towns/astral_outpost.jpg',
    name: { en: 'Astral Wastes Outpost', es: 'Puesto Tierras Astrales', pt: 'Posto Terras Astrais' },
    subtitle: { en: 'Book III • Act XIV Star-Islands', es: 'Libro III • Acto XIV', pt: 'Livro III • Ato XIV' },
    overworldPos: { x: 24, y: 12 },
    mapPos: { x: 66.5, y: 52.0 },
    unlockAfterBattle: 66,
    // Three separate floating obsidian islands linked by golden energy bridges!
    grid: [
      '####################',
      '#######=E###########',
      '######....##########',
      '###.S...#####..W####',
      '###.....####......##',
      '####....====......E#',
      '#######......#######',
      '#######...F..#######',
      '########....########',
      '####################',
      '####################',
    ],
    spawn: { x: 10, y: 6 },
    companionSpots: [
      { x: 4, y: 4 }, { x: 6, y: 5 }, { x: 8, y: 6 }, { x: 12, y: 6 },
      { x: 8, y: 7 }, { x: 12, y: 7 }, { x: 9, y: 8 }, { x: 11, y: 8 },
      { x: 13, y: 4 }, { x: 16, y: 4 },
    ],
    npcs: [
      {
        id: 'ao_astronomer',
        name: { en: 'Stargazer Mira', es: 'Astrónoma Mira', pt: 'Astrônoma Mira' },
        x: 15, y: 4, spriteKey: 'npc_scholar', color: '#7c3aed', icon: '🔭', portraitUrl: './portraits/mona.jpg',
        dialogue: {
          en: 'Through the brass telescope I can see Ascended Thalassor gathering power atop the Eclipse Citadel. Only one bridge remains!',
          es: 'Por el telescopio veo a Thalassor Ascendido reuniendo poder en la Ciudadela Eclipse. ¡Solo queda un puente!',
          pt: 'Pelo telescópio vejo Thalassor Ascendido reunindo poder na Cidadela Eclipse. Só resta uma ponte!',
        },
      },
    ],
    inspectables: [
      {
        id: 'ao_crystal',
        x: 6, y: 3, icon: '✨',
        title: { en: 'Astral Ward Crystal', es: 'Cristal Astral', pt: 'Cristal Astral' },
        text: {
          en: 'Starlight crystallizes around Kaelen’s pauldrons, fortifying his defense!',
          es: '¡La luz estelar cristaliza en la armadura de Kaelen, fortaleciendo su defensa!',
          pt: 'A luz estelar cristaliza na armadura de Kaelen, fortalecendo sua defesa!',
        },
        blessing: {
          id: 'blessing_astral_def', stat: 'def', amount: 2,
          banner: { en: '✨ Starlight Ward: Kaelen gained +2 DEF!', es: '✨ Guarda Estelar: ¡Kaelen ganó +2 DEF!', pt: '✨ Proteção Estelar: Kaelen ganhou +2 DEF!' },
        },
      },
    ],
  },

  eclipse_threshold: {
    id: 'eclipse_threshold',
    book: 3,
    act: 15,
    biome: 'eclipse',
    backdropUrl: './chronicles/towns/eclipse_threshold.jpg',
    name: { en: 'Eclipse Citadel Threshold', es: 'Umbral Ciudadela Eclipse', pt: 'Limiar Cidadela Eclipse' },
    subtitle: { en: 'Book III • Act XV Final Ascent', es: 'Libro III • Acto XV', pt: 'Livro III • Ato XV' },
    overworldPos: { x: 31, y: 11 },
    mapPos: { x: 84.5, y: 47.0 },
    unlockAfterBattle: 70,
    // Grand vertical crimson-carpeted cathedral staircase: War Strategy Table left balcony, Sun Altar right balcony, Eclipse Doors top!
    grid: [
      '####################',
      '####################',
      '####################',
      '#########E##########',
      '########....########',
      '########.F..########',
      '##W.....===.....S.##',
      '##................##',
      '########...#########',
      '#########..#########',
      '#########E##########',
    ],
    spawn: { x: 10, y: 7 },
    companionSpots: [
      { x: 4, y: 6 }, { x: 6, y: 6 }, { x: 13, y: 6 }, { x: 15, y: 6 },
      { x: 11, y: 4 }, { x: 11, y: 5 }, { x: 8, y: 8 }, { x: 10, y: 8 },
      { x: 10, y: 9 }, { x: 8, y: 7 },
    ],
    npcs: [
      {
        id: 'et_herald',
        name: { en: 'Dawnblade Herald', es: 'Heraldo del Alba', pt: 'Arauto da Aurora' },
        x: 8, y: 4, spriteKey: 'npc_guard', color: '#f59e0b', icon: '👑', portraitUrl: './portraits/wren.jpg',
        dialogue: {
          en: 'Seventy-five battles have led to these doors, Commander! Step through to the Astral Overworld and bring back the sun!',
          es: '¡Setenta y cinco batallas condujeron a estas puertas, Comandante! ¡Sal al Mapa Astral y devuelve el sol!',
          pt: 'Setenta e cinco batalhas levaram a estas portas, Comandante! Saia ao Mapa Astral e traga o sol de volta!',
        },
      },
    ],
    inspectables: [
      {
        id: 'et_sunbeam',
        x: 17, y: 7, icon: '✨',
        title: { en: 'Ray of the First Dawn', es: 'Rayo del Primer Alba', pt: 'Raio da Primeira Aurora' },
        text: {
          en: 'A golden beam pierces the eternal eclipse, filling Kaelen with radiant vitality!',
          es: '¡Un rayo dorado atraviesa el eclipse eterno, llenando a Kaelen de vitalidad radiante!',
          pt: 'Um raio dourado atravessa o eclipse eterno, enchendo Kaelen de vitalidade radiante!',
        },
        blessing: {
          id: 'blessing_eclipse_hp', stat: 'maxHp', amount: 4,
          banner: { en: '✨ First Dawn Radiance: Kaelen gained +4 Max HP!', es: '✨ Resplandor del Alba: ¡Kaelen ganó +4 HP Máx!', pt: '✨ Resplendor da Aurora: Kaelen ganhou +4 HP Máx!' },
        },
      },
    ],
  },
};

// ============================================================================
// BOOK II BATTLE NODES (B26–B50 ON SUNKEN ISLES OVERWORLD)
// ============================================================================

export const BOOK2_BATTLE_NODES: TrilogyBattleNode[] = [
  // Act VI — The Shattered Sea (all 5 landmarks tightly mapped to the South-West Peninsula + Southern Mayan Temple!)
  { battleNumber: 26, battleId: 'chronicles_b26_stormport_reckoning', book: 2, act: 6, x: 5, y: 17, mapPos: { x: 18.0, y: 74.0 }, shortName: { en: 'B26: Stormport Reckoning', es: 'B26: Juicio en Puerto', pt: 'B26: Ajuste no Porto' } },
  { battleNumber: 27, battleId: 'chronicles_b27_boarding_ironwake', book: 2, act: 6, x: 6, y: 15, mapPos: { x: 12.5, y: 78.5 }, shortName: { en: 'B27: Boarding Ironwake', es: 'B27: Abordaje Ironwake', pt: 'B27: Abordagem Ironwake' } },
  { battleNumber: 28, battleId: 'chronicles_b28_reef_broken_masts', book: 2, act: 6, x: 7, y: 14, mapPos: { x: 26.5, y: 81.5 }, shortName: { en: 'B28: Reef of Masts', es: 'B28: Arrecife Mástiles', pt: 'B28: Recife Mastros' } },
  { battleNumber: 29, battleId: 'chronicles_b29_eye_of_maelstrom', book: 2, act: 6, x: 8, y: 13, mapPos: { x: 34.0, y: 74.5 }, shortName: { en: 'B29: Palm Cove', es: 'B29: Cala de Palmas', pt: 'B29: Enseada Palmeiras' } },
  { battleNumber: 30, battleId: 'chronicles_b30_vesperas_last_stand', book: 2, act: 6, x: 9, y: 12, mapPos: { x: 15.0, y: 51.5 }, shortName: { en: 'B30: Sunstone Temple', es: 'B30: Templo Piedrasol', pt: 'B30: Templo Pedrassol' } },
  // Act VII — The Emerald Canopy
  { battleNumber: 31, battleId: 'chronicles_b31_verdant_landing', book: 2, act: 7, x: 10, y: 10, mapPos: { x: 22.0, y: 47.0 }, shortName: { en: 'B31: Verdant Landing', es: 'B31: Desembarco Verde', pt: 'B31: Desembarque Verde' } },
  { battleNumber: 32, battleId: 'chronicles_b32_canopy_bridges', book: 2, act: 7, x: 11, y: 8, mapPos: { x: 30.5, y: 34.5 }, shortName: { en: 'B32: Canopy Bridges', es: 'B32: Puentes del Dosel', pt: 'B32: Pontes da Copa' } },
  { battleNumber: 33, battleId: 'chronicles_b33_overgrown_ziggurat', book: 2, act: 7, x: 12, y: 6, mapPos: { x: 21.5, y: 21.5 }, shortName: { en: 'B33: Overgrown Ziggurat', es: 'B33: Zigurat Cubierto', pt: 'B33: Zigurate Coberto' } },
  { battleNumber: 34, battleId: 'chronicles_b34_corsairs_cove', book: 2, act: 7, x: 13, y: 7, mapPos: { x: 37.5, y: 36.5 }, shortName: { en: 'B34: Corsair’s Cove', es: 'B34: Cala del Corsario', pt: 'B34: Enseada Corsário' } },
  { battleNumber: 35, battleId: 'chronicles_b35_heart_of_ziggurat', book: 2, act: 7, x: 14, y: 5, mapPos: { x: 39.5, y: 22.5 }, shortName: { en: 'B35: Heart of Ziggurat', es: 'B35: Corazón Zigurat', pt: 'B35: Coração Zigurate' } },
  // Act VIII — The Coral Citadel
  { battleNumber: 36, battleId: 'chronicles_b36_tidewall_gate', book: 2, act: 8, x: 16, y: 7, mapPos: { x: 47.5, y: 38.0 }, shortName: { en: 'B36: Tidewall Gate', es: 'B36: Puerta Marea', pt: 'B36: Portão da Maré' } },
  { battleNumber: 37, battleId: 'chronicles_b37_sunken_aqueduct', book: 2, act: 8, x: 17, y: 5, mapPos: { x: 56.5, y: 22.0 }, shortName: { en: 'B37: Sunken Aqueduct', es: 'B37: Acueducto Hundido', pt: 'B37: Aqueduto Submerso' } },
  { battleNumber: 38, battleId: 'chronicles_b38_trench_of_whispers', book: 2, act: 8, x: 18, y: 9, mapPos: { x: 55.0, y: 34.0 }, shortName: { en: 'B38: Trench of Whispers', es: 'B38: Fosa de Susurros', pt: 'B38: Fossa Sussurros' } },
  { battleNumber: 39, battleId: 'chronicles_b39_monastery_of_pearl', book: 2, act: 8, x: 19, y: 12, mapPos: { x: 58.0, y: 42.5 }, shortName: { en: 'B39: Pearl Monastery', es: 'B39: Monasterio Perla', pt: 'B39: Monastério Pérola' } },
  { battleNumber: 40, battleId: 'chronicles_b40_reef_bastion', book: 2, act: 8, x: 20, y: 14, mapPos: { x: 56.5, y: 78.0 }, shortName: { en: 'B40: Reef Bastion', es: 'B40: Bastión Arrecife', pt: 'B40: Bastião Recife' } },
  // Act IX — The Drowned Empire
  { battleNumber: 41, battleId: 'chronicles_b41_avenue_drowned_kings', book: 2, act: 9, x: 22, y: 16, mapPos: { x: 64.5, y: 76.5 }, shortName: { en: 'B41: Drowned Kings', es: 'B41: Reyes Hundidos', pt: 'B41: Reis Submersos' } },
  { battleNumber: 42, battleId: 'chronicles_b42_leviathan_pens', book: 2, act: 9, x: 24, y: 15, mapPos: { x: 63.5, y: 59.0 }, shortName: { en: 'B42: Leviathan Pens', es: 'B42: Fosos Leviatán', pt: 'B42: Fossos Leviatã' } },
  { battleNumber: 43, battleId: 'chronicles_b43_hall_of_mirrors', book: 2, act: 9, x: 26, y: 15, mapPos: { x: 85.0, y: 74.0 }, shortName: { en: 'B43: Hall of Mirrors', es: 'B43: Salón Espejos', pt: 'B43: Salão Espelhos' } },
  { battleNumber: 44, battleId: 'chronicles_b44_abyssal_spire', book: 2, act: 9, x: 27, y: 13, mapPos: { x: 88.0, y: 65.0 }, shortName: { en: 'B44: Abyssal Spire', es: 'B44: Aguja Abisal', pt: 'B44: Torre Abissal' } },
  { battleNumber: 45, battleId: 'chronicles_b45_gate_of_tides', book: 2, act: 9, x: 28, y: 11, mapPos: { x: 80.5, y: 54.0 }, shortName: { en: 'B45: Gate of Tides', es: 'B45: Puerta Mareas', pt: 'B45: Portão Marés' } },
  // Act X — The Abyssal Crown
  { battleNumber: 46, battleId: 'chronicles_b46_sunken_causeway', book: 2, act: 10, x: 27, y: 8, mapPos: { x: 72.5, y: 31.5 }, shortName: { en: 'B46: Sunken Causeway', es: 'B46: Calzada Hundida', pt: 'B46: Ponte Submersa' } },
  { battleNumber: 47, battleId: 'chronicles_b47_ring_of_conclave', book: 2, act: 10, x: 28, y: 7, mapPos: { x: 73.0, y: 20.5 }, shortName: { en: 'B47: Ring of Conclave', es: 'B47: Anillo Cónclave', pt: 'B47: Anel Conclave' } },
  { battleNumber: 48, battleId: 'chronicles_b48_shattered_altar', book: 2, act: 10, x: 30, y: 7, mapPos: { x: 80.0, y: 28.0 }, shortName: { en: 'B48: Shattered Altar', es: 'B48: Altar Roto', pt: 'B48: Altar Quebrado' } },
  { battleNumber: 49, battleId: 'chronicles_b49_sovereigns_guard', book: 2, act: 10, x: 31, y: 6, mapPos: { x: 86.5, y: 32.0 }, shortName: { en: 'B49: Sovereign’s Guard', es: 'B49: Guardia Soberano', pt: 'B49: Guarda Soberano' } },
  { battleNumber: 50, battleId: 'chronicles_b50_throne_sunken_crown', book: 2, act: 10, x: 32, y: 4, mapPos: { x: 90.0, y: 19.5 }, shortName: { en: 'B50: Sunken Crown', es: 'B50: Corona Hundida', pt: 'B50: Coroa Submersa' } },
];

export const BOOK2_ROUTE_ORDER: string[] = [
  'town:galleon_wharf',
  'battle:26', 'battle:27', 'battle:28', 'battle:29', 'battle:30',
  'battle:31', 'town:emerald_canopy', 'battle:32', 'battle:33', 'battle:34', 'battle:35',
  'battle:36', 'battle:37', 'battle:38', 'town:coral_outpost', 'battle:39', 'battle:40',
  'battle:41', 'battle:42', 'town:drowned_staging', 'battle:43', 'battle:44', 'battle:45',
  'town:abyssal_threshold', 'battle:46', 'battle:47', 'battle:48', 'battle:49', 'battle:50',
];

// ============================================================================
// BOOK III BATTLE NODES (B51–B75 ON ASTRAL SKIES OVERWORLD)
// ============================================================================

export const BOOK3_BATTLE_NODES: TrilogyBattleNode[] = [
  // Act XI — The Dragon Sanctuary
  { battleNumber: 51, battleId: 'chronicles_b51_ashen_retreat', book: 3, act: 11, x: 4, y: 14, mapPos: { x: 9.5, y: 54.0 }, shortName: { en: 'B51: Shadows Over Solaria', es: 'B51: Sombras en Solaria', pt: 'B51: Sombras em Solaria' } },
  { battleNumber: 52, battleId: 'chronicles_b52_cloudstep_bridge', book: 3, act: 11, x: 6, y: 14, mapPos: { x: 18.0, y: 65.5 }, shortName: { en: 'B52: Cloudstep Bridge', es: 'B52: Puente Nubes', pt: 'B52: Ponte Nuvens' } },
  { battleNumber: 53, battleId: 'chronicles_b53_dragon_aerie', book: 3, act: 11, x: 6, y: 10, mapPos: { x: 16.5, y: 39.5 }, shortName: { en: 'B53: Dragon Aerie', es: 'B53: Nido Dragón', pt: 'B53: Ninho Dragão' } },
  { battleNumber: 54, battleId: 'chronicles_b54_wind_ring', book: 3, act: 11, x: 8, y: 12, mapPos: { x: 28.5, y: 52.5 }, shortName: { en: 'B54: Ring of Wind', es: 'B54: Anillo Viento', pt: 'B54: Anel Vento' } },
  { battleNumber: 55, battleId: 'chronicles_b55_aerie_gate', book: 3, act: 11, x: 10, y: 10, mapPos: { x: 30.0, y: 40.5 }, shortName: { en: 'B55: Cloud Warden', es: 'B55: Guardián Nubes', pt: 'B55: Guardião Nuvens' } },
  // Act XII — Sanctuary of the Oracle
  { battleNumber: 56, battleId: 'chronicles_b56_starlight_steps', book: 3, act: 12, x: 12, y: 8, mapPos: { x: 33.0, y: 27.5 }, shortName: { en: 'B56: Starlight Steps', es: 'B56: Pasos Estelares', pt: 'B56: Degraus Estelares' } },
  { battleNumber: 57, battleId: 'chronicles_b57_shattered_skyway', book: 3, act: 12, x: 14, y: 8, mapPos: { x: 38.5, y: 33.5 }, shortName: { en: 'B57: Shattered Skyway', es: 'B57: Calzada Rota', pt: 'B57: Via Celeste' } },
  { battleNumber: 58, battleId: 'chronicles_b58_oracle_sanctuary', book: 3, act: 12, x: 15, y: 5, mapPos: { x: 45.0, y: 21.0 }, shortName: { en: 'B58: Awakening Oracle', es: 'B58: Despertar Oráculo', pt: 'B58: Despertar Oráculo' } },
  { battleNumber: 59, battleId: 'chronicles_b59_celestial_nave', book: 3, act: 12, x: 16, y: 7, mapPos: { x: 50.0, y: 28.5 }, shortName: { en: 'B59: Celestial Nave', es: 'B59: Nave Celestial', pt: 'B59: Nave Celestial' } },
  { battleNumber: 60, battleId: 'chronicles_b60_dawn_vault', book: 3, act: 12, x: 17, y: 9, mapPos: { x: 48.0, y: 38.0 }, shortName: { en: 'B60: First Sun Vault', es: 'B60: Bóveda Primer Sol', pt: 'B60: Cofre Primeiro Sol' } },
  // Act XIII — The Sun-Forge Bastion
  { battleNumber: 61, battleId: 'chronicles_b61_solar_causeway', book: 3, act: 13, x: 12, y: 15, mapPos: { x: 34.5, y: 63.0 }, shortName: { en: 'B61: Solar Causeway', es: 'B61: Calzada Solar', pt: 'B61: Ponte Solar' } },
  { battleNumber: 62, battleId: 'chronicles_b62_forge_ring', book: 3, act: 13, x: 15, y: 17, mapPos: { x: 42.0, y: 72.0 }, shortName: { en: 'B62: Sun-Forge Ring', es: 'B62: Anillo Forja', pt: 'B62: Anel Forja' } },
  { battleNumber: 63, battleId: 'chronicles_b63_bastion_awakening', book: 3, act: 13, x: 18, y: 15, mapPos: { x: 53.5, y: 60.5 }, shortName: { en: 'B63: Bastion Dawn', es: 'B63: Bastión Alba', pt: 'B63: Bastião Aurora' } },
  { battleNumber: 64, battleId: 'chronicles_b64_void_threshold', book: 3, act: 13, x: 20, y: 18, mapPos: { x: 59.0, y: 75.0 }, shortName: { en: 'B64: Eclipse Threshold', es: 'B64: Umbral Eclipse', pt: 'B64: Limiar Eclipse' } },
  { battleNumber: 65, battleId: 'chronicles_b65_starlight_bastion', book: 3, act: 13, x: 21, y: 15, mapPos: { x: 61.5, y: 56.5 }, shortName: { en: 'B65: Starlight Bastion', es: 'B65: Bastión Estelar', pt: 'B65: Bastião Estelar' } },
  // Act XIV — The Astral Wastes
  { battleNumber: 66, battleId: 'chronicles_b66_void_causeway', book: 3, act: 14, x: 22, y: 10, mapPos: { x: 60.5, y: 44.5 }, shortName: { en: 'B66: Fallen Stars', es: 'B66: Estrellas Caídas', pt: 'B66: Estrelas Caídas' } },
  { battleNumber: 67, battleId: 'chronicles_b67_spiral_of_silence', book: 3, act: 14, x: 24, y: 9, mapPos: { x: 69.5, y: 41.5 }, shortName: { en: 'B67: Spiral of Silence', es: 'B67: Espiral Silencio', pt: 'B67: Espiral Silêncio' } },
  { battleNumber: 68, battleId: 'chronicles_b68_shattered_eclipse', book: 3, act: 14, x: 26, y: 14, mapPos: { x: 75.5, y: 63.0 }, shortName: { en: 'B68: Split of Eclipse', es: 'B68: División Eclipse', pt: 'B68: Divisão Eclipse' } },
  { battleNumber: 69, battleId: 'chronicles_b69_eclipse_choir', book: 3, act: 14, x: 27, y: 16, mapPos: { x: 79.0, y: 72.5 }, shortName: { en: 'B69: Eclipse Cathedral', es: 'B69: Catedral Eclipse', pt: 'B69: Catedral Eclipse' } },
  { battleNumber: 70, battleId: 'chronicles_b70_eclipse_herald', book: 3, act: 14, x: 28, y: 10, mapPos: { x: 76.5, y: 39.5 }, shortName: { en: 'B70: Eternal Night', es: 'B70: Noche Eterna', pt: 'B70: Noite Eterna' } },
  // Act XV — The Eclipse of Solaria
  { battleNumber: 71, battleId: 'chronicles_b71_void_archipelago', book: 3, act: 15, x: 30, y: 12, mapPos: { x: 82.0, y: 52.5 }, shortName: { en: 'B71: Constellations', es: 'B71: Constelaciones', pt: 'B71: Constelações' } },
  { battleNumber: 72, battleId: 'chronicles_b72_ring_of_eclipse', book: 3, act: 15, x: 31, y: 10, mapPos: { x: 89.0, y: 47.5 }, shortName: { en: 'B72: Ring of Eclipse', es: 'B72: Anillo Eclipse', pt: 'B72: Anel Eclipse' } },
  { battleNumber: 73, battleId: 'chronicles_b73_last_stand_of_night', book: 3, act: 15, x: 32, y: 9, mapPos: { x: 84.5, y: 37.5 }, shortName: { en: 'B73: Stand of Night', es: 'B73: Última Noche', pt: 'B73: Última Noite' } },
  { battleNumber: 74, battleId: 'chronicles_b74_royal_eclipse_guard', book: 3, act: 15, x: 32, y: 7, mapPos: { x: 90.0, y: 34.5 }, shortName: { en: 'B74: Eternal Dawn Hall', es: 'B74: Salón Alba', pt: 'B74: Salão Aurora' } },
  { battleNumber: 75, battleId: 'chronicles_b75_eclipse_of_solaria', book: 3, act: 15, x: 33, y: 5, mapPos: { x: 88.0, y: 22.5 }, shortName: { en: 'B75: Eclipse of Solaria', es: 'B75: Eclipse Solaria', pt: 'B75: Eclipse Solaria' } },
];

export const BOOK3_ROUTE_ORDER: string[] = [
  'battle:51', 'battle:52', 'town:dragon_aerie', 'battle:53', 'battle:54', 'battle:55',
  'battle:56', 'battle:57', 'town:dawn_sanctuary', 'battle:58', 'battle:59', 'battle:60',
  'battle:61', 'battle:62', 'town:sunforge_bastion', 'battle:63', 'battle:64', 'battle:65',
  'battle:66', 'town:astral_outpost', 'battle:67', 'battle:68', 'battle:69', 'battle:70',
  'town:eclipse_threshold', 'battle:71', 'battle:72', 'battle:73', 'battle:74', 'battle:75',
];

// ============================================================================
// UNIFIED TRILOGY REGISTRIES & HELPERS (BOOKS I, II & III!)
// ============================================================================

const BOOK1_TRILOGY_TOWNS: TrilogyTownDef[] = BOOK1_TOWN_LIST.map((t) => ({
  ...t,
  book: 1 as const,
}));

const BOOK1_TRILOGY_NODES: TrilogyBattleNode[] = SOLARIA_BATTLE_NODES.map((b) => ({
  ...b,
  book: 1 as const,
}));

export const ALL_TRILOGY_TOWNS: Record<TrilogyTownId, TrilogyTownDef> = {
  timbermill: { ...BOOK1_TOWNS.timbermill, book: 1 },
  stormport: { ...BOOK1_TOWNS.stormport, book: 1 },
  dustwater: { ...BOOK1_TOWNS.dustwater, book: 1 },
  snowdrift: { ...BOOK1_TOWNS.snowdrift, book: 1 },
  obsidian_camp: { ...BOOK1_TOWNS.obsidian_camp, book: 1 },
  ...BOOK2_TOWNS,
  ...BOOK3_TOWNS,
};

export const ALL_TRILOGY_TOWN_LIST: TrilogyTownDef[] = Object.values(ALL_TRILOGY_TOWNS);

export const ALL_TRILOGY_BATTLE_NODES: TrilogyBattleNode[] = [
  ...BOOK1_TRILOGY_NODES,
  ...BOOK2_BATTLE_NODES,
  ...BOOK3_BATTLE_NODES,
];

export const ALL_TRILOGY_RECRUIT_QUESTS: TrilogyRecruitQuestDef[] = [
  ...BOOK1_RECRUIT_QUESTS.map((q) => ({ ...q, book: 1 as const })),
  ...BOOK2_3_RECRUIT_QUESTS,
];

export const BOOK_WORLD_CONFIGS: Record<ChroniclesBook, BookWorldConfig> = {
  1: {
    book: 1,
    title: {
      en: 'Book I: Solaria Continent',
      es: 'Libro I: Continente de Solaria',
      pt: 'Livro I: Continente de Solaria',
    },
    backdropUrl: './chronicles/world/solaria_overworld.jpg',
    unlockAfterBattle: 0,
    firstBattleNumber: 1,
    lastBattleNumber: 25,
    towns: BOOK1_TRILOGY_TOWNS,
    battleNodes: BOOK1_TRILOGY_NODES,
    routeOrder: SOLARIA_ROUTE_ORDER,
  },
  2: {
    book: 2,
    title: {
      en: 'Book II: The Sunken Isles',
      es: 'Libro II: Las Islas Hundidas',
      pt: 'Livro II: As Ilhas Submersas',
    },
    backdropUrl: './chronicles/world/sunken_isles_overworld.jpg',
    unlockAfterBattle: 25,
    firstBattleNumber: 26,
    lastBattleNumber: 50,
    towns: Object.values(BOOK2_TOWNS),
    battleNodes: BOOK2_BATTLE_NODES,
    routeOrder: BOOK2_ROUTE_ORDER,
  },
  3: {
    book: 3,
    title: {
      en: 'Book III: The Astral Skies',
      es: 'Libro III: Los Cielos Astrales',
      pt: 'Livro III: Os Céus Astrais',
    },
    backdropUrl: './chronicles/world/astral_skies_overworld.jpg',
    unlockAfterBattle: 50,
    firstBattleNumber: 51,
    lastBattleNumber: 75,
    towns: Object.values(BOOK3_TOWNS),
    battleNodes: BOOK3_BATTLE_NODES,
    routeOrder: BOOK3_ROUTE_ORDER,
  },
};

export function getHighestTrilogyClearedNumber(progress: ChroniclesProgress): number {
  let highest = 0;
  for (const node of ALL_TRILOGY_BATTLE_NODES) {
    if (progress.clearedBattleIds.includes(node.battleId)) {
      highest = Math.max(highest, node.battleNumber);
    }
  }
  return highest;
}

export function isTrilogyQuestComplete(
  quest: TrilogyRecruitQuestDef,
  progress: ChroniclesProgress
): boolean {
  if (progress.completedQuests?.includes(quest.id)) return true;
  return getHighestTrilogyClearedNumber(progress) >= quest.unlocksBattleNumber;
}

export function getActiveTrilogyQuestInTown(
  townId: TrilogyTownId,
  progress: ChroniclesProgress
): TrilogyRecruitQuestDef | null {
  const highest = getHighestTrilogyClearedNumber(progress);
  return (
    ALL_TRILOGY_RECRUIT_QUESTS.find(
      (q) =>
        q.townId === townId &&
        highest >= q.availableAfterBattle &&
        !isTrilogyQuestComplete(q, progress)
    ) ?? null
  );
}

export function getBlockingTrilogyQuestForBattle(
  battleNumber: number,
  progress: ChroniclesProgress
): TrilogyRecruitQuestDef | null {
  return (
    ALL_TRILOGY_RECRUIT_QUESTS.find(
      (q) =>
        battleNumber >= q.unlocksBattleNumber &&
        !isTrilogyQuestComplete(q, progress)
    ) ?? null
  );
}

export function getTownForTrilogyAct(act: ChroniclesAct): TrilogyTownDef {
  return (
    ALL_TRILOGY_TOWN_LIST.find((t) => t.act === act) ?? ALL_TRILOGY_TOWNS.timbermill
  );
}

export function getTrilogyObjective(
  book: ChroniclesBook,
  progress: ChroniclesProgress,
  lang: LanguageId
): { text: string; townId?: TrilogyTownId; battleNumber?: number; isQuest: boolean } {
  const cfg = BOOK_WORLD_CONFIGS[book];
  const highest = getHighestTrilogyClearedNumber(progress);

  if (highest >= cfg.lastBattleNumber) {
    if (book === 1) {
      return {
        text: pickLoc(
          {
            en: 'Book I Complete! Switch to Book II: The Sunken Isles above to continue the Trilogy!',
            es: '¡Libro I Completo! ¡Cambia al Libro II: Las Islas Hundidas arriba para continuar!',
            pt: 'Livro I Completo! Mude para o Livro II: As Ilhas Submersas acima para continuar!',
          },
          lang
        ),
        isQuest: false,
      };
    }
    if (book === 2) {
      return {
        text: pickLoc(
          {
            en: 'Book II Complete! Switch to Book III: The Astral Skies above for the Grand Finale!',
            es: '¡Libro II Completo! ¡Cambia al Libro III: Los Cielos Astrais arriba para el Gran Final!',
            pt: 'Livro II Completo! Mude para o Livro III: Os Céus Astrais acima para o Grande Final!',
          },
          lang
        ),
        isQuest: false,
      };
    }
    return {
      text: pickLoc(
        {
          en: 'All 75 Battles Cleared — The Dawnblade Saga Trilogy is Complete! Replay any battle anytime.',
          es: '¡Las 75 Batallas Superadas — La Trilogía está Completa! Repite cualquier batalla.',
          pt: 'Todas as 75 Batalhas Vencidas — A Trilogia está Completa! Repita qualquer batalha.',
        },
        lang
      ),
      isQuest: false,
    };
  }

  const nextBattleNumber = Math.max(cfg.firstBattleNumber, Math.min(cfg.lastBattleNumber, highest + 1));
  const blocking = getBlockingTrilogyQuestForBattle(nextBattleNumber, progress);
  if (blocking && blocking.book === book && highest >= blocking.availableAfterBattle) {
    return {
      text: pickLoc(blocking.objectiveHint, lang),
      townId: blocking.townId,
      isQuest: true,
    };
  }

  const nextNode = cfg.battleNodes.find((n) => n.battleNumber === nextBattleNumber);
  if (nextNode) {
    const actGoal = getActGoal(nextNode.act, lang);
    if (actGoal) {
      return {
        text: actGoal,
        battleNumber: nextNode.battleNumber,
        isQuest: false,
      };
    }
    const label = pickLoc(nextNode.shortName, lang);
    return {
      text: pickLoc(
        {
          en: `March on ${cfg.title.en} to ${label}!`,
          es: `¡Marcha en ${cfg.title.es} hacia ${label}!`,
          pt: `Marche em ${cfg.title.pt} até ${label}!`,
        },
        lang
      ),
      battleNumber: nextNode.battleNumber,
      isQuest: false,
    };
  }
  return { text: '', isQuest: false };
}
