import { useEffect, useRef, useState } from 'react';

interface ChroniclesTouchPadProps {
  onStep: (dx: number, dy: number) => void;
  onInteract?: () => void;
  interactLabel?: string;
  upLabel: string;
  downLabel: string;
  leftLabel: string;
  rightLabel: string;
}

const REPEAT_DELAY_MS = 185;
const REPEAT_INTERVAL_MS = 145;

export function ChroniclesTouchPad({
  onStep,
  onInteract,
  interactLabel,
  upLabel,
  downLabel,
  leftLabel,
  rightLabel,
}: ChroniclesTouchPadProps) {
  const [collapsed, setCollapsed] = useState(false);
  const [activeDir, setActiveDir] = useState<string | null>(null);
  const onStepRef = useRef(onStep);
  onStepRef.current = onStep;

  const holdTimeoutRef = useRef<number | null>(null);
  const holdIntervalRef = useRef<number | null>(null);

  const stopHold = () => {
    if (holdTimeoutRef.current !== null) {
      window.clearTimeout(holdTimeoutRef.current);
      holdTimeoutRef.current = null;
    }
    if (holdIntervalRef.current !== null) {
      window.clearInterval(holdIntervalRef.current);
      holdIntervalRef.current = null;
    }
    setActiveDir(null);
  };

  useEffect(() => stopHold, []);

  const startHold = (dir: string, dx: number, dy: number) => (e: React.PointerEvent<HTMLButtonElement>) => {
    e.preventDefault();
    e.stopPropagation();
    stopHold();
    setActiveDir(dir);
    onStepRef.current(dx, dy);
    holdTimeoutRef.current = window.setTimeout(() => {
      holdIntervalRef.current = window.setInterval(() => {
        onStepRef.current(dx, dy);
      }, REPEAT_INTERVAL_MS);
    }, REPEAT_DELAY_MS);
  };

  if (collapsed) {
    return (
      <div className="chronicles-touch-overlay collapsed">
        <button
          type="button"
          className="chronicles-touch-toggle"
          aria-label="Show touch controls"
          onClick={(e) => {
            e.stopPropagation();
            setCollapsed(false);
          }}
        >
          🎮
        </button>
      </div>
    );
  }

  return (
    <div className="chronicles-touch-overlay" role="group" aria-label={interactLabel ?? upLabel}>
      {/* Left Thumb: Compact Translucent D-Pad with Press-and-Hold */}
      <div className="chronicles-dpad">
        <button
          type="button"
          className={`chronicles-dpad-btn up${activeDir === 'up' ? ' pressed' : ''}`}
          aria-label={upLabel}
          onPointerDown={startHold('up', 0, -1)}
          onPointerUp={stopHold}
          onPointerCancel={stopHold}
          onPointerLeave={stopHold}
        >
          ▲
        </button>
        <button
          type="button"
          className={`chronicles-dpad-btn left${activeDir === 'left' ? ' pressed' : ''}`}
          aria-label={leftLabel}
          onPointerDown={startHold('left', -1, 0)}
          onPointerUp={stopHold}
          onPointerCancel={stopHold}
          onPointerLeave={stopHold}
        >
          ◀
        </button>
        <span className="chronicles-dpad-hub" aria-hidden="true" />
        <button
          type="button"
          className={`chronicles-dpad-btn right${activeDir === 'right' ? ' pressed' : ''}`}
          aria-label={rightLabel}
          onPointerDown={startHold('right', 1, 0)}
          onPointerUp={stopHold}
          onPointerCancel={stopHold}
          onPointerLeave={stopHold}
        >
          ▶
        </button>
        <button
          type="button"
          className={`chronicles-dpad-btn down${activeDir === 'down' ? ' pressed' : ''}`}
          aria-label={downLabel}
          onPointerDown={startHold('down', 0, 1)}
          onPointerUp={stopHold}
          onPointerCancel={stopHold}
          onPointerLeave={stopHold}
        >
          ▼
        </button>
      </div>

      {/* Right Thumb: Dedicated Action/Talk Button + Collapse Toggle */}
      <div className="chronicles-touch-right">
        <button
          type="button"
          className="chronicles-touch-toggle"
          aria-label="Hide touch controls"
          title="Hide D-Pad (Tap map to walk)"
          onClick={(e) => {
            e.stopPropagation();
            stopHold();
            setCollapsed(true);
          }}
        >
          ✕
        </button>
        {onInteract && (
          <button
            type="button"
            className="chronicles-touch-action"
            aria-label={interactLabel}
            onPointerDown={(e) => {
              e.preventDefault();
              e.stopPropagation();
              onInteract();
            }}
          >
            <span>A</span>
          </button>
        )}
      </div>
    </div>
  );
}
