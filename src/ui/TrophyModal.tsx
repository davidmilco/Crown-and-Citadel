import { useEffect } from 'react';
import { ALL_CAMPAIGN_MISSIONS } from '@/data/campaign';
import { HERO_DEFS, SOLARIA_HEROES } from '@/data/heroes';
import type { HeroId } from '@/engine/types';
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
      name: 'First Victory',
      desc: 'Win your very first battle for Solaria.',
      unlocked: stats.battlesWon >= 1 || clearedCount >= 1,
    },
    {
      id: 's_rank',
      icon: '🌟',
      name: 'S-Rank Strategist',
      desc: 'Earn an S-Rank on any campaign mission.',
      unlocked: sRankCount >= 1,
    },
    {
      id: 'gate_breaker',
      icon: '⛏',
      name: 'Gate Breaker',
      desc: 'Breach 3 Ironhold Castle Gates.',
      unlocked: stats.gatesBreached >= 3,
    },
    {
      id: 'hero_aura',
      icon: '★',
      name: 'Valor Unleashed',
      desc: 'Activate Hero Powers 5 times in battle.',
      unlocked: stats.heroPowersUsed >= 5,
    },
    {
      id: 'dragon_slayer',
      icon: '🐉',
      name: 'Dragon Slayer',
      desc: 'Defeat an Ironhold Dragon in combat.',
      unlocked: stats.dragonsSlain >= 1,
    },
    {
      id: 'act1_hero',
      icon: '🏰',
      name: 'Liberator of Solaria',
      desc: 'Complete Act I (Mission 5: Solaria’s Dawn).',
      unlocked: Boolean(progress.completed.act1_m5),
    },
    {
      id: 'branch_victor',
      icon: '👑',
      name: 'Crown & Citadel',
      desc: 'Complete either the Vanguard or Bulwark Finale.',
      unlocked: Boolean(progress.completed.act3a_m15 || progress.completed.act3b_m15),
    },
    {
      id: 'master_tactician',
      icon: '🏆',
      name: 'Grand Tactician',
      desc: 'Earn 10 or more S-Ranks across the campaign.',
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
      <div className="trophy-modal" role="dialog" aria-label="Trophy Room">
        <div className="recruit-modal-head">
          <div>
            <h2>🏆 {profile.name}&apos;s Trophy Room</h2>
            <p className="muted small">
              {unlockedBadges} / {badges.length} Medals Unlocked • {clearedCount} / {ALL_CAMPAIGN_MISSIONS.length} Missions Cleared
            </p>
          </div>
          <button className="btn ghost" onClick={onClose}>
            ✕ Close
          </button>
        </div>

        <div className="trophy-stats-grid">
          <div className="trophy-stat">
            <span className="muted small">S-Ranks Earned</span>
            <strong>🌟 {sRankCount}</strong>
          </div>
          <div className="trophy-stat">
            <span className="muted small">Battles Won</span>
            <strong>⚔ {Math.max(stats.battlesWon, clearedCount)}</strong>
          </div>
          <div className="trophy-stat">
            <span className="muted small">Enemies Defeated</span>
            <strong>💥 {stats.enemiesDefeated}</strong>
          </div>
          <div className="trophy-stat">
            <span className="muted small">Gates Breached</span>
            <strong>⛏ {stats.gatesBreached}</strong>
          </div>
          <div className="trophy-stat">
            <span className="muted small">Dragons Slain</span>
            <strong>🐉 {stats.dragonsSlain}</strong>
          </div>
          <div className="trophy-stat">
            <span className="muted small">Favorite Sister</span>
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
