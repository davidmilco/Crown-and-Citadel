import { useEffect, useRef, useState } from 'react';
import type { MapId } from '@/data/maps';
import type { HeroId, RealmId, TerrainType, UnitTypeId } from '@/engine/types';
import { getLocalizedUnitName, useI18n } from '@/i18n';
import { getBiomeForMap } from '@/renderer/biomes';
import { renderUnitSpriteIcon, TILE_SIZE } from '@/renderer/pixelRenderer';
import type { CombatClash } from '@/store/gameStore';
import { CharacterPortrait } from '@/ui/CharacterPortrait';

interface CombatCutsceneOverlayProps {
  clash: CombatClash;
  onDismiss: () => void;
}

function CutsceneBackdrop({
  terrain,
  mapId,
  realm,
}: {
  terrain?: TerrainType;
  mapId?: MapId;
  realm: RealmId;
}) {
  const ref = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const W = 180;
    const H = 88;
    const biome = getBiomeForMap(mapId);
    ctx.imageSmoothingEnabled = false;
    ctx.clearRect(0, 0, W, H);

    // Sky gradient tinted by biome & realm
    const skyTop =
      biome.id === 'obsidian'
        ? '#1e1b4b'
        : biome.id === 'cinder'
          ? '#451a03'
          : biome.id === 'alpine'
            ? '#0c4a6e'
            : realm === 'solaria'
              ? '#1e3a8a'
              : '#450a0a';
    const skyBot =
      biome.id === 'obsidian'
        ? '#312e81'
        : biome.id === 'cinder'
          ? '#7c2d12'
          : biome.id === 'alpine'
            ? '#38bdf8'
            : '#1e293b';
    const grad = ctx.createLinearGradient(0, 0, 0, 56);
    grad.addColorStop(0, skyTop);
    grad.addColorStop(1, skyBot);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, 56);

    // Biome Celestial Accent (Sun / Glacial Glow / Ember Sun / Obsidian Moon) & Soft Clouds
    const orbX = realm === 'solaria' ? 36 : 144;
    const orbY = 18;
    const orbColor =
      biome.id === 'obsidian'
        ? 'rgba(192, 132, 252, 0.55)'
        : biome.id === 'cinder'
          ? 'rgba(251, 146, 60, 0.65)'
          : biome.id === 'alpine'
            ? 'rgba(224, 242, 254, 0.55)'
            : 'rgba(254, 240, 138, 0.65)';
    const orbGrad = ctx.createRadialGradient(orbX, orbY, 2, orbX, orbY, 22);
    orbGrad.addColorStop(0, orbColor);
    orbGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = orbGrad;
    ctx.beginPath();
    ctx.arc(orbX, orbY, 22, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = biome.id === 'obsidian' ? '#e9d5ff' : '#fef9c3';
    ctx.beginPath();
    ctx.arc(orbX, orbY, 5, 0, Math.PI * 2);
    ctx.fill();

    // Soft pixel clouds
    ctx.fillStyle =
      biome.id === 'obsidian' || biome.id === 'cinder'
        ? 'rgba(255, 255, 255, 0.08)'
        : 'rgba(255, 255, 255, 0.16)';
    ctx.fillRect(58, 12, 28, 5);
    ctx.fillRect(64, 9, 16, 4);
    ctx.fillRect(114, 19, 24, 4);

    // Distant horizon hills (far atmospheric layer + closer ridge)
    ctx.fillStyle = biome.id === 'obsidian' ? '#1e293b' : biome.mountainBg;
    ctx.globalAlpha = 0.45;
    ctx.beginPath();
    ctx.moveTo(0, 56);
    ctx.lineTo(28, 36);
    ctx.lineTo(66, 48);
    ctx.lineTo(114, 30);
    ctx.lineTo(156, 44);
    ctx.lineTo(W, 38);
    ctx.lineTo(W, 56);
    ctx.closePath();
    ctx.fill();
    ctx.globalAlpha = 0.68;
    ctx.beginPath();
    ctx.moveTo(0, 56);
    ctx.lineTo(44, 44);
    ctx.lineTo(94, 52);
    ctx.lineTo(138, 41);
    ctx.lineTo(W, 49);
    ctx.lineTo(W, 56);
    ctx.closePath();
    ctx.fill();
    ctx.globalAlpha = 1;

    // Ground strip by terrain type
    const t = terrain ?? 'plains';
    if (t === 'sea' || t === 'reef' || t === 'river') {
      ctx.fillStyle = biome.waterBase;
      ctx.fillRect(0, 54, W, H - 54);
      ctx.fillStyle = biome.waterWave;
      for (let x = 8; x < W; x += 26) {
        ctx.fillRect(x, 62, 14, 3);
        ctx.fillRect(x + 10, 74, 12, 2);
      }
    } else if (t === 'shoal') {
      ctx.fillStyle = biome.waterBase;
      ctx.fillRect(0, 54, W, 12);
      ctx.fillStyle = '#fde68a';
      ctx.fillRect(0, 64, W, H - 64);
    } else if (t === 'road' || t === 'bridge') {
      ctx.fillStyle = t === 'bridge' ? biome.waterBase : biome.plainsBase;
      ctx.fillRect(0, 54, W, H - 54);
      ctx.fillStyle = t === 'bridge' ? '#92400e' : biome.roadBase;
      ctx.fillRect(0, 62, W, 18);
      ctx.fillStyle = t === 'bridge' ? '#78350f' : biome.roadEdge;
      ctx.fillRect(0, 60, W, 2);
      ctx.fillRect(0, 80, W, 2);
    } else if (t === 'mountain') {
      ctx.fillStyle = biome.mountainBg;
      ctx.fillRect(0, 54, W, H - 54);
      // Craggy peaks in mid-ground
      ctx.fillStyle = biome.mountainRock;
      for (const mx of [24, 92, 148]) {
        ctx.beginPath();
        ctx.moveTo(mx - 24, 58);
        ctx.lineTo(mx, 22);
        ctx.lineTo(mx + 24, 58);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = biome.mountainCap;
        ctx.beginPath();
        ctx.moveTo(mx - 7, 33);
        ctx.lineTo(mx, 22);
        ctx.lineTo(mx + 7, 33);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = biome.mountainRock;
      }
    } else if (t === 'woods') {
      ctx.fillStyle = biome.woodsBg;
      ctx.fillRect(0, 54, W, H - 54);
      for (const tx of [18, 46, 134, 160]) {
        ctx.fillStyle = '#78350f';
        ctx.fillRect(tx - 2, 48, 5, 10);
        ctx.fillStyle = biome.treeLeafDark;
        ctx.beginPath();
        ctx.moveTo(tx - 12, 50);
        ctx.lineTo(tx, 26);
        ctx.lineTo(tx + 12, 50);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = biome.treeLeafLight;
        ctx.beginPath();
        ctx.moveTo(tx - 8, 42);
        ctx.lineTo(tx, 26);
        ctx.lineTo(tx + 8, 42);
        ctx.closePath();
        ctx.fill();
      }
    } else if (
      t === 'wall' ||
      t === 'gate' ||
      t === 'citadel' ||
      t === 'barracks' ||
      t === 'aerie' ||
      t === 'harbor' ||
      t === 'village'
    ) {
      ctx.fillStyle = biome.plainsBase;
      ctx.fillRect(0, 54, W, H - 54);
      // Stone castle parapet silhouette
      ctx.fillStyle = '#475569';
      ctx.fillRect(0, 38, W, 18);
      ctx.fillStyle = '#64748b';
      for (let bx = 4; bx < W; bx += 20) {
        ctx.fillRect(bx, 31, 12, 8);
      }
      ctx.fillStyle = '#334155';
      ctx.fillRect(0, 54, W, 4);
    } else {
      // Plains
      ctx.fillStyle = biome.plainsBase;
      ctx.fillRect(0, 54, W, H - 54);
      ctx.fillStyle = biome.plainsLight;
      ctx.fillRect(0, 54, W, 4);
      ctx.fillStyle = biome.flowerA;
      ctx.fillRect(26, 66, 3, 3);
      ctx.fillRect(142, 72, 3, 3);
      ctx.fillStyle = biome.flowerB;
      ctx.fillRect(62, 76, 2, 2);
      ctx.fillRect(118, 63, 2, 2);
    }
  }, [terrain, mapId, realm]);

  return (
    <canvas
      ref={ref}
      width={180}
      height={88}
      className="cutscene-backdrop"
      aria-hidden="true"
    />
  );
}

