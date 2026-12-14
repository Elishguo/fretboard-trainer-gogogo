import type { PlacementLevel } from './types';

export interface PlacementResult {
  completedAt: number;
  accuracy: number;
  level: PlacementLevel;
  levelLabel: string;
}

export interface PlacementLevelMeta {
  label: string;
  blurb: string;
  /** Lesson ids marked done so the learner can skip ahead. */
  skipLessonIds: readonly string[];
}

export const PLACEMENT_LEVELS: Record<PlacementLevel, PlacementLevelMeta> = {
  intro: {
    label: '入门',
    blurb: '从六根空弦开始最稳。',
    skipLessonIds: [],
  },
  elementary: {
    label: '初级',
    blurb: '空弦先算过了，从低把位的自然音继续。',
    skipLessonIds: ['notes-open'],
  },
  intermediate: {
    label: '中级',
    blurb: '低把位自然音可以先跳过。',
    skipLessonIds: ['notes-open', 'notes-nat-1-3'],
  },
  advanced: {
    label: '熟练',
    blurb: '直接进入升降号和高把位。',
    skipLessonIds: ['notes-open', 'notes-nat-1-3', 'notes-fret5', 'notes-sharp-1-5'],
  },
};

export const PLACEMENT_QUESTION_COUNT = 12;

/** Fixed neck for the placement quiz so the estimate is comparable across devices. */
export const PLACEMENT_SCOPE = {
  enabledStrings: [0, 1, 2, 3, 4, 5],
  minFret: 0,
  maxFret: 5,
  noteFilter: 'chromatic' as const,
};

export function levelFromAccuracy(accuracy: number): PlacementLevel {
  if (accuracy < 0.5) return 'intro';
  if (accuracy < 0.7) return 'elementary';
  if (accuracy < 0.9) return 'intermediate';
  return 'advanced';
}
