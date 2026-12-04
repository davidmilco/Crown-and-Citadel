import { useI18n } from '@/i18n';
import type { CampaignBranch } from '@/store/persistence';
import { CharacterPortrait } from '@/ui/CharacterPortrait';

interface CouncilChoiceModalProps {
  currentBranch?: CampaignBranch;
  onChoose: (branch: CampaignBranch) => void;
  onClose: () => void;
}

export function CouncilChoiceModal({
  currentBranch,
  onChoose,
  onClose,
}: CouncilChoiceModalProps) {
  const { t } = useI18n();
  const canClose = Boolean(currentBranch);

  return (
    <div
      className="modal-backdrop"
      onClick={() => {
        if (canClose) onClose();
      }}
    >
      <div className="war-room-modal" onClick={(e) => e.stopPropagation()}>
        <div className="panel-head">
          <div>
            <h2 className="wr-title">⚖ {t('council.title')}</h2>
            <p className="muted small">{t('council.desc')}</p>
          </div>
          {canClose && (
            <button className="btn ghost" onClick={onClose}>
              ✕ {t('common.close')}
            </button>
          )}
        </div>

        <div className="wr-split">
          <div className={`council-card ${currentBranch === 'vanguard' ? 'selected' : ''}`}>
            <div className="council-portraits">
              <CharacterPortrait id="percy" expression="determined" className="council-face" />
              <CharacterPortrait id="tilly" expression="determined" className="council-face" />
            </div>
            <h3>⚔ {t('council.branchATitle')}</h3>
            <p className="muted small">
              <strong>{t('council.branchAStratLabel')}</strong> {t('council.branchAStrat')}
            </p>
            <p className="muted small">
              <strong>{t('council.branchAMissionsLabel')}</strong> {t('council.branchAMissions')}
            </p>
            <button
              className="btn gold deploy-btn"
              onClick={() => {
                onChoose('vanguard');
                onClose();
              }}
            >
              {currentBranch === 'vanguard'
                ? `✓ ${t('council.branchAActive')}`
                : `⚔ ${t('council.branchAVote')}`}
            </button>
          </div>

          <div className={`council-card ${currentBranch === 'bulwark' ? 'selected' : ''}`}>
            <div className="council-portraits">
              <CharacterPortrait id="wren" expression="determined" className="council-face" />
              <CharacterPortrait id="mona" expression="determined" className="council-face" />
            </div>
            <h3>🛡 {t('council.branchBTitle')}</h3>
            <p className="muted small">
              <strong>{t('council.branchBStratLabel')}</strong> {t('council.branchBStrat')}
            </p>
            <p className="muted small">
              <strong>{t('council.branchBMissionsLabel')}</strong> {t('council.branchBMissions')}
            </p>
            <button
              className="btn primary deploy-btn"
              onClick={() => {
                onChoose('bulwark');
                onClose();
              }}
            >
              {currentBranch === 'bulwark'
                ? `✓ ${t('council.branchBActive')}`
                : `🛡 ${t('council.branchBVote')}`}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
