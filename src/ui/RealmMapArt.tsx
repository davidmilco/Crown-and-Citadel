import type { CampaignChapterId } from '@/data/campaign';
import type { MissionDef } from '@/engine/campaign';

interface RealmMapArtProps {
  chapterId: CampaignChapterId;
  missions: MissionDef[];
}

export function RealmMapArt({ chapterId, missions }: RealmMapArtProps) {
  const routeLines = missions.slice(0, -1).map((m, idx) => {
    const next = missions[idx + 1];
    return (
      <line
        key={m.id}
        x1={m.realmMapPos.x}
        y1={m.realmMapPos.y}
        x2={next.realmMapPos.x}
        y2={next.realmMapPos.y}
        stroke="#fde047"
        strokeWidth="0.95"
        strokeDasharray="2 1.8"
        opacity="0.92"
      />
    );
  });

  if (chapterId === 'act2_vanguard') {
    // Act II-A: Eastern Sea & Shattered Archipelago Island Chain
    return (
      <>
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="realm-svg">
          <defs>
            <radialGradient id="archSea" cx="50%" cy="50%" r="75%">
              <stop offset="0%" stopColor="#0369a1" />
              <stop offset="100%" stopColor="#082f49" />
            </radialGradient>
          </defs>
          <rect width="100" height="100" fill="url(#archSea)" />
          <g stroke="rgba(186,230,253,0.1)" strokeWidth="0.25">
            <line x1="0" y1="25" x2="100" y2="25" />
            <line x1="0" y1="50" x2="100" y2="50" />
            <line x1="0" y1="75" x2="100" y2="75" />
            <line x1="25" y1="0" x2="25" y2="100" />
            <line x1="50" y1="0" x2="50" y2="100" />
            <line x1="75" y1="0" x2="75" y2="100" />
          </g>
          {/* Solaria's Eastern Cinder Coast (left edge) */}
          <path
            d="M 0 12 C 14 14, 24 28, 25 52 C 26 72, 18 86, 0 92 Z"
            fill="#4d7c0f"
            stroke="#fde68a"
            strokeWidth="0.9"
          />
          {/* Shattered Archipelago Islands */}
          <path
            d="M 30 28 C 36 22, 46 26, 45 40 C 44 50, 32 50, 29 40 Z"
            fill="#3f6212"
            stroke="#fde68a"
            strokeWidth="0.8"
          />
          {/* Foundry Volcano Island */}
          <path
            d="M 44 56 C 52 52, 61 58, 59 72 C 56 80, 44 78, 43 66 Z"
            fill="#57534e"
            stroke="#f59e0b"
            strokeWidth="0.8"
          />
          {/* Twin-Tide Strait Atolls */}
          <path
            d="M 58 26 C 65 20, 74 26, 73 40 C 71 48, 60 48, 57 38 Z"
            fill="#365314"
            stroke="#fde68a"
            strokeWidth="0.8"
          />
          {/* Ironhold Eastern Armada Shore */}
          <path
            d="M 76 16 C 84 14, 96 18, 100 22 L 100 84 C 90 86, 78 78, 76 62 C 74 44, 73 28, 76 16 Z"
            fill="#44403c"
            stroke="#f87171"
            strokeWidth="0.9"
          />
          {routeLines}
        </svg>
        <span className="realm-label" style={{ left: '5%', top: '18%' }}>
          Cinder Coast
        </span>
        <span className="realm-label" style={{ left: '30%', top: '16%' }}>
          Shattered Sea
        </span>
        <span className="realm-label" style={{ left: '78%', top: '20%' }}>
          Armada Shore
        </span>
      </>
    );
  }

  if (chapterId === 'act3_vanguard') {
    // Act III-A: Ironhold & Obsidian Dominion Mainland
    return (
      <>
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="realm-svg">
          <defs>
            <radialGradient id="obsBg" cx="65%" cy="50%" r="75%">
              <stop offset="0%" stopColor="#3b0764" />
              <stop offset="100%" stopColor="#0f172a" />
            </radialGradient>
            <linearGradient id="ashLand" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#44403c" />
              <stop offset="60%" stopColor="#292524" />
              <stop offset="100%" stopColor="#1e1b4b" />
            </linearGradient>
          </defs>
          <rect width="100" height="100" fill="url(#obsBg)" />
          {/* Dark Obsidian Mainland */}
          <path
            d="M 8 18 C 22 12, 72 10, 92 24 C 96 44, 96 70, 88 84 C 66 90, 24 88, 10 76 C 5 56, 5 34, 8 18 Z"
            fill="url(#ashLand)"
            stroke="#f87171"
            strokeWidth="0.9"
          />
          {/* The Ashen Wall fortification line */}
          <line x1="23" y1="22" x2="23" y2="78" stroke="#94a3b8" strokeWidth="1.6" strokeDasharray="3 1" />
          {/* Sky-Spire Peaks */}
          <g fill="#64748b" stroke="#1e293b" strokeWidth="0.4">
            <polygon points="46,66 53,50 60,66" />
            <polygon points="55,68 62,53 69,68" />
          </g>
          {/* Arcane Crucible lava/ember glow */}
          <ellipse cx="68" cy="38" rx="9" ry="7" fill="#ea580c" opacity="0.35" />
          {/* Obsidian Keep citadel aura */}
          <circle cx="84" cy="58" r="10" fill="#a855f7" opacity="0.28" />
          {routeLines}
        </svg>
        <span className="realm-label" style={{ left: '12%', top: '18%' }}>
          Ashen Frontier
        </span>
        <span className="realm-label" style={{ left: '46%', top: '16%' }}>
          Ironhold Heartland
        </span>
        <span className="realm-label" style={{ left: '72%', top: '76%' }}>
          Obsidian Dominion
        </span>
      </>
    );
  }

  if (chapterId === 'act2_bulwark') {
    // Act II-B: Solaria's Fortified Frontier & Coastal Ports
    return (
      <>
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="realm-svg">
          <defs>
            <radialGradient id="bulSea" cx="50%" cy="60%" r="75%">
              <stop offset="0%" stopColor="#0e4f74" />
              <stop offset="100%" stopColor="#07263d" />
            </radialGradient>
          </defs>
          <rect width="100" height="100" fill="url(#bulSea)" />
          {/* Fortified Solarian Heartland */}
          <path
            d="M 4 14 C 24 10, 68 12, 86 24 C 92 44, 88 68, 76 80 C 56 86, 20 84, 6 72 Z"
            fill="#365314"
            stroke="#60a5fa"
            strokeWidth="1"
          />
          {/* Solaria's Bulwark Wall Line */}
          <path
            d="M 28 20 C 30 40, 28 60, 26 78"
            fill="none"
            stroke="#93c5fd"
            strokeWidth="1.5"
            strokeDasharray="3 1.2"
          />
          {/* Southern Coastal Bay */}
          <path
            d="M 28 82 C 36 68, 48 68, 56 83 Z"
            fill="#0284c7"
            opacity="0.85"
          />
          {/* Eastern Frontier River */}
          <path
            d="M 74 16 C 72 38, 76 58, 72 80"
            fill="none"
            stroke="#38bdf8"
            strokeWidth="1.5"
          />
          {routeLines}
        </svg>
        <span className="realm-label" style={{ left: '10%', top: '18%' }}>
          Bulwark Line
        </span>
        <span className="realm-label" style={{ left: '44%', top: '16%' }}>
          Solarian Heartland
        </span>
        <span className="realm-label" style={{ left: '74%', top: '84%' }}>
          Eastern Frontier
        </span>
      </>
    );
  }

  if (chapterId === 'act3_bulwark') {
    // Act III-B: The Grand Siege of Solaria (Storm-lit Homeland)
    return (
      <>
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="realm-svg">
          <defs>
            <radialGradient id="siegeSea" cx="50%" cy="50%" r="75%">
              <stop offset="0%" stopColor="#1e293b" />
              <stop offset="100%" stopColor="#090f1d" />
            </radialGradient>
            <linearGradient id="siegeLand" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#3f6212" />
              <stop offset="65%" stopColor="#365314" />
              <stop offset="100%" stopColor="#451a03" />
            </linearGradient>
          </defs>
          <rect width="100" height="100" fill="url(#siegeSea)" />
          {/* Storm-lit Solarian Capital Theater */}
          <path
            d="M 6 18 C 28 12, 74 14, 92 26 C 95 48, 92 74, 80 84 C 58 88, 22 86, 8 74 Z"
            fill="url(#siegeLand)"
            stroke="#facc15"
            strokeWidth="0.95"
          />
          {/* Outer Defense River */}
          <path
            d="M 62 16 C 58 38, 64 58, 60 84"
            fill="none"
            stroke="#38bdf8"
            strokeWidth="1.5"
          />
          {/* Golden Aura around Solaria's Gates */}
          <circle cx="84" cy="58" r="11" fill="#facc15" opacity="0.22" />
          {routeLines}
        </svg>
        <span className="realm-label" style={{ left: '12%', top: '18%' }}>
          Northern Ridge
        </span>
        <span className="realm-label" style={{ left: '44%', top: '16%' }}>
          The Outer Ring
        </span>
        <span className="realm-label" style={{ left: '72%', top: '78%' }}>
          Solaria’s Gates
        </span>
      </>
    );
  }

  // Default: Shared Act I — Kingdom of Solaria Mainland
  return (
    <>
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="realm-svg">
        <defs>
          <radialGradient id="seaGrad" cx="55%" cy="50%" r="75%">
            <stop offset="0%" stopColor="#0e4f74" />
            <stop offset="100%" stopColor="#07263d" />
          </radialGradient>
          <linearGradient id="landGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#4d7c0f" />
            <stop offset="55%" stopColor="#3f6212" />
            <stop offset="100%" stopColor="#365314" />
          </linearGradient>
        </defs>
        <rect width="100" height="100" fill="url(#seaGrad)" />
        <g stroke="rgba(186, 230, 253, 0.08)" strokeWidth="0.25">
          <line x1="0" y1="25" x2="100" y2="25" />
          <line x1="0" y1="50" x2="100" y2="50" />
          <line x1="0" y1="75" x2="100" y2="75" />
          <line x1="25" y1="0" x2="25" y2="100" />
          <line x1="50" y1="0" x2="50" y2="100" />
          <line x1="75" y1="0" x2="75" y2="100" />
        </g>
        <path
          d="M 6 34 C 9 20, 22 14, 38 16 C 52 17, 66 20, 74 30 C 80 40, 81 58, 76 72 C 70 84, 54 87, 38 83 C 24 80, 10 82, 7 68 C 4 56, 4 44, 6 34 Z"
          fill="#c2a673"
          opacity="0.35"
          transform="translate(0.7, 1.1)"
        />
        <path
          d="M 6 34 C 9 20, 22 14, 38 16 C 52 17, 66 20, 74 30 C 80 40, 81 58, 76 72 C 70 84, 54 87, 38 83 C 24 80, 10 82, 7 68 C 4 56, 4 44, 6 34 Z"
          fill="url(#landGrad)"
          stroke="#d6c39c"
          strokeWidth="0.9"
        />
        <path
          d="M 24 22 C 32 18, 48 18, 56 26 C 54 38, 40 42, 27 38 C 22 33, 21 26, 24 22 Z"
          fill="#57534e"
          opacity="0.72"
        />
        <g fill="#a8a29e" stroke="#44403c" strokeWidth="0.35">
          <polygon points="28,31 32,22 36,31" />
          <polygon points="34,30 39,20 44,30" />
          <polygon points="42,32 47,23 52,32" />
        </g>
        <g fill="#f1f5f9">
          <polygon points="30.8,24.7 32,22 33.2,24.7" />
          <polygon points="37.5,23 39,20 40.5,23" />
          <polygon points="45.6,25.5 47,23 48.4,25.5" />
        </g>
        <path
          d="M 48 18 C 46 32, 51 44, 48 56 C 45 68, 34 74, 28 82"
          fill="none"
          stroke="#0ea5e9"
          strokeWidth="1.4"
          strokeLinecap="round"
          opacity="0.85"
        />
        <path
          d="M 50 42 C 58 44, 66 42, 76 46"
          fill="none"
          stroke="#0ea5e9"
          strokeWidth="1.1"
          strokeLinecap="round"
          opacity="0.8"
        />
        <path
          d="M 85 26 C 90 22, 95 27, 94 34 C 92 40, 86 40, 84 34 Z"
          fill="#3f6212"
          stroke="#d6c39c"
          strokeWidth="0.7"
        />
        <path
          d="M 87 48 C 93 44, 97 52, 95 62 C 92 68, 86 66, 85 57 Z"
          fill="#3f6212"
          stroke="#d6c39c"
          strokeWidth="0.7"
        />
        <path
          d="M 83 72 C 88 70, 92 74, 90 80 C 86 84, 81 80, 83 72 Z"
          fill="#4d7c0f"
          stroke="#d6c39c"
          strokeWidth="0.7"
        />
        {routeLines}
      </svg>
      <span className="realm-label" style={{ left: '10%', top: '20%' }}>
        Kingdom of Solaria
      </span>
      <span className="realm-label" style={{ left: '34%', top: '12%' }}>
        Sunspire Peaks
      </span>
      <span className="realm-label" style={{ left: '54%', top: '23%' }}>
        Iron Valley
      </span>
      <span className="realm-label" style={{ left: '79%', top: '86%' }}>
        Archipelago
      </span>
    </>
  );
}
