import { useEffect, useRef, useState } from 'react';
import { playHeroPowerSfx } from '@/audio/sfx';
import { CHRONICLES_HERO_BOOKS, getHeroClassName } from '@/engine/chronicles/roster';
import type {
  ChroniclesBattleState,
  ChroniclesHeroId,
  ChroniclesRosterMember,
  ChroniclesVictoryXpEntry,
} from '@/engine/chronicles/types';
import { useI18n } from '@/i18n';

interface ChroniclesVictoryModalProps {
  battle: ChroniclesBattleState;
  roster: Record<ChroniclesHeroId, ChroniclesRosterMember>;
  hasVictoryLevelUps: boolean;
  onProceed: () => void;
}

const ANIM_MS = 1450;

export function ChroniclesVictoryModal({
  battle,
  roster,
  hasVictoryLevelUps,
  onProceed,
}: ChroniclesVictoryModalProps) {
  const { t, lang } = useI18n();
  const entries: ChroniclesVictoryXpEntry[] =
    battle.victoryXpSummary && battle.victoryXpSummary.length > 0
      ? battle.victoryXpSummary
      : battle.units
          .filter((u) => u.faction === 'party' && u.heroId)
          .map((u) => {
            const m = roster[u.heroId!];
            return {
              heroId: u.heroId!,
              levelBefore: m.level,
              xpBefore: m.xp,
              xpGained: 0,
              levelAfter: m.level,
              xpAfter: m.xp,
              leveledUp: false,
            };
          });

  const [progress01, setProgress01] = useState(0);
  const levelChimePlayedRef = useRef(false);

  useEffect(() => {
    let raf = 0;
    const started = performance.now();
    const tick = (now: number) => {
      const p = Math.min(1, (now - started) / ANIM_MS);
      // Smooth ease-out cubic
      const eased = 1 - Math.pow(1 - p, 3);
      setProgress01(eased);
      if (
        !levelChimePlayedRef.current &&
        entries.some((e) => e.leveledUp && e.xpBefore + e.xpGained * eased >= 100)
      ) {
        levelChimePlayedRef.current = true;
        playHeroPowerSfx(true);
      }
      if (p < 1) {
        raf = requestAnimationFrame(tick);
      }
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [battle.battleId]);

  const isDone = progress01 >= 0.999;

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === ' ' || e.key === 'Enter') {
        e.preventDefault();
        if (!isDone) {
          setProgress01(1);
        } else {
          onProceed();
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isDone, onProceed]);

  const handlePrimaryClick = () => {
    if (!isDone) {
      setProgress01(1);
    } else {
      onProceed();
    }
  };

  return (
    <div
      className="modal-backdrop"
      style={{ zIndex: 92, background: 'rgba(2, 6, 23, 0.86)', padding: 12 }}
    >
      <div
        style={{
          width: 'min(740px, 96vw)',
          maxHeight: '92dvh',
          overflowY: 'auto',
          borderRadius: 18,
          background: 'linear-gradient(160deg, #1e293b 0%, #0f172a 70%)',
          border: '2.5px solid #facc15',
          boxShadow: '0 24px 64px rgba(0,0,0,0.85), 0 0 42px rgba(250, 204, 21, 0.28)',
          padding: '20px 22px',
          display: 'flex',
          flexDirection: 'column',
          gap: 14,
          color: '#f8fafc',
        }}
      >
        {/* Header */}
        <div style={{ textAlign: 'center' }}>
          <div
            style={{
              display: 'inline-block',
              padding: '4px 18px',
              borderRadius: 999,
              background: 'rgba(250, 204, 21, 0.18)',
              border: '1.5px solid #facc15',
              color: '#fef08a',
              fontWeight: 900,
              letterSpacing: '0.08em',
              fontSize: '0.95rem',
            }}
          >
            ★ {t('chronicles.victoryTitle')} ★
          </div>
          <div style={{ marginTop: 6, fontSize: '1.05rem', fontWeight: 700, color: '#e2e8f0' }}>
            {battle.title}
          </div>
          <div className="muted small" style={{ marginTop: 2 }}>
            {lang === 'es'
              ? `Rondas: ${battle.round} • Experiencia de Victoria otorgada`
              : lang === 'pt'
                ? `Rodadas: ${battle.round} • Experiência de Vitória concedida`
                : `Cleared in Round ${battle.round} • Shared Victory Experience`}
          </div>
          {(battle.totalPooledXpDistributed ?? 0) > 0 && (
            <div
              style={{
                marginTop: 6,
                display: 'inline-block',
                padding: '3px 10px',
                borderRadius: 999,
                background: 'rgba(56, 189, 248, 0.16)',
                border: '1px solid rgba(56, 189, 248, 0.45)',
                color: '#7dd3fc',
                fontSize: '0.74rem',
                fontWeight: 700,
              }}
            >
              ⚡ Shared Catch-Up Pool: +{battle.totalPooledXpDistributed} overflow XP funneled from capped heroes!
            </div>
          )}
        </div>

        {/* Animated Per-Hero XP Grid */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
            gap: 10,
          }}
        >
          {entries.map((entry) => {
            const book = CHRONICLES_HERO_BOOKS[entry.heroId];
            const member = roster[entry.heroId];
            const gainedNow = Math.round(entry.xpGained * progress01);
            const rawTotalXp = entry.xpBefore + entry.xpGained * progress01;
            const levelsCrossed = Math.floor(rawTotalXp / 100);
            const displayLv = Math.min(entry.levelAfter, entry.levelBefore + levelsCrossed);
            const displayXp =
              displayLv >= 60
                ? 0
                : Math.min(99, Math.floor(rawTotalXp % 100));
            const justLeveled = displayLv > entry.levelBefore;

            return (
              <div
                key={entry.heroId}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 10,
                  padding: '9px 11px',
                  borderRadius: 12,
                  background: justLeveled
                    ? 'linear-gradient(135deg, rgba(250, 204, 21, 0.16), rgba(15, 23, 42, 0.9))'
                    : 'rgba(15, 23, 42, 0.78)',
                  border: justLeveled
                    ? '1.5px solid #facc15'
                    : '1px solid rgba(148, 163, 184, 0.25)',
                  transition: 'border-color 200ms ease, background 200ms ease',
                }}
              >
                <img
                  src={book.portraitUrl}
                  alt={book.name}
                  style={{
                    width: 48,
                    height: 48,
                    borderRadius: 10,
                    objectFit: 'cover',
                    border: `2px solid ${justLeveled ? '#facc15' : book.accentColor}`,
                    flexShrink: 0,
                  }}
                />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      gap: 6,
                    }}
                  >
                    <strong style={{ fontSize: '0.9rem', color: justLeveled ? '#fef08a' : '#f8fafc' }}>
                      {book.name}
                      {entry.benched && (
                        <span style={{ fontSize: '0.68rem', color: '#94a3b8', fontWeight: 600, marginLeft: 5 }}>
                          (Bench)
                        </span>
                      )}
                    </strong>
                    <span
                      style={{
                        fontSize: '0.76rem',
                        fontWeight: 800,
                        color: justLeveled ? '#facc15' : '#94a3b8',
                      }}
                    >
                      Lv.{displayLv}
                      {justLeveled ? ' ★ UP!' : ''}
                    </span>
                  </div>
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      fontSize: '0.72rem',
                      color: '#94a3b8',
                      marginTop: 1,
                    }}
                  >
                    <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {getHeroClassName(book, member)}
                    </span>
                    <span
                      style={{
                        color: entry.catchUpSurge ? '#38bdf8' : entry.xpGained > 0 ? '#4ade80' : '#64748b',
                        fontWeight: 800,
                        flexShrink: 0,
                      }}
                    >
                      {entry.xpGained > 0
                        ? `+${gainedNow} XP${entry.catchUpSurge ? ' ⚡' : ''}`
                        : 'CAP'}
                    </span>
                  </div>
                  {/* Animated XP Bar */}
                  <div
                    style={{
                      marginTop: 5,
                      height: 8,
                      borderRadius: 999,
                      background: 'rgba(15, 23, 42, 0.95)',
                      border: '1px solid rgba(148, 163, 184, 0.3)',
                      overflow: 'hidden',
                    }}
                  >
                    <div
                      style={{
                        width: `${displayXp}%`,
                        height: '100%',
                        borderRadius: 999,
                        background: justLeveled
                          ? 'linear-gradient(90deg, #f59e0b, #fef08a)'
                          : 'linear-gradient(90deg, #2563eb, #38bdf8)',
                        boxShadow: justLeveled ? '0 0 10px rgba(250, 204, 21, 0.7)' : 'none',
                      }}
                    />
                  </div>
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'flex-end',
                      fontSize: '0.68rem',
                      color: '#cbd5e1',
                      marginTop: 2,
                    }}
                  >
                    {displayXp} / 100 XP
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Footer CTA */}
        <div style={{ display: 'flex', justifyContent: 'center', marginTop: 4 }}>
          <button className="btn gold" style={{ minWidth: 210 }} onClick={handlePrimaryClick}>
            {!isDone
              ? `⏭ ${lang === 'es' ? 'Saltar' : lang === 'pt' ? 'Pular' : 'Skip Tally'}`
              : hasVictoryLevelUps
                ? `★ ${t('chronicles.cutawayContinue')}`
                : `⛺ ${t('chronicles.returnToCamp')}`}
          </button>
        </div>
      </div>
    </div>
  );
}
