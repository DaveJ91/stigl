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
 * Play a warm, pitched alpine chime scaled to the wildlife rarity tier.
 */
export function playMatchSound(tier: RarityTier, muted: boolean) {
  if (muted) return;
  if (tier === 0) {
    // Soft descending fog tone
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
    playTone(f, tier >= 5 ? 0.34 : 0.22, i * 0.065, "triangle", 0.075);
  });
}

export function playWrongSound(muted: boolean) {
  if (muted) return;
  // Soft wooden knock (non-harsh!)
  playTone(175, 0.09, 0, "sine", 0.055);
  playTone(145, 0.11, 0.05, "sine", 0.045);
}

export function playTickSound(muted: boolean) {
  if (muted) return;
  playTone(880, 0.045, 0, "sine", 0.028);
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
}
