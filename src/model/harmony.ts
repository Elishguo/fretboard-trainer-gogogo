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
  { id: 'm2', semitones: 1, label: '小二度' },
  { id: 'M2', semitones: 2, label: '大二度' },
  { id: 'm3', semitones: 3, label: '小三度' },
  { id: 'M3', semitones: 4, label: '大三度' },
  { id: 'P4', semitones: 5, label: '纯四度' },
  { id: 'TT', semitones: 6, label: '三全音' },
  { id: 'P5', semitones: 7, label: '纯五度' },
  { id: 'm6', semitones: 8, label: '小六度' },
  { id: 'M6', semitones: 9, label: '大六度' },
  { id: 'm7', semitones: 10, label: '小七度' },
  { id: 'M7', semitones: 11, label: '大七度' },
  { id: 'P8', semitones: 12, label: '纯八度' },
];

export const INVERSION_LABELS = ['原位', '第一转位', '第二转位'] as const;

export const TRIADS: readonly NamedSet[] = [
  { id: 'maj', label: '大三和弦', tones: [0, 4, 7] },
  { id: 'min', label: '小三和弦', tones: [0, 3, 7] },
  { id: 'dim', label: '减三和弦', tones: [0, 3, 6] },
  { id: 'aug', label: '增三和弦', tones: [0, 4, 8] },
];

export const SCALES: readonly NamedSet[] = [
  { id: 'major', label: '大调', tones: [0, 2, 4, 5, 7, 9, 11] },
  { id: 'naturalMinor', label: '自然小调', tones: [0, 2, 3, 5, 7, 8, 10] },
  { id: 'majorPent', label: '大调五声', tones: [0, 2, 4, 7, 9] },
  { id: 'minorPent', label: '小调五声', tones: [0, 3, 5, 7, 10] },
  { id: 'blues', label: '布鲁斯', tones: [0, 3, 5, 6, 7, 10] },
];

export const ARPEGGIOS: readonly NamedSet[] = [
  { id: 'maj', label: '大三琶音', tones: [0, 4, 7] },
  { id: 'min', label: '小三琶音', tones: [0, 3, 7] },
  { id: 'dom7', label: '属七琶音', tones: [0, 4, 7, 10] },
  { id: 'maj7', label: '大七琶音', tones: [0, 4, 7, 11] },
  { id: 'm7', label: '小七琶音', tones: [0, 3, 7, 10] },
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
