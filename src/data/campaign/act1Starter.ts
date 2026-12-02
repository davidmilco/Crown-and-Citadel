import type { MissionDef } from '@/engine/campaign';

/**
 * Shared Act I — The Spark of Rebellion (Missions 1–5)
 * Stars Wren, Percy, Mona, and Tilly equally as they overthrow the Iron Crown's
 * local occupation and liberate Solaria's capital.
 */
export const ACT1_STARTER_MISSIONS: MissionDef[] = [
  {
    id: 'act1_m1',
    act: 1,
    number: 1,
    title: 'Border Keep',
    subtitle: 'Act I • Mission 1 — The Spark of Rebellion',
    mapId: 'border_keep',
    realmMapPos: { x: 14, y: 74 },
    solariaHero: 'wren',
    ironholdHero: 'garrick',
    difficulty: 'squire',
    objective: {
      type: 'capture_or_rout',
      summary: 'Breach the Ironhold Castle Gate and capture their Citadel (or rout all enemies).',
    },
    parTurns: 10,
    introDialogue: [
      {
        speaker: 'Solaria Scout',
        portraitId: 'scout',
        side: 'left',
        expression: 'surprised',
        text: 'Wren! High Regent Malakor’s tax garrison just locked down Border Keep and closed the river bridges!',
      },
      {
        speaker: 'Wren',
        portraitId: 'wren',
        side: 'left',
        expression: 'determined',
        text: 'Then today the rebellion begins. Keep our troops inside my Command Aura, and let the Ballista crack their Gate.',
      },
      {
        speaker: 'Warden Garrick',
        portraitId: 'garrick',
        side: 'right',
        expression: 'smug',
        text: 'Rebels at my bridge? Turn back, young knight — Ironhold steel does not yield to a militia.',
      },
    ],
    victoryDialogue: [
      {
        speaker: 'Warden Garrick',
        portraitId: 'garrick',
        side: 'right',
        expression: 'surprised',
        text: 'You broke my gatehouse… and spared my wounded. Fall back to Sunspire Pass! We will meet again, Wren.',
      },
      {
        speaker: 'Wren',
        portraitId: 'wren',
        side: 'left',
        expression: 'neutral',
        text: 'Border Keep is free. Send word to Percy, Mona, and Tilly — the Four Banners are rising!',
      },
    ],
    triggers: [
      {
        id: 'm1_turn2_tip',
        once: true,
        condition: { type: 'turn_start', turn: 2, realm: 'solaria' },
        effects: [
          {
            type: 'dialogue',
            lines: [
              {
                speaker: 'Wren',
                portraitId: 'wren',
                side: 'left',
                expression: 'determined',
                text: 'Combat charges my Valor Meter. Once it reaches 100%, trigger Aegis Rally to mend our frontline!',
              },
            ],
          },
        ],
      },
      {
        id: 'm1_gate_breach',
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
                text: 'The Gate has fallen?! Sound the horn — send reserve Knights to hold the inner keep!',
              },
            ],
          },
          {
            type: 'spawn_units',
            units: [{ type: 'knights', owner: 'ironhold', x: 12, y: 2 }],
          },
        ],
      },
    ],
  },
  {
    id: 'act1_m2',
    act: 1,
    number: 2,
    title: 'Sunspire Pass',
    subtitle: 'Act I • Mission 2 — Wings Over the Peaks',
    mapId: 'sunspire_pass',
    realmMapPos: { x: 26, y: 44 },
    solariaHero: 'percy',
    ironholdHero: 'garrick',
    difficulty: 'squire',
    requiresMissionId: 'act1_m1',
    objective: {
      type: 'capture_or_rout',
      summary: 'Flank the mountain pass with Gryphons and Trebuchets to seize Ironhold’s Citadel.',
    },
    parTurns: 12,
    introDialogue: [
      {
        speaker: 'Percy',
        portraitId: 'percy',
        side: 'left',
        expression: 'smug',
        text: 'Garrick really thinks two stone gates can stop the Sky-Watchers? Wait till he looks up!',
      },
      {
        speaker: 'Warden Garrick',
        portraitId: 'garrick',
        side: 'right',
        expression: 'determined',
        text: 'Gryphon riders! Ready the Battle Mages and hold the mountain passes at all costs!',
      },
    ],
    victoryDialogue: [
      {
        speaker: 'Percy',
        portraitId: 'percy',
        side: 'left',
        expression: 'determined',
        text: 'Sunspire Pass is ours! Now Mona and Tilly can push into the central valley without Malakor’s garrison on their backs.',
      },
    ],
    triggers: [
      {
        id: 'm2_gate_breach',
        once: true,
        condition: { type: 'gate_breached' },
        effects: [
          {
            type: 'dialogue',
            lines: [
              {
                speaker: 'Percy',
                portraitId: 'percy',
                side: 'left',
                expression: 'smug',
                text: 'Boom! Right through the gatehouse — swoop in and take the Citadel!',
              },
            ],
          },
        ],
      },
    ],
  },
  {
    id: 'act1_m3',
    act: 1,
    number: 3,
    title: 'Twin Citadels',
    subtitle: 'Act I • Mission 3 — The Artificer’s Trap',
    mapId: 'twin_citadels',
    realmMapPos: { x: 52, y: 56 },
    solariaHero: 'mona',
    ironholdHero: 'kael',
    difficulty: 'captain',
    requiresMissionId: 'act1_m2',
    objective: {
      type: 'capture_or_rout',
      summary: 'Outmaneuver High Artificer Kael across the symmetrical bridges and capture his Citadel.',
    },
    parTurns: 12,
    introDialogue: [
      {
        speaker: 'Artificer Kael',
        portraitId: 'kael',
        side: 'right',
        expression: 'smug',
        text: 'Ah, one of the rebel twins! Step onto my symmetrical bridges — I’ve been dying to field-test my siege equations.',
      },
      {
        speaker: 'Mona',
        portraitId: 'mona',
        side: 'left',
        expression: 'determined',
        text: 'Symmetrical bridges mean your flank is just as open as ours, Kael. Let’s see whose math holds up!',
      },
      {
        speaker: 'Tilly',
        portraitId: 'tilly',
        side: 'left',
        expression: 'smug',
        text: 'Show him how it’s done, Mona! I’m securing the southern road — save a few Knights for me!',
      },
    ],
    victoryDialogue: [
      {
        speaker: 'Artificer Kael',
        portraitId: 'kael',
        side: 'right',
        expression: 'surprised',
        text: 'Impossible! My calculations were flawless! Retreat to the foundries — Malakor must hear of this!',
      },
      {
        speaker: 'Mona',
        portraitId: 'mona',
        side: 'left',
        expression: 'neutral',
        text: 'Your formulas forgot one thing, Kael: people fight harder when they’re fighting for their homes.',
      },
    ],
    triggers: [
      {
        id: 'm3_turn2_banter',
        once: true,
        condition: { type: 'turn_start', turn: 2, realm: 'solaria' },
        effects: [
          {
            type: 'dialogue',
            lines: [
              {
                speaker: 'Mona',
                portraitId: 'mona',
                side: 'left',
                expression: 'determined',
                text: 'Grab those forward neutral Barracks in the center before Kael does — whoever controls them controls the valley.',
              },
            ],
          },
        ],
      },
    ],
  },
  {
    id: 'act1_m4',
    act: 1,
    number: 4,
    title: 'Iron Valley',
    subtitle: 'Act I • Mission 4 — Four Bridges, One Charge',
    mapId: 'iron_valley',
    realmMapPos: { x: 50, y: 30 },
    solariaHero: 'tilly',
    ironholdHero: 'garrick',
    difficulty: 'captain',
    requiresMissionId: 'act1_m3',
    clueTile: { x: 20, y: 16 },
    objective: {
      type: 'capture_or_rout',
      summary: 'Sweep across Iron Valley’s four bridges and breach Garrick’s northeastern fortress.',
    },
    parTurns: 15,
    introDialogue: [
      {
        speaker: 'Tilly',
        portraitId: 'tilly',
        side: 'left',
        expression: 'determined',
        text: 'Four bridges, wide-open roads, and Garrick’s supply line right across the river? Now this is my kind of battlefield!',
      },
      {
        speaker: 'Mona',
        portraitId: 'mona',
        side: 'left',
        expression: 'neutral',
        text: 'Don’t outrun your Ballista, Tilly — use the Minimap to watch both flanks!',
      },
      {
        speaker: 'Warden Garrick',
        portraitId: 'garrick',
        side: 'right',
        expression: 'determined',
        text: 'The other twin! Hold the bridges — if Iron Valley falls, the capital garrison is cut off!',
      },
    ],
    victoryDialogue: [
      {
        speaker: 'Tilly',
        portraitId: 'tilly',
        side: 'left',
        expression: 'smug',
        text: 'Boom! Iron Valley is wide open! Next stop: taking back Solaria’s Capital together!',
      },
    ],
    triggers: [
      {
        id: 'm4_secret_hoofprints',
        once: true,
        condition: { type: 'property_captured', realm: 'solaria', coord: { x: 20, y: 16 } },
        effects: [
          { type: 'unlock_secret', missionId: 'act1_secret' },
          {
            type: 'dialogue',
            lines: [
              {
                speaker: 'Border Scout',
                portraitId: 'scout',
                side: 'left',
                expression: 'surprised',
                text: 'Wait—look at the mud behind this village! Heavy iron-shod hoofprints heading east into the river-bend woods!',
              },
              {
                speaker: 'Mona',
                portraitId: 'mona',
                side: 'left',
                expression: 'determined',
                text: 'Those aren’t regular supply wagons… there’s a hidden timber-keep downriver! Once Iron Valley is ours, we should follow that trail!',
              },
              {
                speaker: 'Tilly',
                portraitId: 'tilly',
                side: 'left',
                expression: 'smiling',
                text: 'Secret trail unlocked! And if we’re racing down a forest road, you’re riding with one of us, Mona—no way we’re letting you walk!',
              },
            ],
          },
        ],
      },
      {
        id: 'm4_gate_breach',
        once: true,
        condition: { type: 'gate_breached' },
        effects: [
          {
            type: 'dialogue',
            lines: [
              {
                speaker: 'Tilly',
                portraitId: 'tilly',
                side: 'left',
                expression: 'determined',
                text: 'The gate’s down! Twin Thunder — ride straight through!',
              },
            ],
          },
        ],
      },
    ],
  },
  {
    id: 'act1_m5',
    act: 1,
    number: 5,
    title: "Solaria's Dawn",
    subtitle: 'Act I • Finale — Liberation of the Capital',
    mapId: 'solarias_dawn',
    realmMapPos: { x: 84, y: 26 },
    solariaHero: 'wren',
    ironholdHero: 'garrick',
    difficulty: 'captain',
    requiresMissionId: 'act1_m4',
    objective: {
      type: 'capture_or_rout',
      summary: 'Breach the occupied capital’s twin gates and recapture Solaria’s Citadel!',
    },
    parTurns: 14,
    introDialogue: [
      {
        speaker: 'Wren',
        portraitId: 'wren',
        side: 'left',
        expression: 'determined',
        text: 'All four banners stand together before Solaria’s walls. Today we take our homeland back.',
      },
      {
        speaker: 'Percy',
        portraitId: 'percy',
        side: 'left',
        expression: 'smug',
        text: 'Gryphons are airborne on the north wing — say the word, Wren!',
      },
      {
        speaker: 'Mona',
        portraitId: 'mona',
        side: 'left',
        expression: 'determined',
        text: 'Trebuchet crews are sighted on the gates. Tilly, ready for the breach?',
      },
      {
        speaker: 'Tilly',
        portraitId: 'tilly',
        side: 'left',
        expression: 'smug',
        text: 'Born ready! Let’s send the Iron Crown packing!',
      },
      {
        speaker: 'Warden Garrick',
        portraitId: 'garrick',
        side: 'right',
        expression: 'neutral',
        text: 'Four sisters against an empire… whatever comes today, you have earned a soldier’s respect. Defend the Citadel!',
      },
    ],
    victoryDialogue: [
      {
        speaker: 'Warden Garrick',
        portraitId: 'garrick',
        side: 'right',
        expression: 'surprised',
        text: 'The capital is yours. Sound the retreat to the eastern frontier! High Regent Malakor will answer this himself…',
      },
      {
        speaker: 'Wren',
        portraitId: 'wren',
        side: 'left',
        expression: 'neutral',
        text: 'Solaria is free at last! Now the Rebel Council faces the hardest choice of all: do we fortify our borders, or push on to topple Malakor?',
      },
    ],
    triggers: [
      {
        id: 'm5_gate_breach',
        once: true,
        condition: { type: 'gate_breached' },
        effects: [
          {
            type: 'dialogue',
            lines: [
              {
                speaker: 'Wren',
                portraitId: 'wren',
                side: 'left',
                expression: 'determined',
                text: 'The capital gate is open! For Solaria — forward!',
              },
            ],
          },
        ],
      },
    ],
  },
  {
    id: 'act1_secret',
    act: 1,
    number: 5,
    title: 'The Timber-Keep Trail',
    subtitle: '★ Act I Secret — Mona’s Arcane Ride-Along',
    mapId: 'timber_keep_trail',
    realmMapPos: { x: 83, y: 59 },
    solariaHero: 'mona',
    ironholdHero: 'garrick',
    difficulty: 'captain',
    requiresMissionId: 'act1_m4',
    isSecret: true,
    unlocksMastery: 'mona_ride_along',
    masteryCoachTip:
      '✦ MONA ARCANE RIDE-ALONG: Select Mona, then click your partner Sister to mount up! Creates a 200-HP mega-unit with Double Attack, Double Counter & 100% Aura Overlap. Click ⬇ Dismount to split remaining HP equally.',
    objective: {
      type: 'capture_or_rout',
      summary: 'Follow the hoofprints to the Eastern River-Bend Keep and rout the hidden Ironhold garrison!',
    },
    parTurns: 11,
    introDialogue: [
      {
        speaker: 'Mona',
        portraitId: 'mona',
        side: 'left',
        expression: 'determined',
        text: 'There it is—the hidden Timber-Keep tucked behind the eastern river bend! They’ve been staging ambushes from here!',
      },
      {
        speaker: 'Wren',
        portraitId: 'wren',
        side: 'left',
        expression: 'smiling',
        text: 'The river road is long, Mona—hop up behind one of us! With your staff and our speed, we’ll strike twice as hard and our auras will overlap completely!',
      },
      {
        speaker: 'Mona',
        portraitId: 'mona',
        side: 'left',
        expression: 'smiling',
        text: 'Arcane Ride-Along ready! Remember: if we dismount, our remaining health splits evenly—and if we fall together, we both retreat!',
      },
    ],
    victoryDialogue: [
      {
        speaker: 'Mona',
        portraitId: 'mona',
        side: 'left',
        expression: 'smiling',
        text: 'The hidden Timber-Keep is cleared! And riding tandem worked even better than my calculations predicted!',
      },
      {
        speaker: 'Tilly',
        portraitId: 'tilly',
        side: 'left',
        expression: 'smiling',
        text: '★ Mastery Unlocked: Mona can now mount up with Wren, Percy, or Tilly in ANY battle—past or future!',
      },
    ],
    triggers: [],
  },
];

export function getMissionById(id: string): MissionDef | undefined {
  return ACT1_STARTER_MISSIONS.find((m) => m.id === id);
}
