interface ChroniclesTouchPadProps {
  onStep: (dx: number, dy: number) => void;
  onInteract?: () => void;
  interactLabel?: string;
  upLabel: string;
  downLabel: string;
  leftLabel: string;
  rightLabel: string;
}

export function ChroniclesTouchPad({
  onStep,
  onInteract,
  interactLabel,
  upLabel,
  downLabel,
  leftLabel,
  rightLabel,
}: ChroniclesTouchPadProps) {
  return (
    <div className="chronicles-touch-pad" role="group" aria-label={interactLabel ?? upLabel}>
      <button type="button" className="chronicles-touch-pad-btn up" aria-label={upLabel} onClick={() => onStep(0, -1)}>
        ▲
      </button>
      <button type="button" className="chronicles-touch-pad-btn left" aria-label={leftLabel} onClick={() => onStep(-1, 0)}>
        ◀
      </button>
      {onInteract ? (
        <button type="button" className="chronicles-touch-pad-btn talk" aria-label={interactLabel} onClick={onInteract}>
          ●
        </button>
      ) : (
        <span className="chronicles-touch-pad-btn talk" aria-hidden="true" />
      )}
      <button type="button" className="chronicles-touch-pad-btn right" aria-label={rightLabel} onClick={() => onStep(1, 0)}>
        ▶
      </button>
      <button type="button" className="chronicles-touch-pad-btn down" aria-label={downLabel} onClick={() => onStep(0, 1)}>
        ▼
      </button>
    </div>
  );
}
