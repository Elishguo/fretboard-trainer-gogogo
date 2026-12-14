import { getLesson, lessonsFor, neckScope } from './catalog';
import { positionId, positionsInScope, type FretPosition } from './fretboard';
import { levelFromAccuracy, PLACEMENT_LEVELS, type PlacementResult } from './placement';
import {
  emptyStreak,
  formatLocalDate,
  nextReviewCard,
  positionAfterReview,
  recordPractice,
  type PositionStat,
  type ReviewCard,
  type StreakState,
} from './review';
import { emptyBeginner, type BeginnerProgress } from './learn';
import { DEFAULT_SETTINGS, sanitizeSettings, type Settings } from './settings';
import type { Mastery, SkillId } from './types';

export interface LessonStat {
  status: 'new' | 'active' | 'done';
  bestAccuracy: number;
  attempts: number;
  skipped?: boolean;
}

export interface AppData {
  settings: Settings;
  positions: Record<string, PositionStat>;
  cards: Record<string, ReviewCard>;
  streak: StreakState;
  placement: PlacementResult | null;
  lessons: Record<string, LessonStat>;
  beginner: BeginnerProgress;
}

export function defaultAppData(): AppData {
  return {
    settings: { ...DEFAULT_SETTINGS, enabledStrings: [...DEFAULT_SETTINGS.enabledStrings] },
    positions: {},
    cards: {},
    streak: emptyStreak(),
    placement: null,
    lessons: {},
    beginner: emptyBeginner(),
  };
}

export function positionCardId(position: FretPosition): string {
  return `pos:${positionId(position)}`;
}

export interface PositionReview {
  position: FretPosition;
  correct: boolean;
  elapsedMs: number;
}

export function applyPositionReviews(data: AppData, reviews: readonly PositionReview[], now: Date): AppData {
  if (reviews.length === 0) return data;
  const positions = { ...data.positions };
  const cards = { ...data.cards };
  const timestamp = now.getTime();
  for (const review of reviews) {
    const key = positionId(review.position);
    const cardKey = positionCardId(review.position);
    const card = scheduleCard(cards[cardKey], review.correct, now, cardKey, 'notes');
    cards[cardKey] = card;
    positions[key] = positionAfterReview(positions[key], review.correct, card, review.elapsedMs, timestamp);
  }
  return {
    ...data,
    positions,
    cards,
    streak: recordPractice(data.streak, now),
  };
}

export function applyHarmonyReview(
  data: AppData,
  cardId: string,
  skill: SkillId,
  correct: boolean,
  now: Date,
): AppData {
  const card = scheduleCard(data.cards[cardId], correct, now, cardId, skill);
  return {
    ...data,
    cards: { ...data.cards, [cardId]: card },
    streak: recordPractice(data.streak, now),
  };
}

export function applyLessonResult(data: AppData, lessonId: string, accuracy: number): AppData {
  if (!getLesson(lessonId)) return data;
  const previous = data.lessons[lessonId];
  const passed = accuracy >= 0.8;
  const status = previous?.status === 'done' || passed ? 'done' : 'active';
  return {
    ...data,
    lessons: {
      ...data.lessons,
      [lessonId]: {
        status,
        bestAccuracy: Math.max(previous?.bestAccuracy ?? 0, accuracy),
        attempts: (previous?.attempts ?? 0) + 1,
        skipped: false,
      },
    },
  };
}

export function applyPlacement(data: AppData, accuracy: number, now: Date): AppData {
  const level = levelFromAccuracy(accuracy);
  const meta = PLACEMENT_LEVELS[level];
  const lessons = { ...data.lessons };
  for (const id of meta.skipLessonIds) {
    const previous = lessons[id];
    if (previous?.status === 'done') continue;
    lessons[id] = {
      status: 'done',
      bestAccuracy: previous?.bestAccuracy ?? 1,
      attempts: previous?.attempts ?? 0,
      skipped: true,
    };
  }
  return {
    ...data,
    lessons,
    placement: {
      completedAt: now.getTime(),
      accuracy,
      level,
      levelLabel: meta.label,
    },
  };
}

