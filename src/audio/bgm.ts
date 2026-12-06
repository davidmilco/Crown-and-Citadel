import type { MapId } from '@/data/maps';

/**
 * Hybrid Fantasy Soundtrack Engine:
 * - Lazily loads custom MP3/OGG tracks on demand (never on cold start).
 * - Seamlessly falls back to our warm low-pass filtered 64-step WebAudio synthesizer
 *   for any track that does not yet have a custom audio file!
 */

export type BgmTrack =
  | 'title_screen'
  | 'realm_map'
  | 'battle_solaria'
  | 'battle_alpine'
  | 'battle_archipelago'
  | 'battle_cinder'
  | 'battle_obsidian'
  | 'ironhold_turn'
  | 'hero_power';

type AudioModule = { default: string };

/**
 * Dynamic importers — Vite emits separate hashed assets fetched only when a track plays.
 * Title Screen: TitleScreenTheme.mp3
 * Act I (Solaria): Lively Meadow
 * Act II-A (Vanguard): Blackmoor Tides Loop (No Chants)
 * Act III-A (Vanguard): Battle in the Winter
 * Act II-B (Bulwark): Little Town
 * Act III-B (Bulwark): Dark Descent
 */
const TRACK_AUDIO_LOADERS: Partial<Record<BgmTrack, () => Promise<AudioModule>>> = {
  title_screen: () => import('./TitleScreenTheme.mp3'),
  battle_solaria: () => import('./Lively Meadow (Song Loop).mp3'),
  battle_archipelago: () => import('./Blackmoor Tides Loop (No Chants).mp3'),
  battle_alpine: () => import('./Battle in the winter.mp3'),
  battle_cinder: () => import('./little town - orchestral.ogg'),
  battle_obsidian: () => import('./Dark Descent.mp3'),
};

/** Resolved URL cache after a track's first successful lazy load. */
const resolvedAudioUrls: Partial<Record<BgmTrack, string>> = {};
let audioLoadToken = 0;

function hasCustomAudio(track: BgmTrack): boolean {
  return track in TRACK_AUDIO_LOADERS || track in resolvedAudioUrls;
}

async function resolveCustomAudioUrl(track: BgmTrack): Promise<string | undefined> {
  const cached = resolvedAudioUrls[track];
  if (cached) return cached;
  const loader = TRACK_AUDIO_LOADERS[track];
  if (!loader) return undefined;
  const mod = await loader();
  resolvedAudioUrls[track] = mod.default;
  return mod.default;
}

export const BATTLE_TRACKS: BgmTrack[] = [
  'battle_solaria',
  'battle_archipelago',
  'battle_alpine',
  'battle_cinder',
  'battle_obsidian',
];

export const TRACK_TITLES: Record<BgmTrack, string> = {
  title_screen: 'Crown & Citadel Theme',
  realm_map: 'Winds of Solaria',
  battle_solaria: 'Lively Meadow',
  battle_archipelago: 'Blackmoor Tides',
  battle_alpine: 'Battle in the Winter',
  battle_cinder: 'Little Town',
  battle_obsidian: 'Dark Descent',
  ironhold_turn: 'Iron Crown March',
  hero_power: 'Valor Rising',
};

const MAP_DEFAULT_TRACK: Record<MapId, BgmTrack> = {
  // Act I -> Lively Meadow
  border_keep: 'battle_solaria',
  sunspire_pass: 'battle_solaria',
  twin_citadels: 'battle_solaria',
  iron_valley: 'battle_solaria',
  solarias_dawn: 'battle_solaria',
  timber_keep_trail: 'battle_solaria',
  // Act II-A Vanguard -> Blackmoor Tides
  cinder_coast: 'battle_archipelago',
  shattered_archipelago: 'battle_archipelago',
  golem_foundry: 'battle_archipelago',
  twin_tide_strait: 'battle_archipelago',
  fall_of_armada: 'battle_archipelago',
  // Act III-A Vanguard -> Battle in the Winter
  ashen_wall: 'battle_alpine',
  garricks_honor: 'battle_alpine',
  skyspire_bastion: 'battle_alpine',
  arcane_crucible: 'battle_alpine',
  obsidian_keep: 'battle_alpine',
  // Act II-B Bulwark -> Little Town
  border_watch: 'battle_cinder',
  relief_harbor: 'battle_cinder',
  saboteur_bridge: 'battle_cinder',
  skies_solaria: 'battle_cinder',
  prisoner_exchange: 'battle_cinder',
  // Act III-B Bulwark -> Dark Descent
  garricks_defection: 'battle_obsidian',
  tide_of_iron: 'battle_obsidian',
  broken_siege: 'battle_obsidian',
  march_of_tyrant: 'battle_obsidian',
  solarias_gates: 'battle_obsidian',
  // Secret Theater Maps (Acts II & III)
  beacon_spire: 'battle_archipelago',
  high_watch_ruin: 'battle_cinder',
  glacier_basin: 'battle_alpine',
  river_wall_dockyard: 'battle_obsidian',
  // Epilogue Bespoke Battlefields (Phase 8.4)
  oathkeepers_bastion: 'battle_solaria',
  horizon_straits: 'battle_archipelago',
  sunlit_archive: 'battle_alpine',
  thunder_highway: 'battle_cinder',
  crown_arena: 'battle_solaria',
};

