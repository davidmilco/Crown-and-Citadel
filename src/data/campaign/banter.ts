import type { DialogueLine } from '@/engine/campaign';
import type { HeroId } from '@/engine/types';

/**
 * Mid-battle rival boss clashes, siege gate breaches, and Sister Resonance cheers.
 * Each banter key fires at most once per battle (tracked in gameStore.firedTriggerIds).
 */

const BOSS_CLASH_BANTER: Partial<Record<string, DialogueLine[]>> = {
  'wren:garrick': [
    { speaker: 'Warden Garrick', portraitId: 'garrick', side: 'right', expression: 'determined', text: 'You hold your shield like a veteran of the Old Guard, Princess Wren. Show me if your resolve matches your steel!' },
    { speaker: 'Wren', portraitId: 'wren', side: 'left', expression: 'determined', text: 'I fight for the villages you swore to protect, Garrick! Lower your banner—or test my wall!' },
  ],
  'percy:vespera': [
    { speaker: 'Admiral Vespera', portraitId: 'vespera', side: 'right', expression: 'smug', text: 'A little bird darting through my stormfront? One clap of thunder will clip those wings!' },
    { speaker: 'Percy', portraitId: 'percy', side: 'left', expression: 'smug', text: 'Try hitting what you can’t catch, Vespera! Sunwing and I were born in the squalls!' },
  ],
  'mona:kael': [
    { speaker: 'High Artificer Kael', portraitId: 'kael', side: 'right', expression: 'smug', text: 'Fascinating! Solar-harmonic spellcraft! Let us measure its output against Ironhold’s finest forged plating!' },
    { speaker: 'Mona', portraitId: 'mona', side: 'left', expression: 'determined', text: 'Your engines are built on fear, Kael. Let me show you what true arcane craft looks like!' },
  ],
  'tilly:malakor': [
    { speaker: 'High Regent Malakor', portraitId: 'malakor', side: 'right', expression: 'smug', text: 'Reckless girl! You dare charge the Obsidian Throne itself with a cavalry lance?!' },
    { speaker: 'Tilly', portraitId: 'tilly', side: 'left', expression: 'determined', text: 'You stole our home and threatened my sisters! Eat lightning, Malakor!' },
  ],
  'wren:malakor': [
    { speaker: 'High Regent Malakor', portraitId: 'malakor', side: 'right', expression: 'smug', text: 'The eldest sister stands before me at last. Solaria’s crown dies with your shield!' },
    { speaker: 'Wren', portraitId: 'wren', side: 'left', expression: 'determined', text: 'Solaria isn’t a crown—it’s its people. And we are never kneeling to you again!' },
  ],
  'percy:malakor': [
    { speaker: 'Percy', portraitId: 'percy', side: 'left', expression: 'determined', text: 'Hey, Malakor! Look up! Your dark clouds don’t scare us anymore!' },
    { speaker: 'High Regent Malakor', portraitId: 'malakor', side: 'right', expression: 'determined', text: 'Insolent sky-rider! I will drag you down from the heavens!' },
  ],
  'mona:malakor': [
    { speaker: 'Mona', portraitId: 'mona', side: 'left', expression: 'determined', text: 'Every dark rune on your fortress has a flaw, Malakor—and I just found it!' },
    { speaker: 'High Regent Malakor', portraitId: 'malakor', side: 'right', expression: 'surprised', text: 'Impossible! How could a child unravel the Obsidian Seal?!' },
  ],
  'wren:vespera': [
    { speaker: 'Admiral Vespera', portraitId: 'vespera', side: 'right', expression: 'smug', text: 'Heavy plate armor on open water? One rogue wave and you sink like an anchor, Princess!' },
    { speaker: 'Wren', portraitId: 'wren', side: 'left', expression: 'determined', text: 'An anchor holds steady through any storm, Vespera—and so does Solaria!' },
  ],
  'wren:kael': [
    { speaker: 'High Artificer Kael', portraitId: 'kael', side: 'right', expression: 'smug', text: 'A classic Solarian tower-shield! Let us test its tensile limit against Ironhold siege steel!' },
    { speaker: 'Wren', portraitId: 'wren', side: 'left', expression: 'determined', text: 'You can measure my shield all day, Kael—it will not break while my people stand behind it!' },
  ],
  'percy:garrick': [
    { speaker: 'Warden Garrick', portraitId: 'garrick', side: 'right', expression: 'determined', text: 'No fortress wall can block the sky, eh, Princess Percy? Then my pikemen will meet your dive head-on!' },
    { speaker: 'Percy', portraitId: 'percy', side: 'left', expression: 'smiling', text: 'Fair warning, Warden—Sunwing dives faster than your pikes can pivot!' },
  ],
  'percy:kael': [
    { speaker: 'High Artificer Kael', portraitId: 'kael', side: 'right', expression: 'surprised', text: 'Hold still! How am I supposed to calibrate my anti-air ballistae when you keep banking?!' },
    { speaker: 'Percy', portraitId: 'percy', side: 'left', expression: 'smug', text: 'Sorry, Professor—I only fly in straight lines when I’m diving straight at your gears!' },
  ],
  'mona:garrick': [
    { speaker: 'Warden Garrick', portraitId: 'garrick', side: 'right', expression: 'determined', text: 'Arcane fire may melt iron, Princess Mona, yet discipline outlasts any spell!' },
    { speaker: 'Mona', portraitId: 'mona', side: 'left', expression: 'determined', text: 'Then let us see whether your shield wall holds when the stars themselves align against it!' },
  ],
  'mona:vespera': [
    { speaker: 'Admiral Vespera', portraitId: 'vespera', side: 'right', expression: 'smug', text: 'Scholar of the sun, meet mistress of the tempest! My stormclouds blot out your precious light!' },
    { speaker: 'Mona', portraitId: 'mona', side: 'left', expression: 'determined', text: 'Clouds scatter when solar geometry strikes true—watch closely, Admiral!' },
  ],
  'tilly:garrick': [
    { speaker: 'Warden Garrick', portraitId: 'garrick', side: 'right', expression: 'smug', text: 'Still charging headfirst without checking the flank, Princess Tilly?' },
    { speaker: 'Tilly', portraitId: 'tilly', side: 'left', expression: 'smiling', text: 'Who needs a flank when Thunderhoof can punch straight through the front door?!' },
  ],
  'tilly:vespera': [
    { speaker: 'Admiral Vespera', portraitId: 'vespera', side: 'right', expression: 'surprised', text: 'Cavalry storming my coastal battery?! Have you lost your mind, girl?!' },
    { speaker: 'Tilly', portraitId: 'tilly', side: 'left', expression: 'smiling', text: 'Your cannons shoot slow and my horse runs fast—math’s Mona’s job, but I like those odds!' },
  ],
  'tilly:kael': [
    { speaker: 'High Artificer Kael', portraitId: 'kael', side: 'right', expression: 'surprised', text: 'Wait—don’t dent the chassis! That War Golem took six months of precision riveting!' },
    { speaker: 'Tilly', portraitId: 'tilly', side: 'left', expression: 'smiling', text: 'Oops! Good thing my lightning lance comes with free rapid disassembly!' },
  ],
};

