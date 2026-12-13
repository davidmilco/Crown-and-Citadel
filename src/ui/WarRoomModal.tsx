import { useState } from 'react';
import { AI_DIFFICULTY_LIST, type AiDifficulty } from '@/ai/profiles';
import { HERO_DEFS, IRONHOLD_HEROES, SOLARIA_HEROES } from '@/data/heroes';
import { MAP_LIST, MAP_REGISTRY, type MapId } from '@/data/maps';
import { DEFENSE_FORTRESSES, type DefenseFortressId } from '@/engine/citadelDefense';
import type {
  HeroId,
  MatchModifiers,
  StartingGoldPreset,
  WeatherType,
} from '@/engine/types';
import { WEATHER_INFO } from '@/engine/visibility';
import {
  getLocalizedAiProfile,
  getLocalizedDifficultyName,
  getLocalizedHeroPower,
  getLocalizedWeatherName,
  getLocalizedWeatherSummary,
  useI18n,
} from '@/i18n';
import { getBiomeForMap } from '@/renderer/biomes';
import { CharacterPortrait } from '@/ui/CharacterPortrait';
import { MapPreviewCanvas } from '@/ui/MapPreviewCanvas';

interface WarRoomModalProps {
  initialMapId: MapId;
  initialSolariaHero: HeroId;
  initialIronholdHero: HeroId;
  initialDifficulty: AiDifficulty;
  bestDefenseWave?: number;
  bestDefenseWaves?: Record<string, number>;
  onStartCitadelDefense?: (
    heroId: HeroId,
    difficulty: AiDifficulty,
    fortressId?: DefenseFortressId
  ) => void;
  onLaunch: (config: {
    mapId: MapId;
    solariaHeroId: HeroId;
    ironholdHeroId: HeroId;
    cpuDifficulty: AiDifficulty;
    isHotseat: boolean;
    modifiers?: MatchModifiers;
  }) => void;
  onClose: () => void;
}

type MapFilter = 'all' | 'land' | 'naval' | 'siege' | 'wide';

function HeroMiniPortrait({ heroId }: { heroId: HeroId }) {
  return <CharacterPortrait id={heroId} expression="determined" className="wr-hero-face" />;
}