export function getDefaultBattleTrackForMap(mapId: MapId): BgmTrack {
  return MAP_DEFAULT_TRACK[mapId] ?? 'battle_solaria';
}

interface NoteEvent {
  f: number; // Hz (0 = rest)
  d?: number; // duration in steps (default 1)
}

interface TrackDef {
  tempoMs: number;
  leadWave: OscillatorType;
  cutoffHz: number;
  lead: (NoteEvent | null)[];
  bass: (NoteEvent | null)[];
  harp: (NoteEvent | null)[];
}

// Musical note frequencies (Hz)
const N = {
  E2: 82.41, F2: 87.31, Fs2: 92.5, G2: 98.0, Gs2: 103.83, A2: 110.0, Bb2: 116.54, B2: 123.47,
  C3: 130.81, Cs3: 138.59, D3: 146.83, Eb3: 155.56, E3: 164.81, F3: 174.61, Fs3: 185.0, G3: 196.0, Gs3: 207.65, A3: 220.0, Bb3: 233.08, B3: 246.94,
  C4: 261.63, Cs4: 277.18, D4: 293.66, Eb4: 311.13, E4: 329.63, F4: 349.23, Fs4: 369.99, G4: 392.0, Gs4: 415.3, A4: 440.0, Bb4: 466.16, B4: 493.88,
  C5: 523.25, Cs5: 554.37, D5: 587.33, Eb5: 622.25, E5: 659.25, F5: 698.46, Fs5: 739.99, G5: 783.99, A5: 880.0,
} as const;

const n = (f: number, d = 1): NoteEvent => ({ f, d });
const _ = null;

/** Helper to expand a sequence of chord roots + arpeggios into 4-step bars. */
function makeAccompaniment(
  bars: [number, [number, number, number, number]][]
): { bass: (NoteEvent | null)[]; harp: (NoteEvent | null)[] } {
  const bass: (NoteEvent | null)[] = [];
  const harp: (NoteEvent | null)[] = [];
  for (const [root, arp] of bars) {
    bass.push(n(root, 3.5), _, _, _);
    harp.push(n(arp[0], 1.2), n(arp[1], 1.2), n(arp[2], 1.2), n(arp[3], 1.2));
  }
  return { bass, harp };
}

// 1. REALM MAP — "Winds of Solaria" (D Dorian peaceful Celtic harp & flute, 64 steps ~20s)
const realmAcc = makeAccompaniment([
  [N.D3, [N.D4, N.A3, N.F4, N.A3]], [N.C3, [N.C4, N.G3, N.E4, N.G3]],
  [N.Bb2, [N.Bb3, N.F3, N.D4, N.F3]], [N.A2, [N.A3, N.E3, N.C4, N.E3]],
  [N.D3, [N.D4, N.A3, N.F4, N.A3]], [N.G2, [N.G3, N.D4, N.B3, N.D4]],
  [N.C3, [N.C4, N.G3, N.E4, N.G3]], [N.D3, [N.D4, N.A3, N.F4, N.A3]],
  // B-section (lifted bridge)
  [N.F2, [N.F3, N.C4, N.A4, N.C4]], [N.C3, [N.C4, N.G3, N.E4, N.G3]],
  [N.G2, [N.G3, N.D4, N.B3, N.D4]], [N.D3, [N.D4, N.A3, N.F4, N.A3]],
  [N.Bb2, [N.Bb3, N.F3, N.D4, N.F3]], [N.C3, [N.C4, N.G3, N.E4, N.G3]],
  [N.A2, [N.A3, N.E3, N.C4, N.E3]], [N.D3, [N.D4, N.A3, N.F4, N.A3]],
]);

