import type { MissionDef } from '@/engine/campaign';

/**
 * Post-Game 5-Mission Epilogue: "After the Crown"
 * Unlocks after clearing either branch finale (M15A Obsidian Keep or M15B Solaria's Gates).
 * Strict 4-sister parity: one dedicated spotlight mission per Sister (E1 Wren, E2 Percy,
 * E3 Mona, E4 Tilly), culminating in E5 "Crown of Four" with all 4 Sisters together!
 */
export const EPILOGUE_MISSIONS: MissionDef[] = [
  {
    id: 'ep1_wrens_oath',
    act: 3,
    branch: 'shared',
    number: 16,
    title: 'Epilogue I: Wren’s Oath',
    subtitle: 'Securing the Rebuilt Border Keep',
    mapId: 'oathkeepers_bastion',
    realmMapPos: { x: 19, y: 54 },
    solariaHero: 'wren',
    ironholdHero: 'garrick',
    difficulty: 'captain',
    parTurns: 10,
    objective: {
      type: 'capture_or_rout',
      summary: 'Clear the rogue Ironhold holdouts and capture the Citadel.',
    },
    introDialogue: [
      {
        speaker: 'Wren',
        portraitId: 'wren',
        side: 'left',
        expression: 'smiling',
        text: 'The Iron Crown has fallen, yet a few stubborn border garrisons still refuse to lower their banners.',
      },
      {
        speaker: 'Warden Garrick',
        portraitId: 'garrick',
        side: 'right',
        expression: 'neutral',
        text: 'Then let us settle this as honorable knights, Princess Wren—one final test of Solaria’s shield wall!',
      },
      {
        speaker: 'Wren',
        portraitId: 'wren',
        side: 'left',
        expression: 'determined',
        text: 'Gladly, Warden! Let’s show the borderlands that Solaria’s peace is built to last!',
      },
    ],
    victoryDialogue: [
      {
        speaker: 'Warden Garrick',
        portraitId: 'garrick',
        side: 'right',
        expression: 'smiling',
        text: 'Well fought, Wren. The border road is safe—and my soldiers will help rebuild the village walls.',
      },
      {
        speaker: 'Wren',
        portraitId: 'wren',
        side: 'left',
        expression: 'smiling',
        text: 'Thank you, Garrick. That is the Solaria we fought for.',
      },
    ],
    triggers: [
      {
        id: 'ep1_turn3_militia',
        once: true,
        condition: { type: 'turn_start', turn: 3, realm: 'solaria' },
        effects: [
          {
            type: 'dialogue',
            lines: [
              {
                speaker: 'Border Scout',
                portraitId: 'scout',
                side: 'left',
                expression: 'smiling',
                text: 'Princess Wren! The rebuilt border villages heard your horn—volunteer Pikemen and a Sun Cleric have rallied to the road!',
              },
              {
                speaker: 'Wren',
                portraitId: 'wren',
                side: 'left',
                expression: 'smiling',
                text: 'Welcome to the line, friends! Form up inside the Golden Aegis!',
              },
            ],
          },
          {
            type: 'spawn_units',
            units: [
              { type: 'pikemen', owner: 'solaria', x: 1, y: 4 },
              { type: 'sun_cleric', owner: 'solaria', x: 1, y: 6 },
            ],
          },
        ],
      },
      {
        id: 'ep1_gate_breach',
        once: true,
        condition: { type: 'gate_breached' },
        effects: [
          {
            type: 'dialogue',
            lines: [
              {
                speaker: 'Warden Garrick',
                portraitId: 'garrick',
                side: 'right',
                expression: 'surprised',
                text: 'You broke the border gate in record time! Ironhold holdouts—hold the inner courtyard with honor!',
              },
            ],
          },
        ],
      },
    ],
  },
  {
    id: 'ep2_percys_horizon',
    act: 3,
    branch: 'shared',
    number: 17,
    title: 'Epilogue II: Percy’s Horizon',
    subtitle: 'Clearing the Southern Sea-Lanes',
    mapId: 'horizon_straits',
    realmMapPos: { x: 24, y: 82 },
    solariaHero: 'percy',
    ironholdHero: 'vespera',
    difficulty: 'tactician',
    parTurns: 13,
    requiresMissionId: 'ep1_wrens_oath',
    objective: {
      type: 'capture_or_rout',
      summary: 'Reopen the Archipelago trade lanes and defeat Vespera’s remnants.',
    },
    introDialogue: [
      {
        speaker: 'Percy',
        portraitId: 'percy',
        side: 'left',
        expression: 'smiling',
        text: 'Sunwing’s been itching for a sea-breeze! Looks like Admiral Vespera’s corsairs are still tolling the islands.',
      },
      {
        speaker: 'Admiral Vespera',
        portraitId: 'vespera',
        side: 'right',
        expression: 'smug',
        text: 'One last dance across the waves, Sky-Captain? Let’s see if your fleet flies as well in peacetime!',
      },
      {
        speaker: 'Percy',
        portraitId: 'percy',
        side: 'left',
        expression: 'determined',
        text: 'Open skies and open seas! Let’s sweep the horizon clean!',
      },
    ],
    victoryDialogue: [
      {
        speaker: 'Percy',
        portraitId: 'percy',
        side: 'left',
        expression: 'smiling',
        text: 'Trade ships are already hoisting white sails! Every harbor from here to the sunrise is free!',
      },
    ],
    triggers: [
      {
        id: 'ep2_turn4_corsairs',
        once: true,
        condition: { type: 'turn_start', turn: 4, realm: 'ironhold' },
        effects: [
          {
            type: 'dialogue',
            lines: [
              {
                speaker: 'Admiral Vespera',
                portraitId: 'vespera',
                side: 'right',
                expression: 'smug',
                text: 'Caught a fresh tailwind from the outer reefs! Let’s see your Gryphons outfly my storm-wing reserves!',
              },
              {
                speaker: 'Percy',
                portraitId: 'percy',
                side: 'left',
                expression: 'determined',
                text: 'More sails on the horizon? Good—more targets for Sunwing! Keep our harbors locked down!',
              },
            ],
          },
          {
            type: 'spawn_units',
            units: [
              { type: 'wind_drakes', owner: 'ironhold', x: 18, y: 2 },
            ],
          },
        ],
      },
    ],
  },
  {
    id: 'ep3_monas_archive',
    act: 3,
    branch: 'shared',
    number: 18,
    title: 'Epilogue III: Mona’s Archive',
    subtitle: 'Sealing the Runaway Crucible',
    mapId: 'sunlit_archive',
    realmMapPos: { x: 53, y: 52 },
    solariaHero: 'mona',
    ironholdHero: 'kael',
    difficulty: 'tactician',
    parTurns: 13,
    requiresMissionId: 'ep2_percys_horizon',
    objective: {
      type: 'capture_or_rout',
      summary: 'Shut down Kael’s rogue War Golems and secure the Arcane Crucible.',
    },
    introDialogue: [
      {
        speaker: 'Mona',
        portraitId: 'mona',
        side: 'left',
        expression: 'worried',
        text: 'Kael’s abandoned forge-core is still churning out automated War Golems—if we don’t seal it, the valley will flood with iron!',
      },
      {
        speaker: 'High Artificer Kael',
        portraitId: 'kael',
        side: 'right',
        expression: 'surprised',
        text: 'Ah! Princess Mona! My safety switch jammed! Please dismantle my masterpieces gently—for science!',
      },
      {
        speaker: 'Mona',
        portraitId: 'mona',
        side: 'left',
        expression: 'determined',
        text: 'Stand back, Kael! Time to turn your war-forge into Solaria’s greatest arcane academy!',
      },
    ],
    victoryDialogue: [
      {
        speaker: 'Mona',
        portraitId: 'mona',
        side: 'left',
        expression: 'smiling',
        text: 'The Crucible is calm and singing in solar harmony. Even Kael volunteered to catalog the blueprints!',
      },
    ],
    triggers: [
      {
        id: 'ep3_turn4_forge_surge',
        once: true,
        condition: { type: 'turn_start', turn: 4, realm: 'ironhold' },
        effects: [
          {
            type: 'dialogue',
            lines: [
              {
                speaker: 'High Artificer Kael',
                portraitId: 'kael',
                side: 'right',
                expression: 'surprised',
                text: 'Oops—the secondary furnace just auto-cycled! Another War Golem is marching off the assembly line!',
              },
              {
                speaker: 'Mona',
                portraitId: 'mona',
                side: 'left',
                expression: 'determined',
                text: 'Battle Mages and Sun Clerics, focus solar fire on the Golem’s rune-core before it reaches our flank!',
              },
            ],
          },
          {
            type: 'spawn_units',
            units: [
              { type: 'war_golem', owner: 'ironhold', x: 16, y: 6 },
            ],
          },
        ],
      },
    ],
  },
  {
    id: 'ep4_tillys_thunder',
    act: 3,
    branch: 'shared',
    number: 19,
    title: 'Epilogue IV: Tilly’s Thunder',
    subtitle: 'Sweeping the Ashen Frontier',
    mapId: 'thunder_highway',
    realmMapPos: { x: 76, y: 62 },
    solariaHero: 'tilly',
    ironholdHero: 'garrick',
    difficulty: 'tactician',
    parTurns: 13,
    requiresMissionId: 'ep3_monas_archive',
    objective: {
      type: 'capture_or_rout',
      summary: 'Break the rogue blockade along the Ashen Wall and open the mountain highway.',
    },
    introDialogue: [
      {
        speaker: 'Tilly',
        portraitId: 'tilly',
        side: 'left',
        expression: 'smiling',
        text: 'Wren, Percy, and Mona each cleaned up their corners of the realm—now it’s my turn to clear the wide open Ashen highway!',
      },
      {
        speaker: 'Warden Garrick',
        portraitId: 'garrick',
        side: 'right',
        expression: 'smug',
        text: 'A wide frontier means nowhere to hide from a cavalry charge—though my veteran lancers won’t yield the pass easily, Tilly!',
      },
      {
        speaker: 'Tilly',
        portraitId: 'tilly',
        side: 'left',
        expression: 'determined',
        text: 'Good! Thunderhoof was getting bored! Lightning lance ready—charge!',
      },
    ],
    victoryDialogue: [
      {
        speaker: 'Tilly',
        portraitId: 'tilly',
        side: 'left',
        expression: 'smiling',
        text: 'WOOHOO! The Ashen Wall is wide open from coast to crest—and the supply caravans are already rolling through!',
      },
    ],
    triggers: [
      {
        id: 'ep4_turn3_vanguard_charge',
        once: true,
        condition: { type: 'turn_start', turn: 3, realm: 'solaria' },
        effects: [
          {
            type: 'dialogue',
            lines: [
              {
                speaker: 'Tilly',
                portraitId: 'tilly',
                side: 'left',
                expression: 'smiling',
                text: 'Hear those hooves? My outrider squadron just crested the ridge—time to roll right through the pass!',
              },
              {
                speaker: 'Warden Garrick',
                portraitId: 'garrick',
                side: 'right',
                expression: 'determined',
                text: 'Brace pikes! Never let Princess Tilly build a full gallop!',
              },
            ],
          },
          {
            type: 'spawn_units',
            units: [
              { type: 'outriders', owner: 'solaria', x: 1, y: 5 },
              { type: 'knights', owner: 'solaria', x: 2, y: 7 },
            ],
          },
        ],
      },
    ],
  },
  {
    id: 'ep5_crown_of_four',
    act: 3,
    branch: 'shared',
    number: 20,
    title: 'Epilogue V: Crown of Four',
    subtitle: 'The Grand Solaria Tournament',
    mapId: 'crown_arena',
    realmMapPos: { x: 86, y: 26 },
    solariaHero: 'wren',
    ironholdHero: 'malakor',
    allowHeroChoice: true,
    difficulty: 'grandmaster',
    parTurns: 14,
    requiresMissionId: 'ep4_tillys_thunder',
    objective: {
      type: 'capture_or_rout',
      summary: 'Lead all four Sisters together to win the Grand Peace Wargame!',
    },
    introDialogue: [
      {
        speaker: 'Wren',
        portraitId: 'wren',
        side: 'left',
        expression: 'smiling',
        text: 'Every border secure, every sea-lane open, every forge calmed—all four of us back on the sunlit plains of Solaria!',
      },
      {
        speaker: 'Tilly',
        portraitId: 'tilly',
        side: 'left',
        expression: 'smiling',
        text: 'And this time the whole kingdom is cheering from the walls! Race you to the enemy Citadel!',
      },
      {
        speaker: 'Percy',
        portraitId: 'percy',
        side: 'right',
        expression: 'smug',
        text: 'No holding back—let’s give Solaria a victory display they’ll sing about for generations!',
      },
      {
        speaker: 'Mona',
        portraitId: 'mona',
        side: 'right',
        expression: 'smiling',
        text: 'Crown of Four Mega-Aura primed. Together, sisters!',
      },
    ],
    victoryDialogue: [
      {
        speaker: 'Tilly',
        portraitId: 'tilly',
        side: 'left',
        expression: 'smiling',
        text: 'Four sisters, one unstoppable realm—that’s how Solaria celebrates peace!',
      },
      {
        speaker: 'Wren',
        portraitId: 'wren',
        side: 'left',
        expression: 'smiling',
        text: 'Thank you for leading us through every battle, Commander. Solaria is home at last.',
      },
    ],
    triggers: [
      {
        id: 'ep5_turn4_grand_salute',
        once: true,
        condition: { type: 'turn_start', turn: 4, realm: 'solaria' },
        effects: [
          {
            type: 'dialogue',
            lines: [
              {
                speaker: 'Border Scout',
                portraitId: 'scout',
                side: 'left',
                expression: 'smiling',
                text: 'The crowd at the Citadel ramparts is on its feet! Royal honor-guards have joined the tournament field!',
              },
              {
                speaker: 'Wren',
                portraitId: 'wren',
                side: 'left',
                expression: 'smiling',
                text: 'Let’s keep all four banners together and bring the Crown of Four home!',
              },
            ],
          },
          {
            type: 'spawn_units',
            units: [
              { type: 'sun_cleric', owner: 'solaria', x: 2, y: 8 },
              { type: 'gryphon_riders', owner: 'solaria', x: 2, y: 6 },
            ],
          },
        ],
      },
      {
        id: 'ep5_iron_challenge',
        once: true,
        condition: { type: 'property_captured', realm: 'solaria' },
        effects: [
          {
            type: 'dialogue',
            lines: [
              {
                speaker: 'High Regent Malakor',
                portraitId: 'malakor',
                side: 'right',
                expression: 'determined',
                text: 'Even in a wargame, I will not yield a single stone without a fight! Show me the strength of all four sisters!',
              },
            ],
          },
        ],
      },
    ],
  },
];
