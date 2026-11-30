import { useEffect, useRef } from 'react';
import { HERO_DEFS, SOLARIA_HEROES } from '@/data/heroes';
import type { HeroId } from '@/engine/types';
import { renderPortrait } from '@/renderer/portraits';

interface TitleScreenProps {
  bgmOn: boolean;
  onToggleBgm: () => void;
  onEnterCampaign: () => void;
  onStartTutorial: () => void;
  onOpenWarRoom: () => void;
}

function SisterMedallion({ heroId }: { heroId: HeroId }) {
  const ref = useRef<HTMLCanvasElement | null>(null);
  const def = HERO_DEFS[heroId];

  useEffect(() => {
    const c = ref.current;
    if (!c) return;
    const ctx = c.getContext('2d');
    if (ctx) renderPortrait(ctx, heroId, 'determined');
  }, [heroId]);

  return (
    <div className="title-sister-card">
      <canvas ref={ref} width={64} height={64} className="title-sister-face" />
      <strong>{def.name}</strong>
      <span>{def.title}</span>
    </div>
  );
}

export function TitleScreen({
  bgmOn,
  onToggleBgm,
  onEnterCampaign,
  onStartTutorial,
  onOpenWarRoom,
}: TitleScreenProps) {
  return (
    <div className="title-screen">
      <div className="title-stars" aria-hidden="true" />

      <div className="title-card">
        <div className="title-crest">👑</div>
        <p className="title-eyebrow">A Medieval High-Fantasy Tactical War Simulator</p>
        <h1 className="title-heading">Crown &amp; Citadel</h1>
        <p className="title-tagline">
          Unite the Four Sisters of Solaria • Command Overlapping Auras • Reclaim the Realm
        </p>

        <div className="title-sisters-row">
          {SOLARIA_HEROES.map((hid) => (
            <SisterMedallion key={hid} heroId={hid} />
          ))}
        </div>

        <div className="title-actions">
          <button className="btn gold title-cta" onClick={onEnterCampaign}>
            ⚔ Play Campaign
          </button>
          <button className="btn primary title-btn" onClick={onStartTutorial}>
            🎓 Courtyard Tutorial
          </button>
          <button className="btn ghost title-btn" onClick={onOpenWarRoom}>
            🏰 War Room Skirmish
          </button>
        </div>

        <div className="title-footer">
          <button className="btn ghost" onClick={onToggleBgm}>
            🎵 {bgmOn ? 'Music: ON (Click anywhere to start audio)' : 'Music: Muted'}
          </button>
        </div>
      </div>
    </div>
  );
}