// 2. SOLARIA HEARTLAND — "Golden Banner" (G Major warm heroic march, 64 steps ~18.5s)
const solariaAcc = makeAccompaniment([
  [N.G2, [N.G3, N.B3, N.D4, N.B3]], [N.D3, [N.D3, N.A3, N.Fs4, N.A3]],
  [N.E2, [N.E3, N.G3, N.B3, N.G3]], [N.C3, [N.C4, N.E4, N.G4, N.E4]],
  [N.G2, [N.G3, N.B3, N.D4, N.B3]], [N.C3, [N.C4, N.E4, N.G4, N.E4]],
  [N.D3, [N.D4, N.A3, N.Fs4, N.A3]], [N.G2, [N.G3, N.B3, N.D4, N.B3]],
  // B-section
  [N.E2, [N.E3, N.B3, N.G4, N.B3]], [N.B2, [N.B3, N.Fs3, N.D4, N.Fs3]],
  [N.C3, [N.C4, N.G3, N.E4, N.G3]], [N.G2, [N.G3, N.D4, N.B3, N.D4]],
  [N.A2, [N.A3, N.E4, N.C4, N.E4]], [N.C3, [N.C4, N.G3, N.E4, N.G3]],
  [N.D3, [N.D4, N.A3, N.Fs4, N.A3]], [N.G2, [N.G3, N.D4, N.B3, N.D4]],
]);

// 3. ALPINE / SUNSPIRE PEAKS — "Sunspire Frost" (E Minor crystalline mountain air, 64 steps ~19.5s)
const alpineAcc = makeAccompaniment([
  [N.E2, [N.E3, N.B3, N.G4, N.B3]], [N.D3, [N.D4, N.A3, N.Fs4, N.A3]],
  [N.C3, [N.C4, N.G3, N.E4, N.G3]], [N.B2, [N.B3, N.Fs3, N.D4, N.Fs3]],
  [N.E2, [N.E3, N.B3, N.G4, N.B3]], [N.G2, [N.G3, N.D4, N.B3, N.D4]],
  [N.A2, [N.A3, N.E4, N.C4, N.E4]], [N.B2, [N.B3, N.Fs3, N.D4, N.Fs3]],
  // B-section (soaring vista)
  [N.C3, [N.C4, N.G3, N.E4, N.G3]], [N.D3, [N.D4, N.A3, N.Fs4, N.A3]],
  [N.G2, [N.G3, N.D4, N.B3, N.D4]], [N.E2, [N.E3, N.B3, N.G4, N.B3]],
  [N.A2, [N.A3, N.E4, N.C4, N.E4]], [N.C3, [N.C4, N.G3, N.E4, N.G3]],
  [N.B2, [N.B3, N.Fs3, N.D4, N.Fs3]], [N.E2, [N.E3, N.B3, N.G4, N.B3]],
]);

// 4. ARCHIPELAGO — "Sails of the Dawn" (C Major breezy voyage, 64 steps ~17.5s)
const archAcc = makeAccompaniment([
  [N.C3, [N.C4, N.G3, N.E4, N.G3]], [N.G2, [N.G3, N.D4, N.B3, N.D4]],
  [N.A2, [N.A3, N.E4, N.C4, N.E4]], [N.F2, [N.F3, N.C4, N.A3, N.C4]],
  [N.C3, [N.C4, N.G3, N.E4, N.G3]], [N.F2, [N.F3, N.C4, N.A3, N.C4]],
  [N.G2, [N.G3, N.D4, N.B3, N.D4]], [N.C3, [N.C4, N.G3, N.E4, N.G3]],
  // B-section
  [N.F2, [N.F3, N.C4, N.A4, N.C4]], [N.G2, [N.G3, N.D4, N.B3, N.D4]],
  [N.A2, [N.A3, N.E4, N.C4, N.E4]], [N.E2, [N.E3, N.B3, N.G3, N.B3]],
  [N.F2, [N.F3, N.C4, N.A3, N.C4]], [N.D3, [N.D4, N.A3, N.F4, N.A3]],
  [N.G2, [N.G3, N.D4, N.B3, N.D4]], [N.C3, [N.C4, N.G3, N.E4, N.G3]],
]);

