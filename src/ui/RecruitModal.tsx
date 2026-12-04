import { useEffect, useRef } from 'react';
import { UNIT_DEFS } from '@/data/units';
import { getLocalizedUnitDescription, getLocalizedUnitName, useI18n } from '@/i18n';
import type { RealmId, UnitTypeId } from '@/engine/types';
import { renderUnitSpriteIcon, TILE_SIZE } from '@/renderer/pixelRenderer';

interface RecruitModalProps {
  buildingName: string;
  gold: number;
  owner: RealmId;
  options: UnitTypeId[];
  requiredUnitType?: UnitTypeId;
  onRecruit: (unitType: UnitTypeId) => void;
  onClose: () => void;
}

function UnitSpriteThumb({ type, owner }: { type: UnitTypeId; owner: RealmId }) {
  const ref = useRef<HTMLCanvasElement | null>(null);
  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (ctx) renderUnitSpriteIcon(ctx, type, owner);
  }, [type, owner]);

  return (
    <canvas
      ref={ref}
      width={TILE_SIZE}
      height={TILE_SIZE}
      className="recruit-sprite"
    />
  );
}

export function RecruitModal({
  buildingName,
  gold,
  owner,
  options,
  requiredUnitType,
  onRecruit,
  onClose,
}: RecruitModalProps) {
  const { lang, t } = useI18n();
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const colsClass = options.length <= 4 ? 'cols-2' : 'cols-3';

  return (
    <div
      className="modal-backdrop"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="recruit-modal" role="dialog" aria-label={`${t('recruit.title')} — ${buildingName}`}>
        <div className="recruit-modal-head">
          <div>
            <h2>
              {t('recruit.title')} — {buildingName}
            </h2>
            <p className="muted small">
              {t('recruit.treasury', { gold: gold.toLocaleString() })}
            </p>
          </div>
          <div className="recruit-head-right">
            <div className="recruit-gold-pill">
              <span className="muted small">{t('common.gold')}</span>
              <strong>{gold.toLocaleString()}G</strong>
            </div>
            <button className="btn ghost" onClick={onClose} title="Close (Esc)">
              ✕ {t('common.close')}
            </button>
          </div>
        </div>

        <div className={`recruit-grid ${colsClass}`}>
          {options.map((uType) => {
            const def = UNIT_DEFS[uType];
            const isRequired = requiredUnitType === uType;
            const blockedByTutorial = Boolean(requiredUnitType && !isRequired);
            const affordable = gold >= def.cost && !blockedByTutorial;
            const rangeText =
              def.transportCapacity > 0
                ? t('stat.carry', { n: def.transportCapacity })
                : def.minRange === def.maxRange
                  ? t('stat.rng', { range: def.minRange })
                  : t('stat.rng', { range: `${def.minRange}–${def.maxRange}` });

            return (
              <button
                key={uType}
                className={`recruit-card ${affordable ? 'affordable' : 'locked'} ${isRequired ? 'tutorial-pulse' : ''}`}
                disabled={!affordable}
                onClick={() => onRecruit(uType)}
              >
                <div className="recruit-card-top">
                  <div className="recruit-sprite-wrap">
                    <UnitSpriteThumb type={uType} owner={owner} />
                  </div>
                  <div className="recruit-card-title">
                    <strong>{getLocalizedUnitName(uType, lang)}</strong>
                    <div className="recruit-badges">
                      <span>{t('stat.move', { n: def.move })}</span>
                      <span>{rangeText}</span>
                      {def.canCapture && <span className="cap-tag">⚑ {t('stat.cap')}</span>}
                    </div>
                  </div>
                  <span className={`recruit-cost ${affordable ? '' : 'too-high'}`}>
                    {def.cost.toLocaleString()}G
                  </span>
                </div>
                <p className="recruit-desc">{getLocalizedUnitDescription(uType, lang)}</p>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
