import { describe, expect, it } from 'vitest';
import { pitchClassAt } from './fretboard';
import { spell } from './notes';
import {
  MAJOR_STEPS,
  cMajorTones,
  findCOnEachString,
  gMajorDegrees,
  gMajorShapes,
  lowFretNaturals,
  openStringGuide,
  semitoneGap,
} from './basics';

describe('music basics', () => {
  it('lines up C major letters, solfege, and numbers with whole and half steps', () => {
    const tones = cMajorTones();
    expect(tones.map((tone) => tone.letter)).toEqual(['C', 'D', 'E', 'F', 'G', 'A', 'B', 'C']);
    expect(tones.map((tone) => tone.solfege)).toEqual(['Do', 'Re', 'Mi', 'Fa', 'Sol', 'La', 'Ti', 'Do']);
    expect(tones.map((tone) => tone.degree.replace('\u0307', ''))).toEqual(['1', '2', '3', '4', '5', '6', '7', '1']);
    expect(tones.slice(0, -1).map((tone) => tone.stepAfter)).toEqual([...MAJOR_STEPS]);
    expect(tones.filter((tone) => tone.stepAfter === 'H').map((tone) => tone.letter)).toEqual(['E', 'B']);
    for (let index = 0; index < tones.length - 1; index += 1) {
      const from = tones[index];
      const to = tones[index + 1];
      if (!from || !to) continue;
      const gap = semitoneGap(from.pc, to.pc);
      expect(gap === 0 ? 12 : gap).toBe(from.stepAfter === 'H' ? 1 : 2);
      expect(spell(from.pc, 'sharp')).toBe(from.letter);
    }
  });

  it('names open strings from 1 (high E) to 6 (low E)', () => {
    expect(openStringGuide().map((string) => [string.stringNumber, string.letter, string.solfege])).toEqual([
      [1, 'E', 'Mi'],
      [2, 'B', 'Ti'],
      [3, 'G', 'Sol'],
      [4, 'D', 'Re'],
      [5, 'A', 'La'],
      [6, 'E', 'Mi'],
    ]);
    for (const string of openStringGuide()) {
      expect(spell(pitchClassAt({ stringIndex: string.stringIndex, fret: 0 }), 'sharp')).toBe(string.letter);
    }
  });

  it('matches the fretted naturals on frets 1–3', () => {
    expect(lowFretNaturals().map((spot) => [spot.stringIndex, spot.fret, spot.letter])).toEqual([
      [5, 1, 'F'],
      [5, 3, 'G'],
      [4, 1, 'C'],
      [4, 3, 'D'],
      [3, 2, 'A'],
      [2, 2, 'E'],
      [2, 3, 'F'],
      [1, 2, 'B'],
      [1, 3, 'C'],
      [0, 1, 'F'],
      [0, 3, 'G'],
    ]);
    for (const spot of lowFretNaturals()) {
      expect(spell(pitchClassAt(spot), 'sharp')).toBe(spot.letter);
    }
  });

  it('finds one C on each string', () => {
    expect(findCOnEachString().map((spot) => [spot.stringIndex, spot.fret])).toEqual([
      [5, 8],
      [4, 1],
      [3, 5],
      [2, 10],
      [1, 3],
      [0, 8],
    ]);
    for (const spot of findCOnEachString()) {
      expect(pitchClassAt(spot)).toBe(0);
      expect(spot.letter).toBe('C');
    }
  });

  it('maps every G major dot to the right letter', () => {
    expect(gMajorDegrees().map((tone) => tone.letter)).toEqual(['G', 'A', 'B', 'C', 'D', 'E', 'F#', 'G']);
    expect(gMajorDegrees().filter((tone) => tone.letter === 'F#').map((tone) => tone.degree)).toEqual(['7']);
    const shapes = gMajorShapes();
    expect(shapes).toHaveLength(17);
    for (const spot of shapes) {
      const degreeKey = spot.degree.replace('\u0307', '');
      const tone = gMajorDegrees().find((item) => item.degree.replace('\u0307', '') === degreeKey);
      expect(tone).toBeTruthy();
      expect(pitchClassAt(spot)).toBe(tone?.pc);
      expect(spell(pitchClassAt(spot), 'sharp')).toBe(spot.letter);
      expect(spot.letter).toBe(tone?.letter);
    }
    expect(shapes.map((spot) => [spot.stringIndex, spot.fret, spot.degree.replace('\u0307', ''), spot.octave])).toEqual([
      [0, 0, '6', 'below'],
      [0, 2, '7', 'below'],
      [0, 3, '1', null],
      [1, 0, '2', null],
      [1, 2, '3', null],
      [1, 3, '4', null],
      [2, 0, '5', null],
      [2, 2, '6', null],
      [2, 4, '7', null],
      [3, 0, '1', null],
      [3, 2, '2', 'above'],
      [4, 0, '3', null],
      [4, 1, '4', null],
      [4, 3, '5', null],
      [5, 0, '6', 'above'],
      [5, 2, '7', null],
      [5, 3, '1', 'above'],
    ]);
  });
});
