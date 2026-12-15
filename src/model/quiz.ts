import { copy, formatDuration } from '../copy';
import { getLesson, lessonsFor, scopeForLesson, type Lesson } from './catalog';
import {
  midiAt,
  parsePositionId,
  pitchClassAt,
  positionId,
  positionsForPitchClass,
  positionsInScope,
  samePosition,
  type BoardScope,
  type FretPosition,
} from './fretboard';
import {
  ARPEGGIOS,
  INTERVALS,
  SCALES,
  TRIADS,
  bassPitchClass,
  findById,
  formatRoot,
  pitchClassesOf,
  type NamedSet,
} from './harmony';
import { isNatural, mod12, spell, type PitchClass } from './notes';
import { pick, shuffle } from './random';
import type { ReviewCard } from './review';
import type { AppData } from './progress';
import type { AccidentalStyle, SkillId } from './types';

export interface NoteQuestion {
  repeatDemo?: boolean;
  mode: 'name' | 'find' | 'every';
  pitchClass: PitchClass;
  /** Set for name-the-note. */
  position?: FretPosition;
  /** Find: every cell that counts. Every: every cell that must be tapped. Name: the asked cell. */
  targets: FretPosition[];
  scope: BoardScope;
}

export interface HarmonyMark {
  position: FretPosition;
  role: 'root' | 'tone' | 'bass' | 'asked';
}

export interface HarmonyOption {
  id: string;
  label: string;
}

export interface HarmonyQuestion {
  kind: 'interval' | 'triad' | 'inversion' | 'scale' | 'arpeggio';
  prompt: string;
  detail: string;
  answerId: string;
  options: HarmonyOption[];
  marks: HarmonyMark[];
  cardId: string;
  rootPc: PitchClass;
  /** Played after the answer. */
  midi: number;
}

export interface MissRecord {
  key: string;
  label: string;
  misses: number;
}

export interface SessionSummary {
  title: string;
  skill: SkillId;
  mode: string;
  lessonId?: string;
  replayPath: string;
  correct: number;
  total: number;
  totalMs: number;
  misses: MissRecord[];
  finishedAt: number;
}

export function accuracyOf(correct: number, total: number): number {
  if (total <= 0) return 0;
  return correct / total;
}

export function formatPercent(ratio: number): string {
  return `${Math.round(ratio * 100)}%`;
}

export { formatDuration };

export function weakestMisses(misses: readonly MissRecord[], limit = 3): MissRecord[] {
  return [...misses].sort((a, b) => b.misses - a.misses || a.label.localeCompare(b.label)).slice(0, limit);
}

export function emptySummary(input: {
  title: string;
  skill: SkillId;
  mode: string;
  lessonId?: string;
  replayPath: string;
}): SessionSummary {
  return {
    ...input,
    correct: 0,
    total: 0,
    totalMs: 0,
    misses: [],
    finishedAt: 0,
  };
}

export function pushAnswer(
  summary: SessionSummary,
  correct: boolean,
  elapsedMs: number,
  miss?: { key: string; label: string },
): SessionSummary {
  return {
    ...summary,
    correct: summary.correct + (correct ? 1 : 0),
    total: summary.total + 1,
    totalMs: summary.totalMs + Math.max(0, elapsedMs),
    misses: correct || !miss ? summary.misses : addMiss(summary.misses, miss.key, miss.label),
  };
}

export function todayPlan(data: AppData, now: number): { due: number; fresh: number; lessonTitle: string } {
  const lesson = recommendedNotesLesson(data);
  const due = Object.values(data.cards).filter((card) => card.id.startsWith('pos:') && card.dueAt <= now).length;
  const fresh = positionsInScope(scopeForLesson(data.settings, lesson)).filter((position) => {
    const mastery = data.positions[positionId(position)]?.mastery;
    return mastery !== 'known' && mastery !== 'learning';
  }).length;
  return { due, fresh, lessonTitle: lesson.title };
}

export function addMiss(misses: readonly MissRecord[], key: string, label: string): MissRecord[] {
  const existing = misses.find((miss) => miss.key === key);
  if (!existing) return [...misses, { key, label, misses: 1 }];
  return misses.map((miss) => (miss.key === key ? { ...miss, misses: miss.misses + 1 } : miss));
}

