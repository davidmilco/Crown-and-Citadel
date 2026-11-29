/**
 * Procedural 16-bit Fantasy Chiptune / FM Music Sequencer (WebAudio).
 * Zero external audio assets — loops distinct musical themes per screen/faction/Hero Power.
 */

export type BgmTrack =
  | 'realm_map'
  | 'solaria_turn'
  | 'ironhold_turn'
  | 'hero_power';

interface StepNote {
  lead?: number; // Hz
  bass?: number; // Hz
  arp?: number; // Hz
}

// Musical note frequencies (Hz)
const N = {
  G2: 98.0,
  A2: 110.0,
  Bb2: 116.54,
  B2: 123.47,
  C3: 130.81,
  D3: 146.83,
  Eb3: 155.56,
  E3: 164.81,
  F3: 174.61,
  G3: 196.0,
  A3: 220.0,
  Bb3: 233.08,
  B3: 246.94,
  C4: 261.63,
  D4: 293.66,
  Eb4: 311.13,
  E4: 329.63,
  F4: 349.23,
  G4: 392.0,
  A4: 440.0,
  Bb4: 466.16,
  B4: 493.88,
  C5: 523.25,
  D5: 587.33,
  Eb5: 622.25,
  E5: 659.25,
  F5: 698.46,
  G5: 783.99,
};

const TRACKS: Record<BgmTrack, { tempoMs: number; steps: StepNote[] }> = {
  // Warm, adventurous medieval harp & flute theme for the Campaign Realm Map
  realm_map: {
    tempoMs: 260,
    steps: [
      { lead: N.D4, bass: N.D3, arp: N.A3 },
      { arp: N.D4 },
      { lead: N.F4, arp: N.A3 },
      { lead: N.A4, bass: N.A2, arp: N.F4 },
      { lead: N.G4, bass: N.G2, arp: N.D4 },
      { arp: N.G4 },
      { lead: N.F4, arp: N.D4 },
      { lead: N.E4, bass: N.A2, arp: N.C4 },
      { lead: N.D4, bass: N.Bb2, arp: N.F3 },
      { arp: N.Bb3 },
      { lead: N.G4, arp: N.D4 },
      { lead: N.A4, bass: N.C3, arp: N.E4 },
      { lead: N.F4, bass: N.D3, arp: N.A3 },
      { lead: N.E4, arp: N.A3 },
      { lead: N.D4, bass: N.A2, arp: N.F3 },
      { arp: N.A3 },
    ],
  },

  // Heroic, upbeat Solarian marching theme
  solaria_turn: {
    tempoMs: 185,
    steps: [
      { lead: N.C5, bass: N.C3, arp: N.G3 },
      { arp: N.E4 },
      { lead: N.G4, bass: N.G2, arp: N.C4 },
      { lead: N.A4, arp: N.E4 },
      { lead: N.G4, bass: N.C3, arp: N.G3 },
      { lead: N.E4, arp: N.C4 },
      { lead: N.C4, bass: N.G2, arp: N.G3 },
      { arp: N.E4 },
      { lead: N.F4, bass: N.F3, arp: N.C4 },
      { lead: N.A4, arp: N.F4 },
      { lead: N.G4, bass: N.C3, arp: N.E4 },
      { lead: N.E4, arp: N.C4 },
      { lead: N.D4, bass: N.G2, arp: N.B3 },
      { lead: N.G4, arp: N.D4 },
      { lead: N.E4, bass: N.C3, arp: N.G3 },
      { arp: N.C4 },
    ],
  },

  // Driving minor-key Ironhold war-march
  ironhold_turn: {
    tempoMs: 185,
    steps: [
      { lead: N.D4, bass: N.D3 },
      { bass: N.D3 },
      { lead: N.F4, bass: N.A2 },
      { lead: N.E4, bass: N.D3 },
      { lead: N.D4, bass: N.Bb2 },
      { lead: N.C4, bass: N.Bb2 },
      { lead: N.Bb3, bass: N.A2 },
      { bass: N.A2 },
      { lead: N.Eb4, bass: N.C3 },
      { lead: N.D4, bass: N.C3 },
      { lead: N.C4, bass: N.G2 },
      { lead: N.Bb3, bass: N.A2 },
      { lead: N.A3, bass: N.D3 },
      { lead: N.D4, bass: N.A2 },
      { lead: N.C4, bass: N.A2 },
      { bass: N.A2 },
    ],
  },

  // Electrifying Hero Power triumphant fanfare loop!
  hero_power: {
    tempoMs: 145,
    steps: [
      { lead: N.G4, bass: N.C3, arp: N.E4 },
      { lead: N.C5, arp: N.G4 },
      { lead: N.E5, bass: N.G2, arp: N.C5 },
      { lead: N.G5, arp: N.E5 },
      { lead: N.F5, bass: N.F3, arp: N.C5 },
      { lead: N.E5, arp: N.A4 },
      { lead: N.D5, bass: N.G2, arp: N.B4 },
      { lead: N.C5, arp: N.G4 },
      { lead: N.D5, bass: N.F3, arp: N.A4 },
      { lead: N.E5, arp: N.C5 },
      { lead: N.F5, bass: N.G2, arp: N.D5 },
      { lead: N.G5, arp: N.B4 },
      { lead: N.E5, bass: N.C3, arp: N.G4 },
      { lead: N.D5, arp: N.G4 },
      { lead: N.C5, bass: N.G2, arp: N.E4 },
      { arp: N.G4 },
    ],
  },
};