export function resetProgress(data: AppData): AppData {
  return { ...defaultAppData(), settings: data.settings };
}

export interface NeckStats {
  known: number;
  learning: number;
  unknown: number;
  total: number;
}

export function neckStats(data: AppData): NeckStats {
  const positions = positionsInScope(neckScope(data.settings));
  let known = 0;
  let learning = 0;
  for (const position of positions) {
    const mastery: Mastery = data.positions[positionId(position)]?.mastery ?? 'unknown';
    if (mastery === 'known') known += 1;
    else if (mastery === 'learning') learning += 1;
  }
  return { known, learning, unknown: positions.length - known - learning, total: positions.length };
}

export function skillLessonProgress(data: AppData, skill: SkillId): { done: number; total: number } {
  const lessons = lessonsFor(skill);
  const done = lessons.filter((lesson) => data.lessons[lesson.id]?.status === 'done').length;
  return { done, total: lessons.length };
}

export interface BoxSummary {
  box: 1 | 2 | 3 | 4 | 5;
  count: number;
  due: number;
}

export function boxSummaries(cards: Record<string, ReviewCard>, now: number): BoxSummary[] {
  const rows: BoxSummary[] = [1, 2, 3, 4, 5].map((box) => ({
    box: box as BoxSummary['box'],
    count: 0,
    due: 0,
  }));
  for (const card of Object.values(cards)) {
    const row = rows[card.box - 1];
    if (!row) continue;
    row.count += 1;
    if (card.dueAt <= now) row.due += 1;
  }
  return rows;
}

export function reminderIsDue(settings: Settings, streak: StreakState, now: Date): boolean {
  if (!settings.reminderTime) return false;
  const [hourText, minuteText] = settings.reminderTime.split(':');
  const hour = Number(hourText);
  const minute = Number(minuteText);
  const nowMinutes = now.getHours() * 60 + now.getMinutes();
  if (nowMinutes < hour * 60 + minute) return false;
  return streak.lastPracticeDate !== formatLocalDate(now);
}

export function sanitizeAppData(raw: unknown): AppData {
  const fallback = defaultAppData();
  if (!raw || typeof raw !== 'object') return fallback;
  const source = raw as Partial<AppData>;
  return {
    settings: sanitizeSettings(source.settings),
    positions: sanitizePositions(source.positions),
    cards: sanitizeCards(source.cards),
    streak: sanitizeStreak(source.streak),
    placement: sanitizePlacement(source.placement),
    lessons: sanitizeLessons(source.lessons),
    beginner: sanitizeBeginner(source.beginner),
  };
}

function sanitizePositions(raw: unknown): Record<string, PositionStat> {
  if (!raw || typeof raw !== 'object') return {};
  const positions: Record<string, PositionStat> = {};
  for (const [key, value] of Object.entries(raw)) {
    if (!/^\d+:\d+$/.test(key) || !value || typeof value !== 'object') continue;
    const stat = value as Partial<PositionStat>;
    const mastery = stat.mastery === 'known' || stat.mastery === 'learning' ? stat.mastery : 'unknown';
    positions[key] = {
      mastery,
      correct: nonNegative(stat.correct),
      incorrect: nonNegative(stat.incorrect),
      totalMs: nonNegative(stat.totalMs),
      lastReviewedAt: typeof stat.lastReviewedAt === 'number' ? stat.lastReviewedAt : null,
    };
  }
  return positions;
}

