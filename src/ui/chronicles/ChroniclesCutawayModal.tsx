import { useEffect, useRef, useState } from 'react';
import type { ChroniclesCutawayEvent, SkillElement } from '@/engine/chronicles/types';
import { getChroniclesCutawaySpriteUrl } from '@/ui/chronicles/chroniclesSprites';

interface ChroniclesCutawayModalProps {
  cutaway: ChroniclesCutawayEvent;
  onDismiss: () => void;
}

const ELEMENT_COLORS: Record<SkillElement, { glow: string; badge: string; icon: string }> = {
  physical: { glow: 'rgba(250, 204, 21, 0.38)', badge: '#facc15', icon: '⚔' },
  fire: { glow: 'rgba(249, 115, 22, 0.5)', badge: '#fb923c', icon: '🔥' },
  ice: { glow: 'rgba(56, 189, 248, 0.48)', badge: '#38bdf8', icon: '❄' },
  lightning: { glow: 'rgba(192, 132, 252, 0.52)', badge: '#c084fc', icon: '⚡' },
  holy: { glow: 'rgba(74, 222, 128, 0.46)', badge: '#4ade80', icon: '✨' },
  wind: { glow: 'rgba(125, 211, 252, 0.45)', badge: '#7dd3fc', icon: '🌪' },
};

