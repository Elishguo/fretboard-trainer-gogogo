import { describe, expect, it } from 'vitest';
import { layoutFretboard } from './fretboardLayout';

const labels = ['6', '5', '4', '3', '2', '1'];

function point(orientation: 'portrait' | 'landscape', leftHanded: boolean, stringIndex: number, fret: number) {
  const geometry = layoutFretboard({
    minFret: 0,
    maxFret: 12,
    enabledStrings: [0, 1, 2, 3, 4, 5],
    orientation,
    leftHanded,
    nutLabels: labels,
  });
  const found = geometry.points.find((item) => item.stringIndex === stringIndex && item.fret === fret);
  if (!found) throw new Error(`missing ${stringIndex}:${fret}`);
  return found;
}

describe('fretboard layout', () => {
  it('puts low E on the left and the nut at the top for a right-handed portrait neck', () => {
    const lowOpen = point('portrait', false, 0, 0);
    const highOpen = point('portrait', false, 5, 0);
    const lowTwelfth = point('portrait', false, 0, 12);
    expect(lowOpen.x).toBeLessThan(highOpen.x);
    expect(lowOpen.y).toBeLessThan(lowTwelfth.y);
  });

  it('mirrors the strings for a left-handed portrait neck and keeps the nut on top', () => {
    const lowOpen = point('portrait', true, 0, 0);
    const highOpen = point('portrait', true, 5, 0);
    const lowTwelfth = point('portrait', true, 0, 12);
    expect(lowOpen.x).toBeGreaterThan(highOpen.x);
    expect(lowOpen.y).toBeLessThan(lowTwelfth.y);
  });

  it('runs the landscape neck from the nut on the left, and mirrors it to the right', () => {
    const rightNut = point('landscape', false, 0, 0);
    const rightBridge = point('landscape', false, 0, 12);
    const rightHigh = point('landscape', false, 5, 0);
    expect(rightNut.x).toBeLessThan(rightBridge.x);
    expect(rightNut.y).toBeLessThan(rightHigh.y);

    const leftNut = point('landscape', true, 0, 0);
    const leftBridge = point('landscape', true, 0, 12);
    const leftHigh = point('landscape', true, 5, 0);
    expect(leftNut.x).toBeGreaterThan(leftBridge.x);
    expect(leftNut.y).toBeLessThan(leftHigh.y);
  });

  it('disables strings the learner turned off', () => {
    const geometry = layoutFretboard({
      minFret: 0,
      maxFret: 3,
      enabledStrings: [0, 5],
      orientation: 'portrait',
      leftHanded: false,
      nutLabels: labels,
    });
    expect(geometry.points.filter((item) => item.stringIndex === 2).every((item) => item.disabled)).toBe(true);
    expect(geometry.points.filter((item) => item.stringIndex === 0).every((item) => !item.disabled)).toBe(true);
    expect(geometry.inlays.length).toBeGreaterThan(0);
  });
});
