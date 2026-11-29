import { useEffect, useRef } from 'react';
import { renderPortrait } from '@/renderer/portraits';
import type { CampaignBranch } from '@/store/persistence';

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
  const wrenRef = useRef<HTMLCanvasElement | null>(null);
  const monaRef = useRef<HTMLCanvasElement | null>(null);
  const percyRef = useRef<HTMLCanvasElement | null>(null);
  const tillyRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const draw = (ref: React.RefObject<HTMLCanvasElement | null>, id: 'wren' | 'mona' | 'percy' | 'tilly') => {
      const ctx = ref.current?.getContext('2d');
      if (ctx) renderPortrait(ctx, id, 'determined');
    };
    draw(wrenRef, 'wren');
    draw(monaRef, 'mona');
    draw(percyRef, 'percy');
    draw(tillyRef, 'tilly');
  }, []);

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="war-room-modal" onClick={(e) => e.stopPropagation()}>
        <div className="panel-head">
          <div>
            <h2 className="wr-title">⚖ The Rebel Council — Choose Solaria’s Path</h2>
            <p className="muted small">
              Solaria’s capital is free, but High Regent Malakor still holds the Iron Throne. All four sisters stay united on both paths — and you can replay the other branch anytime!
            </p>
          </div>
          <button className="btn ghost" onClick={onClose}>
            ✕ Close
          </button>
        </div>

        <div className="wr-split">
          <div className={`council-card ${currentBranch === 'vanguard' ? 'selected' : ''}`}>
            <div className="council-portraits">
              <canvas ref={percyRef} width={64} height={64} className="council-face" />
              <canvas ref={tillyRef} width={64} height={64} className="council-face" />
            </div>
            <h3>⚔ Branch A — Vanguard (“Push On”)</h3>
            <p className="muted small">
              <strong>Percy &amp; Tilly’s Strategy:</strong> “If we stop at the river, Malakor will only rebuild his Dragons and crush us next winter. Cross the Archipelago, smash Kael’s forges, and storm the Obsidian Keep!”
            </p>
            <p className="muted small">
              <strong>10 Missions (Act II-A &amp; III-A):</strong> Offensive island-hopping, breaking Vespera’s Armada, and storming Malakor’s throne.
            </p>
            <button
              className="btn gold deploy-btn"
              onClick={() => {
                onChoose('vanguard');
                onClose();
              }}
            >
              {currentBranch === 'vanguard' ? '✓ Vanguard Path Active' : '⚔ Vote Vanguard (Push On)'}
            </button>
          </div>

          <div className={`council-card ${currentBranch === 'bulwark' ? 'selected' : ''}`}>
            <div className="council-portraits">
              <canvas ref={wrenRef} width={64} height={64} className="council-face" />
              <canvas ref={monaRef} width={64} height={64} className="council-face" />
            </div>
            <h3>🛡 Branch B — Bulwark (“Hold &amp; Fortify”)</h3>
            <p className="muted small">
              <strong>Wren &amp; Mona’s Strategy:</strong> “We fought to free our homes, not become conquerors. Hold an unbreakable border, spare surrendering garrisons, and let Malakor’s empire collapse when he overextends!”
            </p>
            <p className="muted small">
              <strong>10 Missions (Act II-B &amp; III-B):</strong> Frontier sieges, breaking blockades, winning over Garrick, and shattering Malakor’s Grand Invasion at Solaria’s Gates.
            </p>
            <button
              className="btn primary deploy-btn"
              onClick={() => {
                onChoose('bulwark');
                onClose();
              }}
            >
              {currentBranch === 'bulwark' ? '✓ Bulwark Path Active' : '🛡 Vote Bulwark (Hold & Fortify)'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