// 5. CINDER COAST — "Forge & Ember" (A Minor steady tactical resolve, 64 steps ~18.5s)
const cinderAcc = makeAccompaniment([
  [N.A2, [N.A3, N.E4, N.C4, N.E4]], [N.G2, [N.G3, N.D4, N.B3, N.D4]],
  [N.F2, [N.F3, N.C4, N.A3, N.C4]], [N.E2, [N.E3, N.B3, N.Gs3, N.B3]],
  [N.A2, [N.A3, N.E4, N.C4, N.E4]], [N.C3, [N.C4, N.G3, N.E4, N.G3]],
  [N.D3, [N.D4, N.A3, N.F4, N.A3]], [N.E2, [N.E3, N.B3, N.Gs3, N.B3]],
  // B-section
  [N.F2, [N.F3, N.C4, N.A3, N.C4]], [N.G2, [N.G3, N.D4, N.B3, N.D4]],
  [N.C3, [N.C4, N.G3, N.E4, N.G3]], [N.A2, [N.A3, N.E4, N.C4, N.E4]],
  [N.D3, [N.D4, N.A3, N.F4, N.A3]], [N.F2, [N.F3, N.C4, N.A3, N.C4]],
  [N.E2, [N.E3, N.B3, N.Gs3, N.B3]], [N.A2, [N.A3, N.E4, N.C4, N.E4]],
]);

// 6. OBSIDIAN CITADEL — "Citadel of Shadows" (D Minor dramatic finale, 64 steps ~18s)
const obsidianAcc = makeAccompaniment([
  [N.D3, [N.D4, N.A3, N.F4, N.A3]], [N.Bb2, [N.Bb3, N.F3, N.D4, N.F3]],
  [N.G2, [N.G3, N.D4, N.Bb3, N.D4]], [N.A2, [N.A3, N.E4, N.Cs4, N.E4]],
  [N.D3, [N.D4, N.A3, N.F4, N.A3]], [N.C3, [N.C4, N.G3, N.E4, N.G3]],
  [N.Bb2, [N.Bb3, N.F3, N.D4, N.F3]], [N.A2, [N.A3, N.E4, N.Cs4, N.E4]],
  // B-section
  [N.G2, [N.G3, N.D4, N.Bb3, N.D4]], [N.C3, [N.C4, N.G3, N.E4, N.G3]],
  [N.F2, [N.F3, N.C4, N.A3, N.C4]], [N.Bb2, [N.Bb3, N.F3, N.D4, N.F3]],
  [N.G2, [N.G3, N.D4, N.Bb3, N.D4]], [N.A2, [N.A3, N.E4, N.Cs4, N.E4]],
  [N.D3, [N.D4, N.A3, N.F4, N.A3]], [N.D3, [N.D4, N.A3, N.F4, N.A3]],
]);

// 7. IRONHOLD CPU TURN — "Iron Crown March" (32 steps ~9.5s)
const ironAcc = makeAccompaniment([
  [N.D3, [N.D3, N.A3, N.F3, N.A3]], [N.C3, [N.C3, N.G3, N.Eb3, N.G3]],
  [N.Bb2, [N.Bb2, N.F3, N.D3, N.F3]], [N.A2, [N.A2, N.E3, N.C3, N.E3]],
  [N.G2, [N.G2, N.D3, N.Bb3, N.D3]], [N.A2, [N.A2, N.E3, N.Cs4, N.E3]],
  [N.Bb2, [N.Bb2, N.F3, N.D3, N.F3]], [N.A2, [N.A2, N.E3, N.A3, N.E3]],
]);

// 8. HERO POWER — "Valor Rising" (32 steps ~8.5s)
const heroAcc = makeAccompaniment([
  [N.C3, [N.C4, N.E4, N.G4, N.C5]], [N.G2, [N.G3, N.B3, N.D4, N.G4]],
  [N.A2, [N.A3, N.C4, N.E4, N.A4]], [N.F2, [N.F3, N.A3, N.C4, N.F4]],
  [N.C3, [N.C4, N.E4, N.G4, N.C5]], [N.F2, [N.F3, N.A3, N.C4, N.F4]],
  [N.G2, [N.G3, N.B3, N.D4, N.G4]], [N.C3, [N.C4, N.E4, N.G4, N.C5]],
]);

