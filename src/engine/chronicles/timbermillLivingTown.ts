import type { ChroniclesCoord } from '@/engine/chronicles/types';
import type { LocText, TownInspectableDef, TownNpcDef } from '@/engine/chronicles/worldData';

export interface LivingTownProp {
  id: string;
  spriteUrl: string;
  /** Top-left tile coordinate of the visual sprite */
  x: number;
  y: number;
  /** Visual width & height in tile units */
  tileW: number;
  tileH: number;
  /** Optional impassable collision footprint in tile coordinates */
  solidRect?: { x: number; y: number; w: number; h: number };
  /** Warm flickering lantern glow centered on this prop */
  lanternGlow?: boolean;
  /** Gentle ocean wave bobbing for moored ships & rowboats */
  bobbing?: boolean;
  /** Y-sort baseline row (defaults to y + tileH - 0.15) */
  sortY?: number;
}

export interface LivingTownDoor {
  x: number;
  y: number;
  targetRoomId: string;
  targetX: number;
  targetY: number;
  label: LocText;
}

export interface LivingTownNpc extends TownNpcDef {
  /** Optional gentle patrol loop around town (pauses while Kaelen talks to them) */
  patrol?: ChroniclesCoord[];
  /** Optional multi-stage post-battle reactive lines (highest matching minCleared wins!) */
  dialogueStages?: Array<{ minCleared: number; text: LocText }>;
}

export interface LivingTownRoomDef {
  id: string;
  name: LocText;
  isInterior: boolean;
  /** Optional water/liquid style: 'river' | 'coast' | 'oasis' | 'ice' | 'lava' */
  waterStyle?: 'river' | 'coast' | 'oasis' | 'ice' | 'lava';
  /** Optional canvas clear color outside map bounds */
  backdropColor?: string;
  /** Optional per-character tile PNG overrides so every biome uses its own bespoke tile set */
  tileOverrides?: Partial<Record<string, string>>;
  /** Optional Overworld exit banner position */
  exitBanner?: { x: number; y: number; label: LocText };
  /**
   * Tile legend:
   *  '.' = grass meadow, '=' = town cobblestone, 'r' = stone road,
   *  's' = golden beach sand, 'P' = tropical coastal palms (impassable),
   *  'd' = wooden pier decking (walkable), 'w' = stone seawall (impassable),
   *  '~' = water (impassable), 'B' = wooden bridge, 'T' = forest trees (impassable),
   *  '#' = solid wall / interior wall (impassable),
   *  'o' = warm oak floor planks, 'm' = sunlit chapel marble floor,
   *  'S' = Sanctuary Promotion Altar, 'W' = War Strategy Board/Tent,
   *  'F' = Campfire Gathering Spot, 'E' = Exit to Solaria Overworld,
   *  'D' = Doorway transition tile (walkable — stepping on it transitions rooms!)
   */
  grid: string[];
  props: LivingTownProp[];
  doors: LivingTownDoor[];
  npcs: LivingTownNpc[];
  inspectables: TownInspectableDef[];
  companionSpots: ChroniclesCoord[];
  /** Optional override coordinates for active recruitment quests inside this room */
  questAnchors?: Record<string, ChroniclesCoord>;
}

export interface LivingTileTownDef {
  townId: string;
  title: LocText;
  defaultRoomId: string;
  spawn: ChroniclesCoord;
  rooms: Record<string, LivingTownRoomDef>;
}

export function isLivingTileWalkable(room: LivingTownRoomDef, x: number, y: number): boolean {
  if (y < 0 || y >= room.grid.length || x < 0 || x >= room.grid[0].length) return false;
  // Building doorways are always step-in walkable so Kaelen walks directly into the door!
  if (room.doors.some((d) => d.x === x && d.y === y)) return true;
  const ch = room.grid[y][x];
  if (ch === '~' || ch === 'T' || ch === '#' || ch === 'P' || ch === 'w') return false;
  for (const p of room.props) {
    if (!p.solidRect) continue;
    const sr = p.solidRect;
    if (x >= sr.x && x < sr.x + sr.w && y >= sr.y && y < sr.y + sr.h) {
      return false;
    }
  }
  return true;
}

export function resolveLivingNpcDialogue(
  npc: LivingTownNpc,
  highestCleared: number
): LocText {
  if (npc.dialogueStages && npc.dialogueStages.length > 0) {
    let best: { minCleared: number; text: LocText } | null = null;
    for (const st of npc.dialogueStages) {
      if (highestCleared >= st.minCleared && (!best || st.minCleared > best.minCleared)) {
        best = st;
      }
    }
    if (best) return best.text;
  }
  if (npc.afterBattle !== undefined && npc.afterDialogue && highestCleared >= npc.afterBattle) {
    return npc.afterDialogue;
  }
  return npc.dialogue;
}

// ============================================================================
// TIMBERMILL VILLAGE — FULL-SCALE SHINING FORCE I LIVING TOWN (36×26 + 4 ROOMS)
// ============================================================================

