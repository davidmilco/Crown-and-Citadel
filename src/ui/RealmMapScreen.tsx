import { useEffect, useState } from 'react';
import { AI_DIFFICULTY_LIST, type AiDifficulty } from '@/ai/profiles';
import {
  ALL_CAMPAIGN_MISSIONS,
  CAMPAIGN_CHAPTERS,
  EPILOGUE_MISSIONS,
  type CampaignChapterId,
} from '@/data/campaign';
import { getSisterBondDef, HERO_DEFS, SOLARIA_HEROES } from '@/data/heroes';
import { MAP_LIST, MAP_REGISTRY, type MapId } from '@/data/maps';
import { countUnreadSupports } from '@/data/supports';
import type { MissionDef } from '@/engine/campaign';
import type { HeroId } from '@/engine/types';
import {
  PLAYER_PROFILES,
  type CampaignBranch,
  type CampaignProgress,
  type PlayerProfileId,
  type ProfileSummary,
  type QuicksaveData,
} from '@/store/persistence';
import { CampfireModal } from '@/ui/CampfireModal';
import { CouncilChoiceModal } from '@/ui/CouncilChoiceModal';
import { ProfileModal } from '@/ui/ProfileModal';
import { RealmMapArt } from '@/ui/RealmMapArt';
import { TrophyModal } from '@/ui/TrophyModal';

interface RealmMapScreenProps {
  activeProfileId: PlayerProfileId;
  profileSummaries: Partial<Record<PlayerProfileId, ProfileSummary>>;
  progress: CampaignProgress;
  quicksave: QuicksaveData | null;
  onSwitchProfile: (profileId: PlayerProfileId) => void;
  onResetProfile: (profileId: PlayerProfileId) => void;
  onReloadSaves: () => void;
  onStartMission: (
    mission: MissionDef,
    heroOverride?: HeroId,
    difficultyOverride?: AiDifficulty,
    partnerHeroIds?: HeroId[]
  ) => void;
  onQuickLaunchMap: (mapId: MapId) => void;
  onResumeQuicksave: () => void;
  onChooseBranch: (branch: CampaignBranch) => void;
  onOpenWarRoom: () => void;
  onOpenCodex: () => void;
  onStartTutorial: () => void;
  onMarkSupportRead: (supportId: string) => void;
  bgmOn: boolean;
  onToggleBgm: () => void;
}