const TRACKS: Record<Exclude<BgmTrack, 'title_screen'>, TrackDef> = {
  realm_map: {
    tempoMs: 315,
    leadWave: 'sine',
    cutoffHz: 1700,
    ...realmAcc,
    lead: [
      n(N.D5, 2), _, n(N.C5, 1), n(N.A4, 1), n(N.G4, 2), _, n(N.A4, 2), _,
      n(N.F4, 2), _, n(N.G4, 1), n(N.A4, 1), n(N.E4, 3), _, _, _,
      n(N.D5, 2), _, n(N.E5, 1), n(N.F5, 1), n(N.D5, 2), _, n(N.B4, 2), _,
      n(N.C5, 2), _, n(N.A4, 1), n(N.G4, 1), n(N.D4, 3), _, _, _,
      // B-section
      n(N.A4, 2), _, n(N.C5, 2), _, n(N.G4, 2), _, n(N.E4, 2), _,
      n(N.B4, 2), _, n(N.G4, 2), _, n(N.A4, 3), _, _, _,
      n(N.F4, 2), _, n(N.G4, 1), n(N.A4, 1), n(N.G4, 2), _, n(N.E4, 2), _,
      n(N.E4, 2), _, n(N.C4, 1), n(N.E4, 1), n(N.D4, 3.5), _, _, _,
    ],
  },

  battle_solaria: {
    tempoMs: 285,
    leadWave: 'triangle',
    cutoffHz: 1850,
    ...solariaAcc,
    lead: [
      n(N.G4, 1.5), _, n(N.B4, 1), n(N.D5, 1.5), n(N.Fs5, 2), _, n(N.D5, 2), _,
      n(N.E5, 1.5), _, n(N.D5, 1), n(N.B4, 1.5), n(N.C5, 3), _, _, _,
      n(N.B4, 1.5), _, n(N.A4, 1), n(N.G4, 1.5), n(N.E4, 2), _, n(N.G4, 2), _,
      n(N.A4, 2), _, n(N.Fs4, 2), _, n(N.G4, 3), _, _, _,
      // B-section
      n(N.E5, 2), _, n(N.G5, 1), n(N.Fs5, 1), n(N.D5, 2), _, n(N.B4, 2), _,
      n(N.C5, 2), _, n(N.E5, 1), n(N.D5, 1), n(N.B4, 3), _, _, _,
      n(N.A4, 1.5), _, n(N.B4, 1), n(N.C5, 1.5), n(N.E5, 2), _, n(N.C5, 2), _,
      n(N.D5, 2), _, n(N.A4, 2), _, n(N.G4, 3.5), _, _, _,
    ],
  },

  battle_alpine: {
    tempoMs: 305,
    leadWave: 'sine',
    cutoffHz: 1950,
    ...alpineAcc,
    lead: [
      n(N.B4, 2), _, n(N.E5, 1), n(N.G5, 1), n(N.Fs5, 2), _, n(N.D5, 2), _,
      n(N.E5, 2), _, n(N.C5, 1), n(N.A4, 1), n(N.B4, 3), _, _, _,
      n(N.G4, 2), _, n(N.A4, 1), n(N.B4, 1), n(N.D5, 2), _, n(N.B4, 2), _,
      n(N.C5, 2), _, n(N.A4, 2), _, n(N.B4, 3), _, _, _,
      // B-section
      n(N.E5, 2), _, n(N.G5, 2), _, n(N.Fs5, 2), _, n(N.A5, 2), _,
      n(N.G5, 2), _, n(N.D5, 2), _, n(N.E5, 3), _, _, _,
      n(N.C5, 2), _, n(N.B4, 1), n(N.A4, 1), n(N.G4, 2), _, n(N.E4, 2), _,
      n(N.Fs4, 2), _, n(N.B4, 2), _, n(N.E4, 3.5), _, _, _,
    ],
  },

  battle_archipelago: {
    tempoMs: 270,
    leadWave: 'triangle',
    cutoffHz: 1900,
    ...archAcc,
    lead: [
      n(N.G4, 1), n(N.C5, 1.5), _, n(N.E5, 1), n(N.D5, 2), _, n(N.B4, 2), _,
      n(N.C5, 1.5), _, n(N.A4, 1), n(N.G4, 1), n(N.A4, 3), _, _, _,
      n(N.E4, 1), n(N.G4, 1.5), _, n(N.C5, 1), n(N.A4, 2), _, n(N.C5, 2), _,
      n(N.D5, 2), _, n(N.B4, 2), _, n(N.C5, 3), _, _, _,
      // B-section
      n(N.A4, 1.5), _, n(N.C5, 1), n(N.F5, 1.5), n(N.E5, 2), _, n(N.D5, 2), _,
      n(N.C5, 1.5), _, n(N.E5, 1), n(N.C5, 1), n(N.B4, 3), _, _, _,
      n(N.A4, 1.5), _, n(N.G4, 1), n(N.F4, 1.5), n(N.F4, 2), _, n(N.A4, 2), _,
      n(N.G4, 2), _, n(N.B4, 2), _, n(N.C5, 3.5), _, _, _,
    ],
  },

  battle_cinder: {
    tempoMs: 285,
    leadWave: 'triangle',
    cutoffHz: 1650,
    ...cinderAcc,
    lead: [
      n(N.E5, 2), _, n(N.C5, 1), n(N.A4, 1), n(N.B4, 2), _, n(N.G4, 2), _,
      n(N.A4, 2), _, n(N.F4, 1), n(N.E4, 1), n(N.E4, 3), _, _, _,
      n(N.A4, 1.5), _, n(N.B4, 1), n(N.C5, 1.5), n(N.E5, 2), _, n(N.G5, 2), _,
      n(N.F5, 2), _, n(N.D5, 2), _, n(N.E5, 3), _, _, _,
      // B-section
      n(N.F5, 2), _, n(N.E5, 1), n(N.D5, 1), n(N.D5, 2), _, n(N.B4, 2), _,
      n(N.C5, 2), _, n(N.G4, 2), _, n(N.A4, 3), _, _, _,
      n(N.D5, 2), _, n(N.C5, 1), n(N.B4, 1), n(N.A4, 2), _, n(N.F4, 2), _,
      n(N.Gs4, 2), _, n(N.B4, 2), _, n(N.A4, 3.5), _, _, _,
    ],
  },

  battle_obsidian: {
    tempoMs: 280,
    leadWave: 'triangle',
    cutoffHz: 1550,
    ...obsidianAcc,
    lead: [
      n(N.A4, 2), _, n(N.D5, 1), n(N.F5, 1), n(N.D5, 2), _, n(N.Bb4, 2), _,
      n(N.C5, 2), _, n(N.Bb4, 1), n(N.G4, 1), n(N.A4, 3), _, _, _,
      n(N.F4, 2), _, n(N.G4, 1), n(N.A4, 1), n(N.G4, 2), _, n(N.E4, 2), _,
      n(N.F4, 2), _, n(N.D4, 2), _, n(N.E4, 3), _, _, _,
      // B-section
      n(N.G4, 2), _, n(N.Bb4, 1), n(N.D5, 1), n(N.C5, 2), _, n(N.G4, 2), _,
      n(N.A4, 2), _, n(N.C5, 2), _, n(N.D5, 3), _, _, _,
      n(N.Bb4, 2), _, n(N.A4, 1), n(N.G4, 1), n(N.A4, 2), _, n(N.Cs5, 2), _,
      n(N.D5, 3), _, _, _, n(N.A4, 3), _, _, _,
    ],
  },

  ironhold_turn: {
    tempoMs: 295,
    leadWave: 'triangle',
    cutoffHz: 1350,
    ...ironAcc,
    lead: [
      n(N.D4, 2), _, n(N.F4, 1), n(N.E4, 1), n(N.Eb4, 2), _, n(N.C4, 2), _,
      n(N.D4, 2), _, n(N.Bb3, 2), _, n(N.A3, 3), _, _, _,
      n(N.G4, 2), _, n(N.F4, 1), n(N.D4, 1), n(N.E4, 2), _, n(N.Cs4, 2), _,
      n(N.D4, 2), _, n(N.F4, 2), _, n(N.E4, 3), _, _, _,
    ],
  },

  hero_power: {
    tempoMs: 255,
    leadWave: 'triangle',
    cutoffHz: 2100,
    ...heroAcc,
    lead: [
      n(N.G4, 1), n(N.C5, 1), n(N.E5, 1), n(N.G5, 1.5), n(N.D5, 2), _, n(N.G5, 2), _,
      n(N.E5, 1.5), _, n(N.C5, 1), n(N.E5, 1.5), n(N.F5, 3), _, _, _,
      n(N.G5, 1.5), _, n(N.E5, 1), n(N.C5, 1.5), n(N.A4, 2), _, n(N.C5, 2), _,
      n(N.D5, 2), _, n(N.G5, 2), _, n(N.E5, 3.5), _, _, _,
    ],
  },
};

