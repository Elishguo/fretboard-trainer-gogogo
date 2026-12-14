import { describe, expect, it } from 'vitest';
import { sampleUrl } from './samples';

describe('sample urls', () => {
  it('keeps the GitHub Pages base in front of each guitar file', () => {
    expect(sampleUrl(40, '/fretboard-trainer-gogogo/')).toBe('/fretboard-trainer-gogogo/samples/guitar/40.mp3');
    expect(sampleUrl(86, '/fretboard-trainer-gogogo')).toBe('/fretboard-trainer-gogogo/samples/guitar/86.mp3');
  });
});
