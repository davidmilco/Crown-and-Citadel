import { useEffect } from 'react';
import { useI18n } from '@/i18n';
import { LanguageSwitcher } from '@/ui/LanguageSwitcher';
import { useAccessibilitySettings, type TextScaleOption } from '@/utils/accessibility';

export interface SettingsModalProps {
  bgmOn: boolean;
  onToggleBgm: () => void;
  /** Optional battle-only track label + next-track cycler + volume */
  currentTrackTitle?: string;
  onNextTrack?: () => void;
  bgmVolPct?: number;
  onChangeBgmVolPct?: (pct: number) => void;
  /** Optional SFX toggle (battle) */
  sfxOn?: boolean;
  onToggleSfx?: () => void;
  /** Optional battle display toggles */
  cutsceneMode?: 'player' | 'all' | 'off';
  onCycleCutsceneMode?: () => void;
  showAuras?: boolean;
  onToggleAuras?: () => void;
  enemyTurnSpeed?: 1 | 2 | 4;
  onToggleEnemyTurnSpeed?: () => void;
  /** Optional enemy turn replay (battle) */
  canReplayEnemy?: boolean;
  replayingEnemy?: boolean;
  replayDisabled?: boolean;
  onToggleReplayEnemy?: () => void;
  /** Optional shortcuts (battle) */
  onOpenCodex?: () => void;
  onOpenControls?: () => void;
  onClose: () => void;
}

