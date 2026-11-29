import { useState } from 'react';
import { AI_DIFFICULTY_LIST, type AiDifficulty } from '@/ai/profiles';
import { HERO_DEFS, IRONHOLD_HEROES, SOLARIA_HEROES } from '@/data/heroes';
import { MAP_LIST, type MapId } from '@/data/maps';
import type { HeroId } from '@/engine/types';

interface WarRoomModalProps {
  initialMapId: MapId;
  initialSolariaHero: HeroId;
  initialIronholdHero: HeroId;
  initialDifficulty: AiDifficulty;
  onLaunch: (config: {
    mapId: MapId;
    solariaHeroId: HeroId;
    ironholdHeroId: HeroId;
    cpuDifficulty: AiDifficulty;
  }) => void;
  onClose: () => void;
}

export function WarRoomModal({
  initialMapId,
  initialSolariaHero,
  initialIronholdHero,
  initialDifficulty,
  onLaunch,
  onClose,
}: WarRoomModalProps) {
  const [mapId, setMapId] = useState<MapId>(initialMapId);
  const [solHero, setSolHero] = useState<HeroId>(initialSolariaHero);
  const [irnHero, setIrnHero] = useState<HeroId>(initialIronholdHero);
  const [difficulty, setDifficulty] = useState<AiDifficulty>(initialDifficulty);

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="war-room-modal" onClick={(e) => e.stopPropagation()}>
        <div className="panel-head">
          <div>
            <h2 className="wr-title">⚔ War Room — Skirmish Setup</h2>
            <p className="muted small">
              Fair AI Guarantee: all 4 CPU tiers play by the exact same income, rules, and combat formulas.
            </p>
          </div>
          <button className="btn ghost" onClick={onClose}>
            ✕ Close
          </button>
        </div>

        <div className="wr-section">
          <h3>1. Select Battlefield</h3>
          <div className="wr-grid maps">
            {MAP_LIST.map((m) => (
              <button
                key={m.id}
                className={`wr-card ${mapId === m.id ? 'selected' : ''}`}
                onClick={() => {
                  setMapId(m.id);
                  setSolHero(m.defaultHero);
                  setIrnHero(m.defaultEnemyHero);
                }}
              >
                <div className="wr-card-top">
                  <strong>{m.name}</strong>
                  <span className="wr-size">{m.sizeLabel}</span>
                </div>
                <div className="wr-tags">
                  {m.tags.map((t) => (
                    <span key={t} className="wr-tag">
                      {t}
                    </span>
                  ))}
                </div>
                <p className="muted small">{m.description}</p>
              </button>
            ))}
          </div>
        </div>

        <div className="wr-split">
          <div className="wr-section">
            <h3>2. Your Field Hero (Solaria)</h3>
            <div className="wr-list">
              {SOLARIA_HEROES.map((hid) => {
                const h = HERO_DEFS[hid];
                return (
                  <button
                    key={hid}
                    className={`wr-card compact ${solHero === hid ? 'selected' : ''}`}
                    onClick={() => setSolHero(hid)}
                  >
                    <div className="wr-card-top">
                      <strong>★ {h.name}</strong>
                      <span className="wr-size">Aura {h.auraRadius}t (+{h.auraOffenseBonus}% Atk)</span>
                    </div>
                    <p className="muted small">
                      <strong>{h.powerName}:</strong> {h.powerDescription}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="wr-section">
            <h3>3. Enemy Hero (Ironhold)</h3>
            <div className="wr-list">
              {IRONHOLD_HEROES.map((hid) => {
                const h = HERO_DEFS[hid];
                return (
                  <button
                    key={hid}
                    className={`wr-card compact enemy ${irnHero === hid ? 'selected' : ''}`}
                    onClick={() => setIrnHero(hid)}
                  >
                    <div className="wr-card-top">
                      <strong>★ {h.name}</strong>
                      <span className="wr-size">Aura {h.auraRadius}t (+{h.auraOffenseBonus}% Atk)</span>
                    </div>
                    <p className="muted small">
                      <strong>{h.powerName}:</strong> {h.powerDescription}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <div className="wr-section">
          <h3>4. CPU Tactical Difficulty</h3>
          <div className="wr-grid diffs">
            {AI_DIFFICULTY_LIST.map((p) => (
              <button
                key={p.id}
                className={`wr-card ${difficulty === p.id ? 'selected' : ''}`}
                onClick={() => setDifficulty(p.id)}
              >
                <div className="wr-card-top">
                  <strong>{p.name}</strong>
                  <span className="wr-size">{p.tagline}</span>
                </div>
                <p className="muted small">{p.description}</p>
              </button>
            ))}
          </div>
        </div>

        <div className="wr-footer">
          <button className="btn ghost" onClick={onClose}>
            Cancel
          </button>
          <button
            className="btn gold"
            onClick={() => {
              onLaunch({
                mapId,
                solariaHeroId: solHero,
                ironholdHeroId: irnHero,
                cpuDifficulty: difficulty,
              });
              onClose();
            }}
          >
            ⚔ Launch Skirmish
          </button>
        </div>
      </div>
    </div>
  );
}