function CutsceneSprite({
  type,
  owner,
  heroId,
  isGate,
}: {
  type?: UnitTypeId;
  owner?: RealmId;
  heroId?: HeroId;
  isGate?: boolean;
}) {
  const ref = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, TILE_SIZE, TILE_SIZE);
    ctx.imageSmoothingEnabled = false;

    if (isGate || !type || !owner) {
      // Crisp pixel-art Castle Gate fortress silhouette
      ctx.fillStyle = '#475569';
      ctx.fillRect(6, 10, 36, 32);
      ctx.fillStyle = '#64748b';
      ctx.fillRect(4, 6, 10, 8);
      ctx.fillRect(19, 6, 10, 8);
      ctx.fillRect(34, 6, 10, 8);
      ctx.fillStyle = '#78350f';
      ctx.fillRect(14, 20, 20, 22);
      ctx.fillStyle = '#451a03';
      ctx.fillRect(23, 20, 2, 22);
      ctx.fillStyle = '#94a3b8';
      ctx.fillRect(14, 26, 20, 3);
      ctx.fillRect(14, 34, 20, 3);
      return;
    }

    renderUnitSpriteIcon(ctx, type, owner, heroId);
  }, [type, owner, heroId, isGate]);

  return (
    <canvas
      ref={ref}
      width={TILE_SIZE}
      height={TILE_SIZE}
      className="cutscene-sprite"
    />
  );
}

