import { useEffect, useRef, useState } from 'react';
import { CHRONICLES_BATTLES } from '@/engine/chronicles/battles';
import { TOTAL_STORY_MISSIONS } from '@/data/campaign';
import { useI18n } from '@/i18n';
import { updateAndRenderBiomeAtmosphere } from '@/renderer/particles';
import { LanguageSwitcher } from '@/ui/LanguageSwitcher';
import { ProfileModal } from '@/ui/ProfileModal';
import { SettingsModal } from '@/ui/SettingsModal';
import {
  PLAYER_PROFILES,
  type CampaignProgress,
  type PlayerProfileId,
  type ProfileCustomization,
  type ProfileSummary,
  type QuicksaveData,
} from '@/store/persistence';

interface TitleScreenProps {
  bgmOn: boolean;
  activeProfileId: PlayerProfileId;
  profileSummaries: Partial<Record<PlayerProfileId, ProfileSummary>>;
  campaignProgress: CampaignProgress;
  quicksave: QuicksaveData | null;
  onSwitchProfile: (profileId: PlayerProfileId) => void;
  onResetProfile?: (profileId: PlayerProfileId) => void;
  onUpdateProfile?: (profileId: PlayerProfileId, custom: ProfileCustomization) => void;
  onReloadSaves?: () => void;
  onToggleBgm: () => void;
  onResumeQuicksave: () => void;
  onEnterCampaign: () => void;
  onEnterChronicles?: () => void;
  onStartTutorial: () => void;
  onOpenWarRoom: () => void;
  onOpenPuzzles: () => void;
  onOpenCodex: () => void;
  onOpenSpriteLab: () => void;
}

/** Illustrated 16-bit fantasy key art + subtle drifting golden sun-motes */
function TitleKeyArtBackdrop() {
  const particleRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = particleRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let raf = 0;
    let lastTs = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - lastTs) / 1000);
      lastTs = now;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      updateAndRenderBiomeAtmosphere(ctx, 'solaria', canvas.width, canvas.height, dt);
      raf = window.requestAnimationFrame(tick);
    };
    raf = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(raf);
  }, []);

  return (
    <>
      <div
        className="title-keyart-img"
        style={{ backgroundImage: `url('./title-keyart.jpg')` }}
        aria-hidden="true"
      />
      <canvas
        ref={particleRef}
        width={960}
        height={540}
        className="title-bg-canvas"
        aria-hidden="true"
      />
    </>
  );
}

function MedievalCrestSvg() {
  return (
    <svg
      className="title-crest-svg"
      viewBox="0 0 120 64"
      width="108"
      height="58"
      aria-hidden="true"
    >
      {/* Crossed Blades */}
      <g stroke="#cbd5e1" strokeWidth="3.5" strokeLinecap="round">
        <line x1="22" y1="54" x2="98" y2="12" />
        <line x1="98" y1="54" x2="22" y2="12" />
      </g>
      <g stroke="#facc15" strokeWidth="3" strokeLinecap="round">
        <line x1="26" y1="44" x2="36" y2="54" />
        <line x1="94" y1="44" x2="84" y2="54" />
      </g>
      {/* Royal Solaria Shield & Crown */}
      <path
        d="M60 10 L78 18 L75 40 C73 49 60 56 60 56 C60 56 47 49 45 40 L42 18 Z"
        fill="#1e3a8a"
        stroke="#facc15"
        strokeWidth="2.5"
      />
      {/* Golden Crown inside crest */}
      <path
        d="M49 34 L51 22 L56 28 L60 19 L64 28 L69 22 L71 34 Z"
        fill="#facc15"
        stroke="#fef08a"
        strokeWidth="1"
      />
      <rect x="49" y="35" width="22" height="3.5" rx="1" fill="#fde047" />
    </svg>
  );
}