const TIMBERMILL_EXTERIOR: LivingTownRoomDef = {
  id: 'exterior',
  name: {
    en: 'Timbermill Village',
    es: 'Aldea Timbermill',
    pt: 'Vila Timbermill',
  },
  isInterior: false,
  exitBanner: {
    x: 17.5,
    y: 24.7,
    label: {
      en: '🗺 South Gate → Solaria Overworld',
      es: '🗺 Puerta Sur → Mapa de Solaria',
      pt: '🗺 Portão Sul → Mapa de Solaria',
    },
  },
  // 36 columns × 26 rows:
  // - West (cols 0–8): Millstream river (~), Wooden Bridges (B), Western Mill Cottage & Hidden Blessing Yard
  // - North (rows 1–8): Sun Chapel Hill (marble steps, Sun Chapel door at 18,6) & Elder's Hall (door at 11,7)
  // - Center (rows 9–17): Cobblestone Market Square, Plaza Fountain, Market Stalls, Dawnblade War Board (W)
  // - Southwest (rows 15–21): Blacksmith Forge Yard (door at 11,18)
  // - East (cols 23–34): Wayfarer's Inn (door at 26,9), Eastern Watchtower (Rowan's post!), Campfire Meadow (F)
  // - South (rows 22–25): Guarded South Road & Exit to Solaria Overworld (E)
  grid: [
    'TTTTTTT~~TTTTTTTTTTTTTTTTTTTTTTTTTTT', // 0
    'TT.....~~......========...........TT', // 1
    'TT.....~~......========...........TT', // 2
    'TT.....~~......========...........TT', // 3
    'TT.....~~......========...........TT', // 4
    'TT.....~~......========...........TT', // 5  <- Sun Chapel door (17,5)
    'TT.....~~..============...........TT', // 6  <- Elder's Hall door (11,6)
    'TT.....~~..============...........TT', // 7
    'TT.....~~..=...=......=...........TT', // 8  <- West Mill door (5,8) & Wayfarer's Inn door (27,8)
    'TT.....~~..=...=......=...........TT', // 9
    'TT.....BB===...=......=====.......TT', // 10 <- North Mill Bridge (7-8,10)
    'TT.....~~..=.===========r.........TT', // 11
    'TT.....~~..=.===========r.........TT', // 12 <- East Watchtower ladder door (31,12)
    'TT.....~~..=.===========r...rrrr..TT', // 13 <- Market Square & East Trail
    'TT.....~~..=.===========r...r..r..TT', // 14 <- Market Square (clean cobblestone!)
    'TT.....~~..=.===========r...r..r..TT', // 15
    'TT.....~~..=.===========r...r..r..TT', // 16
    'TT.....~~..=.===========r..Wr.F...TT', // 17 <- Forge door (11,17), War Tent on grass (27,17) & Campfire (30,17)
    'TT.....~~..=....r.......r.........TT', // 18
    'TT.....BBrrrrrrrr.......r.........TT', // 19 <- South Mill Bridge moved down to row 19 (clear of Forge!)
    'TT.....~~.......r.......r.........TT', // 20
    'TT.....~~.......rrrrrrrrr.........TT', // 21
    'TT.....~~.......rrr...............TT', // 22
    'TT.....~~.......rrr...............TT', // 23
    'TT.....~~.......EEE...............TT', // 24 <- South Gate Exit to Solaria Overworld
    'TTTTTTT~~TTTTTTTEEEETTTTTTTTTTTTTTTT', // 25
  ],
  props: [
    // Northern Sun Chapel (centered above door 18,6)
    {
      id: 'bldg_chapel',
      spriteUrl: './chronicles/tiles/town/building_chapel.png',
      x: 16,
      y: 1,
      tileW: 5,
      tileH: 5,
      solidRect: { x: 16, y: 2, w: 5, h: 4 },
    },
    // Elder's Hall Cottage (above door 11,7)
    {
      id: 'bldg_elders_hall',
      spriteUrl: './chronicles/tiles/town/building_cottage.png',
      x: 9,
      y: 3,
      tileW: 4,
      tileH: 4,
      solidRect: { x: 9, y: 4, w: 4, h: 3 },
    },
    // Wayfarer's Inn (East side, above door 26,9)
    {
      id: 'bldg_inn',
      spriteUrl: './chronicles/tiles/town/building_inn.png',
      x: 24,
      y: 4,
      tileW: 5,
      tileH: 5,
      solidRect: { x: 24, y: 5, w: 5, h: 4 },
    },
    // Blacksmith Forge (Southwest, above door 11,18)
    {
      id: 'bldg_forge',
      spriteUrl: './chronicles/tiles/town/building_forge.png',
      x: 9,
      y: 14,
      tileW: 4,
      tileH: 4,
      solidRect: { x: 9, y: 15, w: 4, h: 3 },
    },
    // Western Millhouse Cottage (across the river!)
    {
      id: 'bldg_west_mill',
      spriteUrl: './chronicles/tiles/town/building_cottage.png',
      x: 3,
      y: 5,
      tileW: 4,
      tileH: 4,
      solidRect: { x: 3, y: 6, w: 4, h: 3 },
    },
    // Eastern Frontier Watchtower (Rowan's lookout post!)
    {
      id: 'prop_east_watchtower',
      spriteUrl: './chronicles/tiles/town/prop_watchtower.png',
      x: 30,
      y: 9,
      tileW: 3,
      tileH: 4,
      solidRect: { x: 30, y: 11, w: 3, h: 2 },
    },
    // Central Market Plaza Fountain
    {
      id: 'prop_plaza_fountain',
      spriteUrl: './chronicles/tiles/town/prop_fountain.png',
      x: 19,
      y: 12,
      tileW: 3,
      tileH: 3,
      solidRect: { x: 19, y: 13, w: 3, h: 2 },
    },
    // Market Canopy Stalls
    {
      id: 'prop_market_west',
      spriteUrl: './chronicles/tiles/town/prop_market.png',
      x: 14,
      y: 11,
      tileW: 2,
      tileH: 2,
      solidRect: { x: 14, y: 11, w: 2, h: 2 },
    },
    {
      id: 'prop_market_south',
      spriteUrl: './chronicles/tiles/town/prop_market.png',
      x: 14,
      y: 15,
      tileW: 2,
      tileH: 2,
      solidRect: { x: 14, y: 15, w: 2, h: 2 },
    },
    // Warm Glowing Street Lanterns
    {
      id: 'prop_lantern_square_nw',
      spriteUrl: './chronicles/tiles/town/prop_lantern.png',
      x: 13,
      y: 10,
      tileW: 1,
      tileH: 2,
      solidRect: { x: 13, y: 11, w: 1, h: 1 },
      lanternGlow: true,
    },
    {
      id: 'prop_lantern_square_ne',
      spriteUrl: './chronicles/tiles/town/prop_lantern.png',
      x: 23,
      y: 10,
      tileW: 1,
      tileH: 2,
      solidRect: { x: 23, y: 11, w: 1, h: 1 },
      lanternGlow: true,
    },
    {
      id: 'prop_lantern_gate',
      spriteUrl: './chronicles/tiles/town/prop_lantern.png',
      x: 15,
      y: 22,
      tileW: 1,
      tileH: 2,
      solidRect: { x: 15, y: 23, w: 1, h: 1 },
      lanternGlow: true,
    },
    {
      id: 'prop_lantern_chapel',
      spriteUrl: './chronicles/tiles/town/prop_lantern.png',
      x: 21,
      y: 6,
      tileW: 1,
      tileH: 2,
      solidRect: { x: 21, y: 7, w: 1, h: 1 },
      lanternGlow: true,
    },
  ],
  doors: [
    {
      x: 17,
      y: 5,
      targetRoomId: 'chapel',
      targetX: 7,
      targetY: 7,
      label: { en: 'Sun Chapel', es: 'Capilla Solar', pt: 'Capela Solar' },
    },
    {
      x: 11,
      y: 6,
      targetRoomId: 'elders_hall',
      targetX: 6,
      targetY: 7,
      label: { en: 'Elder’s Hall', es: 'Casa del Anciano', pt: 'Casa do Ancião' },
    },
    {
      x: 11,
      y: 17,
      targetRoomId: 'forge',
      targetX: 6,
      targetY: 6,
      label: { en: 'Blacksmith Forge', es: 'Herrería', pt: 'Ferraria' },
    },
    {
      x: 26,
      y: 8,
      targetRoomId: 'inn',
      targetX: 7,
      targetY: 7,
      label: { en: 'Wayfarer’s Inn', es: 'Posada', pt: 'Estalagem' },
    },
    {
      x: 5,
      y: 8,
      targetRoomId: 'millhouse',
      targetX: 5,
      targetY: 6,
      label: { en: 'West Millhouse', es: 'Molino Occidental', pt: 'Moinho Ocidental' },
    },
    {
      x: 31,
      y: 12,
      targetRoomId: 'watchtower',
      targetX: 4,
      targetY: 5,
      label: { en: 'East Watchtower', es: 'Torre del Este', pt: 'Torre Leste' },
    },
  ],
  npcs: [
    {
      id: 'tm_captain',
      name: { en: 'Captain Hal', es: 'Capitán Hal', pt: 'Capitão Hal' },
      x: 19,
      y: 22,
      spriteKey: 'npc_captain',
      color: '#2563eb',
      icon: '🛡️',
      portraitUrl: './portraits/wren.jpg',
      patrol: [
        { x: 19, y: 22 },
        { x: 19, y: 20 },
        { x: 21, y: 20 },
        { x: 21, y: 22 },
      ],
      dialogue: {
        en: 'South Gate is secure, Commander! Step past the archway to march onto the Solaria Overworld toward Dawnbridge.',
        es: '¡La Puerta Sur está segura, Comandante! Cruza el arco para marchar hacia el Puente del Alba.',
        pt: 'O Portão Sul está seguro, Comandante! Passe pelo arco para marchar até a Ponte da Aurora.',
      },
      dialogueStages: [
        {
          minCleared: 1,
          text: {
            en: 'Word reached the gate — you broke Ironhold’s blockade at Dawnbridge! Timbermill owes you its freedom.',
            es: '¡Llegaron noticias — rompiste el bloqueo en el Puente del Alba! Timbermill te debe su libertad.',
            pt: 'Chegaram notícias — você rompeu o bloqueio na Ponte da Aurora! Timbermill lhe deve a liberdade.',
          },
        },
        {
          minCleared: 5,
          text: {
            en: 'Border Keep has fallen and the road to Stormport is open! The whole village is cheering for the Dawnblade Company!',
            es: '¡El Fuerte Fronterizo cayó y el camino a Puerto Tormenta está abierto! ¡Toda la aldea los vitorea!',
            pt: 'O Forte da Fronteira caiu e a estrada para Porto Tempestade está aberta! Toda a vila comemora!',
          },
        },
      ],
    },
    {
      id: 'tm_baker',
      name: { en: 'Baker Marta', es: 'Panadera Marta', pt: 'Padeira Marta' },
      x: 16,
      y: 12,
      spriteKey: 'npc_villager',
      color: '#d97706',
      icon: '🥖',
      portraitUrl: './portraits/sera.jpg',
      patrol: [
        { x: 16, y: 12 },
        { x: 16, y: 14 },
        { x: 16, y: 12 },
      ],
      dialogue: {
        en: 'Fresh honey loaves for the Dawnblade Company! Have you visited the Sun Chapel up north? Sister Sera was tending wounded travelers inside.',
        es: '¡Pan fresco para la Compañía del Alba! ¿Visitaste la Capilla Solar al norte? La Hermana Sera está adentro.',
        pt: 'Pão fresco para a Companhia da Aurora! Visitou a Capela Solar ao norte? A Irmã Sera está lá dentro.',
      },
      questHintId: 'recruit_sera',
      dialogueStages: [
        {
          minCleared: 3,
          text: {
            en: 'Bless you for clearing Whispering Woods! The woodcutters are back at the western mill already.',
            es: '¡Gracias por despejar el Bosque Susurrante! Los leñadores ya volvieron al molino occidental.',
            pt: 'Obrigado por limpar a Floresta Sussurrante! Os lenhadores já voltaram ao moinho ocidental.',
          },
        },
      ],
    },
    {
      id: 'tm_kid',
      name: { en: 'Young Pip', es: 'Pequeño Pip', pt: 'Pequeno Pip' },
      x: 20,
      y: 16,
      spriteKey: 'npc_child',
      color: '#eab308',
      icon: '🗡️',
      portraitUrl: './portraits/kaelen.jpg',
      patrol: [
        { x: 20, y: 16 },
        { x: 22, y: 16 },
        { x: 22, y: 14 },
        { x: 20, y: 16 },
      ],
      dialogue: {
        en: 'Whoa, you’re Commander Kaelen! Look at my wooden Dawnblade! When I grow up I’m gonna ride a gryphon just like Percy!',
        es: '¡Guau, eres el Comandante Kaelen! ¡Mira mi espada de madera! ¡Cuando crezca montaré un grifo como Percy!',
        pt: 'Uau, você é o Comandante Kaelen! Olha minha espada de madeira! Quando eu crescer vou montar um grifo como Percy!',
      },
      dialogueStages: [
        {
          minCleared: 4,
          text: {
            en: 'Hey! I saw a ranger with a huge bow up by the Eastern Watchtower — he said he’s watching Border Keep for wyverns!',
            es: '¡Oye! Vi a un montaraz con un gran arco junto a la Torre Este — ¡dice que vigila los guivernos del Fuerte!',
            pt: 'Ei! Vi um patrulheiro com um arco enorme na Torre Leste — ele disse que vigia os wyverns do Forte!',
          },
        },
      ],
    },
    {
      id: 'tm_miller',
      name: { en: 'Miller Bramwell', es: 'Molinero Bramwell', pt: 'Moleiro Bramwell' },
      x: 5,
      y: 10,
      spriteKey: 'npc_merchant',
      color: '#0284c7',
      icon: '🌾',
      portraitUrl: './portraits/bram.jpg',
      dialogue: {
        en: 'Welcome to the West Bank! Folks rarely cross the millstream bridges — rumor has it an old Dawnblade supply cache is tucked behind my cottage.',
        es: '¡Bienvenido a la orilla oeste! Pocos cruzan los puentes del molino — dicen que hay un viejo cofre detrás de mi cabaña.',
        pt: 'Bem-vindo à margem oeste! Poucos cruzam as pontes do moinho — dizem que há um baú antigo atrás da minha cabana.',
      },
    },
    {
      id: 'tm_watch_guard',
      name: { en: 'Scout Renn', es: 'Explorador Renn', pt: 'Batedor Renn' },
      x: 28,
      y: 13,
      spriteKey: 'npc_guard',
      color: '#15803d',
      icon: '🏹',
      portraitUrl: './portraits/rowan.jpg',
      questHintId: 'recruit_rowan',
      dialogue: {
        en: 'From the Eastern Watchtower you can spot Ironhold’s banners all the way to Border Keep. Check the Campfire Meadow south of here to chat with your squad!',
        es: 'Desde la Torre Este se ven los estandartes de Ironhold hasta el Fuerte Fronterizo. ¡Visita la fogata al sur para charlar con tu escuadrón!',
        pt: 'Da Torre Leste dá para ver os estandartes de Ironhold até o Forte da Fronteira. Visite a fogueira ao sul para conversar com seu esquadrão!',
      },
    },
  ],
  inspectables: [
    {
      id: 'tm_west_mill_blessing',
      x: 4,
      y: 3,
      icon: '🎁',
      title: {
        en: 'Hidden Mill Supply Chest',
        es: 'Cofre Oculto del Molino',
        pt: 'Baú Oculto do Moinho',
      },
      text: {
        en: 'You discovered a hidden Dawnblade supply chest behind the western millhouse! Inside lies a Sun-Forged Whetstone.',
        es: '¡Descubriste un cofre oculto detrás del molino occidental! Dentro hay una Piedra Solar.',
        pt: 'Você descobriu um baú oculto atrás do moinho ocidental! Dentro há uma Pedra Solar.',
      },
      blessing: {
        id: 'tm_west_mill_blessing',
        stat: 'maxHp',
        amount: 3,
        banner: {
          en: 'Kaelen gained +3 Max HP from the Mill Supply Chest!',
          es: '¡Kaelen ganó +3 HP Máx del Cofre del Molino!',
          pt: 'Kaelen ganhou +3 HP Máx do Baú do Moinho!',
        },
      },
    },
    {
      id: 'tm_fountain_sign',
      x: 20,
      y: 14,
      icon: '⛲',
      title: {
        en: 'Timbermill Sun Fountain',
        es: 'Fuente Solar de Timbermill',
        pt: 'Fonte Solar de Timbermill',
      },
      text: {
        en: '“Built in the First Dawn — may Timbermill’s waters run clear and its bridges stand unbroken.”',
        es: '“Construida en el Primer Alba — que las aguas de Timbermill corran claras y sus puentes resistan.”',
        pt: '“Construída na Primeira Aurora — que as águas de Timbermill corram limpas e suas pontes resistam.”',
      },
    },
  ],
  // Recruited companions relax around the Campfire Meadow (east) & Plaza!
  companionSpots: [
    { x: 28, y: 16 },
    { x: 31, y: 16 },
    { x: 32, y: 18 },
    { x: 29, y: 19 },
    { x: 26, y: 18 },
    { x: 27, y: 15 },
    { x: 31, y: 19 },
    { x: 25, y: 14 },
    { x: 24, y: 17 },
    { x: 23, y: 19 },
  ],
  questAnchors: {
    // Rowan waits by the Eastern Watchtower!
    recruit_rowan: { x: 29, y: 11 },
  },
};

