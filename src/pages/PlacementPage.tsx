import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { playMidi } from '../audio/synth';
import { findMissLabel, NoteRound, type RoundFeedback } from '../components/NoteRound';
import { QuizHeader } from '../components/QuizHeader';
import { Shell } from '../components/Shell';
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
      banner: correct ? `答对了 · ${name}` : `是 ${name}`,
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
      banner: correct ? `点中了 ${name}` : `还不是 ${name}`,
      detail: findMissLabel(question, data.settings),
      tapped: position,
    });
    advance(nextCorrect, nextTotal);
  };

  if (phase === 'intro') {
    return (
      <Shell>
        <Link className="back-link" to="/">
          ‹ 今日
        </Link>
        <header className="top">
          <div>
            <p className="eyebrow">大约两分钟</p>
            <h1>摸底</h1>
          </div>
        </header>
        <section className="card hero-card">
          <p>十二道题，范围是六根弦的 0 到 5 品。奇数题说音名，偶数题在指板上找。</p>
          <p>做完会估一个起点。已经很熟的课会标成跳过，你随时还能再打开。</p>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => {
              askedAt.current = Date.now();
              setPhase('quiz');
            }}
          >
            开始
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
            <p className="eyebrow">摸底完成</p>
            <h1>{meta.label}</h1>
          </div>
        </header>
        <div className="ring" style={{ ['--p' as string]: formatPercent(accuracy) }}>
          <span>{formatPercent(accuracy)}</span>
        </div>
        <section className="card">
          <p>{meta.blurb}</p>
          <p>
            {correctCount}/{total} 题答对。
            {skipped.length > 0 ? `先跳过：${skipped.join('、')}。` : '建议从空弦开始。'}
          </p>
          <Link className="btn btn-primary" to="/quiz/notes/today">
            去做今日练习
          </Link>
          <Link className="btn btn-text" to="/skills/notes">
            看看音名课程
          </Link>
        </section>
      </Shell>
    );
  }

  if (!question) return null;

  return (
    <Shell className="quiz-screen">
      <QuizHeader
        eyebrow="摸底"
        title={question.mode === 'name' ? '说出音名' : '找出音符'}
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
