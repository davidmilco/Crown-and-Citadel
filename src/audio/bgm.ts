/**
 * Warm Procedural 16-bit Fantasy Soundtrack Sequencer (WebAudio).
 * Uses low-pass filtered flute/lute/harp/cello voices, legato phrasing,
 * and 64-step (~18-22s) multi-section A-A'-B-A melodies matched to each map biome.
 */

export type BgmTrack =
  | 'realm_map'
  | 'battle_solaria'
  | 'battle_alpine'
  | 'battle_archipelago'
  | 'battle_cinder'
  | 'battle_obsidian'
  | 'ironhold_turn'
  | 'hero_power';

export const BATTLE_TRACKS: BgmTrack[] = [
  'battle_solaria',
  'battle_alpine',
  'battle_archipelago',
  'battle_cinder',
  'battle_obsidian',
];

export const TRACK_TITLES: Record<BgmTrack, string> = {
  realm_map: 'Winds of Solaria',
  battle_solaria: 'Golden Banner',
  battle_alpine: 'Sunspire Frost',
  battle_archipelago: 'Sails of the Dawn',
  battle_cinder: 'Forge & Ember',
  battle_obsidian: 'Citadel of Shadows',
  ironhold_turn: 'Iron Crown March',
  hero_power: 'Valor Rising',
};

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

