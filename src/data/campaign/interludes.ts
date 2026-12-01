import type { DialogueLine } from '@/engine/campaign';
import type { CampaignBranch } from '@/store/persistence';
import type { RealmArtKey } from '@/ui/RealmMapArt';

export type InterludePerspective = 'solaria' | 'ironhold' | 'parley';

export interface MapInterlude {
  id: string;
  /** Where this interlude plays: 'world' (Continental Atlas) or a specific Theater Map */
  surface: 'world' | RealmArtKey;
  /** Mission ID that must be completed to trigger this interlude (omit for Campaign Start Prologue) */
  afterMissionId?: string;
  /** Alternative: triggers once ANY of these mission IDs is completed (e.g. either Act III Finale → Epilogue) */
  afterAnyMissionIds?: string[];
  /** Optional branch gate for World Map Act-unlock interludes */
  requiresBranch?: CampaignBranch;
  /** Newly unlocked mission revealed with the dot-by-dot trail animation right after this interlude */
  revealsMissionId?: string;
  /** Newly unlocked chapter/theater highlighted on the World Map after this interlude */
  revealsChapterId?: RealmArtKey;
  title: string;
  locationLabel: string;
  perspective: InterludePerspective;
  /** Optional 1-2 sentence Chronicle narration card shown above the Shining Force dialogue box */
  narration?: string;
  lines: DialogueLine[];
}

