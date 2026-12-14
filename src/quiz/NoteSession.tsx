import { useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { playMidi } from '../audio/synth';
import { findMissLabel, NoteRound, type RoundFeedback } from '../components/NoteRound';
import { QuizHeader } from '../components/QuizHeader';
import { Shell } from '../components/Shell';
import { copy } from '../copy';
import { scopeForLesson, type Lesson } from '../model/catalog';
import { midiAt, positionId, samePosition, type FretPosition } from '../model/fretboard';
import { spell } from '../model/notes';
import {
  accuracyOf,
  buildTodayQuestions,
  emptySummary,
  gradeFretTap,
  gradePitchClass,
  makeEveryQuestion,
  makeFindQuestion,
  makeNameQuestion,
  pushAnswer,
  sessionLength,
  type NoteQuestion,
  type SessionSummary,
} from '../model/quiz';
import type { AppData } from '../model/progress';
import { useApp } from '../state/AppState';
import { LAST_SESSION_KEY } from '../storage/persist';

const SPEED_MS = 60_000;

export function NoteSession({
  mode,
  lesson,
}: {
  mode: 'name' | 'find' | 'every' | 'speed' | 'today';
  lesson?: Lesson;
}) {
  const { data, reviewPositions, finishLesson, patchSettings } = useApp();
  const navigate = useNavigate();
  const location = useLocation();
  const replayPath = `${location.pathname}${location.search}`;
  const title = lesson?.title ?? modeTitle(mode);
  const [queue] = useState<NoteQuestion[]>(() => buildQueue(mode, data, lesson));
  const [index, setIndex] = useState(0);
  const [speedQuestion, setSpeedQuestion] = useState<NoteQuestion | null>(() => firstSpeedQuestion(mode, data, lesson));
  const [found, setFound] = useState<FretPosition[]>([]);
  const [wrongTap, setWrongTap] = useState<FretPosition | null>(null);
  const [feedback, setFeedback] = useState<RoundFeedback | null>(null);
  const [summary, setSummary] = useState<SessionSummary>(() =>
    emptySummary({ title, skill: 'notes', mode, lessonId: lesson?.id, replayPath }),
  );
  const [left, setLeft] = useState(SPEED_MS);
  const askedAt = useRef(Date.now());
  const summaryRef = useRef(summary);
  const finished = useRef(false);
  const wrongTapsRef = useRef(0);
  const dataRef = useRef(data);
  summaryRef.current = summary;
  dataRef.current = data;

  const question = mode === 'speed' ? speedQuestion : queue[index];
  const empty = !question;

  useEffect(() => {
    if (!question || feedback) return;
    if (question.mode === 'name' && question.position && data.settings.sound) {
      playMidi(midiAt(question.position));
    }
  }, [question, feedback, data.settings.sound]);

  const finish = () => {
    if (finished.current) return;
    finished.current = true;
    const snap = summaryRef.current;
    const done: SessionSummary = { ...snap, finishedAt: Date.now(), title, replayPath };
    if (lesson && done.total > 0) finishLesson(lesson.id, accuracyOf(done.correct, done.total));
    try {
      sessionStorage.setItem(LAST_SESSION_KEY, JSON.stringify(done));
    } catch {
      // Private mode can block storage. Navigation state still has the summary.
    }
    navigate('/results', { replace: true, state: done });
  };
  const finishRef = useRef(finish);
  finishRef.current = finish;

  useEffect(() => {
    if (mode !== 'speed') return;
    const started = Date.now();
    const id = window.setInterval(() => {
      const remain = SPEED_MS - (Date.now() - started);
      setLeft(Math.max(0, remain));
      if (remain <= 0) finishRef.current();
    }, 200);
    return () => window.clearInterval(id);
  }, [mode]);

  useEffect(() => {
    if (mode === 'speed' || queue.length === 0) return;
    if (index >= queue.length) finishRef.current();
  }, [index, queue.length, mode]);

  useEffect(() => {
    if (!feedback) return;
    const wait = mode === 'speed' ? 320 : 880;
    const id = window.setTimeout(() => {
      setFeedback(null);
      setFound([]);
      setWrongTap(null);
      wrongTapsRef.current = 0;
      askedAt.current = Date.now();
      if (mode === 'speed') {
        const current = dataRef.current;
        try {
          setSpeedQuestion(makeNameQuestion(scopeForLesson(current.settings, lesson), Math.random));
        } catch {
          setSpeedQuestion(null);
        }
        return;
      }
      setIndex((value) => value + 1);
    }, wait);
    return () => window.clearTimeout(id);
  }, [feedback, mode, lesson]);

  const close = () => {
    if (summaryRef.current.total > 0) finish();
    else navigate(-1);
  };

  const play = (midi: number) => {
    if (data.settings.sound) playMidi(midi);
  };

  const answerName = (pitchClass: number) => {
    if (!question?.position || feedback || question.mode !== 'name') return;
    const correct = gradePitchClass(question, pitchClass);
    const elapsed = Date.now() - askedAt.current;
    reviewPositions([{ position: question.position, correct, elapsedMs: elapsed }]);
    play(midiAt(question.position));
    const name = spell(question.pitchClass, data.settings.accidental);
    const label = findMissLabel(question, data.settings);
    setSummary((prev) => pushAnswer(prev, correct, elapsed, correct ? undefined : { key: positionId(question.position as FretPosition), label }));
    setFeedback({
      correct,
      banner: correct ? copy.quiz.yes(name) : copy.quiz.its(name),
      detail: label,
      pickedPc: pitchClass,
    });
  };

  const answerFind = (position: FretPosition) => {
    if (!question || feedback || question.mode !== 'find') return;
    const correct = gradeFretTap(question, position);
    const elapsed = Date.now() - askedAt.current;
    reviewPositions([{ position, correct, elapsedMs: elapsed }]);
    play(midiAt(position));
    const name = spell(question.pitchClass, data.settings.accidental);
    const label = findMissLabel(question, data.settings);
    setSummary((prev) => pushAnswer(prev, correct, elapsed, correct ? undefined : { key: `find:${question.pitchClass}`, label }));
    setFeedback({
      correct,
      banner: correct ? copy.quiz.found(name) : copy.quiz.notThat(name),
      detail: correct ? label : copy.quiz.oneSpot(label),
      tapped: position,
    });
  };

  const answerEvery = (position: FretPosition) => {
    if (!question || feedback || question.mode !== 'every') return;
    if (found.some((item) => samePosition(item, position))) return;
    const elapsed = Date.now() - askedAt.current;
    if (!gradeFretTap(question, position)) {
      wrongTapsRef.current += 1;
      setWrongTap(position);
      reviewPositions([{ position, correct: false, elapsedMs: elapsed }]);
      play(midiAt(position));
      window.setTimeout(() => setWrongTap((current) => (current && samePosition(current, position) ? null : current)), 420);
      return;
    }
    const next = [...found, position];
    setFound(next);
    reviewPositions([{ position, correct: true, elapsedMs: elapsed }]);
    play(midiAt(position));
    if (next.length < question.targets.length) return;
    const correct = wrongTapsRef.current === 0;
    const name = spell(question.pitchClass, data.settings.accidental);
    const label = findMissLabel(question, data.settings);
    setSummary((prev) => pushAnswer(prev, correct, elapsed, correct ? undefined : { key: `every:${question.pitchClass}`, label }));
    setFeedback({
      correct,
      banner: correct ? copy.quiz.allFound(name) : copy.quiz.allMarked(name),
      detail: correct ? copy.quiz.noMisses : copy.quiz.wrongTaps(wrongTapsRef.current),
    });
  };

  const giveUp = () => {
    if (!question || feedback || question.mode !== 'every') return;
    const elapsed = Date.now() - askedAt.current;
    const name = spell(question.pitchClass, data.settings.accidental);
    const label = findMissLabel(question, data.settings);
    setSummary((prev) => pushAnswer(prev, false, elapsed, { key: `every:${question.pitchClass}`, label }));
    setFeedback({ correct: false, banner: copy.quiz.reveal(name), detail: label, revealAll: true });
  };

  const progress = mode === 'speed' ? 1 - left / SPEED_MS : queue.length === 0 ? 0 : index / queue.length;
  const meta =
    mode === 'speed'
      ? copy.quiz.seconds(Math.ceil(left / 1000))
      : `${Math.min(index + 1, Math.max(queue.length, 1))}/${Math.max(queue.length, 1)}`;

  return (
    <Shell className="quiz-screen">
      <QuizHeader
        eyebrow={lesson ? modeTitle(mode) : copy.modes.notes}
        title={title}
        progress={progress}
        meta={mode === 'speed' ? meta : `${summary.correct}/${summary.total} · ${meta}`}
        sound={data.settings.sound}
        onClose={close}
        onToggleSound={() => patchSettings({ sound: !data.settings.sound })}
      />
      {empty ? (
        <div className="card empty-card">
          <h2>{copy.quiz.emptyTitle}</h2>
          <p>{copy.quiz.emptyBody}</p>
          <button type="button" className="btn btn-primary" onClick={() => navigate('/settings')}>
            {copy.quiz.openSettings}
          </button>
        </div>
      ) : (
        <NoteRound
          question={question}
          settings={data.settings}
          found={found}
          wrongTap={wrongTap}
          feedback={feedback}
          onPickNote={answerName}
          onTap={question.mode === 'every' ? answerEvery : answerFind}
          footer={
            question.mode === 'every' && !feedback ? (
              <button type="button" className="btn btn-text" onClick={giveUp}>
                {copy.quiz.showRest}
              </button>
            ) : null
          }
        />
      )}
    </Shell>
  );
}

function modeTitle(mode: 'name' | 'find' | 'every' | 'speed' | 'today'): string {
  return copy.modes[mode];
}

function firstSpeedQuestion(mode: string, data: AppData, lesson?: Lesson): NoteQuestion | null {
  if (mode !== 'speed') return null;
  try {
    return makeNameQuestion(scopeForLesson(data.settings, lesson), Math.random);
  } catch {
    return null;
  }
}

function buildQueue(mode: 'name' | 'find' | 'every' | 'speed' | 'today', data: AppData, lesson?: Lesson): NoteQuestion[] {
  const scope = scopeForLesson(data.settings, lesson);
  if (mode === 'speed') return [];
  if (mode === 'today') return buildTodayQuestions(data, Math.random, Date.now());
  const kind = mode === 'find' ? 'find' : mode === 'every' ? 'every' : 'name';
  const count = sessionLength(kind, scope);
  const questions: NoteQuestion[] = [];
  const seen = new Set<string>();
  let guard = 0;
  while (questions.length < count && guard < count * 8) {
    guard += 1;
    try {
      const question =
        kind === 'find'
          ? makeFindQuestion(scope, Math.random)
          : kind === 'every'
            ? makeEveryQuestion(scope, Math.random)
            : makeNameQuestion(scope, Math.random);
      const key = kind === 'name' && question.position ? positionId(question.position) : String(question.pitchClass);
      if (kind !== 'name' && seen.has(key) && seen.size < count) continue;
      seen.add(key);
      questions.push(question);
    } catch {
      break;
    }
  }
  return questions;
}