const BGM_ENABLED_KEY = 'cc_bgm_enabled_v1';
const BGM_VOLUME_KEY = 'cc_bgm_volume_v1';

function loadStoredBool(key: string, fallback: boolean): boolean {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return fallback;
    const raw = window.localStorage.getItem(key);
    if (raw === 'true') return true;
    if (raw === 'false') return false;
  } catch {
    // ignore storage errors
  }
  return fallback;
}

function loadStoredVolume(key: string, fallback: number): number {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return fallback;
    const raw = window.localStorage.getItem(key);
    if (raw !== null) {
      const n = Number(raw);
      if (Number.isFinite(n)) return Math.min(1, Math.max(0, n));
    }
  } catch {
    // ignore storage errors
  }
  return fallback;
}

let bgmCtx: AudioContext | null = null;
let masterFilter: BiquadFilterNode | null = null;
let bgmEnabled = loadStoredBool(BGM_ENABLED_KEY, true);
let bgmVolume = loadStoredVolume(BGM_VOLUME_KEY, 0.42);
let activeTrack: BgmTrack | null = null;
let stepIndex = 0;
let timerId: number | null = null;
let htmlAudio: HTMLAudioElement | null = null;
let htmlAudioUrl: string | null = null;
let fadeInTimer: number | null = null;

