import { expect, it } from 'vitest';
import { demoScope, learnTarget } from './fretboard';

it('keeps every demo target visible across all supported practice ranges', () => {
  for (let minFret = 0; minFret <= 15; minFret++) {
    for (let maxFret = minFret; maxFret <= 15; maxFret++) {
      const scope = { minFret, maxFret, enabledStrings: [1, 3], noteFilter: 'naturals' as const };
      for (let fret = minFret; fret <= maxFret; fret++) {
        const view = demoScope(scope, fret);
        expect(view.minFret).toBeGreaterThanOrEqual(minFret);
        expect(view.maxFret).toBeLessThanOrEqual(maxFret);
        expect(view.maxFret - view.minFret).toBe(Math.min(4, maxFret - minFret));
        expect(fret).toBeGreaterThanOrEqual(view.minFret);
        expect(fret).toBeLessThanOrEqual(view.maxFret);
      }
    }
  }
});

it('teaches only A-string C and falls back to one available spot', () => {
  const scope = { minFret: 0, maxFret: 12, enabledStrings: [0,1,2,3,4,5], noteFilter: 'chromatic' as const };
  expect(learnTarget(0, scope)).toEqual([{ stringIndex: 1, fret: 3 }]);
  for (let pc = 0; pc < 12; pc++) expect(learnTarget(pc, scope)).toHaveLength(1);
  expect(learnTarget(0, { ...scope, enabledStrings: [4] })).toEqual([{ stringIndex: 4, fret: 1 }]);
});
