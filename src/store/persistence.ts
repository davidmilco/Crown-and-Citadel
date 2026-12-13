import type { AiDifficulty } from '@/ai/profiles';
import type { MapId } from '@/data/maps';
import type { MissionRank, MissionStats, PortraitId } from '@/engine/campaign';
import type { GameState, HeroId, RelicId, SisterMasteryId } from '@/engine/types';

export type PlayerProfileId = 'wren' | 'percy' | 'mona' | 'tilly' | 'guest';

export interface PlayerProfileMeta {
  id: PlayerProfileId;
  slotNumber: number;
  name: string;
  subtitle: string;
  portrait?: PortraitId;
}

export type ProfileAvatarChoice = PortraitId | 'crown';

export const PROFILE_AVATAR_CHOICES: ProfileAvatarChoice[] = [
  'wren',
  'percy',
  'mona',
  'tilly',
  'garrick',
  'vespera',
  'kael',
  'malakor',
  'crown',
];

export interface ProfileCustomization {
  name?: string;
  portrait?: ProfileAvatarChoice;
}

export const PLAYER_PROFILES: PlayerProfileMeta[] = [
  { id: 'wren', slotNumber: 1, name: 'Commander 1', subtitle: 'Slot 1', portrait: 'wren' },
  { id: 'percy', slotNumber: 2, name: 'Commander 2', subtitle: 'Slot 2', portrait: 'percy' },
  { id: 'mona', slotNumber: 3, name: 'Commander 3', subtitle: 'Slot 3', portrait: 'mona' },
  { id: 'tilly', slotNumber: 4, name: 'Commander 4', subtitle: 'Slot 4', portrait: 'tilly' },
  { id: 'guest', slotNumber: 5, name: 'Commander 5', subtitle: 'Slot 5' },
];

export interface ProfileSummary {
  profileId: PlayerProfileId;
  clearedCount: number;
  chosenBranch?: CampaignBranch;
  hasQuicksave: boolean;
  quicksaveTurn?: number;
  customName?: string;
  customPortrait?: ProfileAvatarChoice;
}

export function resolveProfilePortrait(
  meta: PlayerProfileMeta,
  summary?: ProfileSummary
): PortraitId | undefined {
  const chosen = summary?.customPortrait;
  if (chosen === 'crown') return undefined;
  if (chosen) return chosen;
  return meta.portrait;
}

export interface MissionRecord {
  missionId: string;
  bestRank: MissionRank;
  bestScore: number;
  bestTurns: number;
  completedAt: number;
}

export type CampaignBranch = 'vanguard' | 'bulwark';

export interface LifetimeStats {
  battlesWon: number;
  enemiesDefeated: number;
  dragonsSlain: number;
  gatesBreached: number;
  heroPowersUsed: number;
  winsByHero: Partial<Record<HeroId, number>>;
}

export interface CampaignProgress {
  completed: Record<string, MissionRecord>;
  chosenBranch?: CampaignBranch;
  lifetimeStats?: LifetimeStats;
  /** Number of shared mission victories per sorted Sister pair key (e.g. 'percy+wren') */
  pairDeployments?: Record<string, number>;
  /** Support scene IDs already read by this profile */
  readSupports?: string[];
  /** Map interlude IDs already seen by this profile */
  seenInterludes?: string[];
  /** Currently equipped Royal Armory Relic for campaign battles */
  equippedRelicId?: RelicId | null;
  /** War Academy Tactical Puzzle Trial IDs solved by this profile */
  solvedPuzzles?: string[];
  /** Secret Mission IDs discovered via hidden in-battle triggers */
  unlockedSecrets?: string[];
  /** Permanent Sister Mastery abilities unlocked by clearing Secret Missions */
  unlockedMasteries?: SisterMasteryId[];
  /** Highest Citadel Defense (Endless Wave Survival) wave reached by this profile (8.6) */
  bestDefenseWave?: number;
  /** Per-fortress Best Wave records for Citadel Defense 2.0 (Phase 9.2) */
  bestDefenseWaves?: Record<string, number>;
}

export interface QuicksaveData {
  savedAt: number;
  mapId: MapId;
  missionId: string | null;
  solariaHeroId: HeroId;
  ironholdHeroId: HeroId;
  cpuDifficulty: AiDifficulty;
  game: GameState;
  firedTriggerIds: string[];
  missionStats: MissionStats;
}

