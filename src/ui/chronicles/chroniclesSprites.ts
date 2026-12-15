import type { ChroniclesUnit } from '@/engine/chronicles/types';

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
]);

/**
 * Resolves the sprite key for a live battle unit (used on the tactical map & cutaways).
 * Automatically prefers tier-specific promoted sprites (`${heroId}_t3` -> `_t2` -> `_t1`)
 * whenever they are added to `AVAILABLE_CHRONICLES_SPRITES`, falling back to base `${heroId}`.
 */
export function getChroniclesSpriteKey(u: ChroniclesUnit): string | null {
  if (u.isBoss && u.name.toLowerCase().includes('thalassor')) {
    return u.name.toLowerCase().includes('ascended')
      ? 'enemy_eclipse_thalassor'
      : 'enemy_thalassor';
  }
  if (u.isBoss && u.name.toLowerCase().includes('coral warlord')) {
    return 'enemy_coral_warlord';
  }
  if (u.faction === 'enemy' && u.enemyArchetype === 'knight' && u.name.toLowerCase().includes('sentinel')) {
    return 'enemy_eclipse_sentinel';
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