export const CAMPAIGN_INTERLUDES: MapInterlude[] = [
  // =========================================================================
  // CAMPAIGN PROLOGUE — THE SOLSTICE BETRAYAL (Plays once on fresh profile)
  // =========================================================================
  {
    id: 'prologue_solstice_betrayal',
    surface: 'world',
    title: 'Prologue — The Solstice Betrayal',
    locationLabel: 'Solaria Southern Coast • Dawn',
    perspective: 'solaria',
    narration:
      'On the eve of Solaria’s Solstice Festival, High Regent Malakor arrived under a false banner of truce—seizing the capital overnight and shattering the Sun-Crown’s outer seal.',
    lines: [
      {
        speaker: 'Solaria Scout',
        portraitId: 'scout',
        side: 'left',
        expression: 'worried',
        text: 'Princesses—thank the Sun you’re still at the coast! Malakor’s Iron Guard took the capital before dawn. They’ve sealed the bridges and marched south!',
      },
      {
        speaker: 'Solaria Scout',
        portraitId: 'scout',
        side: 'left',
        expression: 'determined',
        text: 'The palace stewards smuggled these out through the river gate—the four Sun-Signets. They told me to warn you to sail west while the harbor is open.',
      },
      {
        speaker: 'Wren',
        portraitId: 'wren',
        side: 'left',
        expression: 'determined',
        text: 'Flee? Malakor expects four frightened sisters to abandon our people. He took our citadel—not Solaria.',
      },
      {
        speaker: 'Percy',
        portraitId: 'percy',
        side: 'left',
        expression: 'determined',
        text: 'My gryphons spotted Ironhold banners digging in at Border Keep. If we crack that garrison before sundown, the whole southern road opens up!',
      },
      {
        speaker: 'Mona',
        portraitId: 'mona',
        side: 'left',
        expression: 'worried',
        text: 'Something darker is happening, too. The coastal Sun-Shrine went ice-cold an hour ago. Whatever Malakor wants in Solaria, it isn’t just land.',
      },
      {
        speaker: 'Tilly',
        portraitId: 'tilly',
        side: 'left',
        expression: 'smiling',
        text: 'Then let’s go ask him in person! Saddle up, sisters—Border Keep is first!',
      },
    ],
  },

  // =========================================================================
  // ACT I — SOLARIA HEARTLAND (Mission-to-Mission & Act-to-Council)
  // =========================================================================
  {
    id: 'interlude_act1_m1_to_m2',
    surface: 'act1',
    afterMissionId: 'act1_m1',
    revealsMissionId: 'act1_m2',
    title: 'The Obsidian Shard',
    locationLabel: 'Solaria War Table • Border Keep',
    perspective: 'solaria',
    lines: [
      {
        speaker: 'Wren',
        portraitId: 'wren',
        side: 'left',
        expression: 'smiling',
        text: 'Border Keep is ours! Garrick’s garrison fell back north, and the harbor villages are safe.',
      },
      {
        speaker: 'Mona',
        portraitId: 'mona',
        side: 'left',
        expression: 'surprised',
        text: 'Wait—Wren, look inside this captured Ironhold supply wagon! That’s an Obsidian Siphon shard… it’s pulsing with stolen light from our local Sun-Shrine!',
      },
      {
        speaker: 'Wren',
        portraitId: 'wren',
        side: 'left',
        expression: 'worried',
        text: 'They’re harvesting the Sun-Aegis itself? Where are they taking it?',
      },
      {
        speaker: 'Percy',
        portraitId: 'percy',
        side: 'left',
        expression: 'determined',
        text: 'Straight up through Sunspire Pass! I saw Ironhold sky-barges climbing the ridge while we took the keep. Give me the vanguard—we’ll cut them off above the peaks!',
      },
    ],
  },
  {
    id: 'interlude_act1_m2_to_m3',
    surface: 'act1',
    afterMissionId: 'act1_m2',
    revealsMissionId: 'act1_m3',
    title: 'The Artificer’s Experiment',
    locationLabel: 'Ironhold Forward Command • Twin Citadels',
    perspective: 'ironhold',
    lines: [
      {
        speaker: 'Warden Garrick',
        portraitId: 'garrick',
        side: 'right',
        expression: 'worried',
        text: 'My lord Regent, Sunspire Pass has fallen. The Gryphon princess outflanked our siege line before the crystal wagons could clear the ridge.',
      },
      {
        speaker: 'High Regent Malakor',
        portraitId: 'malakor',
        side: 'right',
        expression: 'neutral',
        text: 'Let them chase shadows in the mountains, Garrick. Half the river shrines are already drained. The Eclipse Crown is ahead of schedule.',
      },
      {
        speaker: 'High Artificer Kael',
        portraitId: 'kael',
        side: 'right',
        expression: 'smug',
        text: 'Better still, Your Grace—the sisters are marching straight into Twin Citadels! Allow me to field-test my siphon-armored War Golems on their little archmage.',
      },
      {
        speaker: 'Warden Garrick',
        portraitId: 'garrick',
        side: 'right',
        expression: 'worried',
        text: '(Muttering) Draining shrines… unleashing golems on river towns… this is not the soldier’s war I swore an oath to fight.',
      },
    ],
  },
  {
    id: 'interlude_act1_m3_to_m4',
    surface: 'act1',
    afterMissionId: 'act1_m3',
    revealsMissionId: 'act1_m4',
    title: 'Blueprint of an Eclipse',
    locationLabel: 'Solaria War Table • Twin Citadels',
    perspective: 'solaria',
    lines: [
      {
        speaker: 'Mona',
        portraitId: 'mona',
        side: 'left',
        expression: 'worried',
        text: 'Kael fled across the river, but he left his Runeforge ledger behind. Sisters… Malakor isn’t just conquering Solaria.',
      },
      {
        speaker: 'Mona',
        portraitId: 'mona',
        side: 'left',
        expression: 'determined',
        text: 'He’s channeling our stolen Sun-Shrine light into an “Eclipse Crown”—a dark relic meant to snuff out Solaria’s Sun-Aegis forever.',
      },
      {
        speaker: 'Tilly',
        portraitId: 'tilly',
        side: 'left',
        expression: 'determined',
        text: 'Not on our watch! Scouts say Garrick’s main supply train is crossing Iron Valley right now to reinforce the capital.',
      },
      {
        speaker: 'Tilly',
        portraitId: 'tilly',
        side: 'left',
        expression: 'smiling',
        text: 'If my Storm-Cavalry sweeps Iron Valley’s four bridges, we cut off their reinforcements and leave the capital wide open!',
      },
    ],
  },
  {
    id: 'interlude_act1_m4_to_m5',
    surface: 'act1',
    afterMissionId: 'act1_m4',
    revealsMissionId: 'act1_m5',
    title: 'Parley Before the Gates',
    locationLabel: 'Rival Parley • Approach to Solaria’s Capital',
    perspective: 'parley',
    lines: [
      {
        speaker: 'Tilly',
        portraitId: 'tilly',
        side: 'left',
        expression: 'smiling',
        text: 'Iron Valley’s bridges are ours! Garrick’s garrison in the capital is completely cut off!',
      },
      {
        speaker: 'Wren',
        portraitId: 'wren',
        side: 'left',
        expression: 'determined',
        text: 'Warden Garrick! You know what Malakor is doing to our shrines. Open the capital gates, spare your men, and we will grant safe passage north.',
      },
      {
        speaker: 'Warden Garrick',
        portraitId: 'garrick',
        side: 'right',
        expression: 'worried',
        text: 'You fight with rare honor, Princess Wren—more than I’ve seen in Ironhold’s court. Yet I still wear the Iron Crown’s oath.',
      },
      {
        speaker: 'Warden Garrick',
        portraitId: 'garrick',
        side: 'right',
        expression: 'determined',
        text: 'If you want your throne back, prove Solaria is strong enough to hold it. Meet me at the Twin Gates!',
      },
    ],
  },
  {
    id: 'interlude_act1_complete',
    surface: 'world',
    afterMissionId: 'act1_m5',
    title: 'The Crown Revealed',
    locationLabel: 'Liberated Capital & Obsidian Keep',
    perspective: 'parley',
    narration:
      'Solaria’s royal banner flies over the capital once more—yet across the northern sea, the Eclipse Crown still burns.',
    lines: [
      {
        speaker: 'Wren',
        portraitId: 'wren',
        side: 'left',
        expression: 'smiling',
        text: 'Our home is free! Every village from Border Keep to the Citadel is cheering your names, sisters.',
      },
      {
        speaker: 'Mona',
        portraitId: 'mona',
        side: 'left',
        expression: 'worried',
        text: 'Don’t sheathe your blades yet. The palace observatory shows Malakor already shipped enough sunfire across the strait to begin forging the Eclipse Crown.',
      },
      {
        speaker: 'High Regent Malakor',
        portraitId: 'malakor',
        side: 'right',
        expression: 'determined',
        text: 'Let the four girls celebrate their hollow victory. Vespera—seal the Archipelago. Kael—stoke the Crucible. Before winter, Solaria will kneel in darkness.',
      },
      {
        speaker: 'Percy',
        portraitId: 'percy',
        side: 'left',
        expression: 'determined',
        text: 'We can’t wait for him to finish it—we should sail for the Shattered Archipelago and smash his forges now!',
      },
      {
        speaker: 'Wren',
        portraitId: 'wren',
        side: 'left',
        expression: 'determined',
        text: 'Or fortify our borders, protect our remaining Sun-Shrines, and break his empire when he overextends. Sisters… it’s time for the Rebel Council.',
      },
    ],
  },

  // =========================================================================
  // VANGUARD PATH — ACT II: SHATTERED ARCHIPELAGO
  // =========================================================================
  {
    id: 'interlude_act2a_unlock',
    surface: 'world',
    afterMissionId: 'act1_m5',
    requiresBranch: 'vanguard',
    revealsChapterId: 'act2_vanguard',
    title: 'Sails to the Cinder Shore',
    locationLabel: 'Solaria Fleet • Crossing the Strait',
    perspective: 'solaria',
    narration:
      'The Rebel Council votes Vanguard. Before Malakor’s Eclipse Crown can be completed, the Four Sisters launch a daring offensive across the Shattered Archipelago.',
    lines: [
      {
        speaker: 'Percy',
        portraitId: 'percy',
        side: 'left',
        expression: 'smiling',
        text: 'Fair winds and full sails! Every ship in Solaria’s harbor answered the call.',
      },
      {
        speaker: 'Tilly',
        portraitId: 'tilly',
        side: 'left',
        expression: 'determined',
        text: 'Admiral Vespera thinks the Cinder Coast shrines will keep her blockade invincible. Let’s land on her beaches and take them right out from under her!',
      },
      {
        speaker: 'Wren',
        portraitId: 'wren',
        side: 'left',
        expression: 'determined',
        text: 'Strike fast, stay together, and break the Iron Armada before it can pin us at sea.',
      },
    ],
  },
  {
    id: 'interlude_act2a_m6_to_m7',
    surface: 'act2_vanguard',
    afterMissionId: 'act2a_m6',
    revealsMissionId: 'act2a_m7',
    title: 'Storm Over the Isles',
    locationLabel: 'Ironhold Flagship • Shattered Archipelago',
    perspective: 'ironhold',
    lines: [
      {
        speaker: 'Admiral Vespera',
        portraitId: 'vespera',
        side: 'right',
        expression: 'surprised',
        text: 'Impossible! That cavalry brat seized both Cinder Coast shrines before my galleons could even turn into the wind!',
      },
      {
        speaker: 'High Regent Malakor',
        portraitId: 'malakor',
        side: 'right',
        expression: 'determined',
        text: 'You promised me an impenetrable sea-wall, Admiral. Do not let them reach Kael’s island foundry—or you will answer to me personally.',
      },
      {
        speaker: 'Admiral Vespera',
        portraitId: 'vespera',
        side: 'right',
        expression: 'smug',
        text: 'Then they will drown between the islands. Signal the full Archipelago garrison—raise the storm-sails!',
      },
    ],
  },
  {
    id: 'interlude_act2a_m7_to_m8',
    surface: 'act2_vanguard',
    afterMissionId: 'act2a_m7',
    revealsMissionId: 'act2a_m8',
    title: 'Smoke on the Horizon',
    locationLabel: 'Solaria War Table • Liberated Island Aerie',
    perspective: 'solaria',
    lines: [
      {
        speaker: 'Percy',
        portraitId: 'percy',
        side: 'left',
        expression: 'smiling',
        text: 'The island chain is clear—and look east from the Aerie spire. Black smoke pouring straight into the clouds!',
      },
      {
        speaker: 'Solaria Scout',
        portraitId: 'scout',
        side: 'left',
        expression: 'worried',
        text: 'We captured Vespera’s shipping manifests, Princesses. That’s Kael’s offshore Golem Foundry—every siphon crystal stolen from Solaria is being forged into War Golems there!',
      },
      {
        speaker: 'Mona',
        portraitId: 'mona',
        side: 'left',
        expression: 'determined',
        text: 'If we shatter the Foundry’s three outer gates, we cut off Malakor’s entire construct legion before we ever touch the mainland. Leave Kael to me!',
      },
    ],
  },
  {
    id: 'interlude_act2a_m8_to_m9',
    surface: 'act2_vanguard',
    afterMissionId: 'act2a_m8',
    revealsMissionId: 'act2a_m9',
    title: 'Shifting Blame',
    locationLabel: 'Ironhold War Room • Twin-Tide Strait',
    perspective: 'ironhold',
    lines: [
      {
        speaker: 'High Artificer Kael',
        portraitId: 'kael',
        side: 'right',
        expression: 'worried',
        text: 'My Foundry—years of Runeforge work, reduced to slag! Where was your prized fleet while that mage tore my gates apart, Vespera?!',
      },
      {
        speaker: 'Admiral Vespera',
        portraitId: 'vespera',
        side: 'right',
        expression: 'determined',
        text: 'Hold your tongue, tinker! Retreat to your mainland Crucible while you still have legs. I will end Solaria’s flagship myself in Twin-Tide Strait!',
      },
    ],
  },
  {
    id: 'interlude_act2a_m9_to_m10',
    surface: 'act2_vanguard',
    afterMissionId: 'act2a_m9',
    revealsMissionId: 'act2a_m10',
    title: 'No Safe Harbor',
    locationLabel: 'Rival Parley • Twin-Tide Strait',
    perspective: 'parley',
    lines: [
      {
        speaker: 'Wren',
        portraitId: 'wren',
        side: 'left',
        expression: 'determined',
        text: 'Your escort is broken, Vespera! Stand down and let your sailors live!',
      },
      {
        speaker: 'Admiral Vespera',
        portraitId: 'vespera',
        side: 'right',
        expression: 'determined',
        text: 'Never! Every remaining galleon and storm-drake of the Iron Armada is anchored at the mainland reef. Break through us if you dare!',
      },
      {
        speaker: 'Percy',
        portraitId: 'percy',
        side: 'left',
        expression: 'determined',
        text: 'One last push across the waves, sisters—once Vespera’s Armada falls, Ironhold’s mainland is wide open!',
      },
    ],
  },
  {
    id: 'interlude_act2a_to_act3a',
    surface: 'world',
    afterMissionId: 'act2a_m10',
    requiresBranch: 'vanguard',
    revealsChapterId: 'act3_vanguard',
    title: 'The Ashen Shore',
    locationLabel: 'Ironhold Mainland & Obsidian Keep',
    perspective: 'parley',
    narration:
      'Vespera’s Armada lies shattered beneath the waves. Solaria’s banners now stand on Ironhold’s mainland—just beyond the volcanic fortress line of the Ashen Wall.',
    lines: [
      {
        speaker: 'High Regent Malakor',
        portraitId: 'malakor',
        side: 'right',
        expression: 'determined',
        text: 'So the sisters actually crossed the sea. Garrick—seal the Ashen Wall. Burn the outer roads if you must; buy Kael three more days at the Crucible.',
      },
      {
        speaker: 'Warden Garrick',
        portraitId: 'garrick',
        side: 'right',
        expression: 'worried',
        text: 'Burn our own border villages, Your Grace? Those are Ironhold’s own farmers—',
      },
      {
        speaker: 'High Regent Malakor',
        portraitId: 'malakor',
        side: 'right',
        expression: 'smug',
        text: 'Obey, Warden. Once the Eclipse Crown wakes, ash will be the least of their worries.',
      },
      {
        speaker: 'Tilly',
        portraitId: 'tilly',
        side: 'left',
        expression: 'determined',
        text: 'Look ahead, sisters—the Ashen Wall! Three iron gates between us and Malakor’s heartland. Let’s smash them open!',
      },
    ],
  },

  // =========================================================================
  // VANGUARD PATH — ACT III: OBSIDIAN FRONTIER
  // =========================================================================
  {
    id: 'interlude_act3a_m11_to_m12',
    surface: 'act3_vanguard',
    afterMissionId: 'act3a_m11',
    revealsMissionId: 'act3a_m12',
    title: 'A Soldier’s Doubt',
    locationLabel: 'Rival Parley • Beyond the Ashen Wall',
    perspective: 'parley',
    lines: [
      {
        speaker: 'Wren',
        portraitId: 'wren',
        side: 'left',
        expression: 'determined',
        text: 'Warden Garrick—we saw the villages behind the Ashen Wall. You refused Malakor’s order to burn them.',
      },
      {
        speaker: 'Warden Garrick',
        portraitId: 'garrick',
        side: 'right',
        expression: 'worried',
        text: 'A soldier guards his people; he does not feed them to a tyrant’s ritual. Yet my men still watch me, Princess…',
      },
      {
        speaker: 'Warden Garrick',
        portraitId: 'garrick',
        side: 'right',
        expression: 'determined',
        text: 'Defeat my valley garrison cleanly—with honor, not cruelty—and I will tell you how to break Malakor’s throne.',
      },
    ],
  },
  {
    id: 'interlude_act3a_m12_to_m13',
    surface: 'act3_vanguard',
    afterMissionId: 'act3a_m12',
    revealsMissionId: 'act3a_m13',
    title: 'The Sky-Spire Secret',
    locationLabel: 'Solaria War Table • Obsidian Valley',
    perspective: 'solaria',
    lines: [
      {
        speaker: 'Warden Garrick',
        portraitId: 'garrick',
        side: 'right',
        expression: 'smiling',
        text: 'You spared every wounded man on the field. Malakor called you reckless girls—he couldn’t have been more wrong.',
      },
      {
        speaker: 'Warden Garrick',
        portraitId: 'garrick',
        side: 'right',
        expression: 'determined',
        text: 'Listen closely: Vespera’s dragons guard the high wind-corridor at Sky-Spire Bastion. Take those peaks, and Kael’s Arcane Crucible lies completely exposed below.',
      },
      {
        speaker: 'Percy',
        portraitId: 'percy',
        side: 'left',
        expression: 'determined',
        text: 'A battle above the clouds? That’s my kind of shortcut! Gryphons, form up—we’re taking Sky-Spire Bastion!',
      },
    ],
  },
  {
    id: 'interlude_act3a_m13_to_m14',
    surface: 'act3_vanguard',
    afterMissionId: 'act3a_m13',
    revealsMissionId: 'act3a_m14',
    title: 'The Last Engine',
    locationLabel: 'Ironhold War Room • The Arcane Crucible',
    perspective: 'ironhold',
    lines: [
      {
        speaker: 'High Regent Malakor',
        portraitId: 'malakor',
        side: 'right',
        expression: 'determined',
        text: 'Sky-Spire has fallen, Kael. The sisters are descending on the Crucible. Tell me the Eclipse Crown is ready!',
      },
      {
        speaker: 'High Artificer Kael',
        portraitId: 'kael',
        side: 'right',
        expression: 'worried',
        text: 'Nearly, Your Grace—just one final surge of sunfire! Take the Crown to the Obsidian Keep; I will unleash every War Golem in the Crucible to stop their archmage!',
      },
    ],
  },
  {
    id: 'interlude_act3a_m14_to_m15',
    surface: 'act3_vanguard',
    afterMissionId: 'act3a_m14',
    revealsMissionId: 'act3a_m15',
    title: 'Before the Obsidian Gate',
    locationLabel: 'Solaria War Table • Foot of Obsidian Keep',
    perspective: 'solaria',
    lines: [
      {
        speaker: 'Mona',
        portraitId: 'mona',
        side: 'left',
        expression: 'smiling',
        text: 'The Arcane Crucible is shattered! All that stolen Sun-Shrine light is already returning to Solaria’s sky!',
      },
      {
        speaker: 'Tilly',
        portraitId: 'tilly',
        side: 'left',
        expression: 'determined',
        text: 'Malakor fled up to the Obsidian Keep with the half-finished Crown. Let’s finish this before he can hurt another soul!',
      },
      {
        speaker: 'Wren',
        portraitId: 'wren',
        side: 'left',
        expression: 'determined',
        text: 'All four of us, side by side—just as we swore on the southern coast. Forward to the Obsidian Keep!',
      },
    ],
  },

  // =========================================================================
  // BULWARK PATH — ACT II: SOLARIA BORDERLANDS
  // =========================================================================
  {
    id: 'interlude_act2b_unlock',
    surface: 'world',
    afterMissionId: 'act1_m5',
    requiresBranch: 'bulwark',
    revealsChapterId: 'act2_bulwark',
    title: 'Hold the Sun-Line',
    locationLabel: 'Solaria War Table • Northern Frontier',
    perspective: 'solaria',
    narration:
      'The Rebel Council votes Bulwark. By defending Solaria’s remaining Sun-Shrines and refusing to become conquerors, the Four Sisters aim to starve Malakor’s ritual and turn Ironhold’s own conscience against him.',
    lines: [
      {
        speaker: 'Wren',
        portraitId: 'wren',
        side: 'left',
        expression: 'determined',
        text: 'Without our remaining Sun-Shrines, Malakor’s Eclipse Crown can never be completed. We hold the frontier—not one step back.',
      },
      {
        speaker: 'Mona',
        portraitId: 'mona',
        side: 'left',
        expression: 'determined',
        text: 'Better yet, Ironhold’s soldiers are already questioning Malakor’s war. If we fight cleanly and spare their wounded, his empire will crack from within.',
      },
      {
        speaker: 'Solaria Scout',
        portraitId: 'scout',
        side: 'left',
        expression: 'worried',
        text: 'Dust clouds on the northern road! Warden Garrick’s vanguard is marching straight for the Border Watch!',
      },
    ],
  },
  {
    id: 'interlude_act2b_m6_to_m7',
    surface: 'act2_bulwark',
    afterMissionId: 'act2b_m6',
    revealsMissionId: 'act2b_m7',
    title: 'Starving the Coast',
    locationLabel: 'Ironhold War Room • Northern Camp',
    perspective: 'ironhold',
    lines: [
      {
        speaker: 'High Regent Malakor',
        portraitId: 'malakor',
        side: 'right',
        expression: 'determined',
        text: 'Eight days of siege and you couldn’t break a single frontier gate, Garrick? The sisters are turning our invasion into a laughingstock.',
      },
      {
        speaker: 'Admiral Vespera',
        portraitId: 'vespera',
        side: 'right',
        expression: 'smug',
        text: 'Then stop banging your head on their walls, Regent. Let my fleet choke their southern supply ports—starting with Harbor Town. Hunger opens gates faster than rams.',
      },
    ],
  },
  {
    id: 'interlude_act2b_m7_to_m8',
    surface: 'act2_bulwark',
    afterMissionId: 'act2b_m7',
    revealsMissionId: 'act2b_m8',
    title: 'False Banners',
    locationLabel: 'Solaria War Table • Harbor Town',
    perspective: 'solaria',
    lines: [
      {
        speaker: 'Tilly',
        portraitId: 'tilly',
        side: 'left',
        expression: 'smiling',
        text: 'Vespera’s blockade is broken and the grain ships are docking! Wait—why is that scout riding so hard?',
      },
      {
        speaker: 'Solaria Scout',
        portraitId: 'scout',
        side: 'left',
        expression: 'surprised',
        text: 'Princesses! Border villages are burning in the west—and survivors say the raiders were wearing Solarian blue cloaks!',
      },
      {
        speaker: 'Mona',
        portraitId: 'mona',
        side: 'left',
        expression: 'determined',
        text: 'A false-flag raid! That has High Artificer Kael’s schemes written all over it—he wants Ironhold’s soldiers to hate us so they won’t defect. I’ll catch him red-handed!',
      },
    ],
  },
  {
    id: 'interlude_act2b_m8_to_m9',
    surface: 'act2_bulwark',
    afterMissionId: 'act2b_m8',
    revealsMissionId: 'act2b_m9',
    title: 'Scorched Skies',
    locationLabel: 'Ironhold War Room • Frontier Command',
    perspective: 'ironhold',
    lines: [
      {
        speaker: 'Warden Garrick',
        portraitId: 'garrick',
        side: 'right',
        expression: 'determined',
        text: 'You dressed our troops in Solarian blue and burned unarmed hamlets, Kael?! Half my legion has already heard how the Archmage exposed you!',
      },
      {
        speaker: 'High Artificer Kael',
        portraitId: 'kael',
        side: 'right',
        expression: 'smug',
        text: 'Details, Garrick—war is a messy laboratory. Besides, Vespera’s dragons are already airborne to scorch Solaria’s heartland and remind everyone who rules the sky.',
      },
    ],
  },
  {
    id: 'interlude_act2b_m9_to_m10',
    surface: 'act2_bulwark',
    afterMissionId: 'act2b_m9',
    revealsMissionId: 'act2b_m10',
    title: 'An Offer of Honor',
    locationLabel: 'Rival Parley • Borderlands River',
    perspective: 'parley',
    lines: [
      {
        speaker: 'Percy',
        portraitId: 'percy',
        side: 'left',
        expression: 'smiling',
        text: 'Vespera’s dragons are sent packing! And look—a rider under a white banner from Garrick’s camp.',
      },
      {
        speaker: 'Warden Garrick',
        portraitId: 'garrick',
        side: 'right',
        expression: 'worried',
        text: 'Princess Wren… Malakor’s court has lost all honor. Meet my river guard at dawn for a prisoner exchange—show my soldiers that Solaria truly fights for peace, not vengeance.',
      },
      {
        speaker: 'Wren',
        portraitId: 'wren',
        side: 'left',
        expression: 'determined',
        text: 'We’ll be there, Garrick. And we’ll prove it.',
      },
    ],
  },
  {
    id: 'interlude_act2b_to_act3b',
    surface: 'world',
    afterMissionId: 'act2b_m10',
    requiresBranch: 'bulwark',
    revealsChapterId: 'act3_bulwark',
    title: 'The Fracture',
    locationLabel: 'Ironhold Camp & Solaria’s Gates',
    perspective: 'parley',
    narration:
      'Garrick’s soldiers witness Solaria’s mercy at the river—and when Malakor orders Kael to torch the borderlands anyway, Ironhold’s greatest veteran finally breaks ranks.',
    lines: [
      {
        speaker: 'High Regent Malakor',
        portraitId: 'malakor',
        side: 'right',
        expression: 'determined',
        text: 'Treachery! Garrick dares trade prisoners with the rebels? Kael—roll your siege engines south and burn every town on the border!',
      },
      {
        speaker: 'Warden Garrick',
        portraitId: 'garrick',
        side: 'left',
        expression: 'determined',
        text: 'No more, Malakor. Princess Mona—my vanguard is turning our banners toward Kael’s column right now. Fight beside us and stop his scorched-earth march!',
      },
      {
        speaker: 'Mona',
        portraitId: 'mona',
        side: 'left',
        expression: 'smiling',
        text: 'Welcome to the right side of history, Warden! Sisters—Malakor’s empire just split in two!',
      },
    ],
  },

  // =========================================================================
  // BULWARK PATH — ACT III: SOLARIA'S GATES
  // =========================================================================
  {
    id: 'interlude_act3b_m11_to_m12',
    surface: 'act3_bulwark',
    afterMissionId: 'act3b_m11',
    revealsMissionId: 'act3b_m12',
    title: 'Wrath of the Armada',
    locationLabel: 'Ironhold Flagship • Solarian Sea',
    perspective: 'ironhold',
    lines: [
      {
        speaker: 'High Regent Malakor',
        portraitId: 'malakor',
        side: 'right',
        expression: 'determined',
        text: 'Garrick’s mutiny ends today. If Solaria will not yield its shrines, we will drown their coast in steel! Vespera—commit the entire Armada!',
      },
      {
        speaker: 'Admiral Vespera',
        portraitId: 'vespera',
        side: 'right',
        expression: 'smug',
        text: 'With pleasure, Your Grace. Let’s see how long their little Storm-Cavalry holds the sea-wall against a tide of iron!',
      },
    ],
  },
  {
    id: 'interlude_act3b_m12_to_m13',
    surface: 'act3_bulwark',
    afterMissionId: 'act3b_m12',
    revealsMissionId: 'act3b_m13',
    title: 'The Siphon Siege',
    locationLabel: 'Solaria War Table • Coastal Sea-Wall',
    perspective: 'solaria',
    lines: [
      {
        speaker: 'Tilly',
        portraitId: 'tilly',
        side: 'left',
        expression: 'smiling',
        text: 'Nine waves of Ironhold galleons—and the sea-wall didn’t budge an inch!',
      },
      {
        speaker: 'Mona',
        portraitId: 'mona',
        side: 'left',
        expression: 'worried',
        text: 'Wait—Vespera’s assault was a distraction! Kael dragged a massive mobile siphon-battery onto the northern ridge to drain the capital’s Great Shrine directly!',
      },
      {
        speaker: 'Percy',
        portraitId: 'percy',
        side: 'left',
        expression: 'determined',
        text: 'Then it’s time to break his siege camp from the skies! Gryphons, dive on Kael’s engines!',
      },
    ],
  },
  {
    id: 'interlude_act3b_m13_to_m14',
    surface: 'act3_bulwark',
    afterMissionId: 'act3b_m13',
    revealsMissionId: 'act3b_m14',
    title: 'The Despot Himself',
    locationLabel: 'Rival Parley • Outer Ring of Solaria',
    perspective: 'parley',
    lines: [
      {
        speaker: 'High Regent Malakor',
        portraitId: 'malakor',
        side: 'right',
        expression: 'determined',
        text: 'My fleets broken, my artificer routed, my warden turned traitor… fine. I will claim Solaria’s Great Shrine with my own Royal Guard!',
      },
      {
        speaker: 'Warden Garrick',
        portraitId: 'garrick',
        side: 'left',
        expression: 'determined',
        text: 'He’s overextended everything into one desperate gamble, Princess Wren. Hold the outer ring until dawn, and his army will shatter!',
      },
      {
        speaker: 'Wren',
        portraitId: 'wren',
        side: 'left',
        expression: 'determined',
        text: 'Raise every shield! Malakor will not cross Solaria’s threshold!',
      },
    ],
  },
  {
    id: 'interlude_act3b_m14_to_m15',
    surface: 'act3_bulwark',
    afterMissionId: 'act3b_m14',
    revealsMissionId: 'act3b_m15',
    title: 'Dawn at Solaria’s Gates',
    locationLabel: 'Solaria War Table • The Great Gates',
    perspective: 'solaria',
    lines: [
      {
        speaker: 'Wren',
        portraitId: 'wren',
        side: 'left',
        expression: 'smiling',
        text: 'The outer ring held! Look at the eastern sky—sunrise is breaking over the Citadel, and Malakor’s Royal Guard is spent!',
      },
      {
        speaker: 'Percy',
        portraitId: 'percy',
        side: 'left',
        expression: 'determined',
        text: 'The Eclipse Crown is cracking in the sunlight! Now it’s our turn to charge!',
      },
      {
        speaker: 'Tilly',
        portraitId: 'tilly',
        side: 'left',
        expression: 'smiling',
        text: 'All four sisters together at Solaria’s Gates—let’s end Malakor’s tyranny for good!',
      },
    ],
  },

  // =========================================================================
  // EPILOGUE — AFTER THE CROWN (Rebuilding the Realm Together)
  // =========================================================================
  {
    id: 'interlude_epilogue_unlock',
    surface: 'world',
    afterAnyMissionIds: ['act3a_m15', 'act3b_m15'],
    revealsChapterId: 'epilogue',
    title: 'A New Dawn',
    locationLabel: 'Solaria Royal Citadel • After the War',
    perspective: 'solaria',
    narration:
      'High Regent Malakor’s Eclipse Crown lies shattered, and sunlight pours across every shrine in Solaria. Yet rogue garrisons and runaway Runeforge machines still linger along the frontier.',
    lines: [
      {
        speaker: 'Wren',
        portraitId: 'wren',
        side: 'left',
        expression: 'smiling',
        text: 'Peace is won—now comes the harder promise: making sure it lasts. A few rogue Ironhold holdouts still refuse to lay down their arms along the border.',
      },
      {
        speaker: 'Percy',
        portraitId: 'percy',
        side: 'left',
        expression: 'determined',
        text: 'And Vespera’s stray corsairs are still harassing merchant ships in the Archipelago. Give me a squadron and I’ll reopen the sea-lanes.',
      },
      {
        speaker: 'Mona',
        portraitId: 'mona',
        side: 'left',
        expression: 'smiling',
        text: 'Let’s each take a corner of the realm, clear the last shadows, and meet back at the Citadel when every road is safe!',
      },
    ],
  },
  {
    id: 'interlude_ep1_to_ep2',
    surface: 'epilogue',
    afterMissionId: 'ep1_wrens_oath',
    revealsMissionId: 'ep2_percys_horizon',
    title: 'Open Seas',
    locationLabel: 'Solaria War Table • Peaceful Border',
    perspective: 'solaria',
    lines: [
      {
        speaker: 'Warden Garrick',
        portraitId: 'garrick',
        side: 'right',
        expression: 'smiling',
        text: 'The border holdouts have surrendered under our joint banner, Princess Wren. Peace between Solaria and Ironhold is finally real.',
      },
      {
        speaker: 'Percy',
        portraitId: 'percy',
        side: 'left',
        expression: 'smiling',
        text: 'My turn! The Archipelago’s trade winds are calling—let’s chase off the last corsair holdouts and open the horizon!',
      },
    ],
  },
  {
    id: 'interlude_ep2_to_ep3',
    surface: 'epilogue',
    afterMissionId: 'ep2_percys_horizon',
    revealsMissionId: 'ep3_monas_archive',
    title: 'The Awakening Forge',
    locationLabel: 'Solaria War Table • Archipelago Harbor',
    perspective: 'solaria',
    lines: [
      {
        speaker: 'Percy',
        portraitId: 'percy',
        side: 'left',
        expression: 'smiling',
        text: 'Merchant sails are back on every sea-lane! Though my scouts spotted blue sparks pulsing from Kael’s abandoned Crucible.',
      },
      {
        speaker: 'Mona',
        portraitId: 'mona',
        side: 'left',
        expression: 'determined',
        text: 'Rogue War Golems running on residual sunfire—without an artificer to guide them! I’ll shut down the Crucible safely and turn its archive into a school for both realms.',
      },
    ],
  },
  {
    id: 'interlude_ep3_to_ep4',
    surface: 'epilogue',
    afterMissionId: 'ep3_monas_archive',
    revealsMissionId: 'ep4_tillys_thunder',
    title: 'Clearing the Mountain Road',
    locationLabel: 'Solaria War Table • The Grand Archive',
    perspective: 'solaria',
    lines: [
      {
        speaker: 'Mona',
        portraitId: 'mona',
        side: 'left',
        expression: 'smiling',
        text: 'Every last War Golem is powered down and catalogued. The Sun-Aegis has never shone brighter!',
      },
      {
        speaker: 'Tilly',
        portraitId: 'tilly',
        side: 'left',
        expression: 'smiling',
        text: 'One last roadblock left—a stubborn splinter garrison sitting on the Ashen Wall mountain highway. Time for a little Storm-Cavalry thunder!',
      },
    ],
  },
  {
    id: 'interlude_ep4_to_ep5',
    surface: 'epilogue',
    afterMissionId: 'ep4_tillys_thunder',
    revealsMissionId: 'ep5_crown_of_four',
    title: 'The Festival of Four',
    locationLabel: 'Solaria Royal Citadel • Solstice Festival',
    perspective: 'solaria',
    narration:
      'Every highway, harbor, and Sun-Shrine across both realms stands at peace. At the Solstice Festival, Solaria celebrates the Crown of Four.',
    lines: [
      {
        speaker: 'Tilly',
        portraitId: 'tilly',
        side: 'left',
        expression: 'smiling',
        text: 'The mountain highway is wide open! Trade wagons from Ironhold and Solaria are already rolling through together!',
      },
      {
        speaker: 'Wren',
        portraitId: 'wren',
        side: 'left',
        expression: 'smiling',
        text: 'Every sister kept her oath. And to close the Solstice Festival, the realm’s captains have challenged all four of us to one grand exhibition wargame!',
      },
      {
        speaker: 'Percy',
        portraitId: 'percy',
        side: 'left',
        expression: 'smiling',
        text: 'All four sisters on the field together—one last time for the sheer joy of it!',
      },
      {
        speaker: 'Mona',
        portraitId: 'mona',
        side: 'left',
        expression: 'smiling',
        text: 'Crown of Four, ready on your mark, sisters!',
      },
    ],
  },
];

