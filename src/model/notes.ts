import type { AccidentalStyle, NoteFilter } from './types';

/** Pitch class 0 is C, 11 is B. */
export type PitchClass = number;

export const PITCH_CLASS_COUNT = 12;

export const SHARP_NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'] as const;

export const FLAT_NAMES = ['C', 'Db', 'D', 'Eb', 'E', 'F', 'Gb', 'G', 'Ab', 'A', 'Bb', 'B'] as const;

/** C D E F G A B. */
export const NATURAL_PITCH_CLASSES = [0, 2, 4, 5, 7, 9, 11] as const;

export function mod12(value: number): PitchClass {
  return ((value % 12) + 12) % 12;
}

export function isNatural(pitchClass: PitchClass): boolean {
  return (NATURAL_PITCH_CLASSES as readonly number[]).includes(mod12(pitchClass));
}

export function spell(pitchClass: PitchClass, style: AccidentalStyle): string {
  const index = mod12(pitchClass);
  return style === 'flat' ? FLAT_NAMES[index] : SHARP_NAMES[index];
}

export interface NoteButton {
  pc: PitchClass;
  label: string;
}

export function noteButtons(filter: NoteFilter, style: AccidentalStyle): NoteButton[] {
  const classes = filter === 'naturals' ? NATURAL_PITCH_CLASSES : [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11];
  return classes.map((pc) => ({ pc, label: spell(pc, style) }));
}

/** Equal temperament, A4 = 440 Hz. MIDI 69 is A4. */
export function midiToFrequency(midi: number): number {
  return 440 * 2 ** ((midi - 69) / 12);
}
