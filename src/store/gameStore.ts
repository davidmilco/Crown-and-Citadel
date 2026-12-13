import { create } from 'zustand';
import type { AiDifficulty } from '@/ai/profiles';
import { requestAiAction } from '@/ai/workerClient';
import { isBgmEnabled, setBgmEnabled } from '@/audio/bgm';
import {
  isSfxEnabled,
  playAttackSfx,
  playCaptureSfx,
  playCritSfx,
  playDefeatFanfare,
  playGateHitSfx,
  playHealSfx,
  playHeroPowerSfx,
  playKoSfx,
  playMoveSfx,
  playSelectSfx,
  playTransportSfx,
  playTurnStartSfx,
  playVictoryFanfare,
  setSfxEnabled,
} from '@/audio/sfx';
import type { MoveAnim } from '@/renderer/pixelRenderer';
import {
  spawnAttackProjectile,
  spawnCaptureConfetti,
  spawnCapturePulse,
  spawnCombatSparks,
  spawnExplosion,
  spawnGoldBurst,
  spawnHealRing,
  spawnHeroPowerBurst,
  spawnHeroPowerShockwave,
  triggerScreenShake,
} from '@/renderer/particles';
import {
  CAMPAIGN_CHAPTERS,
  EPILOGUE_MISSIONS,
  getMissionById,
  IRON_CROWN_MISSIONS,
} from '@/data/campaign';
import type { RealmArtKey } from '@/ui/RealmMapArt';
import {
  getBossClashBanter,
  getGateBreachBanter,
  getResonanceBanter,
} from '@/data/campaign/banter';
import { HERO_DEFS } from '@/data/heroes';
import { MAP_REGISTRY, type MapId } from '@/data/maps';
import { getPuzzleById } from '@/data/puzzles';
import { evaluatePuzzleObjective } from '@/engine/puzzleEngine';
import { getTutorialLessonById, type TutorialStep } from '@/data/tutorial';
import { MAX_GATE_HP, TERRAIN_DEFS } from '@/data/terrain';
import { UNIT_DEFS } from '@/data/units';
import { executeAction } from '@/engine/actions';
import {
  applyDefenseBoon,
  createCitadelDefenseState,
  rollDefenseBoonChoices,
  spawnNextDefenseWave,
  type DefenseBoonDef,
  type DefenseBoonId,
  type DefenseFortressId,
  type MissionChallengeFlags,
} from '@/engine/citadelDefense';
import {
  computeMissionGrade,
  evaluateMissionTriggers,
  type DialogueLine,
  type MissionDef,
  type MissionGrade,
  type MissionStats,
} from '@/engine/campaign';
import {
  addLifetimeStats,
  clearQuicksave,
  loadActiveProfileId,
  loadAllProfileSummaries,
  loadCampaignProgress,
  loadQuicksave,
  markInterludeSeen,
  markSupportRead,
  recordMissionCompletion,
  recordDefenseWave,
  recordPairDeployments,
  recordPuzzleSolved,
  resetSeenInterludes,
  resetProfileSave,
  saveActiveProfileId,
  saveCampaignBranch,
  saveEquippedRelic,
  saveProfileCustomization,
  saveQuicksave,
  unlockSecretMission,
  unlockSisterMastery,
  type CampaignBranch,
  type CampaignProgress,
  type PlayerProfileId,
  type ProfileCustomization,
  type ProfileSummary,
  type QuicksaveData,
} from '@/store/persistence';
import {
  getAttackableEnemyGates,
  getAttackableEnemyUnits,
  getHealableAllies,
} from '@/engine/combat';
import {
  applyRelicStartOfBattle,
  canActivateHeroPower,
  canResummonHero,
  getRealmHero,
  getRealmHeroes,
  hasSisterResonance,
  spawnPartnerHeroes,
} from '@/engine/heroes';
import type { HeroPowerCutInData } from '@/ui/HeroPowerCutIn';
import {
  computeReachableTiles,
  getDismountableTiles,
  getLoadableTransports,
  getMergeableAllies,
  getMountableTandemSisters,
  getUnloadableTiles,
  getUnitAt,
  reconstructPath,
  type ReachableMap,
} from '@/engine/pathfinding';
import { applyMatchModifiers } from '@/engine/visibility';
import type {
  ActionEvent,
  Coord,
  GameAction,
  GameState,
  HeroId,
  MatchModifiers,
  RealmId,
  RelicId,
  TerrainType,
  UnitTypeId,
} from '@/engine/types';

export interface FloatingFx {
  id: number;
  x: number;
  y: number;
  text: string;
  color: string;
  createdAt: number;
}

export interface CombatClash {
  id: number;
  createdAt: number;
  durationMs: number;
  mapId?: MapId;
  attackerId: string;
  attackerName: string;
  attackerType: UnitTypeId;
  attackerHeroId?: HeroId;
  attackerTerrain?: TerrainType;
  attackerOwner: RealmId;
  attackerCoord: Coord;
  attackerHpBefore: number;
  attackerHpAfter: number;
  attackerAura: boolean;

  defenderId?: string;
  defenderName: string;
  defenderType?: UnitTypeId;
  defenderHeroId?: HeroId;
  defenderTerrain?: TerrainType;
  defenderOwner?: RealmId;
  defenderCoord: Coord;
  defenderHpBefore: number;
  defenderHpAfter: number;
  defenderAura: boolean;
  isGate: boolean;

  damageDealt: number;
  hasCounter: boolean;
  counterDamage: number;
  defenderKo: boolean;
  attackerKo: boolean;
  gateBreached: boolean;
  critLabel?: string;
  attackerVeteran?: boolean;
  defenderVeteran?: boolean;
  attackerTandemHeroId?: HeroId;
  attackerTandemUnitType?: UnitTypeId;
  attackerFollowUpDamage?: number;
  defenderTandemHeroId?: HeroId;
  defenderTandemUnitType?: UnitTypeId;
  counterFollowUpDamage?: number;
  galeSwoopDefenderId?: string;
  galeSwoopDefenderName?: string;
  galeSwoopDefenderType?: UnitTypeId;
  galeSwoopDefenderHeroId?: HeroId;
  galeSwoopDefenderHpBefore?: number;
  galeSwoopDefenderHpAfter?: number;
  galeSwoopDamage?: number;
  galeSwoopKo?: boolean;
}

export type CutsceneMode = 'player' | 'all' | 'off';

export interface RealmReturnTarget {
  viewMode: 'world' | 'theater';
  chapterId?: RealmArtKey;
  selectMissionId?: string;
}

interface GameStore {
  screen: 'title' | 'realm_map' | 'battle';
  realmReturnTarget: RealmReturnTarget | null;
  activeMissionId: string | null;
  activeTutorialId: string | null;
  activePuzzleId: string | null;
  spriteLabMode: boolean;
  tutorialStepIndex: number;
  firedTriggerIds: string[];
  missionStats: MissionStats;
  dialogueQueue: DialogueLine[];
  lastGrade: MissionGrade | null;
  activeProfileId: PlayerProfileId;
  profileSummaries: Partial<Record<PlayerProfileId, ProfileSummary>>;
  campaignProgress: CampaignProgress;
  quicksave: QuicksaveData | null;
  toastMessage: string | null;
  activeChallengeFlags: MissionChallengeFlags | null;
  citadelDefenseWave: number | null;
  citadelDefenseFortress: DefenseFortressId | null;
  citadelDefenseNextWaveTurn: number | null;
  pendingDefenseBoons: DefenseBoonDef[] | null;
  devMode: boolean;

  mapId: MapId;
  solariaHeroId: HeroId;
  ironholdHeroId: HeroId;
  cpuDifficulty: AiDifficulty;
  game: GameState;
  selectedUnitId: string | null;
  inspectedEnemyId: string | null;
  reachable: ReachableMap | null;
  pendingMoveTo: Coord | null;
  unloadCargoId: string | null;
  dismountingTandem: boolean;
  hoveredTile: Coord | null;
  recruitBarracks: Coord | null;
  showAuras: boolean;
  showDangerZone: boolean;
  sfxOn: boolean;
  bgmOn: boolean;
  cutsceneMode: CutsceneMode;
  enemyTurnSpeed: 1 | 2 | 4;
  turnBanner: { id: number; text: string; realm: RealmId } | null;
  heroPowerCutIn: HeroPowerCutInData | null;
  cpuBusy: boolean;
  replayingEnemyTurn: boolean;
  lastEnemyTurnReplay: { startState: GameState; actions: GameAction[] } | null;
  fxList: FloatingFx[];
  activeClash: CombatClash | null;
  activeMoveAnim: MoveAnim | null;
  undoSnapshot: {
    game: GameState;
    missionStats: MissionStats;
    firedTriggerIds: string[];
  } | null;
  focusCoord: Coord | null;
  focusSeq: number;

  hydratePersistence: () => Promise<void>;
  switchProfile: (profileId: PlayerProfileId) => Promise<void>;
  resetProfile: (profileId: PlayerProfileId) => Promise<void>;
  updateProfileMeta: (profileId: PlayerProfileId, custom: ProfileCustomization) => Promise<void>;
  chooseCampaignBranch: (branch: CampaignBranch) => Promise<void>;
  markSupportSceneRead: (supportId: string) => Promise<void>;
  markMapInterludeSeen: (interludeId: string) => Promise<void>;
  devMarkMissionCleared: (missionId: string) => Promise<void>;
  devResetSeenInterludes: () => Promise<void>;
  toggleDevMode: () => void;
  devCompleteCurrentBattle: () => void;
  devUnlockActiveMissionSecrets: () => void;
  equipRelic: (relicId: RelicId | null) => Promise<void>;
  startMission: (
    mission: MissionDef,
    heroOverride?: HeroId,
    difficultyOverride?: AiDifficulty,
    partnerHeroIds?: HeroId[],
    challengeFlags?: MissionChallengeFlags
  ) => void;
  startCitadelDefense: (
    solariaHeroId: HeroId,
    cpuDifficulty: AiDifficulty,
    fortressId?: DefenseFortressId
  ) => void;
  pickDefenseBoon: (boonId: DefenseBoonId) => void;
  startTutorial: (lessonId: string) => void;
  startPuzzle: (puzzleId: string) => void;
  startSpriteLab: () => void;
  enterRealmMap: () => void;
  returnToRealmMap: () => void;
  dismissDialogue: () => void;
  quicksaveBattle: () => Promise<void>;
  resumeQuicksave: () => void;
  clickTile: (coord: Coord) => void;
  hoverTile: (coord: Coord | null) => void;
  inspectTileAt: (coord: Coord) => void;
  toggleEnemyTurnSpeed: () => void;
  cancelSelection: () => void;
  confirmWait: () => void;
  confirmCapture: () => void;
  confirmHealAlly: (targetUnitId: string) => void;
  confirmAttackUnit: (targetUnitId: string) => void;
  confirmAttackGate: (gateCoord: Coord) => void;
  startUnloadCargo: (cargoUnitId: string) => void;
  startDismountTandem: () => void;
  recruitUnit: (unitType: UnitTypeId) => void;
  activateHeroPower: () => void;
  resummonHero: () => void;
  endTurn: () => void;
  toggleAuras: () => void;
  toggleDangerZone: () => void;
  selectNextReadyUnit: () => void;
  undoLastMove: () => void;
  toggleSfx: () => void;
  toggleBgm: () => void;
  cycleCutsceneMode: () => void;
  dismissClash: () => void;
  dismissHeroPowerCutIn: () => void;
  replayEnemyTurn: () => void;
  stopEnemyReplay: () => void;
  selectMap: (mapId: MapId) => void;
  selectHero: (heroId: HeroId) => void;
  startSkirmish: (config: {
    mapId: MapId;
    solariaHeroId: HeroId;
    ironholdHeroId: HeroId;
    cpuDifficulty: AiDifficulty;
    isHotseat?: boolean;
    modifiers?: MatchModifiers;
  }) => void;
  returnToTitle: () => void;
  resetBattle: () => void;
}

let fxSeq = 1;
let clashSeq = 1;
let replayRunId = 0;
let replaySavedGame: GameState | null = null;

