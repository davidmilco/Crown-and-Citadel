import type { ChroniclesBiome, ChroniclesBook, ChroniclesUnit } from '@/engine/chronicles/types';

/**
 * Complete 16-bit / HD-2D standing RPG sprite roster in `public/chronicles/sprites/`.
 * Covers all 11 Dawnblade heroes and all 6 Ironhold enemy archetypes.
 */
export const AVAILABLE_CHRONICLES_SPRITES = new Set<string>([
  // 11 Heroes
  'kaelen',
  'wren',
  'tilly',
  'mona',
  'percy',
  'sera',
  'rowan',
  'bram',
  'aldric',
  'lyra',
  'garrick',
  // Book II & III Heroes (v11.0–11.5)
  'vespera',
  'corvus',
  'naya',
  'drakon',
  'solaris',
  'valen',
  // Tier-1 Promoted, Tier-2 Ascended & Tier-3 Paragon Hero Sprites (v11.5 Chibi Art Polish!)
  'kaelen_t1', 'kaelen_t2', 'kaelen_t3',
  'wren_t1', 'wren_t2', 'wren_t3',
  'tilly_t1', 'tilly_t2', 'tilly_t3',
  'mona_t1', 'mona_t2', 'mona_t3',
  'percy_t1', 'percy_t2', 'percy_t3',
  'sera_t1', 'sera_t2', 'sera_t3',
  'rowan_t1', 'rowan_t2', 'rowan_t3',
  'bram_t1', 'bram_t2', 'bram_t3',
  'aldric_t1', 'aldric_t2', 'aldric_t3',
  'lyra_t1', 'lyra_t2', 'lyra_t3',
  'garrick_t1', 'garrick_t2', 'garrick_t3',
  'vespera_t2', 'vespera_t3',
  'corvus_t2', 'corvus_t3',
  'naya_t3',
  'drakon_t3',
  'solaris_t3',
  // Enemy Archetypes & Bosses
  'enemy_raider',
  'enemy_archer',
  'enemy_mage',
  'enemy_knight',
  'enemy_wyvern',
  'enemy_boss',
  'enemy_leviathan',
  'enemy_assassin',
  'enemy_colossus',
  'enemy_thalassor',
  'enemy_eclipse_sentinel',
  'enemy_eclipse_thalassor',
  'enemy_coral_warlord',
  // v13.3 Biome Variants, Book I/III Bosses & 16 Fantasy Monster Bestiary Sprites
  'enemy_malakor',
  'enemy_corsair_raider',
  'enemy_eclipse_archer',
  'enemy_frost_knight',
  'enemy_eclipse_mage',
  'enemy_eclipse_wyvern',
  'enemy_priestess_nyx',
  'enemy_eclipse_archon',
  'enemy_goblin',
  'enemy_ogre',
  'enemy_harpy',
  'enemy_lizardman',
  'enemy_skeleton',
  'enemy_gargoyle',
  'enemy_golem',
  'enemy_lich',
  'enemy_wolf',
  'enemy_minotaur',
  'enemy_scorpion',
  'enemy_yeti',
  'enemy_siren',
  'enemy_hellhound',
  'enemy_chimera',
  'enemy_demon',
  'enemy_vine_matriarch',
  'enemy_kael',
  'enemy_eclipse_seraph',
  'enemy_general_vorthak',
]);

/**
 * Resolves the sprite key for a live battle unit (used on the tactical map & cutaways).
 * Supports Book/Biome visual variants, dedicated chapter bosses, all 16 fantasy monster archetypes,
 * and automatic tiered hero promotions (`_t3` -> `_t2` -> `_t1` -> base).
 */
