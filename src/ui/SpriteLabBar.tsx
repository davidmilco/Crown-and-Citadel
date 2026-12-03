import { useEffect, useState } from 'react';
import {
  getSpritePolishConfig,
  getSpritePolishPass,
  setSpritePolishLayer,
  setSpritePolishPass,
  SPRITE_POLISH_PRESETS,
  type SpritePolishConfig,
} from '@/renderer/spritePolish';

interface SpriteLabBarProps {
  onSetZoom: (zoom: number) => void;
  onExit: () => void;
}

const LAYER_LABELS: Array<{ key: keyof SpritePolishConfig; label: string }> = [
  { key: 'colorGradePop', label: '1. Color Pop' },
  { key: 'chiseledBevel', label: '2. Bevel' },
  { key: 'terrainBounce', label: '3. Bounce' },
  { key: 'refinedHeroRing', label: '4. Hero Ring' },
  { key: 'beveledBadges', label: '5. Badges' },
  { key: 'supersample4x', label: '6. 4× HD-2D' },
];

export function SpriteLabBar({ onSetZoom, onExit }: SpriteLabBarProps) {
  const [pass, setPass] = useState<number>(() => getSpritePolishPass());
  const [config, setConfig] = useState<SpritePolishConfig>(() => ({
    ...getSpritePolishConfig(),
  }));

  const applyPass = (nextPass: number) => {
    const clamped =
      ((nextPass % SPRITE_POLISH_PRESETS.length) + SPRITE_POLISH_PRESETS.length) %
      SPRITE_POLISH_PRESETS.length;
    const nextCfg = setSpritePolishPass(clamped);
    setPass(clamped);
    setConfig({ ...nextCfg });
  };

  const toggleLayer = (key: keyof SpritePolishConfig) => {
    const nextCfg = setSpritePolishLayer(key, !config[key]);
    setPass(getSpritePolishPass());
    setConfig({ ...nextCfg });
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === '[') {
        e.preventDefault();
        applyPass((getSpritePolishPass() < 0 ? 0 : getSpritePolishPass()) - 1);
      } else if (e.key === ']') {
        e.preventDefault();
        applyPass((getSpritePolishPass() < 0 ? 0 : getSpritePolishPass()) + 1);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const preset = pass >= 0 ? SPRITE_POLISH_PRESETS[pass] : null;

  return (
    <div className="sprite-lab-bar" role="region" aria-label="Sprite Polish Lab Controls">
      <div className="sprite-lab-top">
        <div className="sprite-lab-title">
          <strong>🎨 Sprite Polish Lab</strong>
          <span className="muted small">
            {preset
              ? `${preset.name} — ${preset.description}`
              : 'Custom Mix — toggle any combination of passes below'}
          </span>
        </div>
        <div className="sprite-lab-zooms">
          <span className="muted small">Zoom:</span>
          {[1, 1.5, 2, 2.5].map((z) => (
            <button key={z} className="btn ghost" onClick={() => onSetZoom(z)}>
              {z}×
            </button>
          ))}
          <button className="btn danger" onClick={onExit}>
            ✕ Exit Lab
          </button>
        </div>
      </div>

      <div className="sprite-lab-row">
        <div className="sprite-lab-passes">
          <button
            className="btn ghost"
            onClick={() => applyPass((pass < 0 ? 0 : pass) - 1)}
            title="Previous Pass (Shortcut: [)"
          >
            ◀ [
          </button>
          {SPRITE_POLISH_PRESETS.map((p) => (
            <button
              key={p.pass}
              className={`seg-pill ${pass === p.pass ? 'active' : ''}`}
              onClick={() => applyPass(p.pass)}
              title={p.description}
            >
              {p.shortName}
            </button>
          ))}
          <button
            className="btn ghost"
            onClick={() => applyPass((pass < 0 ? 0 : pass) + 1)}
            title="Next Pass (Shortcut: ])"
          >
            ] ▶
          </button>
        </div>

        <div className="sprite-lab-toggles">
          {LAYER_LABELS.map((item) => (
            <label key={item.key} className="sprite-lab-check">
              <input
                type="checkbox"
                checked={config[item.key]}
                onChange={() => toggleLayer(item.key)}
              />
              <span>{item.label}</span>
            </label>
          ))}
        </div>
      </div>
    </div>
  );
}
