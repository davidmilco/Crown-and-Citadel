import type { UnitTypeId } from '@/engine/types';

const SFX_ENABLED_KEY = 'cc_sfx_enabled_v1';

function loadSfxEnabled(): boolean {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return true;
    const raw = window.localStorage.getItem(SFX_ENABLED_KEY);
    if (raw === 'false') return false;
    if (raw === 'true') return true;
  } catch {
    // ignore storage errors
  }
  return true;
}

let audioCtx: AudioContext | null = null;
let sfxEnabled = loadSfxEnabled();

function getCtx(): AudioContext | null {
  if (!sfxEnabled || typeof window === 'undefined') return null;
  if (!audioCtx) {
    const Ctor =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctor) return null;
    audioCtx = new Ctor();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

export function setSfxEnabled(enabled: boolean): void {
  sfxEnabled = enabled;
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.setItem(SFX_ENABLED_KEY, String(enabled));
    }
  } catch {
    // ignore storage errors
  }
}

export function isSfxEnabled(): boolean {
  return sfxEnabled;
}

function playTone(
  freqStart: number,
  freqEnd: number,
  durationSec: number,
  type: OscillatorType,
  gainPeak: number,
  delaySec = 0
): void {
  const ctx = getCtx();
  if (!ctx) return;

  const t0 = ctx.currentTime + delaySec;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freqStart, t0);
  if (freqEnd !== freqStart) {
    osc.frequency.exponentialRampToValueAtTime(Math.max(20, freqEnd), t0 + durationSec);
  }

  gain.gain.setValueAtTime(0.0001, t0);
  gain.gain.linearRampToValueAtTime(gainPeak, t0 + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + durationSec);

  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(t0);
  osc.stop(t0 + durationSec + 0.02);
}

function playNoiseBurst(durationSec: number, gainPeak: number, delaySec = 0, highpassHz = 900): void {
  const ctx = getCtx();
  if (!ctx) return;

  const sampleCount = Math.max(1, Math.floor(ctx.sampleRate * durationSec));
  const buffer = ctx.createBuffer(1, sampleCount, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < sampleCount; i++) {
    data[i] = (Math.random() * 2 - 1) * (1 - i / sampleCount);
  }

  const src = ctx.createBufferSource();
  src.buffer = buffer;

  const filter = ctx.createBiquadFilter();
  filter.type = 'highpass';
  filter.frequency.value = highpassHz;

  const gain = ctx.createGain();
  const t0 = ctx.currentTime + delaySec;
  gain.gain.setValueAtTime(gainPeak, t0);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + durationSec);

  src.connect(filter);
  filter.connect(gain);
  gain.connect(ctx.destination);
  src.start(t0);
}

export function playAttackSfx(unitType: UnitTypeId, isCounter = false, delaySec = 0): void {
  const pitchShift = isCounter ? 1.18 : 1.0;

  if (unitType === 'battle_mage' || unitType === 'hero_stormmage') {
    // Shimmering arcane bolt zap
    playTone(740 * pitchShift, 260 * pitchShift, 0.22, 'sawtooth', 0.14, delaySec);
    playTone(1120 * pitchShift, 480 * pitchShift, 0.18, 'triangle', 0.12, delaySec + 0.03);
    return;
  }

  if (unitType === 'dragon') {
    // Roaring fire breath
    playNoiseBurst(0.32, 0.2, delaySec, 320);
    playTone(220 * pitchShift, 68, 0.3, 'sawtooth', 0.16, delaySec);
    return;
  }

  if (unitType === 'gryphon_riders' || unitType === 'wind_drakes' || unitType === 'hero_gryphon') {
    // Aerial wing-swoop + talon/wind strike
    playTone(880 * pitchShift, 340 * pitchShift, 0.16, 'triangle', 0.14, delaySec);
    playNoiseBurst(0.12, 0.14, delaySec + 0.04, 1600);
    return;
  }

  if (unitType === 'ballista') {
    // Crisp bowstring twang + whistling bolt + thud
    playTone(540 * pitchShift, 220 * pitchShift, 0.11, 'triangle', 0.14, delaySec);
    playNoiseBurst(0.09, 0.11, delaySec + 0.04, 1800);
    playTone(190, 95, 0.08, 'square', 0.11, delaySec + 0.12);
    return;
  }

  if (unitType === 'trebuchet' || unitType === 'galleon') {
    // Heavy siege / cannonade launch + earth-shaking impact
    playTone(unitType === 'galleon' ? 180 : 280 * pitchShift, 75, 0.2, 'triangle', 0.18, delaySec);
    playNoiseBurst(0.2, 0.22, delaySec + 0.12, 220);
    playTone(115, 42, 0.22, 'square', 0.16, delaySec + 0.12);
    return;
  }

  if (unitType === 'war_golem' || unitType === 'hero_warlord') {
    // Heavy seismic crush
    playTone(140 * pitchShift, 42, 0.24, 'sawtooth', 0.2, delaySec);
    playNoiseBurst(0.18, 0.18, delaySec + 0.02, 220);
    return;
  }

  // Steel clash (Swordsmen, Pikemen, Outriders, Knights, Paladin Hero, War Galley)
  playNoiseBurst(0.11, 0.16, delaySec, 1400);
  playTone(620 * pitchShift, 220 * pitchShift, 0.14, 'square', 0.11, delaySec);
  playTone(980 * pitchShift, 440 * pitchShift, 0.09, 'triangle', 0.09, delaySec + 0.02);
}

