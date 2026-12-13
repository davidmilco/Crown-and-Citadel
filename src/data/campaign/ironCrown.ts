import type { MissionDef } from '@/engine/campaign';

/**
 * Phase 9.3 — The Iron Crown Mini-Campaign (4 Villain-POV Missions)
 * Command Ironhold's four legendary Commanders — Garrick, Vespera, Kael, and Malakor —
 * using their signature Hero Powers against the Solaria Sisters!
 */
export const IRON_CROWN_MISSIONS: MissionDef[] = [
  {
    id: 'ic1_garricks_march',
    act: 3,
    branch: 'shared',
    number: 21,
    title: 'Iron Crown I: Garrick’s March',
    subtitle: 'Ironhold Vanguard • Warden Garrick',
    mapId: 'border_keep',
    realmMapPos: { x: 20, y: 66 },
    solariaHero: 'garrick',
    ironholdHero: 'wren',
    difficulty: 'captain',
    parTurns: 10,
    objective: {
      type: 'capture_or_rout',
      summary: 'Lead Warden Garrick’s shield wall across the bridges and seize the Border Keep.',
    },
    introDialogue: [
      {
        speaker: 'Warden Garrick',
        portraitId: 'garrick',
        side: 'left',
        expression: 'determined',
        text: 'Before the Sisters ever marched east, it was my Iron Wall that held this frontier. Let us drill the vanguard as true soldiers!',
      },
      {
        speaker: 'Wren',
        portraitId: 'wren',
        side: 'right',
        expression: 'determined',
        text: 'You’ll find Solaria’s border guards just as stubborn as your Old Guard, Garrick!',
      },
    ],
    victoryDialogue: [
      {
        speaker: 'Warden Garrick',
        portraitId: 'garrick',
        side: 'left',
        expression: 'smiling',
        text: 'Clean discipline and unbroken shields. The border road belongs to Ironhold.',
      },
    ],
    triggers: [],
  },
  {
    id: 'ic2_vesperas_armada',
    act: 3,
    branch: 'shared',
    number: 22,
    title: 'Iron Crown II: Vespera’s Armada',
    subtitle: 'Tempest Fleet • Admiral Vespera',
    mapId: 'horizon_straits',
    realmMapPos: { x: 42, y: 46 },
    solariaHero: 'vespera',
    ironholdHero: 'percy',
    difficulty: 'tactician',
    parTurns: 13,
    requiresMissionId: 'ic1_garricks_march',
    objective: {
      type: 'capture_or_rout',
      summary: 'Command Admiral Vespera’s fleet and Wind Drakes to dominate the Horizon Straits.',
    },
    introDialogue: [
      {
        speaker: 'Admiral Vespera',
        portraitId: 'vespera',
        side: 'left',
        expression: 'smug',
        text: 'Fair winds and dark clouds — my favorite weather. Let’s see if Sky-Captain Percy can weather a true Ironhold tempest!',
      },
      {
        speaker: 'Percy',
        portraitId: 'percy',
        side: 'right',
        expression: 'determined',
        text: 'Bring all the storms you want, Vespera — Sunwing flies straight through thunder!',
      },
    ],
    victoryDialogue: [
      {
        speaker: 'Admiral Vespera',
        portraitId: 'vespera',
        side: 'left',
        expression: 'smug',
        text: 'Every harbor and sky-lane secured. The southern seas answer to the Tempest Fleet.',
      },
    ],
    triggers: [],
  },
  {
    id: 'ic3_kaels_gambit',
    act: 3,
    branch: 'shared',
    number: 23,
    title: 'Iron Crown III: Kael’s Gambit',
    subtitle: 'Arcane Foundry • High Artificer Kael',
    mapId: 'sunlit_archive',
    realmMapPos: { x: 64, y: 58 },
    solariaHero: 'kael',
    ironholdHero: 'mona',
    difficulty: 'tactician',
    parTurns: 13,
    requiresMissionId: 'ic2_vesperas_armada',
    objective: {
      type: 'capture_or_rout',
      summary: 'Master the Paired Waygates and War Golems to outmaneuver Princess Mona.',
    },
    introDialogue: [
      {
        speaker: 'High Artificer Kael',
        portraitId: 'kael',
        side: 'left',
        expression: 'smiling',
        text: 'Aha! My Paired Waygates are calibrated to perfection! Step through the portal, crush the flank, and watch Mona’s jaw drop!',
      },
      {
        speaker: 'Mona',
        portraitId: 'mona',
        side: 'right',
        expression: 'determined',
        text: 'Playing with unstable Waygates again, Kael? Let’s see whose arcane geometry holds!',
      },
    ],
    victoryDialogue: [
      {
        speaker: 'High Artificer Kael',
        portraitId: 'kael',
        side: 'left',
        expression: 'smiling',
        text: 'Magnificent! Zero explosions — well, zero *unplanned* explosions! Write that down!',
      },
    ],
    triggers: [],
  },
  {
    id: 'ic4_malakors_decree',
    act: 3,
    branch: 'shared',
    number: 24,
    title: 'Iron Crown IV: Malakor’s Decree',
    subtitle: 'Obsidian Throne • High Regent Malakor',
    mapId: 'obsidian_keep',
    realmMapPos: { x: 84, y: 34 },
    solariaHero: 'malakor',
    ironholdHero: 'tilly',
    difficulty: 'grandmaster',
    parTurns: 14,
    requiresMissionId: 'ic3_kaels_gambit',
    objective: {
      type: 'capture_or_rout',
      summary: 'Unleash High Regent Malakor’s Obsidian Dominion and break Solaria’s final vanguard.',
    },
    introDialogue: [
      {
        speaker: 'High Regent Malakor',
        portraitId: 'malakor',
        side: 'left',
        expression: 'determined',
        text: 'Enough games. The Iron Crown was forged in fire and steel — now show Solaria why the Obsidian Throne endures.',
      },
      {
        speaker: 'Tilly',
        portraitId: 'tilly',
        side: 'right',
        expression: 'determined',
        text: 'Big speech, Malakor — let’s see if your heavy armor can keep up with Thunderhoof!',
      },
    ],
    victoryDialogue: [
      {
        speaker: 'High Regent Malakor',
        portraitId: 'malakor',
        side: 'left',
        expression: 'smug',
        text: 'The Obsidian Keep stands unbowed. Every commander of the Iron Crown has proven their worth.',
      },
    ],
    triggers: [],
  },
];
