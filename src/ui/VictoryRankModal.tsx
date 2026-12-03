import type { MissionGrade } from '@/engine/campaign';
import type { RealmId } from '@/engine/types';
import { useI18n } from '@/i18n';

interface VictoryRankModalProps {
  winner: RealmId;
  winReason: string | null;
  missionTitle: string | null;
  grade: MissionGrade | null;
  returnLabel?: string;
  onReturnToMap: () => void;
  onReplay: () => void;
}

function getDefeatTip(winReason: string | null): string {
  const reason = (winReason ?? '').toLowerCase();
  if (reason.includes('citadel')) {
    return 'Keep a defender near your Citadel and use Woods, Walls, or Villages (3★–4★ defense) to blunt enemy breakthroughs.';
  }
  if (reason.includes('turn') || reason.includes('limit') || reason.includes('time')) {
    return 'Push forward decisively on Turn 1—pair Knights or Gryphons with Transport Skiffs to contest key objectives ahead of par.';
  }
  if (reason.includes('hero') || reason.includes('wren') || reason.includes('percy') || reason.includes('mona') || reason.includes('tilly')) {
    return 'Protect your Hero inside high-defense terrain and keep a Sun Cleric nearby for free +5 HP heals while rallying troops inside your Command Aura.';
  }
  return 'Capture Villages early to out-fund Ironhold, toggle Danger Zone (D) to avoid enemy range traps, and cluster units inside your Hero Command Aura.';
}

export function VictoryRankModal({
  winner,
  winReason,
  missionTitle,
  grade,
  returnLabel,
  onReturnToMap,
  onReplay,
}: VictoryRankModalProps) {
  const { t } = useI18n();
  const isVictory = winner === 'solaria';

  return (
    <div className={`victory-overlay ${isVictory ? 'is-victory' : 'is-defeat'}`}>
      <div className={`victory-card rank-modal ${isVictory ? 'victory' : 'defeat'}`}>
        <div className={`outcome-crest ${isVictory ? 'victory' : 'defeat'}`} aria-hidden="true">
          {isVictory ? '👑' : '⚔'}
        </div>
        <h2>{isVictory ? t('common.victory') : t('common.defeat')}</h2>
        {missionTitle && <p className="muted small outcome-mission">{missionTitle}</p>}
        {winReason && <p className="outcome-reason">{winReason}</p>}

        {isVictory && grade && (
          <div className="grade-panel">
            <div className={`rank-shield large rank-${grade.rank}`}>{grade.rank}</div>
            <div className="grade-bars">
              <div className="grade-row">
                <span>Speed ({grade.turnsTaken} turns)</span>
                <strong>{grade.speedScore}</strong>
              </div>
              <div className="grade-row">
                <span>Power</span>
                <strong>{grade.powerScore}</strong>
              </div>
              <div className="grade-row">
                <span>Technique</span>
                <strong>{grade.techniqueScore}</strong>
              </div>
              <div className="grade-row total">
                <span>Total Score</span>
                <strong>{grade.totalScore} / 300</strong>
              </div>
            </div>
          </div>
        )}

        {!isVictory && (
          <div className="defeat-tip-box">
            <div className="defeat-tip-label">Tactical Counsel</div>
            <p className="defeat-tip-text">{getDefeatTip(winReason)}</p>
          </div>
        )}

        <div className="rank-actions">
          {isVictory ? (
            <>
              <button className="btn ghost" onClick={onReplay}>
                ↻ Replay
              </button>
              <button className="btn gold" onClick={onReturnToMap}>
                {returnLabel ?? '← Realm Map'}
              </button>
            </>
          ) : (
            <>
              <button className="btn crimson" onClick={onReplay}>
                ⚔ Retry Mission
              </button>
              <button className="btn ghost" onClick={onReturnToMap}>
                🗺 Return to Map
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
