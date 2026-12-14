import { pitchClassAt, positionsForPitchClass, type BoardScope, type FretPosition } from './fretboard';
import { makeFindQuestion, makeNameQuestion, type NoteQuestion } from './quiz';
import { pick } from './random';

/** C D E F G A B, then the accidentals in between for the optional second pass. */
export const NATURAL_LETTERS = [0, 2, 4, 5, 7, 9, 11] as const;
export const ACCIDENTAL_LETTERS = [1, 3, 6, 8, 10] as const;

export interface BeginnerProgress {
  /** Pitch classes whose try-step was completed. */
  completed: number[];
  /** When true, the pass also teaches C# D# F# G# A#. */
  accidentals: boolean;
  shuffleDone: boolean;
}

export function emptyBeginner(): BeginnerProgress {
  return { completed: [], accidentals: false, shuffleDone: false };
}

export function letterOrder(accidentals: boolean): number[] {
  if (!accidentals) return [...NATURAL_LETTERS];
  return [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11];
}

export function lettersInRange(order: readonly number[], scope: BoardScope): number[] {
  return order.filter((pc) => positionsForPitchClass(pc, scope).length > 0);
}

export function nextLetter(progress: BeginnerProgress, available: readonly number[]): number | null {
  return available.find((pc) => !progress.completed.includes(pc)) ?? null;
}

export function completeLetter(progress: BeginnerProgress, pc: number): BeginnerProgress {
  if (progress.completed.includes(pc)) return progress;
  return { ...progress, completed: [...progress.completed, pc], shuffleDone: false };
}

export function setAccidentals(progress: BeginnerProgress, accidentals: boolean): BeginnerProgress {
  if (progress.accidentals === accidentals) return progress;
  return { ...progress, accidentals, shuffleDone: accidentals ? false : progress.shuffleDone };
}

/** Half name-the-note, half find-the-note, only from letters the learner has studied. */
export function buildShuffleQuestions(
  scope: BoardScope,
  letters: readonly number[],
  rng: () => number,
  count = 10,
): NoteQuestion[] {
  const usable = letters.filter((pc) => positionsForPitchClass(pc, scope).length > 0);
  if (usable.length === 0) return [];
  const questions: NoteQuestion[] = [];
  for (let index = 0; index < count; index += 1) {
    const pc = pick(usable, rng);
    const spots = positionsForPitchClass(pc, scope);
    if (index % 2 === 0) {
      questions.push(makeNameQuestion(scope, rng, pick(spots, rng)));
    } else {
      questions.push(makeFindQuestion(scope, rng, pc));
    }
  }
  return questions;
}

export function sameSpot(a: FretPosition, b: FretPosition): boolean {
  return a.stringIndex === b.stringIndex && a.fret === b.fret;
}

export function missedSpots(targets: readonly FretPosition[], found: readonly FretPosition[]): FretPosition[] {
  return targets.filter((target) => !found.some((spot) => sameSpot(spot, target)));
}

export function letterOf(position: FretPosition): number {
  return pitchClassAt(position);
}
