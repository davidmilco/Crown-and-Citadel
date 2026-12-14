import { useEffect } from 'react';
import { playHeroPowerSfx } from '@/audio/sfx';
import { CHRONICLES_HERO_BOOKS, CHRONICLES_SKILLS } from '@/engine/chronicles/roster';
import type { ChroniclesLevelUpEvent, ChroniclesRosterMember } from '@/engine/chronicles/types';
import { useI18n } from '@/i18n';
import {
  getLocalizedChroniclesHeroMeta,
  getLocalizedChroniclesSkill,
} from '@/i18n/chroniclesLocale';

interface ChroniclesLevelUpModalProps {
  event: ChroniclesLevelUpEvent;
  member?: ChroniclesRosterMember;
  remainingCount: number;
  onAcknowledge: () => void;
}

export function ChroniclesLevelUpModal({
  event,
  member,
  remainingCount,
  onAcknowledge,
}: ChroniclesLevelUpModalProps) {
  const { t, lang } = useI18n();
  const book = CHRONICLES_HERO_BOOKS[event.heroId];
  const heroMeta = getLocalizedChroniclesHeroMeta(event.heroId, book, lang);
  const rawSkill = event.learnedSkillId ? CHRONICLES_SKILLS[event.learnedSkillId] : undefined;
  const learnedSkill = rawSkill ? getLocalizedChroniclesSkill(rawSkill, lang) : undefined;

  useEffect(() => {
    playHeroPowerSfx(true);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === ' ' || e.key === 'Enter') {
        e.preventDefault();
        onAcknowledge();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [event.heroId, event.newLevel, onAcknowledge]);

  const statRows: Array<{ label: string; value?: number; gain: number }> = [
    { label: 'HP', value: member?.maxHp, gain: event.gains.hp },
    { label: 'MP', value: member?.maxMp, gain: event.gains.mp },
    { label: 'ATK', value: member?.atk, gain: event.gains.atk },
    { label: 'DEF', value: member?.def, gain: event.gains.def },
    { label: 'AGI', value: member?.agi, gain: event.gains.agi },
  ];

  return (
    <div
      className="modal-backdrop"
      style={{ zIndex: 94, background: 'rgba(2, 6, 23, 0.86)', padding: 12 }}
    >
      <div
        style={{
          width: 'min(480px, 95vw)',
          maxHeight: '92dvh',
          overflowY: 'auto',
          borderRadius: 18,
          background: 'linear-gradient(160deg, #1e293b 0%, #0f172a 65%)',
          border: '2.5px solid #facc15',
          boxShadow: '0 24px 64px rgba(0,0,0,0.85), 0 0 42px rgba(250, 204, 21, 0.35)',
          padding: '20px 22px',
          display: 'flex',
          flexDirection: 'column',
          gap: 14,
          color: '#f8fafc',
        }}
      >
        {/* Golden Header Banner */}
        <div style={{ textAlign: 'center' }}>
          <div
            style={{
              display: 'inline-block',
              padding: '4px 16px',
              borderRadius: 999,
              background: 'rgba(250, 204, 21, 0.2)',
              border: '1.5px solid #facc15',
              color: '#fef08a',
              fontWeight: 900,
              letterSpacing: '0.1em',
              fontSize: '0.9rem',
            }}
          >
            ★ {t('chronicles.levelUpBanner')} ★
          </div>
        </div>

        {/* Hero Portrait + Standing 16-Bit Sprite + Level Transition */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 16,
            padding: '8px 12px',
            borderRadius: 12,
            background: 'rgba(15, 23, 42, 0.65)',
            border: '1px solid rgba(250, 204, 21, 0.3)',
          }}
        >
          <img
            src={book.portraitUrl}
            alt={book.name}
            style={{
              width: 74,
              height: 74,
              borderRadius: 12,
              objectFit: 'cover',
              border: `2.5px solid ${book.accentColor}`,
              flexShrink: 0,
            }}
          />
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: '1.2rem', fontWeight: 900, color: '#fde047' }}>
              {book.name}
            </div>
            <div className="muted small">
              {member?.promoted ? heroMeta.promotedClass : heroMeta.baseClass}
            </div>
            <div style={{ marginTop: 4, fontSize: '1.05rem', fontWeight: 800, color: '#4ade80' }}>
              Lv.{event.newLevel - 1} → Lv.{event.newLevel}
            </div>
          </div>
          <img
            src={`./chronicles/sprites/${event.heroId}.png`}
            alt={book.name}
            style={{
              width: 72,
              height: 72,
              objectFit: 'contain',
              imageRendering: 'pixelated',
              filter: 'drop-shadow(0 0 10px rgba(250, 204, 21, 0.55))',
              flexShrink: 0,
            }}
          />
        </div>

        {/* Stat Gains Grid */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(5, 1fr)',
            gap: 8,
            textAlign: 'center',
          }}
        >
          {statRows.map((s) => (
            <div
              key={s.label}
              style={{
                padding: '10px 4px',
                borderRadius: 10,
                background:
                  s.gain > 0 ? 'rgba(34, 197, 94, 0.14)' : 'rgba(148, 163, 184, 0.08)',
                border:
                  s.gain > 0
                    ? '1.5px solid rgba(74, 222, 128, 0.55)'
                    : '1px solid rgba(148, 163, 184, 0.2)',
              }}
            >
              <div style={{ fontSize: '0.72rem', color: '#94a3b8', fontWeight: 700 }}>
                {s.label}
              </div>
              <div style={{ fontSize: '1.08rem', fontWeight: 900, marginTop: 2 }}>
                {s.value ?? '—'}
              </div>
              <div
                style={{
                  fontSize: '0.84rem',
                  fontWeight: 900,
                  color: s.gain > 0 ? '#4ade80' : '#64748b',
                  marginTop: 2,
                }}
              >
                {s.gain > 0 ? `+${s.gain}` : '+0'}
              </div>
            </div>
          ))}
        </div>

        {/* Newly Learned Spell / Skill Callout */}
        {(learnedSkill || event.learnedSkillName) && (
          <div
            style={{
              padding: '12px 14px',
              borderRadius: 12,
              background: 'rgba(168, 85, 247, 0.18)',
              border: '1.5px solid #c084fc',
            }}
          >
            <div style={{ fontSize: '0.75rem', color: '#e9d5ff', fontWeight: 800, letterSpacing: '0.06em' }}>
              ✨ {t('chronicles.newSkillLearned').toUpperCase()}
            </div>
            <div style={{ fontSize: '1.05rem', fontWeight: 900, color: '#fef08a', marginTop: 2 }}>
              {learnedSkill?.name ?? event.learnedSkillName}
              {learnedSkill ? ` (${learnedSkill.mpCost} MP)` : ''}
            </div>
            {learnedSkill && (
              <div style={{ fontSize: '0.82rem', color: '#e2e8f0', marginTop: 3 }}>
                {learnedSkill.description}
              </div>
            )}
          </div>
        )}

        {/* Lv 10 Class Promotion Ready Callout */}
        {event.newLevel === 10 && !member?.promoted && (
          <div
            style={{
              padding: '10px 14px',
              borderRadius: 12,
              background: 'rgba(250, 204, 21, 0.16)',
              border: '1.5px solid #facc15',
              color: '#fef08a',
              fontSize: '0.86rem',
              fontWeight: 700,
              textAlign: 'center',
            }}
          >
            ⛪ {t('chronicles.promotionReady')}
          </div>
        )}

        {/* Explicit Acknowledgement Button (cannot be skipped by accidental backdrop click!) */}
        <button
          className="btn gold"
          style={{ width: '100%', padding: '11px 16px', fontSize: '0.98rem', fontWeight: 800 }}
          onClick={onAcknowledge}
        >
          {t('chronicles.acknowledgeLevelUp')}
          {remainingCount > 1 ? ` (${remainingCount - 1} more)` : ''}
        </button>
      </div>
    </div>
  );
}