const TRACKS: Record<BgmTrack, TrackDef> = {
  realm_map: {
    tempoMs: 315,
    leadWave: 'sine',
    cutoffHz: 1700,
    ...realmAcc,
    lead: [
      n(N.D5, 2), _, n(N.C5, 1), n(N.A4, 1),   n(N.G4, 2), _, n(N.A4, 2), _,
      n(N.F4, 2), _, n(N.G4, 1), n(N.A4, 1),   n(N.E4, 3), _, _, _,
      n(N.D5, 2), _, n(N.E5, 1), n(N.F5, 1),   n(N.D5, 2), _, n(N.B4, 2), _,
      n(N.C5, 2), _, n(N.A4, 1), n(N.G4, 1),   n(N.D4, 3), _, _, _,
      // B-section
      n(N.A4, 2), _, n(N.C5, 2), _,            n(N.G4, 2), _, n(N.E4, 2), _,
      n(N.B4, 2), _, n(N.G4, 2), _,            n(N.A4, 3), _, _, _,
      n(N.F4, 2), _, n(N.G4, 1), n(N.A4, 1),   n(N.G4, 2), _, n(N.E4, 2), _,
      n(N.E4, 2), _, n(N.C4, 1), n(N.E4, 1),   n(N.D4, 3.5), _, _, _,
    ],
  },

  battle_solaria: {
    tempoMs: 285,
    leadWave: 'triangle',
    cutoffHz: 1850,
    ...solariaAcc,
    lead: [
      n(N.G4, 1.5), _, n(N.B4, 1), n(N.D5, 1.5),  n(N.Fs5, 2), _, n(N.D5, 2), _,
      n(N.E5, 1.5), _, n(N.D5, 1), n(N.B4, 1.5),  n(N.C5, 3), _, _, _,
      n(N.B4, 1.5), _, n(N.A4, 1), n(N.G4, 1.5),  n(N.E4, 2), _, n(N.G4, 2), _,
      n(N.A4, 2), _, n(N.Fs4, 2), _,              n(N.G4, 3), _, _, _,
      // B-section
      n(N.E5, 2), _, n(N.G5, 1), n(N.Fs5, 1),     n(N.D5, 2), _, n(N.B4, 2), _,
      n(N.C5, 2), _, n(N.E5, 1), n(N.D5, 1),      n(N.B4, 3), _, _, _,
      n(N.A4, 1.5), _, n(N.B4, 1), n(N.C5, 1.5),  n(N.E5, 2), _, n(N.C5, 2), _,
      n(N.D5, 2), _, n(N.A4, 2), _,               n(N.G4, 3.5), _, _, _,
    ],
  },

  battle_alpine: {
    tempoMs: 305,
    leadWave: 'sine',
    cutoffHz: 1950,
    ...alpineAcc,
    lead: [
      n(N.B4, 2), _, n(N.E5, 1), n(N.G5, 1),      n(N.Fs5, 2), _, n(N.D5, 2), _,
      n(N.E5, 2), _, n(N.C5, 1), n(N.A4, 1),      n(N.B4, 3), _, _, _,
      n(N.G4, 2), _, n(N.A4, 1), n(N.B4, 1),      n(N.D5, 2), _, n(N.B4, 2), _,
      n(N.C5, 2), _, n(N.A4, 2), _,               n(N.B4, 3), _, _, _,
      // B-section
      n(N.E5, 2), _, n(N.G5, 2), _,               n(N.Fs5, 2), _, n(N.A5, 2), _,
      n(N.G5, 2), _, n(N.D5, 2), _,               n(N.E5, 3), _, _, _,
      n(N.C5, 2), _, n(N.B4, 1), n(N.A4, 1),      n(N.G4, 2), _, n(N.E4, 2), _,
      n(N.Fs4, 2), _, n(N.B4, 2), _,              n(N.E4, 3.5), _, _, _,
    ],
  },

  battle_archipelago: {
    tempoMs: 270,
    leadWave: 'triangle',
    cutoffHz: 1900,
    ...archAcc,
    lead: [
      n(N.G4, 1), n(N.C5, 1.5), _, n(N.E5, 1),    n(N.D5, 2), _, n(N.B4, 2), _,
      n(N.C5, 1.5), _, n(N.A4, 1), n(N.G4, 1),    n(N.A4, 3), _, _, _,
      n(N.E4, 1), n(N.G4, 1.5), _, n(N.C5, 1),    n(N.A4, 2), _, n(N.C5, 2), _,
      n(N.D5, 2), _, n(N.B4, 2), _,               n(N.C5, 3), _, _, _,
      // B-section
      n(N.A4, 1.5), _, n(N.C5, 1), n(N.F5, 1.5),  n(N.E5, 2), _, n(N.D5, 2), _,
      n(N.C5, 1.5), _, n(N.E5, 1), n(N.C5, 1),    n(N.B4, 3), _, _, _,
      n(N.A4, 1.5), _, n(N.G4, 1), n(N.F4, 1.5),  n(N.F4, 2), _, n(N.A4, 2), _,
      n(N.G4, 2), _, n(N.B4, 2), _,               n(N.C5, 3.5), _, _, _,
    ],
  },

  battle_cinder: {
    tempoMs: 285,
    leadWave: 'triangle',
    cutoffHz: 1650,
    ...cinderAcc,
    lead: [
      n(N.E5, 2), _, n(N.C5, 1), n(N.A4, 1),      n(N.B4, 2), _, n(N.G4, 2), _,
      n(N.A4, 2), _, n(N.F4, 1), n(N.E4, 1),      n(N.E4, 3), _, _, _,
      n(N.A4, 1.5), _, n(N.B4, 1), n(N.C5, 1.5),  n(N.E5, 2), _, n(N.G5, 2), _,
      n(N.F5, 2), _, n(N.D5, 2), _,               n(N.E5, 3), _, _, _,
      // B-section
      n(N.F5, 2), _, n(N.E5, 1), n(N.D5, 1),      n(N.D5, 2), _, n(N.B4, 2), _,
      n(N.C5, 2), _, n(N.G4, 2), _,               n(N.A4, 3), _, _, _,
      n(N.D5, 2), _, n(N.C5, 1), n(N.B4, 1),      n(N.A4, 2), _, n(N.F4, 2), _,
      n(N.Gs4, 2), _, n(N.B4, 2), _,              n(N.A4, 3.5), _, _, _,
    ],
  },

  battle_obsidian: {
    tempoMs: 280,
    leadWave: 'triangle',
    cutoffHz: 1550,
    ...obsidianAcc,
    lead: [
      n(N.A4, 2), _, n(N.D5, 1), n(N.F5, 1),      n(N.D5, 2), _, n(N.Bb4, 2), _,
      n(N.C5, 2), _, n(N.Bb4, 1), n(N.G4, 1),     n(N.A4, 3), _, _, _,
      n(N.F4, 2), _, n(N.G4, 1), n(N.A4, 1),      n(N.G4, 2), _, n(N.E4, 2), _,
      n(N.F4, 2), _, n(N.D4, 2), _,               n(N.E4, 3), _, _, _,
      // B-section
      n(N.G4, 2), _, n(N.Bb4, 1), n(N.D5, 1),     n(N.C5, 2), _, n(N.G4, 2), _,
      n(N.A4, 2), _, n(N.C5, 2), _,               n(N.D5, 3), _, _, _,
      n(N.Bb4, 2), _, n(N.A4, 1), n(N.G4, 1),     n(N.A4, 2), _, n(N.Cs5, 2), _,
      n(N.D5, 3), _, _, _,                        n(N.A4, 3), _, _, _,
    ],
  },

  ironhold_turn: {
    tempoMs: 295,
    leadWave: 'triangle',
    cutoffHz: 1350,
    ...ironAcc,
    lead: [
      n(N.D4, 2), _, n(N.F4, 1), n(N.E4, 1),      n(N.Eb4, 2), _, n(N.C4, 2), _,
      n(N.D4, 2), _, n(N.Bb3, 2), _,              n(N.A3, 3), _, _, _,
      n(N.G4, 2), _, n(N.F4, 1), n(N.D4, 1),      n(N.E4, 2), _, n(N.Cs4, 2), _,
      n(N.D4, 2), _, n(N.F4, 2), _,               n(N.E4, 3), _, _, _,
    ],
  },

  hero_power: {
    tempoMs: 255,
    leadWave: 'triangle',
    cutoffHz: 2100,
    ...heroAcc,
    lead: [
      n(N.G4, 1), n(N.C5, 1), n(N.E5, 1), n(N.G5, 1.5),  n(N.D5, 2), _, n(N.G5, 2), _,
      n(N.E5, 1.5), _, n(N.C5, 1), n(N.E5, 1.5),         n(N.F5, 3), _, _, _,
      n(N.G5, 1.5), _, n(N.E5, 1), n(N.C5, 1.5),         n(N.A4, 2), _, n(N.C5, 2), _,
      n(N.D5, 2), _, n(N.G5, 2), _,                      n(N.E5, 3.5), _, _, _,
    ],
  },
};