const TIMBERMILL_CHAPEL: LivingTownRoomDef = {
  id: 'chapel',
  name: { en: 'Sun Chapel', es: 'Capilla Solar', pt: 'Capela Solar' },
  isInterior: true,
  grid: [
    '##############', // 0
    '#mmmmmmmmmmmm#', // 1
    '#mmmmmmSmmmmm#', // 2 <- Sanctuary Promotion Altar (7,2)
    '#mmmmmmmmmmmm#', // 3
    '#mm..mmmm..mm#', // 4
    '#mm..mmmm..mm#', // 5
    '#mmmmmmmmmmmm#', // 6
    '#mmmmmmmmmmmm#', // 7
    '#mmmmmmDmmmmm#', // 8 <- Exit mat back to Timbermill (18,7)
    '##############', // 9
  ],
  props: [
    {
      id: 'chapel_lantern_l',
      spriteUrl: './chronicles/tiles/town/prop_lantern.png',
      x: 4,
      y: 1,
      tileW: 1,
      tileH: 2,
      solidRect: { x: 4, y: 2, w: 1, h: 1 },
      lanternGlow: true,
    },
    {
      id: 'chapel_lantern_r',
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
      targetX: 17,
      targetY: 6,
      label: { en: 'Exit to Timbermill', es: 'Salir a Timbermill', pt: 'Sair para Timbermill' },
    },
  ],
  npcs: [
    {
      id: 'chapel_priestess',
      name: { en: 'Sister Elara', es: 'Hermana Elara', pt: 'Irmã Elara' },
      x: 5,
      y: 3,
      spriteKey: 'npc_priestess',
      color: '#facc15',
      icon: '☀️',
      portraitUrl: './portraits/sera.jpg',
      dialogue: {
        en: 'May the First Dawn guide your blade. Step up to the Sun Altar at the north dais whenever a hero reaches Level 10, 30, or 46 to promote their class!',
        es: 'Que el Primer Alba guíe tu espada. Acércate al Altar Solar cuando un héroe alcance el Nivel 10, 30 o 46 para ascender de clase.',
        pt: 'Que a Primeira Aurora guie sua lâmina. Aproxime-se do Altar Solar quando um herói atingir o Nível 10, 30 ou 46 para promover!',
      },
    },
  ],
  inspectables: [],
  companionSpots: [],
  questAnchors: {
    // Classic Shining Force I moment: recruit Sera right inside the Sun Chapel!
    recruit_sera: { x: 9, y: 4 },
  },
};