const DB_NAME = 'crown-and-citadel-db';
const DB_VERSION = 1;
const STORE_NAME = 'saves';
const KEY_ACTIVE_PROFILE = 'active_profile_id';
const KEY_PROFILE_CUSTOMIZATIONS = 'profile_customizations';
const LEGACY_KEY_PROGRESS = 'campaign_progress';
const LEGACY_KEY_QUICKSAVE = 'quicksave';

function progressKey(profileId: PlayerProfileId): string {
  return `campaign_progress:${profileId}`;
}

function quicksaveKey(profileId: PlayerProfileId): string {
  return `quicksave:${profileId}`;
}

const memoryFallback = new Map<string, unknown>();

function openDb(): Promise<IDBDatabase | null> {
  if (typeof indexedDB === 'undefined') {
    return Promise.resolve(null);
  }
  return new Promise((resolve) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME);
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => resolve(null);
  });
}

async function idbGet<T>(key: string): Promise<T | null> {
  const db = await openDb();
  if (!db) {
    return (memoryFallback.get(key) as T | undefined) ?? null;
  }
  return new Promise((resolve) => {
    const tx = db.transaction(STORE_NAME, 'readonly');
    const store = tx.objectStore(STORE_NAME);
    const req = store.get(key);
    req.onsuccess = () => resolve((req.result as T | undefined) ?? null);
    req.onerror = () => resolve(null);
  });
}

async function idbSet<T>(key: string, value: T): Promise<void> {
  const db = await openDb();
  if (!db) {
    memoryFallback.set(key, structuredClone(value));
    return;
  }
  return new Promise((resolve) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    const store = tx.objectStore(STORE_NAME);
    store.put(value, key);
    tx.oncomplete = () => resolve();
    tx.onerror = () => resolve();
  });
}

async function idbDelete(key: string): Promise<void> {
  const db = await openDb();
  if (!db) {
    memoryFallback.delete(key);
    return;
  }
  return new Promise((resolve) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    const store = tx.objectStore(STORE_NAME);
    store.delete(key);
    tx.oncomplete = () => resolve();
    tx.onerror = () => resolve();
  });
}

const RANK_ORDER: Record<MissionRank, number> = { C: 1, B: 2, A: 3, S: 4 };

/**
 * Serializes all read-modify-write mutations on `campaign_progress:${profileId}`
 * so concurrent writes (e.g. `unlockSecretMission` + `addLifetimeStats` on the
 * same KO, or `recordMissionCompletion` + `recordPairDeployments` on victory)
 * can never overwrite each other with stale IndexedDB snapshots.
 */
const progressLocks = new Map<PlayerProfileId, Promise<unknown>>();

function withProgressLock<T>(
  profileId: PlayerProfileId,
  fn: () => Promise<T>
): Promise<T> {
  const prev = progressLocks.get(profileId) ?? Promise.resolve();
  const next = prev.catch(() => undefined).then(fn);
  progressLocks.set(profileId, next);
  return next;
}

export async function loadActiveProfileId(): Promise<PlayerProfileId> {
  const saved = await idbGet<PlayerProfileId>(KEY_ACTIVE_PROFILE);
  if (saved && PLAYER_PROFILES.some((p) => p.id === saved)) {
    return saved;
  }
  return 'wren';
}

export async function saveActiveProfileId(profileId: PlayerProfileId): Promise<void> {
  await idbSet(KEY_ACTIVE_PROFILE, profileId);
}

export async function loadCampaignProgress(
  profileId: PlayerProfileId = 'wren'
): Promise<CampaignProgress> {
  const saved = await idbGet<CampaignProgress>(progressKey(profileId));
  if (saved) return saved;

  // Seamless one-time migration from pre-profile single-slot saves into 'wren'
  if (profileId === 'wren') {
    const legacy = await idbGet<CampaignProgress>(LEGACY_KEY_PROGRESS);
    if (legacy) {
      await idbSet(progressKey('wren'), legacy);
      await idbDelete(LEGACY_KEY_PROGRESS);
      return legacy;
    }
  }
  return { completed: {} };
}