export function RealmMapScreen({
  activeProfileId,
  profileSummaries,
  progress,
  quicksave,
  onSwitchProfile,
  onResetProfile,
  onReloadSaves,
  onStartMission,
  onQuickLaunchMap,
  onResumeQuicksave,
  onChooseBranch,
  onOpenWarRoom,
  onOpenCodex,
  onStartTutorial,
  onMarkSupportRead,
  bgmOn,
  onToggleBgm,
}: RealmMapScreenProps) {
  const [chapterId, setChapterId] = useState<CampaignChapterId | 'epilogue'>('act1');
  const [selectedId, setSelectedId] = useState<string>(ALL_CAMPAIGN_MISSIONS[0].id);
  const [finaleHero, setFinaleHero] = useState<HeroId>('wren');
  const [partnerHero, setPartnerHero] = useState<HeroId | null>(null);
  const [difficultyOverride, setDifficultyOverride] = useState<AiDifficulty | null>(null);
  const [devMode, setDevMode] = useState(false);
  const [unlockAll, setUnlockAll] = useState(false);
  const [councilOpen, setCouncilOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [trophyOpen, setTrophyOpen] = useState(false);
  const [campfireOpen, setCampfireOpen] = useState(false);

  const activeProfile =
    PLAYER_PROFILES.find((p) => p.id === activeProfileId) ?? PLAYER_PROFILES[0];

  const completedCount = Object.keys(progress.completed).length;
  const act1Cleared = Boolean(progress.completed.act1_m5);
  const act2ACleared = Boolean(progress.completed.act2a_m10);
  const act2BCleared = Boolean(progress.completed.act2b_m10);
  const finaleCleared = Boolean(progress.completed.act3a_m15 || progress.completed.act3b_m15);
  const councilAvailable = devMode || unlockAll || act1Cleared;
  const unreadSupports = countUnreadSupports(progress, devMode);

  // Automatically open the Rebel Council choice the moment the player finishes Act I (Mission 5)
  useEffect(() => {
    if (act1Cleared && !progress.chosenBranch) {
      setCouncilOpen(true);
    }
  }, [act1Cleared, progress.chosenBranch]);

  // Keyboard shortcut Ctrl+Shift+D toggles Dev Mode
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.ctrlKey && e.shiftKey && e.key.toLowerCase() === 'd') {
        e.preventDefault();
        setDevMode((v) => !v);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const allChapters: Array<{
    id: CampaignChapterId | 'epilogue';
    label: string;
    shortLabel: string;
    branch: 'shared' | 'vanguard' | 'bulwark';
    missions: MissionDef[];
  }> = [
    ...CAMPAIGN_CHAPTERS,
    {
      id: 'epilogue',
      label: 'Epilogue — After the Crown',
      shortLabel: '👑 Epilogue (E1–E5)',
      branch: 'shared',
      missions: EPILOGUE_MISSIONS,
    },
  ];

  // In normal player mode, only show chapters the player has naturally reached (no spoilers!)
  const visibleChapters = allChapters.filter((ch) => {
    if (devMode || unlockAll) return true;
    if (ch.id === 'act1') return true;
    if (ch.id === 'act2_vanguard') return act1Cleared && progress.chosenBranch === 'vanguard';
    if (ch.id === 'act3_vanguard') return act2ACleared && progress.chosenBranch === 'vanguard';
    if (ch.id === 'act2_bulwark') return act1Cleared && progress.chosenBranch === 'bulwark';
    if (ch.id === 'act3_bulwark') return act2BCleared && progress.chosenBranch === 'bulwark';
    if (ch.id === 'epilogue') return finaleCleared;
    return false;
  });

  const chapter =
    visibleChapters.find((c) => c.id === chapterId) ?? visibleChapters[0];
  const selectedMission =
    chapter.missions.find((m) => m.id === selectedId) ?? chapter.missions[0];
  const effectiveDifficulty = difficultyOverride ?? selectedMission.difficulty;

  function isUnlocked(mission: MissionDef): boolean {
    if ((devMode && unlockAll) || !mission.requiresMissionId) return true;
    return Boolean(progress.completed[mission.requiresMissionId]);
  }

  const record = progress.completed[selectedMission.id];
  const unlocked = isUnlocked(selectedMission);

  return (
    <div className="realm-shell">
      <header className="top-bar">
        <div className="brand">
          <h1>Crown &amp; Citadel</h1>
          <span className="subtitle">
            {chapter.label} • {completedCount} / {ALL_CAMPAIGN_MISSIONS.length} Missions Cleared
          </span>
        </div>

        <div className="top-actions">
          {devMode && (
            <>
              <select
                className="quick-jump-select"
                value=""
                onChange={(e) => {
                  const val = e.target.value;
                  if (!val) return;
                  if (val.startsWith('mission:')) {
                    const m = ALL_CAMPAIGN_MISSIONS.find((x) => x.id === val.slice(8));
                    if (m) onStartMission(m, undefined, effectiveDifficulty);
                  } else if (val.startsWith('map:')) {
                    onQuickLaunchMap(val.slice(4) as MapId);
                  }
                }}
                title="Dev Mode: Jump straight into any of the 25 campaign missions or skirmish maps"
              >
                <option value="">⚡ Jump to Any Mission / Map…</option>
                {CAMPAIGN_CHAPTERS.map((ch) => (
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
                <optgroup label="Skirmish Maps (Instant Play)">
                  {MAP_LIST.map((mp) => (
                    <option key={mp.id} value={`map:${mp.id}`}>
                      {mp.name} ({mp.sizeLabel})
                    </option>
                  ))}
                </optgroup>
              </select>
              <button
                className="btn ghost"
                onClick={() => setUnlockAll((v) => !v)}
                title="Unlock all 25 missions immediately for playtesting"
              >
                {unlockAll ? '🔓 All Unlocked' : '🔒 Progression'}
              </button>
            </>
          )}

          <button
            className="btn profile-pill"
            onClick={() => setProfileOpen(true)}
            title="Switch player profile or reset a campaign save slot"
          >
            👑 {activeProfile.name}
          </button>
          <button
            className="btn ghost"
            onClick={() => setCampfireOpen(true)}
            title="Watch unlocked Sisterhood Campfire Support conversations"
          >
            🔥 Campfire
            {unreadSupports > 0 && (
              <span className="campfire-unread-pill">{unreadSupports}</span>
            )}
          </button>
          <button
            className="btn ghost"
            onClick={() => setTrophyOpen(true)}
            title="View S-Rank medals and lifetime stats"
          >
            🏆 Trophies
          </button>

          {quicksave && (
            <button className="btn primary" onClick={onResumeQuicksave}>
              ▶ Continue (Turn {quicksave.game.turn})
            </button>
          )}
          {councilAvailable && (
            <button
              className="btn gold"
              onClick={() => setCouncilOpen(true)}
              title="Choose between Vanguard (Push On) or Bulwark (Hold & Fortify)"
            >
              ⚖ Council
              {progress.chosenBranch
                ? `: ${progress.chosenBranch === 'vanguard' ? 'Vanguard' : 'Bulwark'}`
                : ''}
            </button>
          )}
          <button
            className="btn ghost"
            onClick={onStartTutorial}
            title="Play the 3-part guided Courtyard War-Games tutorial"
          >
            🎓 Tutorial
          </button>
          <button className="btn gold" onClick={onOpenWarRoom}>
            ⚔ War Room
          </button>
          <button className="btn ghost" onClick={onOpenCodex} title="Open Unit, Hero & Terrain Codex">
            📖 Codex
          </button>
          <button
            className="btn ghost"
            onClick={onToggleBgm}
            title="Toggle 16-bit procedural background music"
          >
            🎵 {bgmOn ? 'Music' : 'Muted'}
          </button>
          <button
            className={`btn ghost ${devMode ? 'dev-active' : ''}`}
            onClick={() => {
              setDevMode((v) => {
                const next = !v;
                if (!next) setUnlockAll(false);
                return next;
              });
            }}
            title="Toggle Development Tools (Jump dropdown, Chapter tabs, Unlock All) — Ctrl+Shift+D"
          >
            🛠 {devMode ? 'Dev: ON' : 'Dev'}
          </button>
        </div>
      </header>

      {/* Only show Chapter Tabs once multiple chapters are unlocked (or in Dev Mode) */}
      {visibleChapters.length > 1 && (
        <div className="chapter-tabs">
          {visibleChapters.map((ch) => {
            const isChosen =
              ch.branch !== 'shared' && progress.chosenBranch === ch.branch;
            return (
              <button
                key={ch.id}
                className={`chapter-tab ${ch.id === chapter.id ? 'active' : ''} ${ch.branch}`}
                onClick={() => {
                  setChapterId(ch.id);
                  setSelectedId(ch.missions[0].id);
                }}
              >
                {ch.shortLabel}
                {isChosen ? ' ★' : ''}
              </button>
            );
          })}
        </div>
      )}

      <main className="realm-layout">
        <section className="realm-map-card">
          <div className="realm-canvas">
            <RealmMapArt
              chapterId={chapter.id === 'epilogue' ? 'act1' : chapter.id}
              missions={chapter.missions}
            />

            {chapter.missions.map((m) => {
              const mUnlocked = isUnlocked(m);
              const mRec = progress.completed[m.id];
              const isSelected = m.id === selectedMission.id;
              const suffix = m.branch === 'vanguard' ? 'A' : m.branch === 'bulwark' ? 'B' : '';
              return (
                <button
                  key={m.id}
                  className={`mission-node ${isSelected ? 'selected' : ''} ${mUnlocked ? 'unlocked' : 'locked'} ${mRec ? 'cleared' : ''}`}
                  style={{ left: `${m.realmMapPos.x}%`, top: `${m.realmMapPos.y}%` }}
                  onClick={() => setSelectedId(m.id)}
                >
                  <span className="node-num">
                    {mUnlocked ? `${m.number}${suffix}` : '🔒'}
                  </span>
                  <span className="node-title">{m.title}</span>
                  {mRec && <span className={`node-rank rank-${mRec.bestRank}`}>{mRec.bestRank}</span>}
                </button>
              );
            })}
          </div>
        </section>

        <aside className="panel briefing-card">
          <div className="briefing-head">
            <span className="wr-tag">{selectedMission.subtitle}</span>
            <h2>
              Mission {selectedMission.number}
              {selectedMission.branch === 'vanguard'
                ? 'A'
                : selectedMission.branch === 'bulwark'
                  ? 'B'
                  : ''}
              : {selectedMission.title}
            </h2>
          </div>

          <div className="briefing-meta">
            <div className="inspect-row">
              <span className="muted">Battlefield</span>
              <strong>
                {MAP_REGISTRY[selectedMission.mapId].name} ({MAP_REGISTRY[selectedMission.mapId].sizeLabel})
              </strong>
            </div>
            <div className="inspect-row">
              <span className="muted">Your Commander</span>
              <strong>
                ★ {HERO_DEFS[selectedMission.allowHeroChoice ? finaleHero : selectedMission.solariaHero].name}
              </strong>
            </div>
            <div className="inspect-row">
              <span className="muted">Enemy Commander</span>
              <strong>★ {HERO_DEFS[selectedMission.ironholdHero].name}</strong>
            </div>
            <div className="inspect-row">
              <span className="muted">Par Turns (S-Rank)</span>
              <strong>≤ {selectedMission.parTurns} Turns</strong>
            </div>
          </div>

          <div className="finale-hero-pick">
            <span className="muted small">
              CPU Difficulty (Default: {selectedMission.difficulty}):
            </span>
            <div className="map-switcher">
              {AI_DIFFICULTY_LIST.map((p) => (
                <button
                  key={p.id}
                  className={`map-chip ${effectiveDifficulty === p.id ? 'active' : ''}`}
                  onClick={() => setDifficultyOverride(p.id)}
                  title={p.description}
                >
                  {p.name}
                </button>
              ))}
            </div>
          </div>

          {selectedMission.number >= 5 && selectedMission.number < 15 && (() => {
            const lead = selectedMission.solariaHero;
            const partnerChoices = SOLARIA_HEROES.filter((h) => h !== lead);
            const activePartner =
              partnerHero && partnerChoices.includes(partnerHero)
                ? partnerHero
                : partnerChoices[0];
            const bond = getSisterBondDef([lead, activePartner]);
            return (
              <div className="finale-hero-pick">
                <span className="muted small">
                  ✦ Choose Partner Sister (2-Hero Bond):
                </span>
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
                {bond && (
                  <p className="bond-preview-line">
                    ✦ <strong>{bond.name}:</strong> {bond.summary}
                  </p>
                )}
              </div>
            );
          })()}

          {selectedMission.allowHeroChoice && (
            <div className="finale-hero-pick">
              <span className="muted small">
                ♛ Finale — All 4 Sisters Deploy Together! Choose Lead Hero Power:
              </span>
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
              <p className="bond-preview-line">
                ♛ <strong>Crown of Four Mega-Aura:</strong> +25% Atk, +25% Def, +1 Move &amp; +15 HP heal when 3–4 Sisters overlap!
              </p>
            </div>
          )}

          <div className="briefing-obj">
            <h3>Objective</h3>
            <p className="muted small">{selectedMission.objective.summary}</p>
          </div>

          {record && (
            <div className="briefing-record">
              <span className={`rank-shield rank-${record.bestRank}`}>{record.bestRank}</span>
              <div>
                <strong>Best Clear: {record.bestScore} / 300</strong>
                <p className="muted small">Fastest Victory: {record.bestTurns} turns</p>
              </div>
            </div>
          )}

          <button
            className="btn gold deploy-btn"
            disabled={!unlocked}
            onClick={() => {
              const lead = selectedMission.allowHeroChoice
                ? finaleHero
                : selectedMission.solariaHero;
              const partnerChoices = SOLARIA_HEROES.filter((h) => h !== lead);
              const chosenPartner =
                selectedMission.number >= 5 && selectedMission.number < 15
                  ? [
                      partnerHero && partnerChoices.includes(partnerHero)
                        ? partnerHero
                        : partnerChoices[0],
                    ]
                  : undefined;
              onStartMission(
                selectedMission,
                selectedMission.allowHeroChoice ? finaleHero : undefined,
                effectiveDifficulty,
                chosenPartner
              );
            }}
          >
            {unlocked ? `⚔ Deploy — ${selectedMission.title}` : '🔒 Clear Previous Mission to Unlock'}
          </button>
        </aside>
      </main>

      {councilOpen && (
        <CouncilChoiceModal
          currentBranch={progress.chosenBranch}
          onChoose={(b) => {
            onChooseBranch(b);
            setChapterId(b === 'vanguard' ? 'act2_vanguard' : 'act2_bulwark');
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
          }}
          onResetProfile={onResetProfile}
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
    </div>
  );
}