export function playTransportSfx(isUnload: boolean): void {
  playTone(isUnload ? 480 : 340, isUnload ? 320 : 520, 0.12, 'triangle', 0.12, 0);
}

export function playGateHitSfx(breached: boolean): void {
  playTone(160, 55, 0.2, 'square', 0.18, 0);
  playNoiseBurst(0.16, 0.2, 0.02, 350);
  if (breached) {
    playTone(110, 36, 0.38, 'sawtooth', 0.22, 0.14);
    playNoiseBurst(0.32, 0.24, 0.14, 180);
  }
}

export function playKoSfx(delaySec = 0.18): void {
  playTone(280, 70, 0.28, 'sawtooth', 0.14, delaySec);
  playNoiseBurst(0.22, 0.15, delaySec, 400);
}

export function playCaptureSfx(completed: boolean): void {
  if (completed) {
    playTone(523.25, 523.25, 0.11, 'triangle', 0.15, 0);
    playTone(659.25, 659.25, 0.11, 'triangle', 0.15, 0.1);
    playTone(783.99, 783.99, 0.24, 'triangle', 0.17, 0.2);
  } else {
    playTone(440, 523.25, 0.12, 'triangle', 0.11, 0);
  }
}

export function playHeroPowerSfx(isResonant = false): void {
  const notes = [392.0, 523.25, 659.25, 783.99];
  notes.forEach((n, i) => {
    playTone(n, n, i === 3 ? 0.34 : 0.11, 'triangle', 0.16, i * 0.085);
  });
  if (isResonant) {
    // Shimmering 2x Sister Resonance harmonic bell arpeggio
    const chime = [1046.5, 1318.5, 1567.98];
    chime.forEach((n, i) => {
      playTone(n, n * 1.01, 0.38, 'sine', 0.12, 0.22 + i * 0.075);
    });
  }
}

export function playHealSfx(): void {
  playTone(587.33, 880, 0.16, 'sine', 0.14, 0);
  playTone(880, 1174.66, 0.22, 'triangle', 0.13, 0.09);
}

export function playCritSfx(): void {
  // Crisp electric steel crit chime
  playTone(880, 1318.5, 0.11, 'triangle', 0.15, 0);
  playTone(1318.5, 1760, 0.16, 'sine', 0.13, 0.05);
}

export function playSelectSfx(): void {
  // Subtle tactile parchment/wood selection tick
  playTone(520, 660, 0.045, 'triangle', 0.055, 0);
}

export function playTurnStartSfx(isPlayer: boolean): void {
  if (isPlayer) {
    // Warm rising brass call (G4 -> D5)
    playTone(392.0, 396.0, 0.14, 'triangle', 0.1, 0);
    playTone(587.33, 592.0, 0.24, 'triangle', 0.11, 0.11);
  } else {
    // Low iron drum pulse
    playTone(130.81, 98.0, 0.18, 'sawtooth', 0.07, 0);
  }
}

export function playVictoryFanfare(): void {
  // Bright ascending medieval brass triad (G4 -> B4 -> D5 -> G5)
  const notes = [392.0, 493.88, 587.33, 783.99];
  const delays = [0, 0.11, 0.22, 0.34];
  const durs = [0.16, 0.16, 0.18, 0.55];
  notes.forEach((f, i) => {
    playTone(f, f * 1.005, durs[i], 'triangle', 0.16, delays[i]);
    playTone(f * 0.5, f * 0.5, durs[i], 'sine', 0.1, delays[i]);
  });
}

export function playDefeatFanfare(): void {
  // Somber descending minor horn cadence (D4 -> C4 -> Bb3 -> A3)
  const notes = [293.66, 261.63, 233.08, 220.0];
  const delays = [0, 0.18, 0.36, 0.56];
  const durs = [0.22, 0.22, 0.24, 0.55];
  notes.forEach((f, i) => {
    playTone(f, f * 0.99, durs[i], 'sawtooth', 0.08, delays[i]);
    playTone(f * 0.5, f * 0.5, durs[i], 'sine', 0.1, delays[i]);
  });
}

export function playMoveSfx(moveType: string, steps: number): void {
  const count = Math.min(5, Math.max(1, steps));
  for (let i = 0; i < count; i++) {
    const delay = i * 0.065;
    if (moveType === 'air') {
      playNoiseBurst(0.055, 0.05, delay, 1400);
      playTone(320, 440, 0.055, 'triangle', 0.04, delay);
    } else if (moveType === 'ship' || moveType === 'lander') {
      playNoiseBurst(0.07, 0.05, delay, 600);
      playTone(180, 140, 0.06, 'sine', 0.045, delay);
    } else if (moveType === 'horse') {
      playTone(210 + (i % 2) * 35, 130, 0.045, 'triangle', 0.07, delay);
    } else if (moveType === 'heavy' || moveType === 'wheel') {
      playTone(125, 75, 0.055, 'square', 0.05, delay);
    } else {
      playTone(260 + (i % 2) * 30, 170, 0.04, 'triangle', 0.055, delay);
    }
  }
}
