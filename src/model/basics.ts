import { pitchClassAt, type FretPosition } from './fretboard';
import { mod12, spell, type PitchClass } from './notes';

/** Semitone steps of any major scale: whole, whole, half, whole, whole, whole, half. */
export const MAJOR_STEPS = ['W', 'W', 'H', 'W', 'W', 'W', 'H'] as const;

export type MajorStep = (typeof MAJOR_STEPS)[number];

export interface ScaleTone {
  pc: PitchClass;
  letter: string;
  solfege: string;
  /** Numbered notation. The octave repeat uses a dot above, written 1̇. */
  degree: string;
  stepAfter: MajorStep | null;
}

const SOLFEGE = ['Do', 'Re', 'Mi', 'Fa', 'Sol', 'La', 'Ti'] as const;

/** C D E F G A B C, with solfege and scale numbers. The last C is the octave. */
export function cMajorTones(): ScaleTone[] {
  const letters = ['C', 'D', 'E', 'F', 'G', 'A', 'B', 'C'];
  const degrees = ['1', '2', '3', '4', '5', '6', '7', '1\u0307'];
  const pcs = [0, 2, 4, 5, 7, 9, 11, 12];
  return letters.map((letter, index) => ({
    pc: mod12(pcs[index] ?? 0),
    letter,
    solfege: SOLFEGE[index % 7] ?? 'Do',
    degree: degrees[index] ?? '1',
    stepAfter: index < MAJOR_STEPS.length ? MAJOR_STEPS[index] : null,
  }));
}

export interface OpenStringGuide {
  /** 1 is the thinnest string. */
  stringNumber: number;
  stringIndex: number;
  letter: string;
  solfege: string;
}

/** String 1 → string 6, the order beginners memorise. */
export function openStringGuide(): OpenStringGuide[] {
  const highToLow = [5, 4, 3, 2, 1, 0];
  return highToLow.map((stringIndex) => {
    const pc = pitchClassAt({ stringIndex, fret: 0 });
    const letter = spell(pc, 'sharp');
    const tone = cMajorTones().find((item) => item.letter === letter && item.degree !== '1\u0307');
    return {
      stringNumber: 6 - stringIndex,
      stringIndex,
      letter,
      solfege: tone?.solfege ?? '',
    };
  });
}

export interface GuideSpot extends FretPosition {
  letter: string;
}

/**
 * Natural notes a beginner meets on frets 0–3.
 * Open strings are named on the nut; these are the fretted ones.
 */
export function lowFretNaturals(): GuideSpot[] {
  const spots = [
    { stringIndex: 5, fret: 1 },
    { stringIndex: 5, fret: 3 },
    { stringIndex: 4, fret: 1 },
    { stringIndex: 4, fret: 3 },
    { stringIndex: 3, fret: 2 },
    { stringIndex: 2, fret: 2 },
    { stringIndex: 2, fret: 3 },
    { stringIndex: 1, fret: 2 },
    { stringIndex: 1, fret: 3 },
    { stringIndex: 0, fret: 1 },
    { stringIndex: 0, fret: 3 },
  ];
  return spots.map((position) => ({
    ...position,
    letter: spell(pitchClassAt(position), 'sharp'),
  }));
}

/** One C on each string, frets 0–12. String 1 first. */
export function findCOnEachString(): GuideSpot[] {
  const spots = [
    { stringIndex: 5, fret: 8 },
    { stringIndex: 4, fret: 1 },
    { stringIndex: 3, fret: 5 },
    { stringIndex: 2, fret: 10 },
    { stringIndex: 1, fret: 3 },
    { stringIndex: 0, fret: 8 },
  ];
  return spots.map((position) => ({
    ...position,
    letter: spell(pitchClassAt(position), 'sharp'),
  }));
}

export interface GMajorDegree {
  degree: string;
  pc: PitchClass;
  letter: string;
}

/** G A B C D E F# G. */
export function gMajorDegrees(): GMajorDegree[] {
  const steps = [0, 2, 4, 5, 7, 9, 11, 12];
  const degrees = ['1', '2', '3', '4', '5', '6', '7', '1\u0307'];
  const root = 7;
  return steps.map((step, index) => {
    const pc = mod12(root + step);
    return {
      degree: degrees[index] ?? '1',
      pc,
      letter: spell(pc, 'sharp'),
    };
  });
}

export type OctaveMark = 'below' | 'above' | null;

export interface GMajorShape extends FretPosition {
  degree: string;
  letter: string;
  octave: OctaveMark;
}

/** G major from the open strings through fret 4, in the numbered-notation shape. */
export function gMajorShapes(): GMajorShape[] {
  const raw: { stringIndex: number; fret: number; degree: string; octave: OctaveMark }[] = [
    { stringIndex: 0, fret: 0, degree: '6', octave: 'below' },
    { stringIndex: 0, fret: 2, degree: '7', octave: 'below' },
    { stringIndex: 0, fret: 3, degree: '1', octave: null },
    { stringIndex: 1, fret: 0, degree: '2', octave: null },
    { stringIndex: 1, fret: 2, degree: '3', octave: null },
    { stringIndex: 1, fret: 3, degree: '4', octave: null },
    { stringIndex: 2, fret: 0, degree: '5', octave: null },
    { stringIndex: 2, fret: 2, degree: '6', octave: null },
    { stringIndex: 2, fret: 4, degree: '7', octave: null },
    { stringIndex: 3, fret: 0, degree: '1', octave: null },
    { stringIndex: 3, fret: 2, degree: '2', octave: 'above' },
    { stringIndex: 4, fret: 0, degree: '3', octave: null },
    { stringIndex: 4, fret: 1, degree: '4', octave: null },
    { stringIndex: 4, fret: 3, degree: '5', octave: null },
    { stringIndex: 5, fret: 0, degree: '6', octave: 'above' },
    { stringIndex: 5, fret: 2, degree: '7', octave: null },
    { stringIndex: 5, fret: 3, degree: '1\u0307', octave: 'above' },
  ];
  const byDegree = new Map(gMajorDegrees().map((item) => [item.degree === '1\u0307' ? '1' : item.degree, item]));
  return raw.map((spot) => {
    const key = spot.degree === '1\u0307' ? '1' : spot.degree;
    const tone = byDegree.get(key);
    return {
      ...spot,
      letter: tone?.letter ?? '',
    };
  });
}

/** Neighbouring naturals are either 1 fret (half) or 2 frets (whole) apart. */
export function semitoneGap(from: PitchClass, to: PitchClass): number {
  return mod12(to - from);
}
