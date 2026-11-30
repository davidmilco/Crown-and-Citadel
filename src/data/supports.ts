import type { DialogueLine } from '@/engine/campaign';
import type { HeroId } from '@/engine/types';
import type { CampaignProgress } from '@/store/persistence';

export type SupportRank = 'C' | 'B' | 'A';

export interface SupportScene {
  id: string;
  pairKey: string;
  rank: SupportRank;
  title: string;
  requiredSorties: number;
  lines: DialogueLine[];
}

export interface SisterPairSupports {
  pairKey: string;
  sisters: [HeroId, HeroId];
  bondName: string;
  rankATitle: string;
  scenes: [SupportScene, SupportScene, SupportScene];
}

export function getSupportPairKey(a: HeroId, b: HeroId): string {
  return [a, b].sort().join('+');
}

export const SISTER_SUPPORTS: SisterPairSupports[] = [
  // 1. WREN + PERCY
  {
    pairKey: getSupportPairKey('wren', 'percy'),
    sisters: ['wren', 'percy'],
    bondName: 'Sky-Shield Vanguard',
    rankATitle: 'Wings Over the Wall',
    scenes: [
      {
        id: 'percy+wren:C',
        pairKey: getSupportPairKey('wren', 'percy'),
        rank: 'C',
        title: 'Boots and Feathers',
        requiredSorties: 1,
        lines: [
          { speaker: 'Percy', portraitId: 'percy', side: 'right', expression: 'smug', text: 'You know, Wren, from three hundred feet up your shield looks like a shiny little dinner plate.' },
          { speaker: 'Wren', portraitId: 'wren', side: 'left', expression: 'smiling', text: 'And from down here, your gryphon looks like he’s about to steal the camp’s whole bread ration again.' },
          { speaker: 'Percy', portraitId: 'percy', side: 'right', expression: 'surprised', text: 'Hey! Sunwing earned those rolls! Scouting those ridge archers took serious wing-work!' },
          { speaker: 'Wren', portraitId: 'wren', side: 'left', expression: 'determined', text: 'True. You spot the traps before we march into them, and I’ll hold the line whenever you need a safe place to land.' },
        ],
      },
      {
        id: 'percy+wren:B',
        pairKey: getSupportPairKey('wren', 'percy'),
        rank: 'B',
        title: 'The High Watch',
        requiredSorties: 2,
        lines: [
          { speaker: 'Wren', portraitId: 'wren', side: 'left', expression: 'worried', text: 'Percy… you banked right into those ballista bolts today. My heart nearly stopped.' },
          { speaker: 'Percy', portraitId: 'percy', side: 'right', expression: 'neutral', text: 'If I hadn’t drawn their aim, they’d have pinned your knights on the bridge. I’m fast enough to dodge—you’re carrying fifty pounds of plate.' },
          { speaker: 'Wren', portraitId: 'wren', side: 'left', expression: 'smiling', text: 'Just promise me you’ll signal before you dive next time. Even a sky-captain deserves a shield wall waiting below.' },
          { speaker: 'Percy', portraitId: 'percy', side: 'right', expression: 'smiling', text: 'Deal! Two whistles means "duck," three whistles means "bring snacks."' },
        ],
      },
      {
        id: 'percy+wren:A',
        pairKey: getSupportPairKey('wren', 'percy'),
        rank: 'A',
        title: 'Sky and Earth',
        requiredSorties: 4,
        lines: [
          { speaker: 'Percy', portraitId: 'percy', side: 'right', expression: 'smiling', text: 'Remember when we were kids climbing the citadel clocktower, and you stayed at the bottom in case I slipped?' },
          { speaker: 'Wren', portraitId: 'wren', side: 'left', expression: 'smiling', text: 'And you dropped pinecones on my helmet to "test my armor."' },
          { speaker: 'Percy', portraitId: 'percy', side: 'right', expression: 'determined', text: 'Still works, doesn’t it? You hold the ground, I own the sky—nothing in Ironhold can slip between us.' },
          { speaker: 'Wren', portraitId: 'wren', side: 'left', expression: 'determined', text: 'Together, Percy. Wings over the wall, now and always.' },
        ],
      },
    ],
  },

  // 2. WREN + MONA
  {
    pairKey: getSupportPairKey('wren', 'mona'),
    sisters: ['wren', 'mona'],
    bondName: 'Aegis of Dawn',
    rankATitle: 'Steel & Starlight',
    scenes: [
      {
        id: 'mona+wren:C',
        pairKey: getSupportPairKey('wren', 'mona'),
        rank: 'C',
        title: 'Midnight Ledger',
        requiredSorties: 1,
        lines: [
          { speaker: 'Wren', portraitId: 'wren', side: 'left', expression: 'worried', text: 'Mona, it’s past midnight. You’re going to burn a hole through that map with your sun-orb.' },
          { speaker: 'Mona', portraitId: 'mona', side: 'right', expression: 'neutral', text: 'One more calculation! If I angle the arcane barrier three paces ahead of your phalanx, enemy volleys lose forty percent of their force.' },
          { speaker: 'Wren', portraitId: 'wren', side: 'left', expression: 'smiling', text: 'Only you could turn a sword fight into geometry. Here—I brought warm cider. Drink it while it’s hot.' },
          { speaker: 'Mona', portraitId: 'mona', side: 'right', expression: 'smiling', text: 'Fine… but I’m still annotating the flank routes while I sip!' },
        ],
      },
      {
        id: 'mona+wren:B',
        pairKey: getSupportPairKey('wren', 'mona'),
        rank: 'B',
        title: 'Unbroken Focus',
        requiredSorties: 2,
        lines: [
          { speaker: 'Mona', portraitId: 'mona', side: 'right', expression: 'worried', text: 'Sometimes I envy how calm you look when the horn blows, Wren. My hands still shake before a big spell.' },
          { speaker: 'Wren', portraitId: 'wren', side: 'left', expression: 'smiling', text: 'Secret? Mine shake too—that’s why I grip the shield tight. Knowing you’re right behind me makes it a whole lot easier.' },
          { speaker: 'Mona', portraitId: 'mona', side: 'right', expression: 'determined', text: 'Then stand tall, big sister. As long as you hold the gate, my sun-fire will never let a single foe break you.' },
        ],
      },
      {
        id: 'mona+wren:A',
        pairKey: getSupportPairKey('wren', 'mona'),
        rank: 'A',
        title: 'The Quiet Promise',
        requiredSorties: 4,
        lines: [
          { speaker: 'Wren', portraitId: 'wren', side: 'left', expression: 'smiling', text: 'When Solaria is free, I’m building you the biggest library wing in the Citadel—windows facing the sunrise.' },
          { speaker: 'Mona', portraitId: 'mona', side: 'right', expression: 'smiling', text: 'With a cozy hearth and a spare armchair for a certain paladin who pretends she doesn’t read history books?' },
          { speaker: 'Wren', portraitId: 'wren', side: 'left', expression: 'surprised', text: 'Hey! I read the siege chapters!' },
          { speaker: 'Mona', portraitId: 'mona', side: 'right', expression: 'determined', text: 'Steel and starlight, Wren. Let’s write the last chapter of this war together.' },
        ],
      },
    ],
  },

  // 3. WREN + TILLY
  {
    pairKey: getSupportPairKey('wren', 'tilly'),
    sisters: ['wren', 'tilly'],
    bondName: 'Royal Lance Charge',
    rankATitle: 'Twin Chargers of Solaria',
    scenes: [
      {
        id: 'tilly+wren:C',
        pairKey: getSupportPairKey('wren', 'tilly'),
        rank: 'C',
        title: 'Race to the Gate',
        requiredSorties: 1,
        lines: [
          { speaker: 'Tilly', portraitId: 'tilly', side: 'right', expression: 'smug', text: 'Beat you to the bridge by three horse-lengths, Wren! Admit it—Thunderhoof is faster!' },
          { speaker: 'Wren', portraitId: 'wren', side: 'left', expression: 'smiling', text: 'Only because I stopped to make sure the pikemen actually crossed with us, Tilly!' },
          { speaker: 'Tilly', portraitId: 'tilly', side: 'right', expression: 'smiling', text: 'Haha, fair! You keep the formation tidy, I’ll smash the front door off its hinges.' },
          { speaker: 'Wren', portraitId: 'wren', side: 'left', expression: 'determined', text: 'Just leave a few Ironhold knights for the rest of us, alright?' },
        ],
      },
      {
        id: 'tilly+wren:B',
        pairKey: getSupportPairKey('wren', 'tilly'),
        rank: 'B',
        title: 'Polishing the Armor',
        requiredSorties: 2,
        lines: [
          { speaker: 'Wren', portraitId: 'wren', side: 'left', expression: 'neutral', text: 'Hold still—your shoulder plate has a dent from that war golem. Let me hammer it straight.' },
          { speaker: 'Tilly', portraitId: 'tilly', side: 'right', expression: 'smiling', text: 'Leave it! It looks heroic! Besides, you’re always patching everyone else up—who checks *your* armor?' },
          { speaker: 'Wren', portraitId: 'wren', side: 'left', expression: 'smiling', text: 'You do, every time you ride into a flank before they can surround me.' },
          { speaker: 'Tilly', portraitId: 'tilly', side: 'right', expression: 'determined', text: 'Nobody messes with my big sister. Not while my lightning lance still has a spark!' },
        ],
      },
      {
        id: 'tilly+wren:A',
        pairKey: getSupportPairKey('wren', 'tilly'),
        rank: 'A',
        title: 'Shoulder to Shoulder',
        requiredSorties: 4,
        lines: [
          { speaker: 'Tilly', portraitId: 'tilly', side: 'right', expression: 'determined', text: 'When we ride side by side—your white charger and my chestnut—the whole army cheers before we even swing.' },
          { speaker: 'Wren', portraitId: 'wren', side: 'left', expression: 'smiling', text: 'Because they see Solaria isn’t just a shield—it’s a storm that fights back.' },
          { speaker: 'Tilly', portraitId: 'tilly', side: 'right', expression: 'smiling', text: 'Shield and Storm, riding as one. Next battle, we race to the enemy Citadel!' },
        ],
      },
    ],
  },

  // 4. PERCY + MONA
  {
    pairKey: getSupportPairKey('percy', 'mona'),
    sisters: ['percy', 'mona'],
    bondName: 'Tempest Arcana',
    rankATitle: 'Eyes of the Horizon',
    scenes: [
      {
        id: 'mona+percy:C',
        pairKey: getSupportPairKey('percy', 'mona'),
        rank: 'C',
        title: 'Cloud Cartography',
        requiredSorties: 1,
        lines: [
          { speaker: 'Mona', portraitId: 'mona', side: 'right', expression: 'surprised', text: 'Percy, did you really sketch this whole valley map *while* flying upside down?' },
          { speaker: 'Percy', portraitId: 'percy', side: 'left', expression: 'smug', text: 'Mostly right-side up! Only flipped once when a wind drake tried to photobomb my charcoal.' },
          { speaker: 'Mona', portraitId: 'mona', side: 'right', expression: 'smiling', text: 'It’s brilliant—every ridge and ford marked to the pace. With your eyes and my spells, we can strike before they even see us.' },
          { speaker: 'Percy', portraitId: 'percy', side: 'left', expression: 'smiling', text: 'Air-mail delivery, courtesy of Sunwing!' },
        ],
      },
      {
        id: 'mona+percy:B',
        pairKey: getSupportPairKey('percy', 'mona'),
        rank: 'B',
        title: 'Starlight Navigation',
        requiredSorties: 2,
        lines: [
          { speaker: 'Percy', portraitId: 'percy', side: 'left', expression: 'neutral', text: 'Teach me that constellation trick again, Mona—the one you use to aim spells in the fog.' },
          { speaker: 'Mona', portraitId: 'mona', side: 'right', expression: 'smiling', text: 'See the three bright stars above the spire? Align your compass there, and you’ll never lose north even above the storm clouds.' },
          { speaker: 'Percy', portraitId: 'percy', side: 'left', expression: 'smiling', text: 'Whoa. Okay, maybe books *are* kinda cool.' },
          { speaker: 'Mona', portraitId: 'mona', side: 'right', expression: 'smug', text: 'Wait until I show you the chapter on wind-drafts—you’ll gain an extra league of speed!' },
        ],
      },
      {
        id: 'mona+percy:A',
        pairKey: getSupportPairKey('percy', 'mona'),
        rank: 'A',
        title: 'Sunfire & Tailwinds',
        requiredSorties: 4,
        lines: [
          { speaker: 'Mona', portraitId: 'mona', side: 'right', expression: 'smiling', text: 'You’ve never once doubted my wildest battle plans, Percy. Even the one with the decoy beacon.' },
          { speaker: 'Percy', portraitId: 'percy', side: 'left', expression: 'smiling', text: 'Are you kidding? Your wild plans are the most fun! You point at a cloud, I fly through it.' },
          { speaker: 'Mona', portraitId: 'mona', side: 'right', expression: 'determined', text: 'Then let’s give Ironhold a tempest they’ll remember for a hundred years!' },
        ],
      },
    ],
  },

  // 5. PERCY + TILLY
  {
    pairKey: getSupportPairKey('percy', 'tilly'),
    sisters: ['percy', 'tilly'],
    bondName: 'Gale & Thunder',
    rankATitle: 'Unstoppable Blitz',
    scenes: [
      {
        id: 'percy+tilly:C',
        pairKey: getSupportPairKey('percy', 'tilly'),
        rank: 'C',
        title: 'The Speed Wager',
        requiredSorties: 1,
        lines: [
          { speaker: 'Tilly', portraitId: 'tilly', side: 'right', expression: 'smug', text: 'Bet you ten gold pieces I can reach the eastern ridge before Sunwing even touches down!' },
          { speaker: 'Percy', portraitId: 'percy', side: 'left', expression: 'smug', text: 'You’re on—and I’m not even using a tailwind! Loser polishes both saddles!' },
          { speaker: 'Tilly', portraitId: 'tilly', side: 'right', expression: 'smiling', text: 'Ha! Better grab a rag, sky-sister!' },
          { speaker: 'Percy', portraitId: 'percy', side: 'left', expression: 'smiling', text: 'Eat feathers, lightning-boots!' },
        ],
      },
      {
        id: 'percy+tilly:B',
        pairKey: getSupportPairKey('percy', 'tilly'),
        rank: 'B',
        title: 'Hammer and Swoop',
        requiredSorties: 2,
        lines: [
          { speaker: 'Percy', portraitId: 'percy', side: 'left', expression: 'smiling', text: 'Did you see the look on that trebuchet crew when you vaulted the wall right as I dove?' },
          { speaker: 'Tilly', portraitId: 'tilly', side: 'right', expression: 'smiling', text: 'They didn’t know whether to look up or duck! We didn’t even have to shout—we just *knew* the timing.' },
          { speaker: 'Percy', portraitId: 'percy', side: 'left', expression: 'determined', text: 'Gale from above, thunder from below. Nobody on this continent can keep up with us!' },
        ],
      },
      {
        id: 'percy+tilly:A',
        pairKey: getSupportPairKey('percy', 'tilly'),
        rank: 'A',
        title: 'Wild Hearts of Solaria',
        requiredSorties: 4,
        lines: [
          { speaker: 'Tilly', portraitId: 'tilly', side: 'right', expression: 'smiling', text: 'Once the war’s over, promise we won’t just sit in throne rooms all day?' },
          { speaker: 'Percy', portraitId: 'percy', side: 'left', expression: 'smiling', text: 'Not a chance! We’re charting the whole southern archipelago—and racing every sunset on the way.' },
          { speaker: 'Tilly', portraitId: 'tilly', side: 'right', expression: 'determined', text: 'Count me in! Until then, let’s shatter every barrier in our way!' },
        ],
      },
    ],
  },

  // 6. MONA + TILLY (The Twins!)
  {
    pairKey: getSupportPairKey('mona', 'tilly'),
    sisters: ['mona', 'tilly'],
    bondName: 'Twinfire Resonance',
    rankATitle: 'Sun & Lightning Twins',
    scenes: [
      {
        id: 'mona+tilly:C',
        pairKey: getSupportPairKey('mona', 'tilly'),
        rank: 'C',
        title: 'Twin Instinct',
        requiredSorties: 1,
        lines: [
          { speaker: 'Tilly', portraitId: 'tilly', side: 'right', expression: 'smiling', text: 'Hey Mona—I knew you were about to cast Sunburst two seconds before you lifted your staff!' },
          { speaker: 'Mona', portraitId: 'mona', side: 'left', expression: 'smug', text: 'And I knew you were about to charge straight through the middle without checking the woods first.' },
          { speaker: 'Tilly', portraitId: 'tilly', side: 'right', expression: 'surprised', text: 'Hey! Checking woods slows down the dramatic entrance!' },
          { speaker: 'Mona', portraitId: 'mona', side: 'left', expression: 'smiling', text: 'Good thing your twin sister always clears the bushes with arcane light first.' },
        ],
      },
      {
        id: 'mona+tilly:B',
        pairKey: getSupportPairKey('mona', 'tilly'),
        rank: 'B',
        title: 'Sparks on the Lance',
        requiredSorties: 2,
        lines: [
          { speaker: 'Mona', portraitId: 'mona', side: 'left', expression: 'neutral', text: 'Hand me your lance for a second, Tilly. I’ve been tuning a solar-rune that amplifies your storm charge.' },
          { speaker: 'Tilly', portraitId: 'tilly', side: 'right', expression: 'surprised', text: 'Whoa—it’s humming! It feels twice as light and twice as fierce!' },
          { speaker: 'Mona', portraitId: 'mona', side: 'left', expression: 'smiling', text: 'It only resonates at full strength when we’re near each other. Twin magic, literally.' },
          { speaker: 'Tilly', portraitId: 'tilly', side: 'right', expression: 'smiling', text: 'Best. Twin. Ever. Ironhold doesn’t stand a chance!' },
        ],
      },
      {
        id: 'mona+tilly:A',
        pairKey: getSupportPairKey('mona', 'tilly'),
        rank: 'A',
        title: 'Two Halves of the Dawn',
        requiredSorties: 4,
        lines: [
          { speaker: 'Tilly', portraitId: 'tilly', side: 'right', expression: 'smiling', text: 'People always say we’re opposites—the scholar and the charger. They don’t get it at all.' },
          { speaker: 'Mona', portraitId: 'mona', side: 'left', expression: 'smiling', text: 'We’re the exact same fire—you’re the flash of lightning, and I’m the sun that lights the way.' },
          { speaker: 'Tilly', portraitId: 'tilly', side: 'right', expression: 'determined', text: 'And together with Wren and Percy, nobody can ever dim Solaria again.' },
          { speaker: 'Mona', portraitId: 'mona', side: 'left', expression: 'determined', text: 'Never again, Tilly. Twinfire Resonance—let’s shine!' },
        ],
      },
    ],
  },
];

export function isSupportUnlocked(
  scene: SupportScene,
  progress: CampaignProgress,
  devMode = false
): boolean {
  if (devMode) return true;
  const sorties = progress.pairDeployments?.[scene.pairKey] ?? 0;
  if (sorties >= scene.requiredSorties) return true;
  // Rank C also opens once the player has cleared 2+ campaign missions so everyone can enjoy Campfire early!
  if (scene.rank === 'C' && Object.keys(progress.completed).length >= 2) {
    return true;
  }
  return false;
}

export function countUnreadSupports(progress: CampaignProgress, devMode = false): number {
  const readSet = new Set(progress.readSupports ?? []);
  let count = 0;
  for (const pair of SISTER_SUPPORTS) {
    for (const scene of pair.scenes) {
      if (isSupportUnlocked(scene, progress, devMode) && !readSet.has(scene.id)) {
        count += 1;
      }
    }
  }
  return count;
}

export function getUnlockedRankATitle(
  pairKey: string,
  progress: CampaignProgress
): string | null {
  const pair = SISTER_SUPPORTS.find((p) => p.pairKey === pairKey);
  if (!pair) return null;
  const rankA = pair.scenes[2];
  return isSupportUnlocked(rankA, progress) ? pair.rankATitle : null;
}
