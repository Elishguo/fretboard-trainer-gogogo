import { isNatural, mod12, type PitchClass } from './notes';
import type { NoteFilter } from './types';

export interface FretPosition {
  /** 0 is the lowest, thickest string. In standard tuning that is low E. */
  stringIndex: number;
  fret: number;
}

export const STRING_COUNT = 6;
export const DEFAULT_MIN_FRET = 0;
export const DEFAULT_MAX_FRET = 12;
/** Settings can open the neck this far. Default practice stays at fret 12 (78 cells). */
export const ABSOLUTE_MAX_FRET = 15;

/**
 * Open-string pitch classes, low to high: E A D G B E.
 * Note at a fret is (open + fret) mod 12.
 */
export const STANDARD_OPEN_PC = [4, 9, 2, 7, 11, 4] as const;

/** Open-string MIDI numbers: E2 A2 D3 G3 B3 E4. */
export const STANDARD_OPEN_MIDI = [40, 45, 50, 55, 59, 64] as const;

/** Guitar string numbers, low E first: 6弦 … 1弦. */
export const STRING_LABELS = ['6弦', '5弦', '4弦', '3弦', '2弦', '1弦'] as const;

export const STRING_GAUGES = [3.4, 2.7, 2.15, 1.7, 1.3, 1.05] as const;

export interface BoardScope {
  enabledStrings: number[];
  minFret: number;
  maxFret: number;
  noteFilter: NoteFilter;
}

export function positionId(position: FretPosition): string {
  return `${position.stringIndex}:${position.fret}`;
}

export function parsePositionId(id: string): FretPosition | null {
  const match = /^(\d+):(\d+)$/.exec(id);
  if (!match) return null;
  const stringIndex = Number(match[1]);
  const fret = Number(match[2]);
  if (stringIndex < 0 || stringIndex >= STRING_COUNT || fret < 0 || fret > ABSOLUTE_MAX_FRET) {
    return null;
  }
  return { stringIndex, fret };
}

export function pitchClassAt(
  position: FretPosition,
  openPitchClasses: readonly number[] = STANDARD_OPEN_PC,
): PitchClass {
  const open = openPitchClasses[position.stringIndex];
  if (open === undefined) {
    throw new Error(`string ${position.stringIndex} is outside the tuning`);
  }
  return mod12(open + position.fret);
}

export function midiAt(position: FretPosition, openMidi: readonly number[] = STANDARD_OPEN_MIDI): number {
  const open = openMidi[position.stringIndex];
  if (open === undefined) {
    throw new Error(`string ${position.stringIndex} is outside the tuning`);
  }
  return open + position.fret;
}

export function samePosition(a: FretPosition, b: FretPosition): boolean {
  return a.stringIndex === b.stringIndex && a.fret === b.fret;
}

export function positionsInScope(scope: BoardScope): FretPosition[] {
  const strings = [...new Set(scope.enabledStrings)]
    .filter((stringIndex) => stringIndex >= 0 && stringIndex < STRING_COUNT)
    .sort((a, b) => a - b);
  const min = Math.max(0, scope.minFret);
  const max = Math.min(ABSOLUTE_MAX_FRET, scope.maxFret);
  const positions: FretPosition[] = [];
  for (const stringIndex of strings) {
    for (let fret = min; fret <= max; fret += 1) {
      const position = { stringIndex, fret };
      if (scope.noteFilter === 'naturals' && !isNatural(pitchClassAt(position))) continue;
      positions.push(position);
    }
  }
  return positions;
}

export function positionsForPitchClass(pitchClass: PitchClass, scope: BoardScope): FretPosition[] {
  const target = mod12(pitchClass);
  if (scope.noteFilter === 'naturals' && !isNatural(target)) return [];
  return positionsInScope({ ...scope, noteFilter: 'chromatic' }).filter(
    (position) => pitchClassAt(position) === target,
  );
}

export function describePosition(position: FretPosition, noteName: string): string {
  const place = position.fret === 0 ? '空弦' : `${position.fret}品`;
  return `${STRING_LABELS[position.stringIndex]} ${place} · ${noteName}`;
}