let bgmCtx: AudioContext | null = null;
let bgmEnabled = true;
let currentTrack: BgmTrack | null = null;
let stepIndex = 0;
let timerId: number | null = null;

function ensureCtx(): AudioContext | null {
  if (!bgmEnabled || typeof window === 'undefined') return null;
  if (!bgmCtx) {
    const Ctor =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctor) return null;
    bgmCtx = new Ctor();
  }
  if (bgmCtx.state === 'suspended') {
    bgmCtx.resume().catch(() => {});
  }
  return bgmCtx;
}

function triggerVoice(
  ctx: AudioContext,
  freq: number,
  durationSec: number,
  type: OscillatorType,
  peakGain: number
): void {
  const t0 = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);

  gain.gain.setValueAtTime(0.0001, t0);
  gain.gain.linearRampToValueAtTime(peakGain, t0 + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + durationSec);

  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(t0);
  osc.stop(t0 + durationSec + 0.02);
}

function tick(): void {
  if (!bgmEnabled || !currentTrack) return;
  const ctx = ensureCtx();
  if (!ctx || ctx.state !== 'running') return;

  const track = TRACKS[currentTrack];
  const note = track.steps[stepIndex % track.steps.length];
  stepIndex += 1;

  const dur = (track.tempoMs / 1000) * 0.88;
  if (note.lead) {
    triggerVoice(
      ctx,
      note.lead,
      dur,
      currentTrack === 'ironhold_turn' ? 'sawtooth' : 'triangle',
      currentTrack === 'ironhold_turn' ? 0.045 : 0.075
    );
  }
  if (note.bass) {
    triggerVoice(ctx, note.bass, dur * 1.1, 'square', 0.032);
  }
  if (note.arp) {
    triggerVoice(ctx, note.arp, dur * 0.65, 'sine', 0.035);
  }
}

export function setBgmTrack(track: BgmTrack | null): void {
  if (track === currentTrack) return;
  currentTrack = track;
  stepIndex = 0;

  if (timerId !== null) {
    window.clearInterval(timerId);
    timerId = null;
  }

  if (track && bgmEnabled && typeof window !== 'undefined') {
    const tempo = TRACKS[track].tempoMs;
    timerId = window.setInterval(tick, tempo);
  }
}

export function unlockBgmAudio(): void {
  if (!bgmEnabled) return;
  ensureCtx();
}

export function setBgmEnabled(enabled: boolean): void {
  bgmEnabled = enabled;
  if (!enabled && timerId !== null) {
    window.clearInterval(timerId);
    timerId = null;
  } else if (enabled && currentTrack && typeof window !== 'undefined') {
    ensureCtx();
    if (timerId === null) {
      timerId = window.setInterval(tick, TRACKS[currentTrack].tempoMs);
    }
  }
}

export function isBgmEnabled(): boolean {
  return bgmEnabled;
}
