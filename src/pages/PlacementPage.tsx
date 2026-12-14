import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { playMidi } from '../audio/synth';
import { findMissLabel, NoteRound, type RoundFeedback } from '../components/NoteRound';
import { QuizHeader } from '../components/QuizHeader';
import { Shell } from '../components/Shell';
import { copy } from '../copy';
import { midiAt, type FretPosition } from '../model/fretboard';
import { spell } from '../model/notes';
import { PLACEMENT_LEVELS, PLACEMENT_QUESTION_COUNT, PLACEMENT_SCOPE, levelFromAccuracy } from '../model/placement';
import { accuracyOf, gradeFretTap, gradePitchClass, makeFindQuestion, makeNameQuestion, type NoteQuestion } from '../model/quiz';
import { getLesson } from '../model/catalog';
import { formatPercent } from '../model/quiz';
import { useApp } from '../state/AppState';

export function PlacementPage() {
  const { data, reviewPositions, savePlacement, patchSettings } = useApp();
  const navigate = useNavigate();
  const [phase, setPhase] = useState<'intro' | 'quiz' | 'done'>('intro');
  const [questions] = useState<NoteQuestion[]>(() =>
    Array.from({ length: PLACEMENT_QUESTION_COUNT }, (_, index) =>
      index % 2 === 0 ? makeNameQuestion(PLACEMENT_SCOPE, Math.random) : makeFindQuestion(PLACEMENT_SCOPE, Math.random),
    ),
  );
  const [index, setIndex] = useState(0);
  const [feedback, setFeedback] = useState<RoundFeedback | null>(null);
  const [correctCount, setCorrectCount] = useState(0);
  const [total, setTotal] = useState(0);
  const askedAt = useRef(Date.now());
  const saved = useRef(false);
  const timer = useRef<number | null>(null);
  const question = questions[index];

  useEffect(() => {
    return () => {
      if (timer.current) window.clearTimeout(timer.current);
    };
  }, []);

  const finish = (correct: number, answered: number) => {
    if (saved.current) return;
    saved.current = true;
    savePlacement(accuracyOf(correct, answered));
    setPhase('done');
  };

  const advance = (correct: number, answered: number) => {
    if (timer.current) window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => {
      setFeedback(null);
      askedAt.current = Date.now();
      if (index + 1 >= questions.length) finish(correct, answered);
      else setIndex((value) => value + 1);
    }, 700);
  };

  const answerName = (pitchClass: number) => {
    if (!question?.position || feedback) return;
    const correct = gradePitchClass(question, pitchClass);
    reviewPositions([{ position: question.position, correct, elapsedMs: Date.now() - askedAt.current }]);
    if (data.settings.sound) playMidi(midiAt(question.position));
    const name = spell(question.pitchClass, data.settings.accidental);
    const nextCorrect = correctCount + (correct ? 1 : 0);
    const nextTotal = total + 1;
    setCorrectCount(nextCorrect);
    setTotal(nextTotal);
    setFeedback({
      correct,
      banner: correct ? copy.quiz.yes(name) : copy.quiz.its(name),
      detail: findMissLabel(question, data.settings),
      pickedPc: pitchClass,
    });
    advance(nextCorrect, nextTotal);
  };

  const answerFind = (position: FretPosition) => {
    if (!question || feedback || question.mode !== 'find') return;
    const correct = gradeFretTap(question, position);
    reviewPositions([{ position, correct, elapsedMs: Date.now() - askedAt.current }]);
    if (data.settings.sound) playMidi(midiAt(correct ? position : (question.targets[0] ?? position)));
    const name = spell(question.pitchClass, data.settings.accidental);
    const nextCorrect = correctCount + (correct ? 1 : 0);
    const nextTotal = total + 1;
    setCorrectCount(nextCorrect);
    setTotal(nextTotal);
    setFeedback({
      correct,
      banner: correct ? copy.quiz.found(name) : copy.quiz.notThat(name),
      detail: findMissLabel(question, data.settings),
      tapped: position,
    });
    advance(nextCorrect, nextTotal);
  };

  if (phase === 'intro') {
    return (
      <Shell>
        <Link className="back-link" to="/">
          {`‹ ${copy.placement.back}`}
        </Link>
        <header className="top">
          <div>
            <p className="eyebrow">{copy.placement.eyebrow}</p>
            <h1>{copy.placement.title}</h1>
          </div>
        </header>
        <section className="card hero-card">
          <p>{copy.placement.body1}</p>
          <p>{copy.placement.body2}</p>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => {
              askedAt.current = Date.now();
              setPhase('quiz');
            }}
          >
            {copy.placement.start}
          </button>
        </section>
      </Shell>
    );
  }

  if (phase === 'done') {
    const accuracy = accuracyOf(correctCount, total);
    const level = levelFromAccuracy(accuracy);
    const meta = PLACEMENT_LEVELS[level];
    const skipped = meta.skipLessonIds.map((id) => getLesson(id)?.title).filter(Boolean);
    return (
      <Shell>
        <header className="top">
          <div>
            <p className="eyebrow">{copy.placement.doneEyebrow}</p>
            <h1>{meta.label}</h1>
          </div>
        </header>
        <div className="ring" style={{ ['--p' as string]: formatPercent(accuracy) }}>
          <span>{formatPercent(accuracy)}</span>
        </div>
        <section className="card">
          <p>{meta.blurb}</p>
          <p>
            {copy.placement.score(correctCount, total)}{' '}
            {skipped.length > 0 ? copy.placement.skipped(skipped.join(', ')) : copy.placement.startOpen}
          </p>
          <Link className="btn btn-primary" to="/quiz/notes/today">
            {copy.placement.today}
          </Link>
          <Link className="btn btn-text" to="/skills/notes">
            {copy.placement.lessons}
          </Link>
        </section>
      </Shell>
    );
  }

  if (!question) return null;

  return (
    <Shell className="quiz-screen">
      <QuizHeader
        eyebrow={copy.placement.title}
        title={question.mode === 'name' ? copy.modes.name : copy.modes.find}
        progress={index / questions.length}
        meta={`${correctCount}/${total} · ${index + 1}/${questions.length}`}
        sound={data.settings.sound}
        onClose={() => navigate('/')}
        onToggleSound={() => patchSettings({ sound: !data.settings.sound })}
      />
      <NoteRound
        question={question}
        settings={data.settings}
        found={[]}
        feedback={feedback}
        onPickNote={answerName}
        onTap={answerFind}
      />
    </Shell>
  );
}