function getAttackFxKind(unitType: UnitTypeId): 'arcane' | 'fire' | 'siege' | 'bolt' | 'slash' {
  if (unitType === 'battle_mage' || unitType === 'hero_stormmage') return 'arcane';
  if (unitType === 'dragon') return 'fire';
  if (unitType === 'trebuchet' || unitType === 'galleon') return 'siege';
  if (unitType === 'ballista') return 'bolt';
  return 'slash';
}

export function CombatCutsceneOverlay({
  clash,
  onDismiss,
}: CombatCutsceneOverlayProps) {
  const { lang, t } = useI18n();
  const [impacted, setImpacted] = useState(false);
  const [secondImpact, setSecondImpact] = useState(false);

  const hasAtkFollowUp = Boolean(
    clash.attackerTandemHeroId && (clash.attackerFollowUpDamage ?? 0) > 0
  );
  const hasCounterFollowUp = Boolean(
    clash.defenderTandemHeroId && (clash.counterFollowUpDamage ?? 0) > 0
  );
  const hasGaleSwoop = Boolean(
    clash.galeSwoopDefenderType && (clash.galeSwoopDamage ?? 0) > 0
  );

  useEffect(() => {
    setImpacted(false);
    setSecondImpact(false);
    const t1 = window.setTimeout(() => setImpacted(true), 240);
    const t2 = window.setTimeout(() => setSecondImpact(true), 640);
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
    };
  }, [clash.id]);

  // Solaria is always shown on the LEFT pane, Ironhold on the RIGHT pane
  const solariaIsAttacker = clash.attackerOwner === 'solaria';
  const fxKind = getAttackFxKind(clash.attackerType);

  const atkStrike2 = clash.attackerFollowUpDamage ?? 0;
  const atkStrike1 = clash.damageDealt - atkStrike2;
  const counterStrike2 = clash.counterFollowUpDamage ?? 0;
  const counterStrike1 = clash.counterDamage - counterStrike2;

  const leftSide = solariaIsAttacker
    ? {
        name: clash.attackerName,
        type: clash.attackerType,
        heroId: clash.attackerHeroId,
        tandemHeroId: clash.attackerTandemHeroId,
        tandemUnitType: clash.attackerTandemUnitType,
        terrain: clash.attackerTerrain,
        owner: 'solaria' as RealmId,
        isGate: false,
        hpBefore: clash.attackerHpBefore,
        hpAfter: clash.attackerHpAfter,
        maxHp: clash.attackerTandemHeroId ? 200 : 100,
        aura: clash.attackerAura,
        veteran: Boolean(clash.attackerVeteran),
        isAttacker: true,
        damageTaken1: clash.hasCounter ? counterStrike1 : 0,
        damageTaken2: clash.hasCounter ? counterStrike2 : 0,
        damageTaken: clash.hasCounter ? clash.counterDamage : 0,
        ko: clash.attackerKo,
        breached: false,
      }
    : {
        name: clash.defenderName,
        type: clash.defenderType,
        heroId: clash.defenderHeroId,
        tandemHeroId: clash.defenderTandemHeroId,
        tandemUnitType: clash.defenderTandemUnitType,
        terrain: clash.defenderTerrain,
        owner: 'solaria' as RealmId,
        isGate: clash.isGate,
        hpBefore: clash.defenderHpBefore,
        hpAfter: clash.defenderHpAfter,
        maxHp: clash.defenderTandemHeroId ? 200 : 100,
        aura: clash.defenderAura,
        veteran: Boolean(clash.defenderVeteran),
        isAttacker: false,
        damageTaken1: atkStrike1,
        damageTaken2: atkStrike2,
        damageTaken: clash.damageDealt,
        ko: clash.defenderKo,
        breached: clash.gateBreached,
      };

  const rightSide = solariaIsAttacker
    ? {
        name: clash.defenderName,
        type: clash.defenderType,
        heroId: clash.defenderHeroId,
        tandemHeroId: clash.defenderTandemHeroId,
        tandemUnitType: clash.defenderTandemUnitType,
        terrain: clash.defenderTerrain,
        owner: 'ironhold' as RealmId,
        isGate: clash.isGate,
        hpBefore: clash.defenderHpBefore,
        hpAfter: clash.defenderHpAfter,
        maxHp: clash.defenderTandemHeroId ? 200 : 100,
        aura: clash.defenderAura,
        veteran: Boolean(clash.defenderVeteran),
        isAttacker: false,
        damageTaken1: atkStrike1,
        damageTaken2: atkStrike2,
        damageTaken: clash.damageDealt,
        ko: clash.defenderKo,
        breached: clash.gateBreached,
      }
    : {
        name: clash.attackerName,
        type: clash.attackerType,
        heroId: clash.attackerHeroId,
        tandemHeroId: clash.attackerTandemHeroId,
        tandemUnitType: clash.attackerTandemUnitType,
        terrain: clash.attackerTerrain,
        owner: 'ironhold' as RealmId,
        isGate: false,
        hpBefore: clash.attackerHpBefore,
        hpAfter: clash.attackerHpAfter,
        maxHp: clash.attackerTandemHeroId ? 200 : 100,
        aura: clash.attackerAura,
        veteran: Boolean(clash.attackerVeteran),
        isAttacker: true,
        damageTaken1: clash.hasCounter ? counterStrike1 : 0,
        damageTaken2: clash.hasCounter ? counterStrike2 : 0,
        damageTaken: clash.hasCounter ? clash.counterDamage : 0,
        ko: clash.attackerKo,
        breached: false,
      };

  // Step HP smoothly across Beat 1 (Carrier strike) and Beat 2 (Mona follow-up)
  const computeDisplayHp = (side: typeof leftSide) => {
    if (!impacted) return side.hpBefore;
    if (side.damageTaken2 > 0 && !secondImpact) {
      return Math.max(0, side.hpBefore - side.damageTaken1);
    }
    return side.hpAfter;
  };
  const leftHp = computeDisplayHp(leftSide);
  const rightHp = computeDisplayHp(rightSide);
  const galeRearHp = hasGaleSwoop
    ? secondImpact
      ? (clash.galeSwoopDefenderHpAfter ?? 0)
      : (clash.galeSwoopDefenderHpBefore ?? 0)
    : 0;
  const finalImpact =
    hasAtkFollowUp || hasCounterFollowUp || hasGaleSwoop ? secondImpact : impacted;

  const localizeActorName = (
    fallback: string,
    type?: UnitTypeId,
    heroId?: HeroId,
    isGate?: boolean
  ): string => {
    if (heroId) return fallback;
    if (isGate) return t('terrain.gate');
    if (type) return getLocalizedUnitName(type, lang);
    return fallback;
  };
  const galeRearLabel = clash.galeSwoopDefenderHeroId
    ? (clash.galeSwoopDefenderName ?? '')
    : clash.galeSwoopDefenderType
      ? getLocalizedUnitName(clash.galeSwoopDefenderType, lang)
      : (clash.galeSwoopDefenderName ?? '');

  return (
    <div
      className="cutscene-wrap"
      onClick={onDismiss}
      title={t('cutscene.skipTip')}
    >
      <div
        className={`cutscene-box ${
          (impacted && (clash.critLabel || clash.defenderKo || clash.gateBreached)) ||
          (secondImpact && (hasAtkFollowUp || hasCounterFollowUp || hasGaleSwoop))
            ? 'impact-heavy'
            : ''
        }`}
      >
        {clash.critLabel && (
          <div className="cutscene-crit-banner">
            ⚡ {t('cutscene.critBanner', { crit: clash.critLabel.toUpperCase() })}
          </div>
        )}
        {secondImpact && (hasAtkFollowUp || hasCounterFollowUp) && (
          <div className={`cutscene-tandem-banner ${clash.critLabel ? 'below-crit' : ''}`}>
            ✦ {t('cutscene.tandemBanner')}
          </div>
        )}
        {secondImpact && hasGaleSwoop && (
          <div
            className={`cutscene-gale-banner ${
              clash.critLabel || hasAtkFollowUp || hasCounterFollowUp ? 'below-crit' : ''
            }`}
          >
            ✦ {t('cutscene.galeBanner', { name: galeRearLabel, dmg: clash.galeSwoopDamage ?? 0 })}
          </div>
        )}
        <div
          className={`cutscene-volley ${solariaIsAttacker ? 'dir-right' : 'dir-left'} fx-${fxKind}`}
          aria-hidden="true"
        />
        {secondImpact && (hasAtkFollowUp || hasGaleSwoop) && (
          <div
            className={`cutscene-volley ${solariaIsAttacker ? 'dir-right' : 'dir-left'} ${
              hasGaleSwoop && !hasAtkFollowUp ? 'fx-gale' : 'fx-arcane'
            }`}
            aria-hidden="true"
          />
        )}
        {/* LEFT PANE: SOLARIA */}
        <div className={`cutscene-pane solaria ${leftSide.isAttacker ? 'attacker' : 'defender'}`}>
          <div className="cutscene-hud">
            <div className="cutscene-unit-name">
              <span>☀ {localizeActorName(leftSide.name, leftSide.type, leftSide.heroId, leftSide.isGate)}</span>
              {leftSide.tandemHeroId && <span className="cutscene-tandem-tag">✦2×</span>}
              {leftSide.veteran && <span className="cutscene-vet">★ {t('cutscene.vet')}</span>}
              {leftSide.aura && <span className="cutscene-aura">★ {t('cutscene.aura')}</span>}
            </div>
            <div className="cutscene-hp-bar">
              <div
                className="cutscene-hp-fill solaria"
                style={{ width: `${Math.max(0, Math.min(100, (leftHp / leftSide.maxHp) * 100))}%` }}
              />
            </div>
            <div className="cutscene-hp-num">
              {Math.max(0, leftHp)}
              {leftSide.maxHp > 100 ? ` / ${leftSide.maxHp}` : ''} HP
            </div>
            {hasGaleSwoop && !leftSide.isAttacker && (
              <div className="cutscene-gale-hud">
                <span className="cutscene-gale-hud-name">
                  ✦ {galeRearLabel}
                </span>
                <div className="cutscene-gale-hp-bar">
                  <div
                    className="cutscene-gale-hp-fill"
                    style={{ width: `${Math.max(0, Math.min(100, galeRearHp))}%` }}
                  />
                </div>
                <span className="cutscene-gale-hud-hp">{Math.max(0, galeRearHp)}</span>
              </div>
            )}
          </div>

          <div className="cutscene-stage">
            <CutsceneBackdrop
              terrain={leftSide.terrain}
              mapId={clash.mapId}
              realm="solaria"
            />
            {leftSide.heroId && (
              <div className="cutscene-hero-medallion solaria">
                <CharacterPortrait
                  id={leftSide.heroId}
                  expression={
                    impacted && !leftSide.isAttacker && leftSide.damageTaken >= 30
                      ? 'worried'
                      : 'determined'
                  }
                  className="cutscene-hero-portrait"
                />
              </div>
            )}
            {leftSide.tandemHeroId && (
              <div
                className={`cutscene-hero-medallion solaria tandem-partner ${
                  secondImpact ? 'partner-active' : ''
                }`}
              >
                <CharacterPortrait
                  id={leftSide.tandemHeroId}
                  expression="determined"
                  className="cutscene-hero-portrait"
                />
              </div>
            )}
            <div
              className={`cutscene-actor ${
                leftSide.isAttacker
                  ? 'lunge-right'
                  : impacted
                    ? 'hit-shake'
                    : ''
              } ${finalImpact && (leftSide.ko || leftSide.breached) ? 'actor-ko' : ''}`}
            >
              <CutsceneSprite
                type={leftSide.type}
                owner={leftSide.owner}
                heroId={leftSide.heroId}
                isGate={leftSide.isGate}
              />
            </div>
            {leftSide.tandemHeroId && leftSide.tandemUnitType && (
              <div
                className={`cutscene-actor tandem-rider ${
                  leftSide.isAttacker && secondImpact
                    ? 'lunge-right rider-cast'
                    : !leftSide.isAttacker && secondImpact && hasCounterFollowUp
                      ? 'lunge-right rider-cast'
                      : ''
                } ${finalImpact && leftSide.ko ? 'actor-ko' : ''}`}
              >
                <CutsceneSprite
                  type={leftSide.tandemUnitType}
                  owner={leftSide.owner}
                  heroId={leftSide.tandemHeroId}
                  isGate={false}
                />
              </div>
            )}
            {impacted && !leftSide.isAttacker && (
              <div className={`cutscene-fx fx-${fxKind}`} aria-hidden="true" />
            )}
            {secondImpact && leftSide.damageTaken2 > 0 && (
              <div className="cutscene-fx fx-arcane" aria-hidden="true" />
            )}
            {impacted && leftSide.damageTaken1 > 0 && (
              <div className="cutscene-dmg">
                -{leftSide.damageTaken1}
                {secondImpact && leftSide.damageTaken2 > 0 && (
                  <span className="cutscene-dmg-followup"> + ✦-{leftSide.damageTaken2}</span>
                )}
              </div>
            )}
            {finalImpact && leftSide.ko && <div className="cutscene-stamp">KO!</div>}
            {finalImpact && leftSide.breached && (
              <div className="cutscene-stamp">{t('cutscene.breached')}</div>
            )}
            {hasGaleSwoop && !leftSide.isAttacker && clash.galeSwoopDefenderType && (
              <>
                <div
                  className={`cutscene-actor gale-rear ${
                    secondImpact ? 'hit-shake' : ''
                  } ${secondImpact && clash.galeSwoopKo ? 'actor-ko' : ''}`}
                >
                  <CutsceneSprite
                    type={clash.galeSwoopDefenderType}
                    owner={leftSide.owner}
                    heroId={clash.galeSwoopDefenderHeroId}
                    isGate={false}
                  />
                </div>
                {secondImpact && (
                  <div className="cutscene-dmg-gale">
                    ✦ -{clash.galeSwoopDamage}
                    {clash.galeSwoopKo ? ' KO!' : ''}
                  </div>
                )}
              </>
            )}
          </div>
        </div>

        <div className="cutscene-vs">⚔</div>

        {/* RIGHT PANE: IRONHOLD */}
        <div className={`cutscene-pane ironhold ${rightSide.isAttacker ? 'attacker' : 'defender'}`}>
          <div className="cutscene-hud">
            <div className="cutscene-unit-name">
              <span>⚔ {localizeActorName(rightSide.name, rightSide.type, rightSide.heroId, rightSide.isGate)}</span>
              {rightSide.tandemHeroId && <span className="cutscene-tandem-tag">✦2×</span>}
              {rightSide.veteran && <span className="cutscene-vet">★ {t('cutscene.vet')}</span>}
              {rightSide.aura && <span className="cutscene-aura">★ {t('cutscene.aura')}</span>}
            </div>
            <div className="cutscene-hp-bar">
              <div
                className="cutscene-hp-fill ironhold"
                style={{ width: `${Math.max(0, Math.min(100, (rightHp / rightSide.maxHp) * 100))}%` }}
              />
            </div>
            <div className="cutscene-hp-num">
              {Math.max(0, rightHp)}
              {rightSide.maxHp > 100 ? ` / ${rightSide.maxHp}` : ''} HP
            </div>
            {hasGaleSwoop && !rightSide.isAttacker && (
              <div className="cutscene-gale-hud">
                <span className="cutscene-gale-hud-name">
                  ✦ {galeRearLabel}
                </span>
                <div className="cutscene-gale-hp-bar">
                  <div
                    className="cutscene-gale-hp-fill"
                    style={{ width: `${Math.max(0, Math.min(100, galeRearHp))}%` }}
                  />
                </div>
                <span className="cutscene-gale-hud-hp">{Math.max(0, galeRearHp)}</span>
              </div>
            )}
          </div>

          <div className="cutscene-stage">
            <CutsceneBackdrop
              terrain={rightSide.terrain}
              mapId={clash.mapId}
              realm="ironhold"
            />
            {rightSide.heroId && (
              <div className="cutscene-hero-medallion ironhold">
                <CharacterPortrait
                  id={rightSide.heroId}
                  expression={
                    impacted && !rightSide.isAttacker && rightSide.damageTaken >= 30
                      ? 'worried'
                      : 'determined'
                  }
                  className="cutscene-hero-portrait"
                />
              </div>
            )}
            <div
              className={`cutscene-actor ${
                rightSide.isAttacker
                  ? 'lunge-left'
                  : impacted
                    ? 'hit-shake'
                    : ''
              } ${finalImpact && (rightSide.ko || rightSide.breached) ? 'actor-ko' : ''}`}
            >
              <CutsceneSprite
                type={rightSide.type}
                owner={rightSide.owner}
                heroId={rightSide.heroId}
                isGate={rightSide.isGate}
              />
            </div>
            {impacted && !rightSide.isAttacker && (
              <div className={`cutscene-fx fx-${fxKind}`} aria-hidden="true" />
            )}
            {secondImpact && rightSide.damageTaken2 > 0 && (
              <div className="cutscene-fx fx-arcane" aria-hidden="true" />
            )}
            {impacted && rightSide.damageTaken1 > 0 && (
              <div className="cutscene-dmg">
                -{rightSide.damageTaken1}
                {secondImpact && rightSide.damageTaken2 > 0 && (
                  <span className="cutscene-dmg-followup"> + ✦-{rightSide.damageTaken2}</span>
                )}
              </div>
            )}
            {finalImpact && rightSide.ko && <div className="cutscene-stamp">KO!</div>}
            {finalImpact && rightSide.breached && (
              <div className="cutscene-stamp">{t('cutscene.breached')}</div>
            )}
            {hasGaleSwoop && !rightSide.isAttacker && clash.galeSwoopDefenderType && (
              <>
                <div
                  className={`cutscene-actor gale-rear ${
                    secondImpact ? 'hit-shake' : ''
                  } ${secondImpact && clash.galeSwoopKo ? 'actor-ko' : ''}`}
                >
                  <CutsceneSprite
                    type={clash.galeSwoopDefenderType}
                    owner={rightSide.owner}
                    heroId={clash.galeSwoopDefenderHeroId}
                    isGate={false}
                  />
                </div>
                {secondImpact && (
                  <div className="cutscene-dmg-gale">
                    ✦ -{clash.galeSwoopDamage}
                    {clash.galeSwoopKo ? ' KO!' : ''}
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
