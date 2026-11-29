import { useEffect, useRef, useState } from 'react';
import type { RealmId, UnitTypeId } from '@/engine/types';
import { renderUnitSpriteIcon, TILE_SIZE } from '@/renderer/pixelRenderer';
import type { CombatClash } from '@/store/gameStore';

interface CombatCutsceneOverlayProps {
  clash: CombatClash;
  onDismiss: () => void;
}

function CutsceneSprite({
  type,
  owner,
  isGate,
}: {
  type?: UnitTypeId;
  owner?: RealmId;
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

    renderUnitSpriteIcon(ctx, type, owner);
  }, [type, owner, isGate]);

  return (
    <canvas
      ref={ref}
      width={TILE_SIZE}
      height={TILE_SIZE}
      className="cutscene-sprite"
    />
  );
}

export function CombatCutsceneOverlay({
  clash,
  onDismiss,
}: CombatCutsceneOverlayProps) {
  const [impacted, setImpacted] = useState(false);

  useEffect(() => {
    setImpacted(false);
    const t = window.setTimeout(() => setImpacted(true), 240);
    return () => window.clearTimeout(t);
  }, [clash.id]);

  // Solaria is always shown on the LEFT pane, Ironhold on the RIGHT pane
  const solariaIsAttacker = clash.attackerOwner === 'solaria';

  const leftSide = solariaIsAttacker
    ? {
        name: clash.attackerName,
        type: clash.attackerType,
        owner: 'solaria' as RealmId,
        isGate: false,
        hpBefore: clash.attackerHpBefore,
        hpAfter: clash.attackerHpAfter,
        aura: clash.attackerAura,
        isAttacker: true,
        damageTaken: clash.hasCounter ? clash.counterDamage : 0,
        ko: clash.attackerKo,
        breached: false,
      }
    : {
        name: clash.defenderName,
        type: clash.defenderType,
        owner: 'solaria' as RealmId,
        isGate: clash.isGate,
        hpBefore: clash.defenderHpBefore,
        hpAfter: clash.defenderHpAfter,
        aura: clash.defenderAura,
        isAttacker: false,
        damageTaken: clash.damageDealt,
        ko: clash.defenderKo,
        breached: clash.gateBreached,
      };

  const rightSide = solariaIsAttacker
    ? {
        name: clash.defenderName,
        type: clash.defenderType,
        owner: 'ironhold' as RealmId,
        isGate: clash.isGate,
        hpBefore: clash.defenderHpBefore,
        hpAfter: clash.defenderHpAfter,
        aura: clash.defenderAura,
        isAttacker: false,
        damageTaken: clash.damageDealt,
        ko: clash.defenderKo,
        breached: clash.gateBreached,
      }
    : {
        name: clash.attackerName,
        type: clash.attackerType,
        owner: 'ironhold' as RealmId,
        isGate: false,
        hpBefore: clash.attackerHpBefore,
        hpAfter: clash.attackerHpAfter,
        aura: clash.attackerAura,
        isAttacker: true,
        damageTaken: clash.hasCounter ? clash.counterDamage : 0,
        ko: clash.attackerKo,
        breached: false,
      };

  const leftHp = impacted ? leftSide.hpAfter : leftSide.hpBefore;
  const rightHp = impacted ? rightSide.hpAfter : rightSide.hpBefore;

  return (
    <div
      className="cutscene-wrap"
      onClick={onDismiss}
      title="Click to skip combat cutscene"
    >
      <div className="cutscene-box">
        {/* LEFT PANE: SOLARIA */}
        <div className={`cutscene-pane solaria ${leftSide.isAttacker ? 'attacker' : 'defender'}`}>
          <div className="cutscene-hud">
            <div className="cutscene-unit-name">
              <span>☀ {leftSide.name}</span>
              {leftSide.aura && <span className="cutscene-aura">★ Aura</span>}
            </div>
            <div className="cutscene-hp-bar">
              <div
                className="cutscene-hp-fill solaria"
                style={{ width: `${Math.max(0, Math.min(100, leftHp))}%` }}
              />
            </div>
            <div className="cutscene-hp-num">{Math.max(0, leftHp)} HP</div>
          </div>

          <div className="cutscene-stage">
            <div
              className={`cutscene-actor ${
                leftSide.isAttacker
                  ? 'lunge-right'
                  : impacted
                    ? 'hit-shake'
                    : ''
              } ${impacted && (leftSide.ko || leftSide.breached) ? 'actor-ko' : ''}`}
            >
              <CutsceneSprite
                type={leftSide.type}
                owner={leftSide.owner}
                isGate={leftSide.isGate}
              />
            </div>
            {impacted && leftSide.damageTaken > 0 && (
              <div className="cutscene-dmg">-{leftSide.damageTaken}</div>
            )}
            {impacted && leftSide.ko && <div className="cutscene-stamp">KO!</div>}
            {impacted && leftSide.breached && (
              <div className="cutscene-stamp">BREACHED!</div>
            )}
          </div>
        </div>

        <div className="cutscene-vs">⚔</div>

        {/* RIGHT PANE: IRONHOLD */}
        <div className={`cutscene-pane ironhold ${rightSide.isAttacker ? 'attacker' : 'defender'}`}>
          <div className="cutscene-hud">
            <div className="cutscene-unit-name">
              <span>⚔ {rightSide.name}</span>
              {rightSide.aura && <span className="cutscene-aura">★ Aura</span>}
            </div>
            <div className="cutscene-hp-bar">
              <div
                className="cutscene-hp-fill ironhold"
                style={{ width: `${Math.max(0, Math.min(100, rightHp))}%` }}
              />
            </div>
            <div className="cutscene-hp-num">{Math.max(0, rightHp)} HP</div>
          </div>

          <div className="cutscene-stage">
            <div
              className={`cutscene-actor ${
                rightSide.isAttacker
                  ? 'lunge-left'
                  : impacted
                    ? 'hit-shake'
                    : ''
              } ${impacted && (rightSide.ko || rightSide.breached) ? 'actor-ko' : ''}`}
            >
              <CutsceneSprite
                type={rightSide.type}
                owner={rightSide.owner}
                isGate={rightSide.isGate}
              />
            </div>
            {impacted && rightSide.damageTaken > 0 && (
              <div className="cutscene-dmg">-{rightSide.damageTaken}</div>
            )}
            {impacted && rightSide.ko && <div className="cutscene-stamp">KO!</div>}
            {impacted && rightSide.breached && (
              <div className="cutscene-stamp">BREACHED!</div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