function sanitizeCards(raw: unknown): Record<string, ReviewCard> {
  if (!raw || typeof raw !== 'object') return {};
  const cards: Record<string, ReviewCard> = {};
  const skills: SkillId[] = ['notes', 'intervals', 'triads', 'scales', 'arpeggios'];
  for (const [key, value] of Object.entries(raw)) {
    if (!value || typeof value !== 'object') continue;
    const card = value as Partial<ReviewCard>;
    if (card.box !== 1 && card.box !== 2 && card.box !== 3 && card.box !== 4 && card.box !== 5) continue;
    if (!card.skill || !skills.includes(card.skill)) continue;
    cards[key] = {
      id: typeof card.id === 'string' ? card.id : key,
      skill: card.skill,
      box: card.box,
      dueAt: typeof card.dueAt === 'number' ? card.dueAt : 0,
      lapses: nonNegative(card.lapses),
      correctStreak: nonNegative(card.correctStreak),
      lastReviewedAt: typeof card.lastReviewedAt === 'number' ? card.lastReviewedAt : null,
    };
  }
  return cards;
}

function sanitizeStreak(raw: unknown): StreakState {
  if (!raw || typeof raw !== 'object') return emptyStreak();
  const streak = raw as Partial<StreakState>;
  const history = Array.isArray(streak.history)
    ? streak.history.filter((date): date is string => typeof date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(date))
    : [];
  return {
    lastPracticeDate:
      typeof streak.lastPracticeDate === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(streak.lastPracticeDate)
        ? streak.lastPracticeDate
        : null,
    current: nonNegative(streak.current),
    best: nonNegative(streak.best),
    history: history.slice(-180),
  };
}

function sanitizePlacement(raw: unknown): PlacementResult | null {
  if (!raw || typeof raw !== 'object') return null;
  const placement = raw as Partial<PlacementResult>;
  const levels = ['intro', 'elementary', 'intermediate', 'advanced'] as const;
  if (!placement.level || !levels.includes(placement.level)) return null;
  if (typeof placement.accuracy !== 'number') return null;
  return {
    completedAt: typeof placement.completedAt === 'number' ? placement.completedAt : 0,
    accuracy: Math.min(1, Math.max(0, placement.accuracy)),
    level: placement.level,
    levelLabel: PLACEMENT_LEVELS[placement.level].label,
  };
}

function sanitizeLessons(raw: unknown): Record<string, LessonStat> {
  if (!raw || typeof raw !== 'object') return {};
  const lessons: Record<string, LessonStat> = {};
  for (const [key, value] of Object.entries(raw)) {
    if (!getLesson(key) || !value || typeof value !== 'object') continue;
    const lesson = value as Partial<LessonStat>;
    const status = lesson.status === 'done' || lesson.status === 'active' ? lesson.status : 'new';
    lessons[key] = {
      status,
      bestAccuracy: typeof lesson.bestAccuracy === 'number' ? Math.min(1, Math.max(0, lesson.bestAccuracy)) : 0,
      attempts: nonNegative(lesson.attempts),
      skipped: Boolean(lesson.skipped),
    };
  }
  return lessons;
}

/**
 * A miss always drops the card to box 1.
 * A correct answer promotes at most once per local day, so four spaced days
 * are required before a position counts as known.
 */
function scheduleCard(
  existing: ReviewCard | undefined,
  correct: boolean,
  now: Date,
  id: string,
  skill: SkillId,
): ReviewCard {
  if (
    correct &&
    existing &&
    existing.box > 1 &&
    existing.lastReviewedAt !== null &&
    formatLocalDate(new Date(existing.lastReviewedAt)) === formatLocalDate(now)
  ) {
    return existing;
  }
  return nextReviewCard(existing, correct, now.getTime(), id, skill);
}

function sanitizeBeginner(raw: unknown): BeginnerProgress {
  const fallback = emptyBeginner();
  if (!raw || typeof raw !== 'object') return fallback;
  const source = raw as Partial<BeginnerProgress>;
  const completed = Array.isArray(source.completed)
    ? [...new Set(source.completed.filter((pc): pc is number => Number.isInteger(pc) && pc >= 0 && pc <= 11))]
    : [];
  return {
    completed,
    accidentals: Boolean(source.accidentals),
    shuffleDone: Boolean(source.shuffleDone),
  };
}

function nonNegative(value: unknown): number {
  return typeof value === 'number' && Number.isFinite(value) && value > 0 ? value : 0;
}
