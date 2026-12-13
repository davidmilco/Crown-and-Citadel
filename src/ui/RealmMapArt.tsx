import type { CampaignChapterId } from '@/data/campaign';
import type { MissionDef } from '@/engine/campaign';

export type RealmArtKey = CampaignChapterId | 'epilogue' | 'iron_crown';

const THEATER_IMAGE_URLS: Record<RealmArtKey, string> = {
  act1: './maps/theater-act1.jpg',
  act2_vanguard: './maps/theater-act2a.jpg',
  act3_vanguard: './maps/theater-act3a.jpg',
  act2_bulwark: './maps/theater-act2b.jpg',
  act3_bulwark: './maps/theater-act3b.jpg',
  epilogue: './maps/theater-act1.jpg',
  iron_crown: './maps/theater-act3a.jpg',
};

interface RealmMapArtProps {
  chapterId: RealmArtKey;
  missions: MissionDef[];
  revealingMissionId?: string | null;
}

export function RealmMapArt({
  chapterId,
  missions,
  revealingMissionId = null,
}: RealmMapArtProps) {
  const bgUrl = THEATER_IMAGE_URLS[chapterId];

  const routeLines = missions.slice(0, -1).map((m, idx) => {
    const next = missions[idx + 1];
    const x1 = m.realmMapPos.x;
    const y1 = m.realmMapPos.y;
    const x2 = next.realmMapPos.x;
    const y2 = next.realmMapPos.y;
    // Gentle perpendicular curve so the dotted trail feels hand-inked across valleys & hills
    const mx = (x1 + x2) / 2;
    const my = (y1 + y2) / 2;
    const dx = x2 - x1;
    const dy = y2 - y1;
    const bend = (idx % 2 === 0 ? 1 : -1) * 0.14;
    const cx = mx - dy * bend;
    const cy = my + dx * bend;
    const d = `M ${x1} ${y1} Q ${cx.toFixed(2)} ${cy.toFixed(2)} ${x2} ${y2}`;
    const isRevealing = Boolean(revealingMissionId && next.id === revealingMissionId);
    const maskId = `trail-reveal-mask-${next.id}`;

    return (
      <g key={`${m.id}-${isRevealing ? 'rev' : 'std'}`}>
        {isRevealing && (
          <defs>
            <mask id={maskId}>
              <path
                d={d}
                fill="none"
                stroke="#ffffff"
                strokeWidth="4"
                strokeLinecap="round"
                pathLength={100}
                className="trail-reveal-mask-path"
              />
            </mask>
          </defs>
        )}
        <g mask={isRevealing ? `url(#${maskId})` : undefined}>
          <path
            d={d}
            fill="none"
            stroke="rgba(42, 24, 12, 0.72)"
            strokeWidth="1.45"
            strokeLinecap="round"
            strokeDasharray="0.2 2.4"
          />
          <path
            d={d}
            fill="none"
            stroke="#f5d08a"
            strokeWidth="0.72"
            strokeLinecap="round"
            strokeDasharray="0.2 2.4"
            className="realm-route-dash"
          />
        </g>
      </g>
    );
  });

  return (
    <>
      <div
        className="realm-illustrated-bg"
        style={{ backgroundImage: `url('${bgUrl}')` }}
        aria-hidden="true"
      />
      <div className="realm-map-vignette" aria-hidden="true" />
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="realm-svg">
        {routeLines}
      </svg>
    </>
  );
}