export function getBossClashBanter(
  solariaHero: HeroId,
  ironholdHero: HeroId
): { triggerId: string; lines: DialogueLine[] } | null {
  const key = `${solariaHero}:${ironholdHero}`;
  const exact = BOSS_CLASH_BANTER[key];
  if (exact) {
    return { triggerId: `banter_clash_${key}`, lines: exact };
  }
  return null;
}

export function getGateBreachBanter(leadHero: HeroId): DialogueLine[] {
  if (leadHero === 'tilly') {
    return [
      { speaker: 'Tilly', portraitId: 'tilly', side: 'left', expression: 'smiling', text: 'BOOM! Gate’s wide open—everybody charge through before they plug the gap!' },
    ];
  }
  if (leadHero === 'percy') {
    return [
      { speaker: 'Percy', portraitId: 'percy', side: 'left', expression: 'smiling', text: 'The gate’s down! Ground teams, push inside—I’ll cover you from above!' },
    ];
  }
  if (leadHero === 'mona') {
    return [
      { speaker: 'Mona', portraitId: 'mona', side: 'left', expression: 'determined', text: 'Their fortification is breached! Advance through the opening while their lines are staggered!' },
    ];
  }
  return [
    { speaker: 'Wren', portraitId: 'wren', side: 'left', expression: 'determined', text: 'The Castle Gate has fallen! Press the advantage—for Solaria!' },
  ];
}

