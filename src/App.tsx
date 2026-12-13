import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { isSageModeEligible, type SageRecommendation } from '@/ai/sageTypes';
import {
  BATTLE_TRACKS,
  getBgmVolume,
  getDefaultBattleTrackForMap,
  setBgmTrack,
  setBgmVolume,
  TRACK_TITLES,
  unlockBgmAudio,
  type BgmTrack,
} from '@/audio/bgm';
import { ALL_CAMPAIGN_MISSIONS, getMissionById } from '@/data/campaign';
import { WEATHER_INFO } from '@/engine/visibility';
import { HERO_DEFS } from '@/data/heroes';
import { MAP_REGISTRY } from '@/data/maps';
import { getPuzzleById, PUZZLE_TRIALS } from '@/data/puzzles';
import { getTutorialLessonById } from '@/data/tutorial';
import { MAX_GATE_HP, TERRAIN_DEFS } from '@/data/terrain';
import { RECRUITABLE_BY_DOMAIN, UNIT_DEFS } from '@/data/units';
import { getObjectiveProgressLabel } from '@/engine/campaign';
import {
  computeCombatPreview,
  computeGateDamage,
  displayedHp,
  isPursuitActive,
  getAttackableEnemyGates,
  getAttackableEnemyUnits,
  getHealableAllies,
} from '@/engine/combat';
import {
  canActivateHeroPower,
  getActiveBondAt,
  getCombatModifiers,
  getCoveringHeroes,
  getShrineBonuses,
  hasSisterResonance,
} from '@/engine/heroes';
import {
  getDismountableTiles,
  getUnloadableTiles,
  getUnitAt,
} from '@/engine/pathfinding';
import {
  centerCameraOnTile,
  clampCamera,
  fitMapCamera,
  screenToTile,
  zoomCameraAtPoint,
  type Camera,
} from '@/renderer/camera';
import { minimapPointToTile, renderMinimap } from '@/renderer/minimap';
import { useGameStore } from '@/store/gameStore';

type BattleRenderer = typeof import('@/renderer/pixelRenderer').renderBattleCanvas;
import { CharacterPortrait } from '@/ui/CharacterPortrait';
import { DialogueOverlay } from '@/ui/DialogueOverlay';
import {
  getLocalizedBattleLog,
  getLocalizedDifficultyName,
  getLocalizedHeroPower,
  getLocalizedMission,
  getLocalizedPuzzle,
  getLocalizedRealmName,
  getLocalizedTerrainDescription,
  getLocalizedTerrainName,
  getLocalizedTutorialLesson,
  getLocalizedUnitDescription,
  getLocalizedUnitName,
  useI18n,
} from '@/i18n';
import { CombatCutsceneOverlay } from '@/ui/CombatCutsceneOverlay';
import { HeroPowerCutIn } from '@/ui/HeroPowerCutIn';
import { RecruitModal } from '@/ui/RecruitModal';
import { SettingsModal } from '@/ui/SettingsModal';
import { SpriteLabBar } from '@/ui/SpriteLabBar';
import { TitleScreen } from '@/ui/TitleScreen';
import { TutorialCoachBar } from '@/ui/TutorialCoachBar';
import { VictoryRankModal } from '@/ui/VictoryRankModal';

// Hub-only surfaces — deferred so the Title Screen cold path stays lean.
// Battle action overlays stay eager: wrapping them in the battle Suspense caused
// full-screen flicker the first time a cutscene/recruit/victory UI mounted.
const RealmMapScreen = lazy(() =>
  import('@/ui/RealmMapScreen').then((m) => ({ default: m.RealmMapScreen }))
);
const CodexModal = lazy(() => import('@/ui/CodexModal').then((m) => ({ default: m.CodexModal })));
const WarRoomModal = lazy(() =>
  import('@/ui/WarRoomModal').then((m) => ({ default: m.WarRoomModal }))
);
const PuzzleModal = lazy(() =>
  import('@/ui/PuzzleModal').then((m) => ({ default: m.PuzzleModal }))
);
const ChroniclesApp = lazy(() =>
  import('@/ui/chronicles/ChroniclesApp').then((m) => ({ default: m.ChroniclesApp }))
);

const MINI_W = 284;
const MINI_H = 160;
const DRAG_THRESHOLD_PX = 6;

