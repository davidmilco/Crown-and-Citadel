import { useEffect, useRef, useState } from 'react';
import { TOTAL_STORY_MISSIONS } from '@/data/campaign';
import { CHARACTER_DOSSIERS } from '@/data/campaign/banter';
import {
  CAMPAIGN_INTERLUDES,
  isInterludeUnlocked,
  type MapInterlude,
} from '@/data/campaign/interludes';
import { HERO_DEFS, IRONHOLD_HEROES, SOLARIA_HEROES } from '@/data/heroes';
import { isSupportUnlocked, SISTER_SUPPORTS } from '@/data/supports';
import { TERRAIN_DEFS } from '@/data/terrain';
import { RECRUITABLE_BY_DOMAIN, UNIT_DEFS } from '@/data/units';
import type { PortraitId } from '@/engine/campaign';
import type { RealmId, TerrainType, UnitTypeId } from '@/engine/types';
import { renderUnitSpriteIcon, TILE_SIZE } from '@/renderer/pixelRenderer';
import type { CampaignProgress } from '@/store/persistence';
import { CharacterPortrait } from '@/ui/CharacterPortrait';
import { DialogueOverlay } from '@/ui/DialogueOverlay';

interface CodexModalProps {
  progress?: CampaignProgress;
  onClose: () => void;
}

type CodexTab = 'units' | 'heroes' | 'terrain' | 'chronicle';

function CodexUnitSprite({ type, owner }: { type: UnitTypeId; owner: RealmId }) {
  const ref = useRef<HTMLCanvasElement | null>(null);
  useEffect(() => {
    const c = ref.current;
    if (!c) return;
    const ctx = c.getContext('2d');
    if (ctx) renderUnitSpriteIcon(ctx, type, owner);
  }, [type, owner]);
  return <canvas ref={ref} width={TILE_SIZE} height={TILE_SIZE} className="recruit-sprite" />;
}

function CodexHeroFace({ id }: { id: PortraitId }) {
  return <CharacterPortrait id={id} expression="neutral" className="profile-face" />;
}

const CODEX_TERRAINS: TerrainType[] = [
  'plains',
  'road',
  'woods',
  'mountain',
  'river',
  'bridge',
  'wall',
  'gate',
  'village',
  'barracks',
  'aerie',
  'harbor',
  'citadel',
  'war_shrine',
  'aegis_shrine',
  'sun_shrine',
  'shoal',
  'sea',
  'reef',
];

