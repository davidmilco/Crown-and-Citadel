import { useEffect, useRef } from 'react';
import { HERO_DEFS } from '@/data/heroes';
import type { HeroId, RealmId } from '@/engine/types';
import { renderPortrait } from '@/renderer/portraits';

export interface HeroPowerCutInData {
  id: number;
  heroId: HeroId;
  realm: RealmId;
  powerName: string;
  resonantSisterIds: HeroId[];
}

interface HeroPowerCutInProps {
  data: HeroPowerCutInData;
  onDismiss: () => void;
}

function CutInPortrait({ heroId, size = 76 }: { heroId: HeroId; size?: number }) {
  const ref = useRef<HTMLCanvasElement | null>(null);
  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    renderPortrait(ctx, heroId, 'determined');
  }, [heroId]);

  return (
    <canvas
      ref={ref}
      width={64}
      height={64}
      className="cutin-portrait"
      style={{ width: size, height: size }}
    />
  );
}

export function HeroPowerCutIn({ data, onDismiss }: HeroPowerCutInProps) {
  const hero = HERO_DEFS[data.heroId];
  const isResonant = data.resonantSisterIds.length > 0;

  return (
    <div
      className={`hero-cutin-backdrop ${data.realm} ${isResonant ? 'resonant' : ''}`}
      onClick={onDismiss}
      title="Click to dismiss"
    >
      <div className={`hero-cutin-banner ${data.realm} ${isResonant ? 'resonant' : ''}`}>
        <div className="hero-cutin-portraits">
          <CutInPortrait heroId={data.heroId} size={82} />
          {data.resonantSisterIds.slice(0, 3).map((sid) => (
            <div key={sid} className="hero-cutin-partner">
              <CutInPortrait heroId={sid} size={56} />
            </div>
          ))}
        </div>

        <div className="hero-cutin-copy">
          <div className="hero-cutin-kicker">
            {data.realm === 'solaria' ? '☀ HERO POWER' : '⚔ IRON CROWN POWER'}
            {isResonant && (
              <span className="hero-cutin-resonance-pill">
                ✦ 2× SISTER RESONANCE!
              </span>
            )}
          </div>
          <div className="hero-cutin-title">{data.powerName}</div>
          <div className="hero-cutin-sub">
            <strong>{hero.name}</strong> — {hero.powerDescription}
          </div>
        </div>
      </div>
    </div>
  );
}