const TIMBERMILL_ELDERS_HALL: LivingTownRoomDef = {
  id: 'elders_hall',
  name: { en: 'Elder’s Hall', es: 'Casa del Anciano', pt: 'Casa do Ancião' },
  isInterior: true,
  grid: [
    '##############', // 0
    '#oooooooooooo#', // 1
    '#oooooooooooo#', // 2
    '#oooooooooooo#', // 3
    '#oooWoooooooo#', // 4 <- Strategy Map Table inside Elder's Hall
    '#oooooooooooo#', // 5
    '#oooooooooooo#', // 6
    '#oooooooooooo#', // 7
    '#oooooDoooooo#', // 8 <- Exit mat back to (11,8)
    '##############', // 9
  ],
  props: [
    {
      id: 'elder_lantern',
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
      targetX: 11,
      targetY: 7,
      label: { en: 'Exit to Timbermill', es: 'Salir a Timbermill', pt: 'Sair para Timbermill' },
    },
  ],
  npcs: [
    {
      id: 'tm_elder',
      name: { en: 'Elder Rowanwood', es: 'Anciano Rowanwood', pt: 'Ancião Rowanwood' },
      x: 7,
      y: 3,
      spriteKey: 'npc_elder',
      color: '#b45309',
      icon: '👴',
      portraitUrl: './portraits/sage.jpg',
      dialogue: {
        en: 'Ironhold’s vanguard crossed Dawnbridge at first light. Push them off the bridge before their siege line reaches our mill!',
        es: 'La vanguardia de Ironhold cruzó el Puente del Alba al amanecer. ¡Expúlsalos antes de que lleguen a nuestro molino!',
        pt: 'A vanguarda de Ironhold cruzou a Ponte da Aurora ao amanhecer. Expulse-os antes que cheguem ao moinho!',
      },
      dialogueStages: [
        {
          minCleared: 1,
          text: {
            en: 'Dawnbridge is ours! Yet Ironhold scouts are already probing the roads outside Timbermill — hold the village perimeter!',
            es: '¡El Puente del Alba es nuestro! Pero exploradores de Ironhold ya rodean Timbermill — ¡defiende el perímetro!',
            pt: 'A Ponte da Aurora é nossa! Mas batedores de Ironhold já cercam Timbermill — defenda o perímetro!',
          },
        },
        {
          minCleared: 2,
          text: {
            en: 'Before marching into Whispering Woods, speak with Sun Cleric Sera inside the Sun Chapel to the north — you’ll need her healing staff!',
            es: 'Antes de marchar al Bosque Susurrante, habla con Sera dentro de la Capilla Solar al norte — ¡necesitarás su bastón sanador!',
            pt: 'Antes de marchar para a Floresta Sussurrante, fale com Sera dentro da Capela Solar ao norte — você precisará da cura dela!',
          },
        },
        {
          minCleared: 4,
          text: {
            en: 'Captain Varek’s wyverns hold Border Keep! Find Ranger Rowan by the Eastern Watchtower before you assault the fortress.',
            es: '¡Los guivernos de Varek controlan el Fuerte Fronterizo! Encuentra a Rowan junto a la Torre Este antes del asalto.',
            pt: 'Os wyverns de Varek dominam o Forte da Fronteira! Encontre Rowan na Torre Leste antes de atacar.',
          },
        },
        {
          minCleared: 5,
          text: {
            en: 'The Heartland is safe! March south to Stormport Harbor — Admiral Vespera’s black armada threatens the coast.',
            es: '¡El Corazón del Reino está a salvo! Marcha al sur hacia Puerto Tormenta — la armada de Vespera amenaza la costa.',
            pt: 'O Coração do Reino está seguro! Marche ao sul até Porto Tempestade — a armada de Vespera ameaça a costa.',
          },
        },
      ],
    },
    {
      id: 'tm_scholar',
      name: { en: 'Archivist Meren', es: 'Archivista Meren', pt: 'Arquivista Meren' },
      x: 11,
      y: 5,
      spriteKey: 'npc_scholar',
      color: '#4f46e5',
      icon: '📜',
      portraitUrl: './portraits/aldric.jpg',
      dialogue: {
        en: 'Remember your elemental matchups, Commander: Fire burns Goblins & Ogres, Lightning fries armored Knights, Wind shreds Birdmen & Wyverns, and Holy smites Undead!',
        es: 'Recuerda las afinidades elementales: ¡Fuego quema duendes y ogros, Rayo atraviesa caballeros, Viento derriba aves y Luz destruye no-muertos!',
        pt: 'Lembre-se das afinidades elementais: Fogo queima goblins e ogros, Raio atravessa cavaleiros, Vento derruba aves e Luz destrói mortos-vivos!',
      },
    },
  ],
  inspectables: [],
  companionSpots: [],
};

