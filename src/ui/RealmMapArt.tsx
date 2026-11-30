import type { CampaignChapterId } from '@/data/campaign';
import type { MissionDef } from '@/engine/campaign';

export type RealmArtKey = CampaignChapterId | 'epilogue';

const THEATER_IMAGE_URLS: Record<RealmArtKey, string> = {
  act1: './maps/theater-act1.jpg',
  act2_vanguard: './maps/theater-act2a.jpg',
  act3_vanguard: './maps/theater-act3a.jpg',
  act2_bulwark: './maps/theater-act2b.jpg',
  act3_bulwark: './maps/theater-act3b.jpg',
  epilogue: './maps/theater-act1.jpg',
};

interface RealmMapArtProps {
  chapterId: RealmArtKey;
  missions: MissionDef[];
}

export function RealmMapArt({ chapterId, missions }: RealmMapArtProps) {
  const bgUrl = THEATER_IMAGE_URLS[chapterId];

  const routeLines = missions.slice(0, -1).map((m, idx) => {
    const next = missions[idx + 1];
    return (
      <g key={m.id}>
        <line
          x1={m.realmMapPos.x}
          y1={m.realmMapPos.y}
          x2={next.realmMapPos.x}
          y2={next.realmMapPos.y}
          stroke="rgba(15, 23, 42, 0.72)"
          strokeWidth="1.6"
          strokeDasharray="2.2 1.8"
        />
        <line
          x1={m.realmMapPos.x}
          y1={m.realmMapPos.y}
          x2={next.realmMapPos.x}
          y2={next.realmMapPos.y}
          stroke="#fde047"
          strokeWidth="0.9"
          strokeDasharray="2.2 1.8"
          className="realm-route-dash"
        />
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
