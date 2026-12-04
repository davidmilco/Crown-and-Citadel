import { useEffect } from 'react';
import { TOTAL_STORY_MISSIONS } from '@/data/campaign';
import { HERO_DEFS, SOLARIA_HEROES } from '@/data/heroes';
import type { HeroId } from '@/engine/types';
import { useI18n } from '@/i18n';
import type { CampaignProgress, PlayerProfileMeta } from '@/store/persistence';

interface TrophyModalProps {
  profile: PlayerProfileMeta;
  progress: CampaignProgress;
  onClose: () => void;
}

interface BadgeDef {
  id: string;
  icon: string;
  name: string;
  desc: string;
  unlocked: boolean;
}

export function TrophyModal({ profile, progress, onClose }: TrophyModalProps) {
  const { t } = useI18n();
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const records = Object.values(progress.completed);
  const clearedCount = records.length;
  const sRankCount = records.filter((r) => r.bestRank === 'S').length;
  const stats = progress.lifetimeStats ?? {
    battlesWon: 0,
    enemiesDefeated: 0,
    dragonsSlain: 0,
    gatesBreached: 0,
    heroPowersUsed: 0,
    winsByHero: {},
  };

  // Determine favorite sister from winsByHero
  let favoriteHero: HeroId | null = null;
  let maxWins = 0;
  for (const hid of SOLARIA_HEROES) {
    const w = stats.winsByHero[hid] ?? 0;
    if (w > maxWins) {
      maxWins = w;
      favoriteHero = hid;
    }
  }

  const badges: BadgeDef[] = [
    {
      id: 'first_win',
      icon: '⚔',
      name: t('trophy.b.first_win.name'),
      desc: t('trophy.b.first_win.desc'),
      unlocked: stats.battlesWon >= 1 || clearedCount >= 1,
    },
    {
      id: 's_rank',
      icon: '🌟',
      name: t('trophy.b.s_rank.name'),
      desc: t('trophy.b.s_rank.desc'),
      unlocked: sRankCount >= 1,
    },
    {
      id: 'gate_breaker',
      icon: '⛏',
      name: t('trophy.b.gate_breaker.name'),
      desc: t('trophy.b.gate_breaker.desc'),
      unlocked: stats.gatesBreached >= 3,
    },
    {
      id: 'hero_aura',
      icon: '★',
      name: t('trophy.b.hero_aura.name'),
      desc: t('trophy.b.hero_aura.desc'),
      unlocked: stats.heroPowersUsed >= 5,
    },
    {
      id: 'dragon_slayer',
      icon: '🐉',
      name: t('trophy.b.dragon_slayer.name'),
      desc: t('trophy.b.dragon_slayer.desc'),
      unlocked: stats.dragonsSlain >= 1,
    },
    {
      id: 'act1_hero',
      icon: '🏰',
      name: t('trophy.b.act1_hero.name'),
      desc: t('trophy.b.act1_hero.desc'),
      unlocked: Boolean(progress.completed.act1_m5),
    },
    {
      id: 'branch_victor',
      icon: '👑',
      name: t('trophy.b.branch_victor.name'),
      desc: t('trophy.b.branch_victor.desc'),
      unlocked: Boolean(progress.completed.act3a_m15 || progress.completed.act3b_m15),
    },
    {
      id: 'master_tactician',
      icon: '🏆',
      name: t('trophy.b.master_tactician.name'),
      desc: t('trophy.b.master_tactician.desc'),
      unlocked: sRankCount >= 10,
    },
  ];

  const unlockedBadges = badges.filter((b) => b.unlocked).length;

  return (
    <div
      className="modal-backdrop"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="trophy-modal" role="dialog" aria-label={t('trophy.title', { name: profile.name })}>
        <div className="recruit-modal-head">
          <div>
            <h2>🏆 {t('trophy.title', { name: profile.name })}</h2>
            <p className="muted small">
              {t('trophy.summary', {
                unlocked: unlockedBadges,
                total: badges.length,
                cleared: clearedCount,
                missions: TOTAL_STORY_MISSIONS,
              })}
            </p>
          </div>
          <button className="btn ghost" onClick={onClose}>
            ✕ {t('common.close')}
          </button>
        </div>

        <div className="trophy-stats-grid">
          <div className="trophy-stat">
            <span className="muted small">{t('trophy.sRanks')}</span>
            <strong>🌟 {sRankCount}</strong>
          </div>
          <div className="trophy-stat">
            <span className="muted small">{t('trophy.battlesWon')}</span>
            <strong>⚔ {Math.max(stats.battlesWon, clearedCount)}</strong>
          </div>
          <div className="trophy-stat">
            <span className="muted small">{t('trophy.enemiesDefeated')}</span>
            <strong>💥 {stats.enemiesDefeated}</strong>
          </div>
          <div className="trophy-stat">
            <span className="muted small">{t('trophy.gatesBreached')}</span>
            <strong>⛏ {stats.gatesBreached}</strong>
          </div>
          <div className="trophy-stat">
            <span className="muted small">{t('trophy.dragonsSlain')}</span>
            <strong>🐉 {stats.dragonsSlain}</strong>
          </div>
          <div className="trophy-stat">
            <span className="muted small">{t('trophy.favoriteSister')}</span>
            <strong>{favoriteHero ? `★ ${HERO_DEFS[favoriteHero].name}` : '—'}</strong>
          </div>
        </div>

        <div className="trophy-badges-grid">
          {badges.map((b) => (
            <div key={b.id} className={`trophy-badge ${b.unlocked ? 'unlocked' : 'locked'}`}>
              <div className="trophy-icon">{b.unlocked ? b.icon : '🔒'}</div>
              <div className="trophy-badge-text">
                <strong>{b.name}</strong>
                <p className="muted small">{b.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