const TIMBERMILL_FORGE: LivingTownRoomDef = {
  id: 'forge',
  name: { en: 'Timbermill Forge', es: 'Herrería de Timbermill', pt: 'Ferraria de Timbermill' },
  isInterior: true,
  grid: [
    '############', // 0
    '#oooooooooo#', // 1
    '#oooooooooo#', // 2
    '#oooooooooo#', // 3
    '#oooooooooo#', // 4
    '#oooooooooo#', // 5
    '#oooooooooo#', // 6
    '#oooooDoooo#', // 7 <- Exit mat back to (11,19)
    '############', // 8
  ],
  props: [
    {
      id: 'forge_lantern',
      spriteUrl: './chronicles/tiles/town/prop_lantern.png',
      x: 2,
      y: 1,
      tileW: 1,
      tileH: 2,
      solidRect: { x: 2, y: 2, w: 1, h: 1 },
      lanternGlow: true,
    },
  ],
  doors: [
    {
      x: 6,
      y: 7,
      targetRoomId: 'exterior',
      targetX: 11,
      targetY: 18,
      label: { en: 'Exit to Timbermill', es: 'Salir a Timbermill', pt: 'Sair para Timbermill' },
    },
  ],
  npcs: [
    {
      id: 'tm_smith',
      name: { en: 'Smith Torin', es: 'Herrero Torin', pt: 'Ferreiro Torin' },
      x: 6,
      y: 3,
      spriteKey: 'npc_blacksmith',
      color: '#b45309',
      icon: '🔨',
      portraitUrl: './portraits/garrick.jpg',
      dialogue: {
        en: 'Hah! Steel rings truer when it’s fighting for home! Inspect my glowing whetstone bench on the right — I tempered a blessing for Kaelen’s blade!',
        es: '¡Ja! El acero canta mejor defendiendo el hogar. ¡Inspecciona mi banco a la derecha — templé una bendición para la hoja de Kaelen!',
        pt: 'Ha! O aço canta mais forte defendendo o lar. Inspecione minha bancada à direita — temperei uma bênção para a lâmina de Kaelen!',
      },
    },
  ],
  inspectables: [
    {
      id: 'tm_forge_blessing',
      x: 9,
      y: 3,
      icon: '⚒️',
      title: { en: 'Masterwork Anvil', es: 'Yunque Maestro', pt: 'Bigorna Mestra' },
      text: {
        en: 'Smith Torin hones Kaelen’s Dawnblade on the masterwork anvil — its edge gleams with golden sparks!',
        es: 'El Herrero Torin afila la Hoja del Alba en el yunque maestro — ¡su filo brilla con chispas doradas!',
        pt: 'O Ferreiro Torin afia a Lâmina da Aurora na bigorna mestra — seu fio brilha com faíscas douradas!',
      },
      blessing: {
        id: 'tm_forge_blessing',
        stat: 'atk',
        amount: 1,
        banner: {
          en: 'Kaelen gained +1 ATK from Smith Torin’s Masterwork Anvil!',
          es: '¡Kaelen ganó +1 ATK en el Yunque Maestro de Torin!',
          pt: 'Kaelen ganhou +1 ATK na Bigorna Mestra de Torin!',
        },
      },
    },
  ],
  companionSpots: [],
};

