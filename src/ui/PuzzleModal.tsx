import { PUZZLE_TRIALS } from '@/data/puzzles';
import { getLocalizedPuzzle, useI18n } from '@/i18n';

interface PuzzleModalProps {
  solvedPuzzles: string[];
  onStartPuzzle: (puzzleId: string) => void;
  onClose: () => void;
}

export function PuzzleModal({
  solvedPuzzles,
  onStartPuzzle,
  onClose,
}: PuzzleModalProps) {
  const { lang, t } = useI18n();
  const solvedSet = new Set(solvedPuzzles);

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="war-room-modal puzzle-modal" onClick={(e) => e.stopPropagation()}>
        <div className="panel-head">
          <div>
            <h2 className="wr-title">🧩 {t('puzzles.title')}</h2>
            <p className="muted small">
              {solvedSet.size} / {PUZZLE_TRIALS.length}
            </p>
          </div>
          <button className="btn ghost" onClick={onClose}>
            ✕ {t('common.close')}
          </button>
        </div>

        <div className="puzzle-list">
          {PUZZLE_TRIALS.map((rawP) => {
            const p = getLocalizedPuzzle(rawP, lang);
            const solved = solvedSet.has(p.id);
            return (
              <div key={p.id} className={`puzzle-card ${solved ? 'solved' : ''}`}>
                <div className="puzzle-card-info">
                  <div className="puzzle-card-head">
                    <strong>{p.title}</strong>
                    <span className="puzzle-tag">{p.conceptTag}</span>
                    {solved && <span className="puzzle-solved-badge">★</span>}
                  </div>
                  <p className="muted small">{p.subtitle}</p>
                </div>
                <button
                  className={`btn ${solved ? 'ghost' : 'gold'}`}
                  onClick={() => {
                    onClose();
                    onStartPuzzle(p.id);
                  }}
                >
                  {solved ? `↻ ${t('victory.replay')}` : `⚔ ${t('common.deploy')}`}
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
