export type SkillId = 'notes' | 'intervals' | 'triads' | 'scales' | 'arpeggios';

export type QuizMode =
  | 'name'
  | 'find'
  | 'every'
  | 'speed'
  | 'today'
  | 'interval'
  | 'triad'
  | 'inversion'
  | 'scale'
  | 'arpeggio';

export type AccidentalStyle = 'sharp' | 'flat';
export type NoteFilter = 'chromatic' | 'naturals';
export type Mastery = 'unknown' | 'learning' | 'known';
export type PlacementLevel = 'intro' | 'elementary' | 'intermediate' | 'advanced';