const TIMBERMILL_INN: LivingTownRoomDef = {
  id: 'inn',
  name: { en: 'Wayfarer’s Inn', es: 'Posada del Viajero', pt: 'Estalagem do Viajante' },
  isInterior: true,
  grid: [
    '##############', // 0
    '#oooooooooooo#', // 1
    '#oooooooooooo#', // 2
    '#oooooooooooo#', // 3
    '#oooooooooooo#', // 4
    '#oooooooooooo#', // 5
    '#oooooooooooo#', // 6
    '#oooooooooooo#', // 7
    '#mmmmmmDmmmmm#', // 8 <- Exit mat back to (26,10)
    '##############', // 9
  ],
  props: [
    {
      id: 'inn_counter',
      spriteUrl: './chronicles/tiles/town/prop_market.png',
      x: 2,
      y: 1,
      tileW: 2,
      tileH: 2,
      solidRect: { x: 2, y: 1, w: 2, h: 2 },
    },
    {
      id: 'inn_lantern',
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
      targetX: 26,
      targetY: 9,
      label: { en: 'Exit to Timbermill', es: 'Salir a Timbermill', pt: 'Sair para Timbermill' },
    },
  ],
  npcs: [
    {
      id: 'tm_innkeeper',
      name: { en: 'Innkeeper Barnaby', es: 'Posadero Barnaby', pt: 'Estalajadeiro Barnaby' },
      x: 4,
      y: 3,
      spriteKey: 'npc_innkeeper',
      color: '#d97706',
      icon: '🍺',
      portraitUrl: './portraits/bram.jpg',
      dialogue: {
        en: 'Welcome to the Wayfarer’s Inn! Warm stew and spiced cider are always on the house for the Dawnblade Company. Rest easy — your heroes always march at 100% HP & MP!',
        es: '¡Bienvenido a la Posada del Viajero! Estofado caliente por cuenta de la casa para la Compañía del Alba.',
        pt: 'Bem-vindo à Estalagem do Viajante! Ensopado quente por conta da casa para a Companhia da Aurora.',
      },
    },
    {
      id: 'tm_bard',
      name: { en: 'Minstrel Lute', es: 'Trovador Lute', pt: 'Menestrel Lute' },
      x: 10,
      y: 4,
      spriteKey: 'npc_bard',
      color: '#6366f1',
      icon: '🎵',
      portraitUrl: './portraits/percy.jpg',
      patrol: [
        { x: 10, y: 4 },
        { x: 9, y: 5 },
        { x: 10, y: 6 },
        { x: 11, y: 5 },
      ],
      dialogue: {
        en: '♪ A song of Dawnblade, bright and bold! ♪ Say, Commander — have you heard the tales of the Sunken Crown beneath the Shattered Sea? Every legend starts in a quiet village like this!',
        es: '♪ ¡Una balada de la Hoja del Alba! ♪ Dicen que bajo el Mar Quebrado duerme la Corona Hundida… ¡toda leyenda empieza en una aldea así!',
        pt: '♪ Uma canção da Lâmina da Aurora! ♪ Dizem que sob o Mar Partido dorme a Coroa Submersa… toda lenda começa numa vila assim!',
      },
    },
  ],
  inspectables: [],
  companionSpots: [],
};

