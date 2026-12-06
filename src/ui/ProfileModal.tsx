import { useEffect, useRef, useState } from 'react';
import { TOTAL_STORY_MISSIONS } from '@/data/campaign';
import type { PortraitId } from '@/engine/campaign';
import { useI18n } from '@/i18n';
import {
  exportAllProfilesJson,
  importAllProfilesJson,
  PLAYER_PROFILES,
  PROFILE_AVATAR_CHOICES,
  resolveProfilePortrait,
  type PlayerProfileId,
  type ProfileAvatarChoice,
  type ProfileCustomization,
  type ProfileSummary,
} from '@/store/persistence';
import { CharacterPortrait } from '@/ui/CharacterPortrait';

interface ProfileModalProps {
  activeProfileId: PlayerProfileId;
  summaries: Partial<Record<PlayerProfileId, ProfileSummary>>;
  onSelectProfile: (profileId: PlayerProfileId) => void;
  onResetProfile: (profileId: PlayerProfileId) => void;
  onUpdateProfile?: (profileId: PlayerProfileId, custom: ProfileCustomization) => void;
  onBackupImported: () => void;
  onClose: () => void;
}

function ProfilePortrait({ portrait }: { portrait?: PortraitId }) {
  if (!portrait) {
    return <div className="profile-crest">👑</div>;
  }
  return <CharacterPortrait id={portrait} expression="neutral" className="profile-face" />;
}