export function WarRoomModal({
  initialMapId,
  initialSolariaHero,
  initialIronholdHero,
  initialDifficulty,
  bestDefenseWave = 0,
  bestDefenseWaves,
  onStartCitadelDefense,
  onLaunch,
  onClose,
}: WarRoomModalProps) {
  const { lang, t } = useI18n();
  const [mapId, setMapId] = useState<MapId>(initialMapId);
  const [mapFilter, setMapFilter] = useState<MapFilter>('all');
  const [solHero, setSolHero] = useState<HeroId>(initialSolariaHero);
  const [irnHero, setIrnHero] = useState<HeroId>(initialIronholdHero);
  const [difficulty, setDifficulty] = useState<AiDifficulty>(initialDifficulty);
  const [matchMode, setMatchMode] = useState<'1p' | '2p' | 'defense'>('1p');
  const [fortressId, setFortressId] = useState<DefenseFortressId>('oathkeepers_bastion');
  const [startingGold, setStartingGold] = useState<StartingGoldPreset>('standard');
  const [weather, setWeather] = useState<WeatherType>('clear');
  const [fogOfWar, setFogOfWar] = useState(false);

  const isHotseat = matchMode === '2p';
  const isDefense = matchMode === 'defense';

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
            <h2 className="wr-title">⚔ {t('warRoom.title')}</h2>
            <p className="muted small">{t('warRoom.fairGuarantee')}</p>
          </div>
          <button className="btn ghost" onClick={onClose}>
            ✕ {t('common.close')}
          </button>
        </div>

        <div className="wr-section">
          <h3>{t('warRoom.matchMode')}</h3>
          <div className="wr-grid modes">
            <button
              className={`wr-card ${matchMode === '1p' ? 'selected' : ''}`}
              onClick={() => {
                setMatchMode('1p');
                if (!IRONHOLD_HEROES.includes(irnHero)) {
                  setIrnHero('garrick');
                }
              }}
            >
              <div className="wr-card-top">
                <strong>🤖 {t('warRoom.mode1p')}</strong>
                <span className="wr-size">{t('warRoom.mode1pTag')}</span>
              </div>
              <p className="muted small">{t('warRoom.mode1pDesc')}</p>
            </button>
            <button
              className={`wr-card ${matchMode === '2p' ? 'selected' : ''}`}
              onClick={() => setMatchMode('2p')}
            >
              <div className="wr-card-top">
                <strong>👥 {t('warRoom.mode2p')}</strong>
                <span className="wr-size">{t('warRoom.mode2pTag')}</span>
              </div>
              <p className="muted small">{t('warRoom.mode2pDesc')}</p>
            </button>
            {onStartCitadelDefense && (
              <button
                className={`wr-card ${matchMode === 'defense' ? 'selected' : ''}`}
                onClick={() => setMatchMode('defense')}
              >
                <div className="wr-card-top">
                  <strong>🛡 {t('warRoom.citadelDefense')}</strong>
                  <span className="wr-size">
                    {bestDefenseWave > 0
                      ? t('warRoom.bestWave', { wave: bestDefenseWave })
                      : t('warRoom.endlessTag')}
                  </span>
                </div>
                <p className="muted small">{t('warRoom.citadelDefenseDesc')}</p>
              </button>
            )}
          </div>
        </div>

        {/* Phase 8.6 — One-Click Thematic Playlists (Skirmish modes) */}
        {!isDefense && (
          <div className="wr-section">
            <div className="wr-section-head">
              <h3>🎯 {t('warRoom.playlists')}</h3>
              <div className="wr-filter-pills">
                <button
                  className="wr-filter-pill"
                  onClick={() => {
                    setMatchMode('1p');
                    setMapFilter('all');
                    setMapId('oathkeepers_bastion');
                    setSolHero('wren');
                    setIrnHero('garrick');
                    setDifficulty('tactician');
                    setWeather('rain');
                    setStartingGold('standard');
                    setFogOfWar(false);
                  }}
                >
                  🏰 {t('warRoom.playlistSiege')}
                </button>
                <button
                  className="wr-filter-pill"
                  onClick={() => {
                    setMatchMode('1p');
                    setMapFilter('all');
                    setMapId('horizon_straits');
                    setSolHero('percy');
                    setIrnHero('vespera');
                    setDifficulty('tactician');
                    setWeather('clear');
                    setStartingGold('rich');
                    setFogOfWar(true);
                  }}
                >
                  🏝 {t('warRoom.playlistIsland')}
                </button>
                <button
                  className="wr-filter-pill"
                  onClick={() => {
                    setMatchMode('1p');
                    setMapFilter('all');
                    setMapId('fall_of_armada');
                    setSolHero('tilly');
                    setIrnHero('vespera');
                    setDifficulty('grandmaster');
                    setWeather('rain');
                    setStartingGold('rich');
                    setFogOfWar(false);
                  }}
                >
                  ⚓ {t('warRoom.playlistNaval')}
                </button>
              </div>
            </div>
          </div>
        )}

        {isDefense ? (
          <div className="wr-section">
            <div className="wr-section-head">
              <h3>🏰 {t('warRoom.selectFortress')}</h3>
            </div>
            <p className="muted small" style={{ marginBottom: 10 }}>
              {t('warRoom.defenseRules')}
            </p>
            <div className="wr-map-spotlight">
              <MapPreviewCanvas mapId={fortressId} width={260} height={132} />
              <div className="wr-spotlight-info">
                <div className="wr-card-top">
                  <strong>{MAP_REGISTRY[fortressId].name}</strong>
                  <span className="wr-size">
                    {MAP_REGISTRY[fortressId].sizeLabel} • {getBiomeForMap(fortressId).name}
                  </span>
                </div>
                <p className="muted small">
                  {DEFENSE_FORTRESSES.find((f) => f.id === fortressId)?.description}
                </p>
              </div>
            </div>
            <div className="wr-grid modes" style={{ marginTop: 10 }}>
              {DEFENSE_FORTRESSES.map((fort) => {
                const best = bestDefenseWaves?.[fort.id] ?? 0;
                return (
                  <button
                    key={fort.id}
                    className={`wr-card ${fortressId === fort.id ? 'selected' : ''}`}
                    onClick={() => setFortressId(fort.id)}
                  >
                    <div className="wr-card-top">
                      <strong>🏰 {fort.name}</strong>
                      <span className="wr-size">
                        {best > 0 ? t('warRoom.bestWave', { wave: best }) : fort.tag}
                      </span>
                    </div>
                    <p className="muted small">{fort.description}</p>
                  </button>
                );
              })}
            </div>
          </div>
        ) : (
        <div className="wr-section">
          <div className="wr-section-head">
            <h3>{t('warRoom.selectBattlefield', { count: filteredMaps.length })}</h3>
            <div className="wr-filter-pills">
              {(
                [
                  ['all', t('warRoom.filterAll', { count: MAP_LIST.length })],
                  ['land', t('warRoom.filterLand')],
                  ['naval', t('warRoom.filterNaval')],
                  ['siege', t('warRoom.filterSiege')],
                  ['wide', t('warRoom.filterWide')],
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
        )}

        <div className="wr-split">
          <div className="wr-section">
            <h3>{t('warRoom.yourHero')}</h3>
            <div className="wr-list">
              {SOLARIA_HEROES.map((hid) => {
                const h = HERO_DEFS[hid];
                const hp = getLocalizedHeroPower(hid, lang);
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
                        <span className="wr-size">
                          {t('stat.auraShort', { n: h.auraRadius, atk: h.auraOffenseBonus })}
                        </span>
                      </div>
                      <p className="muted small">
                        <strong>{hp.powerName}:</strong> {hp.powerDescription}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="wr-section">
            <h3>
              {isDefense
                ? `👑 ${t('warRoom.bossRotation')}`
                : isHotseat
                  ? t('warRoom.p2Hero')
                  : t('warRoom.enemyHero')}
            </h3>
            {isDefense ? (
              <div className="wr-list">
                {(['garrick', 'vespera', 'kael', 'malakor'] as const).map((hid, idx) => {
                  const h = HERO_DEFS[hid];
                  const hp = getLocalizedHeroPower(hid, lang);
                  return (
                    <div key={hid} className="wr-card compact hero-row enemy" style={{ cursor: 'default' }}>
                      <HeroMiniPortrait heroId={hid} />
                      <div className="wr-hero-copy">
                        <div className="wr-card-top">
                          <strong>★ {h.name}</strong>
                          <span className="wr-size">Wave {(idx + 1) * 5}</span>
                        </div>
                        <p className="muted small">
                          <strong>{hp.powerName}:</strong> {hp.powerDescription}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
            <div className="wr-list">
              {p2Heroes.map((hid) => {
                const h = HERO_DEFS[hid];
                const hp = getLocalizedHeroPower(hid, lang);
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
                        <span className="wr-size">
                          {t('stat.auraShort', { n: h.auraRadius, atk: h.auraOffenseBonus })}
                        </span>
                      </div>
                      <p className="muted small">
                        <strong>{hp.powerName}:</strong> {hp.powerDescription}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
            )}
          </div>
        </div>

        {!isHotseat && (
          <div className="wr-section">
            <h3>{t('warRoom.cpuDifficulty')}</h3>
            <div className="wr-grid diffs">
              {AI_DIFFICULTY_LIST.map((p) => {
                const ap = getLocalizedAiProfile(p.id, lang);
                return (
                  <button
                    key={p.id}
                    className={`wr-card ${difficulty === p.id ? 'selected' : ''}`}
                    onClick={() => setDifficulty(p.id)}
                  >
                    <div className="wr-card-top">
                      <strong>{getLocalizedDifficultyName(p.id, lang)}</strong>
                      <span className="wr-size">{ap.tagline}</span>
                    </div>
                    <p className="muted small">{ap.description}</p>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {!isDefense && (
        <div className="wr-section">
          <h3>{t('warRoom.modifiers', { step: isHotseat ? 4 : 5 })}</h3>
          <div className="wr-mod-grid">
            <div className="wr-mod-group">
              <span className="wr-mod-label">{t('warRoom.startingGold')}</span>
              <div className="wr-filter-pills">
                {(
                  [
                    ['standard', t('warRoom.goldStandard')],
                    ['rich', t('warRoom.goldRich')],
                    ['blitz', t('warRoom.goldBlitz')],
                  ] as const
                ).map(([id, label]) => (
                  <button
                    key={id}
                    className={`map-chip ${startingGold === id ? 'active' : ''}`}
                    onClick={() => setStartingGold(id)}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            <div className="wr-mod-group">
              <span className="wr-mod-label">{t('warRoom.weather')}</span>
              <div className="wr-filter-pills">
                {(['clear', 'rain', 'stormy_seas', 'alpine_gale'] as const).map((w) => (
                  <button
                    key={w}
                    className={`map-chip ${weather === w ? 'active' : ''}`}
                    onClick={() => setWeather(w)}
                    title={getLocalizedWeatherSummary(w, lang)}
                  >
                    {WEATHER_INFO[w].icon} {getLocalizedWeatherName(w, lang)}
                  </button>
                ))}
              </div>
              <p className="muted small" style={{ margin: '4px 0 0' }}>
                {getLocalizedWeatherSummary(weather, lang)}
              </p>
            </div>

            <div className="wr-mod-group">
              <span className="wr-mod-label">{t('warRoom.fogOfWar')}</span>
              <div className="wr-filter-pills">
                <button
                  className={`map-chip ${!fogOfWar ? 'active' : ''}`}
                  onClick={() => setFogOfWar(false)}
                >
                  👁 {t('warRoom.fullVision')}
                </button>
                <button
                  className={`map-chip ${fogOfWar ? 'active' : ''}`}
                  onClick={() => setFogOfWar(true)}
                  title={t('warRoom.fogTip')}
                >
                  🌫 {t('warRoom.fogEnabled')}
                </button>
              </div>
            </div>
          </div>
        </div>
        )}

        <div className="wr-footer">
          <button className="btn ghost" onClick={onClose}>
            {t('common.cancel')}
          </button>
          <button
            className="btn gold"
            onClick={() => {
              if (isDefense && onStartCitadelDefense) {
                onStartCitadelDefense(solHero, difficulty, fortressId);
              } else {
                onLaunch({
                  mapId,
                  solariaHeroId: solHero,
                  ironholdHeroId: irnHero,
                  cpuDifficulty: difficulty,
                  isHotseat,
                  modifiers: { startingGold, weather, fogOfWar },
                });
              }
              onClose();
            }}
          >
            {isDefense
              ? `🛡 ${t('warRoom.launchDefense')}`
              : isHotseat
                ? `👥 ${t('warRoom.launchHotseat')}`
                : `⚔ ${t('warRoom.launchSkirmish')}`}
          </button>
        </div>
      </div>
    </div>
  );
}