export function canonicalPosition(targets: readonly FretPosition[]): FretPosition {
  return [...targets].sort((a, b) => a.fret - b.fret || a.stringIndex - b.stringIndex)[0] as FretPosition;
}

export function makeNameQuestion(scope: BoardScope, rng: () => number, position?: FretPosition): NoteQuestion {
  const asked = position ?? pick(positionsInScope(scope), rng);
  return {
    mode: 'name',
    pitchClass: pitchClassAt(asked),
    position: asked,
    targets: [asked],
    scope,
  };
}

export function makeFindQuestion(scope: BoardScope, rng: () => number, pitchClass?: PitchClass): NoteQuestion {
  const grouped = new Map<number, FretPosition[]>();
  for (const position of positionsInScope(scope)) {
    const pc = pitchClassAt(position);
    const list = grouped.get(pc) ?? [];
    list.push(position);
    grouped.set(pc, list);
  }
  const classes = [...grouped.keys()];
  if (classes.length === 0) throw new Error('empty fretboard scope');
  const chosen = pitchClass === undefined ? pick(classes, rng) : mod12(pitchClass);
  const targets = grouped.get(chosen) ?? positionsForPitchClass(chosen, scope);
  if (targets.length === 0) throw new Error('pitch class is not on this neck');
  return { mode: 'find', pitchClass: chosen, targets, scope };
}

export function makeEveryQuestion(scope: BoardScope, rng: () => number, pitchClass?: PitchClass): NoteQuestion {
  const question = makeFindQuestion(scope, rng, pitchClass);
  return { ...question, mode: 'every' };
}

export function gradePitchClass(question: NoteQuestion, answer: PitchClass): boolean {
  return mod12(answer) === mod12(question.pitchClass);
}

export function gradeFretTap(question: NoteQuestion, tapped: FretPosition): boolean {
  return question.targets.some((target) => samePosition(target, tapped));
}

export function notePrompt(
  question: NoteQuestion,
  style: AccidentalStyle,
  foundCount = 0,
): { title: string; hint: string } {
  const name = spell(question.pitchClass, style);
  if (question.mode === 'name') return { title: copy.quiz.nameTitle, hint: copy.quiz.nameHint };
  if (question.mode === 'find') return { title: copy.quiz.findTitle(name), hint: copy.quiz.findHint };
  if (question.repeatDemo) return { title: copy.learn.tryTitle(name), hint: copy.learn.tryHint };
  return {
    title: copy.quiz.everyTitle(name),
    hint: copy.quiz.everyHint(foundCount, question.targets.length),
  };
}

function lessonScopeFor(data: AppData): { lesson?: Lesson; scope: BoardScope } {
  const lesson = recommendedNotesLesson(data);
  return { lesson, scope: scopeForLesson(data.settings, lesson) };
}

export function recommendedNotesLesson(data: AppData): Lesson {
  const notes = lessonsFor('notes');
  return notes.find((lesson) => data.lessons[lesson.id]?.status !== 'done') ?? (notes[notes.length - 1] as Lesson);
}

export function buildTodayQuestions(data: AppData, rng: () => number, now: number, count = 10): NoteQuestion[] {
  const full = scopeForLesson(data.settings);
  const { scope: freshScope } = lessonScopeFor(data);
  const questions: NoteQuestion[] = [];
  const used = new Set<string>();

  const due = Object.values(data.cards)
    .filter((card) => card.id.startsWith('pos:') && card.dueAt <= now)
    .sort((a, b) => a.dueAt - b.dueAt);
  for (const card of due) {
    if (questions.length >= count) break;
    const position = parsePosCard(card.id);
    if (!position) continue;
    if (!full.enabledStrings.includes(position.stringIndex)) continue;
    if (position.fret < full.minFret || position.fret > full.maxFret) continue;
    if (full.noteFilter === 'naturals' && !isNatural(pitchClassAt(position))) continue;
    questions.push(makeNameQuestion(full, rng, position));
    used.add(positionId(position));
  }

  const fresh = shuffle(
    positionsInScope(freshScope).filter((position) => {
      const stat = data.positions[positionId(position)];
      return !used.has(positionId(position)) && (!stat || stat.mastery === 'unknown');
    }),
    rng,
  );
  for (const position of fresh) {
    if (questions.length >= count) break;
    questions.push(makeNameQuestion(freshScope, rng, position));
    used.add(positionId(position));
  }

  const pool = positionsInScope(full);
  let guard = 0;
  while (questions.length < count && pool.length > 0 && guard < count * 8) {
    guard += 1;
    questions.push(makeNameQuestion(full, rng));
  }
  return questions.slice(0, count);
}

