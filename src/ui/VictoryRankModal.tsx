import type { MissionGrade } from '@/engine/campaign';
import type { RealmId } from '@/engine/types';

interface VictoryRankModalProps {
  winner: RealmId;
  winReason: string | null;
  missionTitle: string | null;
  grade: MissionGrade | null;
  onReturnToMap: () => void;
  onReplay: () => void;
}

export function VictoryRankModal({
  winner,
  winReason,
  missionTitle,
  grade,
  onReturnToMap,
  onReplay,
}: VictoryRankModalProps) {
  const isVictory = winner === 'solaria';

  return (
    <div className="victory-overlay">
      <div className="victory-card rank-modal">
        <h2>{isVictory ? 'Victory!' : 'Defeat'}</h2>
        {missionTitle && <p className="muted small">{missionTitle}</p>}
        <p>{winReason}</p>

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

        <div className="rank-actions">
          <button className="btn ghost" onClick={onReplay}>
            ↻ Replay
          </button>
          <button className="btn gold" onClick={onReturnToMap}>
            ← Realm Map
          </button>
        </div>
      </div>
    </div>
  );
}
