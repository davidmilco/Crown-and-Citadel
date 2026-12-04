import { HERO_DEFS } from '@/data/heroes';
import type { HeroId, RealmId } from '@/engine/types';
import { getLocalizedHeroPower, useI18n } from '@/i18n';
import { CharacterPortrait } from '@/ui/CharacterPortrait';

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
  return (
    <CharacterPortrait
      id={heroId}
      expression="determined"
      size={size}
      className="cutin-portrait"
    />
  );
}

export function HeroPowerCutIn({ data, onDismiss }: HeroPowerCutInProps) {
  const { lang, t } = useI18n();
  const hero = HERO_DEFS[data.heroId];
  const hp = getLocalizedHeroPower(data.heroId, lang);
  const isResonant = data.resonantSisterIds.length > 0;

  return (
    <div
      className={`hero-cutin-backdrop ${data.realm} ${isResonant ? 'resonant' : ''}`}
      onClick={onDismiss}
      title={t('cutin.dismissTip')}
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
            {data.realm === 'solaria' ? `☀ ${t('cutin.solariaKicker')}` : `⚔ ${t('cutin.ironholdKicker')}`}
            {isResonant && (
              <span className="hero-cutin-resonance-pill">
                ✦ {t('cutin.resonance')}
              </span>
            )}
          </div>
          <div className="hero-cutin-title">{hp.powerName}</div>
          <div className="hero-cutin-sub">
            <strong>{hero.name}</strong> — {hp.powerDescription}
          </div>
        </div>
      </div>
    </div>
  );
}