export async function recordMissionCompletion(
  profileId: PlayerProfileId,
  missionId: string,
  rank: MissionRank,
  score: number,
  turns: number
): Promise<CampaignProgress> {
  return withProgressLock(profileId, async () => {
    const progress = await loadCampaignProgress(profileId);
    const prev = progress.completed[missionId];
    const nextRecord: MissionRecord = {
      missionId,
      bestRank: prev && RANK_ORDER[prev.bestRank] > RANK_ORDER[rank] ? prev.bestRank : rank,
      bestScore: prev ? Math.max(prev.bestScore, score) : score,
      bestTurns: prev ? Math.min(prev.bestTurns, turns) : turns,
      completedAt: Date.now(),
    };
    progress.completed[missionId] = nextRecord;
    await idbSet(progressKey(profileId), progress);
    return progress;
  });
}

export async function saveCampaignBranch(
  profileId: PlayerProfileId,
  branch: CampaignBranch
): Promise<CampaignProgress> {
  return withProgressLock(profileId, async () => {
    const progress = await loadCampaignProgress(profileId);
    progress.chosenBranch = branch;
    await idbSet(progressKey(profileId), progress);
    return progress;
  });
}

export async function recordPairDeployments(
  profileId: PlayerProfileId,
  heroIds: HeroId[]
): Promise<CampaignProgress> {
  return withProgressLock(profileId, async () => {
    const progress = await loadCampaignProgress(profileId);
    const unique = Array.from(new Set(heroIds));
    if (unique.length < 2) return progress;
    const nextPairs = { ...(progress.pairDeployments ?? {}) };
    for (let i = 0; i < unique.length; i++) {
      for (let j = i + 1; j < unique.length; j++) {
        const key = [unique[i], unique[j]].sort().join('+');
        nextPairs[key] = (nextPairs[key] ?? 0) + 1;
      }
    }
    progress.pairDeployments = nextPairs;
    await idbSet(progressKey(profileId), progress);
    return progress;
  });
}

export async function markSupportRead(
  profileId: PlayerProfileId,
  supportId: string
): Promise<CampaignProgress> {
  return withProgressLock(profileId, async () => {
    const progress = await loadCampaignProgress(profileId);
    const set = new Set(progress.readSupports ?? []);
    set.add(supportId);
    progress.readSupports = Array.from(set);
    await idbSet(progressKey(profileId), progress);
    return progress;
  });
}

export async function markInterludeSeen(
  profileId: PlayerProfileId,
  interludeId: string
): Promise<CampaignProgress> {
  return withProgressLock(profileId, async () => {
    const progress = await loadCampaignProgress(profileId);
    const set = new Set(progress.seenInterludes ?? []);
    set.add(interludeId);
    progress.seenInterludes = Array.from(set);
    await idbSet(progressKey(profileId), progress);
    return progress;
  });
}

export async function resetSeenInterludes(
  profileId: PlayerProfileId
): Promise<CampaignProgress> {
  return withProgressLock(profileId, async () => {
    const progress = await loadCampaignProgress(profileId);
    progress.seenInterludes = [];
    await idbSet(progressKey(profileId), progress);
    return progress;
  });
}

export async function recordPuzzleSolved(
  profileId: PlayerProfileId,
  puzzleId: string
): Promise<CampaignProgress> {
  return withProgressLock(profileId, async () => {
    const progress = await loadCampaignProgress(profileId);
    const set = new Set(progress.solvedPuzzles ?? []);
    set.add(puzzleId);
    progress.solvedPuzzles = Array.from(set);
    await idbSet(progressKey(profileId), progress);
    return progress;
  });
}

export async function unlockSecretMission(
  profileId: PlayerProfileId,
  secretMissionId: string
): Promise<CampaignProgress> {
  return withProgressLock(profileId, async () => {
    const progress = await loadCampaignProgress(profileId);
    const set = new Set(progress.unlockedSecrets ?? []);
    set.add(secretMissionId);
    progress.unlockedSecrets = Array.from(set);
    await idbSet(progressKey(profileId), progress);
    return progress;
  });
}