export function App() {
  const stageWrapRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const minimapRef = useRef<HTMLCanvasElement | null>(null);
  const viewSizeRef = useRef<{ w: number; h: number }>({ w: 816, h: 560 });

  const cameraRef = useRef<Camera>({ x: 0, y: 0, zoom: 1 });
  const cameraTargetRef = useRef<Camera | null>(null);
  const renderBattleCanvasRef = useRef<BattleRenderer | null>(null);
  const keysPressedRef = useRef<Set<string>>(new Set());
  const dragRef = useRef<{
    active: boolean;
    moved: boolean;
    startScreenX: number;
    startScreenY: number;
    startCamX: number;
    startCamY: number;
  }>({
    active: false,
    moved: false,
    startScreenX: 0,
    startScreenY: 0,
    startCamX: 0,
    startCamY: 0,
  });
  const miniDragRef = useRef(false);
  const touchRef = useRef<{
    mode: 'none' | 'pan' | 'pinch';
    moved: boolean;
    startX: number;
    startY: number;
    startCamX: number;
    startCamY: number;
    pinchStartDist: number;
    pinchStartZoom: number;
  }>({
    mode: 'none',
    moved: false,
    startX: 0,
    startY: 0,
    startCamX: 0,
    startCamY: 0,
    pinchStartDist: 1,
    pinchStartZoom: 1,
  });
  const [zoomPct, setZoomPct] = useState(100);
  const [warRoomOpen, setWarRoomOpen] = useState(false);
  const [chroniclesOpen, setChroniclesOpen] = useState(false);
  const [puzzlesOpen, setPuzzlesOpen] = useState(false);
  const puzzleOriginRef = useRef<'title' | 'realm'>('title');
  const battleOriginRef = useRef<'title' | 'realm'>('realm');
  const [puzzleHintOpen, setPuzzleHintOpen] = useState(false);
  const [codexOpen, setCodexOpen] = useState(false);
  const { lang, t } = useI18n();
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [battleDevMenuOpen, setBattleDevMenuOpen] = useState(false);
  const [sageAdvice, setSageAdvice] = useState<SageRecommendation | null>(null);
  const sageAdviceRef = useRef<SageRecommendation | null>(null);
  useEffect(() => {
    sageAdviceRef.current = sageAdvice;
  }, [sageAdvice]);
  const [confirmEndTurnOpen, setConfirmEndTurnOpen] = useState(false);
  const [confirmLeaveOpen, setConfirmLeaveOpen] = useState(false);
  const [controlsOpen, setControlsOpen] = useState(false);
  const longPressTimerRef = useRef<number | null>(null);
  const longPressFiredRef = useRef(false);
  const [customBattleTrackIdx, setCustomBattleTrackIdx] = useState<number | null>(null);
  const [bgmVolPct, setBgmVolPct] = useState<number>(() => Math.round(getBgmVolume() * 100));

  const {
    screen,
    realmReturnTarget,
    activeMissionId,
    activeTutorialId,
    activePuzzleId,
    spriteLabMode,
    tutorialStepIndex,
    dialogueQueue,
    lastGrade,
    activeProfileId,
    profileSummaries,
    campaignProgress,
    quicksave,
    toastMessage,
    activeChallengeFlags,
    citadelDefenseWave,
    citadelDefenseNextWaveTurn,
    pendingDefenseBoons,
    devMode,
    mapId,
    solariaHeroId,
    ironholdHeroId,
    cpuDifficulty,
    game,
    selectedUnitId,
    inspectedEnemyId,
    pendingMoveTo,
    unloadCargoId,
    dismountingTandem,
    hoveredTile,
    recruitBarracks,
    showAuras,
    showDangerZone,
    sfxOn,
    bgmOn,
    cutsceneMode,
    enemyTurnSpeed,
    activeClash,
    undoSnapshot,
    turnBanner,
    heroPowerCutIn,
    cpuBusy,
    replayingEnemyTurn,
    lastEnemyTurnReplay,
    focusCoord,
    focusSeq,
    hydratePersistence,
    switchProfile,
    resetProfile,
    updateProfileMeta,
    chooseCampaignBranch,
    markSupportSceneRead,
    markMapInterludeSeen,
    devMarkMissionCleared,
    devResetSeenInterludes,
    toggleDevMode,
    devCompleteCurrentBattle,
    devUnlockActiveMissionSecrets,
    equipRelic,
    startMission,
    startCitadelDefense,
    pickDefenseBoon,
    startTutorial,
    startPuzzle,
    startSpriteLab,
    enterRealmMap,
    returnToRealmMap,
    returnToTitle,
    dismissDialogue,
    quicksaveBattle,
    resumeQuicksave,
    clickTile,
    hoverTile,
    inspectTileAt,
    toggleEnemyTurnSpeed,
    cancelSelection,
    confirmWait,
    confirmCapture,
    confirmHealAlly,
    confirmAttackUnit,
    confirmAttackGate,
    startUnloadCargo,
    startDismountTandem,
    recruitUnit,
    activateHeroPower,
    endTurn,
    toggleAuras,
    toggleDangerZone,
    selectNextReadyUnit,
    undoLastMove,
    toggleSfx,
    toggleBgm,
    cycleCutsceneMode,
    dismissClash,
    dismissHeroPowerCutIn,
    replayEnemyTurn,
    stopEnemyReplay,
    startSkirmish,
    resetBattle,
  } = useGameStore();

  // Hydrate IndexedDB campaign progress & quicksave on startup
  useEffect(() => {
    void hydratePersistence();
  }, [hydratePersistence]);

  // Auto-clear Sage recommendation once the player executes a move or turn changes
  useEffect(() => {
    setSageAdvice(null);
  }, [game.log.length, game.turn, game.activeRealm, activeMissionId]);

  // Unlock WebAudio BGM on first user gesture
  useEffect(() => {
    const unlock = () => {
      unlockBgmAudio();
    };
    window.addEventListener('pointerdown', unlock, { once: true });
    window.addEventListener('keydown', unlock, { once: true });
    return () => {
      window.removeEventListener('pointerdown', unlock);
      window.removeEventListener('keydown', unlock);
    };
  }, []);

  // Reset manual track override when switching maps
  useEffect(() => {
    setCustomBattleTrackIdx(null);
  }, [mapId]);

  // Automatically switch BGM track based on screen, Campaign Act/Map & turn state
  const activePowerOn = game.players[game.activeRealm].heroPowerActive;
  const defaultMapTrack: BgmTrack = getDefaultBattleTrackForMap(mapId);
  const currentBattleTrack: BgmTrack =
    customBattleTrackIdx !== null ? BATTLE_TRACKS[customBattleTrackIdx] : defaultMapTrack;

  useEffect(() => {
    if (!bgmOn) {
      setBgmTrack(null);
      return;
    }
    if (screen === 'title') {
      setBgmTrack('title_screen');
    } else if (screen === 'realm_map') {
      setBgmTrack('realm_map');
    } else if (activePowerOn) {
      setBgmTrack('hero_power');
    } else if (game.activeRealm === 'solaria') {
      setBgmTrack(currentBattleTrack);
    } else {
      setBgmTrack('ironhold_turn');
    }
  }, [screen, game.activeRealm, activePowerOn, bgmOn, currentBattleTrack]);

  function cycleBattleSong() {
    const curIdx =
      customBattleTrackIdx !== null
        ? customBattleTrackIdx
        : Math.max(0, BATTLE_TRACKS.indexOf(defaultMapTrack));
    setCustomBattleTrackIdx((curIdx + 1) % BATTLE_TRACKS.length);
  }

  // Lazy-load the heavy HD-2D battle renderer only when entering a battle.
  useEffect(() => {
    if (screen !== 'battle') return;
    let cancelled = false;
    void import('@/renderer/pixelRenderer').then((m) => {
      if (!cancelled) renderBattleCanvasRef.current = m.renderBattleCanvas;
    });
    return () => {
      cancelled = true;
    };
  }, [screen]);

  // Dynamically size battle canvas to fill exact available viewport height (zero page scroll)
  useEffect(() => {
    if (screen !== 'battle') return;
    const wrap = stageWrapRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !canvas) return;

    const syncSize = () => {
      const rect = wrap.getBoundingClientRect();
      const w = Math.max(320, Math.floor(rect.width));
      const h = Math.max(240, Math.floor(rect.height));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
      viewSizeRef.current = { w, h };
      const g = useGameStore.getState().game;
      cameraRef.current = clampCamera(cameraRef.current, g.width, g.height, w, h);
    };

    syncSize();
    const ro = new ResizeObserver(syncSize);
    ro.observe(wrap);
    return () => ro.disconnect();
  }, [screen]);

  // Fit or center camera whenever entering a battle or switching maps
  useEffect(() => {
    if (screen !== 'battle') return;
    const g = useGameStore.getState().game;
    const { w, h } = viewSizeRef.current;
    const isLargeMap = g.width * 48 > w || g.height * 48 > h;
    if (isLargeMap) {
      const hero =
        g.units.find((u) => u.owner === 'solaria' && u.heroId !== undefined) ?? {
          x: 2,
          y: Math.floor(g.height / 2),
        };
      cameraRef.current = centerCameraOnTile(
        { x: 0, y: 0, zoom: 0.9 },
        hero,
        g.width,
        g.height,
        w,
        h
      );
    } else {
      cameraRef.current = fitMapCamera(g.width, g.height, w, h);
    }
    cameraTargetRef.current = null;
    setZoomPct(Math.round(cameraRef.current.zoom * 100));
  }, [screen, mapId, activeMissionId, activeTutorialId]);

  // Smoothly glide camera to focusCoord (CPU actions / battle events)
  useEffect(() => {
    if (screen !== 'battle' || !focusCoord) return;
    const g = useGameStore.getState().game;
    const { w, h } = viewSizeRef.current;
    cameraTargetRef.current = centerCameraOnTile(
      cameraRef.current,
      focusCoord,
      g.width,
      g.height,
      w,
      h
    );
  }, [screen, focusCoord, focusSeq]);

  // 60fps animation loop when on battle screen
  useEffect(() => {
    if (screen !== 'battle') return;
    let rafId = 0;
    let lastTime = performance.now();

    const loop = (timeMs: number) => {
      const dt = Math.min(0.05, (timeMs - lastTime) / 1000);
      lastTime = timeMs;

      const store = useGameStore.getState();
      const { w: vw, h: vh } = viewSizeRef.current;
      const keys = keysPressedRef.current;

      let dx = 0;
      let dy = 0;
      if (store.dialogueQueue.length === 0) {
        if (keys.has('arrowleft') || keys.has('a')) dx -= 1;
        if (keys.has('arrowright') || keys.has('d')) dx += 1;
        if (keys.has('arrowup') || keys.has('w')) dy -= 1;
        if (keys.has('arrowdown') || keys.has('s')) dy += 1;
      }

      if (dx !== 0 || dy !== 0) {
        cameraTargetRef.current = null;
        const panSpeed = (460 / cameraRef.current.zoom) * dt;
        cameraRef.current = clampCamera(
          {
            ...cameraRef.current,
            x: cameraRef.current.x + dx * panSpeed,
            y: cameraRef.current.y + dy * panSpeed,
          },
          store.game.width,
          store.game.height,
          vw,
          vh
        );
      } else if (cameraTargetRef.current) {
        const tgt = cameraTargetRef.current;
        const alpha = 1 - Math.exp(-10 * dt);
        const nx = cameraRef.current.x + (tgt.x - cameraRef.current.x) * alpha;
        const ny = cameraRef.current.y + (tgt.y - cameraRef.current.y) * alpha;
        if (Math.hypot(tgt.x - nx, tgt.y - ny) < 0.8) {
          cameraRef.current = { ...cameraRef.current, x: tgt.x, y: tgt.y };
          cameraTargetRef.current = null;
        } else {
          cameraRef.current = { ...cameraRef.current, x: nx, y: ny };
        }
      }

      const canvas = canvasRef.current;
      const renderBattle = renderBattleCanvasRef.current;
      if (canvas && renderBattle) {
        const ctx = canvas.getContext('2d');
        if (ctx) {
          renderBattle(ctx, {
            game: store.game,
            mapId: store.mapId,
            camera: cameraRef.current,
            viewWidth: vw,
            viewHeight: vh,
            selectedUnitId: store.selectedUnitId,
            inspectedEnemyId: store.inspectedEnemyId,
            tutorialTargetCoord: (() => {
              if (!store.activeTutorialId || store.dialogueQueue.length > 0) return null;
              const l = getTutorialLessonById(store.activeTutorialId);
              const s = l?.steps[store.tutorialStepIndex];
              return s?.action.type === 'click_tile' ? s.action.coord : null;
            })(),
            sageHighlight: sageAdviceRef.current
              ? {
                  fromTile: sageAdviceRef.current.fromTile,
                  toTile: sageAdviceRef.current.toTile,
                  targetTile: sageAdviceRef.current.targetTile,
                  kind: sageAdviceRef.current.kind,
                }
              : null,
            reachable: store.reachable,
            pendingMoveTo: store.pendingMoveTo,
            unloadCargoId: store.unloadCargoId,
            dismountingTandem: store.dismountingTandem,
            clueTile: (() => {
              if (!store.activeMissionId) return null;
              const m = getMissionById(store.activeMissionId);
              if (!m) return null;
              const secretTrig = m.triggers.find((tr) =>
                tr.effects.some((ef) => ef.type === 'unlock_secret')
              );
              if (secretTrig) {
                if (store.firedTriggerIds.includes(secretTrig.id)) return null;
                const cond = secretTrig.condition;
                if (cond.type === 'unit_destroyed') {
                  if (cond.maxTurn !== undefined && store.game.turn > cond.maxTurn) {
                    return null;
                  }
                  const target = store.game.units.find((u) => u.id === cond.unitId);
                  return target ? { x: target.x, y: target.y } : null;
                }
              }
              return m.clueTile ?? null;
            })(),
            hoveredTile: store.hoveredTile,
            showAuras: store.showAuras,
            showDangerZone: store.showDangerZone,
            moveAnim: store.activeMoveAnim,
            fxList: store.fxList,
            activeClash: store.activeClash,
            timeMs,
            dtSec: dt,
          });
        }
      }

      const mini = minimapRef.current;
      if (mini) {
        const mctx = mini.getContext('2d');
        if (mctx) {
          renderMinimap(
            mctx,
            store.game,
            cameraRef.current,
            vw,
            vh,
            MINI_W,
            MINI_H
          );
        }
      }

      rafId = requestAnimationFrame(loop);
    };
    rafId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(rafId);
  }, [screen]);

  // Keyboard shortcuts
  useEffect(() => {
    if (screen !== 'battle') return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (useGameStore.getState().dialogueQueue.length > 0) return;
      const k = e.key.toLowerCase();
      if (e.ctrlKey && e.shiftKey && k === 'd') {
        e.preventDefault();
        toggleDevMode();
        return;
      }
      if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', 'w', 'a', 's', 'd'].includes(k)) {
        keysPressedRef.current.add(k);
        if (k.startsWith('arrow')) e.preventDefault();
      }
      if (e.key === 'Escape') {
        setConfirmEndTurnOpen(false);
        cancelSelection();
      }
      if (e.key === 'Tab') {
        e.preventDefault();
        selectNextReadyUnit();
      }
      if (e.key === 'Enter' && pendingMoveTo) confirmWait();
      if ((e.ctrlKey || e.metaKey) && k === 'z') {
        e.preventDefault();
        undoLastMove();
      }
    };
    const onKeyUp = (e: KeyboardEvent) => {
      keysPressedRef.current.delete(e.key.toLowerCase());
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, [screen, cancelSelection, confirmWait, selectNextReadyUnit, undoLastMove, pendingMoveTo]);

  // --- STANDALONE MODE: SHINING CHRONICLES (v10.0 Hero-Squad Tactical RPG) ---
  if (chroniclesOpen) {
    return (
      <Suspense fallback={null}>
        <ChroniclesApp
          profileId={activeProfileId}
          onExitToTitle={() => setChroniclesOpen(false)}
        />
      </Suspense>
    );
  }

  // --- SCREEN 0: MEDIEVAL TITLE SCREEN ---
  if (screen === 'title') {
    return (
      <>
        <TitleScreen
          bgmOn={bgmOn}
          activeProfileId={activeProfileId}
          profileSummaries={profileSummaries}
          campaignProgress={campaignProgress}
          quicksave={quicksave}
          onSwitchProfile={(pid) => void switchProfile(pid)}
          onResetProfile={(pid) => void resetProfile(pid)}
          onUpdateProfile={(pid, c) => void updateProfileMeta(pid, c)}
          onReloadSaves={() => void hydratePersistence()}
          onToggleBgm={toggleBgm}
          onResumeQuicksave={resumeQuicksave}
          onEnterCampaign={enterRealmMap}
          onEnterChronicles={() => setChroniclesOpen(true)}
          onStartTutorial={() => startTutorial('tut_1')}
          onOpenWarRoom={() => setWarRoomOpen(true)}
          onOpenPuzzles={() => {
            puzzleOriginRef.current = 'title';
            setPuzzlesOpen(true);
          }}
          onOpenCodex={() => setCodexOpen(true)}
          onOpenSpriteLab={startSpriteLab}
        />
        <Suspense fallback={null}>
          {warRoomOpen && (
            <WarRoomModal
              initialMapId={mapId}
              initialSolariaHero={solariaHeroId}
              initialIronholdHero={ironholdHeroId}
              initialDifficulty={cpuDifficulty}
              bestDefenseWave={campaignProgress.bestDefenseWave}
              bestDefenseWaves={campaignProgress.bestDefenseWaves}
              onStartCitadelDefense={(heroId, diff, fortId) => {
                battleOriginRef.current = 'title';
                setWarRoomOpen(false);
                startCitadelDefense(heroId, diff, fortId);
              }}
              onLaunch={(cfg) => {
                battleOriginRef.current = 'title';
                setWarRoomOpen(false);
                startSkirmish(cfg);
              }}
              onClose={() => setWarRoomOpen(false)}
            />
          )}
          {puzzlesOpen && (
            <PuzzleModal
              solvedPuzzles={campaignProgress.solvedPuzzles ?? []}
              onStartPuzzle={(pid) => {
                setPuzzleHintOpen(false);
                startPuzzle(pid);
              }}
              onClose={() => setPuzzlesOpen(false)}
            />
          )}
          {codexOpen && (
            <CodexModal
              progress={campaignProgress}
              onClose={() => setCodexOpen(false)}
            />
          )}
        </Suspense>
      </>
    );
  }

  // --- SCREEN 1: CAMPAIGN REALM MAP HUB ---
  if (screen === 'realm_map') {
    return (
      <Suspense fallback={<div className="app-loading-shell" aria-busy="true" />}>
        <RealmMapScreen
          returnTarget={realmReturnTarget}
          activeProfileId={activeProfileId}
          profileSummaries={profileSummaries}
          progress={campaignProgress}
          quicksave={quicksave}
          onSwitchProfile={(pid) => void switchProfile(pid)}
          onResetProfile={(pid) => void resetProfile(pid)}
          onUpdateProfile={(pid, c) => void updateProfileMeta(pid, c)}
          onReloadSaves={() => void hydratePersistence()}
          onStartMission={startMission}
          onQuickLaunchMap={(mid) => {
            const entry = MAP_REGISTRY[mid];
            startSkirmish({
              mapId: mid,
              solariaHeroId: entry.defaultHero,
              ironholdHeroId: entry.defaultEnemyHero,
              cpuDifficulty,
            });
          }}
          onResumeQuicksave={resumeQuicksave}
          onChooseBranch={(b) => void chooseCampaignBranch(b)}
          onOpenWarRoom={() => setWarRoomOpen(true)}
          onOpenPuzzles={() => {
            puzzleOriginRef.current = 'realm';
            setPuzzlesOpen(true);
          }}
          onOpenCodex={() => setCodexOpen(true)}
          onStartTutorial={() => startTutorial('tut_1')}
          onMarkSupportRead={(sid) => void markSupportSceneRead(sid)}
          onMarkInterludeSeen={(iid) => void markMapInterludeSeen(iid)}
          onDevMarkMissionCleared={(mid) => void devMarkMissionCleared(mid)}
          onDevResetSeenInterludes={() => void devResetSeenInterludes()}
          devMode={devMode}
          onToggleDevMode={toggleDevMode}
          onEquipRelic={(rid) => void equipRelic(rid)}
          bgmOn={bgmOn}
          onToggleBgm={toggleBgm}
          onReturnToTitle={returnToTitle}
        />
        {warRoomOpen && (
          <WarRoomModal
            initialMapId={mapId}
            initialSolariaHero={solariaHeroId}
            initialIronholdHero={ironholdHeroId}
            initialDifficulty={cpuDifficulty}
            bestDefenseWave={campaignProgress.bestDefenseWave}
            bestDefenseWaves={campaignProgress.bestDefenseWaves}
            onStartCitadelDefense={(heroId, diff, fortId) => {
              battleOriginRef.current = 'realm';
              setWarRoomOpen(false);
              startCitadelDefense(heroId, diff, fortId);
            }}
            onLaunch={(cfg) => {
              battleOriginRef.current = 'realm';
              setWarRoomOpen(false);
              startSkirmish(cfg);
            }}
            onClose={() => setWarRoomOpen(false)}
          />
        )}
        {puzzlesOpen && (
          <PuzzleModal
            solvedPuzzles={campaignProgress.solvedPuzzles ?? []}
            onStartPuzzle={(pid) => {
              setPuzzleHintOpen(false);
              startPuzzle(pid);
            }}
            onClose={() => setPuzzlesOpen(false)}
          />
        )}
        {codexOpen && (
          <CodexModal
            progress={campaignProgress}
            onClose={() => setCodexOpen(false)}
          />
        )}
      </Suspense>
    );
  }

  // --- SCREEN 2: CLEAN BATTLE SCREEN ---
  function getCanvasCoords(e: React.MouseEvent<HTMLCanvasElement>) {
    const rect = e.currentTarget.getBoundingClientRect();
    const { w, h } = viewSizeRef.current;
    const scaleX = w / rect.width;
    const scaleY = h / rect.height;
    return {
      sx: (e.clientX - rect.left) * scaleX,
      sy: (e.clientY - rect.top) * scaleY,
    };
  }

  function handleCanvasMouseDown(e: React.MouseEvent<HTMLCanvasElement>) {
    if (dialogueQueue.length > 0) return;
    const { sx, sy } = getCanvasCoords(e);
    dragRef.current = {
      active: true,
      moved: false,
      startScreenX: sx,
      startScreenY: sy,
      startCamX: cameraRef.current.x,
      startCamY: cameraRef.current.y,
    };
  }

  function handleCanvasMouseMove(e: React.MouseEvent<HTMLCanvasElement>) {
    const { sx, sy } = getCanvasCoords(e);
    const { w, h } = viewSizeRef.current;
    const drag = dragRef.current;

    if (drag.active) {
      const dist = Math.hypot(sx - drag.startScreenX, sy - drag.startScreenY);
      if (dist > DRAG_THRESHOLD_PX) drag.moved = true;
      if (drag.moved) {
        cameraTargetRef.current = null;
        const dxWorld = (sx - drag.startScreenX) / cameraRef.current.zoom;
        const dyWorld = (sy - drag.startScreenY) / cameraRef.current.zoom;
        cameraRef.current = clampCamera(
          {
            ...cameraRef.current,
            x: drag.startCamX - dxWorld,
            y: drag.startCamY - dyWorld,
          },
          game.width,
          game.height,
          w,
          h
        );
        return;
      }
    }

    hoverTile(screenToTile(sx, sy, cameraRef.current, game.width, game.height));
  }

  function handleCanvasMouseUp(e: React.MouseEvent<HTMLCanvasElement>) {
    const { sx, sy } = getCanvasCoords(e);
    const wasDrag = dragRef.current.moved;
    dragRef.current.active = false;
    dragRef.current.moved = false;

    if (!wasDrag && e.button === 0 && dialogueQueue.length === 0) {
      const tile = screenToTile(sx, sy, cameraRef.current, game.width, game.height);
      if (tile) clickTile(tile);
    }
  }

  function handleCanvasWheel(e: React.WheelEvent<HTMLCanvasElement>) {
    e.preventDefault();
    cameraTargetRef.current = null;
    const { sx, sy } = getCanvasCoords(e);
    const { w, h } = viewSizeRef.current;
    const factor = e.deltaY < 0 ? 1.12 : 0.89;
    cameraRef.current = zoomCameraAtPoint(
      cameraRef.current,
      cameraRef.current.zoom * factor,
      sx,
      sy,
      game.width,
      game.height,
      w,
      h
    );
    setZoomPct(Math.round(cameraRef.current.zoom * 100));
  }

  function getTouchCanvasPoint(touch: React.Touch, canvas: HTMLCanvasElement) {
    const rect = canvas.getBoundingClientRect();
    const { w, h } = viewSizeRef.current;
    return {
      sx: (touch.clientX - rect.left) * (w / rect.width),
      sy: (touch.clientY - rect.top) * (h / rect.height),
    };
  }

  function clearLongPressTimer() {
    if (longPressTimerRef.current !== null) {
      window.clearTimeout(longPressTimerRef.current);
      longPressTimerRef.current = null;
    }
  }

  function handleCanvasTouchStart(e: React.TouchEvent<HTMLCanvasElement>) {
    if (dialogueQueue.length > 0) return;
    clearLongPressTimer();
    longPressFiredRef.current = false;
    const canvas = e.currentTarget;
    if (e.touches.length === 1) {
      const p = getTouchCanvasPoint(e.touches[0], canvas);
      touchRef.current = {
        mode: 'pan',
        moved: false,
        startX: p.sx,
        startY: p.sy,
        startCamX: cameraRef.current.x,
        startCamY: cameraRef.current.y,
        pinchStartDist: 1,
        pinchStartZoom: cameraRef.current.zoom,
      };
      // Long-press (420ms) inspects tile & enemy threat range without moving
      longPressTimerRef.current = window.setTimeout(() => {
        if (touchRef.current.mode === 'pan' && !touchRef.current.moved) {
          const tile = screenToTile(p.sx, p.sy, cameraRef.current, game.width, game.height);
          if (tile) {
            longPressFiredRef.current = true;
            inspectTileAt(tile);
          }
        }
      }, 420);
    } else if (e.touches.length === 2) {
      cameraTargetRef.current = null;
      const p1 = getTouchCanvasPoint(e.touches[0], canvas);
      const p2 = getTouchCanvasPoint(e.touches[1], canvas);
      touchRef.current = {
        mode: 'pinch',
        moved: true,
        startX: (p1.sx + p2.sx) / 2,
        startY: (p1.sy + p2.sy) / 2,
        startCamX: cameraRef.current.x,
        startCamY: cameraRef.current.y,
        pinchStartDist: Math.max(10, Math.hypot(p2.sx - p1.sx, p2.sy - p1.sy)),
        pinchStartZoom: cameraRef.current.zoom,
      };
    }
  }

  function handleCanvasTouchMove(e: React.TouchEvent<HTMLCanvasElement>) {
    const canvas = e.currentTarget;
    const { w, h } = viewSizeRef.current;
    const tr = touchRef.current;

    if (tr.mode === 'pan' && e.touches.length === 1) {
      const p = getTouchCanvasPoint(e.touches[0], canvas);
      const dist = Math.hypot(p.sx - tr.startX, p.sy - tr.startY);
      if (dist > 9) {
        tr.moved = true;
        clearLongPressTimer();
      }
      if (tr.moved) {
        cameraTargetRef.current = null;
        const dxWorld = (p.sx - tr.startX) / cameraRef.current.zoom;
        const dyWorld = (p.sy - tr.startY) / cameraRef.current.zoom;
        cameraRef.current = clampCamera(
          {
            ...cameraRef.current,
            x: tr.startCamX - dxWorld,
            y: tr.startCamY - dyWorld,
          },
          game.width,
          game.height,
          w,
          h
        );
      }
    } else if (tr.mode === 'pinch' && e.touches.length === 2) {
      clearLongPressTimer();
      const p1 = getTouchCanvasPoint(e.touches[0], canvas);
      const p2 = getTouchCanvasPoint(e.touches[1], canvas);
      const dist = Math.max(10, Math.hypot(p2.sx - p1.sx, p2.sy - p1.sy));
      const midX = (p1.sx + p2.sx) / 2;
      const midY = (p1.sy + p2.sy) / 2;
      const nextZoom = tr.pinchStartZoom * (dist / tr.pinchStartDist);
      cameraRef.current = zoomCameraAtPoint(
        cameraRef.current,
        nextZoom,
        midX,
        midY,
        game.width,
        game.height,
        w,
        h
      );
      setZoomPct(Math.round(cameraRef.current.zoom * 100));
    }
  }

  function handleCanvasTouchEnd(e: React.TouchEvent<HTMLCanvasElement>) {
    clearLongPressTimer();
    const tr = touchRef.current;
    if (
      tr.mode === 'pan' &&
      !tr.moved &&
      !longPressFiredRef.current &&
      e.changedTouches.length > 0 &&
      dialogueQueue.length === 0
    ) {
      e.preventDefault();
      const p = getTouchCanvasPoint(e.changedTouches[0], e.currentTarget);
      const tile = screenToTile(p.sx, p.sy, cameraRef.current, game.width, game.height);
      if (tile) clickTile(tile);
    }
    if (e.touches.length === 0) {
      touchRef.current.mode = 'none';
      longPressFiredRef.current = false;
    }
  }

  function adjustZoom(delta: number) {
    const { w, h } = viewSizeRef.current;
    cameraRef.current = zoomCameraAtPoint(
      cameraRef.current,
      cameraRef.current.zoom + delta,
      w / 2,
      h / 2,
      game.width,
      game.height,
      w,
      h
    );
    setZoomPct(Math.round(cameraRef.current.zoom * 100));
  }

  function fitToScreen() {
    cameraTargetRef.current = null;
    const { w, h } = viewSizeRef.current;
    cameraRef.current = fitMapCamera(game.width, game.height, w, h);
    setZoomPct(Math.round(cameraRef.current.zoom * 100));
  }

  function panViaMinimap(e: React.MouseEvent<HTMLCanvasElement>) {
    cameraTargetRef.current = null;
    const rect = e.currentTarget.getBoundingClientRect();
    const { w, h } = viewSizeRef.current;
    const mx = ((e.clientX - rect.left) / rect.width) * MINI_W;
    const my = ((e.clientY - rect.top) / rect.height) * MINI_H;
    const tile = minimapPointToTile(mx, my, MINI_W, MINI_H, game.width, game.height);
    cameraRef.current = centerCameraOnTile(
      cameraRef.current,
      tile,
      game.width,
      game.height,
      w,
      h
    );
  }

  const solaria = game.players.solaria;
  const ironhold = game.players.ironhold;
  const isHotseatMatch = !ironhold.isCpu;
  const activePlayer = game.players[game.activeRealm];
  const activeIsHuman = !activePlayer.isCpu;
  const activeHeroPower = getLocalizedHeroPower(activePlayer.heroId, lang);
  const solHeroDef = HERO_DEFS[solaria.heroId];
  const irnHeroDef = HERO_DEFS[ironhold.heroId];
  const currentMap = MAP_REGISTRY[mapId];
  const activeMission = activeMissionId ? getMissionById(activeMissionId) : undefined;
  const localizedMission = activeMission
    ? getLocalizedMission(activeMission, lang)
    : undefined;
  const rawTutorial = activeTutorialId ? getTutorialLessonById(activeTutorialId) : undefined;
  const activeTutorial = rawTutorial ? getLocalizedTutorialLesson(rawTutorial, lang) : undefined;
  const activeTutStep = activeTutorial?.steps[tutorialStepIndex];
  const sageModeAvailable = isSageModeEligible(
    activeMissionId,
    cpuDifficulty,
    Boolean(activeTutorial),
    Boolean(activePuzzleId)
  );
  const battleSubtitle = activePuzzleId
    ? (() => {
        const rawP = getPuzzleById(activePuzzleId);
        return rawP
          ? `${t(`puzzles.obj.${rawP.objective.type}` as const)} • ${t('common.turn')} ${game.turn}/${rawP.maxTurns}`
          : t('realm.warAcademy');
      })()
    : `${
        isHotseatMatch
          ? `👥 ${t('battle.hotseatMatch')}`
          : t('battle.vsCpu', {
              diff: getLocalizedDifficultyName(cpuDifficulty, lang),
            })
      } • ${currentMap.sizeLabel}`;
  const battleTitle = activeTutorial
    ? `🎓 Lesson ${activeTutorial.number}: ${activeTutorial.title}`
    : activePuzzleId
      ? (() => {
          const rawP = getPuzzleById(activePuzzleId);
          const locP = rawP ? getLocalizedPuzzle(rawP, lang) : null;
          return `🧩 ${t('realm.warAcademy')}: ${locP?.title ?? currentMap.name}`;
        })()
      : localizedMission
        ? `${t('realm.missionPrefix', { num: localizedMission.number })}: ${localizedMission.title}`
        : currentMap.name;

  function focusSageTarget(advice: SageRecommendation) {
    const focusCoord = advice.fromTile ?? advice.toTile ?? advice.targetTile;
    if (!focusCoord) return;
    const { w, h } = viewSizeRef.current;
    cameraTargetRef.current = centerCameraOnTile(
      cameraRef.current,
      focusCoord,
      game.width,
      game.height,
      w,
      h
    );
  }

  function askSageForAdvice() {
    void import('@/ai/sageAdvisor').then(({ computeSageAdvice }) => {
      const advice = computeSageAdvice(game, undefined, activeMission?.objective);
      setSageAdvice(advice);
      focusSageTarget(advice);
    });
  }

  function formatSageMessage(advice: SageRecommendation): string {
    const unitName = advice.unitType ? getLocalizedUnitName(advice.unitType, lang) : '';
    const targetName = advice.targetUnitType
      ? getLocalizedUnitName(advice.targetUnitType, lang)
      : '';
    const recruitName = advice.recruitUnitType
      ? getLocalizedUnitName(advice.recruitUnitType, lang)
      : '';
    const terrainName = advice.terrain ? getLocalizedTerrainName(advice.terrain, lang) : '';

    switch (advice.kind) {
      case 'hero_power':
        return t('sage.heroPower', {
          power: advice.heroPowerName ?? activeHeroPower.powerName,
        });
      case 'capture':
        return t('sage.capture', { unit: unitName, terrain: terrainName });
      case 'attack_ko':
        return t('sage.attackKo', { unit: unitName, target: targetName });
      case 'attack_crit':
        return t('sage.attackCrit', {
          unit: unitName,
          target: targetName,
          crit: advice.critLabel ?? '',
        });
      case 'attack':
        return t('sage.attack', { unit: unitName, target: targetName });
      case 'attack_gate':
        return t('sage.attackGate', { unit: unitName });
      case 'heal':
        return t('sage.heal', { unit: unitName, target: targetName });
      case 'load_transport':
        return t('sage.loadTransport', { unit: unitName, target: targetName });
      case 'unload_transport':
        return t('sage.unloadTransport', { unit: unitName, target: targetName });
      case 'mount_tandem':
        return t('sage.mountTandem', { target: advice.targetHeroName ?? targetName });
      case 'retreat_heal':
        return t('sage.retreatHeal', { unit: unitName, terrain: terrainName });
      case 'recruit':
        return t('sage.recruit', { terrain: terrainName, unit: recruitName });
      case 'move_cover':
        return t('sage.moveCover', { unit: unitName, terrain: terrainName });
      case 'move_advance':
        return t('sage.moveAdvance', { unit: unitName });
      default:
        return t('sage.endTurn');
    }
  }

  // Live economy & army summary for both realms
  let solIncome = 0;
  let irnIncome = 0;
  for (let y = 0; y < game.height; y++) {
    for (let x = 0; x < game.width; x++) {
      const t = game.tiles[y][x];
      if (t.owner === 'solaria') solIncome += TERRAIN_DEFS[t.terrain].income;
      else if (t.owner === 'ironhold') irnIncome += TERRAIN_DEFS[t.terrain].income;
    }
  }
  const solUnitCount = game.units.filter((u) => u.owner === 'solaria').length;
  const irnUnitCount = game.units.filter((u) => u.owner === 'ironhold').length;
  const readyUnitCount = activeIsHuman
    ? game.units.filter((u) => u.owner === game.activeRealm && !u.acted).length
    : 0;
  const canPopPower =
    !cpuBusy &&
    dialogueQueue.length === 0 &&
    activeIsHuman &&
    canActivateHeroPower(game, game.activeRealm);

  const selectedUnit = selectedUnitId
    ? game.units.find((u) => u.id === selectedUnitId) ?? null
    : null;

  const stagedEnemies =
    selectedUnit && pendingMoveTo
      ? getAttackableEnemyUnits(game, selectedUnit, pendingMoveTo)
      : [];
  const stagedGates =
    selectedUnit && pendingMoveTo
      ? getAttackableEnemyGates(game, selectedUnit, pendingMoveTo)
      : [];
  const stagedHealables =
    selectedUnit && pendingMoveTo
      ? getHealableAllies(game, selectedUnit, pendingMoveTo)
      : [];
  const canStagedCapture = Boolean(
    selectedUnit &&
      pendingMoveTo &&
      UNIT_DEFS[selectedUnit.type].canCapture &&
      TERRAIN_DEFS[game.tiles[pendingMoveTo.y][pendingMoveTo.x].terrain].capturable &&
      game.tiles[pendingMoveTo.y][pendingMoveTo.x].owner !== selectedUnit.owner
  );

  const recruitTile = recruitBarracks
    ? game.tiles[recruitBarracks.y][recruitBarracks.x]
    : null;
  const recruitDomain = recruitTile
    ? TERRAIN_DEFS[recruitTile.terrain].recruitsDomain
    : null;
  const recruitOptions = recruitDomain ? RECRUITABLE_BY_DOMAIN[recruitDomain] : [];

  const stagedUnloadables =
    selectedUnit && pendingMoveTo && selectedUnit.cargo
      ? selectedUnit.cargo.filter(
          (c) => getUnloadableTiles(game, selectedUnit, pendingMoveTo, c).length > 0
        )
      : [];

  const hoveredUnit = hoveredTile ? getUnitAt(game, hoveredTile.x, hoveredTile.y) : undefined;
  const previewFrom = pendingMoveTo ?? (selectedUnit ? { x: selectedUnit.x, y: selectedUnit.y } : null);
  const combatPreview =
    selectedUnit &&
    previewFrom &&
    hoveredUnit &&
    hoveredUnit.owner !== selectedUnit.owner &&
    getAttackableEnemyUnits(game, selectedUnit, previewFrom).some((u) => u.id === hoveredUnit.id)
      ? computeCombatPreview(game, selectedUnit, previewFrom, hoveredUnit)
      : null;

  const inspectCoord =
    hoveredTile ?? pendingMoveTo ?? (selectedUnit ? { x: selectedUnit.x, y: selectedUnit.y } : null);
  const inspectTile = inspectCoord ? game.tiles[inspectCoord.y][inspectCoord.x] : null;
  const inspectUnit = inspectCoord ? getUnitAt(game, inspectCoord.x, inspectCoord.y) : undefined;

  const isCutsceneActive = Boolean(
    activeClash &&
      (cutsceneMode === 'all' ||
        (cutsceneMode === 'player' && activeClash.attackerOwner === 'solaria'))
  );

  return (
    <div className="app-shell">
      <header className={`top-bar battle-top-bar ${activePuzzleId ? 'puzzle-mode' : ''}`}>
        <div className="battle-nav">
          <button
            className="btn ghost"
            onClick={() => {
              if (activePuzzleId) {
                setPuzzleHintOpen(false);
                if (puzzleOriginRef.current === 'title') {
                  returnToTitle();
                } else {
                  returnToRealmMap();
                }
                setPuzzlesOpen(true);
              } else if (game.winner) {
                if (!activeMissionId && battleOriginRef.current === 'title') {
                  returnToTitle();
                } else {
                  returnToRealmMap();
                }
              } else {
                setConfirmLeaveOpen(true);
              }
            }}
            title={activePuzzleId ? t('realm.warAcademy') : t('battle.realmMap')}
          >
            ←{' '}
            <span className="desktop-only">
              {activePuzzleId ? `🧩 ${t('realm.warAcademy')}` : t('battle.realmMap')}
            </span>
          </button>
          <div className="brand">
            <h1>{battleTitle}</h1>
            <span className="subtitle desktop-only">{battleSubtitle}</span>
          </div>
        </div>

        <div className="turn-badge">
          <span className={`realm-dot ${game.activeRealm}`} />
          <strong>
            {t('common.turn')} {game.turn}
          </strong>
          <span className="desktop-only">•</span>
          <span className="desktop-only">
            {getLocalizedRealmName(game.activeRealm, lang)}
          </span>
          {activeMission && (() => {
            const badge = getObjectiveProgressLabel(game, activeMission.objective);
            return badge ? <span className="objective-hud-pill">{badge}</span> : null;
          })()}
          {citadelDefenseWave !== null && (
            <span className="objective-hud-pill">
              🛡 Wave {citadelDefenseWave}
              {citadelDefenseNextWaveTurn ? ` • T${citadelDefenseNextWaveTurn}` : ''}
            </span>
          )}
          {activeChallengeFlags?.ironman && (
            <span className="objective-hud-pill">⚔ {t('challenge.ironman')}</span>
          )}
          {isPursuitActive(game, game.activeRealm) && (
            <span
              className="power-active-pill solaria"
              title={t('battle.pursuitTip')}
            >
              ⚔ {t('battle.pursuit')}
            </span>
          )}
          {activePlayer.heroPowerActive && (
            <span className={`power-active-pill ${game.activeRealm}`}>
              ⚡ {activeHeroPower.powerName}
            </span>
          )}
          {cpuBusy && <span className="cpu-tag">{t('battle.cpuBusy')}</span>}
        </div>

        <div className="realm-stats">
          <div
            className="stat-pill solaria"
            title={`${t('realm.factionSolaria')}: ${solaria.gold.toLocaleString()}G (+${solIncome.toLocaleString()}G/${t('common.turn').toLowerCase()}) • ${t('battle.unitsSummary', { count: solUnitCount })}`}
          >
            <span className="label desktop-only">{t('realm.factionSolaria')}</span>
            <strong>{solaria.gold.toLocaleString()}G</strong>
            <span className="income-tag desktop-only">+{solIncome / 1000}k</span>
            <div className="valor-wrap desktop-only" title={`${solHeroDef.name} Valor: ${solaria.valor}/100`}>
              <div className="valor-fill" style={{ width: `${solaria.valor}%` }} />
            </div>
          </div>
          <div
            className="stat-pill ironhold"
            title={`${t('realm.factionIronhold')}: ${ironhold.gold.toLocaleString()}G (+${irnIncome.toLocaleString()}G/${t('common.turn').toLowerCase()}) • ${t('battle.unitsSummary', { count: irnUnitCount })}`}
          >
            <span className="label desktop-only">{t('realm.factionIronhold')}</span>
            <strong>{ironhold.gold.toLocaleString()}G</strong>
            <span className="income-tag desktop-only">+{irnIncome / 1000}k</span>
            <div className="valor-wrap desktop-only" title={`${irnHeroDef.name} Valor: ${ironhold.valor}/100`}>
              <div className="valor-fill enemy" style={{ width: `${ironhold.valor}%` }} />
            </div>
          </div>
        </div>

        <div className="top-actions">
          {sageModeAvailable && activeIsHuman && !game.winner && (
            <button
              className={`btn gold sage-ask-btn ${sageAdvice ? 'active' : ''}`}
              disabled={cpuBusy || dialogueQueue.length > 0}
              onClick={askSageForAdvice}
              title={t('sage.btnTitle')}
            >
              🧙 <span className="desktop-only">{t('sage.btnLabel')}</span>
            </button>
          )}
          {readyUnitCount > 0 && (
            <button
              className="btn ghost"
              disabled={cpuBusy || dialogueQueue.length > 0 || Boolean(game.winner)}
              onClick={selectNextReadyUnit}
              title="Jump to next ready unit (Tab)"
            >
              ➤ <span className="desktop-only">{t('battle.nextUnit')}</span> ({readyUnitCount})
            </button>
          )}
          <button
            className={`btn power ${canPopPower ? 'ready' : ''} ${activeTutStep?.action.type === 'hero_power' ? 'tutorial-pulse' : ''}`}
            disabled={!canPopPower}
            onClick={activateHeroPower}
            title={activeHeroPower.powerDescription}
          >
            ★ <span className="desktop-only">{activeHeroPower.powerName}</span> ({activePlayer.valor}%)
            {hasSisterResonance(game, game.activeRealm) ? ' 2×' : ''}
          </button>
          {undoSnapshot && (
            <button
              className="btn undo-ready"
              disabled={cpuBusy || Boolean(game.winner)}
              onClick={undoLastMove}
              title="Undo last non-combat move (Ctrl+Z)"
            >
              ↩ <span className="desktop-only">{t('battle.undoMove')}</span>
            </button>
          )}
          <button
            className={`btn ghost desktop-only ${showDangerZone ? 'danger-active' : ''}`}
            onClick={toggleDangerZone}
            title={t('battle.dangerZone')}
          >
            ⚠ {t('battle.danger')}
          </button>
          <button
            className="btn ghost desktop-only"
            disabled={cpuBusy || Boolean(game.winner)}
            onClick={() => void quicksaveBattle()}
            title="Save mid-battle progress locally in IndexedDB"
          >
            💾 {toastMessage ?? t('battle.save')}
          </button>
          <button
            className={`btn ghost mobile-only ${mobileDrawerOpen ? 'dev-active' : ''}`}
            onClick={() => {
              setSettingsOpen(false);
              setMobileDrawerOpen((v) => !v);
            }}
            title="Toggle Minimap & Tile Info"
          >
            🗺
          </button>
          {devMode && (
            <div className="dev-popover-wrap" style={{ position: 'relative' }}>
              <button
                className={`btn ghost ${battleDevMenuOpen ? 'dev-active' : ''}`}
                onClick={() => {
                  setSettingsOpen(false);
                  setBattleDevMenuOpen((v) => !v);
                }}
                title="Battle Dev Tools (Ctrl+Shift+D toggles Dev Mode)"
              >
                🛠 Dev
              </button>
              {battleDevMenuOpen && (
                <div
                  className="dev-popover"
                  style={{
                    position: 'absolute',
                    right: 0,
                    top: 'calc(100% + 6px)',
                    zIndex: 60,
                    minWidth: 220,
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 6,
                    padding: 10,
                    background: '#0f172a',
                    border: '1px solid rgba(250,204,21,0.55)',
                    borderRadius: 10,
                    boxShadow: '0 10px 28px rgba(0,0,0,0.55)',
                  }}
                >
                  <button
                    className="btn gold"
                    disabled={Boolean(game.winner)}
                    onClick={() => {
                      setBattleDevMenuOpen(false);
                      devCompleteCurrentBattle();
                    }}
                  >
                    🏆 Instant Win Mission
                  </button>
                  {activeMission?.triggers.some((tr) =>
                    tr.effects.some((ef) => ef.type === 'unlock_secret')
                  ) && (
                    <button
                      className="btn ghost"
                      onClick={() => {
                        setBattleDevMenuOpen(false);
                        devUnlockActiveMissionSecrets();
                      }}
                    >
                      ★ Unlock Mission Secret
                    </button>
                  )}
                  <button
                    className="btn ghost"
                    onClick={() => {
                      setBattleDevMenuOpen(false);
                      toggleDevMode();
                    }}
                  >
                    🛠 Dev Mode: OFF
                  </button>
                </div>
              )}
            </div>
          )}
          <button
            className={`btn ghost ${settingsOpen ? 'dev-active' : ''}`}
            onClick={() => {
              setMobileDrawerOpen(false);
              setSettingsOpen((v) => !v);
            }}
            title={t('settings.title')}
            aria-label={t('settings.title')}
          >
            ⚙
          </button>
          <button
            className={`btn primary ${activeTutStep?.action.type === 'end_turn' ? 'tutorial-pulse' : ''}`}
            disabled={cpuBusy || dialogueQueue.length > 0 || Boolean(game.winner)}
            onClick={() => {
              setSettingsOpen(false);
              if (activeTutorial) {
                endTurn();
              } else {
                setConfirmEndTurnOpen(true);
              }
            }}
          >
            {t('common.endTurn')}
          </button>
        </div>
      </header>

      <main className="battle-layout">
        <section className="canvas-stage">
          <div className="camera-bar">
            <span className="camera-label">
              {localizedMission
                ? localizedMission.objective.summary
                : `${currentMap.name} (${currentMap.sizeLabel})`}
              {game.modifiers?.weather && game.modifiers.weather !== 'clear' && (
                <span
                  className="hud-mod-pill"
                  title={WEATHER_INFO[game.modifiers.weather].summary}
                >
                  {WEATHER_INFO[game.modifiers.weather].icon}{' '}
                  {WEATHER_INFO[game.modifiers.weather].label}
                </span>
              )}
              {game.modifiers?.fogOfWar && (
                <span
                  className="hud-mod-pill fog"
                  title="Fair Fog of War active — both sides spot enemies within vision range"
                >
                  🌫 Fog of War
                </span>
              )}
            </span>
            <div className="camera-controls">
              <button
                className={`btn-cam ${enemyTurnSpeed > 1 ? 'speed-fast' : ''}`}
                onClick={toggleEnemyTurnSpeed}
                title="Toggle Enemy Turn Speed (1× Readable / 2× Fast / 4× Turbo)"
              >
                ⏩{enemyTurnSpeed}×
              </button>
              <button className="btn-cam" onClick={() => adjustZoom(-0.15)} title="Zoom Out">
                −
              </button>
              <span className="zoom-readout">{zoomPct}%</span>
              <button className="btn-cam" onClick={() => adjustZoom(0.15)} title="Zoom In">
                +
              </button>
              <button className="btn-cam" onClick={fitToScreen} title="Fit Whole Map">
                Fit
              </button>
              <button
                className="btn-cam mobile-only"
                onClick={() => setMobileDrawerOpen((v) => !v)}
                title="Toggle Minimap & Tile Info"
              >
                {mobileDrawerOpen ? '✕ Map' : '🗺 Info'}
              </button>
            </div>
          </div>

          {/* Slim Army Strength & Economy Comparison Bar */}
          {(() => {
            const solUnits = game.units.filter((u) => u.owner === 'solaria').length;
            const irnUnits = game.units.filter((u) => u.owner === 'ironhold').length;
            let solInc = 0;
            let irnInc = 0;
            for (let y = 0; y < game.height; y++) {
              for (let x = 0; x < game.width; x++) {
                const t = game.tiles[y][x];
                const inc = TERRAIN_DEFS[t.terrain].income;
                if (t.owner === 'solaria') solInc += inc;
                else if (t.owner === 'ironhold') irnInc += inc;
              }
            }
            const totalUnits = Math.max(1, solUnits + irnUnits);
            const solPct = Math.round((solUnits / totalUnits) * 100);
            return (
              <div className="intel-bar" title={t('battle.intelTitle')}>
                <span className="intel-side solaria">
                  ☀{' '}
                  {t('battle.intelSide', {
                    count: solUnits,
                    income: (solInc / 1000).toFixed(0),
                  })}
                </span>
                <div className="intel-meter" aria-hidden="true">
                  <div className="intel-fill-solaria" style={{ width: `${solPct}%` }} />
                </div>
                <span className="intel-side ironhold">
                  {t('battle.intelSideRev', {
                    count: irnUnits,
                    income: (irnInc / 1000).toFixed(0),
                  })}{' '}
                  ⚔
                </span>
              </div>
            );
          })()}

          {spriteLabMode && (
            <SpriteLabBar
              onSetZoom={(z) => {
                const c = canvasRef.current;
                const w = c ? c.clientWidth : 800;
                const h = c ? c.clientHeight : 540;
                cameraRef.current = zoomCameraAtPoint(
                  cameraRef.current,
                  z,
                  w / 2,
                  h / 2,
                  game.width,
                  game.height,
                  w,
                  h
                );
              }}
              onExit={returnToTitle}
            />
          )}

          {activeMission?.masteryCoachTip && dialogueQueue.length === 0 && !game.winner && (
            <div className="puzzle-coach-bar">
              <div className="puzzle-coach-main">
                <span className="puzzle-tag">★ {t('battle.secretMastery')}</span>
                <span>{getLocalizedMission(activeMission, lang).masteryCoachTip}</span>
              </div>
            </div>
          )}

          {activePuzzleId && !game.winner && (() => {
            const rawPuz = getPuzzleById(activePuzzleId);
            if (!rawPuz) return null;
            const puz = getLocalizedPuzzle(rawPuz, lang);
            const objLabel = t(`puzzles.obj.${rawPuz.objective.type}` as const);
            return (
              <div className="puzzle-coach-bar">
                <div className="puzzle-coach-main">
                  <span className="puzzle-tag">{puz.conceptTag}</span>
                  <span className="academy-pill">
                    {objLabel} • {t('common.turn')} {game.turn}/{rawPuz.maxTurns}
                  </span>
                  <strong>{puz.title}</strong>
                  <span className="muted small puzzle-coach-sub" title={puz.subtitle}>
                    — {puz.subtitle}
                  </span>
                </div>
                <div className="puzzle-coach-actions">
                  <button
                    className="btn-cam"
                    onClick={() => setPuzzleHintOpen((v) => !v)}
                  >
                    {puzzleHintOpen ? t('puzzles.hideHint') : `💡 ${t('puzzles.hint')}`}
                  </button>
                  <button
                    className="btn-cam"
                    onClick={() => {
                      setPuzzleHintOpen(false);
                      resetBattle();
                    }}
                  >
                    ↻ {t('common.restart')}
                  </button>
                </div>
                {puzzleHintOpen && (
                  <p className="puzzle-hint-text">💡 {puz.hint}</p>
                )}
              </div>
            );
          })()}

          {activeTutorial && activeTutStep && dialogueQueue.length === 0 && !game.winner && (
            <TutorialCoachBar
              lesson={activeTutorial}
              step={activeTutStep}
              stepIndex={tutorialStepIndex}
            />
          )}

          <div className="canvas-viewport-wrap" ref={stageWrapRef}>
            <canvas
              ref={canvasRef}
              width={816}
              height={560}
              className="battle-canvas"
              onMouseDown={handleCanvasMouseDown}
              onMouseMove={handleCanvasMouseMove}
              onMouseUp={handleCanvasMouseUp}
              onMouseLeave={() => {
                dragRef.current.active = false;
                hoverTile(null);
              }}
              onWheel={handleCanvasWheel}
              onTouchStart={handleCanvasTouchStart}
              onTouchMove={handleCanvasTouchMove}
              onTouchEnd={handleCanvasTouchEnd}
              onContextMenu={(e) => {
                e.preventDefault();
                if (dialogueQueue.length > 0 || cpuBusy) return;
                if (selectedUnitId || pendingMoveTo || inspectedEnemyId) {
                  cancelSelection();
                } else if (undoSnapshot) {
                  undoLastMove();
                }
              }}
            />
          </div>

          {/* Thumb-friendly Floating Action Bar on Mobile / Tablet when a move is staged */}
          {selectedUnit && pendingMoveTo && (
            <div className="mobile-action-bar">
              {canStagedCapture && (
                <button
                  className={`btn gold ${activeTutStep?.action.type === 'confirm_capture' ? 'tutorial-pulse' : ''}`}
                  onClick={confirmCapture}
                >
                  ⚑ {t('battle.actionCapture')}
                </button>
              )}
              {stagedEnemies.map((enemy) => {
                const p = computeCombatPreview(game, selectedUnit, pendingMoveTo, enemy);
                const isKo = p.attackerDamageExpected >= enemy.hp;
                const isTutTarget =
                  activeTutStep?.action.type === 'confirm_attack' &&
                  activeTutStep.action.targetUnitId === enemy.id;
                return (
                  <button
                    key={enemy.id}
                    className={`btn danger ${isTutTarget ? 'tutorial-pulse' : ''}`}
                    onClick={() => confirmAttackUnit(enemy.id)}
                  >
                    ⚔ {getLocalizedUnitName(enemy.type, lang)} (~{p.attackerDamageExpected}
                    {isKo
                      ? ` ☠ ${t('forecast.ko')}`
                      : p.canCounter
                        ? ` / ${t('battle.actionCtr', { dmg: p.counterDamageExpected })}`
                        : ` · ${t('battle.actionNoCtr')}`})
                    {p.galeSwoopActive && (
                      <span className="gale-pill">
                        ✦ {t('battle.actionSwoop', { dmg: p.galeSwoopSecondaryDamage ?? 0 })}
                      </span>
                    )}
                  </button>
                );
              })}
              {stagedGates.map((g) => {
                const dmg = computeGateDamage(game, selectedUnit, pendingMoveTo);
                return (
                  <button
                    key={`${g.x},${g.y}`}
                    className="btn danger"
                    onClick={() => confirmAttackGate(g)}
                  >
                    ⛏ {t('battle.actionGate', { dmg })}
                  </button>
                );
              })}
              {stagedHealables.map((ally) => {
                const bonus = game.players[game.activeRealm].activeRelicId === 'healers_satchel' ? 10 : 0;
                const afterHp = Math.min(ally.tandemPartnerHeroId ? 200 : 100, ally.hp + 50 + bonus);
                const allyLabel = ally.heroId ? HERO_DEFS[ally.heroId].name : getLocalizedUnitName(ally.type, lang);
                return (
                  <button
                    key={ally.id}
                    className="btn gold"
                    onClick={() => confirmHealAlly(ally.id)}
                  >
                    ✦ {t('battle.actionHeal', { target: allyLabel })} ({displayedHp(ally.hp)}→{displayedHp(afterHp)} HP)
                  </button>
                );
              })}
              {stagedUnloadables.map((cargo) => (
                <button
                  key={cargo.id}
                  className={`btn gold ${unloadCargoId === cargo.id ? 'ready' : ''}`}
                  onClick={() => startUnloadCargo(cargo.id)}
                >
                  ⬇ {getLocalizedUnitName(cargo.type, lang)}
                </button>
              ))}
              {selectedUnit.tandemPartnerHeroId &&
                getDismountableTiles(game, selectedUnit, pendingMoveTo).length > 0 && (
                  <button
                    className={`btn gold ${dismountingTandem ? 'ready' : ''}`}
                    onClick={startDismountTandem}
                  >
                    ⬇ {t('battle.actionSplit', { hero: HERO_DEFS[selectedUnit.tandemPartnerHeroId].name })}
                  </button>
                )}
              <button className="btn primary" onClick={confirmWait}>
                ✓ {t('battle.actionWait')}
              </button>
              <button className="btn ghost" onClick={cancelSelection}>
                ✕
              </button>
            </div>
          )}

          <div className="canvas-hint">{t('battle.canvasHint')}</div>

          {sageAdvice && dialogueQueue.length === 0 && !game.winner && (
            <div className="sage-coach-card" role="status" aria-live="polite">
              <CharacterPortrait
                id="sage"
                expression="smiling"
                size={58}
                className="sage-coach-portrait"
                alt={t('sage.speaker')}
              />
              <div className="sage-coach-body">
                <span className="sage-coach-kicker">🧙 {t('sage.speaker')}</span>
                <p className="sage-coach-text">{formatSageMessage(sageAdvice)}</p>
              </div>
              <div className="sage-coach-actions">
                {(sageAdvice.fromTile || sageAdvice.toTile || sageAdvice.targetTile) && (
                  <button
                    className="btn ghost"
                    onClick={() => focusSageTarget(sageAdvice)}
                  >
                    👁 {t('sage.showMe')}
                  </button>
                )}
                <button className="btn gold" onClick={() => setSageAdvice(null)}>
                  {t('sage.gotIt')}
                </button>
              </div>
            </div>
          )}

          {turnBanner && dialogueQueue.length === 0 && !game.winner && (
            <div key={turnBanner.id} className={`turn-ribbon ${turnBanner.realm}`}>
              <span className="ribbon-crest">
                {turnBanner.realm === 'solaria' ? '☀' : '⚔'}
              </span>
              <span>{turnBanner.text}</span>
            </div>
          )}

          {heroPowerCutIn && dialogueQueue.length === 0 && (
            <HeroPowerCutIn
              data={heroPowerCutIn}
              onDismiss={dismissHeroPowerCutIn}
            />
          )}

          {isCutsceneActive && activeClash && (
            <CombatCutsceneOverlay clash={activeClash} onDismiss={dismissClash} />
          )}

          {dialogueQueue.length > 0 && !isCutsceneActive && (
            <DialogueOverlay lines={dialogueQueue} onComplete={dismissDialogue} />
          )}

          {recruitBarracks && recruitTile && recruitDomain && dialogueQueue.length === 0 && !game.winner && (
            <RecruitModal
              buildingName={getLocalizedTerrainName(recruitTile.terrain, lang)}
              gold={activePlayer.gold}
              owner={game.activeRealm}
              options={recruitOptions}
              requiredUnitType={
                activeTutStep?.action.type === 'recruit_unit'
                  ? activeTutStep.action.unitType
                  : undefined
              }
              onRecruit={recruitUnit}
              onClose={cancelSelection}
            />
          )}

          <Suspense fallback={null}>
            {puzzlesOpen && (
              <PuzzleModal
                solvedPuzzles={campaignProgress.solvedPuzzles ?? []}
                onStartPuzzle={(pid) => {
                  setPuzzleHintOpen(false);
                  startPuzzle(pid);
                }}
                onClose={() => setPuzzlesOpen(false)}
              />
            )}
            {codexOpen && (
              <CodexModal
                progress={campaignProgress}
                onClose={() => setCodexOpen(false)}
              />
            )}
          </Suspense>

          {controlsOpen && (
            <div
              className="modal-backdrop"
              onClick={(e) => {
                if (e.target === e.currentTarget) setControlsOpen(false);
              }}
            >
              <div className="confirm-modal controls-modal" role="dialog" aria-label="Controls and Tactics">
                <h3>⚔ Controls &amp; Tactical Reference</h3>
                <div className="controls-grid">
                  <div>
                    <h4>Desktop</h4>
                    <ul>
                      <li><strong>Left-Click</strong> — Select, move, attack, or recruit</li>
                      <li><strong>Right-Click / Esc</strong> — Cancel selection or Undo Move</li>
                      <li><strong>Tab</strong> — Cycle next ready unit</li>
                      <li><strong>Space</strong> — Confirm Wait on staged move</li>
                      <li><strong>Ctrl + Z</strong> — Undo last non-combat move</li>
                      <li><strong>WASD / Arrows / Drag</strong> — Pan map · <strong>Wheel</strong> — Zoom</li>
                    </ul>
                  </div>
                  <div>
                    <h4>Tablet / Touch</h4>
                    <ul>
                      <li><strong>Tap</strong> — Select unit, move, or act</li>
                      <li><strong>Long-Press (0.4s)</strong> — Inspect tile &amp; enemy range safely</li>
                      <li><strong>Drag / Pinch</strong> — Pan &amp; zoom battlefield</li>
                      <li><strong>Tap Empty / ✕</strong> — Cancel current selection</li>
                    </ul>
                  </div>
                </div>
                <div className="controls-crits">
                  <h4>⚡ Positional Crits (+15% Atk) &amp; ★ Veterancy</h4>
                  <p className="muted small">
                    <strong>Charge:</strong> Knights/Outriders moving 4+ tiles ·{' '}
                    <strong>Phalanx:</strong> Swordsmen/Pikemen beside an allied foot unit ·{' '}
                    <strong>High Ground:</strong> Ballista/Trebuchet on Mountain/Wall/Citadel ·{' '}
                    <strong>Flank Dive:</strong> Gryphons/Drakes vs. isolated enemy ·{' '}
                    <strong>★ Veteran:</strong> Any unit scoring a KO gains +10% Atk/Def for the battle!
                  </p>
                </div>
                <div className="confirm-actions">
                  <button className="btn gold" onClick={() => setControlsOpen(false)}>
                    Got It!
                  </button>
                </div>
              </div>
            </div>
          )}

          {settingsOpen && (
            <SettingsModal
              bgmOn={bgmOn}
              onToggleBgm={toggleBgm}
              currentTrackTitle={TRACK_TITLES[currentBattleTrack]}
              onNextTrack={cycleBattleSong}
              bgmVolPct={bgmVolPct}
              onChangeBgmVolPct={(pct) => {
                setBgmVolPct(pct);
                setBgmVolume(pct / 100);
              }}
              sfxOn={sfxOn}
              onToggleSfx={toggleSfx}
              cutsceneMode={cutsceneMode}
              onCycleCutsceneMode={cycleCutsceneMode}
              showAuras={showAuras}
              onToggleAuras={toggleAuras}
              enemyTurnSpeed={enemyTurnSpeed}
              onToggleEnemyTurnSpeed={toggleEnemyTurnSpeed}
              canReplayEnemy={Boolean(
                replayingEnemyTurn ||
                  (lastEnemyTurnReplay && lastEnemyTurnReplay.actions.length > 0)
              )}
              replayingEnemy={replayingEnemyTurn}
              replayDisabled={cpuBusy || Boolean(game.winner)}
              onToggleReplayEnemy={replayingEnemyTurn ? stopEnemyReplay : replayEnemyTurn}
              onOpenCodex={() => setCodexOpen(true)}
              onOpenControls={() => setControlsOpen(true)}
              onClose={() => setSettingsOpen(false)}
            />
          )}

          {confirmLeaveOpen && !game.winner && (
            <div
              className="modal-backdrop"
              onClick={(e) => {
                if (e.target === e.currentTarget) setConfirmLeaveOpen(false);
              }}
            >
              <div className="confirm-modal" role="dialog" aria-label={t('battle.leaveConfirmTitle')}>
                <h3>{t('battle.leaveConfirmTitle')}</h3>
                <div className="confirm-hints">
                  <p className="confirm-warn">
                    ⚠ {t('battle.leaveWarn', { turn: game.turn })}
                  </p>
                </div>
                <div className="confirm-actions">
                  <button
                    className="btn ghost"
                    onClick={() => setConfirmLeaveOpen(false)}
                  >
                    {t('common.stayInBattle')}
                  </button>
                  {!activeTutorial && (
                    <button
                      className="btn primary"
                      onClick={async () => {
                        await quicksaveBattle();
                        setConfirmLeaveOpen(false);
                        if (!activeMissionId && battleOriginRef.current === 'title') {
                          returnToTitle();
                        } else {
                          returnToRealmMap();
                        }
                      }}
                    >
                      💾 {t('common.saveAndLeave')}
                    </button>
                  )}
                  <button
                    className="btn ghost"
                    onClick={() => {
                      setConfirmLeaveOpen(false);
                      resetBattle();
                    }}
                  >
                    ↻ {t('common.restart')}
                  </button>
                  <button
                    className="btn danger"
                    onClick={() => {
                      setConfirmLeaveOpen(false);
                      if (!activeMissionId && battleOriginRef.current === 'title') {
                        returnToTitle();
                      } else {
                        returnToRealmMap();
                      }
                    }}
                  >
                    {t('common.leave')}
                  </button>
                </div>
              </div>
            </div>
          )}

          {confirmEndTurnOpen && !game.winner && (
            <div
              className="modal-backdrop"
              onClick={(e) => {
                if (e.target === e.currentTarget) setConfirmEndTurnOpen(false);
              }}
            >
              <div className="confirm-modal" role="dialog" aria-label={t('battle.endTurnConfirmTitle')}>
                <h3>{t('battle.endTurnTitle', { turn: game.turn })}</h3>
                {(() => {
                  const unacted = game.units.filter(
                    (u) => u.owner === game.activeRealm && !u.acted
                  ).length;
                  return (
                    <div className="confirm-hints">
                      {unacted > 0 ? (
                        <p className="confirm-warn">
                          ⚠ {t('battle.endTurnConfirmBody', { count: unacted })}
                        </p>
                      ) : (
                        <p className="confirm-ok">✓ {t('battle.endTurnAllActed')}</p>
                      )}
                      {canPopPower && (
                        <p className="confirm-warn">
                          ★ {t('battle.heroPowerCharged', { power: activeHeroPower.powerName })}
                        </p>
                      )}
                    </div>
                  );
                })()}
                <div className="confirm-actions">
                  <button
                    className="btn ghost"
                    onClick={() => setConfirmEndTurnOpen(false)}
                  >
                    {t('battle.endTurnKeepPlaying')}
                  </button>
                  <button
                    className="btn primary"
                    onClick={() => {
                      setConfirmEndTurnOpen(false);
                      endTurn();
                    }}
                  >
                    ✓ {t('battle.endTurnConfirmBtn')}
                  </button>
                </div>
              </div>
            </div>
          )}

          {game.winner && !isCutsceneActive && dialogueQueue.length === 0 && activeTutorial && (
            <div className="victory-overlay">
              <div className="victory-card">
                <h2>🎓 {t('tutorial.lessonComplete', { n: activeTutorial.number })}</h2>
                <p className="muted">{activeTutorial.title} — {activeTutorial.subtitle}</p>
                <div className="confirm-actions" style={{ justifyContent: 'center', marginTop: 14 }}>
                  <button className="btn ghost" onClick={returnToRealmMap}>
                    ← {t('battle.realmMap')}
                  </button>
                  {activeTutorial.nextLessonId ? (
                    <button
                      className="btn gold"
                      onClick={() => startTutorial(activeTutorial.nextLessonId!)}
                    >
                      {t('tutorial.nextLesson')}
                    </button>
                  ) : (
                    <button
                      className="btn gold"
                      onClick={() => startMission(ALL_CAMPAIGN_MISSIONS[0])}
                    >
                      ⚔ {t('tutorial.startMission1')}
                    </button>
                  )}
                </div>
              </div>
            </div>
          )}

          {game.winner && !isCutsceneActive && dialogueQueue.length === 0 && activePuzzleId && (() => {
            const rawPuz = getPuzzleById(activePuzzleId);
            const puz = rawPuz ? getLocalizedPuzzle(rawPuz, lang) : undefined;
            const nextPuz = rawPuz
              ? PUZZLE_TRIALS.find((x) => x.number === rawPuz.number + 1)
              : undefined;
            const solved = game.winner === 'solaria';
            return (
              <div className={`victory-overlay ${solved ? 'is-victory' : 'is-defeat'}`}>
                <div className={`victory-card rank-modal ${solved ? 'victory' : 'defeat'}`}>
                  <div className={`outcome-crest ${solved ? 'victory' : 'defeat'}`}>
                    {solved ? '🧩' : '↻'}
                  </div>
                  <h2>{solved ? t('puzzles.solvedTitle') : t('puzzles.tryAgainTitle')}</h2>
                  {puz && <p className="muted small">{puz.title}</p>}
                  <p className="outcome-reason">
                    {solved
                      ? t('puzzles.masteredTag', { tag: puz?.conceptTag ?? '' })
                      : t('puzzles.notQuiteFallback')}
                  </p>
                  {!solved && puz && (
                    <div className="defeat-tip-box">
                      <div className="defeat-tip-label">{t('puzzles.tacticalHint')}</div>
                      <p className="defeat-tip-text">{puz.hint}</p>
                    </div>
                  )}
                  <div className="rank-actions">
                    <button
                      className={solved ? 'btn ghost' : 'btn crimson'}
                      onClick={() => {
                        setPuzzleHintOpen(false);
                        resetBattle();
                      }}
                    >
                      ↻ {t('puzzles.retryTrial')}
                    </button>
                    {solved && nextPuz ? (
                      <button
                        className="btn gold"
                        onClick={() => {
                          setPuzzleHintOpen(false);
                          startPuzzle(nextPuz.id);
                        }}
                      >
                        {t('puzzles.nextTrial')}
                      </button>
                    ) : (
                      <button
                        className="btn ghost"
                        onClick={() => {
                          setPuzzleHintOpen(false);
                          if (puzzleOriginRef.current === 'title') {
                            returnToTitle();
                          } else {
                            returnToRealmMap();
                          }
                          setPuzzlesOpen(true);
                        }}
                      >
                        ← 🧩 {t('realm.warAcademy')}
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })()}

          {game.winner && !isCutsceneActive && dialogueQueue.length === 0 && !activeTutorial && !activePuzzleId && (
            <VictoryRankModal
              winner={game.winner}
              winReason={game.winReason}
              missionTitle={
                localizedMission
                  ? `${t('realm.missionPrefix', { num: localizedMission.number })}: ${localizedMission.title}`
                  : currentMap.name
              }
              grade={lastGrade}
              returnLabel={
                activeMission
                  ? activeMission.number % 5 === 0
                    ? 'World Map →'
                    : 'Continue Campaign →'
                  : '← Realm Map'
              }
              onReturnToMap={() => {
                if (!activeMissionId && battleOriginRef.current === 'title') {
                  returnToTitle();
                } else {
                  returnToRealmMap();
                }
              }}
              onReplay={resetBattle}
            />
          )}
        </section>

        <aside className={`sidebar ${mobileDrawerOpen ? 'drawer-open' : ''}`}>
          {/* Interactive Minimap */}
          <div className="panel minimap-panel">
            <div className="panel-head">
              <h3>{t('battle.minimapTitle')}</h3>
              <span className="muted small">{t('battle.minimapHint')}</span>
            </div>
            <canvas
              ref={minimapRef}
              width={MINI_W}
              height={MINI_H}
              className="minimap-canvas"
              onMouseDown={(e) => {
                miniDragRef.current = true;
                panViaMinimap(e);
              }}
              onMouseMove={(e) => {
                if (miniDragRef.current) panViaMinimap(e);
              }}
              onMouseUp={() => {
                miniDragRef.current = false;
              }}
              onMouseLeave={() => {
                miniDragRef.current = false;
              }}
            />
          </div>

          {/* Action Menu when a move is staged */}
          {selectedUnit && pendingMoveTo && (
            <div className="panel action-panel">
              <h3>{getLocalizedUnitName(selectedUnit.type, lang)}</h3>
              <div className="action-buttons">
                {canStagedCapture && (
                  <button
                    className={`btn gold ${activeTutStep?.action.type === 'confirm_capture' ? 'tutorial-pulse' : ''}`}
                    onClick={confirmCapture}
                  >
                    ⚑ {t('battle.actionCapture')}
                  </button>
                )}
                {stagedHealables.map((ally) => {
                  const bonus = game.players[game.activeRealm].activeRelicId === 'healers_satchel' ? 10 : 0;
                  const afterHp = Math.min(ally.tandemPartnerHeroId ? 200 : 100, ally.hp + 50 + bonus);
                  const allyLabel = ally.heroId ? HERO_DEFS[ally.heroId].name : getLocalizedUnitName(ally.type, lang);
                  return (
                    <button
                      key={ally.id}
                      className="btn gold"
                      onClick={() => confirmHealAlly(ally.id)}
                    >
                      ✦ {t('battle.actionHeal', { target: allyLabel })} ({displayedHp(ally.hp)}→{displayedHp(afterHp)} HP)
                    </button>
                  );
                })}
                {stagedEnemies.map((enemy) => {
                  const p = computeCombatPreview(game, selectedUnit, pendingMoveTo, enemy);
                  const guaranteedKo = p.attackerDamageMin >= enemy.hp;
                  const likelyKo = !guaranteedKo && p.attackerDamageExpected >= enemy.hp;
                  const isTutTarget =
                    activeTutStep?.action.type === 'confirm_attack' &&
                    activeTutStep.action.targetUnitId === enemy.id;
                  return (
                    <button
                      key={enemy.id}
                      className={`btn danger ${isTutTarget ? 'tutorial-pulse' : ''}`}
                      onClick={() => confirmAttackUnit(enemy.id)}
                    >
                      <span>
                        ⚔ {t('battle.actionAttack', { target: getLocalizedUnitName(enemy.type, lang) })} (~{p.attackerDamageExpected})
                      </span>
                      {p.critLabel && (
                        <span className="crit-pill">⚡ {p.critLabel}</span>
                      )}
                      {p.galeSwoopActive && (
                        <span className="gale-pill">
                          ✦ {t('battle.actionSwoop', { dmg: p.galeSwoopSecondaryDamage ?? 0 })}
                        </span>
                      )}
                      {guaranteedKo ? (
                        <span className="ko-pill">☠ {t('forecast.ko')}</span>
                      ) : likelyKo ? (
                        <span className="ko-pill likely">☠ {t('forecast.likelyKo')}</span>
                      ) : !p.canCounter ? (
                        <span className="safe-pill">✓ {t('forecast.noCounter')}</span>
                      ) : (
                        <span className="ctr-pill">{t('battle.actionCtr', { dmg: p.counterDamageExpected })}</span>
                      )}
                    </button>
                  );
                })}
                {stagedGates.map((g) => {
                  const dmg = computeGateDamage(game, selectedUnit, pendingMoveTo);
                  return (
                    <button
                      key={`${g.x},${g.y}`}
                      className="btn danger"
                      onClick={() => confirmAttackGate(g)}
                    >
                      ⛏ {t('battle.actionBreachGate', { dmg })}
                    </button>
                  );
                })}
                {stagedUnloadables.map((cargo) => (
                  <button
                    key={cargo.id}
                    className={`btn gold ${unloadCargoId === cargo.id ? 'ready' : ''}`}
                    onClick={() => startUnloadCargo(cargo.id)}
                  >
                    ⬇ {t('battle.actionUnload', { unit: getLocalizedUnitName(cargo.type, lang) })}
                  </button>
                ))}
                {selectedUnit.tandemPartnerHeroId &&
                getDismountableTiles(game, selectedUnit, pendingMoveTo).length > 0 && (
                  <button
                    className={`btn gold ${dismountingTandem ? 'ready' : ''}`}
                    onClick={startDismountTandem}
                  >
                    ⬇ {t('battle.actionSplit', { hero: HERO_DEFS[selectedUnit.tandemPartnerHeroId].name })}
                  </button>
                )}
              <button className="btn primary" onClick={confirmWait}>
                  ✓ {t('battle.actionWaitHere')}
                </button>
                <button className="btn ghost" onClick={cancelSelection}>
                  {t('common.cancel')}
                </button>
              </div>
            </div>
          )}

          {/* Live Combat Preview */}
          {combatPreview && selectedUnit && hoveredUnit && (() => {
            const defTile = game.tiles[hoveredUnit.y]?.[hoveredUnit.x];
            const defTerrain = defTile ? TERRAIN_DEFS[defTile.terrain] : null;
            const guaranteedKo = combatPreview.attackerDamageMin >= hoveredUnit.hp;
            const likelyKo = !guaranteedKo && combatPreview.attackerDamageExpected >= hoveredUnit.hp;
            const expectedDefAfter = Math.max(0, hoveredUnit.hp - combatPreview.attackerDamageExpected);
            const expectedAtkAfter = combatPreview.canCounter
              ? Math.max(0, selectedUnit.hp - combatPreview.counterDamageExpected)
              : selectedUnit.hp;
            const counterLethal = combatPreview.canCounter && combatPreview.counterDamageExpected >= selectedUnit.hp;

            return (
              <div className={`panel preview-panel ${guaranteedKo || likelyKo ? 'is-lethal' : ''}`}>
                <div className="preview-head">
                  <h3>{t('forecast.yourAttack')}</h3>
                  {defTerrain && defTile && (
                    <span className="preview-terrain-badge">
                      {getLocalizedTerrainName(defTile.terrain, lang)} {defTerrain.defenseStars > 0 ? '★'.repeat(defTerrain.defenseStars) : '0★'}
                    </span>
                  )}
                </div>
                <div className="preview-grid">
                  <div>
                    <span className="muted">{t('forecast.yourAttack')}</span>
                    <div className="preview-dmg-row">
                      <strong className="dmg-out">
                        {combatPreview.attackerDamageExpected} dmg
                      </strong>
                      {combatPreview.critLabel && (
                        <span className="crit-pill">
                          ⚡ {combatPreview.critLabel} +{combatPreview.critBonus}%
                        </span>
                      )}
                      {combatPreview.galeSwoopActive && (
                        <span className="crit-pill">
                          ✦{' '}
                          {t('forecast.galeSwoop', {
                            dmg: combatPreview.galeSwoopSecondaryDamage ?? 0,
                          })}
                        </span>
                      )}
                      {combatPreview.royalAegisActive && (
                        <span className="vet-pill">🛡 {t('forecast.royalAegis')}</span>
                      )}
                      {(combatPreview.surroundShredStars ?? 0) > 0 && (
                        <span className="crit-pill">
                          ⚔ {t('forecast.surround', { stars: combatPreview.surroundShredStars ?? 0 })}
                        </span>
                      )}
                      {combatPreview.guardExhaustionPct !== undefined &&
                        combatPreview.guardExhaustionPct < 100 && (
                          <span className="crit-pill">
                            💥{' '}
                            {combatPreview.guardExhaustionPct === 0
                              ? t('forecast.guardBroken')
                              : t('forecast.guardHalf')}
                          </span>
                        )}
                      {combatPreview.brokenMoraleActive && (
                        <span className="crit-pill">🔥 {t('forecast.brokenMorale')}</span>
                      )}
                      {combatPreview.attackerVeteran && (
                        <span className="vet-pill">★ Vet</span>
                      )}
                      {guaranteedKo && <span className="ko-pill">☠ {t('forecast.ko')}</span>}
                      {likelyKo && <span className="ko-pill likely">☠ {t('forecast.likelyKo')}</span>}
                    </div>
                    <small>
                      {t('forecast.range', {
                        min: combatPreview.attackerDamageMin,
                        max: combatPreview.attackerDamageMax,
                        before: displayedHp(hoveredUnit.hp),
                        after: displayedHp(expectedDefAfter),
                      })}
                      {combatPreview.attackerInAura && previewFrom
                        ? (() => {
                            const mod = getCombatModifiers(game, selectedUnit.owner, previewFrom);
                            const atkBonus = mod.offense - 100;
                            return mod.bondName
                              ? ` · ✦ ${mod.bondName} (+${atkBonus}%)`
                              : ` · ★ Aura (+${atkBonus}%)`;
                          })()
                        : ''}
                    </small>
                  </div>
                  <div>
                    <span className="muted">{t('forecast.counter')}</span>
                    <div className="preview-dmg-row">
                      {guaranteedKo ? (
                        <strong className="dmg-safe">✓ {t('forecast.ko')}</strong>
                      ) : combatPreview.canCounter ? (
                        <>
                          <strong className="dmg-in">
                            {combatPreview.counterDamageExpected} dmg
                          </strong>
                          {counterLethal && <span className="ko-pill">⚠ {t('forecast.ko')}</span>}
                        </>
                      ) : (
                        <strong className="dmg-safe">✓ {t('forecast.noCounter')}</strong>
                      )}
                    </div>
                    {combatPreview.canCounter && !guaranteedKo && (
                      <small>
                        {t('battle.yourHpRange', {
                          min: combatPreview.counterDamageMin,
                          max: combatPreview.counterDamageMax,
                          before: displayedHp(selectedUnit.hp),
                          after: displayedHp(expectedAtkAfter),
                        })}
                      </small>
                    )}
                  </div>
                </div>
              </div>
            );
          })()}

          {/* Tile & Unit Inspector */}
          <div className="panel inspector-panel">
            <h3>{t('battle.inspectedTile')}</h3>
            {inspectTile ? (
              <div className="inspect-body">
                <div className="inspect-row">
                  <strong>{getLocalizedTerrainName(inspectTile.terrain, lang)}</strong>
                  <span>{'★'.repeat(TERRAIN_DEFS[inspectTile.terrain].defenseStars) || '0★'}</span>
                </div>
                  <p className="muted small">
                    {getLocalizedTerrainDescription(inspectTile.terrain, lang)}
                  </p>
                {inspectTile.terrain === 'gate' && (
                  <p className="gate-hp">
                    {t('battle.gateIntegrity')}: <strong>{inspectTile.gateHp ?? MAX_GATE_HP}/{MAX_GATE_HP}</strong>
                  </p>
                )}
                {inspectTile.supplyGold && inspectTile.supplyGold > 0 && (
                  <p className="gate-hp">
                    💰 <strong>+{inspectTile.supplyGold.toLocaleString()}G</strong>
                  </p>
                )}
                {inspectUnit && (
                  <div className="unit-inspect">
                    <div className="inspect-row">
                      <strong>
                        {inspectUnit.heroId
                          ? `★ ${HERO_DEFS[inspectUnit.heroId].name}`
                          : getLocalizedUnitName(inspectUnit.type, lang)}
                        {inspectUnit.veteran && (
                          <span className="vet-pill">
                            ★ {t('cutscene.vet')}
                          </span>
                        )}
                      </strong>
                      <span>
                        HP {displayedHp(inspectUnit.hp)}/{inspectUnit.tandemPartnerHeroId ? 20 : 10} ({inspectUnit.hp})
                      </span>
                    </div>
                    {inspectUnit.tandemPartnerHeroId && (
                      <p className="gate-hp" style={{ color: '#e879f9' }}>
                        ✦ + <strong>{HERO_DEFS[inspectUnit.tandemPartnerHeroId].name}</strong> (200 HP · 2×)
                      </p>
                    )}
                    <p className="muted small">{getLocalizedUnitDescription(inspectUnit.type, lang)}</p>
                    {inspectUnit.cargo && inspectUnit.cargo.length > 0 && (
                      <p className="gate-hp">
                        <strong>
                          {inspectUnit.cargo.map((c) => getLocalizedUnitName(c.type, lang)).join(', ')}
                        </strong>
                      </p>
                    )}
                    {(() => {
                      const covering = getCoveringHeroes(game, inspectUnit.owner, inspectUnit);
                      const shrines = getShrineBonuses(game, inspectUnit.owner);
                      const hasShrines = shrines.offense > 0 || shrines.defense > 0 || shrines.valorPerTurn > 0;
                      if (covering.length === 0 && !hasShrines) return null;
                      const mod = getCombatModifiers(game, inspectUnit.owner, inspectUnit);
                      const bond = getActiveBondAt(game, inspectUnit.owner, inspectUnit);
                      const atkDelta = mod.offense - 100;
                      const defDelta = mod.defense - 100;
                      const tierClass =
                        covering.length >= 3 ? 'mega' : covering.length === 2 ? 'bond' : 'single';
                      const heroNames = covering.map((h) => HERO_DEFS[h.heroId!].name).join(' + ');
                      const title =
                        covering.length >= 3
                          ? `♛ Crown of Four (${covering.length} Sisters!)`
                          : bond
                            ? `✦ ${bond.name} (${heroNames})`
                            : covering.length === 1
                              ? `★ ${heroNames}’s Command Aura`
                              : `⛩ Held Shrine Blessings`;

                      return (
                        <div className={`aura-breakdown ${tierClass}`}>
                          <strong>{title}</strong>
                          <div className="aura-pills">
                            {atkDelta > 0 && <span>+{atkDelta}% Atk</span>}
                            {defDelta > 0 && <span>+{defDelta}% Def</span>}
                            {bond && bond.moveBonus > 0 && <span>+{bond.moveBonus} Move</span>}
                            {bond && bond.turnHeal > 0 && <span>+{bond.turnHeal} HP/turn</span>}
                            {shrines.valorPerTurn > 0 && (
                              <span>+{shrines.valorPerTurn} Valor/t</span>
                            )}
                            {inspectUnit.heroId && covering.length >= 2 && (
                              <span className="res-pill">2× Power Resonance</span>
                            )}
                          </div>
                        </div>
                      );
                    })()}
                  </div>
                )}
              </div>
            ) : (
              <p className="muted small">{t('battle.inspectHint')}</p>
            )}
          </div>

          {/* Battle Log */}
          <div className="panel log-panel">
            <h3>{t('battle.battleLog')}</h3>
            <ul className="log-list">
              {[...game.log].reverse().slice(0, 8).map((entry, idx) => (
                <li key={idx}>{getLocalizedBattleLog(entry, lang)}</li>
              ))}
            </ul>
          </div>
        </aside>
      </main>

      {/* Phase 9.2 — Citadel Defense 2.0 Between-Wave Tactical Boon Picker */}
      {pendingDefenseBoons && (
        <div className="modal-backdrop">
          <div className="settings-modal" role="dialog" style={{ maxWidth: 520 }}>
            <div className="settings-header">
              <h2>✨ {t('defense.boonTitle', { wave: citadelDefenseWave ?? 2 })}</h2>
            </div>
            <div className="settings-body" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <p className="muted small">{t('defense.boonSubtitle')}</p>
              {pendingDefenseBoons.map((boon) => (
                <button
                  key={boon.id}
                  type="button"
                  className="wr-card"
                  style={{ textAlign: 'left', width: '100%' }}
                  onClick={() => pickDefenseBoon(boon.id)}
                >
                  <div className="wr-card-top">
                    <strong>
                      {boon.icon} {boon.name}
                    </strong>
                  </div>
                  <p className="muted small">{boon.description}</p>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