export function CodexModal({ progress, onClose }: CodexModalProps) {
  const [tab, setTab] = useState<CodexTab>('units');
  const [replayInterlude, setReplayInterlude] = useState<MapInterlude | null>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !replayInterlude) onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose, replayInterlude]);

  const allUnits: { domain: string; list: UnitTypeId[] }[] = [
    { domain: 'Land Units (Barracks)', list: RECRUITABLE_BY_DOMAIN.land },
    { domain: 'Air Units (Aerie)', list: RECRUITABLE_BY_DOMAIN.air },
    { domain: 'Naval Units (Harbor)', list: RECRUITABLE_BY_DOMAIN.naval },
  ];

  return (
    <div
      className="modal-backdrop"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="codex-modal" role="dialog" aria-label="Tactical Codex">
        <div className="recruit-modal-head">
          <div>
            <h2>📖 Tactical Codex</h2>
            <p className="muted small">
              Unit counters, Field Hero Command Auras, and terrain defense stars at a glance.
            </p>
          </div>
          <div className="recruit-head-right">
            <div className="codex-tabs">
              <button
                className={`map-chip ${tab === 'units' ? 'active' : ''}`}
                onClick={() => setTab('units')}
              >
                ⚔ Units (16)
              </button>
              <button
                className={`map-chip ${tab === 'heroes' ? 'active' : ''}`}
                onClick={() => setTab('heroes')}
              >
                ★ Heroes (8)
              </button>
              <button
                className={`map-chip ${tab === 'terrain' ? 'active' : ''}`}
                onClick={() => setTab('terrain')}
              >
                ⛰ Terrain &amp; Rules
              </button>
              <button
                className={`map-chip ${tab === 'chronicle' ? 'active' : ''}`}
                onClick={() => setTab('chronicle')}
              >
                📜 Chronicle
              </button>
            </div>
            <button className="btn ghost" onClick={onClose}>
              ✕ Close
            </button>
          </div>
        </div>

        <div className="codex-body">
          {tab === 'units' && (
            <div className="codex-sections">
              {allUnits.map((group) => (
                <div key={group.domain} className="codex-group">
                  <h3>{group.domain}</h3>
                  <div className="recruit-grid cols-3">
                    {group.list.map((uType) => {
                      const def = UNIT_DEFS[uType];
                      const rangeText =
                        def.transportCapacity > 0
                          ? `Carry ${def.transportCapacity}`
                          : def.minRange === def.maxRange
                            ? `Rng ${def.minRange}`
                            : `Rng ${def.minRange}–${def.maxRange}`;
                      return (
                        <div key={uType} className="recruit-card codex-card">
                          <div className="recruit-card-top">
                            <div className="recruit-sprite-wrap">
                              <CodexUnitSprite type={uType} owner="solaria" />
                            </div>
                            <div className="recruit-card-title">
                              <strong>{def.name}</strong>
                              <div className="recruit-badges">
                                <span>Move {def.move}</span>
                                <span>{rangeText}</span>
                                {def.canCapture && <span className="cap-tag">⚑ Cap</span>}
                              </div>
                            </div>
                            <span className="recruit-cost">{def.cost.toLocaleString()}G</span>
                          </div>
                          <p className="recruit-desc">{def.description}</p>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          )}

          {tab === 'heroes' && (
            <div className="codex-sections">
              <div className="codex-group">
                <h3>Kingdom of Solaria — The Four Sisters (Equal Power Parity)</h3>
                <div className="codex-hero-grid">
                  {SOLARIA_HEROES.map((hid) => {
                    const h = HERO_DEFS[hid];
                    return (
                      <div key={hid} className="codex-hero-card solaria">
                        <CodexHeroFace id={hid} />
                        <div className="codex-hero-info">
                          <div className="profile-name-line">
                            <strong>★ {h.name}</strong>
                            <span className="muted small">• {h.title}</span>
                          </div>
                          <div className="recruit-badges">
                            <span>Aura {h.auraRadius} tiles</span>
                            <span>+{h.auraOffenseBonus}% Atk</span>
                            <span>+{h.auraDefenseBonus}% Def</span>
                          </div>
                          <p className="recruit-desc">
                            <strong>{h.powerName}:</strong> {h.powerDescription}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="codex-group">
                <h3>Ironhold Empire Commanders</h3>
                <div className="codex-hero-grid">
                  {IRONHOLD_HEROES.map((hid) => {
                    const h = HERO_DEFS[hid];
                    return (
                      <div key={hid} className="codex-hero-card ironhold">
                        <CodexHeroFace id={hid} />
                        <div className="codex-hero-info">
                          <div className="profile-name-line">
                            <strong>★ {h.name}</strong>
                            <span className="muted small">• {h.title}</span>
                          </div>
                          <div className="recruit-badges">
                            <span>Aura {h.auraRadius} tiles</span>
                            <span>+{h.auraOffenseBonus}% Atk</span>
                            <span>+{h.auraDefenseBonus}% Def</span>
                          </div>
                          <p className="recruit-desc">
                            <strong>{h.powerName}:</strong> {h.powerDescription}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {tab === 'terrain' && (
            <div className="codex-sections">
              <div className="codex-group">
                <h3>Quick Tactical Rules</h3>
                <ul className="codex-rules">
                  <li>
                    <strong>Terrain Stars:</strong> Each defense star reduces incoming damage by ~10% (scaled by defender HP). Air units ignore ground terrain stars.
                  </li>
                  <li>
                    <strong>Command Auras:</strong> Keep allies within 2 tiles of your Field Hero for free Attack &amp; Defense buffs. Fighting charges your 100% Valor Hero Power!
                  </li>
                  <li>
                    <strong>Capturing:</strong> Only <em>Swordsmen</em> and <em>Pikemen</em> can capture Villages, Barracks, Aeries, Harbors, and enemy Citadels (20 capture points; full-HP unit captures in 2 turns).
                  </li>
                  <li>
                    <strong>Victory:</strong> Capture the enemy Citadel (HQ) or defeat all enemy units to win!
                  </li>
                </ul>
              </div>

              <div className="codex-group">
                <h3>Terrain Reference</h3>
                <div className="codex-terrain-grid">
                  {CODEX_TERRAINS.map((tId) => {
                    const t = TERRAIN_DEFS[tId];
                    return (
                      <div key={tId} className="codex-terrain-card">
                        <div className="wr-card-top">
                          <strong>{t.name}</strong>
                          <span className="recruit-cost">
                            {t.defenseStars > 0 ? '★'.repeat(t.defenseStars) : '0★'}
                          </span>
                        </div>
                        <div className="recruit-badges">
                          {t.income > 0 && <span>+{t.income.toLocaleString()}G/turn</span>}
                          {t.healsDomain && <span>Heals {t.healsDomain}</span>}
                          {t.recruitsDomain && <span>Recruits {t.recruitsDomain}</span>}
                          {t.capturable && <span className="cap-tag">Capturable</span>}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {tab === 'chronicle' && (
            <div className="codex-sections">
              <div className="codex-group">
                <h3>The Four Sisters of Solaria — Character Dossiers</h3>
                <div className="codex-hero-grid">
                  {SOLARIA_HEROES.map((hid) => (
                    <div key={hid} className="codex-hero-card">
                      <CodexHeroFace id={hid} />
                      <div className="codex-hero-info">
                        <strong>{HERO_DEFS[hid].name}</strong>
                        <span className="muted small">{CHARACTER_DOSSIERS[hid].role}</span>
                        <p className="recruit-desc">{CHARACTER_DOSSIERS[hid].bio}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="codex-group">
                <h3>Commanders of the Iron Crown</h3>
                <div className="codex-hero-grid">
                  {IRONHOLD_HEROES.map((hid) => (
                    <div key={hid} className="codex-hero-card ironhold">
                      <CodexHeroFace id={hid} />
                      <div className="codex-hero-info">
                        <strong>{HERO_DEFS[hid].name}</strong>
                        <span className="muted small">{CHARACTER_DOSSIERS[hid].role}</span>
                        <p className="recruit-desc">{CHARACTER_DOSSIERS[hid].bio}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {progress && (
                <div className="codex-group">
                  <h3>Campaign Chronicle &amp; Unlocked Bonds</h3>
                  <div className="codex-chronicle-stats">
                    <div className="trophy-stat">
                      <span className="muted small">Chapters Cleared</span>
                      <strong>
                        {Object.keys(progress.completed).length} / {TOTAL_STORY_MISSIONS}
                      </strong>
                    </div>
                    <div className="trophy-stat">
                      <span className="muted small">Campfire Supports Unlocked</span>
                      <strong>
                        {SISTER_SUPPORTS.reduce(
                          (acc, p) =>
                            acc + p.scenes.filter((s) => isSupportUnlocked(s, progress)).length,
                          0
                        )}{' '}
                        / 18
                      </strong>
                    </div>
                    <div className="trophy-stat">
                      <span className="muted small">Chosen Path</span>
                      <strong>
                        {progress.chosenBranch === 'vanguard'
                          ? 'Vanguard'
                          : progress.chosenBranch === 'bulwark'
                            ? 'Bulwark'
                            : 'Act I'}
                      </strong>
                    </div>
                  </div>
                </div>
              )}

              <div className="codex-group">
                <h3>📜 Campaign Story Interludes (Rewatch Archive)</h3>
                <div className="codex-interlude-grid">
                  {CAMPAIGN_INTERLUDES.map((item) => {
                    const unlocked = progress
                      ? isInterludeUnlocked(item, progress.completed, progress.chosenBranch)
                      : !item.afterMissionId && !item.afterAnyMissionIds;
                    const badge =
                      item.perspective === 'ironhold'
                        ? '⚔ Ironhold'
                        : item.perspective === 'parley'
                          ? '⚖ Parley'
                          : '☀ Solaria';
                    return (
                      <button
                        key={item.id}
                        className={`codex-interlude-btn ${unlocked ? 'unlocked' : 'locked'} ${item.perspective}`}
                        disabled={!unlocked}
                        onClick={() => setReplayInterlude(item)}
                        title={
                          unlocked
                            ? `Rewatch "${item.title}"`
                            : 'Continue the campaign to unlock this story interlude'
                        }
                      >
                        <span className="codex-interlude-top">
                          <span className="codex-interlude-badge">{badge}</span>
                          {!unlocked && <span className="muted small">🔒</span>}
                        </span>
                        <strong>{unlocked ? item.title : 'Locked Chapter Interlude'}</strong>
                        <span className="muted small">{unlocked ? item.locationLabel : '—'}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {replayInterlude && (
        <DialogueOverlay
          lines={replayInterlude.lines}
          bannerTitle={replayInterlude.title}
          bannerKicker={replayInterlude.locationLabel}
          perspective={replayInterlude.perspective}
          narration={replayInterlude.narration}
          onComplete={() => setReplayInterlude(null)}
        />
      )}
    </div>
  );
}