export async function unlockSisterMastery(
  profileId: PlayerProfileId,
  masteryId: SisterMasteryId
): Promise<CampaignProgress> {
  return withProgressLock(profileId, async () => {
    const progress = await loadCampaignProgress(profileId);
    const set = new Set(progress.unlockedMasteries ?? []);
    set.add(masteryId);
    progress.unlockedMasteries = Array.from(set);
    await idbSet(progressKey(profileId), progress);
    return progress;
  });
}

export async function saveEquippedRelic(
  profileId: PlayerProfileId,
  relicId: RelicId | null
): Promise<CampaignProgress> {
  return withProgressLock(profileId, async () => {
    const progress = await loadCampaignProgress(profileId);
    progress.equippedRelicId = relicId;
    await idbSet(progressKey(profileId), progress);
    return progress;
  });
}

export async function addLifetimeStats(
  profileId: PlayerProfileId,
  delta: Partial<Omit<LifetimeStats, 'winsByHero'>> & { winHeroId?: HeroId }
): Promise<CampaignProgress> {
  return withProgressLock(profileId, async () => {
    const progress = await loadCampaignProgress(profileId);
    const prev: LifetimeStats = progress.lifetimeStats ?? {
      battlesWon: 0,
      enemiesDefeated: 0,
      dragonsSlain: 0,
      gatesBreached: 0,
      heroPowersUsed: 0,
      winsByHero: {},
    };
    const nextWinsByHero = { ...prev.winsByHero };
    if (delta.winHeroId) {
      nextWinsByHero[delta.winHeroId] = (nextWinsByHero[delta.winHeroId] ?? 0) + 1;
    }
    progress.lifetimeStats = {
      battlesWon: prev.battlesWon + (delta.battlesWon ?? 0),
      enemiesDefeated: prev.enemiesDefeated + (delta.enemiesDefeated ?? 0),
      dragonsSlain: prev.dragonsSlain + (delta.dragonsSlain ?? 0),
      gatesBreached: prev.gatesBreached + (delta.gatesBreached ?? 0),
      heroPowersUsed: prev.heroPowersUsed + (delta.heroPowersUsed ?? 0),
      winsByHero: nextWinsByHero,
    };
    await idbSet(progressKey(profileId), progress);
    return progress;
  });
}

export async function saveQuicksave(
  profileId: PlayerProfileId,
  data: QuicksaveData
): Promise<void> {
  await idbSet(quicksaveKey(profileId), data);
}

export async function loadQuicksave(
  profileId: PlayerProfileId = 'wren'
): Promise<QuicksaveData | null> {
  const saved = await idbGet<QuicksaveData>(quicksaveKey(profileId));
  if (saved) return saved;

  if (profileId === 'wren') {
    const legacy = await idbGet<QuicksaveData>(LEGACY_KEY_QUICKSAVE);
    if (legacy) {
      await idbSet(quicksaveKey('wren'), legacy);
      await idbDelete(LEGACY_KEY_QUICKSAVE);
      return legacy;
    }
  }
  return null;
}

export async function clearQuicksave(profileId: PlayerProfileId = 'wren'): Promise<void> {
  await idbDelete(quicksaveKey(profileId));
}

export async function resetProfileSave(profileId: PlayerProfileId): Promise<void> {
  await idbDelete(progressKey(profileId));
  await idbDelete(quicksaveKey(profileId));
}

export async function loadProfileCustomizations(): Promise<
  Partial<Record<PlayerProfileId, ProfileCustomization>>
> {
  const saved = await idbGet<Partial<Record<PlayerProfileId, ProfileCustomization>>>(
    KEY_PROFILE_CUSTOMIZATIONS
  );
  return saved && typeof saved === 'object' ? { ...saved } : {};
}

export async function saveProfileCustomization(
  profileId: PlayerProfileId,
  custom: ProfileCustomization
): Promise<Partial<Record<PlayerProfileId, ProfileCustomization>>> {
  const all = await loadProfileCustomizations();
  const prev = all[profileId] ?? {};
  const trimmedName =
    custom.name !== undefined ? custom.name.trim().slice(0, 22) : prev.name;
  const nextEntry: ProfileCustomization = {
    ...(trimmedName ? { name: trimmedName } : {}),
    ...(custom.portrait !== undefined
      ? { portrait: custom.portrait }
      : prev.portrait !== undefined
        ? { portrait: prev.portrait }
        : {}),
  };
  if (Object.keys(nextEntry).length === 0) {
    delete all[profileId];
  } else {
    all[profileId] = nextEntry;
  }
  await idbSet(KEY_PROFILE_CUSTOMIZATIONS, all);
  return all;
}

