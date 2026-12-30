import type { RarityTier } from "@/types/game";

let audioCtx: AudioContext | null = null;

function getCtx(): AudioContext | null {
  if (typeof window === "undefined") return null;
  if (!audioCtx) {
    const AudioContextClass =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioContextClass) return null;
    audioCtx = new AudioContextClass();
  }
  if (audioCtx.state === "suspended") {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function playTone(
  freq: number,
  durationSec: number,
  delaySec = 0,
  type: OscillatorType = "triangle",
  gainPeak = 0.08
) {
  const ctx = getCtx();
  if (!ctx) return;

  const now = ctx.currentTime + delaySec;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);

  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(gainPeak, now + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);

  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + durationSec + 0.02);
}

/**
 * Synthesizes an authentic warm metallic Bavarian brass cowbell (Kuhglocke)
 * with detuned alpine bell partials and a gentle distant valley echo.
 */
export function playCowbellSound(muted: boolean, gentle = false) {
  if (muted) return;
  const ctx = getCtx();
  if (!ctx) return;

  const ring = (delaySec: number, volScale: number, pitchShift = 1) => {
    const now = ctx.currentTime + delaySec;
    // Characteristic hammered alpine brass bell partials (warm fundamental + metallic overtones)
    const partials: Array<[number, OscillatorType, number, number]> = [
      [524 * pitchShift, "triangle", 0.58, 0.085 * volScale],
      [786 * pitchShift, "sine", 0.44, 0.055 * volScale],
      [1192 * pitchShift, "triangle", 0.24, 0.032 * volScale],
      [1640 * pitchShift, "sine", 0.14, 0.016 * volScale],
    ];

    partials.forEach(([freq, type, dur, peak]) => {
      const osc = ctx.createOscillator();
      const filter = ctx.createBiquadFilter();
      const gain = ctx.createGain();

      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);

      filter.type = "bandpass";
      filter.frequency.setValueAtTime(freq, now);
      filter.Q.setValueAtTime(2.6, now);

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(Math.max(0.0002, peak), now + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + dur + 0.03);
    });
  };

  if (gentle) {
    ring(0, 0.55, 1.0);
  } else {
    // Classic double-swing Alm cowbell "Kling-Klang!" with soft mountain echo
    ring(0, 1.0, 1.0);
    ring(0.24, 0.72, 0.94);
    ring(0.56, 0.22, 1.0);
  }
}

/**
 * Play a warm, pitched alpine chime scaled to the wildlife rarity tier.
 */
export function playMatchSound(tier: RarityTier, muted: boolean) {
  if (muted) return;
  if (tier === 0) {
    // Soft descending alpine fog tone
    playTone(260, 0.18, 0, "sine", 0.05);
    playTone(210, 0.24, 0.12, "sine", 0.045);
    return;
  }

  // Warm major pentatonic alpine progression scaled by rarity!
  const chords: Record<Exclude<RarityTier, 0>, number[]> = {
    1: [392.0, 493.88], // G4 -> B4 (Spatz)
    2: [440.0, 554.37], // A4 -> C#5 (Oachkatzl)
    3: [493.88, 587.33, 739.99], // B4 -> D5 -> F#5 (Rotfuchs)
    4: [523.25, 659.25, 783.99], // C5 -> E5 -> G5 (Mankei)
    5: [587.33, 739.99, 880.0, 1174.66], // D5 major arpeggio (Gams)
    6: [523.25, 659.25, 783.99, 1046.5, 1318.5], // Golden Eagle shimmer fanfare!
  };

  const notes = chords[tier];
  notes.forEach((f, i) => {
    playTone(f, tier >= 5 ? 0.36 : 0.22, i * 0.065, "triangle", 0.075);
  });

  // Add a bright alpine cowbell shimmer on Chamois & Golden Eagle!
  if (tier >= 5) {
    playCowbellSound(muted, true);
  }
}

export function playWrongSound(muted: boolean) {
  if (muted) return;
  // Soft wooden alpine knock (non-harsh!)
  playTone(175, 0.09, 0, "sine", 0.055);
  playTone(145, 0.11, 0.05, "sine", 0.045);
}

export function playTickSound(muted: boolean) {
  if (muted) return;
  // Soft muted cowbell tap for the final 5 seconds
  playTone(740, 0.06, 0, "triangle", 0.028);
}

export function playHintSound(muted: boolean) {
  if (muted) return;
  playTone(587.33, 0.14, 0, "sine", 0.05);
  playTone(880.0, 0.2, 0.08, "sine", 0.05);
}

export function playFinishFanfare(earnedWolpertinger: boolean, muted: boolean) {
  if (muted) return;
  const seq = earnedWolpertinger
    ? [523.25, 659.25, 783.99, 1046.5, 1318.5, 1567.98]
    : [440.0, 554.37, 659.25, 880.0];
  seq.forEach((f, i) => {
    playTone(f, 0.35, i * 0.08, "triangle", 0.075);
  });
  playCowbellSound(muted, false);
}
