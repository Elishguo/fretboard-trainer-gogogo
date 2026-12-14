import { copy } from '../copy';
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
  intro: { ...copy.levels.intro, skipLessonIds: [] },
  elementary: { ...copy.levels.elementary, skipLessonIds: ['notes-open'] },
  intermediate: { ...copy.levels.intermediate, skipLessonIds: ['notes-open', 'notes-nat-1-3'] },
  advanced: {
    ...copy.levels.advanced,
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
