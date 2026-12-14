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
]);

/**
 * Resolves the sprite key for a live battle unit (used on the tactical map).
 */
export function getChroniclesSpriteKey(u: ChroniclesUnit): string | null {
  if (u.isBoss && u.name.toLowerCase().includes('thalassor')) {
    return 'enemy_thalassor';
  }
  const key = u.heroId ?? (u.enemyArchetype ? `enemy_${u.enemyArchetype}` : null);
  return key && AVAILABLE_CHRONICLES_SPRITES.has(key) ? key : null;
}

/**
 * Resolves a custom standing sprite URL from a cutaway spriteKey or unit ID.
 */
export function getChroniclesCutawaySpriteUrl(unitId: string, spriteKey?: string): string | null {
  if (spriteKey && AVAILABLE_CHRONICLES_SPRITES.has(spriteKey)) {
    return `./chronicles/sprites/${spriteKey}.png`;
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
