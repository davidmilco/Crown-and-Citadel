import type { ChroniclesUnit } from '@/engine/chronicles/types';

/**
 * Custom 16-bit / HD-2D standing RPG sprite sheets available in `public/chronicles/sprites/`.
 * Add each heroId or enemy archetype key here as its transparent PNG is finalized.
 */
export const AVAILABLE_CHRONICLES_SPRITES = new Set<string>(['kaelen']);

/**
 * Resolves the sprite key for a live battle unit (used on the tactical map).
 */
export function getChroniclesSpriteKey(u: ChroniclesUnit): string | null {
  const key = u.heroId ?? (u.enemyArchetype ? `enemy_${u.enemyArchetype}` : null);
  return key && AVAILABLE_CHRONICLES_SPRITES.has(key) ? key : null;
}

/**
 * Resolves a custom standing sprite URL from a cutaway actor/target unit ID.
 * Unit IDs in Chronicles are formatted like `hero-kaelen` (or `enemy_soldier_1`).
 */
export function getChroniclesCutawaySpriteUrl(unitId: string): string | null {
  if (unitId.startsWith('hero-') || unitId.startsWith('hero_')) {
    const heroId = unitId.slice(5);
    if (AVAILABLE_CHRONICLES_SPRITES.has(heroId)) {
      return `./chronicles/sprites/${heroId}.png`;
    }
  }
  const parts = unitId.split(/[-_]/);
  if (parts[0] === 'enemy' && parts[1]) {
    const key = `enemy_${parts[1]}`;
    if (AVAILABLE_CHRONICLES_SPRITES.has(key)) {
      return `./chronicles/sprites/${key}.png`;
    }
  }
  return null;
}
