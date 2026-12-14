import { midiToFrequency } from '../model/notes';

let context: AudioContext | null = null;

function ctor(): (new () => AudioContext) | null {
  if (typeof window === 'undefined') return null;
  const host = window as unknown as {
    AudioContext?: new () => AudioContext;
    webkitAudioContext?: new () => AudioContext;
  };
  return host.AudioContext ?? host.webkitAudioContext ?? null;
}

function getContext(): AudioContext | null {
  const AudioCtx = ctor();
  if (!AudioCtx) return null;
  if (!context) {
    try {
      context = new AudioCtx();
    } catch {
      return null;
    }
  }
  return context;
}

/** Call from the first tap so iOS Safari lets later notes play. */
export function unlockAudio(): void {
  const ctx = getContext();
  if (ctx && ctx.state === 'suspended') void ctx.resume();
}

export function playMidi(midi: number): void {
  const ctx = getContext();
  if (!ctx) return;
  if (ctx.state === 'suspended') void ctx.resume();
  try {
    const now = ctx.currentTime;
    const freq = midiToFrequency(midi);
    const master = ctx.createGain();
    master.gain.setValueAtTime(0.9, now);
    master.connect(ctx.destination);

    const fundamental = ctx.createOscillator();
    const fundamentalGain = ctx.createGain();
    fundamental.type = 'triangle';
    fundamental.frequency.setValueAtTime(freq, now);
    fundamentalGain.gain.setValueAtTime(0.0001, now);
    fundamentalGain.gain.exponentialRampToValueAtTime(0.22, now + 0.012);
    fundamentalGain.gain.exponentialRampToValueAtTime(0.0001, now + 1.05);
    fundamental.connect(fundamentalGain);
    fundamentalGain.connect(master);

    const shimmer = ctx.createOscillator();
    const shimmerGain = ctx.createGain();
    shimmer.type = 'sine';
    shimmer.frequency.setValueAtTime(freq * 2, now);
    shimmerGain.gain.setValueAtTime(0.0001, now);
    shimmerGain.gain.exponentialRampToValueAtTime(0.05, now + 0.01);
    shimmerGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.42);
    shimmer.connect(shimmerGain);
    shimmerGain.connect(master);

    fundamental.start(now);
    shimmer.start(now);
    fundamental.stop(now + 1.1);
    shimmer.stop(now + 0.46);
  } catch {
    // A missing or locked audio device should never block an answer.
  }
}