export function SettingsModal({
  bgmOn,
  onToggleBgm,
  currentTrackTitle,
  onNextTrack,
  bgmVolPct,
  onChangeBgmVolPct,
  sfxOn,
  onToggleSfx,
  cutsceneMode,
  onCycleCutsceneMode,
  showAuras,
  onToggleAuras,
  enemyTurnSpeed,
  onToggleEnemyTurnSpeed,
  canReplayEnemy,
  replayingEnemy,
  replayDisabled,
  onToggleReplayEnemy,
  onOpenCodex,
  onOpenControls,
  onClose,
}: SettingsModalProps) {
  const { t } = useI18n();
  const [a11y, setA11y] = useAccessibilitySettings();

  const cycleTextScale = () => {
    const order: TextScaleOption[] = ['normal', 'large', 'xlarge'];
    const next = order[(order.indexOf(a11y.textScale) + 1) % order.length];
    setA11y({ textScale: next });
  };

  const textScaleLabel =
    a11y.textScale === 'xlarge'
      ? t('settings.textScaleXLarge')
      : a11y.textScale === 'large'
        ? t('settings.textScaleLarge')
        : t('settings.textScaleNormal');

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const hasBattleSection = Boolean(
    onCycleCutsceneMode || onToggleAuras || onOpenCodex || onOpenControls || canReplayEnemy
  );

  const cutsceneLabel =
    cutsceneMode === 'player'
      ? t('settings.cutscenesYou')
      : cutsceneMode === 'all'
        ? t('settings.cutscenesAll')
        : t('settings.cutscenesOff');

  return (
    <div
      className="modal-backdrop"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="settings-modal" role="dialog" aria-label={t('settings.title')}>
        <div className="settings-header">
          <h2>⚙ {t('settings.title')}</h2>
        </div>

        <div className="settings-body">
          {/* Language */}
          <div className="settings-row">
            <span className="settings-label">🌐 {t('settings.language')}</span>
            <LanguageSwitcher />
          </div>

          {/* Audio */}
          <div className="settings-section-label">{t('settings.audio')}</div>

          <div className="settings-row">
            <div className="settings-label-stack">
              <span className="settings-label">🎵 {t('settings.music')}</span>
              {bgmOn && currentTrackTitle && (
                <small className="muted">{currentTrackTitle}</small>
              )}
            </div>
            <div className="settings-control-group">
              {bgmOn && onNextTrack && (
                <button
                  className="btn ghost"
                  onClick={onNextTrack}
                  title={t('settings.nextTrack')}
                >
                  ⏭ {t('settings.nextTrack')}
                </button>
              )}
              <button
                className={`btn ${bgmOn ? 'gold' : 'ghost'}`}
                onClick={onToggleBgm}
              >
                {bgmOn ? `🔊 ${t('settings.on')}` : `🔇 ${t('settings.off')}`}
              </button>
            </div>
          </div>

          {bgmOn && bgmVolPct !== undefined && onChangeBgmVolPct && (
            <div className="settings-row">
              <span className="settings-label">🔊 {bgmVolPct}%</span>
              <input
                type="range"
                min={0}
                max={100}
                value={bgmVolPct}
                onChange={(e) => onChangeBgmVolPct(Number(e.target.value))}
                aria-label="Music Volume"
                className="settings-slider"
              />
            </div>
          )}

          {onToggleSfx !== undefined && sfxOn !== undefined && (
            <div className="settings-row">
              <span className="settings-label">🔔 {t('settings.sfx')}</span>
              <button
                className={`btn ${sfxOn ? 'gold' : 'ghost'}`}
                onClick={onToggleSfx}
              >
                {sfxOn ? t('settings.on') : t('settings.off')}
              </button>
            </div>
          )}

          {/* Accessibility & Readability */}
          <div className="settings-section-label">{t('settings.accessibility')}</div>

          <div className="settings-row">
            <span className="settings-label">✨ {t('settings.reducedMotion')}</span>
            <button
              className={`btn ${a11y.reducedMotion ? 'gold' : 'ghost'}`}
              onClick={() => setA11y({ reducedMotion: !a11y.reducedMotion })}
            >
              {a11y.reducedMotion ? t('settings.on') : t('settings.off')}
            </button>
          </div>

          <div className="settings-row">
            <span className="settings-label">👁 {t('settings.colorblindSafe')}</span>
            <button
              className={`btn ${a11y.colorblindSafe ? 'gold' : 'ghost'}`}
              onClick={() => setA11y({ colorblindSafe: !a11y.colorblindSafe })}
            >
              {a11y.colorblindSafe ? t('settings.on') : t('settings.off')}
            </button>
          </div>

          <div className="settings-row">
            <span className="settings-label">◼ {t('settings.highContrast')}</span>
            <button
              className={`btn ${a11y.highContrast ? 'gold' : 'ghost'}`}
              onClick={() => setA11y({ highContrast: !a11y.highContrast })}
            >
              {a11y.highContrast ? t('settings.on') : t('settings.off')}
            </button>
          </div>

          <div className="settings-row">
            <span className="settings-label">Aa {t('settings.textScale')}</span>
            <button className="btn ghost" onClick={cycleTextScale}>
              {textScaleLabel}
            </button>
          </div>

          {/* Battle Display & Tools */}
          {hasBattleSection && (
            <>
              <div className="settings-section-label">{t('settings.battle')}</div>

              {onCycleCutsceneMode && cutsceneMode && (
                <div className="settings-row">
                  <span className="settings-label">🎬 {t('settings.cutscenes')}</span>
                  <button className="btn ghost" onClick={onCycleCutsceneMode}>
                    {cutsceneLabel}
                  </button>
                </div>
              )}

              {onToggleAuras && showAuras !== undefined && (
                <div className="settings-row">
                  <span className="settings-label">★ {t('settings.auras')}</span>
                  <button
                    className={`btn ${showAuras ? 'gold' : 'ghost'}`}
                    onClick={onToggleAuras}
                  >
                    {showAuras ? t('settings.on') : t('settings.off')}
                  </button>
                </div>
              )}

              {onToggleEnemyTurnSpeed && enemyTurnSpeed !== undefined && (
                <div className="settings-row">
                  <span className="settings-label">⏩ {t('battle.speed')}</span>
                  <button className="btn ghost" onClick={onToggleEnemyTurnSpeed}>
                    {enemyTurnSpeed}×
                  </button>
                </div>
              )}

              <div className="settings-quick-actions">
                {canReplayEnemy && onToggleReplayEnemy && (
                  <button
                    className={`btn ghost ${replayingEnemy ? 'danger-active' : ''}`}
                    disabled={replayDisabled}
                    onClick={() => {
                      onToggleReplayEnemy();
                      onClose();
                    }}
                  >
                    {replayingEnemy
                      ? `⏹ ${t('settings.stopReplay')}`
                      : `↺ ${t('settings.replayEnemy')}`}
                  </button>
                )}
                {onOpenCodex && (
                  <button
                    className="btn ghost"
                    onClick={() => {
                      onClose();
                      onOpenCodex();
                    }}
                  >
                    📖 {t('realm.codex')}
                  </button>
                )}
                {onOpenControls && (
                  <button
                    className="btn ghost"
                    onClick={() => {
                      onClose();
                      onOpenControls();
                    }}
                  >
                    ? {t('settings.controlsRef')}
                  </button>
                )}
              </div>
            </>
          )}
        </div>

        <div className="settings-footer">
          <button className="btn gold" onClick={onClose}>
            {t('common.close')}
          </button>
        </div>
      </div>
    </div>
  );
}
