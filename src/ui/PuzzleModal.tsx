import { PUZZLE_TRIALS } from '@/data/puzzles';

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
  const solvedSet = new Set(solvedPuzzles);

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="war-room-modal puzzle-modal" onClick={(e) => e.stopPropagation()}>
        <div className="panel-head">
          <div>
            <h2 className="wr-title">🧩 War Academy — Tactical Puzzle Trials</h2>
            <p className="muted small">
              {solvedSet.size} / {PUZZLE_TRIALS.length} Trials Solved · Bite-sized 1-turn puzzles proving mastery of Crits, Hero Powers, Resonance &amp; Fog of War.
            </p>
          </div>
          <button className="btn ghost" onClick={onClose}>
            ✕ Close
          </button>
        </div>

        <div className="puzzle-list">
          {PUZZLE_TRIALS.map((p) => {
            const solved = solvedSet.has(p.id);
            return (
              <div key={p.id} className={`puzzle-card ${solved ? 'solved' : ''}`}>
                <div className="puzzle-card-info">
                  <div className="puzzle-card-head">
                    <strong>{p.title}</strong>
                    <span className="puzzle-tag">{p.conceptTag}</span>
                    {solved && <span className="puzzle-solved-badge">★ Solved</span>}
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
                  {solved ? '↻ Replay' : '⚔ Play'}
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