export async function loadAllProfileSummaries(): Promise<
  Record<PlayerProfileId, ProfileSummary>
> {
  const customs = await loadProfileCustomizations();
  const entries = await Promise.all(
    PLAYER_PROFILES.map(async (meta) => {
      const [prog, qs] = await Promise.all([
        loadCampaignProgress(meta.id),
        loadQuicksave(meta.id),
      ]);
      const c = customs[meta.id];
      const summary: ProfileSummary = {
        profileId: meta.id,
        clearedCount: Object.keys(prog.completed).length,
        chosenBranch: prog.chosenBranch,
        hasQuicksave: Boolean(qs),
        quicksaveTurn: qs?.game.turn,
        customName: c?.name,
        customPortrait: c?.portrait,
      };
      return [meta.id, summary] as const;
    })
  );
  return Object.fromEntries(entries) as Record<PlayerProfileId, ProfileSummary>;
}

export interface FamilySaveBackup {
  version: 1;
  exportedAt: number;
  customizations?: Partial<Record<PlayerProfileId, ProfileCustomization>>;
  profiles: Record<
    PlayerProfileId,
    {
      progress: CampaignProgress;
      quicksave: QuicksaveData | null;
    }
  >;
}

export async function exportAllProfilesJson(): Promise<string> {
  const [customizations, entries] = await Promise.all([
    loadProfileCustomizations(),
    Promise.all(
      PLAYER_PROFILES.map(async (meta) => {
        const [progress, quicksave] = await Promise.all([
          loadCampaignProgress(meta.id),
          loadQuicksave(meta.id),
        ]);
        return [meta.id, { progress, quicksave }] as const;
      })
    ),
  ]);
  const backup: FamilySaveBackup = {
    version: 1,
    exportedAt: Date.now(),
    customizations,
    profiles: Object.fromEntries(entries) as FamilySaveBackup['profiles'],
  };
  return JSON.stringify(backup, null, 2);
}

export async function importAllProfilesJson(rawJson: string): Promise<boolean> {
  try {
    const parsed = JSON.parse(rawJson) as Partial<FamilySaveBackup>;
    if (parsed.version !== 1 || !parsed.profiles || typeof parsed.profiles !== 'object') {
      return false;
    }
    for (const meta of PLAYER_PROFILES) {
      const slot = parsed.profiles[meta.id];
      if (!slot) continue;
      if (slot.progress && typeof slot.progress.completed === 'object') {
        await idbSet(progressKey(meta.id), slot.progress);
      }
      if (slot.quicksave) {
        await idbSet(quicksaveKey(meta.id), slot.quicksave);
      } else {
        await idbDelete(quicksaveKey(meta.id));
      }
    }
    if (parsed.customizations && typeof parsed.customizations === 'object') {
      await idbSet(KEY_PROFILE_CUSTOMIZATIONS, parsed.customizations);
    }
    return true;
  } catch {
    return false;
  }
}

export async function recordDefenseWave(
  wave: number,
  profileId?: PlayerProfileId,
  fortressId?: string
): Promise<CampaignProgress> {
  const pid = profileId ?? (await loadActiveProfileId());
  return withProgressLock(pid, async () => {
    const current = await loadCampaignProgress(pid);
    const prevBest = current.bestDefenseWave ?? 0;
    const prevFort = fortressId ? (current.bestDefenseWaves?.[fortressId] ?? 0) : 0;
    if (wave <= prevBest && (!fortressId || wave <= prevFort)) return current;
    const nextMap = { ...(current.bestDefenseWaves ?? {}) };
    if (fortressId && wave > prevFort) {
      nextMap[fortressId] = wave;
    }
    const updated: CampaignProgress = {
      ...current,
      bestDefenseWave: Math.max(prevBest, wave),
      bestDefenseWaves: nextMap,
    };
    await idbSet(progressKey(pid), updated);
    return updated;
  });
}
