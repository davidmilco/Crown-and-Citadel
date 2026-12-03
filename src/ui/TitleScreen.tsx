import { useEffect, useRef, useState } from 'react';
import { TOTAL_STORY_MISSIONS } from '@/data/campaign';
import { updateAndRenderBiomeAtmosphere } from '@/renderer/particles';
import {
  PLAYER_PROFILES,
  type CampaignProgress,
  type PlayerProfileId,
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
  onToggleBgm: () => void;
  onResumeQuicksave: () => void;
  onEnterCampaign: () => void;
  onStartTutorial: () => void;
  onOpenWarRoom: () => void;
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
  onToggleBgm,
  onResumeQuicksave,
  onEnterCampaign,
  onStartTutorial,
  onOpenWarRoom,
  onOpenCodex,
  onOpenSpriteLab,
}: TitleScreenProps) {
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [creditsOpen, setCreditsOpen] = useState(false);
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
  const clearedCount = Object.keys(campaignProgress.completed).length;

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
            <span>👑 {activeProfile.name}</span>
            <span className="title-pill-sub">
              {clearedCount > 0 ? `${clearedCount}/${TOTAL_STORY_MISSIONS}` : 'New'}
            </span>
            <span>▾</span>
          </button>

          {profileMenuOpen && (
            <div className="title-profile-dropdown">
              {PLAYER_PROFILES.map((p) => {
                const sum = profileSummaries[p.id];
                const isCur = p.id === activeProfileId;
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
                      <strong>{p.name}</strong>
                      <small>{p.subtitle}</small>
                    </span>
                    <span className="title-pill-sub">
                      {sum && sum.clearedCount > 0 ? `${sum.clearedCount}/${TOTAL_STORY_MISSIONS}` : 'New'}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        <button
          className="title-chrome-pill icon-only"
          onClick={onToggleBgm}
          title={bgmOn ? 'Mute Music' : 'Enable Music'}
          aria-label={bgmOn ? 'Mute Music' : 'Enable Music'}
        >
          {bgmOn ? '🔊' : '🔇'}
        </button>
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
          {quicksave && (
            <button
              className="title-menu-btn continue"
              onClick={onResumeQuicksave}
            >
              <span className="menu-btn-main">▶ Continue Battle</span>
              <span className="menu-btn-meta">Turn {quicksave.game.turn}</span>
            </button>
          )}
          <button className="title-menu-btn primary" onClick={onEnterCampaign}>
            <span className="menu-btn-main">⚔ Campaign</span>
            <span className="menu-btn-meta">
              {clearedCount > 0 ? `${clearedCount} / ${TOTAL_STORY_MISSIONS}` : 'Start'}
            </span>
          </button>
          <button className="title-menu-btn" onClick={onOpenWarRoom}>
            <span className="menu-btn-main">🏰 War Room</span>
            <span className="menu-btn-meta">Skirmish • 2P</span>
          </button>
          <button className="title-menu-btn" onClick={onStartTutorial}>
            <span className="menu-btn-main">🎓 Tutorial</span>
          </button>
          <button className="title-menu-btn" onClick={onOpenCodex}>
            <span className="menu-btn-main">📖 Codex</span>
          </button>
        </nav>
      </main>

      {/* Bottom Corner Credits, Dev Sprite Lab (Ctrl+Shift+D) & Version Stamp */}
      <div className="title-bottom-chrome">
        {devMode && (
          <button
            className="title-credits-btn"
            onClick={onOpenSpriteLab}
            title="Open the interactive Sprite Polish Lab (Dev Mode)"
          >
            🎨 Sprite Lab
          </button>
        )}
        <button
          className="title-credits-btn"
          onClick={() => setCreditsOpen(true)}
          title="View Credits & Attributions"
        >
          📜 Credits
        </button>
        <span className="title-version-stamp">v7.6</span>
      </div>

      {creditsOpen && (
        <div
          className="modal-backdrop"
          onClick={(e) => {
            if (e.target === e.currentTarget) setCreditsOpen(false);
          }}
        >
          <div className="confirm-modal controls-modal" role="dialog" aria-label="Credits">
            <h3>👑 Crown &amp; Citadel — Credits</h3>
            <p className="muted small" style={{ marginBottom: 10 }}>
              A Medieval High-Fantasy tactical war simulator inspired by <em>Advance Wars</em>,{' '}
              <em>Wargroove</em>, and <em>Shining Force</em>. Dedicated to the Four Sisters:
              Wren, Percy, Mona, and Tilly.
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
    </div>
  );
}
