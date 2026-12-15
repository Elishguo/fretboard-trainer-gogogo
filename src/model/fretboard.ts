import { copy, describeSpot } from '../copy';
import { isNatural, mod12, spell, type PitchClass } from './notes';
import type { AccidentalStyle, NoteFilter } from './types';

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

/** Guitar string numbers, low E first: 6th … 1st. Used in spoken labels, not on the neck. */
export const STRING_LABELS = copy.strings;

/** Open-string note letters for the nut header, low E first: E A D G B E. */
export function openStringLabels(style: AccidentalStyle = 'sharp'): string[] {
  return STANDARD_OPEN_PC.map((pc) => spell(pc, style));
}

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
  return describeSpot(STRING_LABELS[position.stringIndex] ?? '', position.fret, noteName);
}

/** Keep the demo note near the center without extending the practice range. */
export function demoScope(scope: BoardScope, fret: number): BoardScope {
  const minFret = Math.max(scope.minFret, Math.min(fret - 2, scope.maxFret - 4));
  return { ...scope, minFret, maxFret: Math.min(minFret + 4, scope.maxFret) };
}

// Prefer the familiar open-position C on the A string, then nearby notes.
export function learnTarget(pc: PitchClass, scope: BoardScope): FretPosition[] {
  return positionsForPitchClass(pc, scope)
    .sort((a, b) => Math.abs(a.fret - 3) - Math.abs(b.fret - 3))
    .slice(0, 1);
}
