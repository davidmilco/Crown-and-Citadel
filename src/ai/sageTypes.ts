import type { AiDifficulty } from '@/ai/profiles';
import type { Coord, GameAction, TerrainType, UnitTypeId } from '@/engine/types';

export type SageAdviceKind =
  | 'hero_power'
  | 'capture'
  | 'attack_ko'
  | 'attack_crit'
  | 'attack'
  | 'attack_gate'
  | 'heal'
  | 'load_transport'
  | 'unload_transport'
  | 'mount_tandem'
  | 'retreat_heal'
  | 'recruit'
  | 'move_cover'
  | 'move_advance'
  | 'end_turn';

export interface SageRecommendation {
  kind: SageAdviceKind;
  action: GameAction;
  /** Primary tile to spotlight (unit starting tile, building tile, or Hero tile) */
  fromTile?: Coord;
  /** Destination tile to draw the march arrow to */
  toTile?: Coord;
  /** Secondary target tile (enemy to strike, ally to heal, gate to breach, transport/drop tile) */
  targetTile?: Coord;
  unitId?: string;
  unitType?: UnitTypeId;
  targetUnitId?: string;
  targetUnitType?: UnitTypeId;
  targetHeroName?: string;
  recruitUnitType?: UnitTypeId;
  terrain?: TerrainType;
  heroPowerName?: string;
  critLabel?: string;
  expectedDamage?: number;
}

/**
 * Sage Mode eligibility gate (Patch 7.8.6):
 * Enabled across Acts I–III on Squire; never tutorials or War Academy puzzles.
 */
export function isSageModeEligible(
  missionId: string | null | undefined,
  difficulty: AiDifficulty,
  isTutorial = false,
  isPuzzle = false
): boolean {
  if (isTutorial || isPuzzle) return false;
  if (difficulty !== 'squire') return false;
  if (!missionId) return false;
  return (
    missionId.startsWith('act1_') ||
    missionId.startsWith('act2a_') ||
    missionId.startsWith('act2b_') ||
    missionId.startsWith('act3a_') ||
    missionId.startsWith('act3b_')
  );
}
