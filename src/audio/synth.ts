import { midiToFrequency } from '../model/notes';
import { getContext, isAudioRunning, resumeForPlayback, unlockAudio } from './context';
import { beginNoteGroup, startSample } from './samples';

export { isAudioRunning, unlockAudio };

export type PlayStyle = 'together' | 'sequence';

/** One guitar note. Falls back to the oscillator if the sample cannot load. */
export function playMidi(midi: number): void {
  playNotes([midi], 'together');
}

/** Several pitches at once (a chord) or as a short strum. */
export function playNotes(midis: readonly number[], style: PlayStyle = 'together'): void {
  void resumeForPlayback();
  const group = beginNoteGroup();
  midis.forEach((midi, index) => {
    const delay = style === 'sequence' ? index * 0.14 : 0;
    void startSample(midi, delay, group).then((result) => {
      if (result === 'missing') playSynth(midi, delay);
    });
  });
}

function playSynth(midi: number, delaySec = 0): void {
  const ctx = getContext();
  if (!ctx) return;
  if (ctx.state !== 'running') void ctx.resume();
  try {
    const now = ctx.currentTime + Math.max(0, delaySec);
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