export function TitleScreen({
  bgmOn,
  activeProfileId,
  profileSummaries,
  campaignProgress,
  quicksave,
  onSwitchProfile,
  onResetProfile,
  onUpdateProfile,
  onReloadSaves,
  onToggleBgm,
  onResumeQuicksave,
  onEnterCampaign,
  onEnterChronicles,
  onStartTutorial,
  onOpenWarRoom,
  onOpenPuzzles,
  onOpenCodex,
  onOpenSpriteLab,
}: TitleScreenProps) {
  const { t } = useI18n();
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [profileModalOpen, setProfileModalOpen] = useState(false);
  const [creditsOpen, setCreditsOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [devMode, setDevMode] = useState(false);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey && e.shiftKey && e.key.toLowerCase() === 'd') {
        e.preventDefault();
        setDevMode((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const activeProfile =
    PLAYER_PROFILES.find((p) => p.id === activeProfileId) ?? PLAYER_PROFILES[0];
  const activeProfileName =
    profileSummaries[activeProfile.id]?.customName ||
    t('profile.defaultName', { n: activeProfile.slotNumber });
  const clearedCount = Object.keys(campaignProgress.completed).length;
  const chroniclesCleared = (() => {
    try {
      const raw = window.localStorage.getItem(`cc_chronicles_v1:${activeProfileId}`);
      if (!raw) return 0;
      const parsed = JSON.parse(raw) as { clearedBattleIds?: string[] };
      return Array.isArray(parsed.clearedBattleIds) ? parsed.clearedBattleIds.length : 0;
    } catch {
      return 0;
    }
  })();

  return (
    <div className="title-screen-v2 layout-skybar">
      {/* Full-bleed Illustrated Key Art Backdrop */}
      <div className="title-bg-layer">
        <TitleKeyArtBackdrop />
        <div className="title-vignette layout-skybar" aria-hidden="true" />
      </div>

      {/* Top Corner Chrome: Profile Switcher (Left) + Audio Toggle (Right) */}
      <div className="title-top-chrome">
        <div className="title-profile-wrap">
          <button
            className="title-chrome-pill"
            onClick={() => setProfileMenuOpen((v) => !v)}
            title="Switch player save profile"
          >
            <span>👑 {activeProfileName}</span>
            <span className="title-pill-sub">
              {clearedCount > 0 ? `${clearedCount}/${TOTAL_STORY_MISSIONS}` : t('profile.newSlot')}
            </span>
            <span>▾</span>
          </button>

          {profileMenuOpen && (
            <div className="title-profile-dropdown">
              {PLAYER_PROFILES.map((p) => {
                const sum = profileSummaries[p.id];
                const isCur = p.id === activeProfileId;
                const slotName = sum?.customName || t('profile.defaultName', { n: p.slotNumber });
                return (
                  <button
                    key={p.id}
                    className={`title-profile-option ${isCur ? 'active' : ''}`}
                    onClick={() => {
                      onSwitchProfile(p.id);
                      setProfileMenuOpen(false);
                    }}
                  >
                    <span>
                      <strong>{slotName}</strong>
                      <small>{t('profile.slotLabel', { n: p.slotNumber })}</small>
                    </span>
                    <span className="title-pill-sub">
                      {sum && sum.clearedCount > 0 ? `${sum.clearedCount}/${TOTAL_STORY_MISSIONS}` : t('profile.newSlot')}
                    </span>
                  </button>
                );
              })}
              {onUpdateProfile && (
                <button
                  className="title-profile-option title-profile-manage-btn"
                  onClick={() => {
                    setProfileMenuOpen(false);
                    setProfileModalOpen(true);
                  }}
                >
                  <span>✎ {t('profile.manageSlots')}</span>
                </button>
              )}
            </div>
          )}
        </div>

        <div className="title-chrome-right">
          <LanguageSwitcher compact />
          <button
            className="title-chrome-pill icon-only"
            onClick={() => setSettingsOpen(true)}
            title={t('settings.title')}
            aria-label={t('settings.title')}
          >
            ⚙
          </button>
        </div>
      </div>

      {/* Upper-Sky Title & Horizontal Menu Bar */}
      <main className="title-hero-stage layout-skybar">
        <div className="title-emblem-block">
          <MedievalCrestSvg />
          <h1 className="title-wordmark">
            Crown <span>&amp;</span> Citadel
          </h1>
        </div>

        <nav className="title-menu-stack" aria-label="Main Menu">
          {onEnterChronicles && (
            <button className="title-menu-btn primary" onClick={onEnterChronicles}>
              <span className="menu-btn-main">✨ {t('title.chronicles')}</span>
              <span className="menu-btn-meta">
                {chroniclesCleared > 0
                  ? `${chroniclesCleared} / ${CHRONICLES_BATTLES.length}`
                  : t('title.chroniclesMeta')}
              </span>
            </button>
          )}
          <button className="title-menu-btn" onClick={onEnterCampaign}>
            <span className="menu-btn-main">⚔ {t('title.campaign')}</span>
            <span className="menu-btn-meta">
              {clearedCount > 0 ? `${clearedCount} / ${TOTAL_STORY_MISSIONS}` : t('title.start')}
            </span>
          </button>
          {quicksave && (
            <button
              className="title-menu-btn continue"
              onClick={onResumeQuicksave}
            >
              <span className="menu-btn-main">▶ {t('title.continue')}</span>
              <span className="menu-btn-meta">
                {t('title.turn', { turn: quicksave.game.turn })}
              </span>
            </button>
          )}
          <button className="title-menu-btn" onClick={onOpenWarRoom}>
            <span className="menu-btn-main">🏰 {t('title.warRoom')}</span>
            <span className="menu-btn-meta">{t('title.warRoomMeta')}</span>
          </button>
          <button className="title-menu-btn" onClick={onOpenPuzzles}>
            <span className="menu-btn-main">🧩 {t('realm.warAcademy')}</span>
            <span className="menu-btn-meta">
              {(campaignProgress.solvedPuzzles ?? []).length} / 30
            </span>
          </button>
        </nav>
      </main>

      {/* Bottom Corner Tutorial, Codex, Credits, Dev Sprite Lab & Version Stamp */}
      <div className="title-bottom-chrome">
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
          <button
            className="title-credits-btn"
            onClick={onStartTutorial}
            title={t('title.tutorial')}
          >
            🎓 {t('title.tutorial')}
          </button>
          <button
            className="title-credits-btn"
            onClick={onOpenCodex}
            title={t('title.codex')}
          >
            📖 {t('title.codex')}
          </button>
          <button
            className="title-credits-btn"
            onClick={() => setCreditsOpen(true)}
            title={t('title.credits')}
          >
            📜 {t('title.credits')}
          </button>
          {devMode && (
            <button
              className="title-credits-btn"
              onClick={onOpenSpriteLab}
              title="Open the interactive Sprite Polish Lab (Dev Mode)"
            >
              🎨 {t('title.spriteLab')}
            </button>
          )}
        </div>
        <span className="title-version-stamp">v13.0.0</span>
      </div>

      {settingsOpen && (
        <SettingsModal
          bgmOn={bgmOn}
          onToggleBgm={onToggleBgm}
          onClose={() => setSettingsOpen(false)}
        />
      )}

      {creditsOpen && (
        <div
          className="modal-backdrop"
          onClick={(e) => {
            if (e.target === e.currentTarget) setCreditsOpen(false);
          }}
        >
          <div className="confirm-modal controls-modal" role="dialog" aria-label={t('title.credits')}>
            <h3>👑 {t('title.creditsTitle')}</h3>
            <p className="muted small" style={{ marginBottom: 10 }}>
              {t('title.creditsBody')}
            </p>
            <div className="controls-crits">
              <h4>Design, Engine &amp; Pixel Craft</h4>
              <p className="muted small">
                Built with TypeScript, React 19, HTML5 Canvas 2D, Zustand, Web Workers,
                WebAudio, and IndexedDB — with a 100% Fair AI Guarantee (zero hidden resource
                or vision cheating).
              </p>
            </div>
            <div className="controls-crits">
              <h4>Soundtrack &amp; Audio</h4>
              <p className="muted small">
                Features original orchestral fantasy loops (<em>Crown &amp; Citadel Theme</em>,{' '}
                <em>Lively Meadow</em>, <em>Blackmoor Tides</em>, <em>Battle in the Winter</em>,{' '}
                <em>Little Town</em>, <em>Dark Descent</em>) paired with a custom WebAudio
                medieval harp/brass synthesizer &amp; SFX engine.
              </p>
            </div>
            <div className="confirm-actions">
              <button className="btn gold" onClick={() => setCreditsOpen(false)}>
                Close
              </button>
            </div>
          </div>
        </div>
      )}
      {profileModalOpen && (
        <ProfileModal
          activeProfileId={activeProfileId}
          summaries={profileSummaries}
          onSelectProfile={onSwitchProfile}
          onResetProfile={(pid) => onResetProfile?.(pid)}
          onUpdateProfile={onUpdateProfile}
          onBackupImported={() => onReloadSaves?.()}
          onClose={() => setProfileModalOpen(false)}
        />
      )}
    </div>
  );
}
