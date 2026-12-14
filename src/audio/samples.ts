import { samplePlayback } from './sampleMap';
import { getContext } from './context';

const cache = new Map<number, AudioBuffer>();
const pending = new Map<number, Promise<AudioBuffer | null>>();
let embeddedPromise: Promise<Record<string, string>> | null = null;
let generation = 0;

interface LiveNote {
  generation: number;
  source: AudioBufferSourceNode;
  gain: GainNode;
}

let live: LiveNote[] = [];

export function beginNoteGroup(): number {
  const ctx = getContext();
  generation += 1;
  const current = generation;
  if (!ctx) return current;
  const now = ctx.currentTime;
  for (const note of live) {
    fadeSource(note, now);
  }
  live = [];
  return current;
}

export async function startSample(midi: number, delaySec: number, group: number): Promise<'played' | 'missing' | 'stale'> {
  const ctx = getContext();
  if (!ctx) return 'missing';
  if (ctx.state === 'suspended') void ctx.resume();
  const playback = samplePlayback(midi);
  const buffer = await loadBuffer(ctx, playback.midi);
  if (!buffer) return 'missing';
  if (group !== generation) return 'stale';
  try {
    const source = ctx.createBufferSource();
    source.buffer = buffer;
    source.playbackRate.setValueAtTime(playback.rate, ctx.currentTime);
    const gain = ctx.createGain();
    const start = ctx.currentTime + Math.max(0, delaySec);
    const duration = buffer.duration / playback.rate;
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(0.9, start + 0.012);
    const fadeAt = start + Math.max(0.06, duration - 0.09);
    gain.gain.setValueAtTime(0.9, fadeAt);
    gain.gain.exponentialRampToValueAtTime(0.0001, fadeAt + 0.09);
    source.connect(gain);
    gain.connect(ctx.destination);
    source.start(start);
    source.stop(fadeAt + 0.1);
    const note = { generation: group, source, gain };
    live.push(note);
    source.onended = () => {
      live = live.filter((item) => item !== note);
    };
    return 'played';
  } catch {
    return 'missing';
  }
}

export function preloadMidis(midis: readonly number[]): void {
  const ctx = getContext();
  if (!ctx) return;
  for (const midi of midis) {
    void loadBuffer(ctx, samplePlayback(midi).midi);
  }
}

async function loadBuffer(ctx: AudioContext, fileMidi: number): Promise<AudioBuffer | null> {
  const cached = cache.get(fileMidi);
  if (cached) return cached;
  const existing = pending.get(fileMidi);
  if (existing) return existing;
  const job = fetchAndDecode(ctx, fileMidi);
  pending.set(fileMidi, job);
  try {
    const buffer = await job;
    if (buffer) cache.set(fileMidi, buffer);
    return buffer;
  } finally {
    pending.delete(fileMidi);
  }
}

async function fetchAndDecode(ctx: AudioContext, fileMidi: number): Promise<AudioBuffer | null> {
  try {
    const embedded = await embeddedUri(fileMidi);
    const url = embedded ?? `${import.meta.env.BASE_URL}samples/guitar/${fileMidi}.mp3`;
    const response = await fetch(url);
    if (!response.ok) return null;
    const bytes = await response.arrayBuffer();
    return await ctx.decodeAudioData(bytes.slice(0));
  } catch {
    return null;
  }
}

function embeddedUri(fileMidi: number): Promise<string | null> {
  if (import.meta.env.VITE_EMBED_SAMPLES !== '1') return Promise.resolve(null);
  embeddedPromise ??= import('virtual:guitar-samples').then((mod) => mod.samples);
  return embeddedPromise.then((samples) => samples[String(fileMidi)] ?? null);
}

function fadeSource(note: LiveNote, now: number): void {
  try {
    note.gain.gain.cancelScheduledValues(now);
    note.gain.gain.setValueAtTime(Math.max(0.0001, note.gain.gain.value), now);
    note.gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.05);
    note.source.stop(now + 0.06);
  } catch {
    // The note may already have ended.
  }
}