function parsePosCard(id: string): FretPosition | null {
  if (!id.startsWith('pos:')) return null;
  return parsePositionId(id.slice(4));
}

export function sessionLength(mode: NoteQuestion['mode'] | 'speed' | 'today', scope: BoardScope): number {
  const available = positionsInScope(scope).length;
  if (mode === 'every') {
    const classes = new Set(positionsInScope(scope).map((position) => pitchClassAt(position)));
    return Math.min(4, Math.max(1, classes.size));
  }
  const cap = 10;
  return Math.min(cap, Math.max(4, Math.min(available, cap)));
}

export function findIntervalTarget(
  root: FretPosition,
  semitones: number,
  scope: BoardScope,
): FretPosition | null {
  const rootMidi = midiAt(root);
  const wanted = new Set([rootMidi + semitones, rootMidi - semitones]);
  const candidates = positionsInScope({ ...scope, noteFilter: 'chromatic' }).filter((position) => {
    if (samePosition(position, root)) return false;
    return wanted.has(midiAt(position));
  });
  // Prefer a nearby fingering so both notes fit on screen together.
  const span = (position: FretPosition) =>
    Math.max(Math.abs(position.fret - root.fret), Math.abs(position.stringIndex - root.stringIndex) * 2);
  candidates.sort((a, b) => span(a) - span(b) || a.stringIndex - b.stringIndex || a.fret - b.fret);
  return candidates[0] ?? null;
}

function inversionOptions(): { id: string; label: string }[] {
  return copy.music.inversions.map((label, index) => ({ id: String(index), label }));
}

function subset<T extends { id: string }>(all: readonly T[], pool: readonly string[] | undefined): T[] {
  if (!pool || pool.length === 0) return [...all];
  const allowed = new Set(pool);
  const picked = all.filter((item) => allowed.has(item.id));
  return picked.length > 0 ? picked : [...all];
}

function withDistractors(
  all: readonly { id: string; label: string }[],
  answerId: string,
  rng: () => number,
  max = 4,
): HarmonyOption[] {
  const answer = all.find((item) => item.id === answerId);
  if (!answer) return [];
  const others = shuffle(
    all.filter((item) => item.id !== answerId),
    rng,
  ).slice(0, Math.max(0, max - 1));
  return shuffle([answer, ...others], rng);
}

function marksForSet(scope: BoardScope, root: PitchClass, tones: readonly number[], bass?: PitchClass): HarmonyMark[] {
  const members = new Set(pitchClassesOf(root, tones));
  const marks: HarmonyMark[] = [];
  for (const position of positionsInScope({ ...scope, noteFilter: 'chromatic' })) {
    const pc = pitchClassAt(position);
    if (!members.has(pc)) continue;
    const role = bass !== undefined && pc === bass ? 'bass' : pc === mod12(root) ? 'root' : 'tone';
    marks.push({ position, role });
  }
  return marks;
}

function distinctCount(marks: readonly HarmonyMark[]): number {
  return new Set(marks.map((mark) => pitchClassAt(mark.position))).size;
}

export function makeHarmonyQuestion(
  lesson: Lesson | undefined,
  scope: BoardScope,
  style: AccidentalStyle,
  rng: () => number,
  skill: SkillId,
  dueCard?: ReviewCard,
): HarmonyQuestion | null {
  if (dueCard) {
    const fromCard = questionFromCard(dueCard, scope, style, rng, lesson);
    if (fromCard) return fromCard;
  }
  for (let attempt = 0; attempt < 40; attempt += 1) {
    const built = buildHarmony(lesson, scope, style, rng, skill);
    if (built) return built;
  }
  return null;
}

