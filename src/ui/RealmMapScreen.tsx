import { useEffect, useRef, useState } from 'react';
import { AI_DIFFICULTY_LIST, type AiDifficulty } from '@/ai/profiles';
import {
  ALL_CAMPAIGN_MISSIONS,
  CAMPAIGN_CHAPTERS,
  EPILOGUE_MISSIONS,
  IRON_CROWN_MISSIONS,
  TOTAL_STORY_MISSIONS,
} from '@/data/campaign';
import {
  CAMPAIGN_INTERLUDES,
  getPendingTheaterInterlude,
  getPendingWorldInterlude,
  isInterludeUnlocked,
  type MapInterlude,
} from '@/data/campaign/interludes';
import { getSisterBondDef, HERO_DEFS, SOLARIA_HEROES } from '@/data/heroes';
import { MAP_LIST, MAP_REGISTRY, type MapId } from '@/data/maps';
import { getUnlockedRelics, RELIC_DEFS } from '@/data/relics';
import { PUZZLE_TRIALS } from '@/data/puzzles';
import { countUnreadSupports } from '@/data/supports';
import type { MissionDef } from '@/engine/campaign';
import type { MissionChallengeFlags } from '@/engine/citadelDefense';
import type { HeroId, RelicId } from '@/engine/types';
import { renderUnitSpriteIcon, TILE_SIZE } from '@/renderer/pixelRenderer';
import { CharacterPortrait } from '@/ui/CharacterPortrait';
import {
  PLAYER_PROFILES,
  type CampaignBranch,
  type CampaignProgress,
  type PlayerProfileId,
  type ProfileCustomization,
  type ProfileSummary,
  type QuicksaveData,
} from '@/store/persistence';
import {
  getLocalizedDifficultyName,
  getLocalizedMission,
  useI18n,
} from '@/i18n';
import { SettingsModal } from '@/ui/SettingsModal';
import { CampfireModal } from '@/ui/CampfireModal';
import { CouncilChoiceModal } from '@/ui/CouncilChoiceModal';
import { DialogueOverlay } from '@/ui/DialogueOverlay';
import { MapPreviewCanvas } from '@/ui/MapPreviewCanvas';
import { ProfileModal } from '@/ui/ProfileModal';
import type { RealmReturnTarget } from '@/store/gameStore';
import { RealmMapArt, type RealmArtKey } from '@/ui/RealmMapArt';
import { TrophyModal } from '@/ui/TrophyModal';

interface RealmMapScreenProps {
  returnTarget?: RealmReturnTarget | null;
  activeProfileId: PlayerProfileId;
  profileSummaries: Partial<Record<PlayerProfileId, ProfileSummary>>;
  progress: CampaignProgress;
  quicksave: QuicksaveData | null;
  onSwitchProfile: (profileId: PlayerProfileId) => void;
  onResetProfile: (profileId: PlayerProfileId) => void;
  onUpdateProfile?: (profileId: PlayerProfileId, custom: ProfileCustomization) => void;
  onReloadSaves: () => void;
  onStartMission: (
    mission: MissionDef,
    heroOverride?: HeroId,
    difficultyOverride?: AiDifficulty,
    partnerHeroIds?: HeroId[],
    challengeFlags?: MissionChallengeFlags
  ) => void;
  onQuickLaunchMap: (mapId: MapId) => void;
  onResumeQuicksave: () => void;
  onChooseBranch: (branch: CampaignBranch) => void;
  onOpenWarRoom: () => void;
  onOpenPuzzles: () => void;
  onOpenCodex: () => void;
  onStartTutorial: () => void;
  onMarkSupportRead: (supportId: string) => void;
  onMarkInterludeSeen: (interludeId: string) => void;
  onDevMarkMissionCleared: (missionId: string) => void;
  onDevResetSeenInterludes: () => void;
  devMode?: boolean;
  onToggleDevMode?: () => void;
  onEquipRelic: (relicId: RelicId | null) => void;
  bgmOn: boolean;
  onToggleBgm: () => void;
  onReturnToTitle?: () => void;
}

const WORLD_REGION_POS: Record<
  RealmArtKey,
  { x: number; y: number; regionTitle: string; lockHint: string }
> = {
  act1: {
    x: 18,
    y: 64,
    regionTitle: 'Solaria Heartland',
    lockHint: 'Always unlocked',
  },
  act2_bulwark: {
    x: 47,
    y: 59,
    regionTitle: 'Solaria Borderlands',
    lockHint: 'Clear Act I & choose Bulwark',
  },
  act3_bulwark: {
    x: 22,
    y: 34,
    regionTitle: 'Solaria’s Gates',
    lockHint: 'Clear Act II-B Bulwark',
  },
  act2_vanguard: {
    x: 69,
    y: 80,
    regionTitle: 'Shattered Archipelago',
    lockHint: 'Clear Act I & choose Vanguard',
  },
  act3_vanguard: {
    x: 81,
    y: 34,
    regionTitle: 'Obsidian Frontier',
    lockHint: 'Clear Act II-A Vanguard',
  },
  epilogue: {
    x: 52,
    y: 34,
    regionTitle: 'After the Crown',
    lockHint: 'Clear Act III Finale',
  },
  iron_crown: {
    x: 84,
    y: 56,
    regionTitle: 'The Iron Crown',
    lockHint: 'Clear Act III Finale',
  },
};

