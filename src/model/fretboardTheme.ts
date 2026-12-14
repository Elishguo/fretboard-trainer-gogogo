/** Fretboard looks. Add an id here, a CSS block, and a copy.settings.themes entry. */
export const FRETBOARD_THEMES = ['dark', 'light', 'minimal'] as const;

export type FretboardTheme = (typeof FRETBOARD_THEMES)[number];

export const DEFAULT_FRETBOARD_THEME: FretboardTheme = 'dark';

export function sanitizeFretboardTheme(value: unknown): FretboardTheme {
  return FRETBOARD_THEMES.includes(value as FretboardTheme) ? (value as FretboardTheme) : DEFAULT_FRETBOARD_THEME;
}
