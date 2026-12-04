import { useEffect, useState } from 'react';
import { PUZZLE_TRIALS, PUZZLE_WINGS, type PuzzleWingId } from '@/data/puzzles';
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
  const [activeWing, setActiveWing] = useState<PuzzleWingId>('foundations');
  const solvedSet = new Set(solvedPuzzles);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const wingPuzzles = PUZZLE_TRIALS.filter((p) => p.wing === activeWing);

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div
        className="war-room-modal puzzle-modal academy-modal"
        role="dialog"
        aria-label={t('puzzles.title')}
        onClick={(e) => e.stopPropagation()}
      >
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

        {/* Zero-Scroll 5-Wing Tab Bar */}
        <div className="codex-subtabs academy-wing-tabs">
          {PUZZLE_WINGS.map((w) => {
            const list = PUZZLE_TRIALS.filter((p) => p.wing === w.id);
            const done = list.filter((p) => solvedSet.has(p.id)).length;
            return (
              <button
                key={w.id}
                className={`codex-subtab ${activeWing === w.id ? 'active' : ''}`}
                onClick={() => setActiveWing(w.id)}
              >
                {w.icon} {t(`puzzles.wing.${w.id}` as const)} ({done}/{list.length})
              </button>
            );
          })}
        </div>

        {/* Compact 3×2 Puzzle Grid (6 cards per wing -> Zero Scroll!) */}
        <div className="academy-grid">
          {wingPuzzles.map((rawP) => {
            const p = getLocalizedPuzzle(rawP, lang);
            const solved = solvedSet.has(p.id);
            const objLabel = t(`puzzles.obj.${rawP.objective.type}` as const);
            return (
              <div key={p.id} className={`puzzle-card academy-card ${solved ? 'solved' : ''}`}>
                <div className="puzzle-card-info">
                  <div className="puzzle-card-head">
                    <strong>{p.title}</strong>
                    {solved && <span className="puzzle-solved-badge">★</span>}
                  </div>
                  <div className="academy-meta-row">
                    <span className="puzzle-tag">{p.conceptTag}</span>
                    <span className="academy-pill">{objLabel}</span>
                    <span className="academy-pill">{rawP.maxTurns}t</span>
                    <span className="academy-stars">{'★'.repeat(rawP.stars)}</span>
                  </div>
                  <p className="muted small academy-sub">{p.subtitle}</p>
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
