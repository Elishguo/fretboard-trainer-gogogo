import { describe, expect, it } from 'vitest';
import { positionsForPitchClass } from './fretboard';
import {
  buildShuffleQuestions,
  completeLetter,
  emptyBeginner,
  letterOrder,
  lettersInRange,
  missedSpots,
  nextLetter,
  setAccidentals,
} from './learn';

const neck = {
  enabledStrings: [0, 1, 2, 3, 4, 5],
  minFret: 0,
  maxFret: 12,
  noteFilter: 'chromatic' as const,
};

describe('learn the notes', () => {
  it('teaches C D E F G A B, then accidentals only when asked', () => {
    expect(letterOrder(false)).toEqual([0, 2, 4, 5, 7, 9, 11]);
    expect(letterOrder(true)).toEqual([0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]);
    expect(lettersInRange(letterOrder(false), neck)).toHaveLength(7);
    expect(positionsForPitchClass(0, neck).length).toBeGreaterThan(0);
  });

  it('remembers finished letters and continues at the next one', () => {
    const started = completeLetter(emptyBeginner(), 0);
    expect(nextLetter(started, letterOrder(false))).toBe(2);
    expect(started.shuffleDone).toBe(false);
    const again = completeLetter(started, 0);
    expect(again.completed).toEqual([0]);
  });

  it('shows spots the player missed', () => {
    const targets = [
      { stringIndex: 0, fret: 8 },
      { stringIndex: 1, fret: 3 },
    ];
    expect(missedSpots(targets, [{ stringIndex: 0, fret: 8 }])).toEqual([{ stringIndex: 1, fret: 3 }]);
  });

  it('mixes name and find questions from studied letters only', () => {
    const questions = buildShuffleQuestions(neck, [0, 2], () => 0, 6);
    expect(questions).toHaveLength(6);
    expect(questions.map((question) => question.mode)).toEqual(['name', 'find', 'name', 'find', 'name', 'find']);
    expect(new Set(questions.map((question) => question.pitchClass))).toEqual(new Set([0]));
  });

  it('asks for another mixed round after sharps are turned on', () => {
    const done = { ...emptyBeginner(), shuffleDone: true, completed: [0] };
    expect(setAccidentals(done, true).shuffleDone).toBe(false);
    expect(setAccidentals(done, false).shuffleDone).toBe(true);
  });
});