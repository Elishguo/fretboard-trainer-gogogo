import { copy } from '../copy';
import type { BoardScope } from './fretboard';
import { ARPEGGIOS, INTERVALS, SCALES, TRIADS } from './harmony';
import type { Settings } from './settings';
import type { NoteFilter, QuizMode, SkillId } from './types';

export interface Lesson {
  id: string;
  skill: SkillId;
  title: string;
  blurb: string;
  mode: QuizMode;
  minFret?: number;
  maxFret?: number;
  noteFilter?: NoteFilter;
  /** Ids drawn from INTERVALS, TRIADS, SCALES, or ARPEGGIOS. */
  pool?: readonly string[];
  /** Triad lessons can mix in bass-note inversion questions. */
  mixInversions?: boolean;
}

export interface SkillInfo {
  id: SkillId;
  title: string;
  blurb: string;
  /** Shown on the skill page. Harmony drills identify sets; shapes come later. */
  limitNote?: string;
}

export const SKILLS: readonly SkillInfo[] = (['notes', 'intervals', 'triads', 'scales', 'arpeggios'] as const).map(
  (id) => ({ id, ...copy.skillInfo[id] }),
);

export const LESSONS: readonly Lesson[] = [
  {
    id: 'notes-open',
    skill: 'notes',
    ...copy.lessons['notes-open'],
    mode: 'name',
    minFret: 0,
    maxFret: 0,
  },
  {
    id: 'notes-nat-1-3',
    skill: 'notes',
    ...copy.lessons['notes-nat-1-3'],
    mode: 'name',
    minFret: 1,
    maxFret: 3,
    noteFilter: 'naturals',
  },
  {
    id: 'notes-fret5',
    skill: 'notes',
    ...copy.lessons['notes-fret5'],
    mode: 'name',
    minFret: 5,
    maxFret: 5,
  },
  {
    id: 'notes-sharp-1-5',
    skill: 'notes',
    ...copy.lessons['notes-sharp-1-5'],
    mode: 'name',
    minFret: 1,
    maxFret: 5,
    noteFilter: 'chromatic',
  },
  {
    id: 'notes-mid',
    skill: 'notes',
    ...copy.lessons['notes-mid'],
    mode: 'name',
    minFret: 5,
    maxFret: 12,
  },
  {
    id: 'notes-full',
    skill: 'notes',
    ...copy.lessons['notes-full'],
    mode: 'name',
    minFret: 0,
    maxFret: 12,
  },
  {
    id: 'intervals-perfect',
    skill: 'intervals',
    ...copy.lessons['intervals-perfect'],
    mode: 'interval',
    pool: ['P4', 'P5', 'P8'],
  },
  {
    id: 'intervals-seconds-thirds',
    skill: 'intervals',
    ...copy.lessons['intervals-seconds-thirds'],
    mode: 'interval',
    pool: ['m2', 'M2', 'm3', 'M3'],
  },
  {
    id: 'intervals-tritone',
    skill: 'intervals',
    ...copy.lessons['intervals-tritone'],
    mode: 'interval',
    pool: ['TT', 'P4', 'P5'],
  },
  {
    id: 'intervals-upper',
    skill: 'intervals',
    ...copy.lessons['intervals-upper'],
    mode: 'interval',
    pool: ['m6', 'M6', 'm7', 'M7'],
  },
  {
    id: 'intervals-all',
    skill: 'intervals',
    ...copy.lessons['intervals-all'],
    mode: 'interval',
    pool: INTERVALS.map((item) => item.id),
  },
  {
    id: 'triads-major-minor',
    skill: 'triads',
    ...copy.lessons['triads-major-minor'],
    mode: 'triad',
    pool: ['maj', 'min'],
  },
  {
    id: 'triads-dim-aug',
    skill: 'triads',
    ...copy.lessons['triads-dim-aug'],
    mode: 'triad',
    pool: ['dim', 'aug', 'maj', 'min'],
  },
  {
    id: 'triads-inversion',
    skill: 'triads',
    ...copy.lessons['triads-inversion'],
    mode: 'inversion',
    pool: ['maj', 'min', 'dim', 'aug'],
  },
  {
    id: 'triads-mix',
    skill: 'triads',
    ...copy.lessons['triads-mix'],
    mode: 'triad',
    pool: TRIADS.map((item) => item.id),
    mixInversions: true,
  },
  {
    id: 'scales-major',
    skill: 'scales',
    ...copy.lessons['scales-major'],
    mode: 'scale',
    pool: ['major', 'naturalMinor'],
  },
  {
    id: 'scales-minor',
    skill: 'scales',
    ...copy.lessons['scales-minor'],
    mode: 'scale',
    pool: ['naturalMinor', 'major'],
  },
  {
    id: 'scales-pent',
    skill: 'scales',
    ...copy.lessons['scales-pent'],
    mode: 'scale',
    pool: ['majorPent', 'minorPent'],
  },
  {
    id: 'scales-blues',
    skill: 'scales',
    ...copy.lessons['scales-blues'],
    mode: 'scale',
    pool: ['blues', 'minorPent', 'majorPent'],
  },
  {
    id: 'scales-mix',
    skill: 'scales',
    ...copy.lessons['scales-mix'],
    mode: 'scale',
    pool: SCALES.map((item) => item.id),
  },
  {
    id: 'arp-triad',
    skill: 'arpeggios',
    ...copy.lessons['arp-triad'],
    mode: 'arpeggio',
    pool: ['maj', 'min'],
  },
  {
    id: 'arp-dom7',
    skill: 'arpeggios',
    ...copy.lessons['arp-dom7'],
    mode: 'arpeggio',
    pool: ['dom7', 'maj7', 'm7'],
  },
  {
    id: 'arp-sevenths',
    skill: 'arpeggios',
    ...copy.lessons['arp-sevenths'],
    mode: 'arpeggio',
    pool: ['maj7', 'm7', 'dom7'],
  },
  {
    id: 'arp-mix',
    skill: 'arpeggios',
    ...copy.lessons['arp-mix'],
    mode: 'arpeggio',
    pool: ARPEGGIOS.map((item) => item.id),
  },
];

