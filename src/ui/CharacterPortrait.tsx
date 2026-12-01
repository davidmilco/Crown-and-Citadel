import { useEffect, useRef, useState } from 'react';
import type { PortraitExpression, PortraitId } from '@/engine/campaign';
import { renderPortrait } from '@/renderer/portraits';

interface CharacterPortraitProps {
  id: PortraitId;
  expression?: PortraitExpression;
  size?: number;
  className?: string;
  alt?: string;
}

const IRONHOLD_PORTRAITS = new Set<PortraitId>(['garrick', 'vespera', 'kael', 'malakor']);

/**
 * Displays the Shining Force-style illustrated character portrait (`./portraits/<id>.jpg`)
 * with expression-driven mood framing and automatic fallback to the procedural canvas portrait.
 */
export function CharacterPortrait({
  id,
  expression = 'neutral',
  size,
  className = '',
  alt,
}: CharacterPortraitProps) {
  const [failed, setFailed] = useState(false);
  const fallbackRef = useRef<HTMLCanvasElement | null>(null);
  const realm = IRONHOLD_PORTRAITS.has(id) ? 'ironhold' : 'solaria';

  useEffect(() => {
    setFailed(false);
  }, [id]);

  useEffect(() => {
    if (!failed || !fallbackRef.current) return;
    const ctx = fallbackRef.current.getContext('2d');
    if (ctx) renderPortrait(ctx, id, expression);
  }, [failed, id, expression]);

  const style = size ? { width: size, height: size } : undefined;

  if (failed) {
    return (
      <canvas
        ref={fallbackRef}
        width={64}
        height={64}
        style={style}
        className={`char-portrait fallback ${realm} expr-${expression} ${className}`}
      />
    );
  }

  return (
    <img
      src={`./portraits/${id}.jpg`}
      alt={alt ?? id}
      style={style}
      onError={() => setFailed(true)}
      className={`char-portrait illustrated ${realm} expr-${expression} ${className}`}
      draggable={false}
    />
  );
}