const TIMBERMILL_MILLHOUSE: LivingTownRoomDef = {
  id: 'millhouse',
  name: { en: 'West Millhouse', es: 'Molino Occidental', pt: 'Moinho Ocidental' },
  isInterior: true,
  grid: [
    '############', // 0
    '#oooooooooo#', // 1
    '#oooooooooo#', // 2
    '#oooooooooo#', // 3
    '#oooooooooo#', // 4
    '#oooooooooo#', // 5
    '#oooooooooo#', // 6
    '#ooooDooooo#', // 7 <- Exit back to (5,9)
    '############', // 8
  ],
  props: [
    {
      id: 'mill_sacks',
      spriteUrl: './chronicles/tiles/town/prop_market.png',
      x: 8,
      y: 1,
      tileW: 2,
      tileH: 2,
      solidRect: { x: 8, y: 1, w: 2, h: 2 },
    },
    {
      id: 'mill_lantern',
      spriteUrl: './chronicles/tiles/town/prop_lantern.png',
      x: 2,
      y: 1,
      tileW: 1,
      tileH: 2,
      solidRect: { x: 2, y: 2, w: 1, h: 1 },
      lanternGlow: true,
    },
  ],
  doors: [
    {
      x: 5,
      y: 7,
      targetRoomId: 'exterior',
      targetX: 5,
      targetY: 9,
      label: { en: 'Exit to Timbermill', es: 'Salir a Timbermill', pt: 'Sair para Timbermill' },
    },
  ],
  npcs: [],
  inspectables: [],
  companionSpots: [],
};

