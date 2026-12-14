import { ABSOLUTE_MAX_FRET, STRING_COUNT } from './fretboard';
import { DEFAULT_FRETBOARD_THEME, sanitizeFretboardTheme, type FretboardTheme } from './fretboardTheme';
import type { AccidentalStyle, NoteFilter } from './types';

export interface Settings {
  enabledStrings: number[];
  minFret: number;
  maxFret: number;
  noteFilter: NoteFilter;
  accidental: AccidentalStyle;
  leftHanded: boolean;
  sound: boolean;
  /** Local 24-hour "HH:MM", or null when the reminder is off. */
  reminderTime: string | null;
  tuningId: 'standard';
  /** Fingerboard drawing. Page chrome stays the same. */
  fretboardTheme: FretboardTheme;
}

export const DEFAULT_SETTINGS: Settings = {
  enabledStrings: [0, 1, 2, 3, 4, 5],
  minFret: 0,
  maxFret: 12,
  noteFilter: 'chromatic',
  accidental: 'sharp',
  leftHanded: false,
  sound: true,
  reminderTime: null,
  tuningId: 'standard',
  fretboardTheme: DEFAULT_FRETBOARD_THEME,
};

function clampFret(value: unknown, fallback: number): number {
  const number = typeof value === 'number' && Number.isFinite(value) ? Math.round(value) : fallback;
  return Math.min(ABSOLUTE_MAX_FRET, Math.max(0, number));
}

function sanitizeStrings(value: unknown): number[] {
  if (!Array.isArray(value)) return [...DEFAULT_SETTINGS.enabledStrings];
  const strings = [...new Set(value.filter((item): item is number => Number.isInteger(item) && item >= 0 && item < STRING_COUNT))];
  strings.sort((a, b) => a - b);
  return strings.length > 0 ? strings : [0];
}

function sanitizeReminder(value: unknown): string | null {
  if (typeof value !== 'string') return null;
  const match = /^(\d{2}):(\d{2})$/.exec(value);
  if (!match) return null;
  const hour = Number(match[1]);
  const minute = Number(match[2]);
  if (hour > 23 || minute > 59) return null;
  return `${match[1]}:${match[2]}`;
}

export function sanitizeSettings(raw: unknown): Settings {
  const source = raw && typeof raw === 'object' ? (raw as Partial<Settings>) : {};
  let minFret = clampFret(source.minFret, DEFAULT_SETTINGS.minFret);
  let maxFret = clampFret(source.maxFret, DEFAULT_SETTINGS.maxFret);
  if (minFret > maxFret) {
    const swap = minFret;
    minFret = maxFret;
    maxFret = swap;
  }
  return {
    enabledStrings: sanitizeStrings(source.enabledStrings),
    minFret,
    maxFret,
    noteFilter: source.noteFilter === 'naturals' ? 'naturals' : 'chromatic',
    accidental: source.accidental === 'flat' ? 'flat' : 'sharp',
    leftHanded: Boolean(source.leftHanded),
    sound: source.sound !== false,
    reminderTime: sanitizeReminder(source.reminderTime),
    tuningId: 'standard',
    fretboardTheme: sanitizeFretboardTheme(source.fretboardTheme),
  };
}

export function toggleString(settings: Settings, stringIndex: number): Settings {
  const has = settings.enabledStrings.includes(stringIndex);
  if (has && settings.enabledStrings.length === 1) return settings;
  const enabledStrings = has
    ? settings.enabledStrings.filter((item) => item !== stringIndex)
    : [...settings.enabledStrings, stringIndex].sort((a, b) => a - b);
  return sanitizeSettings({ ...settings, enabledStrings });
}

export function setFretBound(settings: Settings, bound: 'min' | 'max', value: number): Settings {
  const next = { ...settings, [bound === 'min' ? 'minFret' : 'maxFret']: value };
  if (bound === 'min' && value > settings.maxFret) next.maxFret = value;
  if (bound === 'max' && value < settings.minFret) next.minFret = value;
  return sanitizeSettings(next);
}
