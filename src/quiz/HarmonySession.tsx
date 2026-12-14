import { useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { playNotes } from '../audio/synth';
import { Fretboard } from '../components/Fretboard';
import { QuizHeader } from '../components/QuizHeader';
import { Shell } from '../components/Shell';
import { copy } from '../copy';
import { getSkill, scopeForLesson, type Lesson } from '../model/catalog';
import { midiAt } from '../model/fretboard';
import { useOrientation } from '../hooks/useOrientation';
import {
  accuracyOf,
  dueHarmonyCards,
  emptySummary,
  makeHarmonyQuestion,
  pushAnswer,
  type HarmonyQuestion,
  type SessionSummary,
} from '../model/quiz';
import type { AppData } from '../model/progress';
import type { SkillId } from '../model/types';
import { cx } from '../lib/cx';
import { useApp } from '../state/AppState';
import { LAST_SESSION_KEY } from '../storage/persist';

export function HarmonySession({
  skill,
  lesson,
  review,
}: {
  skill: SkillId;
  lesson?: Lesson;
  review: boolean;
}) {
  const { data, reviewHarmony, finishLesson, patchSettings } = useApp();
  const navigate = useNavigate();
  const location = useLocation();
  const orientation = useOrientation();
  const replayPath = `${location.pathname}${location.search}`;
  const skillInfo = getSkill(skill);
  const title = lesson?.title ?? skillInfo?.title ?? copy.skillDetail.free;
  const [queue] = useState<HarmonyQuestion[]>(() => buildQueue(data, skill, lesson, review));
  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const [summary, setSummary] = useState<SessionSummary>(() =>
    emptySummary({ title, skill, mode: lesson?.mode ?? skill, lessonId: lesson?.id, replayPath }),
  );
  const askedAt = useRef(Date.now());
  const summaryRef = useRef(summary);
  const finished = useRef(false);
  summaryRef.current = summary;
  const question = queue[index];

  useEffect(() => {
    document
      .querySelector('.quiz-screen [data-role="root"], .quiz-screen [data-role="asked"]')
      ?.scrollIntoView({ block: 'center', inline: 'nearest' });
  }, [question]);

  const finish = () => {
    if (finished.current) return;
    finished.current = true;
    const done: SessionSummary = { ...summaryRef.current, finishedAt: Date.now(), title, replayPath };
    if (lesson && done.total > 0) finishLesson(lesson.id, accuracyOf(done.correct, done.total));
    try {
      sessionStorage.setItem(LAST_SESSION_KEY, JSON.stringify(done));
    } catch {
      // Navigation state is the fallback.
    }
    navigate('/results', { replace: true, state: done });
  };
  const finishRef = useRef(finish);
  finishRef.current = finish;

  useEffect(() => {
    if (queue.length === 0) return;
    if (index >= queue.length) finishRef.current();
  }, [index, queue.length]);

  useEffect(() => {
    if (!picked) return;
    const id = window.setTimeout(() => {
      setPicked(null);
      askedAt.current = Date.now();
      setIndex((value) => value + 1);
    }, 900);
    return () => window.clearTimeout(id);
  }, [picked]);

  const choose = (optionId: string) => {
    if (!question || picked) return;
    const correct = optionId === question.answerId;
    const elapsed = Date.now() - askedAt.current;
    reviewHarmony(question.cardId, skill, correct);
    if (data.settings.sound) {
      const midis = [...new Set(question.marks.map((mark) => midiAt(mark.position)))].sort((a, b) => a - b).slice(0, 8);
      playNotes(midis, question.kind === 'interval' ? 'sequence' : 'together');
    }
    const answerLabel = question.options.find((option) => option.id === question.answerId)?.label ?? '';
    setSummary((prev) =>
      pushAnswer(prev, correct, elapsed, correct ? undefined : { key: question.cardId, label: `${question.prompt} ${answerLabel}` }),
    );
    setPicked(optionId);
  };

  const close = () => {
    if (summaryRef.current.total > 0) finish();
    else navigate(-1);
  };

  return (
    <Shell className="quiz-screen">
      <QuizHeader
        eyebrow={skillInfo?.title}
        title={title}
        progress={queue.length === 0 ? 0 : index / queue.length}
        meta={`${summary.correct}/${summary.total} · ${Math.min(index + 1, Math.max(queue.length, 1))}/${Math.max(queue.length, 1)}`}
        sound={data.settings.sound}
        onClose={close}
        onToggleSound={() => patchSettings({ sound: !data.settings.sound })}
      />
      {!question ? (
        <div className="card empty-card">
          <h2>{copy.quiz.harmonyEmptyTitle}</h2>
          <p>{copy.quiz.harmonyEmptyBody}</p>
          <button type="button" className="btn btn-primary" onClick={() => navigate('/settings')}>
            {copy.quiz.openSettings}
          </button>
        </div>
      ) : (
        <>
          <div className="fret-scroll" data-theme={data.settings.fretboardTheme}>
            <Fretboard
              scope={scopeForLesson(data.settings, lesson)}
              leftHanded={data.settings.leftHanded}
              orientation={orientation}
              accidental={data.settings.accidental}
              theme={data.settings.fretboardTheme}
              marks={question.marks.map((mark) => ({ ...mark.position, role: mark.role }))}
            />
          </div>
          <div className="quiz-dock">
            <div className="prompt">
              <h2>{question.prompt}</h2>
              <p>{question.detail}</p>
            </div>
            {picked ? (
              <div className={picked === question.answerId ? 'banner is-good' : 'banner is-bad'} role="status">
                <strong>{picked === question.answerId ? copy.quiz.right : copy.quiz.lookAgain}</strong>
                <span>{question.options.find((option) => option.id === question.answerId)?.label}</span>
              </div>
            ) : null}
            <div className="option-list">
              {question.options.map((option) => {
                const isAnswer = picked !== null && option.id === question.answerId;
                const isPicked = picked === option.id && option.id !== question.answerId;
                return (
                  <button
                    key={option.id}
                    type="button"
                    className={cx('option', isAnswer && 'is-right', isPicked && 'is-wrong')}
                    disabled={picked !== null}
                    onMouseDown={(event) => event.preventDefault()}
                    onPointerUp={(event) => {
                      if (event.pointerType !== 'mouse') event.currentTarget.blur();
                    }}
                    onClick={() => choose(option.id)}
                  >
                    {option.label}
                  </button>
                );
              })}
            </div>
          </div>
        </>
      )}
    </Shell>
  );
}

function buildQueue(data: AppData, skill: SkillId, lesson: Lesson | undefined, review: boolean): HarmonyQuestion[] {
  const scope = scopeForLesson(data.settings, lesson);
  const due = dueHarmonyCards(data, skill, Date.now(), lesson);
  const questions: HarmonyQuestion[] = [];
  let dueIndex = 0;
  let guard = 0;
  while (questions.length < 8 && guard < 48) {
    guard += 1;
    const card = dueIndex < due.length ? due[dueIndex] : undefined;
    if (review && !card && due.length === 0 && questions.length === 0) {
      // No due cards: fall through to a normal question below.
    }
    const next = makeHarmonyQuestion(lesson, scope, data.settings.accidental, Math.random, skill, card);
    if (!next) {
      if (card) {
        dueIndex += 1;
        continue;
      }
      break;
    }
    if (card) dueIndex += 1;
    questions.push(next);
  }
  return questions;
}