export function lessonsFor(skill: SkillId): Lesson[] {
  return LESSONS.filter((lesson) => lesson.skill === skill);
}

export function getLesson(id: string | null | undefined): Lesson | undefined {
  if (!id) return undefined;
  return LESSONS.find((lesson) => lesson.id === id);
}

export function getSkill(id: string | undefined): SkillInfo | undefined {
  return SKILLS.find((skill) => skill.id === id);
}

export function defaultMode(skill: SkillId): QuizMode {
  switch (skill) {
    case 'notes':
      return 'name';
    case 'intervals':
      return 'interval';
    case 'triads':
      return 'triad';
    case 'scales':
      return 'scale';
    case 'arpeggios':
      return 'arpeggio';
  }
}

/**
 * A lesson narrows the settings window. It never reaches outside the frets
 * and strings the learner turned on in Settings.
 */
export function scopeForLesson(settings: Settings, lesson?: Lesson): BoardScope {
  let minFret = settings.minFret;
  let maxFret = settings.maxFret;
  if (lesson?.minFret !== undefined) minFret = Math.max(minFret, lesson.minFret);
  if (lesson?.maxFret !== undefined) maxFret = Math.min(maxFret, lesson.maxFret);
  if (minFret > maxFret) {
    minFret = settings.minFret;
    maxFret = settings.maxFret;
  }
  return {
    enabledStrings: settings.enabledStrings,
    minFret,
    maxFret,
    noteFilter: lesson?.noteFilter ?? settings.noteFilter,
  };
}

export function neckScope(settings: Settings): BoardScope {
  return {
    enabledStrings: settings.enabledStrings,
    minFret: settings.minFret,
    maxFret: settings.maxFret,
    noteFilter: 'chromatic',
  };
}
