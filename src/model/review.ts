import type { Mastery, SkillId } from './types';

export const DAY_MS = 24 * 60 * 60 * 1000;

/**
 * Leitner delays after a correct answer arrives in that box.
 * Box 1 is the miss box: it is due immediately.
 */
export const BOX_DELAY_DAYS: Record<1 | 2 | 3 | 4 | 5, number> = {
  1: 0,
  2: 1,
  3: 3,
  4: 7,
  5: 21,
};

export interface PositionStat {
  mastery: Mastery;
  correct: number;
  incorrect: number;
  totalMs: number;
  lastReviewedAt: number | null;
}

export interface ReviewCard {
  id: string;
  skill: SkillId;
  box: 1 | 2 | 3 | 4 | 5;
  dueAt: number;
  lapses: number;
  correctStreak: number;
  lastReviewedAt: number | null;
}

export function emptyPositionStat(): PositionStat {
  return { mastery: 'unknown', correct: 0, incorrect: 0, totalMs: 0, lastReviewedAt: null };
}

export function nextReviewCard(
  previous: ReviewCard | undefined,
  correct: boolean,
  now: number,
  id: string,
  skill: SkillId,
): ReviewCard {
  if (!correct) {
    return {
      id,
      skill,
      box: 1,
      dueAt: now,
      lapses: (previous?.lapses ?? 0) + 1,
      correctStreak: 0,
      lastReviewedAt: now,
    };
  }
  // A brand-new card is treated as box 1, so the first success lands in box 2.
  const previousBox = previous?.box ?? 1;
  const box = Math.min(5, previousBox + 1) as ReviewCard['box'];
  return {
    id,
    skill,
    box,
    dueAt: now + BOX_DELAY_DAYS[box] * DAY_MS,
    lapses: previous?.lapses ?? 0,
    correctStreak: (previous?.correctStreak ?? 0) + 1,
    lastReviewedAt: now,
  };
}

export function positionAfterReview(
  previous: PositionStat | undefined,
  correct: boolean,
  card: ReviewCard,
  elapsedMs: number,
  now: number,
): PositionStat {
  const base = previous ?? emptyPositionStat();
  return {
    mastery: !correct ? 'learning' : card.box >= 5 ? 'known' : 'learning',
    correct: base.correct + (correct ? 1 : 0),
    incorrect: base.incorrect + (correct ? 0 : 1),
    totalMs: base.totalMs + Math.max(0, elapsedMs),
    lastReviewedAt: now,
  };
}

export interface StreakState {
  lastPracticeDate: string | null;
  current: number;
  best: number;
  /** Local dates (YYYY-MM-DD) that counted as practice. */
  history: string[];
}

export function emptyStreak(): StreakState {
  return { lastPracticeDate: null, current: 0, best: 0, history: [] };
}

export function formatLocalDate(now: Date): string {
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function addLocalDays(now: Date, days: number): Date {
  const next = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  next.setDate(next.getDate() + days);
  return next;
}

export function recordPractice(streak: StreakState, now: Date): StreakState {
  const today = formatLocalDate(now);
  if (streak.lastPracticeDate === today) return streak;
  const yesterday = formatLocalDate(addLocalDays(now, -1));
  const current = streak.lastPracticeDate === yesterday ? streak.current + 1 : 1;
  const history = streak.history.includes(today) ? streak.history : [...streak.history, today].slice(-180);
  return {
    lastPracticeDate: today,
    current,
    best: Math.max(streak.best, current),
    history,
  };
}

export interface WeekDay {
  date: string;
  weekday: string;
  isToday: boolean;
  isFuture: boolean;
}

const WEEKDAY_LABELS = ['一', '二', '三', '四', '五', '六', '日'] as const;

/** Monday-first week that contains `now`. */
export function weekDays(now: Date): WeekDay[] {
  const midnight = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const weekday = midnight.getDay();
  const mondayOffset = weekday === 0 ? -6 : 1 - weekday;
  const monday = addLocalDays(midnight, mondayOffset);
  const today = formatLocalDate(now);
  return WEEKDAY_LABELS.map((label, index) => {
    const date = formatLocalDate(addLocalDays(monday, index));
    return {
      date,
      weekday: label,
      isToday: date === today,
      isFuture: date > today,
    };
  });
}

export function dayPart(now: Date): string {
  const hour = now.getHours();
  if (hour < 5) return '夜深了';
  if (hour < 11) return '早上好';
  if (hour < 14) return '中午好';
  if (hour < 18) return '下午好';
  return '晚上好';
}
