import { copy } from '../copy';
import { mod12, spell, type PitchClass } from './notes';
import type { AccidentalStyle } from './types';

export interface NamedSet {
  id: string;
  label: string;
  /** Semitone offsets from the root. Root is 0. */
  tones: readonly number[];
}

export interface IntervalDef {
  id: string;
  semitones: number;
  label: string;
}

/** Minor second through the octave, tritone included. Unison is not a drill. */
export const INTERVALS: readonly IntervalDef[] = [
  { id: 'm2', semitones: 1, label: copy.music.intervals.m2 },
  { id: 'M2', semitones: 2, label: copy.music.intervals.M2 },
  { id: 'm3', semitones: 3, label: copy.music.intervals.m3 },
  { id: 'M3', semitones: 4, label: copy.music.intervals.M3 },
  { id: 'P4', semitones: 5, label: copy.music.intervals.P4 },
  { id: 'TT', semitones: 6, label: copy.music.intervals.TT },
  { id: 'P5', semitones: 7, label: copy.music.intervals.P5 },
  { id: 'm6', semitones: 8, label: copy.music.intervals.m6 },
  { id: 'M6', semitones: 9, label: copy.music.intervals.M6 },
  { id: 'm7', semitones: 10, label: copy.music.intervals.m7 },
  { id: 'M7', semitones: 11, label: copy.music.intervals.M7 },
  { id: 'P8', semitones: 12, label: copy.music.intervals.P8 },
];

export const INVERSION_LABELS = copy.music.inversions;

export const TRIADS: readonly NamedSet[] = [
  { id: 'maj', label: copy.music.triads.maj, tones: [0, 4, 7] },
  { id: 'min', label: copy.music.triads.min, tones: [0, 3, 7] },
  { id: 'dim', label: copy.music.triads.dim, tones: [0, 3, 6] },
  { id: 'aug', label: copy.music.triads.aug, tones: [0, 4, 8] },
];

export const SCALES: readonly NamedSet[] = [
  { id: 'major', label: copy.music.scales.major, tones: [0, 2, 4, 5, 7, 9, 11] },
  { id: 'naturalMinor', label: copy.music.scales.naturalMinor, tones: [0, 2, 3, 5, 7, 8, 10] },
  { id: 'majorPent', label: copy.music.scales.majorPent, tones: [0, 2, 4, 7, 9] },
  { id: 'minorPent', label: copy.music.scales.minorPent, tones: [0, 3, 5, 7, 10] },
  { id: 'blues', label: copy.music.scales.blues, tones: [0, 3, 5, 6, 7, 10] },
];

export const ARPEGGIOS: readonly NamedSet[] = [
  { id: 'maj', label: copy.music.arpeggios.maj, tones: [0, 4, 7] },
  { id: 'min', label: copy.music.arpeggios.min, tones: [0, 3, 7] },
  { id: 'dom7', label: copy.music.arpeggios.dom7, tones: [0, 4, 7, 10] },
  { id: 'maj7', label: copy.music.arpeggios.maj7, tones: [0, 4, 7, 11] },
  { id: 'm7', label: copy.music.arpeggios.m7, tones: [0, 3, 7, 10] },
];

export function findById<T extends { id: string }>(items: readonly T[], id: string): T | undefined {
  return items.find((item) => item.id === id);
}

export function pitchClassesOf(root: PitchClass, tones: readonly number[]): PitchClass[] {
  return tones.map((tone) => mod12(root + tone));
}

/** Inversion 0 keeps the root in the bass. 1 uses the next chord tone, and so on. */
export function bassPitchClass(root: PitchClass, tones: readonly number[], inversion: number): PitchClass {
  const index = ((inversion % tones.length) + tones.length) % tones.length;
  return mod12(root + (tones[index] as number));
}

export function intervalLabel(id: string): string {
  return findById(INTERVALS, id)?.label ?? id;
}

export function formatRoot(root: PitchClass, style: AccidentalStyle): string {
  return spell(root, style);
}