export function ProfileModal({
  activeProfileId,
  summaries,
  onSelectProfile,
  onResetProfile,
  onUpdateProfile,
  onBackupImported,
  onClose,
}: ProfileModalProps) {
  const { t } = useI18n();
  const [confirmResetId, setConfirmResetId] = useState<PlayerProfileId | null>(null);
  const [editingId, setEditingId] = useState<PlayerProfileId | null>(null);
  const [draftName, setDraftName] = useState('');
  const [backupStatus, setBackupStatus] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  async function handleExport() {
    const json = await exportAllProfilesJson();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `crown-and-citadel-saves-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setBackupStatus(t('profile.savedBackup'));
  }

  async function handleImportFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    const ok = await importAllProfilesJson(text);
    if (ok) {
      onBackupImported();
      setBackupStatus(t('profile.importOk'));
    } else {
      setBackupStatus(t('profile.importErr'));
    }
    e.target.value = '';
  }

  function cycleAvatar(profileId: PlayerProfileId, currentPortrait?: PortraitId) {
    if (!onUpdateProfile) return;
    const currentChoice: ProfileAvatarChoice = currentPortrait ?? 'crown';
    const idx = PROFILE_AVATAR_CHOICES.indexOf(currentChoice);
    const nextChoice = PROFILE_AVATAR_CHOICES[(idx + 1) % PROFILE_AVATAR_CHOICES.length];
    onUpdateProfile(profileId, { portrait: nextChoice });
  }

  function commitRename(profileId: PlayerProfileId) {
    if (onUpdateProfile) {
      onUpdateProfile(profileId, { name: draftName });
    }
    setEditingId(null);
  }

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (editingId) {
          setEditingId(null);
        } else {
          onClose();
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [editingId, onClose]);

  return (
    <div
      className="modal-backdrop"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="profile-modal" role="dialog" aria-label={t('profile.title')}>
        <div className="recruit-modal-head">
          <div>
            <h2>👑 {t('profile.title')}</h2>
            <p className="muted small">{t('profile.desc')}</p>
          </div>
          <button className="btn ghost" onClick={onClose}>
            ✕ {t('common.close')}
          </button>
        </div>

        <div className="profile-list">
          {PLAYER_PROFILES.map((profile) => {
            const summary = summaries[profile.id];
            const isActive = profile.id === activeProfileId;
            const cleared = summary?.clearedCount ?? 0;
            const hasData = cleared > 0 || Boolean(summary?.hasQuicksave) || Boolean(summary?.chosenBranch);
            const isConfirming = confirmResetId === profile.id;
            const isEditing = editingId === profile.id;
            const displayName =
              summary?.customName || t('profile.defaultName', { n: profile.slotNumber });
            const portrait = resolveProfilePortrait(profile, summary);

            return (
              <div
                key={profile.id}
                className={`profile-row ${isActive ? 'active' : ''}`}
              >
                <div
                  className="profile-row-main"
                  onClick={() => {
                    if (isEditing) return;
                    onSelectProfile(profile.id);
                    onClose();
                  }}
                >
                  <button
                    type="button"
                    className="profile-avatar-btn"
                    title={t('profile.avatarTip')}
                    onClick={(e) => {
                      e.stopPropagation();
                      cycleAvatar(profile.id, portrait);
                    }}
                  >
                    <ProfilePortrait portrait={portrait} />
                  </button>
                  <div className="profile-info">
                    <div className="profile-name-line">
                      {isEditing ? (
                        <form
                          className="profile-rename-form"
                          onSubmit={(e) => {
                            e.preventDefault();
                            commitRename(profile.id);
                          }}
                          onClick={(e) => e.stopPropagation()}
                        >
                          <input
                            className="profile-rename-input"
                            type="text"
                            maxLength={22}
                            autoFocus
                            value={draftName}
                            placeholder={t('profile.namePlaceholder')}
                            onChange={(e) => setDraftName(e.target.value)}
                          />
                          <button type="submit" className="btn primary small">
                            ✓ {t('profile.saveName')}
                          </button>
                          <button
                            type="button"
                            className="btn ghost small"
                            onClick={() => setEditingId(null)}
                          >
                            ✕
                          </button>
                        </form>
                      ) : (
                        <>
                          <strong>{displayName}</strong>
                          <span className="muted small">
                            • {t('profile.slotLabel', { n: profile.slotNumber })}
                          </span>
                          {isActive && <span className="profile-active-tag">{t('profile.active')}</span>}
                        </>
                      )}
                    </div>
                    <div className="profile-stats-line">
                      <span>
                        {hasData
                          ? t('profile.missionsCleared', { cleared, total: TOTAL_STORY_MISSIONS })
                          : t('profile.emptySlot')}
                      </span>
                      {summary?.chosenBranch && (
                        <span className="profile-branch-tag">
                          {summary.chosenBranch === 'vanguard'
                            ? `⚔ ${t('profile.vanguard')}`
                            : `🛡 ${t('profile.bulwark')}`}
                        </span>
                      )}
                      {summary?.hasQuicksave && (
                        <span className="profile-qs-tag">
                          💾 {t('profile.savedTurn', { turn: summary.quicksaveTurn ?? 1 })}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="profile-row-actions">
                  {!isEditing && onUpdateProfile && !isConfirming && (
                    <button
                      className="btn ghost"
                      onClick={() => {
                        setDraftName(summary?.customName ?? '');
                        setEditingId(profile.id);
                      }}
                      title={t('profile.rename')}
                    >
                      ✎ {t('profile.rename')}
                    </button>
                  )}
                  {!isActive && !isEditing && !isConfirming && (
                    <button
                      className="btn primary"
                      onClick={() => {
                        onSelectProfile(profile.id);
                        onClose();
                      }}
                    >
                      {t('profile.play')}
                    </button>
                  )}
                  {hasData && !isConfirming && !isEditing && (
                    <button
                      className="btn ghost"
                      onClick={() => setConfirmResetId(profile.id)}
                      title={`${t('profile.reset')} — ${displayName}`}
                    >
                      {t('profile.reset')}
                    </button>
                  )}
                  {isConfirming && (
                    <>
                      <button
                        className="btn danger"
                        onClick={() => {
                          onResetProfile(profile.id);
                          setConfirmResetId(null);
                        }}
                      >
                        {t('profile.confirmReset')}
                      </button>
                      <button
                        className="btn ghost"
                        onClick={() => setConfirmResetId(null)}
                      >
                        {t('common.cancel')}
                      </button>
                    </>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        <div className="profile-backup-bar">
          <span className="muted small">
            {backupStatus ?? t('profile.backupPrompt')}
          </span>
          <div className="profile-row-actions">
            <button className="btn ghost" onClick={() => void handleExport()}>
              ⬇ {t('profile.exportSaves')}
            </button>
            <button
              className="btn ghost"
              onClick={() => fileInputRef.current?.click()}
            >
              ⬆ {t('profile.importSaves')}
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="application/json,.json"
              style={{ display: 'none' }}
              onChange={(e) => void handleImportFile(e)}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
