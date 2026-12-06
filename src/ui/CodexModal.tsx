import { useEffect, useRef, useState } from 'react';
import { TOTAL_STORY_MISSIONS } from '@/data/campaign';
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
import {
  getLocalizedHeroDossier,
  getLocalizedHeroPower,
  getLocalizedHeroTitle,
  getLocalizedTerrainName,
  getLocalizedUnitDescription,
  getLocalizedUnitName,
  useI18n,
} from '@/i18n';
import { renderUnitSpriteIcon, TILE_SIZE } from '@/renderer/pixelRenderer';
import type { CampaignProgress } from '@/store/persistence';
import { CharacterPortrait } from '@/ui/CharacterPortrait';
import { DialogueOverlay } from '@/ui/DialogueOverlay';

interface CodexModalProps {
  progress?: CampaignProgress;
  onClose: () => void;
}

type CodexTab = 'units' | 'heroes' | 'terrain' | 'chronicle';
type UnitSubTab = 'land' | 'air' | 'naval';
type FactionSubTab = 'solaria' | 'ironhold';
type TerrainSubTab = 'rules' | 'terrains';
type ChronicleSubTab = 'solaria' | 'ironhold' | 'act1' | 'act2' | 'act3' | 'epilogue';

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
  'waygate',
  'cursed_bog',
  'shoal',
  'sea',
  'reef',
];

function classifyInterludeAct(item: MapInterlude): 'act1' | 'act2' | 'act3' | 'epilogue' {
  if (item.surface === 'epilogue' || item.id.includes('epilogue')) return 'epilogue';
  if (
    item.surface === 'act3_vanguard' ||
    item.surface === 'act3_bulwark' ||
    item.id.includes('act3')
  ) {
    return 'act3';
  }
  if (
    item.surface === 'act2_vanguard' ||
    item.surface === 'act2_bulwark' ||
    item.id.includes('act2')
  ) {
    return 'act2';
  }
  return 'act1';
}