function buildHarmony(
  lesson: Lesson | undefined,
  scope: BoardScope,
  style: AccidentalStyle,
  rng: () => number,
  skill: SkillId,
): HarmonyQuestion | null {
  const mode = lesson?.mode;
  const mix = Boolean(lesson?.mixInversions) && rng() < 0.45;
  if (skill === 'intervals' || mode === 'interval') return buildInterval(lesson, scope, rng);
  if (skill === 'triads' && (mode === 'inversion' || mix)) return buildInversion(lesson, scope, style, rng);
  if (skill === 'triads' || mode === 'triad') return buildSetQuestion('triad', TRIADS, lesson, scope, style, rng, 3);
  if (skill === 'scales' || mode === 'scale') return buildSetQuestion('scale', SCALES, lesson, scope, style, rng, 4);
  return buildSetQuestion('arpeggio', ARPEGGIOS, lesson, scope, style, rng, 3);
}

function buildInterval(lesson: Lesson | undefined, scope: BoardScope, rng: () => number): HarmonyQuestion | null {
  const pool = subset(INTERVALS, lesson?.pool);
  const interval = pick(pool, rng);
  const roots = positionsInScope({ ...scope, noteFilter: 'chromatic' });
  if (roots.length === 0) return null;
  const root = pick(roots, rng);
  const target = findIntervalTarget(root, interval.semitones, scope);
  if (!target) return null;
  const rootPc = pitchClassAt(root);
  const options = withDistractors(pool.length >= 2 ? pool : INTERVALS, interval.id, rng, Math.min(4, Math.max(pool.length, 2)));
  if (!options.some((option) => option.id === interval.id)) return null;
  return {
    kind: 'interval',
    prompt: copy.quiz.intervalPrompt,
    detail: copy.quiz.intervalDetail,
    answerId: interval.id,
    options,
    marks: [
      { position: root, role: 'root' },
      { position: target, role: 'asked' },
    ],
    cardId: `interval:${interval.id}:${rootPc}`,
    rootPc,
    midi: midiAt(target),
  };
}

function buildSetQuestion(
  kind: 'triad' | 'scale' | 'arpeggio',
  catalog: readonly NamedSet[],
  lesson: Lesson | undefined,
  scope: BoardScope,
  style: AccidentalStyle,
  rng: () => number,
  minimumNotes: number,
): HarmonyQuestion | null {
  const pool = subset(catalog, lesson?.pool);
  const quality = pick(pool, rng);
  const roots = positionsInScope({ ...scope, noteFilter: 'chromatic' });
  if (roots.length === 0) return null;
  const rootPos = pick(roots, rng);
  const rootPc = pitchClassAt(rootPos);
  const marks = marksForSet(scope, rootPc, quality.tones);
  if (distinctCount(marks) < minimumNotes) return null;
  const noun = copy.quiz.noun[kind];
  const options = withDistractors(pool.length >= 2 ? pool : catalog, quality.id, rng, Math.min(4, Math.max(2, pool.length)));
  return {
    kind,
    prompt: copy.quiz.setPrompt(formatRoot(rootPc, style), noun),
    detail: kind === 'triad' ? copy.quiz.triadDetail : copy.quiz.rootDetail,
    answerId: quality.id,
    options,
    marks,
    cardId: `${kind}:${quality.id}:${rootPc}`,
    rootPc,
    midi: midiAt(rootPos),
  };
}

function buildInversion(
  lesson: Lesson | undefined,
  scope: BoardScope,
  style: AccidentalStyle,
  rng: () => number,
): HarmonyQuestion | null {
  const pool = subset(TRIADS, lesson?.pool);
  const quality = pick(pool, rng);
  const inversion = pick([0, 1, 2], rng);
  const roots = positionsInScope({ ...scope, noteFilter: 'chromatic' });
  if (roots.length === 0) return null;
  const rootPos = pick(roots, rng);
  const rootPc = pitchClassAt(rootPos);
  const bass = bassPitchClass(rootPc, quality.tones, inversion);
  const marks = marksForSet(scope, rootPc, quality.tones, bass);
  if (distinctCount(marks) < 3) return null;
  const bassName = spell(bass, style);
  return {
    kind: 'inversion',
    prompt: copy.quiz.inversionPrompt(formatRoot(rootPc, style), quality.label, bassName),
    detail: copy.quiz.inversionDetail,
    answerId: String(inversion),
    options: inversionOptions(),
    marks,
    cardId: `inversion:${quality.id}:${rootPc}:${inversion}`,
    rootPc,
    midi: midiAt(rootPos),
  };
}