function MissionPinIcon({
  cleared,
  selected,
}: {
  cleared: boolean;
  selected: boolean;
}) {
  if (cleared) {
    // Planted Solaria Royal Pennant Flag
    return (
      <svg viewBox="0 0 36 38" className="pin-svg pin-banner-svg" aria-hidden="true">
        <ellipse cx="13" cy="34" rx="7" ry="2.6" fill="rgba(24,14,6,0.45)" />
        <line x1="12" y1="6" x2="12" y2="34" stroke="#2c1a0e" strokeWidth="3.6" strokeLinecap="round" />
        <line x1="12" y1="6" x2="12" y2="34" stroke="#d4a84b" strokeWidth="2" strokeLinecap="round" />
        <circle cx="12" cy="5.5" r="2.4" fill="#fde047" stroke="#2c1a0e" strokeWidth="1.2" />
        <path
          d="M 13.5 8 Q 22 7 32 10.5 L 26.5 15 L 32 19.5 Q 22 20.5 13.5 19 Z"
          fill={selected ? '#2563eb' : '#1d4ed8'}
          stroke="#2c1a0e"
          strokeWidth="1.6"
          strokeLinejoin="round"
        />
        <path
          d="M 14.5 10 Q 21 9.5 28 11.5 L 24 15 L 28 18 Q 21 18.5 14.5 17.5 Z"
          fill="none"
          stroke="#facc15"
          strokeWidth="0.9"
        />
        <circle cx="19.5" cy="14" r="2.1" fill="#fde047" />
      </svg>
    );
  }
  // Crossed Gleaming Battle Swords for Active/Next Battle
  return (
    <svg viewBox="0 0 38 38" className="pin-svg pin-swords-svg" aria-hidden="true">
      <circle
        cx="19"
        cy="20"
        r="13"
        fill="rgba(30, 58, 138, 0.52)"
        stroke={selected ? '#fde047' : '#d4a84b'}
        strokeWidth="2"
      />
      <g stroke="#2c1a0e" strokeWidth="3.4" strokeLinecap="round">
        <line x1="10" y1="29" x2="28" y2="11" />
        <line x1="28" y1="29" x2="10" y2="11" />
      </g>
      <g stroke="#f8fafc" strokeWidth="1.8" strokeLinecap="round">
        <line x1="10.5" y1="28.5" x2="27.5" y2="11.5" />
        <line x1="27.5" y1="28.5" x2="10.5" y2="11.5" />
      </g>
      <line x1="11" y1="24" x2="15" y2="28" stroke="#facc15" strokeWidth="2.4" strokeLinecap="round" />
      <line x1="27" y1="24" x2="23" y2="28" stroke="#facc15" strokeWidth="2.4" strokeLinecap="round" />
    </svg>
  );
}

function BriefingPortrait({ heroId }: { heroId: HeroId }) {
  return <CharacterPortrait id={heroId} expression="determined" className="briefing-vs-face" />;
}

function HeroNodeSprite({ heroId }: { heroId: HeroId }) {
  const ref = useRef<HTMLCanvasElement | null>(null);
  useEffect(() => {
    const c = ref.current;
    if (!c) return;
    const ctx = c.getContext('2d');
    if (!ctx) return;
    renderUnitSpriteIcon(ctx, HERO_DEFS[heroId].unitType, 'solaria', heroId);
  }, [heroId]);
  return (
    <canvas
      ref={ref}
      width={TILE_SIZE}
      height={TILE_SIZE}
      className="node-hero-sprite"
      aria-hidden="true"
    />
  );
}