export function ChroniclesCutawayModal({
  cutaway,
  onDismiss,
}: ChroniclesCutawayModalProps) {
  const [phase, setPhase] = useState<'windup' | 'lunge' | 'impact' | 'done'>('windup');
  const vfxCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const elem = ELEMENT_COLORS[cutaway.element];
  const primaryHit = cutaway.hits[0];
  const actorSpriteUrl = getChroniclesCutawaySpriteUrl(cutaway.actorId);
  const targetSpriteUrl = primaryHit ? getChroniclesCutawaySpriteUrl(primaryHit.targetId) : null;

  // Real-time Canvas 2D Spell & Slash VFX layer over the painted HD-2D backdrop
  useEffect(() => {
    const canvas = vfxCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    let raf = 0;
    const started = performance.now();
    const targetX = cutaway.actorFaction === 'party' ? 185 : 635;
    const targetY = 175;

    const drawVfx = (now: number) => {
      const t = (now - started) / 1000;
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      if (t >= 0.24 && t <= 1.05) {
        const p = (t - 0.24) / 0.81;
        const alpha = Math.max(0, 1 - p);
        ctx.save();
        ctx.globalAlpha = alpha;

        if (cutaway.element === 'physical') {
          // Sweeping steel slash arc
          ctx.strokeStyle = '#fef08a';
          ctx.lineWidth = 8 * (1 - p * 0.6);
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.arc(targetX, targetY, 64, -Math.PI * 0.75, -Math.PI * 0.75 + Math.PI * 1.15 * Math.min(1, p * 2.2));
          ctx.stroke();
        } else if (cutaway.element === 'fire') {
          // Rising solar flame pillar
          for (let i = 0; i < 12; i++) {
            const ang = (i / 12) * Math.PI * 2 + t * 5;
            const rad = 18 + p * 68;
            ctx.fillStyle = i % 2 === 0 ? '#f97316' : '#facc15';
            ctx.beginPath();
            ctx.arc(targetX + Math.cos(ang) * rad * 0.6, targetY - p * 75 + Math.sin(ang) * 24, 14 * (1 - p * 0.7), 0, Math.PI * 2);
            ctx.fill();
          }
        } else if (cutaway.element === 'ice') {
          // Shattering diamond ice crystals
          ctx.fillStyle = '#7dd3fc';
          for (let i = 0; i < 8; i++) {
            const ang = (i / 8) * Math.PI * 2;
            const dist = 16 + p * 78;
            const x = targetX + Math.cos(ang) * dist;
            const y = targetY + Math.sin(ang) * dist;
            ctx.beginPath();
            ctx.moveTo(x, y - 10);
            ctx.lineTo(x + 7, y);
            ctx.lineTo(x, y + 10);
            ctx.lineTo(x - 7, y);
            ctx.closePath();
            ctx.fill();
          }
        } else if (cutaway.element === 'lightning') {
          // Forked sky-to-ground lightning bolt
          ctx.strokeStyle = '#e879f9';
          ctx.lineWidth = 6;
          ctx.beginPath();
          ctx.moveTo(targetX, 0);
          ctx.lineTo(targetX - 22, 65);
          ctx.lineTo(targetX + 18, 120);
          ctx.lineTo(targetX, targetY + 20);
          ctx.stroke();
          ctx.strokeStyle = '#fef08a';
          ctx.lineWidth = 2.5;
          ctx.stroke();
        } else if (cutaway.element === 'holy') {
          // Expanding radiant heal/blessing rings
          ctx.strokeStyle = '#4ade80';
          ctx.lineWidth = 4;
          ctx.beginPath();
          ctx.ellipse(targetX, targetY + 25 - p * 60, 26 + p * 54, 14 + p * 18, 0, 0, Math.PI * 2);
          ctx.stroke();
        } else if (cutaway.element === 'wind') {
          // Gale streaks
          ctx.strokeStyle = '#7dd3fc';
          ctx.lineWidth = 4;
          for (let i = -2; i <= 2; i++) {
            ctx.beginPath();
            ctx.moveTo(targetX - 90 + p * 120, targetY + i * 18);
            ctx.lineTo(targetX + 40 + p * 120, targetY + i * 18 - 10);
            ctx.stroke();
          }
        }
        ctx.restore();
      }
      raf = requestAnimationFrame(drawVfx);
    };
    raf = requestAnimationFrame(drawVfx);
    return () => cancelAnimationFrame(raf);
  }, [cutaway.id, cutaway.element, cutaway.actorFaction]);

  useEffect(() => {
    setPhase('windup');
    const t1 = window.setTimeout(() => setPhase('lunge'), 180);
    const t2 = window.setTimeout(() => setPhase('impact'), 340);
    const t3 = window.setTimeout(() => setPhase('done'), 940);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === ' ' || e.key === 'Enter' || e.key === 'Escape') {
        e.preventDefault();
        onDismiss();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      window.clearTimeout(t3);
      window.removeEventListener('keydown', onKey);
    };
  }, [cutaway.id, onDismiss]);

  const actorOnRight = cutaway.actorFaction === 'party';

  const getCombatantTransform = (side: 'left' | 'right'): string => {
    const isActor = (side === 'right' && actorOnRight) || (side === 'left' && !actorOnRight);
    const dir = side === 'right' ? -1 : 1; // direction toward center of stage
    if (isActor) {
      if (phase === 'windup') {
        return `translateX(${-dir * 16}px) rotate(${-dir * 5}deg) scaleY(0.95)`;
      }
      if (phase === 'lunge') {
        return `translateX(${dir * 135}px) translateY(-14px) rotate(${dir * 9}deg) scale(1.08)`;
      }
      if (phase === 'impact') {
        return `translateX(${dir * 92}px) translateY(-4px) rotate(${dir * 4}deg) scale(1.04)`;
      }
      return 'none';
    }
    // Target / Defender recoil
    if (phase === 'impact') {
      return `translateX(${-dir * 22}px) rotate(${-dir * 7}deg)`;
    }
    return 'none';
  };

  const renderCombatantVisual = (
    spriteUrl: string | null,
    portraitUrl: string,
    name: string,
    borderColor: string,
    faceLeft: boolean,
    isDamaged: boolean,
    isKo: boolean
  ) => {
    if (spriteUrl) {
      return (
        <div
          style={{
            position: 'relative',
            width: 154,
            height: 154,
            display: 'flex',
            alignItems: 'flex-end',
            justifyContent: 'center',
          }}
        >
          {/* Soft ground shadow beneath standing sprite */}
          <div
            style={{
              position: 'absolute',
              bottom: 6,
              width: 96,
              height: 20,
              borderRadius: '50%',
              background: 'rgba(0, 0, 0, 0.52)',
              filter: 'blur(3px)',
            }}
          />
          <img
            src={spriteUrl}
            alt={name}
            style={{
              width: 152,
              height: 152,
              objectFit: 'contain',
              imageRendering: 'pixelated',
              transform: faceLeft ? 'scaleX(-1)' : 'none',
              opacity: isKo ? 0.28 : 1,
              filter: isDamaged
                ? 'brightness(1.85) drop-shadow(0 0 14px rgba(254,240,138,0.95))'
                : 'drop-shadow(0 8px 12px rgba(0,0,0,0.65))',
              transition: 'opacity 320ms ease, filter 120ms ease',
              position: 'relative',
              zIndex: 1,
            }}
          />
        </div>
      );
    }

    return (
      <img
        src={portraitUrl}
        alt={name}
        style={{
          width: 126,
          height: 126,
          objectFit: 'cover',
          borderRadius: 14,
          border: `3px solid ${borderColor}`,
          opacity: isKo ? 0.35 : 1,
          filter: isDamaged ? 'brightness(1.45)' : 'none',
          boxShadow: '0 10px 26px rgba(0,0,0,0.65)',
        }}
      />
    );
  };

  return (
    <div
      className="modal-backdrop"
      style={{ zIndex: 90, background: 'rgba(2, 6, 23, 0.82)' }}
      onClick={onDismiss}
    >
      <div
        onClick={(e) => {
          e.stopPropagation();
          onDismiss();
        }}
        style={{
          width: 'min(820px, 94vw)',
          borderRadius: 16,
          overflow: 'hidden',
          border: `2px solid ${elem.badge}`,
          boxShadow: `0 24px 64px rgba(0,0,0,0.85), 0 0 36px ${elem.glow}`,
          background: '#0f172a',
          cursor: 'pointer',
        }}
      >
        {/* Painted HD-2D Cutaway Stage */}
        <div
          style={{
            position: 'relative',
            height: 310,
            backgroundImage: `linear-gradient(to bottom, rgba(15,23,42,0.22), rgba(15,23,42,0.75)), url('${cutaway.backdropUrl}')`,
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            display: 'flex',
            alignItems: 'flex-end',
            justifyContent: 'space-between',
            padding: '24px 40px',
            overflow: 'hidden',
          }}
        >
          {/* Skill Banner Top Center */}
          <div
            style={{
              position: 'absolute',
              top: 14,
              left: '50%',
              transform: 'translateX(-50%)',
              background: 'rgba(15, 23, 42, 0.88)',
              border: `1.5px solid ${elem.badge}`,
              borderRadius: 999,
              padding: '6px 18px',
              fontWeight: 800,
              letterSpacing: '0.04em',
              color: '#f8fafc',
              fontSize: '0.95rem',
              whiteSpace: 'nowrap',
            }}
          >
            {elem.icon} {cutaway.actorName} — {cutaway.skillName}!
          </div>

          {/* Elemental Impact Flash + Canvas 2D Spell/Slash VFX */}
          <canvas
            ref={vfxCanvasRef}
            width={820}
            height={310}
            style={{
              position: 'absolute',
              inset: 0,
              width: '100%',
              height: '100%',
              pointerEvents: 'none',
              zIndex: 3,
            }}
          />
          {phase === 'impact' && (
            <div
              style={{
                position: 'absolute',
                inset: 0,
                background: `radial-gradient(circle at ${actorOnRight ? '28%' : '72%'} 55%, ${elem.glow}, transparent 62%)`,
                pointerEvents: 'none',
              }}
            />
          )}

          {/* Left Combatant (Target if Party is acting, Actor if Enemy is acting) */}
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 8,
              transform: getCombatantTransform('left'),
              transition:
                phase === 'lunge'
                  ? 'transform 160ms cubic-bezier(0.16, 1, 0.3, 1)'
                  : 'transform 220ms cubic-bezier(0.2, 0.9, 0.2, 1)',
              zIndex: !actorOnRight ? 3 : 2,
            }}
          >
            {actorOnRight && primaryHit ? (
              <>
                {renderCombatantVisual(
                  targetSpriteUrl,
                  primaryHit.targetPortraitUrl,
                  primaryHit.targetName,
                  primaryHit.healed > 0 ? '#4ade80' : '#ef4444',
                  false,
                  phase === 'impact',
                  (phase === 'impact' || phase === 'done') && primaryHit.ko
                )}
                <div style={{ textAlign: 'center' }}>
                  <strong style={{ color: '#f8fafc', fontSize: '0.95rem' }}>
                    {primaryHit.targetName}
                    {cutaway.hits.length > 1 ? ` (+${cutaway.hits.length - 1})` : ''}
                  </strong>
                  <div
                    style={{
                      width: 130,
                      height: 10,
                      background: '#1e293b',
                      borderRadius: 6,
                      overflow: 'hidden',
                      border: '1px solid rgba(255,255,255,0.2)',
                      marginTop: 4,
                    }}
                  >
                    <div
                      style={{
                        width: `${Math.round(
                          ((phase === 'windup' || phase === 'lunge'
                            ? primaryHit.targetHpBefore
                            : primaryHit.targetHpAfter) /
                            primaryHit.targetMaxHp) *
                            100
                        )}%`,
                        height: '100%',
                        background: primaryHit.healed > 0 ? '#4ade80' : '#ef4444',
                        transition: 'width 420ms ease-out',
                      }}
                    />
                  </div>
                  <small style={{ color: '#cbd5e1' }}>
                    {phase === 'windup' || phase === 'lunge'
                      ? primaryHit.targetHpBefore
                      : primaryHit.targetHpAfter}{' '}
                    / {primaryHit.targetMaxHp} HP
                  </small>
                </div>
              </>
            ) : (
              <>
                {renderCombatantVisual(
                  actorSpriteUrl,
                  cutaway.actorPortraitUrl,
                  cutaway.actorName,
                  cutaway.actorAccentColor,
                  false,
                  false,
                  false
                )}
                <strong style={{ color: '#f8fafc' }}>{cutaway.actorName}</strong>
              </>
            )}
          </div>

          {/* Center Floating Damage / Heal Readout */}
          {(phase === 'impact' || phase === 'done') && primaryHit && (
            <div
              style={{
                alignSelf: 'center',
                textAlign: 'center',
                zIndex: 4,
                background: 'rgba(15, 23, 42, 0.86)',
                border: `2px solid ${primaryHit.healed > 0 ? '#4ade80' : elem.badge}`,
                borderRadius: 12,
                padding: '10px 18px',
              }}
            >
              {primaryHit.damage > 0 && (
                <div style={{ fontSize: '1.8rem', fontWeight: 900, color: '#fef08a' }}>
                  −{primaryHit.damage}
                  {primaryHit.isCrit ? ' CRIT!' : ''}
                  {primaryHit.isDouble ? ' 2×!' : ''}
                </div>
              )}
              {primaryHit.healed > 0 && (
                <div style={{ fontSize: '1.7rem', fontWeight: 900, color: '#4ade80' }}>
                  +{primaryHit.healed} HP
                </div>
              )}
              {primaryHit.statusNote && (
                <div style={{ fontSize: '0.85rem', color: '#93c5fd', fontWeight: 700 }}>
                  {primaryHit.statusNote}
                </div>
              )}
              {primaryHit.ko && (
                <div style={{ fontSize: '0.9rem', fontWeight: 900, color: '#f87171', marginTop: 2 }}>
                  DEFEATED!
                </div>
              )}
              {cutaway.hits.length > 1 && (
                <div style={{ fontSize: '0.78rem', color: '#cbd5e1', marginTop: 4 }}>
                  {cutaway.hits
                    .map((h) =>
                      h.healed > 0
                        ? `${h.targetName} +${h.healed}`
                        : `${h.targetName} −${h.damage}${h.ko ? ' (KO)' : ''}`
                    )
                    .join(' • ')}
                </div>
              )}
              {cutaway.counterHit && (
                <div style={{ fontSize: '0.86rem', color: '#fca5a5', marginTop: 6, fontWeight: 700 }}>
                  Counter! {cutaway.actorName} took −{cutaway.counterHit.damage} dmg
                  {cutaway.counterHit.ko ? ` — ${cutaway.actorName} FELL!` : ''}
                </div>
              )}
            </div>
          )}

          {/* Right Combatant (Actor if Party is acting, Target if Enemy is acting) */}
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 8,
              transform: getCombatantTransform('right'),
              transition:
                phase === 'lunge'
                  ? 'transform 160ms cubic-bezier(0.16, 1, 0.3, 1)'
                  : 'transform 220ms cubic-bezier(0.2, 0.9, 0.2, 1)',
              zIndex: actorOnRight ? 3 : 2,
            }}
          >
            {actorOnRight ? (
              <>
                {renderCombatantVisual(
                  actorSpriteUrl,
                  cutaway.actorPortraitUrl,
                  cutaway.actorName,
                  cutaway.actorAccentColor,
                  true,
                  false,
                  false
                )}
                <div style={{ textAlign: 'center' }}>
                  <strong style={{ color: '#f8fafc', fontSize: '0.95rem' }}>
                    {cutaway.actorName}
                  </strong>
                  <div style={{ fontSize: '0.75rem', color: '#cbd5e1' }}>{cutaway.actorClass}</div>
                </div>
              </>
            ) : primaryHit ? (
              <>
                {renderCombatantVisual(
                  targetSpriteUrl,
                  primaryHit.targetPortraitUrl,
                  primaryHit.targetName,
                  '#60a5fa',
                  true,
                  phase === 'impact',
                  (phase === 'impact' || phase === 'done') && primaryHit.ko
                )}
                <div style={{ textAlign: 'center' }}>
                  <strong style={{ color: '#f8fafc', fontSize: '0.95rem' }}>
                    {primaryHit.targetName}
                  </strong>
                  <div
                    style={{
                      width: 130,
                      height: 10,
                      background: '#1e293b',
                      borderRadius: 6,
                      overflow: 'hidden',
                      border: '1px solid rgba(255,255,255,0.2)',
                      marginTop: 4,
                    }}
                  >
                    <div
                      style={{
                        width: `${Math.round(
                          ((phase === 'windup' || phase === 'lunge'
                            ? primaryHit.targetHpBefore
                            : primaryHit.targetHpAfter) /
                            primaryHit.targetMaxHp) *
                            100
                        )}%`,
                        height: '100%',
                        background: '#4ade80',
                        transition: 'width 420ms ease-out',
                      }}
                    />
                  </div>
                  <small style={{ color: '#cbd5e1' }}>
                    {phase === 'windup' || phase === 'lunge'
                      ? primaryHit.targetHpBefore
                      : primaryHit.targetHpAfter}{' '}
                    / {primaryHit.targetMaxHp} HP
                  </small>
                </div>
              </>
            ) : null}
          </div>
        </div>

        {/* Footer XP & Level-Up Strip */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: 10,
            padding: '12px 20px',
            background: '#0b1220',
            borderTop: '1px solid rgba(255,255,255,0.12)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
            {cutaway.xpGained > 0 && (
              <span
                style={{
                  background: 'rgba(250, 204, 21, 0.16)',
                  border: '1px solid #facc15',
                  color: '#fef08a',
                  borderRadius: 999,
                  padding: '3px 12px',
                  fontWeight: 800,
                  fontSize: '0.85rem',
                }}
              >
                ★ +{cutaway.xpGained} XP
              </span>
            )}
            {cutaway.levelUps.map((lu) => (
              <span
                key={`${lu.heroId}-${lu.newLevel}`}
                style={{
                  background: 'rgba(74, 222, 128, 0.16)',
                  border: '1px solid #4ade80',
                  color: '#bbf7d0',
                  borderRadius: 999,
                  padding: '3px 12px',
                  fontWeight: 800,
                  fontSize: '0.84rem',
                }}
              >
                🎉 {lu.heroName} Lv.{lu.newLevel}! (+{lu.gains.hp} HP, +{lu.gains.atk} ATK, +
                {lu.gains.def} DEF{lu.learnedSkillName ? ` • Learned ${lu.learnedSkillName}!` : ''})
              </span>
            ))}
          </div>
          <button className="btn gold" onClick={onDismiss}>
            Continue ▸
          </button>
        </div>
      </div>
    </div>
  );
}