export function getResonanceBanter(
  leadHero: HeroId,
  partnerHero: HeroId
): DialogueLine[] {
  const names: Record<HeroId, string> = {
    wren: 'Wren',
    percy: 'Percy',
    mona: 'Mona',
    tilly: 'Tilly',
    garrick: 'Garrick',
    vespera: 'Vespera',
    kael: 'Kael',
    malakor: 'Malakor',
  };
  return [
    {
      speaker: names[leadHero],
      portraitId: leadHero,
      side: 'left',
      expression: 'determined',
      text: `${names[partnerHero]}, right beside me—let’s combine our auras!`,
    },
    {
      speaker: names[partnerHero],
      portraitId: partnerHero,
      side: 'right',
      expression: 'smiling',
      text: 'Sisterhood Resonance at full power! Let’s show them what we can do together!',
    },
  ];
}

export const CHARACTER_DOSSIERS: Record<HeroId, { role: string; bio: string }> = {
  wren: {
    role: 'Eldest Sister • Paladin-Knight of Solaria',
    bio: 'Steadfast, protective, and fearless on her white warhorse, Wren rallied the first free villages after the Iron Crown seized the capital. Her Golden Aegis shields every soldier who marches beside her.',
  },
  percy: {
    role: 'Second Sister • Royal Gryphon Sky-Captain',
    bio: 'Quick-witted and daring, Percy commands Solaria’s high-altitude scouts aboard her golden gryphon, Sunwing. She spots ambushes miles ahead and dives straight into enemy siege lines.',
  },
  mona: {
    role: 'Twin Sister • Sun-Arcane Archmage',
    bio: 'A brilliant tactician and scholar of solar arcana, Mona turns geometry and starlight into devastating battlefield spells. Twin to Tilly, she pairs careful planning with radiant sunfire.',
  },
  tilly: {
    role: 'Twin Sister • Storm-Cavalry Champion',
    bio: 'Bold, joyful, and unstoppable atop her chestnut charger, Tilly leads the vanguard with a crackling lightning lance. Twin to Mona, she shatters enemy gates before foes can regroup.',
  },
  garrick: {
    role: 'Warden of the Iron March',
    bio: 'An honorable veteran general bound by oath to the Iron Crown. Though he fiercely guards the border fortresses, Garrick despises Malakor’s cruelty toward civilians.',
  },
  vespera: {
    role: 'Grand Admiral of the Storm Fleet',
    bio: 'Master of tempest magic and naval warfare, Vespera commands the Iron Armada across the Shattered Archipelago—testing Percy’s wings and Solaria’s harbors alike.',
  },
  kael: {
    role: 'High Artificer of the Foundry',
    bio: 'An eccentric siege-engineer obsessed with arcane-forged War Golems and colossal trebuchets. Kael treats every battle as a grand laboratory experiment.',
  },
  malakor: {
    role: 'High Regent of the Obsidian Keep',
    bio: 'The ruthless usurper who forged the Iron Crown and plunged the realm into war. Wielding dark obsidian sorcery, he seeks absolute dominion over Solaria.',
  },
};
