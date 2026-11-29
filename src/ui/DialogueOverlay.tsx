import { useEffect, useRef, useState } from 'react';
import type { DialogueLine } from '@/engine/campaign';
import { renderPortrait } from '@/renderer/portraits';

interface DialogueOverlayProps {
  lines: DialogueLine[];
  onComplete: () => void;
}

export function DialogueOverlay({ lines, onComplete }: DialogueOverlayProps) {
  const [index, setIndex] = useState(0);
  const [charCount, setCharCount] = useState(0);
  const portraitRef = useRef<HTMLCanvasElement | null>(null);

  const current = lines[index];
  const isDoneTyping = !current || charCount >= current.text.length;

  // Typewriter effect
  useEffect(() => {
    setCharCount(0);
  }, [index, lines]);

  useEffect(() => {
    if (!current || charCount >= current.text.length) return;
    const id = window.setTimeout(() => {
      setCharCount((c) => Math.min(current.text.length, c + 2));
    }, 18);
    return () => window.clearTimeout(id);
  }, [charCount, current]);

  // Draw pixel-art portrait
  useEffect(() => {
    if (!current || !portraitRef.current) return;
    const ctx = portraitRef.current.getContext('2d');
    if (ctx) {
      renderPortrait(ctx, current.portraitId, current.expression);
    }
  }, [current]);

  function advance() {
    if (!current) {
      onComplete();
      return;
    }
    if (!isDoneTyping) {
      setCharCount(current.text.length);
      return;
    }
    if (index + 1 < lines.length) {
      setIndex((i) => i + 1);
    } else {
      onComplete();
    }
  }

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === ' ' || e.key === 'Enter') {
        e.preventDefault();
        advance();
      } else if (e.key === 'Escape') {
        onComplete();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  if (!current) return null;

  return (
    <div className="dialogue-backdrop" onClick={advance}>
      <div
        className={`dialogue-box ${current.side}`}
        onClick={(e) => {
          e.stopPropagation();
          advance();
        }}
      >
        <canvas
          ref={portraitRef}
          width={64}
          height={64}
          className="dialogue-portrait"
        />
        <div className="dialogue-content">
          <div className="dialogue-header">
            <span className={`dialogue-speaker ${current.side}`}>
              {current.speaker}
            </span>
            <button
              className="btn-xs"
              onClick={(e) => {
                e.stopPropagation();
                onComplete();
              }}
            >
              Skip ⏭
            </button>
          </div>
          <p className="dialogue-text">{current.text.slice(0, charCount)}</p>
          <div className="dialogue-footer">
            <span className="muted small">
              {index + 1} / {lines.length} • Click or press Space to continue
            </span>
            <span className="dialogue-arrow">{isDoneTyping ? '▼' : '…'}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