function eventsToFx(stateAfter: GameState, events: ActionEvent[]): FloatingFx[] {
  const now = performance.now();
  const out: FloatingFx[] = [];
  for (const ev of events) {
    if (ev.type === 'attack') {
      const def = stateAfter.units.find((u) => u.id === ev.defenderId);
      if (def) {
        const s2 = ev.tandemFollowUpDamage ?? 0;
        const s1 = ev.damage - s2;
        out.push({
          id: fxSeq++,
          x: def.x,
          y: def.y,
          text: s2 > 0 ? `-${s1} + ✦-${s2}` : `-${ev.damage}`,
          color: s2 > 0 ? '#f0abfc' : '#ff5252',
          createdAt: now,
        });
      }
    } else if (ev.type === 'counterattack') {
      const def = stateAfter.units.find((u) => u.id === ev.defenderId);
      if (def) {
        const s2 = ev.tandemFollowUpDamage ?? 0;
        const s1 = ev.damage - s2;
        out.push({
          id: fxSeq++,
          x: def.x,
          y: def.y,
          text: s2 > 0 ? `-${s1} + ✦-${s2}` : `-${ev.damage}`,
          color: s2 > 0 ? '#e879f9' : '#ffab40',
          createdAt: now,
        });
      }
    } else if (ev.type === 'unit_destroyed') {
      out.push({
        id: fxSeq++,
        x: ev.coord.x,
        y: ev.coord.y,
        text: 'KO!',
        color: '#ff1744',
        createdAt: now,
      });
    } else if (ev.type === 'gate_attack') {
      out.push({
        id: fxSeq++,
        x: ev.gateCoord.x,
        y: ev.gateCoord.y,
        text: `-${ev.damage}`,
        color: '#ffd740',
        createdAt: now,
      });
    } else if (ev.type === 'gate_breached') {
      out.push({
        id: fxSeq++,
        x: ev.gateCoord.x,
        y: ev.gateCoord.y,
        text: 'BREACHED!',
        color: '#ffe57f',
        createdAt: now,
      });
    } else if (ev.type === 'property_captured') {
      out.push({
        id: fxSeq++,
        x: ev.coord.x,
        y: ev.coord.y,
        text: 'CAPTURED!',
        color: '#69f0ae',
        createdAt: now,
      });
    } else if (ev.type === 'supply_claimed') {
      out.push({
        id: fxSeq++,
        x: ev.coord.x,
        y: ev.coord.y,
        text: `+${ev.gold.toLocaleString()}G!`,
        color: '#fde047',
        createdAt: now,
      });
    } else if (ev.type === 'hero_breakthrough') {
      out.push({
        id: fxSeq++,
        x: ev.coord.x,
        y: ev.coord.y,
        text: '⚡ BREAKTHROUGH!',
        color: '#fde047',
        createdAt: now,
      });
    } else if (ev.type === 'relentless_charge') {
      out.push({
        id: fxSeq++,
        x: ev.coord.x,
        y: ev.coord.y,
        text: '⚡ RELENTLESS CHARGE!',
        color: '#fef08a',
        createdAt: now,
      });
    } else if (ev.type === 'gale_swoop') {
      out.push({
        id: fxSeq++,
        x: ev.coord.x,
        y: ev.coord.y,
        text: `✦ GALE SWOOP! -${ev.damage}`,
        color: '#38bdf8',
        createdAt: now,
      });
    } else if (ev.type === 'unit_promoted') {
      out.push({
        id: fxSeq++,
        x: ev.coord.x,
        y: ev.coord.y,
        text: '★ VETERAN!',
        color: '#fef08a',
        createdAt: now,
      });
    } else if (ev.type === 'tandem_mounted') {
      out.push({
        id: fxSeq++,
        x: ev.coord.x,
        y: ev.coord.y,
        text: `✦ TANDEM! (${ev.combinedHp} HP)`,
        color: '#e879f9',
        createdAt: now,
      });
    } else if (ev.type === 'tandem_dismounted') {
      out.push({
        id: fxSeq++,
        x: ev.dismountTo.x,
        y: ev.dismountTo.y,
        text: `⬇ SPLIT (${Math.ceil(ev.splitHp / 10)} HP)`,
        color: '#bae6fd',
        createdAt: now,
      });
    } else if (ev.type === 'unit_healed') {
      out.push({
        id: fxSeq++,
        x: ev.coord.x,
        y: ev.coord.y,
        text: `+${Math.ceil(ev.amount / 10)} HP!`,
        color: '#4ade80',
        createdAt: now,
      });
    } else if (ev.type === 'capture_progress') {
      out.push({
        id: fxSeq++,
        x: ev.coord.x,
        y: ev.coord.y,
        text: `CAP ${ev.remainingPoints}`,
        color: '#b9f6ca',
        createdAt: now,
      });
    } else if (ev.type === 'unit_merged') {
      out.push({
        id: fxSeq++,
        x: ev.coord.x,
        y: ev.coord.y,
        text: ev.refundGold > 0 ? `MERGED +${ev.refundGold}G` : 'MERGED!',
        color: '#34d399',
        createdAt: now,
      });
    } else if (ev.type === 'turn_start') {
      for (const uid of ev.healedUnitIds) {
        const u = stateAfter.units.find((unit) => unit.id === uid);
        if (u) {
          out.push({
            id: fxSeq++,
            x: u.x,
            y: u.y,
            text: '+2 HP',
            color: '#4ade80',
            createdAt: now,
          });
        }
      }
    } else if (ev.type === 'hero_power') {
      for (const uid of ev.affectedUnitIds) {
        const u = stateAfter.units.find((unit) => unit.id === uid);
        if (u) {
          out.push({
            id: fxSeq++,
            x: u.x,
            y: u.y,
            text: ev.powerName.toUpperCase() + '!',
            color: '#ffd740',
            createdAt: now,
          });
        }
      }
    }
  }
  return out;
}

function getEventFocusCoord(state: GameState, events: ActionEvent[]): Coord | null {
  for (let i = events.length - 1; i >= 0; i--) {
    const ev = events[i];
    if (ev.type === 'attack') {
      const def = state.units.find((u) => u.id === ev.defenderId);
      if (def) return { x: def.x, y: def.y };
    }
    if (ev.type === 'gate_attack' || ev.type === 'gate_breached') return ev.gateCoord;
    if (ev.type === 'property_captured' || ev.type === 'capture_progress') return ev.coord;
    if (ev.type === 'recruit' || ev.type === 'resummon_hero') return ev.coord;
    if (ev.type === 'move' && ev.path.length > 0) return ev.path[ev.path.length - 1];
  }
  return null;
}

function buildCombatClashAndSfx(
  prevState: GameState,
  nextState: GameState,
  events: ActionEvent[],
  mapId?: MapId
): CombatClash | null {
  const now = performance.now();

  // Trigger non-combat audio cues & celebratory particles cleanly
  for (const ev of events) {
    if (ev.type === 'hero_power') {
      const isResonant = hasSisterResonance(prevState, ev.realm);
      playHeroPowerSfx(isResonant);
      const heroUnit = nextState.units.find(
        (u) => u.owner === ev.realm && u.heroId === ev.heroId
      );
      if (heroUnit) {
        spawnHeroPowerShockwave({ x: heroUnit.x, y: heroUnit.y }, ev.heroId);
      triggerScreenShake(4.5, 0.28);
      }
      const coords = ev.affectedUnitIds
        .map((uid) => nextState.units.find((u) => u.id === uid))
        .filter((u): u is NonNullable<typeof u> => Boolean(u))
        .map((u) => ({ x: u.x, y: u.y }));
      spawnHeroPowerBurst(coords, ev.heroId);
      if (ev.damagedEnemyIds && ev.damagedEnemyIds.length > 0) {
        const sparkKind = ev.heroId === 'mona' || ev.heroId === 'vespera' || ev.heroId === 'malakor'
          ? 'arcane'
          : 'fire';
        for (const eid of ev.damagedEnemyIds) {
          const enemy = nextState.units.find((u) => u.id === eid);
          if (enemy) spawnCombatSparks({ x: enemy.x, y: enemy.y }, sparkKind);
        }
      }
    } else if (ev.type === 'hero_breakthrough' || ev.type === 'relentless_charge') {
      playHeroPowerSfx(true);
      spawnHeroPowerBurst([ev.coord], ev.heroId);
    } else if (ev.type === 'gale_swoop') {
      playCritSfx();
      spawnCombatSparks(ev.coord, 'arcane');
      triggerScreenShake(3.4, 0.2);
    } else if (ev.type === 'unit_promoted') {
      playHealSfx();
      spawnGoldBurst(ev.coord);
    } else if (ev.type === 'property_captured') {
      playCaptureSfx(true);
      spawnCaptureConfetti(ev.coord, ev.newOwner);
    } else if (ev.type === 'supply_claimed') {
      playCaptureSfx(true);
      spawnGoldBurst(ev.coord);
    } else if (ev.type === 'unit_healed') {
      playHealSfx();
      spawnHealRing(ev.coord);
    } else if (ev.type === 'capture_progress') {
      playCaptureSfx(false);
      spawnCapturePulse(ev.coord, prevState.activeRealm);
    } else if (ev.type === 'unit_loaded') {
      playTransportSfx(false);
    } else if (ev.type === 'unit_unloaded') {
      playTransportSfx(true);
    } else if (ev.type === 'tandem_mounted') {
      playHeroPowerSfx(true);
      spawnHeroPowerBurst([ev.coord], 'mona');
    } else if (ev.type === 'tandem_dismounted') {
      playTransportSfx(true);
    } else if (ev.type === 'unit_destroyed') {
      spawnExplosion(ev.coord);
    }
  }

  const atkEv = events.find((e) => e.type === 'attack');
  if (atkEv && atkEv.type === 'attack') {
    const atkBefore = prevState.units.find((u) => u.id === atkEv.attackerId);
    const defBefore = prevState.units.find((u) => u.id === atkEv.defenderId);
    const atkAfter = nextState.units.find((u) => u.id === atkEv.attackerId);
    const defAfter = nextState.units.find((u) => u.id === atkEv.defenderId);
    const counterEv = events.find((e) => e.type === 'counterattack');
    const galeEv = events.find((e) => e.type === 'gale_swoop');
    const moveEv = events.find((e) => e.type === 'move' && e.unitId === atkEv.attackerId);

    if (atkBefore && defBefore) {
      const attackerCoord =
        moveEv && moveEv.type === 'move' && moveEv.path.length > 0
          ? moveEv.path[moveEv.path.length - 1]
          : { x: atkBefore.x, y: atkBefore.y };
      const hasCounter = Boolean(counterEv && counterEv.type === 'counterattack');
      const counterDamage =
        counterEv && counterEv.type === 'counterattack' ? counterEv.damage : 0;
      const atkFollowUp = atkEv.tandemFollowUpDamage ?? 0;
      const counterFollowUp =
        counterEv && counterEv.type === 'counterattack'
          ? counterEv.tandemFollowUpDamage ?? 0
          : 0;
      const defenderKo = !defAfter;
      const attackerKo = !atkAfter;

      playAttackSfx(atkBefore.type, false, 0.04);
      if (atkEv.critLabel) {
        playCritSfx();
        triggerScreenShake(4.2, 0.24);
      }
      if (defenderKo) {
        triggerScreenShake(4.5, 0.26);
      }
      const defenderCoord = { x: defBefore.x, y: defBefore.y };
      spawnAttackProjectile(attackerCoord, defenderCoord, atkBefore.type);
      const sparkKind =
        atkBefore.type === 'dragon'
          ? 'fire'
          : atkBefore.type === 'battle_mage' || atkBefore.type === 'hero_stormmage'
            ? 'arcane'
            : 'steel';
      spawnCombatSparks(defenderCoord, sparkKind);

      // Staggered 2nd strike VFX/SFX for Tandem Ride-Along (Mona arcane follow-up!)
      if (atkFollowUp > 0 && atkBefore.tandemPartnerUnitType) {
        const partnerType = atkBefore.tandemPartnerUnitType;
        playAttackSfx(partnerType, false, 0.42);
        if (typeof window !== 'undefined') {
          window.setTimeout(() => {
            spawnAttackProjectile(attackerCoord, defenderCoord, partnerType);
            spawnCombatSparks(defenderCoord, 'arcane');
            triggerScreenShake(3.2, 0.18);
          }, 400);
        }
      }

      if (defenderKo) playKoSfx(atkFollowUp > 0 ? 0.56 : 0.24);
      if (hasCounter) {
        const counterDelay = atkFollowUp > 0 ? 0.78 : 0.52;
        playAttackSfx(defBefore.type, true, counterDelay);
        if (typeof window !== 'undefined') {
          window.setTimeout(() => {
            spawnAttackProjectile(defenderCoord, attackerCoord, defBefore.type);
            spawnCombatSparks(attackerCoord, 'steel');
          }, Math.round(counterDelay * 1000) + 20);
        }
        if (counterFollowUp > 0 && defBefore.tandemPartnerUnitType) {
          const cPartnerType = defBefore.tandemPartnerUnitType;
          playAttackSfx(cPartnerType, true, counterDelay + 0.34);
          if (typeof window !== 'undefined') {
            window.setTimeout(() => {
              spawnAttackProjectile(defenderCoord, attackerCoord, cPartnerType);
              spawnCombatSparks(attackerCoord, 'arcane');
            }, Math.round((counterDelay + 0.34) * 1000) + 20);
          }
        }
        if (attackerKo) playKoSfx(counterDelay + (counterFollowUp > 0 ? 0.5 : 0.22));
      }

      const galeSecBefore =
        galeEv && galeEv.type === 'gale_swoop'
          ? prevState.units.find((u) => u.id === galeEv.secondaryDefenderId)
          : undefined;
      const galeSecAfter =
        galeEv && galeEv.type === 'gale_swoop'
          ? nextState.units.find((u) => u.id === galeEv.secondaryDefenderId)
          : undefined;
      const galeDamage =
        galeEv && galeEv.type === 'gale_swoop' ? galeEv.damage : 0;
      const hasGaleSwoop = Boolean(galeSecBefore && galeDamage > 0);
      const galeSwoopKo = Boolean(hasGaleSwoop && !galeSecAfter);
      const galeSecDisplayName = galeSecBefore
        ? galeSecBefore.heroId
          ? HERO_DEFS[galeSecBefore.heroId].name
          : UNIT_DEFS[galeSecBefore.type].name
        : undefined;

      if (hasGaleSwoop && galeSwoopKo) {
        playKoSfx(0.62);
      }

      const hasTandemDouble = atkFollowUp > 0 || counterFollowUp > 0;
      const hasSecondBeat = hasTandemDouble || hasGaleSwoop;
      const atkDisplayName =
        atkBefore.heroId && atkBefore.tandemPartnerHeroId
          ? `${HERO_DEFS[atkBefore.heroId].name} & ${HERO_DEFS[atkBefore.tandemPartnerHeroId].name}`
          : atkBefore.heroId
            ? HERO_DEFS[atkBefore.heroId].name
            : UNIT_DEFS[atkBefore.type].name;
      const defDisplayName =
        defBefore.heroId && defBefore.tandemPartnerHeroId
          ? `${HERO_DEFS[defBefore.heroId].name} & ${HERO_DEFS[defBefore.tandemPartnerHeroId].name}`
          : defBefore.heroId
            ? HERO_DEFS[defBefore.heroId].name
            : UNIT_DEFS[defBefore.type].name;

      return {
        id: clashSeq++,
        createdAt: now,
        durationMs: hasCounter
          ? hasSecondBeat
            ? 1580
            : 1200
          : hasSecondBeat
            ? 1220
            : 820,
        mapId,
        attackerId: atkBefore.id,
        attackerName: atkDisplayName,
        attackerType: atkBefore.type,
        attackerHeroId: atkBefore.heroId,
        attackerTerrain: prevState.tiles[attackerCoord.y]?.[attackerCoord.x]?.terrain,
        attackerOwner: atkBefore.owner,
        attackerCoord,
        attackerHpBefore: atkBefore.hp,
        attackerHpAfter: atkAfter ? atkAfter.hp : 0,
        attackerAura: atkEv.attackerAura,
        defenderId: defBefore.id,
        defenderName: defDisplayName,
        defenderType: defBefore.type,
        defenderHeroId: defBefore.heroId,
        defenderTerrain: prevState.tiles[defBefore.y]?.[defBefore.x]?.terrain,
        defenderOwner: defBefore.owner,
        defenderCoord: { x: defBefore.x, y: defBefore.y },
        defenderHpBefore: defBefore.hp,
        defenderHpAfter: defAfter ? defAfter.hp : 0,
        defenderAura: atkEv.defenderAura,
        isGate: false,
        damageDealt: atkEv.damage,
        hasCounter,
        counterDamage,
        defenderKo,
        attackerKo,
        gateBreached: false,
        critLabel: atkEv.critLabel,
        attackerVeteran: Boolean(atkBefore.veteran),
        defenderVeteran: Boolean(defBefore.veteran),
        attackerTandemHeroId: atkBefore.tandemPartnerHeroId,
        attackerTandemUnitType: atkBefore.tandemPartnerUnitType,
        attackerFollowUpDamage: atkFollowUp > 0 ? atkFollowUp : undefined,
        defenderTandemHeroId: defBefore.tandemPartnerHeroId,
        defenderTandemUnitType: defBefore.tandemPartnerUnitType,
        counterFollowUpDamage: counterFollowUp > 0 ? counterFollowUp : undefined,
        galeSwoopDefenderId: hasGaleSwoop ? galeSecBefore?.id : undefined,
        galeSwoopDefenderName: galeSecDisplayName,
        galeSwoopDefenderType: hasGaleSwoop ? galeSecBefore?.type : undefined,
        galeSwoopDefenderHeroId: hasGaleSwoop ? galeSecBefore?.heroId : undefined,
        galeSwoopDefenderHpBefore: hasGaleSwoop ? galeSecBefore?.hp : undefined,
        galeSwoopDefenderHpAfter: hasGaleSwoop ? (galeSecAfter ? galeSecAfter.hp : 0) : undefined,
        galeSwoopDamage: hasGaleSwoop ? galeDamage : undefined,
        galeSwoopKo: hasGaleSwoop ? galeSwoopKo : undefined,
      };
    }
  }

  const gateEv = events.find((e) => e.type === 'gate_attack');
  if (gateEv && gateEv.type === 'gate_attack') {
    const atkBefore = prevState.units.find((u) => u.id === gateEv.attackerId);
    const moveEv = events.find((e) => e.type === 'move' && e.unitId === gateEv.attackerId);
    const breached = events.some((e) => e.type === 'gate_breached');
    const prevTile = prevState.tiles[gateEv.gateCoord.y]?.[gateEv.gateCoord.x];

    if (atkBefore) {
      const attackerCoord =
        moveEv && moveEv.type === 'move' && moveEv.path.length > 0
          ? moveEv.path[moveEv.path.length - 1]
          : { x: atkBefore.x, y: atkBefore.y };
      playGateHitSfx(breached);
      spawnAttackProjectile(attackerCoord, gateEv.gateCoord, atkBefore.type);
      spawnCombatSparks(gateEv.gateCoord, 'rubble');
      if (breached) {
        spawnExplosion(gateEv.gateCoord);
        triggerScreenShake(5, 0.3);
      }

      return {
        id: clashSeq++,
        createdAt: now,
        durationMs: breached ? 950 : 780,
        mapId,
        attackerId: atkBefore.id,
        attackerName: atkBefore.heroId
          ? HERO_DEFS[atkBefore.heroId].name
          : UNIT_DEFS[atkBefore.type].name,
        attackerType: atkBefore.type,
        attackerHeroId: atkBefore.heroId,
        attackerTerrain: prevState.tiles[attackerCoord.y]?.[attackerCoord.x]?.terrain,
        attackerOwner: atkBefore.owner,
        attackerCoord,
        attackerHpBefore: atkBefore.hp,
        attackerHpAfter: atkBefore.hp,
        attackerAura: false,
        defenderName: 'Castle Gate',
        defenderTerrain: 'gate',
        defenderOwner: prevTile?.owner,
        defenderCoord: gateEv.gateCoord,
        defenderHpBefore: prevTile?.gateHp ?? MAX_GATE_HP,
        defenderHpAfter: gateEv.remainingHp,
        defenderAura: false,
        isGate: true,
        damageDealt: gateEv.damage,
        hasCounter: false,
        counterDamage: 0,
        defenderKo: false,
        attackerKo: false,
        gateBreached: breached,
      };
    }
  }

  return null;
}