/** Returns true if an interlude's campaign prerequisites are met. */
export function isInterludeUnlocked(
  item: MapInterlude,
  completed: Record<string, unknown>,
  chosenBranch?: CampaignBranch
): boolean {
  if (item.requiresBranch && chosenBranch !== item.requiresBranch) {
    return false;
  }
  if (item.afterAnyMissionIds && item.afterAnyMissionIds.length > 0) {
    return item.afterAnyMissionIds.some((id) => Boolean(completed[id]));
  }
  if (!item.afterMissionId) {
    return true;
  }
  return Boolean(completed[item.afterMissionId]);
}

/** Returns the first unseen World Map interlude eligible for the current campaign progress. */
export function getPendingWorldInterlude(
  completed: Record<string, unknown>,
  seenInterludes: string[] | undefined,
  chosenBranch?: CampaignBranch
): MapInterlude | null {
  const seen = new Set(seenInterludes ?? []);
  for (const item of CAMPAIGN_INTERLUDES) {
    if (item.surface !== 'world') continue;
    if (seen.has(item.id)) continue;
    if (!item.afterMissionId && !item.afterAnyMissionIds) {
      // Campaign Start Prologue: play automatically on fresh saves (0 missions completed)
      if (Object.keys(completed).length === 0) return item;
    } else if (isInterludeUnlocked(item, completed, chosenBranch)) {
      return item;
    }
  }
  return null;
}

/** Returns the first unseen Theater Map interlude eligible for a given chapter. */
export function getPendingTheaterInterlude(
  chapterId: RealmArtKey,
  completed: Record<string, unknown>,
  seenInterludes: string[] | undefined,
  chosenBranch?: CampaignBranch
): MapInterlude | null {
  const seen = new Set(seenInterludes ?? []);
  for (const item of CAMPAIGN_INTERLUDES) {
    if (item.surface !== chapterId) continue;
    if (seen.has(item.id)) continue;
    if (isInterludeUnlocked(item, completed, chosenBranch)) {
      return item;
    }
  }
  return null;
}
