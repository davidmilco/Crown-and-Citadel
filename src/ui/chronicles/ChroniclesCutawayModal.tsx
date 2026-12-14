import { useEffect, useRef, useState } from 'react';
import type { ChroniclesCutawayEvent, SkillElement } from '@/engine/chronicles/types';
import { useI18n } from '@/i18n';
import { getChroniclesCutawaySpriteUrl } from '@/ui/chronicles/chroniclesSprites';

interface ChroniclesCutawayModalProps {
  cutaway: ChroniclesCutawayEvent;
  onDismiss: () => void;
}

type CutawayBeat =
  | 'windup'
  | 'lunge1'
  | 'impact1'
  | 'reset2'
  | 'lunge2'
  | 'impact2'
  | 'counterWindup'
  | 'counterLunge'
  | 'counterImpact'
  | 'done';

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
  const { t } = useI18n();
  const [hitIndex, setHitIndex] = useState(0);
  const [beat, setBeat] = useState<CutawayBeat>('windup');
  const vfxCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const elem = ELEMENT_COLORS[cutaway.element];
  const totalHits = cutaway.hits.length;
  const activeHit = cutaway.hits[Math.min(hitIndex, Math.max(0, totalHits - 1))];
  const isSelfTarget = Boolean(activeHit && activeHit.targetId === cutaway.actorId);
  const hasDouble = Boolean(!isSelfTarget && totalHits === 1 && activeHit?.isDouble);
  const hasCounter = Boolean(!isSelfTarget && hitIndex === totalHits - 1 && cutaway.counterHit);

  const actorSpriteUrl = getChroniclesCutawaySpriteUrl(cutaway.actorId, cutaway.actorSpriteKey);
  const targetSpriteUrl = activeHit
    ? getChroniclesCutawaySpriteUrl(activeHit.targetId, activeHit.targetSpriteKey)
    : null;

  const actorOnRight = cutaway.actorFaction === 'party';

  // Reset to first target whenever a new cutaway starts
  useEffect(() => {
    setHitIndex(0);
  }, [cutaway.id]);

  // Build exact beat timestamps (in ms) for the current target so Canvas VFX and puppet transforms stay synced
  const doubleStartMs = 680;
  const counterStartMs = hasDouble ? 1320 : 720;
  const nextHitMs = 820;
  const doneMs = hasCounter ? counterStartMs + 640 : hasDouble ? 1320 : 880;

  // Dynamic multi-beat & multi-target AoE choreography scheduler
  useEffect(() => {
    setBeat('windup');
    const timers: number[] = [];
    const schedule = (ms: number, fn: () => void) => {
      timers.push(window.setTimeout(fn, ms));
    };

    // Beat 1: Primary Strike / Spell / Heal / Buff on current target
    schedule(hitIndex === 0 ? 170 : 90, () => setBeat('lunge1'));
    schedule(hitIndex === 0 ? 330 : 220, () => setBeat('impact1'));

    // Multi-target AoE: advance smoothly to the next affected unit!
    if (hitIndex < totalHits - 1) {
      schedule(nextHitMs, () => setHitIndex((i) => i + 1));
    } else {
      // Beat 2: Double Attack (attacker actually lunges a second time!)
      if (hasDouble) {
        schedule(doubleStartMs, () => setBeat('reset2'));
        schedule(doubleStartMs + 140, () => setBeat('lunge2'));
        schedule(doubleStartMs + 300, () => setBeat('impact2'));
      }

      // Beat 3: Counter-Attack (defender actually winds up & lunges back!)
      if (hasCounter) {
        schedule(counterStartMs, () => setBeat('counterWindup'));
        schedule(counterStartMs + 160, () => setBeat('counterLunge'));
        schedule(counterStartMs + 320, () => setBeat('counterImpact'));
      }

      schedule(doneMs, () => setBeat('done'));
    }

    const onKey = (e: KeyboardEvent) => {
      if (e.key === ' ' || e.key === 'Enter' || e.key === 'Escape') {
        e.preventDefault();
        onDismiss();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => {
      timers.forEach((id) => window.clearTimeout(id));
      window.removeEventListener('keydown', onKey);
    };
  }, [
    cutaway.id,
    hitIndex,
    totalHits,
    hasDouble,
    hasCounter,
    doubleStartMs,
    counterStartMs,
    nextHitMs,
    doneMs,
    onDismiss,
  ]);

  // Real-time Canvas 2D Spell & Slash VFX layer (supports Beat 1, Double Strike, and Counter Slash!)
  useEffect(() => {
    const canvas = vfxCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    let raf = 0;
    const started = performance.now();
    const targetX = isSelfTarget ? 410 : actorOnRight ? 185 : 635;
    const actorX = isSelfTarget ? 410 : actorOnRight ? 635 : 185;
    const stageY = 175;

    const drawElementBurst = (
      cx: number,
      cy: number,
      p: number,
      tSec: number,
      element: SkillElement,
      reverseArc = false
    ) => {
      const alpha = Math.max(0, 1 - p);
      ctx.save();
      ctx.globalAlpha = alpha;

      if (element === 'physical') {
        ctx.strokeStyle = reverseArc ? '#fca5a5' : '#fef08a';
        ctx.lineWidth = 8 * (1 - p * 0.55);
        ctx.lineCap = 'round';
        ctx.beginPath();
        if (reverseArc) {
          ctx.arc(
            cx,
            cy,
            64,
            Math.PI * 0.25,
            Math.PI * 0.25 - Math.PI * 1.15 * Math.min(1, p * 2.2),
            true
          );
        } else {
          ctx.arc(
            cx,
            cy,
            64,
            -Math.PI * 0.75,
            -Math.PI * 0.75 + Math.PI * 1.15 * Math.min(1, p * 2.2)
          );
        }
        ctx.stroke();
      } else if (element === 'fire') {
        for (let i = 0; i < 12; i++) {
          const ang = (i / 12) * Math.PI * 2 + tSec * 5;
          const rad = 18 + p * 68;
          ctx.fillStyle = i % 2 === 0 ? '#f97316' : '#facc15';
          ctx.beginPath();
          ctx.arc(
            cx + Math.cos(ang) * rad * 0.6,
            cy - p * 75 + Math.sin(ang) * 24,
            14 * (1 - p * 0.7),
            0,
            Math.PI * 2
          );
          ctx.fill();
        }
      } else if (element === 'ice') {
        ctx.fillStyle = '#7dd3fc';
        for (let i = 0; i < 8; i++) {
          const ang = (i / 8) * Math.PI * 2;
          const dist = 16 + p * 78;
          const x = cx + Math.cos(ang) * dist;
          const y = cy + Math.sin(ang) * dist;
          ctx.beginPath();
          ctx.moveTo(x, y - 10);
          ctx.lineTo(x + 7, y);
          ctx.lineTo(x, y + 10);
          ctx.lineTo(x - 7, y);
          ctx.closePath();
          ctx.fill();
        }
      } else if (element === 'lightning') {
        ctx.strokeStyle = '#e879f9';
        ctx.lineWidth = 6;
        ctx.beginPath();
        ctx.moveTo(cx, 0);
        ctx.lineTo(cx - 22, 65);
        ctx.lineTo(cx + 18, 120);
        ctx.lineTo(cx, cy + 20);
        ctx.stroke();
        ctx.strokeStyle = '#fef08a';
        ctx.lineWidth = 2.5;
        ctx.stroke();
      } else if (element === 'holy') {
        ctx.strokeStyle = '#4ade80';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.ellipse(cx, cy + 25 - p * 60, 26 + p * 54, 14 + p * 18, 0, 0, Math.PI * 2);
        ctx.stroke();
      } else if (element === 'wind') {
        ctx.strokeStyle = '#7dd3fc';
        ctx.lineWidth = 4;
        for (let i = -2; i <= 2; i++) {
          ctx.beginPath();
          ctx.moveTo(cx - 90 + p * 120, cy + i * 18);
          ctx.lineTo(cx + 40 + p * 120, cy + i * 18 - 10);
          ctx.stroke();
        }
      }
      ctx.restore();
    };

    const drawVfx = (now: number) => {
      const elapsedMs = now - started;
      const tSec = elapsedMs / 1000;
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Beat 1 VFX (fires fresh for EVERY AoE target!)
      const b1Start = hitIndex === 0 ? 260 : 160;
      if (elapsedMs >= b1Start && elapsedMs <= b1Start + 580) {
        drawElementBurst(targetX, stageY, (elapsedMs - b1Start) / 580, tSec, cutaway.element, false);
      }

      // Beat 2 Double-Attack Slash VFX
      const dStart = doubleStartMs + 240;
      if (hasDouble && elapsedMs >= dStart && elapsedMs <= dStart + 520) {
        drawElementBurst(targetX, stageY, (elapsedMs - dStart) / 520, tSec, cutaway.element, true);
      }

      // Beat 3 Counter-Attack Slash VFX over the original attacker!
      const cStart = counterStartMs + 260;
      if (hasCounter && elapsedMs >= cStart && elapsedMs <= cStart + 520) {
        drawElementBurst(actorX, stageY, (elapsedMs - cStart) / 520, tSec, 'physical', true);
      }

      raf = requestAnimationFrame(drawVfx);
    };
    raf = requestAnimationFrame(drawVfx);
    return () => cancelAnimationFrame(raf);
  }, [
    cutaway.id,
    hitIndex,
    cutaway.element,
    isSelfTarget,
    actorOnRight,
    hasDouble,
    hasCounter,
    doubleStartMs,
    counterStartMs,
  ]);

  const getCombatantTransform = (side: 'left' | 'right'): string => {
    const isActor = (side === 'right' && actorOnRight) || (side === 'left' && !actorOnRight);
    const dir = side === 'right' ? -1 : 1; // direction toward center of stage

    if (isActor) {
      if (beat === 'windup') return `translateX(${-dir * 16}px) rotate(${-dir * 5}deg) scaleY(0.95)`;
      if (beat === 'lunge1' || beat === 'lunge2') {
        return `translateX(${dir * 135}px) translateY(-14px) rotate(${dir * 9}deg) scale(1.08)`;
      }
      if (beat === 'impact1' || beat === 'impact2') {
        return `translateX(${dir * 92}px) translateY(-4px) rotate(${dir * 4}deg) scale(1.04)`;
      }
      if (beat === 'reset2') return `translateX(${dir * 18}px) rotate(${-dir * 4}deg)`;
      // Recoil when hit by counter-attack!
      if (beat === 'counterImpact') {
        return `translateX(${-dir * 24}px) rotate(${-dir * 8}deg)`;
      }
      return 'none';
    }

    // Defender animations (recoil on hits 1 & 2, AND real lunge on counter-attack!)
    if (beat === 'impact1' || beat === 'impact2') {
      return `translateX(${-dir * 22}px) rotate(${-dir * 7}deg)`;
    }
    if (beat === 'counterWindup') {
      return `translateX(${-dir * 16}px) rotate(${-dir * 6}deg) scaleY(0.94)`;
    }
    if (beat === 'counterLunge') {
      return `translateX(${dir * 135}px) translateY(-14px) rotate(${dir * 9}deg) scale(1.08)`;
    }
    if (beat === 'counterImpact') {
      return `translateX(${dir * 92}px) translateY(-4px) rotate(${dir * 4}deg) scale(1.04)`;
    }
    return 'none';
  };

  const renderCombatantVisual = (
    spriteUrl: string | null,
    portraitUrl: string,
    name: string,
    borderColor: string,
    faceLeft: boolean,
    isFlashing: boolean,
    isKo: boolean
  ) => {
    if (spriteUrl) {
      return (
        <div
          style={{
            position: 'relative',
            width: 'clamp(96px, 22vw, 154px)',
            height: 'clamp(96px, 22vw, 154px)',
            display: 'flex',
            alignItems: 'flex-end',
            justifyContent: 'center',
          }}
        >
          <div
            style={{
              position: 'absolute',
              bottom: 6,
              width: '62%',
              height: 16,
              borderRadius: '50%',
              background: 'rgba(0, 0, 0, 0.52)',
              filter: 'blur(3px)',
            }}
          />
          <img
            src={spriteUrl}
            alt={name}
            style={{
              width: '100%',
              height: '100%',
              objectFit: 'contain',
              imageRendering: 'pixelated',
              transform: faceLeft ? 'scaleX(-1)' : 'none',
              opacity: isKo ? 0.28 : 1,
              filter: isFlashing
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
          filter: isFlashing ? 'brightness(1.45)' : 'none',
          boxShadow: '0 10px 26px rgba(0,0,0,0.65)',
        }}
      />
    );
  };

  // Compute live target HP across Hit 1 & Double-Strike Hit 2
  const getDisplayedTargetHp = (): number => {
    if (!activeHit) return 0;
    if (beat === 'windup' || beat === 'lunge1') return activeHit.targetHpBefore;
    if (hasDouble && (beat === 'impact1' || beat === 'reset2' || beat === 'lunge2')) {
      return Math.round((activeHit.targetHpBefore + activeHit.targetHpAfter) / 2);
    }
    return activeHit.targetHpAfter;
  };

  const targetHasTakenFinalHit =
    beat === 'done' ||
    beat === 'counterWindup' ||
    beat === 'counterLunge' ||
    beat === 'counterImpact' ||
    (!hasDouble && beat === 'impact1') ||
    (hasDouble && beat === 'impact2');

  const actorHasTakenCounter = beat === 'counterImpact' || beat === 'done';
  const showReadout = beat !== 'windup' && beat !== 'lunge1';
  const isCounterPhase =
    beat === 'counterWindup' || beat === 'counterLunge' || beat === 'counterImpact';

  return (
    <div
      className="modal-backdrop"
      style={{ zIndex: 90, background: 'rgba(2, 6, 23, 0.82)', padding: '10px 8px' }}
      onClick={onDismiss}
    >
      <div
        onClick={(e) => {
          e.stopPropagation();
          onDismiss();
        }}
        style={{
          width: 'min(820px, 96vw)',
          maxHeight: '92dvh',
          display: 'flex',
          flexDirection: 'column',
          borderRadius: 16,
          overflow: 'hidden',
          border: `2px solid ${elem.badge}`,
          boxShadow: `0 24px 64px rgba(0,0,0,0.85), 0 0 36px ${elem.glow}`,
          background: '#0f172a',
          cursor: 'pointer',
        }}
      >
        {/* Painted HD-2D Cutaway Stage (fluid height so Continue is NEVER pushed off-screen on mobile!) */}
        <div
          style={{
            position: 'relative',
            height: 'clamp(195px, 40dvh, 310px)',
            flexShrink: 0,
            backgroundImage: `linear-gradient(to bottom, rgba(15,23,42,0.22), rgba(15,23,42,0.75)), url('${cutaway.backdropUrl}')`,
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            display: 'flex',
            alignItems: 'flex-end',
            justifyContent: isSelfTarget ? 'center' : 'space-between',
            padding: '16px clamp(12px, 4vw, 40px)',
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
              border: `1.5px solid ${isCounterPhase ? '#f87171' : elem.badge}`,
              borderRadius: 999,
              padding: '6px 18px',
              fontWeight: 800,
              letterSpacing: '0.04em',
              color: '#f8fafc',
              fontSize: '0.95rem',
              whiteSpace: 'nowrap',
              zIndex: 5,
            }}
          >
            {isCounterPhase && activeHit
              ? `⚔ ${t('chronicles.cutawayCounterBanner', { name: activeHit.targetName })}`
              : `${elem.icon} ${cutaway.actorName} — ${cutaway.skillName}!${
                  totalHits > 1 ? ` (${hitIndex + 1}/${totalHits})` : ''
                }`}
          </div>

          {/* Canvas 2D Spell / Slash / Double / Counter VFX */}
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
              zIndex: 4,
            }}
          />

          {/* Radial Impact Flash */}
          {(beat === 'impact1' || beat === 'impact2' || beat === 'counterImpact') && (
            <div
              style={{
                position: 'absolute',
                inset: 0,
                background: `radial-gradient(circle at ${
                  isSelfTarget
                    ? '50%'
                    : beat === 'counterImpact'
                      ? actorOnRight
                        ? '72%'
                        : '28%'
                      : actorOnRight
                        ? '28%'
                        : '72%'
                } 55%, ${beat === 'counterImpact' ? 'rgba(239, 68, 68, 0.45)' : elem.glow}, transparent 62%)`,
                pointerEvents: 'none',
              }}
            />
          )}

          {/* SELF-TARGET MODE (e.g., Sera healing herself — centered single hero, NO duplicate!) */}
          {isSelfTarget && activeHit ? (
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 28,
                zIndex: 3,
              }}
            >
              <div
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: 8,
                  transform:
                    beat === 'lunge1' || beat === 'impact1'
                      ? 'translateY(-10px) scale(1.06)'
                      : 'none',
                  transition: 'transform 220ms ease-out',
                }}
              >
                {renderCombatantVisual(
                  actorSpriteUrl,
                  cutaway.actorPortraitUrl,
                  cutaway.actorName,
                  '#4ade80',
                  false,
                  beat === 'impact1',
                  false
                )}
                <div style={{ textAlign: 'center' }}>
                  <strong style={{ color: '#f8fafc', fontSize: '0.98rem' }}>
                    {cutaway.actorName}
                  </strong>
                  <div
                    style={{
                      width: 140,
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
                          (getDisplayedTargetHp() / activeHit.targetMaxHp) * 100
                        )}%`,
                        height: '100%',
                        background: '#4ade80',
                        transition: 'width 420ms ease-out',
                      }}
                    />
                  </div>
                  <small style={{ color: '#cbd5e1' }}>
                    {getDisplayedTargetHp()} / {activeHit.targetMaxHp} HP
                  </small>
                </div>
              </div>

              {showReadout && (
                <div
                  style={{
                    background: 'rgba(15, 23, 42, 0.88)',
                    border: '2px solid #4ade80',
                    borderRadius: 12,
                    padding: '10px 18px',
                    textAlign: 'center',
                  }}
                >
                  {activeHit.healed > 0 && (
                    <div style={{ fontSize: '1.7rem', fontWeight: 900, color: '#4ade80' }}>
                      +{activeHit.healed} HP
                    </div>
                  )}
                  {activeHit.statusNote && (
                    <div style={{ fontSize: '0.9rem', color: '#93c5fd', fontWeight: 700 }}>
                      {activeHit.statusNote}
                    </div>
                  )}
                </div>
              )}
            </div>
          ) : (
            <>
              {/* LEFT COMBATANT (Target if Party is acting, Actor if Enemy is acting) */}
              <div
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: 8,
                  transform: getCombatantTransform('left'),
                  transition:
                    beat === 'lunge1' || beat === 'lunge2' || beat === 'counterLunge'
                      ? 'transform 160ms cubic-bezier(0.16, 1, 0.3, 1)'
                      : 'transform 220ms cubic-bezier(0.2, 0.9, 0.2, 1)',
                  zIndex: (!actorOnRight && !isCounterPhase) || (actorOnRight && isCounterPhase) ? 3 : 2,
                }}
              >
                {actorOnRight && activeHit ? (
                  <>
                    {renderCombatantVisual(
                      targetSpriteUrl,
                      activeHit.targetPortraitUrl,
                      activeHit.targetName,
                      activeHit.healed > 0 ? '#4ade80' : '#ef4444',
                      activeHit.targetSpriteKey?.startsWith('enemy_') ?? true,
                      beat === 'impact1' || beat === 'impact2',
                      targetHasTakenFinalHit && activeHit.ko
                    )}
                    <div style={{ textAlign: 'center' }}>
                      <strong style={{ color: '#f8fafc', fontSize: '0.95rem' }}>
                        {activeHit.targetName}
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
                              (getDisplayedTargetHp() / activeHit.targetMaxHp) * 100
                            )}%`,
                            height: '100%',
                            background:
                              activeHit.healed > 0 || !activeHit.targetSpriteKey?.startsWith('enemy_')
                                ? '#4ade80'
                                : '#ef4444',
                            transition: 'width 320ms ease-out',
                          }}
                        />
                      </div>
                      <small style={{ color: '#cbd5e1' }}>
                        {getDisplayedTargetHp()} / {activeHit.targetMaxHp} HP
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
                      cutaway.actorSpriteKey?.startsWith('enemy_') ?? true,
                      beat === 'counterImpact',
                      Boolean(actorHasTakenCounter && cutaway.counterHit?.ko)
                    )}
                    <div style={{ textAlign: 'center' }}>
                      <strong style={{ color: '#f8fafc' }}>{cutaway.actorName}</strong>
                      {cutaway.counterHit && (
                        <>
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
                                  ((actorHasTakenCounter
                                    ? cutaway.counterHit.actorHpAfter
                                    : cutaway.counterHit.actorHpBefore) /
                                    cutaway.counterHit.actorMaxHp) *
                                    100
                                )}%`,
                                height: '100%',
                                background: '#ef4444',
                                transition: 'width 320ms ease-out',
                              }}
                            />
                          </div>
                          <small style={{ color: '#cbd5e1' }}>
                            {actorHasTakenCounter
                              ? cutaway.counterHit.actorHpAfter
                              : cutaway.counterHit.actorHpBefore}{' '}
                            / {cutaway.counterHit.actorMaxHp} HP
                          </small>
                        </>
                      )}
                    </div>
                  </>
                )}
              </div>

              {/* CENTER FLOATING DAMAGE / HEAL / DOUBLE / COUNTER READOUT */}
              {showReadout && activeHit && (
                <div
                  style={{
                    alignSelf: 'center',
                    textAlign: 'center',
                    zIndex: 5,
                    background: 'rgba(15, 23, 42, 0.88)',
                    border: `2px solid ${
                      isCounterPhase
                        ? '#f87171'
                        : activeHit.healed > 0
                          ? '#4ade80'
                          : elem.badge
                    }`,
                    borderRadius: 12,
                    padding: '10px 18px',
                  }}
                >
                  {activeHit.damage > 0 && (
                    <div style={{ fontSize: '1.75rem', fontWeight: 900, color: '#fef08a' }}>
                      −{activeHit.damage}
                      {activeHit.isCrit ? ' CRIT!' : ''}
                      {activeHit.isDouble &&
                      (beat === 'lunge2' || beat === 'impact2' || isCounterPhase || beat === 'done')
                        ? ' 2×!'
                        : ''}
                    </div>
                  )}
                  {activeHit.healed > 0 && (
                    <div style={{ fontSize: '1.7rem', fontWeight: 900, color: '#4ade80' }}>
                      +{activeHit.healed} HP
                    </div>
                  )}
                  {activeHit.statusNote && (
                    <div style={{ fontSize: '0.85rem', color: '#93c5fd', fontWeight: 700 }}>
                      {activeHit.statusNote}
                    </div>
                  )}
                  {targetHasTakenFinalHit && activeHit.ko && (
                    <div
                      style={{
                        fontSize: '0.9rem',
                        fontWeight: 900,
                        color: '#f87171',
                        marginTop: 2,
                      }}
                    >
                      {t('chronicles.cutawayDefeated')}
                    </div>
                  )}
                  {cutaway.counterHit && actorHasTakenCounter && (
                    <div
                      style={{
                        fontSize: '0.9rem',
                        color: '#fca5a5',
                        marginTop: 6,
                        fontWeight: 800,
                      }}
                    >
                      ⚔{' '}
                      {t('chronicles.cutawayCounterHit', {
                        name: cutaway.actorName,
                        dmg: cutaway.counterHit.damage,
                      })}
                      {cutaway.counterHit.ko
                        ? t('chronicles.cutawayFell', { name: cutaway.actorName })
                        : ''}
                    </div>
                  )}
                </div>
              )}

              {/* RIGHT COMBATANT (Actor if Party is acting, Target if Enemy is acting) */}
              <div
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: 8,
                  transform: getCombatantTransform('right'),
                  transition:
                    beat === 'lunge1' || beat === 'lunge2' || beat === 'counterLunge'
                      ? 'transform 160ms cubic-bezier(0.16, 1, 0.3, 1)'
                      : 'transform 220ms cubic-bezier(0.2, 0.9, 0.2, 1)',
                  zIndex: (actorOnRight && !isCounterPhase) || (!actorOnRight && isCounterPhase) ? 3 : 2,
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
                      beat === 'counterImpact',
                      Boolean(actorHasTakenCounter && cutaway.counterHit?.ko)
                    )}
                    <div style={{ textAlign: 'center' }}>
                      <strong style={{ color: '#f8fafc', fontSize: '0.95rem' }}>
                        {cutaway.actorName}
                      </strong>
                      <div style={{ fontSize: '0.75rem', color: '#cbd5e1' }}>
                        {cutaway.actorClass}
                      </div>
                      {cutaway.counterHit && (
                        <>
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
                                  ((actorHasTakenCounter
                                    ? cutaway.counterHit.actorHpAfter
                                    : cutaway.counterHit.actorHpBefore) /
                                    cutaway.counterHit.actorMaxHp) *
                                    100
                                )}%`,
                                height: '100%',
                                background: '#4ade80',
                                transition: 'width 320ms ease-out',
                              }}
                            />
                          </div>
                          <small style={{ color: '#cbd5e1' }}>
                            {actorHasTakenCounter
                              ? cutaway.counterHit.actorHpAfter
                              : cutaway.counterHit.actorHpBefore}{' '}
                            / {cutaway.counterHit.actorMaxHp} HP
                          </small>
                        </>
                      )}
                    </div>
                  </>
                ) : activeHit ? (
                  <>
                    {renderCombatantVisual(
                      targetSpriteUrl,
                      activeHit.targetPortraitUrl,
                      activeHit.targetName,
                      '#60a5fa',
                      true,
                      beat === 'impact1' || beat === 'impact2',
                      targetHasTakenFinalHit && activeHit.ko
                    )}
                    <div style={{ textAlign: 'center' }}>
                      <strong style={{ color: '#f8fafc', fontSize: '0.95rem' }}>
                        {activeHit.targetName}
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
                              (getDisplayedTargetHp() / activeHit.targetMaxHp) * 100
                            )}%`,
                            height: '100%',
                            background: '#4ade80',
                            transition: 'width 320ms ease-out',
                          }}
                        />
                      </div>
                      <small style={{ color: '#cbd5e1' }}>
                        {getDisplayedTargetHp()} / {activeHit.targetMaxHp} HP
                      </small>
                    </div>
                  </>
                ) : null}
              </div>
            </>
          )}
        </div>

        {/* Footer XP & Level-Up Strip (always visible & scrollable if many level-ups on mobile) */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: 8,
            padding: '10px 16px',
            background: '#0b1220',
            borderTop: '1px solid rgba(255,255,255,0.12)',
            overflowY: 'auto',
            flexShrink: 0,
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
                {lu.gains.def} DEF
                {lu.learnedSkillName
                  ? t('chronicles.cutawayLearned', { skill: lu.learnedSkillName })
                  : ''}
                )
              </span>
            ))}
          </div>
          <button className="btn gold" onClick={onDismiss}>
            {t('chronicles.cutawayContinue')}
          </button>
        </div>
      </div>
    </div>
  );
}