const TIMBERMILL_WATCHTOWER: LivingTownRoomDef = {
  id: 'watchtower',
  name: { en: 'East Watchtower', es: 'Torre del Este', pt: 'Torre Leste' },
  isInterior: true,
  grid: [
    '##########', // 0
    '#oooooooo#', // 1
    '#oooooooo#', // 2
    '#oooooooo#', // 3
    '#oooooooo#', // 4
    '#oooooooo#', // 5
    '#oooDoooo#', // 6 <- Exit back to (31,13)
    '##########', // 7
  ],
  props: [
    {
      id: 'tower_lantern',
      spriteUrl: './chronicles/tiles/town/prop_lantern.png',
      x: 7,
      y: 1,
      tileW: 1,
      tileH: 2,
      solidRect: { x: 7, y: 2, w: 1, h: 1 },
      lanternGlow: true,
    },
  ],
  doors: [
    {
      x: 4,
      y: 6,
      targetRoomId: 'exterior',
      targetX: 31,
      targetY: 13,
      label: { en: 'Climb Down', es: 'Bajar', pt: 'Descer' },
    },
  ],
  npcs: [],
  inspectables: [],
  companionSpots: [],
};

export const TIMBERMILL_LIVING_TOWN: LivingTileTownDef = {
  townId: 'timbermill',
  title: {
    en: 'Timbermill Village',
    es: 'Aldea Timbermill',
    pt: 'Vila Timbermill',
  },
  defaultRoomId: 'exterior',
  spawn: { x: 17, y: 17 },
  rooms: {
    exterior: TIMBERMILL_EXTERIOR,
    chapel: TIMBERMILL_CHAPEL,
    elders_hall: TIMBERMILL_ELDERS_HALL,
    forge: TIMBERMILL_FORGE,
    inn: TIMBERMILL_INN,
    millhouse: TIMBERMILL_MILLHOUSE,
    watchtower: TIMBERMILL_WATCHTOWER,
  },
};

export const LIVING_TILE_TOWNS: Partial<Record<string, LivingTileTownDef>> = {
  timbermill: TIMBERMILL_LIVING_TOWN,
};