const CROSSFADE_MS = 600;
const FADE_STEP_MS = 30;

function fadeOutAndStop(el: HTMLAudioElement): void {
  const startVol = el.volume;
  const steps = Math.max(1, Math.round(CROSSFADE_MS / FADE_STEP_MS));
  let step = 0;
  const id = window.setInterval(() => {
    step += 1;
    const ratio = Math.max(0, 1 - step / steps);
    el.volume = Math.max(0, startVol * ratio);
    if (step >= steps) {
      window.clearInterval(id);
      el.pause();
      el.currentTime = 0;
    }
  }, FADE_STEP_MS);
}

function stopHtmlAudio(immediate = false): void {
  if (fadeInTimer !== null) {
    window.clearInterval(fadeInTimer);
    fadeInTimer = null;
  }
  if (htmlAudio) {
    const outgoing = htmlAudio;
    htmlAudio = null;
    htmlAudioUrl = null;
    if (immediate || typeof window === 'undefined' || outgoing.paused) {
      outgoing.pause();
      outgoing.currentTime = 0;
    } else {
      fadeOutAndStop(outgoing);
    }
  }
}

function playHtmlAudio(url: string): void {
  if (typeof Audio === 'undefined') return;
  if (htmlAudio && htmlAudioUrl === url) {
    if (htmlAudio.paused) {
      htmlAudio.play().catch(() => { });
    }
    return;
  }
  stopHtmlAudio(false);
  const el = new Audio(url);
  el.loop = true;
  el.volume = 0.01;
  htmlAudio = el;
  htmlAudioUrl = url;
  el.play()
    .then(() => {
      if (htmlAudio !== el) return;
      const steps = Math.max(1, Math.round(CROSSFADE_MS / FADE_STEP_MS));
      let step = 0;
      fadeInTimer = window.setInterval(() => {
        if (htmlAudio !== el) {
          if (fadeInTimer !== null) {
            window.clearInterval(fadeInTimer);
            fadeInTimer = null;
          }
          return;
        }
        step += 1;
        el.volume = Math.min(bgmVolume, (step / steps) * bgmVolume);
        if (step >= steps && fadeInTimer !== null) {
          window.clearInterval(fadeInTimer);
          fadeInTimer = null;
        }
      }, FADE_STEP_MS);
    })
    .catch(() => {
      // Browser autoplay gate: restore volume so unlockBgmAudio can play cleanly
      el.volume = bgmVolume;
    });
}

function ensureCtx(): { ctx: AudioContext; out: AudioNode } | null {
  if (typeof window === 'undefined') return null;
  if (!bgmCtx) {
    const Ctor =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctor) return null;
    bgmCtx = new Ctor();
    masterFilter = bgmCtx.createBiquadFilter();
    masterFilter.type = 'lowpass';
    masterFilter.frequency.value = 1800;
    masterFilter.Q.value = 0.7;
    masterFilter.connect(bgmCtx.destination);
  }
  if (!masterFilter) return null;
  return { ctx: bgmCtx, out: masterFilter };
}

function playVoice(
  ctx: AudioContext,
  out: AudioNode,
  freq: number,
  durationSec: number,
  type: OscillatorType,
  gainPeak: number,
  attackSec = 0.025
): void {
  if (freq <= 0) return;
  const t0 = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);

  gain.gain.setValueAtTime(0.0001, t0);
  gain.gain.linearRampToValueAtTime(gainPeak, t0 + attackSec);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + Math.max(attackSec + 0.04, durationSec));

  osc.connect(gain);
  gain.connect(out);
  osc.start(t0);
  osc.stop(t0 + durationSec + 0.03);
}