export function RealmMapScreen({
  returnTarget,
  activeProfileId,
  profileSummaries,
  progress,
  quicksave,
  onSwitchProfile,
  onResetProfile,
  onUpdateProfile,
  onReloadSaves,
  onStartMission,
  onQuickLaunchMap,
  onResumeQuicksave,
  onChooseBranch,
  onOpenWarRoom,
  onOpenPuzzles,
  onOpenCodex,
  onStartTutorial,
  onMarkSupportRead,
  onMarkInterludeSeen,
  onDevMarkMissionCleared,
  onDevResetSeenInterludes,
  devMode: externalDevMode,
  onToggleDevMode,
  onEquipRelic,
  bgmOn,
  onToggleBgm,
  onReturnToTitle,
}: RealmMapScreenProps) {
  const { lang, t } = useI18n();
  const [viewMode, setViewMode] = useState<'world' | 'theater'>(
    () => returnTarget?.viewMode ?? 'world'
  );
  const [isCompactViewport, setIsCompactViewport] = useState(() =>
    typeof window !== 'undefined'
      ? window.matchMedia('(max-width: 900px), (max-height: 560px)').matches
      : false
  );
  const [missionModalOpen, setMissionModalOpen] = useState(false);
  const [challengeFlags, setChallengeFlags] = useState<MissionChallengeFlags>({});
  const [chapterId, setChapterId] = useState<RealmArtKey>(
    () => returnTarget?.chapterId ?? 'act1'
  );
  const briefingLayout = isCompactViewport ? 'modal' : 'panel';
  const [selectedId, setSelectedId] = useState<string>(
    () => returnTarget?.selectMissionId ?? ALL_CAMPAIGN_MISSIONS[0].id
  );
  const [activeInterlude, setActiveInterlude] = useState<MapInterlude | null>(null);
  const [revealingMissionId, setRevealingMissionId] = useState<string | null>(null);
  const [revealingChapterId, setRevealingChapterId] = useState<RealmArtKey | null>(null);
  const localSeenInterludesRef = useRef<Set<string>>(new Set());

  // Reset synchronous seen-interlude guard whenever switching player profiles
  useEffect(() => {
    localSeenInterludesRef.current.clear();
  }, [activeProfileId]);
  const [finaleHero, setFinaleHero] = useState<HeroId>('wren');
  const [partnerHero, setPartnerHero] = useState<HeroId | null>(null);
  const [difficultyOverride, setDifficultyOverride] = useState<AiDifficulty | null>(null);
  const [localDevMode, setLocalDevMode] = useState(false);
  const devMode = externalDevMode ?? localDevMode;
  const setDevMode = (updater: boolean | ((v: boolean) => boolean)) => {
    if (onToggleDevMode) {
      const next = typeof updater === 'function' ? updater(devMode) : updater;
      if (next !== devMode) onToggleDevMode();
    } else {
      setLocalDevMode(updater);
    }
  };
  const [devMenuOpen, setDevMenuOpen] = useState(false);
  const [unlockAll, setUnlockAll] = useState(false);
  const [hubMenuOpen, setHubMenuOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const devMenuRef = useRef<HTMLDivElement | null>(null);
  const hubMenuRef = useRef<HTMLDivElement | null>(null);
  const [councilOpen, setCouncilOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [trophyOpen, setTrophyOpen] = useState(false);
  const [campfireOpen, setCampfireOpen] = useState(false);

  const rawActiveProfile =
    PLAYER_PROFILES.find((p) => p.id === activeProfileId) ?? PLAYER_PROFILES[0];
  const activeProfile = {
    ...rawActiveProfile,
    name:
      profileSummaries[rawActiveProfile.id]?.customName ||
      t('profile.defaultName', { n: rawActiveProfile.slotNumber }),
  };

  const completedCount = Object.keys(progress.completed).length;
  const act1Cleared = Boolean(progress.completed.act1_m5);
  const act2ACleared = Boolean(progress.completed.act2a_m10);
  const act2BCleared = Boolean(progress.completed.act2b_m10);
  const finaleCleared = Boolean(progress.completed.act3a_m15 || progress.completed.act3b_m15);
  const unreadSupports = countUnreadSupports(progress, devMode);

  // Automatically use Full Map + Deployment Modal on mobile/short viewports, Compact Panel on desktop
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mq = window.matchMedia('(max-width: 900px), (max-height: 560px)');
    const onChange = (e: MediaQueryListEvent) => {
      setIsCompactViewport(e.matches);
      if (!e.matches) setMissionModalOpen(false);
    };
    setIsCompactViewport(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  // Automatically open the Rebel Council choice after Act I (Mission 5) AND its closing interlude finish
  const act1ClosingInterludeSeen = (progress.seenInterludes ?? []).includes(
    'interlude_act1_complete'
  );
  useEffect(() => {
    if (act1Cleared && !progress.chosenBranch && !activeInterlude && act1ClosingInterludeSeen) {
      setCouncilOpen(true);
    }
  }, [act1Cleared, progress.chosenBranch, activeInterlude, act1ClosingInterludeSeen]);

  // Keyboard shortcut Ctrl+Shift+D toggles Dev Mode; Esc or click-outside closes Dev dropdown
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.ctrlKey && e.shiftKey && e.key.toLowerCase() === 'd') {
        e.preventDefault();
        setDevMode((v) => !v);
      } else if (e.key === 'Escape') {
        setDevMenuOpen(false);
        setHubMenuOpen(false);
      }
    };
    const onClickOutside = (e: MouseEvent) => {
      if (devMenuRef.current && !devMenuRef.current.contains(e.target as Node)) {
        setDevMenuOpen(false);
      }
      if (hubMenuRef.current && !hubMenuRef.current.contains(e.target as Node)) {
        setHubMenuOpen(false);
      }
    };
    window.addEventListener('keydown', onKey);
    window.addEventListener('mousedown', onClickOutside);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('mousedown', onClickOutside);
    };
  }, []);

  const allChapters: Array<{
    id: RealmArtKey;
    label: string;
    shortLabel: string;
    branch: 'shared' | 'vanguard' | 'bulwark';
    missions: MissionDef[];
  }> = [
    ...CAMPAIGN_CHAPTERS,
    {
      id: 'epilogue',
      label: 'Epilogue — After the Crown',
      shortLabel: 'Epilogue',
      branch: 'shared',
      missions: EPILOGUE_MISSIONS,
    },
    {
      id: 'iron_crown',
      label: 'The Iron Crown — Villain Mini-Campaign',
      shortLabel: 'Iron Crown',
      branch: 'shared',
      missions: IRON_CROWN_MISSIONS,
    },
  ];

  function isChapterUnlocked(id: RealmArtKey): boolean {
    if (devMode || unlockAll) return true;
    if (id === 'act1') return true;
    if (id === 'act2_vanguard') return act1Cleared && progress.chosenBranch === 'vanguard';
    if (id === 'act3_vanguard') return act2ACleared && progress.chosenBranch === 'vanguard';
    if (id === 'act2_bulwark') return act1Cleared && progress.chosenBranch === 'bulwark';
    if (id === 'act3_bulwark') return act2BCleared && progress.chosenBranch === 'bulwark';
    if (id === 'epilogue' || id === 'iron_crown') return finaleCleared;
    return false;
  }

  const visibleChapters = allChapters.filter((ch) => isChapterUnlocked(ch.id));
  const chapter =
    visibleChapters.find((c) => c.id === chapterId) ?? visibleChapters[0];
  const selectedMission =
    chapter.missions.find((m) => m.id === selectedId) ?? chapter.missions[0];
  const localizedMission = getLocalizedMission(selectedMission, lang);
  const effectiveDifficulty = difficultyOverride ?? selectedMission.difficulty;
  const defaultDifficultyLabel = getLocalizedDifficultyName(
    selectedMission.difficulty,
    lang
  );

  function isUnlocked(mission: MissionDef): boolean {
    if (devMode && unlockAll) return true;
    if (mission.isSecret) {
      return Boolean(progress.unlockedSecrets?.includes(mission.id));
    }
    if (!mission.requiresMissionId) return true;
    return Boolean(progress.completed[mission.requiresMissionId]);
  }

  function enterTheater(id: RealmArtKey) {
    const ch = allChapters.find((c) => c.id === id);
    if (!ch || !isChapterUnlocked(id)) return;
    setChapterId(id);
    // Auto-select the next unplayed unlocked mission in this theater
    const nextUnplayed =
      ch.missions.find((m) => isUnlocked(m) && !progress.completed[m.id]) ??
      ch.missions[0];
    setSelectedId(nextUnplayed.id);
    setViewMode('theater');
  }

  const record = progress.completed[selectedMission.id];
  const unlocked = isUnlocked(selectedMission);
  const displayLeadHero = selectedMission.allowHeroChoice
    ? finaleHero
    : selectedMission.solariaHero;

  const hasPartnerPicker =
    Boolean(selectedMission.isSecret) ||
    (selectedMission.number >= 5 && selectedMission.number < 15) ||
    (selectedMission.number >= 16 && selectedMission.number <= 19);
  const partnerChoices = SOLARIA_HEROES.filter((h) => h !== selectedMission.solariaHero);
  const activePartner =
    partnerHero && partnerChoices.includes(partnerHero)
      ? partnerHero
      : partnerChoices[0];
  const unlockedRelics = getUnlockedRelics(progress, devMode);
  const equippedRelicId = progress.equippedRelicId ?? null;
  const activeBond = hasPartnerPicker
    ? getSisterBondDef([selectedMission.solariaHero, activePartner])
    : null;

  // Auto-trigger unseen World Map / Theater Map March Interludes
  useEffect(() => {
    if (activeInterlude) return;
    const mergedSeen = Array.from(
      new Set([...(progress.seenInterludes ?? []), ...localSeenInterludesRef.current])
    );
    if (viewMode === 'world') {
      const pending = getPendingWorldInterlude(
        progress.completed,
        mergedSeen,
        progress.chosenBranch
      );
      if (pending) setActiveInterlude(pending);
    } else {
      const pending = getPendingTheaterInterlude(
        chapter.id,
        progress.completed,
        mergedSeen,
        progress.chosenBranch
      );
      if (pending) setActiveInterlude(pending);
    }
  }, [
    viewMode,
    chapter.id,
    progress.completed,
    progress.seenInterludes,
    progress.chosenBranch,
    activeInterlude,
  ]);

  function finishActiveInterlude() {
    if (!activeInterlude) return;
    const finished = activeInterlude;
    // Mark seen synchronously so the effect never re-triggers while IndexedDB persists
    localSeenInterludesRef.current.add(finished.id);
    setActiveInterlude(null);
    onMarkInterludeSeen(finished.id);
    if (finished.revealsMissionId) {
      const targetId = finished.revealsMissionId;
      setRevealingMissionId(targetId);
      setSelectedId(targetId);
      window.setTimeout(() => {
        setRevealingMissionId((curr) => (curr === targetId ? null : curr));
      }, 1900);
    }
    if (finished.revealsChapterId) {
      const targetChapter = finished.revealsChapterId;
      setRevealingChapterId(targetChapter);
      window.setTimeout(() => {
        setRevealingChapterId((curr) => (curr === targetChapter ? null : curr));
      }, 2400);
    }
  }

  function replayLatestTheaterInterlude() {
    const matching = CAMPAIGN_INTERLUDES.filter(
      (item) =>
        item.surface === chapter.id &&
        isInterludeUnlocked(item, progress.completed, progress.chosenBranch)
    );
    const latest = matching[matching.length - 1];
    if (latest) {
      setRevealingMissionId(null);
      setActiveInterlude(latest);
    }
  }

  function deploySelectedMission() {
    const chosenPartner = hasPartnerPicker ? [activePartner] : undefined;
    const isCleared = Boolean(progress.completed[selectedMission.id]);
    const activeFlags =
      isCleared && (challengeFlags.forcedFog || challengeFlags.lowGold || challengeFlags.ironman)
        ? challengeFlags
        : undefined;
    setMissionModalOpen(false);
    onStartMission(
      selectedMission,
      selectedMission.allowHeroChoice ? finaleHero : undefined,
      effectiveDifficulty,
      chosenPartner,
      activeFlags
    );
  }

  return (
    <div className="realm-shell">
      <header className="top-bar">
        <div className="brand">
          <h1>Crown &amp; Citadel</h1>
          <span className="subtitle">
            {t('realm.missionsCleared', {
              cleared: completedCount,
              total: TOTAL_STORY_MISSIONS,
            })}
          </span>
        </div>

        <div className="top-actions">
          <button
            className="btn ghost profile-pill-btn"
            onClick={() => setProfileOpen(true)}
            title="Switch player save profile"
          >
            👤 {activeProfile.name}
          </button>

          {quicksave && (
            <button className="btn primary" onClick={onResumeQuicksave}>
              ▶ {t('title.continue')} ({t('title.turn', { turn: quicksave.game.turn })})
            </button>
          )}

          <div className="hub-popover-wrap" ref={hubMenuRef}>
            <button
              className={`btn ghost ${hubMenuOpen ? 'dev-active' : ''}`}
              onClick={() => setHubMenuOpen((v) => !v)}
              title={t('realm.hubTitle')}
            >
              🏰 {t('realm.hub')}
              {unreadSupports > 0 && (
                <span className="campfire-unread-pill">{unreadSupports}</span>
              )}
              {' ▾'}
            </button>

            {hubMenuOpen && (
              <div className="hub-popover" role="menu" aria-label={t('realm.hubTitle')}>
                <button
                  className="btn ghost"
                  onClick={() => {
                    setHubMenuOpen(false);
                    setCampfireOpen(true);
                  }}
                >
                  🔥 {t('realm.campfire')}
                  {unreadSupports > 0 && (
                    <span className="campfire-unread-pill">{unreadSupports}</span>
                  )}
                </button>
                <button
                  className="btn ghost"
                  onClick={() => {
                    setHubMenuOpen(false);
                    setTrophyOpen(true);
                  }}
                >
                  🏆 {t('realm.trophies')}
                </button>
                {act1Cleared && (
                  <button
                    className="btn gold"
                    onClick={() => {
                      setHubMenuOpen(false);
                      setCouncilOpen(true);
                    }}
                  >
                    ⚖ {t('realm.council')}
                    {progress.chosenBranch
                      ? `: ${
                          progress.chosenBranch === 'vanguard'
                            ? t('realm.vanguard')
                            : t('realm.bulwark')
                        }`
                      : ''}
                  </button>
                )}
                <button
                  className="btn ghost"
                  onClick={() => {
                    setHubMenuOpen(false);
                    onStartTutorial();
                  }}
                >
                  🎓 {t('title.tutorial')}
                </button>
                <button
                  className="btn ghost"
                  onClick={() => {
                    setHubMenuOpen(false);
                    onOpenPuzzles();
                  }}
                >
                  🧩 {t('realm.warAcademy')} ({(progress.solvedPuzzles ?? []).length}/{PUZZLE_TRIALS.length})
                </button>
              </div>
            )}
          </div>

          <button className="btn gold" onClick={onOpenWarRoom}>
            ⚔ {t('realm.warRoom')}
          </button>
          <button className="btn ghost" onClick={onOpenCodex} title={t('codex.title')}>
            📖 {t('realm.codex')}
          </button>
          <button
            className="btn ghost"
            onClick={() => setSettingsOpen(true)}
            title={t('settings.title')}
            aria-label={t('settings.title')}
          >
            ⚙
          </button>
          {onReturnToTitle && (
            <button
              className="btn ghost"
              onClick={onReturnToTitle}
              title={t('realm.backToTitle')}
            >
              ⌂ <span className="desktop-only">{t('realm.backToTitle')}</span>
            </button>
          )}
          {(devMode || unlockAll) && (
            <div className="dev-popover-wrap" ref={devMenuRef}>
              <button
                className={`btn ghost ${devMode || unlockAll ? 'dev-active' : ''}`}
                onClick={() => setDevMenuOpen((v) => !v)}
                title="Open Development Tools menu (Ctrl+Shift+D toggles Dev Mode)"
              >
                🛠 Dev: ON ▾
              </button>

            {devMenuOpen && (
              <div className="dev-popover" role="region" aria-label="Developer Tools">
                <button
                  className={`btn ghost ${devMode ? 'dev-active' : ''}`}
                  onClick={() => {
                    setDevMode((v) => {
                      const next = !v;
                      if (!next) setUnlockAll(false);
                      return next;
                    });
                  }}
                  title="Show all campaign chapters, Epilogue, and all 18 Campfire Supports"
                >
                  🛠 Dev Mode: {devMode ? 'ON' : 'OFF'}
                </button>
                <button
                  className={`btn ghost ${unlockAll ? 'dev-active' : ''}`}
                  onClick={() => {
                    setUnlockAll((v) => {
                      const next = !v;
                      if (next) setDevMode(true);
                      return next;
                    });
                  }}
                  title="Unlock all individual missions for testing"
                >
                  🔓 Unlock All Missions: {unlockAll ? 'ON' : 'OFF'}
                </button>
                <button
                  className="btn gold"
                  onClick={() => {
                    setDevMenuOpen(false);
                    setCouncilOpen(true);
                  }}
                  title="Open Rebel Council branch selector (Vanguard vs. Bulwark)"
                >
                  ⚖ Rebel Council
                  {progress.chosenBranch
                    ? `: ${progress.chosenBranch === 'vanguard' ? 'Vanguard' : 'Bulwark'}`
                    : ''}
                </button>
                {viewMode === 'theater' && (
                  <button
                    className="btn primary"
                    onClick={() => {
                      const mid = selectedMission.id;
                      const isActFinale =
                        mid === 'act1_m5' ||
                        mid === 'act2a_m10' ||
                        mid === 'act2b_m10' ||
                        mid === 'act3a_m15' ||
                        mid === 'act3b_m15';
                      setDevMenuOpen(false);
                      onDevMarkMissionCleared(mid);
                      if (isActFinale) {
                        setViewMode('world');
                      }
                    }}
                    title="Flag the currently selected mission as cleared to preview its March Interlude and dot-by-dot trail reveal"
                  >
                    ✅ Mark M{selectedMission.number} Cleared ({selectedMission.title})
                  </button>
                )}
                <button
                  className="btn ghost"
                  onClick={() => {
                    localSeenInterludesRef.current.clear();
                    setDevMenuOpen(false);
                    onDevResetSeenInterludes();
                  }}
                  title="Reset seen story interludes for this profile so they replay automatically"
                >
                  🔄 Reset Seen Interludes
                </button>
                <button
                  className="btn danger"
                  onClick={() => {
                    if (
                      window.confirm(
                        `Reset all campaign progress for "${activeProfile.name}" back to Mission 1?`
                      )
                    ) {
                      localSeenInterludesRef.current.clear();
                      setActiveInterlude(null);
                      setRevealingMissionId(null);
                      setDevMenuOpen(false);
                      setChapterId('act1');
                      setSelectedId(ALL_CAMPAIGN_MISSIONS[0].id);
                      setViewMode('world');
                      onResetProfile(activeProfileId);
                    }
                  }}
                  title="Wipe this profile's campaign progress and start fresh from the Opening Prologue"
                >
                  🗑 Reset {activeProfile.name}&apos;s Progress
                </button>
                <select
                  className="quick-jump-select"
                  value=""
                  onChange={(e) => {
                    const val = e.target.value;
                    if (!val) return;
                    setDevMenuOpen(false);
                    if (val.startsWith('mission:')) {
                      const m = [
                        ...ALL_CAMPAIGN_MISSIONS,
                        ...EPILOGUE_MISSIONS,
                        ...IRON_CROWN_MISSIONS,
                      ].find((x) => x.id === val.slice(8));
                      if (m) onStartMission(m, undefined, effectiveDifficulty);
                    } else if (val.startsWith('map:')) {
                      onQuickLaunchMap(val.slice(4) as MapId);
                    }
                  }}
                  title="Jump straight into any campaign mission, epilogue, or skirmish map"
                >
                  <option value="">⚡ Jump to Any Mission / Map…</option>
                  {allChapters.map((ch) => (
                    <optgroup key={ch.id} label={ch.label}>
                      {ch.missions.map((m) => (
                        <option key={m.id} value={`mission:${m.id}`}>
                          M{m.number}
                          {m.branch === 'vanguard' ? 'A' : m.branch === 'bulwark' ? 'B' : ''}: {m.title} (
                          {HERO_DEFS[m.solariaHero].name})
                        </option>
                      ))}
                    </optgroup>
                  ))}
                  <optgroup label={`All ${MAP_LIST.length} Skirmish Battlefields`}>
                    {MAP_LIST.map((mp) => (
                      <option key={mp.id} value={`map:${mp.id}`}>
                        {mp.name} ({mp.sizeLabel})
                      </option>
                    ))}
                  </optgroup>
                </select>
              </div>
            )}
            </div>
          )}
        </div>
      </header>

      {/* LEVEL 1: CONTINENTAL WORLD MAP OVERVIEW */}
      {viewMode === 'world' ? (
        <main className="world-atlas-stage">
          <div className="world-atlas-frame">
            <div
              className="realm-illustrated-bg world"
              style={{ backgroundImage: `url('./maps/world-continent.jpg')` }}
              aria-hidden="true"
            />
            <div className="realm-map-vignette world" aria-hidden="true" />

            <div className="world-atlas-banner">
              <h2>{t('world.bannerTitle')}</h2>
              <p>{t('world.bannerSubtitle')}</p>
            </div>

            {visibleChapters.map((ch) => {
              // Keep a newly unlocked Act hidden until its World Map Chronicle dialogue completes,
              // then fade & glow it in smoothly right after the dialogue!
              const mergedSeen = Array.from(
                new Set([...(progress.seenInterludes ?? []), ...localSeenInterludesRef.current])
              );
              const pendingWorld = getPendingWorldInterlude(
                progress.completed,
                mergedSeen,
                progress.chosenBranch
              );
              if (
                !devMode &&
                (activeInterlude?.revealsChapterId === ch.id ||
                  pendingWorld?.revealsChapterId === ch.id)
              ) {
                return null;
              }

              const pos = WORLD_REGION_POS[ch.id];
              const clearedInRegion = ch.missions.filter((m) =>
                Boolean(progress.completed[m.id])
              ).length;
              const isComplete = clearedInRegion === ch.missions.length;
              const isRevealing = revealingChapterId === ch.id;
              const localizedActLabel =
                ch.id === 'act1'
                  ? t('realm.act1Tab')
                  : ch.id === 'act2_vanguard'
                    ? `${t('realm.act2Tab')} • ${t('realm.vanguard')}`
                    : ch.id === 'act3_vanguard'
                      ? `${t('realm.act3Tab')} • ${t('realm.vanguard')}`
                      : ch.id === 'act2_bulwark'
                        ? `${t('realm.act2Tab')} • ${t('realm.bulwark')}`
                        : ch.id === 'act3_bulwark'
                          ? `${t('realm.act3Tab')} • ${t('realm.bulwark')}`
                          : ch.id === 'iron_crown'
                            ? t('realm.ironCrownTab')
                            : t('realm.epilogueTab');
              const localizedRegionName = t(`world.region.${ch.id}` as const);

              return (
                <button
                  key={ch.id}
                  className={`world-region-pin unlocked ${
                    isComplete ? 'completed' : ''
                  } ${isRevealing ? 'chapter-fade-reveal' : ''} ${ch.branch}`}
                  style={{ left: `${pos.x}%`, top: `${pos.y}%` }}
                  onClick={() => enterTheater(ch.id)}
                  title={localizedRegionName}
                >
                  {isRevealing && (
                    <span className="chapter-unlock-ribbon">✦ {t('world.newTheater')}</span>
                  )}
                  <span className="region-pin-crest">
                    {ch.id === 'epilogue' ? '👑' : isComplete ? '★' : '⚔'}
                  </span>
                  <span className="region-pin-body">
                    <span className="region-pin-act">{localizedActLabel}</span>
                    <strong className="region-pin-name">{localizedRegionName}</strong>
                    <span className="region-pin-meta">
                      {isComplete ? '✓ ' : ''}
                      {t('world.clearedCount', {
                        cleared: clearedInRegion,
                        total: ch.missions.length,
                      })}
                    </span>
                  </span>
                </button>
              );
            })}
          </div>
        </main>
      ) : (
        /* LEVEL 2: REGIONAL THEATER MAP + VISUAL MISSION BRIEFING */
        <>
          <div className="chapter-tabs">
            <button
              className="chapter-tab world-back-tab"
              onClick={() => setViewMode('world')}
              title={t('realm.worldMap')}
            >
              ← 🗺 {t('realm.worldMap')}
            </button>
            {visibleChapters.map((ch) => {
              const isChosen =
                ch.branch !== 'shared' && progress.chosenBranch === ch.branch;
              const shortTabLabel =
                ch.id === 'act1'
                  ? t('realm.act1Tab')
                  : ch.id === 'act2_vanguard'
                    ? `${t('realm.act2Tab')} • ${t('realm.vanguard')}`
                    : ch.id === 'act3_vanguard'
                      ? `${t('realm.act3Tab')} • ${t('realm.vanguard')}`
                      : ch.id === 'act2_bulwark'
                        ? `${t('realm.act2Tab')} • ${t('realm.bulwark')}`
                        : ch.id === 'act3_bulwark'
                          ? `${t('realm.act3Tab')} • ${t('realm.bulwark')}`
                          : ch.id === 'iron_crown'
                            ? t('realm.ironCrownTab')
                            : t('realm.epilogueTab');
              return (
                <button
                  key={ch.id}
                  className={`chapter-tab ${ch.id === chapter.id ? 'active' : ''} ${ch.branch}`}
                  onClick={() => {
                    setChapterId(ch.id);
                    const nextUnplayed =
                      ch.missions.find((m) => isUnlocked(m) && !progress.completed[m.id]) ??
                      ch.missions[0];
                    setSelectedId(nextUnplayed.id);
                  }}
                >
                  {shortTabLabel}
                  {isChosen ? ' ★' : ''}
                </button>
              );
            })}
            {CAMPAIGN_INTERLUDES.some(
              (item) =>
                item.surface === chapter.id &&
                isInterludeUnlocked(item, progress.completed, progress.chosenBranch)
            ) && (
              <button
                className="chapter-tab replay-story-tab"
                onClick={replayLatestTheaterInterlude}
                title={t('realm.replayStory')}
              >
                📜 {t('realm.story')}
              </button>
            )}
          </div>

          <main className={`realm-layout ${briefingLayout === 'modal' ? 'full-map' : ''}`}>
            <section className="realm-map-card">
              <div className="realm-canvas">
                {(() => {
                  const heldId = activeInterlude?.revealsMissionId ?? null;
                  const unlockedMissions = chapter.missions.filter(
                    (m) => isUnlocked(m) && m.id !== heldId
                  );
                  const visibleMissions =
                    unlockedMissions.length > 0 ? unlockedMissions : [chapter.missions[0]];
                  return (
                    <>
                      <RealmMapArt
                        chapterId={chapter.id}
                        missions={visibleMissions.filter((m) => !m.isSecret)}
                        revealingMissionId={revealingMissionId}
                      />

                      {visibleMissions.map((m) => {
                        const mRec = progress.completed[m.id];
                        const isSelected = m.id === selectedMission.id;
                        const isNextStory = !mRec;
                        const isJustRevealed = revealingMissionId === m.id;
                        return (
                          <button
                            key={m.id}
                            className={`mission-node ${isSelected ? 'selected' : ''} unlocked ${
                              mRec ? 'cleared' : ''
                            } ${m.isSecret ? 'secret-node' : ''} ${isNextStory ? 'next-story' : ''} ${
                              isJustRevealed ? 'just-revealed' : ''
                            }`}
                            style={{ left: `${m.realmMapPos.x}%`, top: `${m.realmMapPos.y}%` }}
                            onClick={() => {
                              setSelectedId(m.id);
                              if (briefingLayout === 'modal') {
                                setMissionModalOpen(true);
                              }
                            }}
                          >
                            {isSelected && <HeroNodeSprite heroId={displayLeadHero} />}
                            <span className="node-marker">
                              <MissionPinIcon
                                cleared={Boolean(mRec)}
                                selected={isSelected}
                              />
                            </span>
                            <span className="node-title parchment-scroll">
                              <span className="node-title-text">
                                {m.isSecret ? (mRec ? '★' : '?') : `${m.number}.`}{' '}
                                {getLocalizedMission(m, lang).title}
                              </span>
                              {mRec && (
                                <span
                                  className={`node-rank wax-seal rank-${mRec.bestRank}`}
                                  title={`Best Rank: ${mRec.bestRank}`}
                                >
                                  {mRec.bestRank}
                                </span>
                              )}
                            </span>
                          </button>
                        );
                      })}
                    </>
                  );
                })()}
              </div>
            </section>

            {/* OPTION A: Compact Sidebar + Pinned Deploy Footer */}
            {briefingLayout === 'panel' && (
              <aside className="panel briefing-card compact-briefing">
                <div className="briefing-scroll-body">
                  <div className="briefing-head compact">
                    <span className="wr-tag">{localizedMission.subtitle}</span>
                    <h2>
                      {selectedMission.isSecret
                        ? `★ ${t('realm.secretMission')}: ${localizedMission.title}`
                        : `${t('realm.missionPrefix', { num: selectedMission.number })}: ${localizedMission.title}`}
                    </h2>
                  </div>

                  <div className="briefing-vs-banner compact">
                    <div className="briefing-vs-side solaria">
                      <BriefingPortrait heroId={displayLeadHero} />
                      <div>
                        <span className="vs-label">{t('realm.factionSolaria')}</span>
                        <strong>{HERO_DEFS[displayLeadHero].name}</strong>
                      </div>
                    </div>
                    <span className="briefing-vs-badge">VS</span>
                    <div className="briefing-vs-side ironhold">
                      <div style={{ textAlign: 'right' }}>
                        <span className="vs-label">{t('realm.factionIronhold')}</span>
                        <strong>{HERO_DEFS[selectedMission.ironholdHero].name}</strong>
                      </div>
                      <BriefingPortrait heroId={selectedMission.ironholdHero} />
                    </div>
                  </div>

                  <div className="briefing-map-preview compact">
                    <MapPreviewCanvas
                      mapId={selectedMission.mapId}
                      width={296}
                      height={78}
                    />
                    <div className="briefing-map-caption">
                      <span>{MAP_REGISTRY[selectedMission.mapId].name}</span>
                      <span>
                        {MAP_REGISTRY[selectedMission.mapId].sizeLabel} •{' '}
                        {t('realm.parTurnsShort', { turns: selectedMission.parTurns })}
                      </span>
                    </div>
                  </div>

                  <p className="briefing-obj-inline">
                    <strong>{t('common.objective')}:</strong>{' '}
                    {localizedMission.objective.summary}
                  </p>

                  <div className="briefing-compact-row">
                    <span className="muted small">{t('common.difficulty')}</span>
                    <div className="segmented-pills">
                      {AI_DIFFICULTY_LIST.map((p) => (
                        <button
                          key={p.id}
                          className={`seg-pill ${effectiveDifficulty === p.id ? 'active' : ''}`}
                          onClick={() => setDifficultyOverride(p.id)}
                          title={getLocalizedDifficultyName(p.id, lang)}
                        >
                          {getLocalizedDifficultyName(p.id, lang)}
                        </button>
                      ))}
                    </div>
                  </div>

                  {hasPartnerPicker && (
                    <div className="briefing-compact-row">
                      <span className="muted small">✦ {t('realm.partner')}</span>
                      <div className="segmented-pills">
                        {partnerChoices.map((hid) => (
                          <button
                            key={hid}
                            className={`seg-pill ${activePartner === hid ? 'active' : ''}`}
                            onClick={() => setPartnerHero(hid)}
                          >
                            {HERO_DEFS[hid].name}
                          </button>
                        ))}
                      </div>
                      {activeBond && (
                        <p className="bond-preview-line compact">
                          ✦ <strong>{activeBond.name}:</strong> {activeBond.summary}
                        </p>
                      )}
                    </div>
                  )}

                  {selectedMission.allowHeroChoice && (
                    <div className="briefing-compact-row">
                      <span className="muted small">♛ {t('realm.leadSister')}</span>
                      <div className="segmented-pills">
                        {SOLARIA_HEROES.map((hid) => (
                          <button
                            key={hid}
                            className={`seg-pill ${finaleHero === hid ? 'active' : ''}`}
                            onClick={() => setFinaleHero(hid)}
                          >
                            {HERO_DEFS[hid].name}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {unlockedRelics.length > 0 && (
                    <div className="briefing-compact-row">
                      <span className="muted small">
                        🛡 {t('realm.armoryRelic', { count: unlockedRelics.length })}
                      </span>
                      <select
                        className="relic-select"
                        value={equippedRelicId ?? ''}
                        onChange={(e) =>
                          onEquipRelic((e.target.value || null) as RelicId | null)
                        }
                        title={
                          equippedRelicId
                            ? RELIC_DEFS[equippedRelicId].description
                            : t('realm.relicNone')
                        }
                      >
                        <option value="">{t('realm.relicNone')}</option>
                        {unlockedRelics.map((r) => (
                          <option key={r.id} value={r.id}>
                            {r.icon} {r.name} — {r.shortEffect}
                          </option>
                        ))}
                      </select>
                    </div>
                  )}

                  {record && (
                    <div className="briefing-record compact">
                      {t('realm.bestRecord', {
                        rank: record.bestRank,
                        score: record.bestScore,
                        turns: record.bestTurns,
                      })}
                    </div>
                  )}
                </div>

                <div className="briefing-pinned-footer">
                  <button
                    className="btn gold deploy-btn"
                    disabled={!unlocked}
                    onClick={deploySelectedMission}
                  >
                    {unlocked
                      ? `⚔ ${t('realm.deployBtn', { title: localizedMission.title })}`
                      : `🔒 ${t('realm.lockedBtn')}`}
                  </button>
                </div>
              </aside>
            )}
          </main>

          {/* OPTION B: Wide 2-Column Deployment Modal on Mission Click */}
          {briefingLayout === 'modal' && missionModalOpen && (
            <div
              className="modal-backdrop"
              onClick={(e) => {
                if (e.target === e.currentTarget) setMissionModalOpen(false);
              }}
            >
              <div
                className="deploy-modal-card"
                role="dialog"
                aria-label={t('realm.deployBriefing')}
              >
                <div className="modal-header">
                  <div>
                    <span className="wr-tag">{localizedMission.subtitle}</span>
                    <h2>
                      {selectedMission.isSecret
                        ? `★ ${t('realm.secretMission')}: ${localizedMission.title}`
                        : `${t('realm.missionPrefix', { num: selectedMission.number })}: ${localizedMission.title}`}
                    </h2>
                  </div>
                  <button
                    className="btn ghost"
                    onClick={() => setMissionModalOpen(false)}
                  >
                    ✕ {t('common.close')}
                  </button>
                </div>

                <div className="deploy-modal-grid">
                  {/* Left Column: VS Portraits, Big Minimap & Objective */}
                  <div className="deploy-col">
                    <div className="briefing-vs-banner">
                      <div className="briefing-vs-side solaria">
                        <BriefingPortrait heroId={displayLeadHero} />
                        <div>
                          <span className="vs-label">{t('realm.factionSolaria')}</span>
                          <strong>{HERO_DEFS[displayLeadHero].name}</strong>
                        </div>
                      </div>
                      <span className="briefing-vs-badge">VS</span>
                      <div className="briefing-vs-side ironhold">
                        <div style={{ textAlign: 'right' }}>
                          <span className="vs-label">{t('realm.factionIronhold')}</span>
                          <strong>{HERO_DEFS[selectedMission.ironholdHero].name}</strong>
                        </div>
                        <BriefingPortrait heroId={selectedMission.ironholdHero} />
                      </div>
                    </div>

                    <div className="briefing-map-preview">
                      <MapPreviewCanvas
                        mapId={selectedMission.mapId}
                        width={320}
                        height={144}
                      />
                      <div className="briefing-map-caption">
                        <span>{MAP_REGISTRY[selectedMission.mapId].name}</span>
                        <span>
                          {MAP_REGISTRY[selectedMission.mapId].sizeLabel} •{' '}
                          {t('realm.parTurns', { turns: selectedMission.parTurns })}
                        </span>
                      </div>
                    </div>

                    <div className="briefing-objective">
                      <strong>{t('common.objective')}</strong>
                      <p>{localizedMission.objective.summary}</p>
                    </div>
                  </div>

                  {/* Right Column: Difficulty, Partner Bond, Best Rank & Deploy */}
                  <div className="deploy-col">
                    <div className="finale-hero-pick">
                      <span className="muted small">
                        {t('realm.cpuDifficultyDefault', { diff: defaultDifficultyLabel })}
                      </span>
                      <div className="map-switcher">
                        {AI_DIFFICULTY_LIST.map((p) => (
                          <button
                            key={p.id}
                            className={`map-chip ${effectiveDifficulty === p.id ? 'active' : ''}`}
                            onClick={() => setDifficultyOverride(p.id)}
                            title={getLocalizedDifficultyName(p.id, lang)}
                          >
                            {getLocalizedDifficultyName(p.id, lang)}
                          </button>
                        ))}
                      </div>
                    </div>

                    {hasPartnerPicker && (
                      <div className="finale-hero-pick">
                        <span className="muted small">✦ {t('realm.choosePartner')}</span>
                        <div className="map-switcher">
                          {partnerChoices.map((hid) => (
                            <button
                              key={hid}
                              className={`map-chip ${activePartner === hid ? 'active' : ''}`}
                              onClick={() => setPartnerHero(hid)}
                            >
                              ★ {HERO_DEFS[hid].name}
                            </button>
                          ))}
                        </div>
                        {activeBond && (
                          <p className="bond-preview-line">
                            ✦ <strong>{activeBond.name}:</strong> {activeBond.summary}
                          </p>
                        )}
                      </div>
                    )}

                    {selectedMission.allowHeroChoice && (
                      <div className="finale-hero-pick">
                        <span className="muted small">♛ {t('realm.finaleLead')}</span>
                        <div className="map-switcher">
                          {SOLARIA_HEROES.map((hid) => (
                            <button
                              key={hid}
                              className={`map-chip ${finaleHero === hid ? 'active' : ''}`}
                              onClick={() => setFinaleHero(hid)}
                            >
                              ★ {HERO_DEFS[hid].name}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}

                    {unlockedRelics.length > 0 && (
                      <div className="finale-hero-pick">
                        <span className="muted small">
                          🛡 {t('realm.armoryRelicFull', { count: unlockedRelics.length })}
                        </span>
                        <select
                          className="relic-select"
                          value={equippedRelicId ?? ''}
                          onChange={(e) =>
                            onEquipRelic((e.target.value || null) as RelicId | null)
                          }
                        >
                          <option value="">{t('realm.relicNone')}</option>
                          {unlockedRelics.map((r) => (
                            <option key={r.id} value={r.id}>
                              {r.icon} {r.name} — {r.shortEffect}
                            </option>
                          ))}
                        </select>
                      </div>
                    )}

                    {record && (
                      <div className="briefing-record">
                        {t('realm.bestRankFull', {
                          rank: record.bestRank,
                          score: record.bestScore,
                          turns: record.bestTurns,
                        })}
                      </div>
                    )}

                    {record && (
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 8, marginBottom: 8 }}>
                        <span className="muted small" style={{ width: '100%', fontWeight: 600 }}>
                          🔥 {t('challenge.title')}
                        </span>
                        <button
                          type="button"
                          className={`btn small ${challengeFlags.forcedFog ? 'gold' : 'ghost'}`}
                          onClick={() =>
                            setChallengeFlags((f) => ({ ...f, forcedFog: !f.forcedFog }))
                          }
                        >
                          🌫 {t('challenge.forcedFog')}
                        </button>
                        <button
                          type="button"
                          className={`btn small ${challengeFlags.lowGold ? 'gold' : 'ghost'}`}
                          onClick={() =>
                            setChallengeFlags((f) => ({ ...f, lowGold: !f.lowGold }))
                          }
                        >
                          🪙 {t('challenge.lowGold')}
                        </button>
                        <button
                          type="button"
                          className={`btn small ${challengeFlags.ironman ? 'gold' : 'ghost'}`}
                          onClick={() =>
                            setChallengeFlags((f) => ({ ...f, ironman: !f.ironman }))
                          }
                        >
                          ⚔ {t('challenge.ironman')}
                        </button>
                      </div>
                    )}

                    <button
                      className="btn gold deploy-btn"
                      style={{ marginTop: 'auto' }}
                      disabled={!unlocked}
                      onClick={deploySelectedMission}
                    >
                      {unlocked
                        ? `⚔ ${t('realm.deployBtn', { title: localizedMission.title })}`
                        : `🔒 ${t('realm.lockedBtn')}`}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </>
      )}

      {councilOpen && (
        <CouncilChoiceModal
          currentBranch={progress.chosenBranch}
          onChoose={(b) => {
            onChooseBranch(b);
            enterTheater(b === 'vanguard' ? 'act2_vanguard' : 'act2_bulwark');
          }}
          onClose={() => setCouncilOpen(false)}
        />
      )}

      {profileOpen && (
        <ProfileModal
          activeProfileId={activeProfileId}
          summaries={profileSummaries}
          onSelectProfile={(pid) => {
            onSwitchProfile(pid);
            setChapterId('act1');
            setViewMode('world');
          }}
          onResetProfile={onResetProfile}
          onUpdateProfile={onUpdateProfile}
          onBackupImported={onReloadSaves}
          onClose={() => setProfileOpen(false)}
        />
      )}

      {trophyOpen && (
        <TrophyModal
          profile={activeProfile}
          progress={progress}
          onClose={() => setTrophyOpen(false)}
        />
      )}

      {campfireOpen && (
        <CampfireModal
          progress={progress}
          devMode={devMode}
          onMarkRead={onMarkSupportRead}
          onClose={() => setCampfireOpen(false)}
        />
      )}

      {settingsOpen && (
        <SettingsModal
          bgmOn={bgmOn}
          onToggleBgm={onToggleBgm}
          onClose={() => setSettingsOpen(false)}
        />
      )}

      {activeInterlude && (
        <DialogueOverlay
          lines={activeInterlude.lines}
          bannerTitle={activeInterlude.title}
          bannerKicker={activeInterlude.locationLabel}
          perspective={activeInterlude.perspective}
          narration={activeInterlude.narration}
          onComplete={finishActiveInterlude}
        />
      )}
    </div>
  );
}
