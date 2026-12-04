import { useEffect, useState } from 'react';
import { HERO_DEFS } from '@/data/heroes';
import {
  isSupportUnlocked,
  SISTER_SUPPORTS,
  type SupportScene,
} from '@/data/supports';
import type { HeroId } from '@/engine/types';
import { useI18n } from '@/i18n';
import type { CampaignProgress } from '@/store/persistence';
import { CharacterPortrait } from '@/ui/CharacterPortrait';
import { DialogueOverlay } from '@/ui/DialogueOverlay';

interface CampfireModalProps {
  progress: CampaignProgress;
  devMode?: boolean;
  onMarkRead: (supportId: string) => void;
  onClose: () => void;
}

function PairPortrait({ heroId }: { heroId: HeroId }) {
  return <CharacterPortrait id={heroId} expression="smiling" className="campfire-face" />;
}

export function CampfireModal({
  progress,
  devMode = false,
  onMarkRead,
  onClose,
}: CampfireModalProps) {
  const { t } = useI18n();
  const [activeScene, setActiveScene] = useState<SupportScene | null>(null);
  const readSet = new Set(progress.readSupports ?? []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !activeScene) onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [activeScene, onClose]);

  const openScene = (scene: SupportScene) => {
    onMarkRead(scene.id);
    setActiveScene(scene);
  };

  return (
    <div
      className="modal-backdrop"
      onClick={(e) => {
        if (e.target === e.currentTarget && !activeScene) onClose();
      }}
    >
      <div className="campfire-modal" role="dialog" aria-label={t('campfire.title')}>
        <div className="modal-header">
          <div>
            <h2>🔥 {t('campfire.title')}</h2>
            <p className="muted small">{t('campfire.desc')}</p>
          </div>
          <button className="btn ghost" onClick={onClose}>
            ✕ {t('common.close')}
          </button>
        </div>

        <div className="campfire-grid">
          {SISTER_SUPPORTS.map((pair) => {
            const [s1, s2] = pair.sisters;
            const sorties = progress.pairDeployments?.[pair.pairKey] ?? 0;
            const rankAUnlocked = isSupportUnlocked(pair.scenes[2], progress, devMode);

            return (
              <div
                key={pair.pairKey}
                className={`campfire-card ${rankAUnlocked ? 'rank-a' : ''}`}
              >
                <div className="campfire-card-top">
                  <div className="campfire-faces">
                    <PairPortrait heroId={s1} />
                    <PairPortrait heroId={s2} />
                  </div>
                  <div className="campfire-pair-meta">
                    <strong>
                      {HERO_DEFS[s1].name} &amp; {HERO_DEFS[s2].name}
                    </strong>
                    <span className="campfire-bond-name">✦ {pair.bondName}</span>
                    <span className="muted small">
                      {sorties === 1
                        ? t('campfire.sharedBattle', { n: sorties })
                        : t('campfire.sharedBattles', { n: sorties })}
                      {rankAUnlocked && (
                        <strong className="campfire-crest"> • ♛ {pair.rankATitle}</strong>
                      )}
                    </span>
                  </div>
                </div>

                <div className="campfire-ranks">
                  {pair.scenes.map((scene) => {
                    const unlocked = isSupportUnlocked(scene, progress, devMode);
                    const isNew = unlocked && !readSet.has(scene.id);
                    return (
                      <button
                        key={scene.id}
                        className={`campfire-rank-btn ${
                          unlocked ? 'unlocked' : 'locked'
                        } ${isNew ? 'unread' : ''}`}
                        disabled={!unlocked}
                        onClick={() => openScene(scene)}
                        title={
                          unlocked
                            ? `${t('campfire.rank', { rank: scene.rank })}: ${scene.title}`
                            : t('campfire.lockedBattles', { n: scene.requiredSorties })
                        }
                      >
                        <span className="rank-badge">{t('campfire.rank', { rank: scene.rank })}</span>
                        <span className="rank-title">
                          {unlocked ? scene.title : `🔒 ${t('campfire.lockedBattles', { n: scene.requiredSorties })}`}
                        </span>
                        {isNew && <span className="new-dot">{t('campfire.new')}</span>}
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {activeScene && (
        <DialogueOverlay
          lines={activeScene.lines}
          onComplete={() => setActiveScene(null)}
        />
      )}
    </div>
  );
}