function questionFromCard(
  card: ReviewCard,
  scope: BoardScope,
  style: AccidentalStyle,
  rng: () => number,
  lesson: Lesson | undefined,
): HarmonyQuestion | null {
  const parts = card.id.split(':');
  const [kind, a, b, c] = parts;
  if (!kind || a === undefined || b === undefined) return null;
  const rootPc = Number(b);
  if (!Number.isInteger(rootPc)) return null;
  if (lesson?.pool && !lesson.pool.includes(a)) return null;
  if (kind === 'interval') {
    const interval = findById(INTERVALS, a);
    if (!interval) return null;
    const roots = positionsInScope({ ...scope, noteFilter: 'chromatic' }).filter((position) => pitchClassAt(position) === mod12(rootPc));
    for (const root of shuffle(roots, rng)) {
      const target = findIntervalTarget(root, interval.semitones, scope);
      if (!target) continue;
      const pool = lesson?.pool ? subset(INTERVALS, lesson.pool) : INTERVALS;
      return {
        kind: 'interval',
        prompt: copy.quiz.intervalPrompt,
        detail: copy.quiz.due,
        answerId: interval.id,
        options: withDistractors(pool.length >= 2 ? pool : INTERVALS, interval.id, rng, 4),
        marks: [
          { position: root, role: 'root' },
          { position: target, role: 'asked' },
        ],
        cardId: card.id,
        rootPc: mod12(rootPc),
        midi: midiAt(target),
      };
    }
    return null;
  }
  if (kind === 'inversion') {
    const quality = findById(TRIADS, a);
    const inversion = Number(c);
    if (!quality || !Number.isInteger(inversion)) return null;
    const bass = bassPitchClass(rootPc, quality.tones, inversion);
    const marks = marksForSet(scope, rootPc, quality.tones, bass);
    if (distinctCount(marks) < 3) return null;
    return {
      kind: 'inversion',
      prompt: copy.quiz.inversionPrompt(formatRoot(rootPc, style), quality.label, spell(bass, style)),
      detail: copy.quiz.due,
      answerId: String(inversion),
      options: inversionOptions(),
      marks,
      cardId: card.id,
      rootPc: mod12(rootPc),
      midi: marks[0] ? midiAt(marks[0].position) : 60,
    };
  }
  const catalog = kind === 'triad' ? TRIADS : kind === 'scale' ? SCALES : kind === 'arpeggio' ? ARPEGGIOS : null;
  if (!catalog || (kind !== 'triad' && kind !== 'scale' && kind !== 'arpeggio')) return null;
  const quality = findById(catalog, a);
  if (!quality) return null;
  const marks = marksForSet(scope, rootPc, quality.tones);
  const minimum = kind === 'scale' ? 4 : 3;
  if (distinctCount(marks) < minimum) return null;
  const noun = copy.quiz.noun[kind];
  const pool = lesson?.pool ? subset(catalog, lesson.pool) : catalog;
  const anchor = marks.find((mark) => mark.role === 'root') ?? marks[0];
  return {
    kind,
    prompt: copy.quiz.setPrompt(formatRoot(rootPc, style), noun),
    detail: copy.quiz.due,
    answerId: quality.id,
    options: withDistractors(pool, quality.id, rng, 4),
    marks,
    cardId: card.id,
    rootPc: mod12(rootPc),
    midi: anchor ? midiAt(anchor.position) : 60,
  };
}

export function dueHarmonyCards(data: AppData, skill: SkillId, now: number, lesson?: Lesson): ReviewCard[] {
  return Object.values(data.cards)
    .filter((card) => card.skill === skill && card.dueAt <= now && !card.id.startsWith('pos:'))
    .filter((card) => {
      if (!lesson?.pool) return true;
      const id = card.id.split(':')[1];
      return id ? lesson.pool.includes(id) : false;
    })
    .sort((a, b) => a.dueAt - b.dueAt);
}

export function lessonFromQuery(id: string | null, skill: SkillId): Lesson | undefined {
  const lesson = getLesson(id);
  if (!lesson || lesson.skill !== skill) return undefined;
  return lesson;
}
