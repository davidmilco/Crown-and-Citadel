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
        text: 'You held Dawnbridge like a seasoned captain, Kaelen. The Sisters and I are glad to have you leading the Dawnblade Company.',
      },
      {
        speaker: 'Kaelen',
        portraitUrl: './portraits/kaelen.jpg',
        text: 'Only because your shield wall never budged an inch, Wren! Together we’ll see this Chronicle through to the very end.',
      },
    ],
  },
  {
    id: 'cf_sera_mona',
    title: 'Sunlight & Flame',
    unlockAfterBattle: 3,
    lines: [
      {
        speaker: 'Sera',
        portraitUrl: './portraits/sera.jpg',
        text: 'Every time you unleash Blaze, Mona, the whole forest lights up like noon! Just promise you’ll stay within range of my Heal staff.',
      },
      {
        speaker: 'Mona',
        portraitUrl: './portraits/mona.jpg',
        text: 'Deal! You keep me standing, and I’ll keep turning Ironhold’s armored knights into warm toast!',
      },
    ],
  },
  {
    id: 'cf_percy_rowan',
    title: 'Eyes on the Horizon',
    unlockAfterBattle: 5,
    lines: [
      {
        speaker: 'Rowan',
        portraitUrl: './portraits/rowan.jpg',
        text: 'I used to think flyers were impossible to pin down — until I watched you swoop over Border Keep, Percy.',
      },
      {
        speaker: 'Percy',
        portraitUrl: './portraits/percy.jpg',
        text: 'You cover the skies with Sky Piercer, I’ll dive the mages in the backline. Best aerial duo in Solaria!',
      },
    ],
  },
  {
    id: 'cf_tilly_bram',
    title: 'Lance vs. Battleaxe',
    unlockAfterBattle: 7,
    lines: [
      {
        speaker: 'Bram',
        portraitUrl: './portraits/bram.jpg',
        text: 'Haha! Two-tile spear reach is clever, Princess Tilly, but nothing beats the satisfying crunch of a proper battleaxe!',
      },
      {
        speaker: 'Tilly',
        portraitUrl: './portraits/tilly.jpg',
        text: 'Try saying that while you’re still jogging down the pier, Bram — Thunderhoof and I will already be across the next bridge!',
      },
    ],
  },
  {
    id: 'cf_mona_aldric',
    title: 'Geometry of Flame & Lightning',
    unlockAfterBattle: 10,
    lines: [
      {
        speaker: 'Elder Aldric',
        portraitUrl: './portraits/sage.jpg',
        text: 'Your spells are growing sharper every battle, Mona. When armored knights cluster in a corridor, a single Cross AoE breaks their whole line.',
      },
      {
        speaker: 'Mona',
        portraitUrl: './portraits/mona.jpg',
        text: 'Pair that with your Boost aura and Bolt spells, Elder, and not even Admiral Vespera’s fleet can stand!',
      },
    ],
  },
  {
    id: 'cf_kaelen_promotion',
    title: 'The Road to Promotion',
    unlockAfterBattle: 12,
    lines: [
      {
        speaker: 'Elder Aldric',
        portraitUrl: './portraits/sage.jpg',
        text: 'The Redrock Canyons will test every ounce of our strength. Once any hero reaches Level 10, bring them to the Camp Sanctuary — their true class awaits!',
      },
      {
        speaker: 'Kaelen',
        portraitUrl: './portraits/kaelen.jpg',
        text: 'Higher movement, stronger stats, and top-tier spells… We’re going to need every bit of it for Warden Garrick’s fortress.',
      },
    ],
  },
  {
    id: 'cf_lyra_sera',
    title: 'Warmth on Frostpeak',
    unlockAfterBattle: 16,
    lines: [
      {
        speaker: 'Lyra',
        portraitUrl: './portraits/lyra.jpg',
        text: 'Frostpeak has been lonely for years — fighting beside a company that actually watches each other’s backs feels… refreshing.',
      },
      {
        speaker: 'Sera',
        portraitUrl: './portraits/sera.jpg',
        text: 'Stay near my Aura whenever the blizzard turns fierce, Lyra. Nobody gets left behind in this company.',
      },
    ],
  },
  {
    id: 'cf_garrick_wren',
    title: 'Two Shields, One Cause',
    unlockAfterBattle: 18,
    lines: [
      {
        speaker: 'Warden Garrick',
        portraitUrl: './portraits/garrick.jpg',
        text: 'I fought against your banner for years, Princess Wren. Thank you for trusting this old shield beside yours today.',
      },
      {
        speaker: 'Wren',
        portraitUrl: './portraits/wren.jpg',
        text: 'You stood up for Snowdrift Village when it mattered most, Garrick. That’s all the oath the Dawnblade Company ever asks.',
      },
    ],
  },
  {
    id: 'cf_bram_garrick',
    title: 'Heavy Metal Vanguard',
    unlockAfterBattle: 20,
    lines: [
      {
        speaker: 'Bram',
        portraitUrl: './portraits/bram.jpg',
        text: 'Well I’ll be — Kael’s War Golems hit like avalanches, and you didn’t even blink, Warden!',
      },
      {
        speaker: 'Warden Garrick',
        portraitUrl: './portraits/garrick.jpg',
        text: 'Stand beside me on the Shattered Causeway, Bram. Let’s show Malakor’s Dreadguard what a real frontline looks like!',
      },
    ],
  },
  {
    id: 'cf_eve_of_throne',
    title: 'Eve of the Obsidian Throne',
    unlockAfterBattle: 24,
    lines: [
      {
        speaker: 'Kaelen',
        portraitUrl: './portraits/kaelen.jpg',
        text: 'Twenty-four battles behind us — from Dawnbridge all the way to the doors of Malakor’s Throne Hall. Ready for one last march?',
      },
      {
        speaker: 'Wren',
        portraitUrl: './portraits/wren.jpg',
        text: 'All eleven of us, together. Let’s bring the dawn back to Solaria!',
      },
    ],
  },
];
