export interface CampfireScene {
  id: string;
  title: string;
  unlockAfterBattle: number;
  lines: Array<{ speaker: string; portraitUrl: string; text: string }>;
}

export const CHRONICLES_CAMPFIRE_SCENES: CampfireScene[] = [
  {
    id: 'cf_kaelen_wren',
    title: 'Dawnblade Oath',
    unlockAfterBattle: 0,
    lines: [
      {
        speaker: 'Wren',
        portraitUrl: './portraits/wren.jpg',
        text: 'You held the bridge like a seasoned captain, Kaelen. The Sisters and I are glad to have you leading the Dawnblade Company.',
      },
      {
        speaker: 'Kaelen',
        portraitUrl: './portraits/kaelen.jpg',
        text: 'Only because your shield wall never budged an inch, Wren! Together we’ll push all the way to the Obsidian Throne.',
      },
    ],
  },
  {
    id: 'cf_tilly_bram',
    title: 'Lance vs. Battleaxe',
    unlockAfterBattle: 1,
    lines: [
      {
        speaker: 'Bram',
        portraitUrl: './portraits/bram.jpg',
        text: 'Haha! Two-tile spear reach is clever, Princess Tilly, but nothing beats the satisfying crunch of a proper battleaxe!',
      },
      {
        speaker: 'Tilly',
        portraitUrl: './portraits/tilly.jpg',
        text: 'Try saying that while you’re still jogging up the hill, Bram — Thunderhoof and I will already be on the next bridge!',
      },
    ],
  },
  {
    id: 'cf_mona_aldric',
    title: 'Geometry of Flame & Lightning',
    unlockAfterBattle: 2,
    lines: [
      {
        speaker: 'Elder Aldric',
        portraitUrl: './portraits/sage.jpg',
        text: 'Your Blaze spells are growing sharper every battle, Mona. Remember — when armored knights cluster together, a single Cross AoE breaks their whole line.',
      },
      {
        speaker: 'Mona',
        portraitUrl: './portraits/mona.jpg',
        text: 'Pair that with your Boost aura and Bolt spells, Elder, and not even Obsidian Guards can stand!',
      },
    ],
  },
  {
    id: 'cf_percy_rowan',
    title: 'Eyes on the Horizon',
    unlockAfterBattle: 3,
    lines: [
      {
        speaker: 'Rowan',
        portraitUrl: './portraits/rowan.jpg',
        text: 'I used to think flyers were impossible to pin down — until I watched you swoop over the cliffside, Percy.',
      },
      {
        speaker: 'Percy',
        portraitUrl: './portraits/percy.jpg',
        text: 'You cover the skies with Sky Piercer, I’ll dive the mages in the backline. Deal?',
      },
    ],
  },
  {
    id: 'cf_sera_lyra_garrick',
    title: 'New Allies Around the Fire',
    unlockAfterBattle: 4,
    lines: [
      {
        speaker: 'Lyra',
        portraitUrl: './portraits/lyra.jpg',
        text: 'Frostpeak has been quiet for years — fighting beside a company that actually watches each other’s backs feels… refreshing.',
      },
      {
        speaker: 'Sera',
        portraitUrl: './portraits/sera.jpg',
        text: 'Stay near my Aura whenever the snow turns fierce, Lyra. Nobody gets left behind in this company.',
      },
    ],
  },
];