export function CodexModal({ progress, onClose }: CodexModalProps) {
  const { lang, t } = useI18n();
  const [tab, setTab] = useState<CodexTab>('units');
  const [unitSub, setUnitSub] = useState<UnitSubTab>('land');
  const recruitableUnitCount =
    RECRUITABLE_BY_DOMAIN.land.length +
    RECRUITABLE_BY_DOMAIN.air.length +
    RECRUITABLE_BY_DOMAIN.naval.length;
  const [heroSub, setHeroSub] = useState<FactionSubTab>('solaria');
  const [terrainSub, setTerrainSub] = useState<TerrainSubTab>('terrains');
  const [chronicleSub, setChronicleSub] = useState<ChronicleSubTab>('solaria');
  const [replayInterlude, setReplayInterlude] = useState<MapInterlude | null>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !replayInterlude) onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose, replayInterlude]);

  const activeUnitList = RECRUITABLE_BY_DOMAIN[unitSub];
  const activeHeroList = heroSub === 'solaria' ? SOLARIA_HEROES : IRONHOLD_HEROES;

  const interludesByAct = {
    act1: CAMPAIGN_INTERLUDES.filter((i) => classifyInterludeAct(i) === 'act1'),
    act2: CAMPAIGN_INTERLUDES.filter((i) => classifyInterludeAct(i) === 'act2'),
    act3: CAMPAIGN_INTERLUDES.filter((i) => classifyInterludeAct(i) === 'act3'),
    epilogue: CAMPAIGN_INTERLUDES.filter((i) => classifyInterludeAct(i) === 'epilogue'),
  };

  return (
    <div
      className="modal-backdrop"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="codex-modal" role="dialog" aria-label={t('codex.title')}>
        <div className="recruit-modal-head">
          <div>
            <h2>📖 {t('codex.title')}</h2>
          </div>
          <div className="recruit-head-right">
            <div className="codex-tabs">
              <button
                className={`map-chip ${tab === 'units' ? 'active' : ''}`}
                onClick={() => setTab('units')}
              >
                ⚔ {t('codex.tabUnits')} ({recruitableUnitCount})
              </button>
              <button
                className={`map-chip ${tab === 'heroes' ? 'active' : ''}`}
                onClick={() => setTab('heroes')}
              >
                ★ {t('codex.tabHeroes')} (8)
              </button>
              <button
                className={`map-chip ${tab === 'terrain' ? 'active' : ''}`}
                onClick={() => setTab('terrain')}
              >
                ⛰ {t('codex.tabTerrain')}
              </button>
              <button
                className={`map-chip ${tab === 'chronicle' ? 'active' : ''}`}
                onClick={() => setTab('chronicle')}
              >
                📜 {t('codex.tabChronicle')}
              </button>
            </div>
            <button className="btn ghost" onClick={onClose}>
              ✕ {t('common.close')}
            </button>
          </div>
        </div>

        {/* Zero-Scroll Sub-Tab Bar */}
        <div className="codex-subtabs">
          {tab === 'units' && (
            <>
              <button
                className={`codex-subtab ${unitSub === 'land' ? 'active' : ''}`}
                onClick={() => setUnitSub('land')}
              >
                🛡 {t('codex.subLand')} ({RECRUITABLE_BY_DOMAIN.land.length})
              </button>
              <button
                className={`codex-subtab ${unitSub === 'air' ? 'active' : ''}`}
                onClick={() => setUnitSub('air')}
              >
                🦅 {t('codex.subAir')} ({RECRUITABLE_BY_DOMAIN.air.length})
              </button>
              <button
                className={`codex-subtab ${unitSub === 'naval' ? 'active' : ''}`}
                onClick={() => setUnitSub('naval')}
              >
                ⚓ {t('codex.subNaval')} ({RECRUITABLE_BY_DOMAIN.naval.length})
              </button>
            </>
          )}

          {tab === 'heroes' && (
            <>
              <button
                className={`codex-subtab ${heroSub === 'solaria' ? 'active' : ''}`}
                onClick={() => setHeroSub('solaria')}
              >
                ☀ {t('codex.subSolaria')} (4)
              </button>
              <button
                className={`codex-subtab ${heroSub === 'ironhold' ? 'active' : ''}`}
                onClick={() => setHeroSub('ironhold')}
              >
                ⚔ {t('codex.subIronhold')} (4)
              </button>
            </>
          )}

          {tab === 'terrain' && (
            <>
              <button
                className={`codex-subtab ${terrainSub === 'terrains' ? 'active' : ''}`}
                onClick={() => setTerrainSub('terrains')}
              >
                ⛰ {t('codex.subTerrains')} ({CODEX_TERRAINS.length})
              </button>
              <button
                className={`codex-subtab ${terrainSub === 'rules' ? 'active' : ''}`}
                onClick={() => setTerrainSub('rules')}
              >
                📘 {t('codex.subRules')}
              </button>
            </>
          )}

          {tab === 'chronicle' && (
            <>
              <button
                className={`codex-subtab ${chronicleSub === 'solaria' ? 'active' : ''}`}
                onClick={() => setChronicleSub('solaria')}
              >
                ☀ {t('codex.subSolaria')} (4)
              </button>
              <button
                className={`codex-subtab ${chronicleSub === 'ironhold' ? 'active' : ''}`}
                onClick={() => setChronicleSub('ironhold')}
              >
                ⚔ {t('codex.subIronhold')} (4)
              </button>
              <button
                className={`codex-subtab ${chronicleSub === 'act1' ? 'active' : ''}`}
                onClick={() => setChronicleSub('act1')}
              >
                📜 {t('realm.act1Tab')} ({interludesByAct.act1.length})
              </button>
              <button
                className={`codex-subtab ${chronicleSub === 'act2' ? 'active' : ''}`}
                onClick={() => setChronicleSub('act2')}
              >
                📜 {t('realm.act2Tab')} ({interludesByAct.act2.length})
              </button>
              <button
                className={`codex-subtab ${chronicleSub === 'act3' ? 'active' : ''}`}
                onClick={() => setChronicleSub('act3')}
              >
                📜 {t('realm.act3Tab')} ({interludesByAct.act3.length})
              </button>
              <button
                className={`codex-subtab ${chronicleSub === 'epilogue' ? 'active' : ''}`}
                onClick={() => setChronicleSub('epilogue')}
              >
                👑 {t('realm.epilogueTab')} ({interludesByAct.epilogue.length})
              </button>

              {progress && (
                <span className="codex-progress-pill">
                  {Object.keys(progress.completed).length}/{TOTAL_STORY_MISSIONS} • 🔥{' '}
                  {SISTER_SUPPORTS.reduce(
                    (acc, p) =>
                      acc + p.scenes.filter((s) => isSupportUnlocked(s, progress)).length,
                    0
                  )}
                  /18
                </span>
              )}
            </>
          )}
        </div>

        <div className="codex-body">
          {tab === 'units' && (
            <div className="recruit-grid cols-3 codex-compact-grid">
              {activeUnitList.map((uType) => {
                const def = UNIT_DEFS[uType];
                const rangeText =
                  def.transportCapacity > 0
                    ? t('stat.carry', { n: def.transportCapacity })
                    : def.minRange === def.maxRange
                      ? t('stat.rng', { range: def.minRange })
                      : t('stat.rng', { range: `${def.minRange}–${def.maxRange}` });
                return (
                  <div key={uType} className="recruit-card codex-card">
                    <div className="recruit-card-top">
                      <div className="recruit-sprite-wrap">
                        <CodexUnitSprite type={uType} owner="solaria" />
                      </div>
                      <div className="recruit-card-title">
                        <strong>{getLocalizedUnitName(uType, lang)}</strong>
                        <div className="recruit-badges">
                          <span>{t('stat.move', { n: def.move })}</span>
                          <span>{rangeText}</span>
                          {def.canCapture && <span className="cap-tag">⚑ {t('stat.cap')}</span>}
                        </div>
                      </div>
                      <span className="recruit-cost">{def.cost.toLocaleString()}G</span>
                    </div>
                    <p className="recruit-desc">{getLocalizedUnitDescription(uType, lang)}</p>
                  </div>
                );
              })}
            </div>
          )}

          {tab === 'heroes' && (
            <div className="codex-hero-grid">
              {activeHeroList.map((hid) => {
                const h = HERO_DEFS[hid];
                const hp = getLocalizedHeroPower(hid, lang);
                return (
                  <div
                    key={hid}
                    className={`codex-hero-card ${heroSub}`}
                  >
                    <CodexHeroFace id={hid} />
                    <div className="codex-hero-info">
                      <div className="profile-name-line">
                        <strong>★ {h.name}</strong>
                        <span className="muted small">• {getLocalizedHeroTitle(hid, lang)}</span>
                      </div>
                      <div className="recruit-badges">
                        <span>{t('stat.auraTiles', { n: h.auraRadius })}</span>
                        <span>{t('stat.atkBonus', { n: h.auraOffenseBonus })}</span>
                        <span>{t('stat.defBonus', { n: h.auraDefenseBonus })}</span>
                      </div>
                      <p className="recruit-desc">
                        <strong>{hp.powerName}:</strong> {hp.powerDescription}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {tab === 'terrain' && terrainSub === 'rules' && (
            <ul className="codex-rules">
              <li>
                <strong>{t('codex.rule1Title')}</strong> {t('codex.rule1Body')}
              </li>
              <li>
                <strong>{t('codex.rule2Title')}</strong> {t('codex.rule2Body')}
              </li>
              <li>
                <strong>{t('codex.rule3Title')}</strong> {t('codex.rule3Body')}
              </li>
              <li>
                <strong>{t('codex.rule4Title')}</strong> {t('codex.rule4Body')}
              </li>
            </ul>
          )}

          {tab === 'terrain' && terrainSub === 'terrains' && (
            <div className="codex-terrain-grid">
              {CODEX_TERRAINS.map((tId) => {
                const td = TERRAIN_DEFS[tId];
                return (
                  <div key={tId} className="codex-terrain-card">
                    <div className="wr-card-top">
                      <strong>{getLocalizedTerrainName(tId, lang)}</strong>
                      <span className="recruit-cost">
                        {td.defenseStars > 0 ? '★'.repeat(td.defenseStars) : '0★'}
                      </span>
                    </div>
                    <div className="recruit-badges">
                      {td.income > 0 && <span>+{td.income.toLocaleString()}G/t</span>}
                      {td.healsDomain && (
                        <span>
                          {t('stat.healsDomain', {
                            domain: t(`domain.${td.healsDomain}` as const),
                          })}
                        </span>
                      )}
                      {td.recruitsDomain && (
                        <span>
                          {t('stat.recruitsDomain', {
                            domain: t(`domain.${td.recruitsDomain}` as const),
                          })}
                        </span>
                      )}
                      {td.capturable && <span className="cap-tag">⚑ {t('stat.cap')}</span>}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {tab === 'chronicle' &&
            (chronicleSub === 'solaria' || chronicleSub === 'ironhold') && (
              <div className="codex-hero-grid">
                {(chronicleSub === 'solaria' ? SOLARIA_HEROES : IRONHOLD_HEROES).map((hid) => {
                  const dossier = getLocalizedHeroDossier(hid, lang);
                  return (
                    <div
                      key={hid}
                      className={`codex-hero-card ${chronicleSub}`}
                    >
                      <CodexHeroFace id={hid} />
                      <div className="codex-hero-info">
                        <strong>{HERO_DEFS[hid].name}</strong>
                        <span className="muted small">{dossier.role}</span>
                        <p className="recruit-desc">{dossier.bio}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

          {tab === 'chronicle' &&
            chronicleSub !== 'solaria' &&
            chronicleSub !== 'ironhold' && (
              <div className="codex-interlude-grid">
                {interludesByAct[chronicleSub].map((item) => {
                  const unlocked = progress
                    ? isInterludeUnlocked(item, progress.completed, progress.chosenBranch)
                    : !item.afterMissionId && !item.afterAnyMissionIds;
                  const badge =
                    item.perspective === 'ironhold'
                      ? '⚔ Ironhold'
                      : item.perspective === 'parley'
                        ? `⚖ ${t('codex.parleyBadge')}`
                        : '☀ Solaria';
                  return (
                    <button
                      key={item.id}
                      className={`codex-interlude-btn ${unlocked ? 'unlocked' : 'locked'} ${item.perspective}`}
                      disabled={!unlocked}
                      onClick={() => setReplayInterlude(item)}
                      title={
                        unlocked
                          ? t('codex.rewatchTip', { title: item.title })
                          : t('codex.lockedInterludeTip')
                      }
                    >
                      <span className="codex-interlude-top">
                        <span className="codex-interlude-badge">{badge}</span>
                        {!unlocked && <span className="muted small">🔒</span>}
                      </span>
                      <strong>{unlocked ? item.title : t('codex.lockedInterlude')}</strong>
                      <span className="muted small">{unlocked ? item.locationLabel : '—'}</span>
                    </button>
                  );
                })}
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