let bgmCtx: AudioContext | null = null;
let masterFilter: BiquadFilterNode | null = null;
let bgmEnabled = true;
let activeTrack: BgmTrack | null = null;
let stepIndex = 0;
let timerId: number | null = null;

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
  if (!bgmEnabled || !activeTrack) return;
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

  if (leadEv) {
    playVoice(
      audio.ctx,
      audio.out,
      leadEv.f,
      (leadEv.d ?? 1) * stepSec * 0.96,
      track.leadWave,
      0.046,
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
      0.052,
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
      0.02,
      0.012
    );
  }

  stepIndex = (stepIndex + 1) % len;
}

function restartLoop(): void {
  if (timerId !== null) {
    window.clearInterval(timerId);
    timerId = null;
  }
  if (!bgmEnabled || !activeTrack || typeof window === 'undefined') return;
  const track = TRACKS[activeTrack];
  tickStep();
  timerId = window.setInterval(tickStep, track.tempoMs);
}

export function unlockBgmAudio(): void {
  const audio = ensureCtx();
  if (!audio) return;
  if (audio.ctx.state === 'suspended') {
    audio.ctx
      .resume()
      .then(() => {
        if (bgmEnabled && activeTrack && timerId === null) {
          restartLoop();
        }
      })
      .catch(() => {});
  }
}

export function setBgmTrack(track: BgmTrack | null): void {
  if (activeTrack === track && timerId !== null) return;
  activeTrack = track;
  stepIndex = 0;
  restartLoop();
}

export function setBgmEnabled(enabled: boolean): void {
  bgmEnabled = enabled;
  if (!enabled && timerId !== null) {
    window.clearInterval(timerId);
    timerId = null;
  } else if (enabled && activeTrack) {
    unlockBgmAudio();
    restartLoop();
  }
}

export function isBgmEnabled(): boolean {
  return bgmEnabled;
}