export const useGameStore = create<GameStore>((set, get) => {
  function dispatch(action: GameAction, panCamera = false, skipMoveAnim = false) {
    const prevStore = get();
    const prev = prevStore.game;
    const res = executeAction(prev, action);
    let nextState = res.state;

    // Update mission combat stats (enemies defeated / allies lost)
    const nextStats: MissionStats = { ...prevStore.missionStats };
    for (const ev of res.events) {
      if (ev.type === 'unit_destroyed') {
        const lostUnit = prev.units.find((u) => u.id === ev.unitId);
        if (lostUnit?.owner === 'solaria') nextStats.alliesLost += 1;
        else if (lostUnit) nextStats.enemiesDefeated += 1;
      }
    }

    // Evaluate mission triggers & custom objectives if playing a Campaign mission
    let nextFired = prevStore.firedTriggerIds;
    const newDialogue: DialogueLine[] = [];
    const activeMission = prevStore.activeMissionId
      ? getMissionById(prevStore.activeMissionId)
      : undefined;
    const activePuzzle = prevStore.activePuzzleId
      ? getPuzzleById(prevStore.activePuzzleId)
      : undefined;
    if (activePuzzle) {
      nextState = evaluatePuzzleObjective(nextState, activePuzzle);
    }

    if (activeMission) {
      const trig = evaluateMissionTriggers(
        nextState,
        activeMission,
        res.events,
        prevStore.firedTriggerIds
      );
      nextState = trig.state;
      nextFired = trig.firedTriggerIds;
      newDialogue.push(...trig.dialogue);
      if (trig.unlockedSecretIds.length > 0) {
        const pid = get().activeProfileId;
        for (const sid of trig.unlockedSecretIds) {
          void unlockSecretMission(pid, sid).then((progress) =>
            set({
              campaignProgress: progress,
              toastMessage: '★ Secret Mission Unlocked!',
            })
          );
        }
      }

      // Phase 2.5 — Mid-Battle Boss Clash & Gate Breach Banter (deduplicated via firedTriggerIds)
      for (const ev of res.events) {
        if (ev.type === 'attack') {
          const atk = prev.units.find((u) => u.id === ev.attackerId);
          const def = prev.units.find((u) => u.id === ev.defenderId);
          if (atk?.heroId && def?.heroId && atk.owner !== def.owner) {
            const solHero = atk.owner === 'solaria' ? atk.heroId : def.heroId;
            const irnHero = atk.owner === 'ironhold' ? atk.heroId : def.heroId;
            const banter = getBossClashBanter(solHero, irnHero);
            if (banter && !nextFired.includes(banter.triggerId)) {
              nextFired = [...nextFired, banter.triggerId];
              newDialogue.push(...banter.lines);
            }
          }
        } else if (ev.type === 'gate_breached') {
          const trigId = 'banter_gate_breach';
          if (!nextFired.includes(trigId)) {
            nextFired = [...nextFired, trigId];
            newDialogue.push(...getGateBreachBanter(nextState.players.solaria.heroId));
          }
        }
      }
    }

    // Track per-profile lifetime trophy stats (enemy KOs, Dragons slain, Gates breached, Hero Powers, Wins)
    let koDelta = 0;
    let dragonDelta = 0;
    let gateDelta = 0;
    let powerDelta = 0;
    for (const ev of res.events) {
      if (ev.type === 'unit_destroyed') {
        const lost = prev.units.find((u) => u.id === ev.unitId);
        if (lost && lost.owner === 'ironhold') {
          koDelta += 1;
          if (lost.type === 'dragon') dragonDelta += 1;
        }
      } else if (ev.type === 'gate_breached') {
        gateDelta += 1;
      } else if (ev.type === 'hero_power' && ev.realm === 'solaria') {
        powerDelta += 1;
      }
    }
    // Phase 9.2 — Citadel Defense 2.0 endless wave progression:
    // Triggers on EITHER routing Ironhold OR every 3rd Solaria turn (anti-stall timer)
    const defenseTimerDue = Boolean(
      prevStore.citadelDefenseWave !== null &&
        prevStore.citadelDefenseNextWaveTurn !== null &&
        action.type === 'END_TURN' &&
        nextState.activeRealm === 'solaria' &&
        !nextState.winner &&
        nextState.turn >= prevStore.citadelDefenseNextWaveTurn
    );
    if (
      prevStore.citadelDefenseWave !== null &&
      (nextState.winner === 'solaria' || defenseTimerDue)
    ) {
      const waveCleared = prevStore.citadelDefenseWave;
      const upcomingWave = waveCleared + 1;
      nextState.winner = null;
      nextState.winReason = null;
      const spawned = spawnNextDefenseWave(nextState, upcomingWave);
      nextState = spawned.state;
      const pid = get().activeProfileId;
      const fortId = prevStore.citadelDefenseFortress ?? 'oathkeepers_bastion';
      void recordDefenseWave(upcomingWave, pid, fortId).then((progress) =>
        set({ campaignProgress: progress })
      );
      const boons = rollDefenseBoonChoices(upcomingWave, nextState.seed + upcomingWave * 31);
      set({
        citadelDefenseWave: upcomingWave,
        citadelDefenseNextWaveTurn: nextState.turn + 3,
        pendingDefenseBoons: boons,
        toastMessage: spawned.bossHeroId
          ? `👑 BOSS WAVE ${upcomingWave} — ${HERO_DEFS[spawned.bossHeroId].name} arrives! (+${spawned.bonusGold}G)`
          : `⚔ Wave ${upcomingWave} incoming! (+${spawned.bonusGold}G)`,
      });
    } else if (prevStore.citadelDefenseWave !== null && nextState.winner === 'ironhold') {
      const pid = get().activeProfileId;
      const fortId = prevStore.citadelDefenseFortress ?? 'oathkeepers_bastion';
      void recordDefenseWave(prevStore.citadelDefenseWave, pid, fortId).then((progress) =>
        set({ campaignProgress: progress })
      );
    }

    const solariaJustWon = Boolean(nextState.winner === 'solaria' && !prev.winner);
    if (solariaJustWon) {
      const pid = get().activeProfileId;
      const deployedSisters = getRealmHeroes(nextState, 'solaria')
        .map((u) => u.heroId)
        .filter((h): h is HeroId => Boolean(h));
      if (deployedSisters.length >= 2) {
        void recordPairDeployments(pid, deployedSisters).then((progress) =>
          set({ campaignProgress: progress })
        );
      }
    }
    if (koDelta > 0 || dragonDelta > 0 || gateDelta > 0 || powerDelta > 0 || solariaJustWon) {
      const pid = get().activeProfileId;
      void addLifetimeStats(pid, {
        battlesWon: solariaJustWon ? 1 : 0,
        enemiesDefeated: koDelta,
        dragonsSlain: dragonDelta,
        gatesBreached: gateDelta,
        heroPowersUsed: powerDelta,
        winHeroId: solariaJustWon ? nextState.players.solaria.heroId : undefined,
      }).then((progress) => set({ campaignProgress: progress }));
    }

    // Handle Victory grading, fanfare & persistence
    let grade: MissionGrade | null = prevStore.lastGrade;
    if (nextState.winner && !prev.winner) {
      if (nextState.winner === 'solaria') {
        playVictoryFanfare();
      } else {
        playDefeatFanfare();
      }
      if (nextState.winner === 'solaria' && prevStore.activePuzzleId) {
        const pid = get().activeProfileId;
        void recordPuzzleSolved(pid, prevStore.activePuzzleId).then((progress) =>
          set({ campaignProgress: progress })
        );
      } else if (nextState.winner === 'solaria' && activeMission) {
        grade = computeMissionGrade(nextState.turn, activeMission.parTurns, nextStats);
        if (activeMission.victoryDialogue.length > 0) {
          newDialogue.push(...activeMission.victoryDialogue);
        }
        const g = grade;
        const pid = get().activeProfileId;
        void recordMissionCompletion(
          pid,
          activeMission.id,
          g.rank,
          g.totalScore,
          g.turnsTaken
        ).then(async (progress) => {
          let finalProgress = progress;
          if (activeMission.unlocksMastery) {
            finalProgress = await unlockSisterMastery(pid, activeMission.unlocksMastery);
          }
          const summaries = await loadAllProfileSummaries();
          set({ campaignProgress: finalProgress, profileSummaries: summaries });
        });
      }
      const pid = get().activeProfileId;
      void clearQuicksave(pid).then(async () => {
        const summaries = await loadAllProfileSummaries();
        set({ quicksave: null, profileSummaries: summaries });
      });
    }

    const newFx = eventsToFx(nextState, res.events);
    const clash = buildCombatClashAndSfx(prev, nextState, res.events, prevStore.mapId);
    const now = performance.now();
    const keptFx = prevStore.fxList.filter((f) => now - f.createdAt < 1400);
    const focus = panCamera ? getEventFocusCoord(nextState, res.events) : null;

    // Dramatic Hero Power Cut-In (with 2x Sister Resonance detection)
    const hpEv = res.events.find((e) => e.type === 'hero_power');
    let nextHeroPowerCutIn: HeroPowerCutInData | null = null;
    if (hpEv && hpEv.type === 'hero_power') {
      const lead = getRealmHero(prev, hpEv.realm);
      const radius = lead?.heroId ? HERO_DEFS[lead.heroId].auraRadius : 2;
      const resonantSisterIds = lead
        ? getRealmHeroes(prev, hpEv.realm)
            .filter(
              (h) =>
                h.id !== lead.id &&
                h.heroId !== undefined &&
                Math.abs(h.x - lead.x) + Math.abs(h.y - lead.y) <= radius
            )
            .map((h) => h.heroId!)
        : [];
      nextHeroPowerCutIn = {
        id: Math.round(now),
        heroId: hpEv.heroId,
        realm: hpEv.realm,
        powerName: hpEv.powerName,
        resonantSisterIds,
      };
      if (
        activeMission &&
        hpEv.realm === 'solaria' &&
        resonantSisterIds.length > 0 &&
        !nextFired.includes('banter_sister_resonance')
      ) {
        nextFired = [...nextFired, 'banter_sister_resonance'];
        newDialogue.push(...getResonanceBanter(hpEv.heroId, resonantSisterIds[0]));
      }
    }

    const turnEv = res.events.find((e) => e.type === 'turn_start');
    const nextTurnBanner =
      turnEv && turnEv.type === 'turn_start'
        ? {
            id: Math.round(now),
            text: `${nextState.players[turnEv.realm].name.toUpperCase()} — TURN ${turnEv.turn}`,
            realm: turnEv.realm,
          }
        : null;

    // On human turn start, smoothly glide camera back to the player's Field Hero (or first ready unit)
    let turnStartFocus: Coord | null = null;
    if (turnEv && turnEv.type === 'turn_start' && !nextState.players[turnEv.realm].isCpu) {
      const hero =
        nextState.units.find((u) => u.owner === turnEv.realm && u.heroId !== undefined) ??
        nextState.units.find((u) => u.owner === turnEv.realm);
      if (hero) turnStartFocus = { x: hero.x, y: hero.y };
    }
    const finalFocus = focus ?? turnStartFocus;

    // Smooth tile-by-tile movement animation + movement SFX
    // (Skip replaying the walk if the player already staged and walked to pendingMoveTo)
    const alreadyStagedAtDest =
      prevStore.pendingMoveTo !== null &&
      prevStore.selectedUnitId !== null &&
      res.events.some(
        (e) =>
          e.type === 'move' &&
          e.unitId === prevStore.selectedUnitId &&
          e.path.length > 0 &&
          e.path[e.path.length - 1].x === prevStore.pendingMoveTo!.x &&
          e.path[e.path.length - 1].y === prevStore.pendingMoveTo!.y
      );

    const moveEv = res.events.find((e) => e.type === 'move');
    let nextMoveAnim: MoveAnim | null = null;
    let moveDurationMs = 0;
    if (!skipMoveAnim && !alreadyStagedAtDest && moveEv && moveEv.type === 'move' && moveEv.path.length >= 2) {
      const movedUnit = nextState.units.find((u) => u.id === moveEv.unitId)
        ?? prev.units.find((u) => u.id === moveEv.unitId);
      const speedDiv = panCamera ? get().enemyTurnSpeed : 1;
      const stepMs = panCamera ? Math.round(115 / speedDiv) : 82;
      nextMoveAnim = {
        unitId: moveEv.unitId,
        path: moveEv.path,
        startedAt: now,
        stepMs,
      };
      if (movedUnit) {
        playMoveSfx(UNIT_DEFS[movedUnit.type].moveType, moveEv.path.length - 1);
      }
      const animStarted = now;
      const totalDuration = (moveEv.path.length - 1) * stepMs + 45;
      moveDurationMs = totalDuration;
      if (typeof window !== 'undefined') {
        window.setTimeout(() => {
          if (get().activeMoveAnim?.startedAt === animStarted) {
            set({ activeMoveAnim: null });
          }
        }, totalDuration);
      }
    }

    // Save 1-step Undo snapshot only for human non-combat moves (prevents RNG save-scumming)
    const isHumanAction = !prev.players[prev.activeRealm].isCpu;
    const isUndoableMove =
      isHumanAction &&
      (action.type === 'MOVE_AND_WAIT' ||
        action.type === 'LOAD_INTO_TRANSPORT' ||
        action.type === 'MOVE_AND_UNLOAD');
    const nextUndoSnapshot = isUndoableMove
      ? {
          game: prev,
          missionStats: prevStore.missionStats,
          firedTriggerIds: prevStore.firedTriggerIds,
        }
      : null;

    set((s) => ({
      game: nextState,
      firedTriggerIds: nextFired,
      missionStats: nextStats,
      dialogueQueue:
        newDialogue.length > 0 ? [...s.dialogueQueue, ...newDialogue] : s.dialogueQueue,
      lastGrade: grade,
      selectedUnitId: null,
      inspectedEnemyId: null,
      reachable: null,
      pendingMoveTo: null,
      unloadCargoId: null,
      dismountingTandem: false,
      recruitBarracks: null,
      fxList: [...keptFx, ...newFx],
      activeClash: clash ?? s.activeClash,
      activeMoveAnim: nextMoveAnim ?? s.activeMoveAnim,
      undoSnapshot: nextUndoSnapshot,
      turnBanner: nextTurnBanner ?? s.turnBanner,
      heroPowerCutIn: nextHeroPowerCutIn ?? s.heroPowerCutIn,
      focusCoord: finalFocus ?? s.focusCoord,
      focusSeq: finalFocus ? s.focusSeq + 1 : s.focusSeq,
    }));

    if (nextHeroPowerCutIn && typeof window !== 'undefined') {
      const cid = nextHeroPowerCutIn.id;
      window.setTimeout(() => {
        if (get().heroPowerCutIn?.id === cid) {
          set({ heroPowerCutIn: null });
        }
      }, nextHeroPowerCutIn.resonantSisterIds.length > 0 ? 1750 : 1450);
    }

    if (nextTurnBanner && typeof window !== 'undefined') {
      playTurnStartSfx(!nextState.players[nextTurnBanner.realm].isCpu);
      const bid = nextTurnBanner.id;
      window.setTimeout(() => {
        if (get().turnBanner?.id === bid) {
          set({ turnBanner: null });
        }
      }, 950);
    }

    if (clash) {
      const clashId = clash.id;
      const mode = get().cutsceneMode;
      const showScene =
        mode === 'all' || (mode === 'player' && clash.attackerOwner === 'solaria');
      const clearAfterMs = showScene ? Math.max(1350, clash.durationMs + 500) : clash.durationMs + 350;
      window.setTimeout(() => {
        if (get().activeClash?.id === clashId) {
          set({ activeClash: null });
        }
      }, clearAfterMs);
    }

    return { state: nextState, clash, moveDurationMs };
  }

  async function stepCpuTurn() {
    const store = get();
    const current = store.game;
    if (
      store.screen !== 'battle' ||
      store.dialogueQueue.length > 0 ||
      current.winner ||
      !current.players[current.activeRealm].isCpu
    ) {
      set({ cpuBusy: false });
      return;
    }

    const action = await requestAiAction(current, get().cpuDifficulty);
    // Guard against map reset/switch while worker was thinking
    if (get().game !== current || get().screen !== 'battle') {
      set({ cpuBusy: false });
      return;
    }

    if (action.type !== 'END_TURN') {
      set((s) => ({
        lastEnemyTurnReplay: s.lastEnemyTurnReplay
          ? {
              ...s.lastEnemyTurnReplay,
              actions: [...s.lastEnemyTurnReplay.actions, action],
            }
          : null,
      }));
    }

    // For compound enemy actions (move + attack/capture/heal), stage the movement first
    // and pause briefly on arrival so the player can clearly read where the unit moved
    // before the strike or capture fires.
    let preStagedMove = false;
    if (
      action.type === 'MOVE_AND_ATTACK' ||
      action.type === 'MOVE_AND_ATTACK_GATE' ||
      action.type === 'MOVE_AND_CAPTURE' ||
      action.type === 'MOVE_AND_HEAL'
    ) {
      const mover = current.units.find((u) => u.id === action.unitId);
      if (mover && (action.to.x !== mover.x || action.to.y !== mover.y)) {
        const reach = computeReachableTiles(current, mover);
        const path = reconstructPath(reach, action.to);
        if (path && path.length >= 2) {
          preStagedMove = true;
          const speedDiv = get().enemyTurnSpeed;
          const stepMs = Math.round(115 / speedDiv);
          const startedAt = performance.now();
          playMoveSfx(UNIT_DEFS[mover.type].moveType, path.length - 1);
          set((s) => ({
            activeMoveAnim: {
              unitId: mover.id,
              path,
              startedAt,
              stepMs,
            },
            focusCoord: action.to,
            focusSeq: s.focusSeq + 1,
          }));
          const walkPlusBeatMs = (path.length - 1) * stepMs + Math.round(240 / speedDiv);
          await new Promise<void>((resolve) => {
            window.setTimeout(resolve, walkPlusBeatMs);
          });
          if (get().game !== current || get().screen !== 'battle') {
            set({ cpuBusy: false, activeMoveAnim: null });
            return;
          }
          if (get().activeMoveAnim?.startedAt === startedAt) {
            set({ activeMoveAnim: null });
          }
        }
      }
    }

    const { state: nextState, clash, moveDurationMs } = dispatch(action, true, preStagedMove);

    if (
      !nextState.winner &&
      nextState.players[nextState.activeRealm].isCpu &&
      action.type !== 'END_TURN' &&
      get().dialogueQueue.length === 0
    ) {
      const speedDiv = get().enemyTurnSpeed;
      let delayMs = Math.max(Math.round(420 / speedDiv), moveDurationMs + Math.round(320 / speedDiv));
      if (clash) {
        const mode = get().cutsceneMode;
        const showScene =
          mode === 'all' || (mode === 'player' && clash.attackerOwner === 'solaria');
        delayMs = showScene
          ? Math.max(1400, clash.durationMs + 520)
          : Math.round((clash.durationMs + 360) / speedDiv);
      } else if (action.type === 'ACTIVATE_HERO_POWER') {
        delayMs = Math.round(1550 / speedDiv);
      }
      window.setTimeout(() => {
        void stepCpuTurn();
      }, delayMs);
    } else {
      set({ cpuBusy: false });
    }
  }

  const initialGame = MAP_REGISTRY.border_keep.create(undefined, true);
  const initialHero = initialGame.units.find((u) => u.heroId === 'wren');

  return {
    screen: 'title',
    realmReturnTarget: null,
    activeMissionId: null,
    activeTutorialId: null,
    activePuzzleId: null,
    spriteLabMode: false,
    tutorialStepIndex: 0,
    firedTriggerIds: [],
    missionStats: { enemiesDefeated: 0, alliesLost: 0 },
    dialogueQueue: [],
    lastGrade: null,
    activeProfileId: 'wren',
    profileSummaries: {},
    campaignProgress: { completed: {} },
    quicksave: null,
    toastMessage: null,
    activeChallengeFlags: null,
    citadelDefenseWave: null,
    citadelDefenseFortress: null,
    citadelDefenseNextWaveTurn: null,
    pendingDefenseBoons: null,
    devMode: false,

    mapId: 'border_keep',
    solariaHeroId: 'wren',
    ironholdHeroId: 'garrick',
    cpuDifficulty: 'captain',
    game: initialGame,
    selectedUnitId: null,
    inspectedEnemyId: null,
    reachable: null,
    pendingMoveTo: null,
    unloadCargoId: null,
    dismountingTandem: false,
    hoveredTile: null,
    recruitBarracks: null,
    showAuras: true,
    showDangerZone: false,
    sfxOn: isSfxEnabled(),
    bgmOn: isBgmEnabled(),
    cutsceneMode: 'player',
    enemyTurnSpeed: (() => {
      try {
        const raw =
          typeof window !== 'undefined' ? window.localStorage?.getItem('cc_enemy_speed_v1') : null;
        if (raw === '4') return 4 as const;
        if (raw === '2') return 2 as const;
      } catch {
        // ignore
      }
      return 1 as const;
    })(),
    turnBanner: null,
    heroPowerCutIn: null,
    cpuBusy: false,
    replayingEnemyTurn: false,
    lastEnemyTurnReplay: null,
    fxList: [],
    activeClash: null,
    activeMoveAnim: null,
    undoSnapshot: null,
    focusCoord: initialHero ? { x: initialHero.x, y: initialHero.y } : { x: 0, y: 0 },
    focusSeq: 1,

    hydratePersistence: async () => {
      const pid = await loadActiveProfileId();
      const [progress, qs, summaries] = await Promise.all([
        loadCampaignProgress(pid),
        loadQuicksave(pid),
        loadAllProfileSummaries(),
      ]);
      set({
        activeProfileId: pid,
        campaignProgress: progress,
        quicksave: qs,
        profileSummaries: summaries,
      });
    },

    switchProfile: async (profileId) => {
      await saveActiveProfileId(profileId);
      const [progress, qs, summaries] = await Promise.all([
        loadCampaignProgress(profileId),
        loadQuicksave(profileId),
        loadAllProfileSummaries(),
      ]);
      set({
        activeProfileId: profileId,
        campaignProgress: progress,
        quicksave: qs,
        profileSummaries: summaries,
      });
    },

    resetProfile: async (profileId) => {
      await resetProfileSave(profileId);
      const summaries = await loadAllProfileSummaries();
      if (get().activeProfileId === profileId) {
        set({
          campaignProgress: { completed: {} },
          quicksave: null,
          profileSummaries: summaries,
        });
      } else {
        set({ profileSummaries: summaries });
      }
    },

    updateProfileMeta: async (profileId, custom) => {
      await saveProfileCustomization(profileId, custom);
      const summaries = await loadAllProfileSummaries();
      set({ profileSummaries: summaries });
    },

    chooseCampaignBranch: async (branch) => {
      const pid = get().activeProfileId;
      const updated = await saveCampaignBranch(pid, branch);
      const summaries = await loadAllProfileSummaries();
      set({ campaignProgress: updated, profileSummaries: summaries });
    },

    markSupportSceneRead: async (supportId) => {
      const pid = get().activeProfileId;
      const updated = await markSupportRead(pid, supportId);
      set({ campaignProgress: updated });
    },

    markMapInterludeSeen: async (interludeId) => {
      const pid = get().activeProfileId;
      const updated = await markInterludeSeen(pid, interludeId);
      set({ campaignProgress: updated });
    },

    devMarkMissionCleared: async (missionId) => {
      const pid = get().activeProfileId;
      const updated = await recordMissionCompletion(pid, missionId, 'A', 240, 8);
      const summaries = await loadAllProfileSummaries();
      set({ campaignProgress: updated, profileSummaries: summaries });
    },

    devResetSeenInterludes: async () => {
      const pid = get().activeProfileId;
      const updated = await resetSeenInterludes(pid);
      set({ campaignProgress: updated });
    },

    toggleDevMode: () => set((s) => ({ devMode: !s.devMode })),

    devCompleteCurrentBattle: () => {
      const st = get();
      if (st.screen !== 'battle' || st.game.winner) return;
      const activeMission = st.activeMissionId ? getMissionById(st.activeMissionId) : undefined;
      const nextGame: GameState = {
        ...st.game,
        winner: 'solaria',
        winReason: 'Dev instant victory',
      };
      playVictoryFanfare();
      let grade: MissionGrade | null = st.lastGrade;
      const newDialogue: DialogueLine[] = [...st.dialogueQueue];
      const pid = st.activeProfileId;

      if (st.activePuzzleId) {
        void recordPuzzleSolved(pid, st.activePuzzleId).then((progress) =>
          set({ campaignProgress: progress })
        );
      } else if (activeMission) {
        grade = computeMissionGrade(nextGame.turn, activeMission.parTurns, st.missionStats);
        if (activeMission.victoryDialogue.length > 0) {
          newDialogue.push(...activeMission.victoryDialogue);
        }
        const g = grade;
        void recordMissionCompletion(
          pid,
          activeMission.id,
          g.rank,
          g.totalScore,
          g.turnsTaken
        ).then(async (progress) => {
          let finalProgress = progress;
          if (activeMission.unlocksMastery) {
            finalProgress = await unlockSisterMastery(pid, activeMission.unlocksMastery);
          }
          const summaries = await loadAllProfileSummaries();
          set({ campaignProgress: finalProgress, profileSummaries: summaries });
        });
      }

      void clearQuicksave(pid).then(async () => {
        const summaries = await loadAllProfileSummaries();
        set({ quicksave: null, profileSummaries: summaries });
      });

      set({
        game: nextGame,
        lastGrade: grade,
        dialogueQueue: newDialogue,
        selectedUnitId: null,
        reachable: null,
        pendingMoveTo: null,
        unloadCargoId: null,
        cpuBusy: false,
        toastMessage: '🛠 Dev: Mission Completed!',
      });
    },

    devUnlockActiveMissionSecrets: () => {
      const st = get();
      const activeMission = st.activeMissionId ? getMissionById(st.activeMissionId) : undefined;
      if (!activeMission) return;
      const secretIds: string[] = [];
      for (const tr of activeMission.triggers) {
        for (const eff of tr.effects) {
          if (eff.type === 'unlock_secret') secretIds.push(eff.missionId);
        }
      }
      if (secretIds.length === 0) return;
      const pid = st.activeProfileId;
      for (const sid of secretIds) {
        void unlockSecretMission(pid, sid).then((progress) =>
          set({
            campaignProgress: progress,
            toastMessage: `🛠 Dev: Unlocked Secret (${sid})!`,
          })
        );
      }
    },

    equipRelic: async (relicId) => {
      const pid = get().activeProfileId;
      const updated = await saveEquippedRelic(pid, relicId);
      set({ campaignProgress: updated });
    },

    startMission: (mission, heroOverride, difficultyOverride, partnerHeroIds, challengeFlags) => {
      const chosenHero = heroOverride ?? mission.solariaHero;
      const chosenDiff = difficultyOverride ?? mission.difficulty;
      const nextGame = MAP_REGISTRY[mission.mapId].create(
        Date.now() & 0x7fffffff,
        true,
        chosenHero,
        mission.ironholdHero
      );
      // Phase 8.6 — Post-Clear Challenge Flags (opt-in on cleared missions)
      if (challengeFlags?.forcedFog) {
        nextGame.modifiers = { ...(nextGame.modifiers ?? {}), fogOfWar: true };
      }
      if (challengeFlags?.lowGold) {
        nextGame.players.solaria.gold = Math.max(1000, Math.floor(nextGame.players.solaria.gold / 2));
      }
      // Apply equipped Royal Armory Tactical Relic & unlocked Sister Masteries (forward + retroactive!)
      const progress = get().campaignProgress;
      const equippedRelic = progress.equippedRelicId ?? undefined;
      if (equippedRelic) {
        applyRelicStartOfBattle(nextGame, 'solaria', equippedRelic);
      }
      const activeMasteries = Array.from(
        new Set([
          ...(progress.unlockedMasteries ?? []),
          ...(mission.unlocksMastery ? [mission.unlocksMastery] : []),
        ])
      );
      if (activeMasteries.length > 0) {
        nextGame.players.solaria.unlockedMasteries = activeMasteries;
        if (activeMasteries.includes('royal_citadel_blessing')) {
          nextGame.players.solaria.valor = Math.min(100, nextGame.players.solaria.valor + 15);
        }
      }
      // Missions 15A/15B & Epilogue V deploy ALL FOUR SISTERS together; Missions 5-14 & Epilogue I-IV deploy Lead + Partner!
      const partners: HeroId[] =
        mission.number === 15 || mission.number === 20
          ? (['wren', 'percy', 'mona', 'tilly'] as HeroId[]).filter((h) => h !== chosenHero)
          : partnerHeroIds ?? [];
      if (partners.length > 0) {
        spawnPartnerHeroes(nextGame, 'solaria', partners);
      }
      const hero = nextGame.units.find((u) => u.owner === 'solaria' && u.heroId !== undefined);
      set((s) => ({
        screen: 'battle',
        activeMissionId: mission.id,
        activeTutorialId: null,
        activePuzzleId: null,
        activeChallengeFlags: challengeFlags ?? null,
        citadelDefenseWave: null,
        spriteLabMode: false,
        tutorialStepIndex: 0,
        firedTriggerIds: [],
        missionStats: { enemiesDefeated: 0, alliesLost: 0 },
        dialogueQueue: [...mission.introDialogue],
        lastGrade: null,
        mapId: mission.mapId,
        solariaHeroId: chosenHero,
        ironholdHeroId: mission.ironholdHero,
        cpuDifficulty: chosenDiff,
        game: nextGame,
        selectedUnitId: null,
        reachable: null,
        pendingMoveTo: null,
        unloadCargoId: null,
        hoveredTile: null,
        recruitBarracks: null,
        cpuBusy: false,
        fxList: [],
        activeClash: null,
        focusCoord: hero ? { x: hero.x, y: hero.y } : { x: 0, y: 0 },
        focusSeq: s.focusSeq + 1,
      }));
    },

    startCitadelDefense: (solariaHeroId, cpuDifficulty, fortressId = 'oathkeepers_bastion') => {
      const nextGame = createCitadelDefenseState(
        Date.now() & 0x7fffffff,
        solariaHeroId,
        fortressId
      );
      const hero = nextGame.units.find((u) => u.owner === 'solaria' && u.heroId !== undefined);
      set((s) => ({
        screen: 'battle',
        activeMissionId: null,
        activeTutorialId: null,
        activePuzzleId: null,
        activeChallengeFlags: null,
        citadelDefenseWave: 1,
        citadelDefenseFortress: fortressId,
        citadelDefenseNextWaveTurn: 4,
        pendingDefenseBoons: null,
        spriteLabMode: false,
        tutorialStepIndex: 0,
        firedTriggerIds: [],
        missionStats: { enemiesDefeated: 0, alliesLost: 0 },
        dialogueQueue: [],
        lastGrade: null,
        mapId: fortressId,
        solariaHeroId,
        ironholdHeroId: nextGame.players.ironhold.heroId,
        cpuDifficulty,
        game: nextGame,
        selectedUnitId: null,
        reachable: null,
        pendingMoveTo: null,
        unloadCargoId: null,
        hoveredTile: null,
        recruitBarracks: null,
        cpuBusy: false,
        fxList: [],
        activeClash: null,
        focusCoord: hero ? { x: hero.x, y: hero.y } : { x: 0, y: 0 },
        focusSeq: s.focusSeq + 1,
      }));
    },

    pickDefenseBoon: (boonId) => {
      const st = get();
      if (!st.pendingDefenseBoons) return;
      const updated = applyDefenseBoon(st.game, boonId);
      set({
        game: updated,
        pendingDefenseBoons: null,
        toastMessage: `✨ Boon claimed!`,
      });
    },

    enterRealmMap: () =>
      set({
        screen: 'realm_map',
        realmReturnTarget: null,
        activeTutorialId: null,
        activePuzzleId: null,
        spriteLabMode: false,
      }),

    returnToRealmMap: () => {
      const { activeMissionId, game } = get();
      let realmReturnTarget: RealmReturnTarget | null = null;
      if (activeMissionId) {
        const chapters: Array<{ id: RealmArtKey; missions: MissionDef[] }> = [
          ...CAMPAIGN_CHAPTERS,
          { id: 'epilogue', missions: EPILOGUE_MISSIONS },
          { id: 'iron_crown', missions: IRON_CROWN_MISSIONS },
        ];
        for (const ch of chapters) {
          const idx = ch.missions.findIndex((m) => m.id === activeMissionId);
          if (idx >= 0) {
            const won = game.winner === 'solaria';
            const isActFinale = idx === ch.missions.length - 1;
            if (won && isActFinale) {
              // Act Finale cleared: return to Continental World Map so the closing
              // interlude plays and the newly unlocked next Act fades in afterward.
              realmReturnTarget = { viewMode: 'world', chapterId: ch.id };
            } else {
              // Mid-Act victory, defeat, or retreat: return straight to the Act Theater.
              realmReturnTarget = {
                viewMode: 'theater',
                chapterId: ch.id,
                selectMissionId:
                  won && idx + 1 < ch.missions.length
                    ? ch.missions[idx + 1].id
                    : activeMissionId,
              };
            }
            break;
          }
        }
      }
      set({
        screen: 'realm_map',
        realmReturnTarget,
        activeTutorialId: null,
        activePuzzleId: null,
        spriteLabMode: false,
        tutorialStepIndex: 0,
        selectedUnitId: null,
        inspectedEnemyId: null,
        reachable: null,
        pendingMoveTo: null,
        unloadCargoId: null,
        recruitBarracks: null,
        dialogueQueue: [],
        cpuBusy: false,
      });
    },

    startPuzzle: (puzzleId) => {
      const puzzle = getPuzzleById(puzzleId);
      if (!puzzle) return;
      const nextGame = puzzle.createState();
      set((s) => ({
        screen: 'battle',
        activeMissionId: null,
        activeTutorialId: null,
        activePuzzleId: puzzle.id,
        tutorialStepIndex: 0,
        firedTriggerIds: [],
        missionStats: { enemiesDefeated: 0, alliesLost: 0 },
        dialogueQueue: [],
        lastGrade: null,
        mapId: 'border_keep',
        solariaHeroId: puzzle.solariaHero,
        ironholdHeroId: puzzle.ironholdHero,
        cpuDifficulty: 'captain',
        game: nextGame,
        selectedUnitId: null,
        inspectedEnemyId: null,
        reachable: null,
        pendingMoveTo: null,
        unloadCargoId: null,
        hoveredTile: null,
        recruitBarracks: null,
        cpuBusy: false,
        fxList: [],
        activeClash: null,
        activeMoveAnim: null,
        undoSnapshot: null,
        focusCoord: { x: Math.floor(nextGame.width / 2), y: Math.floor(nextGame.height / 2) },
        focusSeq: s.focusSeq + 1,
      }));
    },

    startSpriteLab: () => {
      void import('@/data/maps/spriteLabMap').then(({ createSpriteLabState }) => {
        const nextGame = createSpriteLabState();
        set((s) => ({
        screen: 'battle',
        activeMissionId: null,
        activeTutorialId: null,
        activePuzzleId: null,
        spriteLabMode: true,
        tutorialStepIndex: 0,
        firedTriggerIds: [],
        missionStats: { enemiesDefeated: 0, alliesLost: 0 },
        dialogueQueue: [],
        lastGrade: null,
        mapId: 'border_keep',
        solariaHeroId: 'wren',
        ironholdHeroId: 'malakor',
        cpuDifficulty: 'squire',
        game: nextGame,
        selectedUnitId: null,
        inspectedEnemyId: null,
        reachable: null,
        pendingMoveTo: null,
        unloadCargoId: null,
        dismountingTandem: false,
        hoveredTile: null,
        recruitBarracks: null,
        cpuBusy: false,
        fxList: [],
        activeClash: null,
        activeMoveAnim: null,
        undoSnapshot: null,
        focusCoord: { x: 8, y: 4 },
        focusSeq: s.focusSeq + 1,
      }));
      });
    },

    startTutorial: (lessonId) => {
      const lesson = getTutorialLessonById(lessonId);
      if (!lesson) return;
      const nextGame = lesson.createState();
      set((s) => ({
        screen: 'battle',
        activeMissionId: null,
        activeTutorialId: lesson.id,
        activePuzzleId: null,
        spriteLabMode: false,
        tutorialStepIndex: 0,
        firedTriggerIds: [],
        missionStats: { enemiesDefeated: 0, alliesLost: 0 },
        dialogueQueue: [...lesson.introDialogue],
        lastGrade: null,
        mapId: 'border_keep',
        solariaHeroId: nextGame.players.solaria.heroId,
        ironholdHeroId: nextGame.players.ironhold.heroId,
        cpuDifficulty: 'squire',
        game: nextGame,
        selectedUnitId: null,
        inspectedEnemyId: null,
        reachable: null,
        pendingMoveTo: null,
        unloadCargoId: null,
        hoveredTile: null,
        recruitBarracks: null,
        cpuBusy: false,
        fxList: [],
        activeClash: null,
        activeMoveAnim: null,
        undoSnapshot: null,
        focusCoord: { x: Math.floor(nextGame.width / 2), y: Math.floor(nextGame.height / 2) },
        focusSeq: s.focusSeq + 1,
      }));
    },

    dismissDialogue: () => {
      set({ dialogueQueue: [] });
      const st = get();
      if (
        st.screen === 'battle' &&
        !st.game.winner &&
        st.game.players[st.game.activeRealm].isCpu &&
        !st.cpuBusy
      ) {
        set({ cpuBusy: true });
        window.setTimeout(() => {
          void stepCpuTurn();
        }, 250);
      }
    },

    quicksaveBattle: async () => {
      const s = get();
      if (s.activeChallengeFlags?.ironman) {
        set({ toastMessage: '⚔ Ironman Mode: Quicksave disabled' });
        return;
      }
      const payload: QuicksaveData = {
        savedAt: Date.now(),
        mapId: s.mapId,
        missionId: s.activeMissionId,
        solariaHeroId: s.solariaHeroId,
        ironholdHeroId: s.ironholdHeroId,
        cpuDifficulty: s.cpuDifficulty,
        game: s.game,
        firedTriggerIds: s.firedTriggerIds,
        missionStats: s.missionStats,
      };
      await saveQuicksave(s.activeProfileId, payload);
      const summaries = await loadAllProfileSummaries();
      set({ quicksave: payload, profileSummaries: summaries, toastMessage: 'Quicksave stored!' });
      window.setTimeout(() => {
        if (get().toastMessage === 'Quicksave stored!') {
          set({ toastMessage: null });
        }
      }, 2200);
    },

    resumeQuicksave: () => {
      const qs = get().quicksave;
      if (!qs) return;
      const hero = qs.game.units.find((u) => u.owner === 'solaria' && u.heroId !== undefined);
      set((s) => ({
        screen: 'battle',
        activeMissionId: qs.missionId,
        activeTutorialId: null,
        activePuzzleId: null,
        spriteLabMode: false,
        firedTriggerIds: qs.firedTriggerIds,
        missionStats: qs.missionStats,
        dialogueQueue: [],
        lastGrade: null,
        mapId: qs.mapId,
        solariaHeroId: qs.solariaHeroId,
        ironholdHeroId: qs.ironholdHeroId,
        cpuDifficulty: qs.cpuDifficulty,
        game: qs.game,
        selectedUnitId: null,
        reachable: null,
        pendingMoveTo: null,
        unloadCargoId: null,
        hoveredTile: null,
        recruitBarracks: null,
        cpuBusy: false,
        fxList: [],
        activeClash: null,
        focusCoord: hero ? { x: hero.x, y: hero.y } : { x: 0, y: 0 },
        focusSeq: s.focusSeq + 1,
      }));
    },

    hoverTile: (coord) => set({ hoveredTile: coord }),

    inspectTileAt: (coord) => {
      const { game } = get();
      const unit = getUnitAt(game, coord.x, coord.y);
      const isEnemy = unit && unit.owner !== game.activeRealm;
      set({
        hoveredTile: coord,
        inspectedEnemyId: isEnemy ? unit.id : null,
      });
    },

    toggleEnemyTurnSpeed: () =>
      set((s) => {
        const next: 1 | 2 | 4 =
          s.enemyTurnSpeed === 1 ? 2 : s.enemyTurnSpeed === 2 ? 4 : 1;
        try {
          if (typeof window !== 'undefined' && window.localStorage) {
            window.localStorage.setItem('cc_enemy_speed_v1', String(next));
          }
        } catch {
          // ignore
        }
        return { enemyTurnSpeed: next };
      }),

    cancelSelection: () => {
      if (get().activeTutorialId) return;
      set({
        selectedUnitId: null,
        inspectedEnemyId: null,
        reachable: null,
        pendingMoveTo: null,
        unloadCargoId: null,
        recruitBarracks: null,
      });
    },

    clickTile: (coord) => {
      const st = get();
      const { game, selectedUnitId, reachable, pendingMoveTo, unloadCargoId, cpuBusy } = st;
      if (cpuBusy || game.winner || game.players[game.activeRealm].isCpu) return;

      // Strict Tutorial Guardrail: only allow the exact scripted tile click
      const tutLesson = st.activeTutorialId ? getTutorialLessonById(st.activeTutorialId) : undefined;
      const tutStep: TutorialStep | undefined = tutLesson?.steps[st.tutorialStepIndex];
      if (tutLesson) {
        if (
          !tutStep ||
          tutStep.action.type !== 'click_tile' ||
          tutStep.action.coord.x !== coord.x ||
          tutStep.action.coord.y !== coord.y
        ) {
          return;
        }
      }

      const advanceTutorialAfterTile = () => {
        if (!tutLesson) return;
        const nextIdx = get().tutorialStepIndex + 1;
        const nextStep = tutLesson.steps[nextIdx];
        // If next step is confirm_capture on the unit's current tile, auto-stage pendingMoveTo
        if (
          nextStep?.action.type === 'confirm_capture' &&
          get().selectedUnitId &&
          !get().pendingMoveTo
        ) {
          set({ pendingMoveTo: coord });
        }
        if (nextIdx >= tutLesson.steps.length) {
          set((s) => ({
            tutorialStepIndex: nextIdx,
            game: {
              ...s.game,
              winner: 'solaria',
              winReason: `${tutLesson.title} Complete!`,
            },
            dialogueQueue: [...s.dialogueQueue, ...tutLesson.outroDialogue],
          }));
        } else {
          set({ tutorialStepIndex: nextIdx });
        }
      };

      const clickedUnit = getUnitAt(game, coord.x, coord.y);
      const clickedTile = game.tiles[coord.y][coord.x];

      // 0a. If choosing a Tandem Dismount tile for Mona
      if (st.dismountingTandem && selectedUnitId && pendingMoveTo) {
        const carrier = game.units.find((u) => u.id === selectedUnitId);
        if (carrier && carrier.tandemPartnerHeroId) {
          const validTiles = getDismountableTiles(game, carrier, pendingMoveTo);
          if (validTiles.some((t) => t.x === coord.x && t.y === coord.y)) {
            dispatch({
              type: 'DISMOUNT_TANDEM',
              unitId: carrier.id,
              to: pendingMoveTo,
              dismountTo: coord,
            });
            return;
          }
        }
        set({ dismountingTandem: false });
        return;
      }

      // 0. If choosing an unload destination tile for a cargo unit
      if (selectedUnitId && pendingMoveTo && unloadCargoId) {
        const transport = game.units.find((u) => u.id === selectedUnitId);
        const cargo = transport?.cargo?.find((c) => c.id === unloadCargoId);
        if (transport && cargo) {
          const validTiles = getUnloadableTiles(game, transport, pendingMoveTo, cargo);
          if (validTiles.some((t) => t.x === coord.x && t.y === coord.y)) {
            dispatch({
              type: 'MOVE_AND_UNLOAD',
              unitId: transport.id,
              to: pendingMoveTo,
              cargoUnitId: cargo.id,
              unloadTo: coord,
            });
            return;
          }
        }
        set({ unloadCargoId: null });
        return;
      }

      // 1. If we already staged a destination (`pendingMoveTo`), clicking an enemy unit or gate attacks it!
      if (selectedUnitId && pendingMoveTo) {
        const unit = game.units.find((u) => u.id === selectedUnitId);
        if (unit) {
          const attackableEnemies = getAttackableEnemyUnits(game, unit, pendingMoveTo);
          if (clickedUnit && attackableEnemies.some((e) => e.id === clickedUnit.id)) {
            dispatch({
              type: 'MOVE_AND_ATTACK',
              unitId: unit.id,
              to: pendingMoveTo,
              targetUnitId: clickedUnit.id,
            });
            return;
          }
          const attackableGates = getAttackableEnemyGates(game, unit, pendingMoveTo);
          if (attackableGates.some((g) => g.x === coord.x && g.y === coord.y)) {
            dispatch({
              type: 'MOVE_AND_ATTACK_GATE',
              unitId: unit.id,
              to: pendingMoveTo,
              gateCoord: coord,
            });
            return;
          }
          // Direct-click heal on an adjacent wounded ally when Sun Cleric is staged
          const healableAllies = getHealableAllies(game, unit, pendingMoveTo);
          if (clickedUnit && healableAllies.some((a) => a.id === clickedUnit.id)) {
            dispatch({
              type: 'MOVE_AND_HEAL',
              unitId: unit.id,
              to: pendingMoveTo,
              targetUnitId: clickedUnit.id,
            });
            return;
          }
          // Clicking the same staged tile again confirms Wait
          if (coord.x === pendingMoveTo.x && coord.y === pendingMoveTo.y) {
            dispatch({ type: 'MOVE_AND_WAIT', unitId: unit.id, to: pendingMoveTo });
            return;
          }
        }
        // Otherwise cancel staged move
        set({ pendingMoveTo: null });
        return;
      }

      // 2. If a unit is selected, check if clicked tile is a valid destination or direct attack target
      if (selectedUnitId && reachable) {
        const unit = game.units.find((u) => u.id === selectedUnitId);
        if (unit) {
          // Direct attack without moving if enemy is already in range from current position
          if (clickedUnit && clickedUnit.owner !== unit.owner) {
            const directTargets = getAttackableEnemyUnits(game, unit, unit);
            if (directTargets.some((t) => t.id === clickedUnit.id)) {
              dispatch({
                type: 'MOVE_AND_ATTACK',
                unitId: unit.id,
                to: { x: unit.x, y: unit.y },
                targetUnitId: clickedUnit.id,
              });
              return;
            }
          }
          // Direct heal without moving if Sun Cleric is already beside a wounded ally
          if (clickedUnit && clickedUnit.owner === unit.owner && unit.type === 'sun_cleric') {
            const directHeals = getHealableAllies(game, unit, unit);
            if (directHeals.some((a) => a.id === clickedUnit.id)) {
              dispatch({
                type: 'MOVE_AND_HEAL',
                unitId: unit.id,
                to: { x: unit.x, y: unit.y },
                targetUnitId: clickedUnit.id,
              });
              return;
            }
          }
          // Direct Tandem Mount: Mona mounts onto an allied Sister (Wren, Percy, Tilly)
          if (clickedUnit && clickedUnit.owner === unit.owner && unit.heroId === 'mona') {
            const mountables = getMountableTandemSisters(game, unit, reachable);
            if (mountables.some((s) => s.id === clickedUnit.id)) {
              dispatch({
                type: 'MOUNT_TANDEM',
                unitId: unit.id,
                carrierId: clickedUnit.id,
              });
              return;
            }
          }
          // Direct gate attack if gate is already in range from current position
          if (clickedTile.terrain === 'gate' && clickedTile.owner !== unit.owner) {
            const directGates = getAttackableEnemyGates(game, unit, unit);
            if (directGates.some((g) => g.x === coord.x && g.y === coord.y)) {
              dispatch({
                type: 'MOVE_AND_ATTACK_GATE',
                unitId: unit.id,
                to: { x: unit.x, y: unit.y },
                gateCoord: coord,
              });
              advanceTutorialAfterTile();
              return;
            }
          }

          // Board an allied transport OR merge into a wounded same-type ally if clicked directly
          if (clickedUnit && clickedUnit.owner === unit.owner && clickedUnit.id !== unit.id) {
            const loadable = getLoadableTransports(game, unit, reachable);
            if (loadable.some((t) => t.id === clickedUnit.id)) {
              dispatch({
                type: 'LOAD_INTO_TRANSPORT',
                unitId: unit.id,
                transportId: clickedUnit.id,
              });
              return;
            }
            const mergeable = getMergeableAllies(game, unit, reachable);
            if (mergeable.some((a) => a.id === clickedUnit.id)) {
              dispatch({
                type: 'MERGE_UNITS',
                unitId: unit.id,
                targetUnitId: clickedUnit.id,
              });
              return;
            }
          }

          // Clicking the selected unit's own tile: open action menu if it can capture/attack/unload in place, otherwise deselect
          if (coord.x === unit.x && coord.y === unit.y) {
            const enemies = getAttackableEnemyUnits(game, unit, coord);
            const gates = getAttackableEnemyGates(game, unit, coord);
            const canCap =
              UNIT_DEFS[unit.type].canCapture &&
              TERRAIN_DEFS[clickedTile.terrain].capturable &&
              clickedTile.owner !== unit.owner;
            const hasUnload = (unit.cargo ?? []).some(
              (c) => getUnloadableTiles(game, unit, coord, c).length > 0
            );
            if (enemies.length === 0 && gates.length === 0 && !canCap && !hasUnload) {
              set({ selectedUnitId: null, reachable: null, pendingMoveTo: null, unloadCargoId: null });
            } else {
              set({ pendingMoveTo: coord });
            }
            return;
          }

          // Clicking a reachable destination tile stages the move
          const isDest = reachable.destinations.some(
            (d) => d.x === coord.x && d.y === coord.y
          );
          if (isDest) {
            const enemies = getAttackableEnemyUnits(game, unit, coord);
            const gates = getAttackableEnemyGates(game, unit, coord);
            const canCap =
              UNIT_DEFS[unit.type].canCapture &&
              TERRAIN_DEFS[clickedTile.terrain].capturable &&
              clickedTile.owner !== unit.owner;
            const hasUnload = (unit.cargo ?? []).some(
              (c) => getUnloadableTiles(game, unit, coord, c).length > 0
            );

            const heals = getHealableAllies(game, unit, coord);
            const hasTandemDismount =
              Boolean(unit.tandemPartnerHeroId) &&
              getDismountableTiles(game, unit, coord).length > 0;
            // If no actions are available at destination, wait immediately for snappy feel
            if (
              enemies.length === 0 &&
              gates.length === 0 &&
              heals.length === 0 &&
              !canCap &&
              !hasUnload &&
              !hasTandemDismount
            ) {
              dispatch({ type: 'MOVE_AND_WAIT', unitId: unit.id, to: coord });
            } else {
              // Walk smoothly to the staged destination so every unit animates along its path
              const path = reconstructPath(reachable, coord);
              const now = performance.now();
              const stepMs = 82;
              let stagedAnim: MoveAnim | null = null;
              if (path && path.length >= 2) {
                stagedAnim = {
                  unitId: unit.id,
                  path,
                  startedAt: now,
                  stepMs,
                };
                playMoveSfx(UNIT_DEFS[unit.type].moveType, path.length - 1);
                const totalDuration = (path.length - 1) * stepMs + 45;
                if (typeof window !== 'undefined') {
                  window.setTimeout(() => {
                    if (get().activeMoveAnim?.startedAt === now) {
                      set({ activeMoveAnim: null });
                    }
                  }, totalDuration);
                }
              }
              set({ pendingMoveTo: coord, activeMoveAnim: stagedAnim });
            }
            advanceTutorialAfterTile();
            return;
          }
        }
      }

      // 3. Select an unacted friendly unit
      if (clickedUnit && clickedUnit.owner === game.activeRealm && !clickedUnit.acted) {
        playSelectSfx();
        const reach = computeReachableTiles(game, clickedUnit);
        set({
          selectedUnitId: clickedUnit.id,
          inspectedEnemyId: null,
          reachable: reach,
          pendingMoveTo: null,
          unloadCargoId: null,
          recruitBarracks: null,
        });
        advanceTutorialAfterTile();
        return;
      }

      // 3b. Click an enemy unit to inspect its movement range (amber) & attack radius (crimson)
      if (clickedUnit && clickedUnit.owner !== game.activeRealm) {
        const currentInspected = get().inspectedEnemyId;
        set({
          selectedUnitId: null,
          inspectedEnemyId: currentInspected === clickedUnit.id ? null : clickedUnit.id,
          reachable: null,
          pendingMoveTo: null,
          unloadCargoId: null,
          recruitBarracks: null,
        });
        return;
      }

      // 4. Open recruitment menu if clicking an empty allied Barracks, Aerie, or Harbor
      if (
        !clickedUnit &&
        TERRAIN_DEFS[clickedTile.terrain].recruitsDomain &&
        clickedTile.owner === game.activeRealm
      ) {
        set({
          selectedUnitId: null,
          inspectedEnemyId: null,
          reachable: null,
          pendingMoveTo: null,
          unloadCargoId: null,
          recruitBarracks: coord,
        });
        advanceTutorialAfterTile();
        return;
      }

      // 5. Deselect
      set({
        selectedUnitId: null,
        inspectedEnemyId: null,
        reachable: null,
        pendingMoveTo: null,
        recruitBarracks: null,
      });
    },

    confirmWait: () => {
      const st = get();
      if (st.activeTutorialId) {
        const lesson = getTutorialLessonById(st.activeTutorialId);
        const step = lesson?.steps[st.tutorialStepIndex];
        if (!step || step.action.type !== 'confirm_wait') return;
      }
      const { selectedUnitId, pendingMoveTo } = st;
      if (!selectedUnitId || !pendingMoveTo) return;
      dispatch({ type: 'MOVE_AND_WAIT', unitId: selectedUnitId, to: pendingMoveTo });
      if (st.activeTutorialId) {
        const lesson = getTutorialLessonById(st.activeTutorialId)!;
        const nextIdx = st.tutorialStepIndex + 1;
        if (nextIdx >= lesson.steps.length) {
          set((s) => ({
            tutorialStepIndex: nextIdx,
            game: { ...s.game, winner: 'solaria', winReason: `${lesson.title} Complete!` },
            dialogueQueue: [...s.dialogueQueue, ...lesson.outroDialogue],
          }));
        } else {
          set({ tutorialStepIndex: nextIdx });
        }
      }
    },

    confirmCapture: () => {
      const st = get();
      const lesson = st.activeTutorialId ? getTutorialLessonById(st.activeTutorialId) : undefined;
      if (lesson) {
        const step = lesson.steps[st.tutorialStepIndex];
        if (!step || step.action.type !== 'confirm_capture') return;
      }
      const { selectedUnitId, pendingMoveTo } = st;
      if (!selectedUnitId || !pendingMoveTo) return;
      dispatch({ type: 'MOVE_AND_CAPTURE', unitId: selectedUnitId, to: pendingMoveTo });
      if (lesson) {
        const nextIdx = st.tutorialStepIndex + 1;
        if (nextIdx >= lesson.steps.length) {
          set((s) => ({
            tutorialStepIndex: nextIdx,
            game: { ...s.game, winner: 'solaria', winReason: `${lesson.title} Complete!` },
            dialogueQueue: [...s.dialogueQueue, ...lesson.outroDialogue],
          }));
        } else {
          set({ tutorialStepIndex: nextIdx });
        }
      }
    },

    confirmHealAlly: (targetUnitId) => {
      const { selectedUnitId, pendingMoveTo } = get();
      if (!selectedUnitId || !pendingMoveTo) return;
      dispatch({
        type: 'MOVE_AND_HEAL',
        unitId: selectedUnitId,
        to: pendingMoveTo,
        targetUnitId,
      });
    },

    confirmAttackUnit: (targetUnitId) => {
      const st = get();
      const lesson = st.activeTutorialId ? getTutorialLessonById(st.activeTutorialId) : undefined;
      if (lesson) {
        const step = lesson.steps[st.tutorialStepIndex];
        if (
          !step ||
          step.action.type !== 'confirm_attack' ||
          step.action.targetUnitId !== targetUnitId
        ) {
          return;
        }
      }
      const { selectedUnitId, pendingMoveTo } = st;
      if (!selectedUnitId || !pendingMoveTo) return;
      dispatch({
        type: 'MOVE_AND_ATTACK',
        unitId: selectedUnitId,
        to: pendingMoveTo,
        targetUnitId,
      });
      if (lesson) {
        const nextIdx = st.tutorialStepIndex + 1;
        // Guarantee Valor hits 100% if the next tutorial step teaches Hero Power
        const nextStep = lesson.steps[nextIdx];
        if (nextStep?.action.type === 'hero_power') {
          set((s) => ({
            game: {
              ...s.game,
              players: {
                ...s.game.players,
                solaria: { ...s.game.players.solaria, valor: 100 },
              },
            },
          }));
        }
        if (nextIdx >= lesson.steps.length) {
          set((s) => ({
            tutorialStepIndex: nextIdx,
            game: { ...s.game, winner: 'solaria', winReason: `${lesson.title} Complete!` },
            dialogueQueue: [...s.dialogueQueue, ...lesson.outroDialogue],
          }));
        } else {
          set({ tutorialStepIndex: nextIdx });
        }
      }
    },

    confirmAttackGate: (gateCoord) => {
      const st = get();
      const lesson = st.activeTutorialId ? getTutorialLessonById(st.activeTutorialId) : undefined;
      if (lesson) {
        const step = lesson.steps[st.tutorialStepIndex];
        if (!step || step.action.type !== 'confirm_gate') return;
      }
      const { selectedUnitId, pendingMoveTo } = st;
      if (!selectedUnitId || !pendingMoveTo) return;
      dispatch({
        type: 'MOVE_AND_ATTACK_GATE',
        unitId: selectedUnitId,
        to: pendingMoveTo,
        gateCoord,
      });
      if (lesson) {
        const nextIdx = st.tutorialStepIndex + 1;
        set({ tutorialStepIndex: nextIdx });
      }
    },

    startUnloadCargo: (cargoUnitId) => set({ unloadCargoId: cargoUnitId }),

    startDismountTandem: () => set((s) => ({ dismountingTandem: !s.dismountingTandem })),

    recruitUnit: (unitType) => {
      const st = get();
      const lesson = st.activeTutorialId ? getTutorialLessonById(st.activeTutorialId) : undefined;
      if (lesson) {
        const step = lesson.steps[st.tutorialStepIndex];
        if (!step || step.action.type !== 'recruit_unit' || step.action.unitType !== unitType) {
          return;
        }
      }
      const { recruitBarracks } = st;
      if (!recruitBarracks) return;
      dispatch({ type: 'RECRUIT', barracksCoord: recruitBarracks, unitType });
      if (lesson) {
        set({ tutorialStepIndex: st.tutorialStepIndex + 1 });
      }
    },

    activateHeroPower: () => {
      const st = get();
      const lesson = st.activeTutorialId ? getTutorialLessonById(st.activeTutorialId) : undefined;
      if (lesson) {
        const step = lesson.steps[st.tutorialStepIndex];
        if (!step || step.action.type !== 'hero_power') return;
      }
      const { game, cpuBusy } = st;
      if (cpuBusy || !canActivateHeroPower(game, game.activeRealm)) return;
      dispatch({ type: 'ACTIVATE_HERO_POWER' });
      if (lesson) {
        const nextIdx = st.tutorialStepIndex + 1;
        if (nextIdx >= lesson.steps.length) {
          set((s) => ({
            tutorialStepIndex: nextIdx,
            game: { ...s.game, winner: 'solaria', winReason: `${lesson.title} Complete!` },
            dialogueQueue: [...s.dialogueQueue, ...lesson.outroDialogue],
          }));
        } else {
          set({ tutorialStepIndex: nextIdx });
        }
      }
    },

    resummonHero: () => {
      const { game, cpuBusy } = get();
      if (cpuBusy || !canResummonHero(game, game.activeRealm)) return;
      dispatch({ type: 'RESUMMON_HERO' });
    },

    endTurn: () => {
      const st = get();
      const { game, cpuBusy } = st;
      if (cpuBusy || game.winner) return;
      const lesson = st.activeTutorialId ? getTutorialLessonById(st.activeTutorialId) : undefined;
      if (lesson) {
        const step = lesson.steps[st.tutorialStepIndex];
        if (!step || step.action.type !== 'end_turn') return;
        dispatch({ type: 'END_TURN' });
        set({ cpuBusy: true });
        // Practice squad passively passes turn right back so the scripted lesson stays 100% deterministic
        const nextIdx = st.tutorialStepIndex + 1;
        window.setTimeout(() => {
          dispatch({ type: 'END_TURN' });
          set({ cpuBusy: false, tutorialStepIndex: nextIdx });
        }, 480);
        return;
      }
      const { state: nextState } = dispatch({ type: 'END_TURN' });
      const activePuzzle = st.activePuzzleId ? getPuzzleById(st.activePuzzleId) : undefined;
      if (activePuzzle) {
        if (!nextState.winner && nextState.activeRealm === 'ironhold') {
          set({ cpuBusy: true });
          const script = [...(activePuzzle.enemyTurnScripts?.[nextState.turn] ?? [])];
          let stepIdx = 0;

          const runNextScriptStep = () => {
            const cur = get();
            if (
              cur.activePuzzleId !== activePuzzle.id ||
              cur.game.winner ||
              cur.game.activeRealm !== 'ironhold'
            ) {
              set({ cpuBusy: false });
              return;
            }

            if (stepIdx < script.length) {
              const act = script[stepIdx++];
              let delayMs = 460;
              try {
                dispatch(act);
                const afterStep = get();
                if (afterStep.activeClash) {
                  delayMs = Math.max(680, afterStep.activeClash.durationMs + 220);
                }
              } catch {
                // Unit was defeated or blocked — skip cleanly
                delayMs = 80;
              }
              window.setTimeout(runNextScriptStep, delayMs);
              return;
            }

            // All scripted enemy actions finished — return turn to Solaria
            const endRes = dispatch({ type: 'END_TURN' });
            const after = endRes.state;
            set({
              cpuBusy: false,
              selectedUnitId: null,
              reachable: null,
              pendingMoveTo: null,
              undoSnapshot: null,
              turnBanner: !after.winner
                ? {
                    id: Date.now(),
                    realm: after.activeRealm,
                    text: `Turn ${after.turn} / ${activePuzzle.maxTurns} — Solaria`,
                  }
                : null,
            });
          };

          window.setTimeout(runNextScriptStep, 460);
        }
        return;
      }
      if (!nextState.winner && nextState.players[nextState.activeRealm].isCpu) {
        set({
          cpuBusy: true,
          lastEnemyTurnReplay: { startState: nextState, actions: [] },
        });
        window.setTimeout(stepCpuTurn, 520);
      }
    },

    toggleAuras: () => set((s) => ({ showAuras: !s.showAuras })),

    toggleDangerZone: () => set((s) => ({ showDangerZone: !s.showDangerZone })),

    selectNextReadyUnit: () => {
      const { game, selectedUnitId, cpuBusy } = get();
      if (cpuBusy || game.winner || game.players[game.activeRealm].isCpu) return;
      const ready = game.units.filter((u) => u.owner === game.activeRealm && !u.acted);
      if (ready.length === 0) return;
      const curIdx = selectedUnitId ? ready.findIndex((u) => u.id === selectedUnitId) : -1;
      const next = ready[(curIdx + 1) % ready.length];
      const reach = computeReachableTiles(game, next);
      set((s) => ({
        selectedUnitId: next.id,
        inspectedEnemyId: null,
        reachable: reach,
        pendingMoveTo: null,
        unloadCargoId: null,
        recruitBarracks: null,
        focusCoord: { x: next.x, y: next.y },
        focusSeq: s.focusSeq + 1,
      }));
    },

    undoLastMove: () => {
      const snap = get().undoSnapshot;
      if (!snap || get().cpuBusy || get().activeChallengeFlags?.ironman) return;
      set({
        game: snap.game,
        missionStats: snap.missionStats,
        firedTriggerIds: snap.firedTriggerIds,
        undoSnapshot: null,
        selectedUnitId: null,
        reachable: null,
        pendingMoveTo: null,
        unloadCargoId: null,
        recruitBarracks: null,
        activeMoveAnim: null,
      });
    },

    toggleSfx: () =>
      set((s) => {
        const next = !s.sfxOn;
        setSfxEnabled(next);
        return { sfxOn: next };
      }),

    toggleBgm: () =>
      set((s) => {
        const next = !s.bgmOn;
        setBgmEnabled(next);
        return { bgmOn: next };
      }),

    cycleCutsceneMode: () =>
      set((s) => ({
        cutsceneMode:
          s.cutsceneMode === 'player'
            ? 'all'
            : s.cutsceneMode === 'all'
              ? 'off'
              : 'player',
      })),

    dismissClash: () => set({ activeClash: null }),

    dismissHeroPowerCutIn: () => set({ heroPowerCutIn: null }),

    stopEnemyReplay: () => {
      if (!get().replayingEnemyTurn) return;
      replayRunId += 1;
      const saved = replaySavedGame;
      replaySavedGame = null;
      set((s) => ({
        replayingEnemyTurn: false,
        game: saved ?? s.game,
        activeClash: null,
        activeMoveAnim: null,
        heroPowerCutIn: null,
      }));
    },

    replayEnemyTurn: () => {
      const st = get();
      if (st.cpuBusy || st.replayingEnemyTurn || !st.lastEnemyTurnReplay) return;
      const { startState, actions } = st.lastEnemyTurnReplay;
      if (actions.length === 0) return;

      const myRun = ++replayRunId;
      replaySavedGame = st.game;

      let simState = startState;
      set({
        replayingEnemyTurn: true,
        game: simState,
        selectedUnitId: null,
        inspectedEnemyId: null,
        reachable: null,
        pendingMoveTo: null,
        activeClash: null,
        activeMoveAnim: null,
      });

      let idx = 0;
      const stepNext = () => {
        if (replayRunId !== myRun || !get().replayingEnemyTurn) return;
        if (idx >= actions.length) {
          const saved = replaySavedGame;
          replaySavedGame = null;
          set((s) => ({
            replayingEnemyTurn: false,
            game: saved ?? s.game,
            activeClash: null,
            activeMoveAnim: null,
            heroPowerCutIn: null,
            toastMessage: 'Enemy turn replay complete.',
          }));
          window.setTimeout(() => {
            if (get().toastMessage === 'Enemy turn replay complete.') {
              set({ toastMessage: null });
            }
          }, 1600);
          return;
        }

        const act = actions[idx++];
        const prev = simState;
        const res = executeAction(prev, act);
        simState = res.state;
        const now = performance.now();
        const fx = eventsToFx(simState, res.events);
        const clash = buildCombatClashAndSfx(prev, simState, res.events, get().mapId);
        const focus = getEventFocusCoord(simState, res.events);
        const moveEv = res.events.find((e) => e.type === 'move');
        let nextMoveAnim: MoveAnim | null = null;
        if (moveEv && moveEv.type === 'move' && moveEv.path.length >= 2) {
          nextMoveAnim = {
            unitId: moveEv.unitId,
            path: moveEv.path,
            startedAt: now,
            stepMs: 95,
          };
        }

        set((s) => ({
          game: simState,
          fxList: [...s.fxList.filter((f) => now - f.createdAt < 1200), ...fx],
          activeClash: clash,
          activeMoveAnim: nextMoveAnim,
          focusCoord: focus ?? s.focusCoord,
          focusSeq: focus ? s.focusSeq + 1 : s.focusSeq,
        }));

        const waitMs = clash
          ? 980
          : nextMoveAnim
            ? Math.max(460, nextMoveAnim.path.length * 100 + 180)
            : 440;
        window.setTimeout(stepNext, waitMs);
      };

      window.setTimeout(stepNext, 260);
    },

    selectMap: (mapId) => {
      const entry = MAP_REGISTRY[mapId];
      const nextGame = entry.create(undefined, true, entry.defaultHero, entry.defaultEnemyHero);
      const hero = nextGame.units.find((u) => u.owner === 'solaria' && u.heroId !== undefined);
      set((s) => ({
        mapId,
        solariaHeroId: entry.defaultHero,
        ironholdHeroId: entry.defaultEnemyHero,
        game: nextGame,
        selectedUnitId: null,
        reachable: null,
        pendingMoveTo: null,
        unloadCargoId: null,
        hoveredTile: null,
        recruitBarracks: null,
        cpuBusy: false,
        fxList: [],
        activeClash: null,
        focusCoord: hero ? { x: hero.x, y: hero.y } : { x: 0, y: 0 },
        focusSeq: s.focusSeq + 1,
      }));
    },

    selectHero: (heroId) => {
      const { mapId, ironholdHeroId } = get();
      const nextGame = MAP_REGISTRY[mapId].create(undefined, true, heroId, ironholdHeroId);
      const hero = nextGame.units.find((u) => u.owner === 'solaria' && u.heroId !== undefined);
      set((s) => ({
        solariaHeroId: heroId,
        game: nextGame,
        selectedUnitId: null,
        reachable: null,
        pendingMoveTo: null,
        unloadCargoId: null,
        hoveredTile: null,
        recruitBarracks: null,
        cpuBusy: false,
        fxList: [],
        activeClash: null,
        focusCoord: hero ? { x: hero.x, y: hero.y } : { x: 0, y: 0 },
        focusSeq: s.focusSeq + 1,
      }));
    },

    startSkirmish: ({
      mapId,
      solariaHeroId,
      ironholdHeroId,
      cpuDifficulty,
      isHotseat = false,
      modifiers,
    }) => {
      const nextGame = applyMatchModifiers(
        MAP_REGISTRY[mapId].create(
          Date.now() & 0x7fffffff,
          !isHotseat,
          solariaHeroId,
          ironholdHeroId
        ),
        modifiers
      );
      const hero = nextGame.units.find((u) => u.owner === 'solaria' && u.heroId !== undefined);
      set((s) => ({
        screen: 'battle',
        activeMissionId: null,
        activeTutorialId: null,
        activePuzzleId: null,
        activeChallengeFlags: null,
        citadelDefenseWave: null,
        spriteLabMode: false,
        firedTriggerIds: [],
        missionStats: { enemiesDefeated: 0, alliesLost: 0 },
        dialogueQueue: [],
        lastGrade: null,
        mapId,
        solariaHeroId,
        ironholdHeroId,
        cpuDifficulty,
        game: nextGame,
        selectedUnitId: null,
        reachable: null,
        pendingMoveTo: null,
        unloadCargoId: null,
        hoveredTile: null,
        recruitBarracks: null,
        cpuBusy: false,
        fxList: [],
        activeClash: null,
        activeMoveAnim: null,
        undoSnapshot: null,
        focusCoord: hero ? { x: hero.x, y: hero.y } : { x: 0, y: 0 },
        focusSeq: s.focusSeq + 1,
      }));
    },

    returnToTitle: () =>
      set({
        screen: 'title',
        realmReturnTarget: null,
        activeTutorialId: null,
        activePuzzleId: null,
        spriteLabMode: false,
        tutorialStepIndex: 0,
        selectedUnitId: null,
        inspectedEnemyId: null,
        reachable: null,
        pendingMoveTo: null,
        unloadCargoId: null,
        recruitBarracks: null,
        dialogueQueue: [],
        cpuBusy: false,
      }),

    resetBattle: () => {
      const { activeMissionId, activePuzzleId, mapId, solariaHeroId, ironholdHeroId, game } = get();
      if (activePuzzleId) {
        get().startPuzzle(activePuzzleId);
        return;
      }
      const activeMission = activeMissionId ? getMissionById(activeMissionId) : undefined;
      if (activeMission) {
        get().startMission(activeMission);
        return;
      }
      const nextGame = applyMatchModifiers(
        MAP_REGISTRY[mapId].create(
          undefined,
          game.players.ironhold.isCpu,
          solariaHeroId,
          ironholdHeroId
        ),
        game.modifiers
      );
      const hero = nextGame.units.find((u) => u.owner === 'solaria' && u.heroId !== undefined);
      set((s) => ({
        firedTriggerIds: [],
        missionStats: { enemiesDefeated: 0, alliesLost: 0 },
        dialogueQueue: [],
        lastGrade: null,
        game: nextGame,
        selectedUnitId: null,
        reachable: null,
        pendingMoveTo: null,
        unloadCargoId: null,
        hoveredTile: null,
        recruitBarracks: null,
        cpuBusy: false,
        fxList: [],
        activeClash: null,
        focusCoord: hero ? { x: hero.x, y: hero.y } : { x: 0, y: 0 },
        focusSeq: s.focusSeq + 1,
      }));
    },
  };
});
