import { describe, expect, it } from 'vitest';
import { samplePlayback } from './sampleMap';

describe('guitar samples', () => {
  it('plays an exact file for every fret the neck can reach', () => {
    expect(samplePlayback(40)).toEqual({ midi: 40, rate: 1 });
    expect(samplePlayback(69)).toEqual({ midi: 69, rate: 1 });
    expect(samplePlayback(64 + 15)).toEqual({ midi: 79, rate: 1 });
    expect(samplePlayback(64 + 22)).toEqual({ midi: 86, rate: 1 });
  });

  it('pitch-shifts only outside the recorded range', () => {
    expect(samplePlayback(38).midi).toBe(40);
    expect(samplePlayback(38).rate).toBeCloseTo(2 ** (-2 / 12));
    expect(samplePlayback(88).midi).toBe(86);
    expect(samplePlayback(88).rate).toBeCloseTo(2 ** (2 / 12));
  });
});
