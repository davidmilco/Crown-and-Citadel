import { useEffect, useRef, useState } from 'react';
import { ALL_CAMPAIGN_MISSIONS } from '@/data/campaign';
import type { PortraitId } from '@/engine/campaign';
import { renderPortrait } from '@/renderer/portraits';
import {
  exportAllProfilesJson,
  importAllProfilesJson,
  PLAYER_PROFILES,
  type PlayerProfileId,
  type ProfileSummary,
} from '@/store/persistence';

interface ProfileModalProps {
  activeProfileId: PlayerProfileId;
  summaries: Partial<Record<PlayerProfileId, ProfileSummary>>;
  onSelectProfile: (profileId: PlayerProfileId) => void;
  onResetProfile: (profileId: PlayerProfileId) => void;
  onBackupImported: () => void;
  onClose: () => void;
}

function ProfilePortrait({ portrait }: { portrait?: PortraitId }) {
  const ref = useRef<HTMLCanvasElement | null>(null);
  useEffect(() => {
    if (!portrait || !ref.current) return;
    const ctx = ref.current.getContext('2d');
    if (ctx) renderPortrait(ctx, portrait, 'neutral');
  }, [portrait]);

  if (!portrait) {
    return <div className="profile-crest">👑</div>;
  }
  return <canvas ref={ref} width={64} height={64} className="profile-face" />;
}

export function ProfileModal({
  activeProfileId,
  summaries,
  onSelectProfile,
  onResetProfile,
  onBackupImported,
  onClose,
}: ProfileModalProps) {
  const [confirmResetId, setConfirmResetId] = useState<PlayerProfileId | null>(null);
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
    setBackupStatus('Saved backup file!');
  }

  async function handleImportFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    const ok = await importAllProfilesJson(text);
    if (ok) {
      onBackupImported();
      setBackupStatus('Imported family saves successfully!');
    } else {
      setBackupStatus('Invalid backup file.');
    }
    e.target.value = '';
  }

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <div
      className="modal-backdrop"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="profile-modal" role="dialog" aria-label="Switch Player Profile">
        <div className="recruit-modal-head">
          <div>
            <h2>👑 Who&apos;s Playing?</h2>
            <p className="muted small">
              Every player has their own completely separate campaign progress, high scores, branch choice, and Quicksave.
            </p>
          </div>
          <button className="btn ghost" onClick={onClose}>
            ✕ Close
          </button>
        </div>

        <div className="profile-list">
          {PLAYER_PROFILES.map((profile) => {
            const summary = summaries[profile.id];
            const isActive = profile.id === activeProfileId;
            const cleared = summary?.clearedCount ?? 0;
            const hasData = cleared > 0 || Boolean(summary?.hasQuicksave) || Boolean(summary?.chosenBranch);
            const isConfirming = confirmResetId === profile.id;

            return (
              <div
                key={profile.id}
                className={`profile-row ${isActive ? 'active' : ''}`}
              >
                <div
                  className="profile-row-main"
                  onClick={() => {
                    onSelectProfile(profile.id);
                    onClose();
                  }}
                >
                  <ProfilePortrait portrait={profile.portrait} />
                  <div className="profile-info">
                    <div className="profile-name-line">
                      <strong>{profile.name}</strong>
                      <span className="muted small">• {profile.subtitle}</span>
                      {isActive && <span className="profile-active-tag">Active</span>}
                    </div>
                    <div className="profile-stats-line">
                      <span>
                        {cleared} / {ALL_CAMPAIGN_MISSIONS.length} Missions Cleared
                      </span>
                      {summary?.chosenBranch && (
                        <span className="profile-branch-tag">
                          {summary.chosenBranch === 'vanguard' ? '⚔ Vanguard' : '🛡 Bulwark'}
                        </span>
                      )}
                      {summary?.hasQuicksave && (
                        <span className="profile-qs-tag">
                          💾 Saved (Turn {summary.quicksaveTurn})
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="profile-row-actions">
                  {!isActive && (
                    <button
                      className="btn primary"
                      onClick={() => {
                        onSelectProfile(profile.id);
                        onClose();
                      }}
                    >
                      Play
                    </button>
                  )}
                  {hasData && !isConfirming && (
                    <button
                      className="btn ghost"
                      onClick={() => setConfirmResetId(profile.id)}
                      title={`Reset ${profile.name}'s campaign progress and quicksave`}
                    >
                      Reset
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
                        Confirm Reset
                      </button>
                      <button
                        className="btn ghost"
                        onClick={() => setConfirmResetId(null)}
                      >
                        Cancel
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
            {backupStatus ?? 'Move progress to another laptop or tablet with a backup file:'}
          </span>
          <div className="profile-row-actions">
            <button className="btn ghost" onClick={() => void handleExport()}>
              ⬇ Export Saves
            </button>
            <button
              className="btn ghost"
              onClick={() => fileInputRef.current?.click()}
            >
              ⬆ Import Saves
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
