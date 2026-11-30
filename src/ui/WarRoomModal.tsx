import { useEffect, useRef, useState } from 'react';
import { AI_DIFFICULTY_LIST, type AiDifficulty } from '@/ai/profiles';
import { HERO_DEFS, IRONHOLD_HEROES, SOLARIA_HEROES } from '@/data/heroes';
import { MAP_LIST, MAP_REGISTRY, type MapId } from '@/data/maps';
import type { HeroId } from '@/engine/types';
import { getBiomeForMap } from '@/renderer/biomes';
import { renderPortrait } from '@/renderer/portraits';
import { MapPreviewCanvas } from '@/ui/MapPreviewCanvas';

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
    isHotseat: boolean;
  }) => void;
  onClose: () => void;
}

type MapFilter = 'all' | 'land' | 'naval' | 'siege' | 'wide';

function HeroMiniPortrait({ heroId }: { heroId: HeroId }) {
  const ref = useRef<HTMLCanvasElement | null>(null);
  useEffect(() => {
    const c = ref.current;
    if (!c) return;
    const ctx = c.getContext('2d');
    if (ctx) renderPortrait(ctx, heroId, 'determined');
  }, [heroId]);
  return <canvas ref={ref} width={64} height={64} className="wr-hero-face" />;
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
  const [mapFilter, setMapFilter] = useState<MapFilter>('all');
  const [solHero, setSolHero] = useState<HeroId>(initialSolariaHero);
  const [irnHero, setIrnHero] = useState<HeroId>(initialIronholdHero);
  const [difficulty, setDifficulty] = useState<AiDifficulty>(initialDifficulty);
  const [isHotseat, setIsHotseat] = useState(false);

  const p2Heroes: HeroId[] = isHotseat
    ? [...SOLARIA_HEROES, ...IRONHOLD_HEROES]
    : IRONHOLD_HEROES;

  const filteredMaps = MAP_LIST.filter((m) => {
    if (mapFilter === 'all') return true;
    const tagsLower = m.tags.join(' ').toLowerCase() + ' ' + m.description.toLowerCase();
    if (mapFilter === 'naval') return tagsLower.includes('naval') || tagsLower.includes('harbor') || tagsLower.includes('sea') || tagsLower.includes('island');
    if (mapFilter === 'siege') return tagsLower.includes('siege') || tagsLower.includes('gate') || tagsLower.includes('fortress') || tagsLower.includes('wall');
    if (mapFilter === 'wide') {
      const [wStr, hStr] = m.sizeLabel.split(/[×x]/);
      const w = parseInt(wStr, 10);
      const h = parseInt(hStr, 10);
      return Number.isFinite(w) && Number.isFinite(h) && w >= h + 8;
    }
    return !tagsLower.includes('naval') && !tagsLower.includes('island');
  });

  const selectedMap = MAP_REGISTRY[mapId];
  const selectedBiome = getBiomeForMap(mapId);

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
          <h3>Match Mode</h3>
          <div className="wr-grid modes">
            <button
              className={`wr-card ${!isHotseat ? 'selected' : ''}`}
              onClick={() => {
                setIsHotseat(false);
                if (!IRONHOLD_HEROES.includes(irnHero)) {
                  setIrnHero('garrick');
                }
              }}
            >
              <div className="wr-card-top">
                <strong>🤖 1P vs. Fair CPU</strong>
                <span className="wr-size">Solo Skirmish</span>
              </div>
              <p className="muted small">
                Challenge Squire, Captain, Tactician, or Grandmaster CPU with zero resource cheating.
              </p>
            </button>
            <button
              className={`wr-card ${isHotseat ? 'selected' : ''}`}
              onClick={() => setIsHotseat(true)}
            >
              <div className="wr-card-top">
                <strong>👥 2P Pass &amp; Play (Hotseat)</strong>
                <span className="wr-size">Sister vs. Sister!</span>
              </div>
              <p className="muted small">
                Two human players take turns on the same device — Player 2 can pick any Sister or Commander!
              </p>
            </button>
          </div>
        </div>

        <div className="wr-section">
          <div className="wr-section-head">
            <h3>1. Select Battlefield ({filteredMaps.length})</h3>
            <div className="wr-filter-pills">
              {(
                [
                  ['all', 'All (25)'],
                  ['land', 'Land'],
                  ['naval', 'Naval'],
                  ['siege', 'Siege'],
                  ['wide', 'Panoramic'],
                ] as const
              ).map(([id, label]) => (
                <button
                  key={id}
                  className={`map-chip ${mapFilter === id ? 'active' : ''}`}
                  onClick={() => setMapFilter(id)}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          {/* Live Selected Battlefield Spotlight */}
          <div className="wr-map-spotlight">
            <MapPreviewCanvas mapId={mapId} width={260} height={132} />
            <div className="wr-spotlight-info">
              <div className="wr-card-top">
                <strong>{selectedMap.name}</strong>
                <span className="wr-size">
                  {selectedMap.sizeLabel} • {selectedBiome.name}
                </span>
              </div>
              <div className="wr-tags">
                {selectedMap.tags.map((t) => (
                  <span key={t} className="wr-tag">
                    {t}
                  </span>
                ))}
              </div>
              <p className="muted small">{selectedMap.description}</p>
            </div>
          </div>

          <div className="wr-grid maps">
            {filteredMaps.map((m) => (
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
                  {m.tags.slice(0, 3).map((t) => (
                    <span key={t} className="wr-tag">
                      {t}
                    </span>
                  ))}
                </div>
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
                    className={`wr-card compact hero-row ${solHero === hid ? 'selected' : ''}`}
                    onClick={() => setSolHero(hid)}
                  >
                    <HeroMiniPortrait heroId={hid} />
                    <div className="wr-hero-copy">
                      <div className="wr-card-top">
                        <strong>★ {h.name}</strong>
                        <span className="wr-size">Aura {h.auraRadius}t (+{h.auraOffenseBonus}% Atk)</span>
                      </div>
                      <p className="muted small">
                        <strong>{h.powerName}:</strong> {h.powerDescription}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="wr-section">
            <h3>
              {isHotseat ? '3. Player 2 Hero (Any Commander!)' : '3. Enemy Hero (Ironhold)'}
            </h3>
            <div className="wr-list">
              {p2Heroes.map((hid) => {
                const h = HERO_DEFS[hid];
                return (
                  <button
                    key={hid}
                    className={`wr-card compact hero-row enemy ${irnHero === hid ? 'selected' : ''}`}
                    onClick={() => setIrnHero(hid)}
                  >
                    <HeroMiniPortrait heroId={hid} />
                    <div className="wr-hero-copy">
                      <div className="wr-card-top">
                        <strong>★ {h.name}</strong>
                        <span className="wr-size">Aura {h.auraRadius}t (+{h.auraOffenseBonus}% Atk)</span>
                      </div>
                      <p className="muted small">
                        <strong>{h.powerName}:</strong> {h.powerDescription}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {!isHotseat && (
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
        )}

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
                isHotseat,
              });
              onClose();
            }}
          >
            {isHotseat ? '👥 Launch 2P Hotseat' : '⚔ Launch Skirmish'}
          </button>
        </div>
      </div>
    </div>
  );
}