export function getChroniclesSpriteKey(
  u: ChroniclesUnit,
  biome?: ChroniclesBiome,
  book?: ChroniclesBook
): string | null {
  const lower = u.name.toLowerCase();
  if (u.isBoss) {
    if (lower.includes('thalassor')) {
      return lower.includes('ascended') ? 'enemy_eclipse_thalassor' : 'enemy_thalassor';
    }
    if (lower.includes('coral warlord')) return 'enemy_coral_warlord';
    if (lower.includes('malakor')) return 'enemy_malakor';
    if (lower.includes('nyx')) return 'enemy_priestess_nyx';
    if (lower.includes('vespera')) return 'vespera';
    if (lower.includes('garrick')) return 'garrick';
    if (lower.includes('varek')) return 'enemy_knight';
    if (lower.includes('abyssal warden')) return 'enemy_colossus';
    if (lower.includes('vine matriarch') && AVAILABLE_CHRONICLES_SPRITES.has('enemy_vine_matriarch')) {
      return 'enemy_vine_matriarch';
    }
    if (lower.includes('artificer kael') && AVAILABLE_CHRONICLES_SPRITES.has('enemy_kael')) {
      return 'enemy_kael';
    }
    if (lower.includes('eclipse seraph') && AVAILABLE_CHRONICLES_SPRITES.has('enemy_eclipse_seraph')) {
      return 'enemy_eclipse_seraph';
    }
    if (lower.includes('vorthak') && AVAILABLE_CHRONICLES_SPRITES.has('enemy_general_vorthak')) {
      return 'enemy_general_vorthak';
    }
    if (lower.includes('archon') || lower.includes('vorak') || book === 3 || biome === 'eclipse') {
      return 'enemy_eclipse_archon';
    }
  }
  if (u.faction === 'enemy') {
    if (u.enemyArchetype === 'knight') {
      if (lower.includes('sentinel') || book === 3 || biome === 'eclipse') {
        return 'enemy_eclipse_sentinel';
      }
      if (biome === 'alpine') return 'enemy_frost_knight';
    }
    if (u.enemyArchetype === 'raider' && (biome === 'coast' || biome === 'coral' || book === 2)) {
      return 'enemy_corsair_raider';
    }
    if (u.enemyArchetype === 'mage' && (book === 3 || biome === 'eclipse' || biome === 'sky')) {
      return 'enemy_eclipse_mage';
    }
    if (u.enemyArchetype === 'archer' && (book === 3 || biome === 'eclipse' || biome === 'sky')) {
      return 'enemy_eclipse_archer';
    }
    if (u.enemyArchetype === 'wyvern' && (book === 3 || biome === 'eclipse' || biome === 'sky')) {
      return 'enemy_eclipse_wyvern';
    }
  }
  if (u.heroId) {
    const tier = u.promotionTier ?? (u.promoted ? 1 : 0);
    for (let t = tier; t >= 1; t--) {
      const tieredKey = `${u.heroId}_t${t}`;
      if (AVAILABLE_CHRONICLES_SPRITES.has(tieredKey)) return tieredKey;
    }
    return AVAILABLE_CHRONICLES_SPRITES.has(u.heroId) ? u.heroId : null;
  }
  const key = u.enemyArchetype ? `enemy_${u.enemyArchetype}` : null;
  return key && AVAILABLE_CHRONICLES_SPRITES.has(key) ? key : null;
}

/**
 * Resolves a custom standing sprite URL from a cutaway spriteKey or unit ID.
 */
export function getChroniclesCutawaySpriteUrl(unitId: string, spriteKey?: string): string | null {
  if (spriteKey) {
    if (AVAILABLE_CHRONICLES_SPRITES.has(spriteKey)) {
      return `./chronicles/sprites/${spriteKey}.png`;
    }
    // Gracefully step down promoted tier keys (e.g. kaelen_t3 -> kaelen_t2 -> kaelen_t1 -> kaelen)
    const tierMatch = spriteKey.match(/^(.+)_t([1-3])$/);
    if (tierMatch) {
      const base = tierMatch[1];
      for (let t = Number(tierMatch[2]) - 1; t >= 1; t--) {
        if (AVAILABLE_CHRONICLES_SPRITES.has(`${base}_t${t}`)) {
          return `./chronicles/sprites/${base}_t${t}.png`;
        }
      }
      if (AVAILABLE_CHRONICLES_SPRITES.has(base)) {
        return `./chronicles/sprites/${base}.png`;
      }
    }
  }
  if (unitId.startsWith('hero-') || unitId.startsWith('hero_')) {
    const heroId = unitId.slice(5);
    if (AVAILABLE_CHRONICLES_SPRITES.has(heroId)) {
      return `./chronicles/sprites/${heroId}.png`;
    }
  }
  const parts = unitId.split(/[-_]/);
  for (const part of parts) {
    const enemyKey = `enemy_${part}`;
    if (AVAILABLE_CHRONICLES_SPRITES.has(enemyKey)) {
      return `./chronicles/sprites/${enemyKey}.png`;
    }
  }
  return null;
}