function tickStep(): void {
  if (!bgmEnabled || !activeTrack || activeTrack === 'title_screen') return;
  if (hasCustomAudio(activeTrack)) return;
  const audio = ensureCtx();
  if (!audio || audio.ctx.state !== 'running') return;

  const track = TRACKS[activeTrack];
  if (masterFilter) {
    masterFilter.frequency.setTargetAtTime(track.cutoffHz, audio.ctx.currentTime, 0.15);
  }

  const len = track.lead.length;
  const idx = stepIndex % len;
  const stepSec = track.tempoMs / 1000;

  const leadEv = track.lead[idx];
  const bassEv = track.bass[idx];
  const harpEv = track.harp[idx];

  const synthScale = bgmVolume / 0.42;
  if (leadEv) {
    playVoice(
      audio.ctx,
      audio.out,
      leadEv.f,
      (leadEv.d ?? 1) * stepSec * 0.96,
      track.leadWave,
      0.046 * synthScale,
      0.03
    );
  }
  if (bassEv) {
    playVoice(
      audio.ctx,
      audio.out,
      bassEv.f,
      (bassEv.d ?? 1) * stepSec * 0.92,
      'sine',
      0.052 * synthScale,
      0.04
    );
  }
  if (harpEv) {
    playVoice(
      audio.ctx,
      audio.out,
      harpEv.f,
      (harpEv.d ?? 1) * stepSec * 0.85,
      'triangle',
      0.02 * synthScale,
      0.012
    );
  }

  stepIndex = (stepIndex + 1) % len;
}

function startSynthLoop(track: Exclude<BgmTrack, 'title_screen'>): void {
  stopHtmlAudio();
  const def = TRACKS[track];
  tickStep();
  timerId = window.setInterval(tickStep, def.tempoMs);
}

function restartLoop(): void {
  if (timerId !== null) {
    window.clearInterval(timerId);
    timerId = null;
  }
  if (!bgmEnabled || !activeTrack || typeof window === 'undefined') {
    stopHtmlAudio();
    return;
  }

  const track = activeTrack;
  if (hasCustomAudio(track)) {
    const token = ++audioLoadToken;
    const cached = resolvedAudioUrls[track];
    if (cached) {
      playHtmlAudio(cached);
      return;
    }
    // Hold silence (no synth flash) while the scene track downloads.
    stopHtmlAudio(false);
    void resolveCustomAudioUrl(track)
      .then((url) => {
        if (token !== audioLoadToken || activeTrack !== track || !bgmEnabled) return;
        if (url) playHtmlAudio(url);
        else if (track !== 'title_screen') startSynthLoop(track);
      })
      .catch(() => {
        if (token !== audioLoadToken || activeTrack !== track || !bgmEnabled) return;
        if (track !== 'title_screen') startSynthLoop(track);
      });
    return;
  }

  stopHtmlAudio();
  if (track === 'title_screen') return;
  startSynthLoop(track);
}

export function unlockBgmAudio(): void {
  if (bgmEnabled && activeTrack && hasCustomAudio(activeTrack)) {
    const track = activeTrack;
    const cached = resolvedAudioUrls[track];
    if (cached) {
      playHtmlAudio(cached);
    } else {
      void resolveCustomAudioUrl(track).then((url) => {
        if (url && bgmEnabled && activeTrack === track) playHtmlAudio(url);
      });
    }
  }
  const audio = ensureCtx();
  if (!audio) return;
  if (audio.ctx.state === 'suspended') {
    audio.ctx
      .resume()
      .then(() => {
        if (bgmEnabled && activeTrack && !hasCustomAudio(activeTrack) && timerId === null) {
          restartLoop();
        }
      })
      .catch(() => { });
  }
}

export function setBgmTrack(track: BgmTrack | null): void {
  if (activeTrack === track && (timerId !== null || (htmlAudio && !htmlAudio.paused))) return;
  activeTrack = track;
  stepIndex = 0;
  restartLoop();
}

export function setBgmEnabled(enabled: boolean): void {
  bgmEnabled = enabled;
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.setItem(BGM_ENABLED_KEY, String(enabled));
    }
  } catch {
    // ignore storage errors
  }
  if (!enabled) {
    if (timerId !== null) {
      window.clearInterval(timerId);
      timerId = null;
    }
    stopHtmlAudio(true);
  } else if (enabled && activeTrack) {
    unlockBgmAudio();
    restartLoop();
  }
}

export function isBgmEnabled(): boolean {
  return bgmEnabled;
}

export function getBgmVolume(): number {
  return bgmVolume;
}

export function setBgmVolume(volume: number): void {
  bgmVolume = Math.min(1, Math.max(0, volume));
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.setItem(BGM_VOLUME_KEY, String(bgmVolume));
    }
  } catch {
    // ignore storage errors
  }
  if (htmlAudio && fadeInTimer === null) {
    htmlAudio.volume = bgmVolume;
  }
}
