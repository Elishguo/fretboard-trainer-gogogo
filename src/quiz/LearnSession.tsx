import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { preloadMidis } from '../audio/samples';
import { playMidi } from '../audio/synth';
import { Fretboard, type FretMark } from '../components/Fretboard';
import { NoteRound, type RoundFeedback } from '../components/NoteRound';
import { QuizHeader } from '../components/QuizHeader';
import { Shell } from '../components/Shell';
import { copy } from '../copy';
import { useOrientation } from '../hooks/useOrientation';
import { describePosition, midiAt, positionsForPitchClass, samePosition, type FretPosition } from '../model/fretboard';
import {
  buildShuffleQuestions,
  completeLetter,
  lettersInRange,
  letterOrder,
  missedSpots,
  nextLetter,
  setAccidentals,
  type BeginnerProgress,
} from '../model/learn';
import { spell } from '../model/notes';
import { accuracyOf, gradeFretTap, gradePitchClass, type NoteQuestion } from '../model/quiz';
import type { PositionReview } from '../model/progress';
import { scopeForLesson } from '../model/catalog';
import { useApp } from '../state/AppState';

let lastOpeningSound = 0;

function openLearn(beginner: BeginnerProgress, scope: ReturnType<typeof scopeForLesson>): Phase {
  const order = lettersInRange(letterOrder(beginner.accidentals), scope);
  if (order.length === 0) return { kind: 'empty' };
  const pc = nextLetter(beginner, order);
  if (pc === null) {
    const withSharps = lettersInRange(letterOrder(true), scope);
    if (!beginner.accidentals && withSharps.some((letter) => !beginner.completed.includes(letter))) {
      return { kind: 'offer' };
    }
    const studied = beginner.completed.filter((item) => positionsForPitchClass(item, scope).length > 0);
    return {
      kind: 'shuffle',
      questions: buildShuffleQuestions(scope, studied.length > 0 ? studied : order, Math.random, 10),
      index: 0,
      feedback: null,
      correct: 0,
      total: 0,
    };
  }
  return { kind: 'demo', pc, index: 0 };
}

type Phase =
  | { kind: 'empty' }
  | { kind: 'demo'; pc: number; index: number }
  | { kind: 'try'; pc: number; found: FretPosition[]; wrong: FretPosition | null; feedback: RoundFeedback | null }
  | { kind: 'offer' }
  | { kind: 'shuffle'; questions: NoteQuestion[]; index: number; feedback: RoundFeedback | null; correct: number; total: number }
  | { kind: 'result'; correct: number; total: number };

export function LearnSession() {
  const { data, reviewPositions, saveBeginner, patchSettings } = useApp();
  const navigate = useNavigate();
  const orientation = useOrientation();
  const scope = useMemo(
    () => ({ ...scopeForLesson(data.settings), noteFilter: 'chromatic' as const }),
    [data.settings],
  );
  const order = lettersInRange(letterOrder(data.beginner.accidentals), scope);
  const [phase, setPhase] = useState<Phase>(() => openLearn(data.beginner, scope));

  useEffect(() => {
    if (phase.kind !== 'result' || data.beginner.shuffleDone) return;
    saveBeginner({ ...data.beginner, shuffleDone: true });
  }, [phase, data.beginner, saveBeginner]);

  useEffect(() => {
    if (phase.kind !== 'demo' || phase.index !== 0) return;
    const spots = positionsForPitchClass(phase.pc, scope);
    preloadMidis(spots.map((spot) => midiAt(spot)));
    const spot = spots[0];
    if (!data.settings.sound || !spot) return;
    const now = performance.now();
    if (now - lastOpeningSound < 800) return;
    lastOpeningSound = now;
    playMidi(midiAt(spot));
  }, []);

  const close = () => navigate('/skills/notes');

  const beginLetter = (pc: number) => {
    const spots = positionsForPitchClass(pc, scope);
    preloadMidis(spots.map((spot) => midiAt(spot)));
    setPhase({ kind: 'demo', pc, index: 0 });
    if (data.settings.sound && spots[0]) playMidi(midiAt(spots[0]));
  };

  const startShuffle = () => {
    const studied = data.beginner.completed.filter((pc) => positionsForPitchClass(pc, scope).length > 0);
    const questions = buildShuffleQuestions(scope, studied.length > 0 ? studied : order, Math.random, 10);
    setPhase({ kind: 'shuffle', questions, index: 0, feedback: null, correct: 0, total: 0 });
  };

  const finishLetter = (pc: number, spots: readonly FretPosition[]) => {
    saveBeginner(completeLetter(data.beginner, pc));
    const reviews: PositionReview[] = spots.map((position) => ({ position, correct: true, elapsedMs: 0 }));
    reviewPositions(reviews);
  };

  return (
    <Shell className="quiz-screen">
      <QuizHeader
        eyebrow={copy.learn.kicker}
        title={copy.learn.title}
        progress={progressOf(phase, order.length, data.beginner.completed.length)}
        meta={metaOf(phase, order.length)}
        sound={data.settings.sound}
        onClose={close}
        onToggleSound={() => patchSettings({ sound: !data.settings.sound })}
      />
      {phase.kind === 'empty' || order.length === 0 ? (
        <div className="card empty-card">
          <h2>{copy.learn.empty}</h2>
          <Link className="btn btn-primary" to="/settings">
            {copy.quiz.openSettings}
          </Link>
        </div>
      ) : null}
      {phase.kind === 'demo' ? (
        <DemoStep
          pc={phase.pc}
          index={phase.index}
          scope={scope}
          settings={data.settings}
          orientation={orientation}
          accidentals={data.beginner.accidentals}
          onAccidentals={(on) => saveBeginner(setAccidentals(data.beginner, on))}
          onReplay={() => {
            const spots = positionsForPitchClass(phase.pc, scope);
            const spot = spots[phase.index];
            if (data.settings.sound && spot) playMidi(midiAt(spot));
          }}
          onNext={() => {
            const spots = positionsForPitchClass(phase.pc, scope);
            if (phase.index + 1 >= spots.length) {
              setPhase({ kind: 'try', pc: phase.pc, found: [], wrong: null, feedback: null });
              return;
            }
            const next = phase.index + 1;
            setPhase({ kind: 'demo', pc: phase.pc, index: next });
            const spot = spots[next];
            if (data.settings.sound && spot) playMidi(midiAt(spot));
          }}
          onSkip={() => setPhase({ kind: 'try', pc: phase.pc, found: [], wrong: null, feedback: null })}
        />
      ) : null}
      {phase.kind === 'try' ? (
        <TryStep
          pc={phase.pc}
          found={phase.found}
          wrong={phase.wrong}
          feedback={phase.feedback}
          scope={scope}
          settings={data.settings}
          onTap={(position) => {
            if (phase.feedback) return;
            const spots = positionsForPitchClass(phase.pc, scope);
            if (phase.found.some((spot) => samePosition(spot, position))) return;
            const hit = gradeFretTap({ mode: 'every', pitchClass: phase.pc, targets: spots, scope }, position);
            if (data.settings.sound) playMidi(midiAt(position));
            if (!hit) {
              setPhase({ ...phase, wrong: position });
              return;
            }
            const found = [...phase.found, position];
            if (found.length >= spots.length) {
              finishLetter(phase.pc, spots);
              setPhase({
                kind: 'try',
                pc: phase.pc,
                found,
                wrong: null,
                feedback: { correct: true, banner: copy.learn.foundAll(spell(phase.pc, data.settings.accidental)), detail: copy.learn.saved },
              });
              return;
            }
            setPhase({ ...phase, found, wrong: null });
          }}
          onCheck={() => {
            const spots = positionsForPitchClass(phase.pc, scope);
            const missed = missedSpots(spots, phase.found);
            if (missed.length === 0) {
              finishLetter(phase.pc, spots);
              setPhase({
                ...phase,
                feedback: { correct: true, banner: copy.learn.foundAll(spell(phase.pc, data.settings.accidental)), detail: copy.learn.saved },
              });
              return;
            }
            setPhase({
              ...phase,
              feedback: {
                correct: false,
                revealAll: true,
                tone: 'warn',
                banner: copy.learn.missing(missed.length),
                detail: copy.learn.missDetail,
              },
            });
          }}
          onRetry={() => setPhase({ kind: 'try', pc: phase.pc, found: [], wrong: null, feedback: null })}
          onNext={() => {
            const upcoming = nextLetter(completeLetter(data.beginner, phase.pc), order);
            if (upcoming === null) {
              if (!data.beginner.accidentals) setPhase({ kind: 'offer' });
              else startShuffle();
              return;
            }
            beginLetter(upcoming);
          }}
        />
      ) : null}
      {phase.kind === 'offer' ? (
        <div className="card">
          <h2>{copy.learn.offerTitle}</h2>
          <p>{copy.learn.offerBody}</p>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => {
              const next = setAccidentals(data.beginner, true);
              saveBeginner(next);
              const pc = nextLetter(next, lettersInRange(letterOrder(true), scope));
              if (pc === null) startShuffle();
              else beginLetter(pc);
            }}
          >
            {copy.learn.offerYes}
          </button>
          <button type="button" className="btn btn-secondary" onClick={startShuffle}>
            {copy.learn.offerNo}
          </button>
        </div>
      ) : null}
      {phase.kind === 'shuffle' ? (
        <ShuffleStep
          phase={phase}
          settings={data.settings}
          sound={data.settings.sound}
          onAnswer={(correct, feedback, position) => {
            if (position) reviewPositions([{ position, correct, elapsedMs: 800 }]);
            setPhase({
              ...phase,
              feedback,
              correct: phase.correct + (correct ? 1 : 0),
              total: phase.total + 1,
            });
            window.setTimeout(() => {
              setPhase((current) => {
                if (current.kind !== 'shuffle') return current;
                if (current.index + 1 >= current.questions.length) {
                  return { kind: 'result', correct: current.correct, total: current.total };
                }
                return { ...current, index: current.index + 1, feedback: null };
              });
            }, 700);
          }}
        />
      ) : null}
      {phase.kind === 'result' ? (
        <div className="card">
          <h2>{copy.learn.resultTitle}</h2>
          <p>{copy.learn.resultBody(phase.correct, phase.total, formatPercentSafe(phase.correct, phase.total))}</p>
          <p>{copy.learn.resultNext}</p>
          <Link className="btn btn-primary" to="/quiz/notes/name">
            {copy.learn.nameMode}
          </Link>
          <Link className="btn btn-secondary" to="/quiz/notes/find">
            {copy.learn.findMode}
          </Link>
          <button type="button" className="btn btn-text" onClick={startShuffle}>
            {copy.learn.practiceAgain}
          </button>
        </div>
      ) : null}
    </Shell>
  );
}

function DemoStep({
  pc,
  index,
  scope,
  settings,
  orientation,
  accidentals,
  onAccidentals,
  onReplay,
  onNext,
  onSkip,
}: {
  pc: number;
  index: number;
  scope: ReturnType<typeof scopeForLesson>;
  settings: ReturnType<typeof useApp>['data']['settings'];
  orientation: ReturnType<typeof useOrientation>;
  accidentals: boolean;
  onAccidentals: (on: boolean) => void;
  onReplay: () => void;
  onNext: () => void;
  onSkip: () => void;
}) {
  const spots = positionsForPitchClass(pc, scope);
  const name = spell(pc, settings.accidental);
  const current = spots[index];
  useEffect(() => {
    document.querySelector('.quiz-screen [data-role="ask"]')?.scrollIntoView({ block: 'center', inline: 'nearest' });
  }, [pc, index]);
  const marks: FretMark[] = spots.slice(0, index).map((position) => ({ ...position, role: 'found' as const, label: name }));
  if (current) marks.push({ ...current, role: 'ask', label: name });
  return (
    <>
      <div className="fret-scroll" data-theme={settings.fretboardTheme}>
        <Fretboard
          scope={scope}
          leftHanded={settings.leftHanded}
          orientation={orientation}
          accidental={settings.accidental}
          theme={settings.fretboardTheme}
          marks={marks}
        />
      </div>
      <div className="quiz-dock">
        <div className="learn-tools">
          <label>
            <input type="checkbox" checked={accidentals} onChange={(event) => onAccidentals(event.target.checked)} />
            <span>{copy.learn.sharps}</span>
          </label>
          <Link to="/settings">{copy.learn.frets(settings.minFret, settings.maxFret)}</Link>
        </div>
        <div className="prompt">
          <h2>{copy.learn.demoTitle(name)}</h2>
          <p>
            {current ? describePosition(current, name) : ''}
            {' · '}
            {copy.learn.demoCount(index + 1, spots.length)}
          </p>
        </div>
        <button type="button" className="btn btn-secondary" onClick={onReplay}>
          {copy.learn.replay}
        </button>
        <button type="button" className="btn btn-primary" onClick={onNext}>
          {copy.learn.next}
        </button>
        <button type="button" className="btn btn-text" onClick={onSkip}>
          {copy.learn.skipDemo}
        </button>
      </div>
    </>
  );
}

function TryStep({
  pc,
  found,
  wrong,
  feedback,
  scope,
  settings,
  onTap,
  onCheck,
  onRetry,
  onNext,
}: {
  pc: number;
  found: FretPosition[];
  wrong: FretPosition | null;
  feedback: RoundFeedback | null;
  scope: ReturnType<typeof scopeForLesson>;
  settings: ReturnType<typeof useApp>['data']['settings'];
  onTap: (position: FretPosition) => void;
  onCheck: () => void;
  onRetry: () => void;
  onNext: () => void;
}) {
  const spots = positionsForPitchClass(pc, scope);
  const question: NoteQuestion = { mode: 'every', pitchClass: pc, targets: spots, scope };
  return (
    <NoteRound
      question={question}
      settings={settings}
      found={found}
      wrongTap={wrong}
      feedback={feedback}
      onPickNote={() => undefined}
      onTap={onTap}
      footer={
        <>
        {wrong && !feedback ? (
          <p className="banner is-warn" role="status">
            {copy.learn.notThat(spell(pc, settings.accidental))}
          </p>
        ) : null}
        {feedback?.correct ? (
          <button type="button" className="btn btn-primary" onClick={onNext}>
            {copy.learn.nextLetter}
          </button>
        ) : feedback?.revealAll ? (
          <button type="button" className="btn btn-primary" onClick={onRetry}>
            {copy.learn.tryAgain}
          </button>
        ) : (
          <button type="button" className="btn btn-secondary" onClick={onCheck}>
            {copy.learn.check}
          </button>
        )}
        </>
      }
    />
  );
}

function ShuffleStep({
  phase,
  settings,
  sound,
  onAnswer,
}: {
  phase: Extract<Phase, { kind: 'shuffle' }>;
  settings: ReturnType<typeof useApp>['data']['settings'];
  sound: boolean;
  onAnswer: (correct: boolean, feedback: RoundFeedback, position: FretPosition | null) => void;
}) {
  const question = phase.questions[phase.index];
  if (!question) return null;
  const name = spell(question.pitchClass, settings.accidental);
  return (
    <>
      <div className="prompt" style={{ padding: '0 0 8px' }}>
        <h2>{copy.learn.shuffleTitle}</h2>
        <p>{copy.learn.shuffleBody}</p>
      </div>
      <NoteRound
        question={question}
        settings={settings}
        found={[]}
        feedback={phase.feedback}
        onPickNote={(pc) => {
          if (phase.feedback || question.mode !== 'name' || !question.position) return;
          const correct = gradePitchClass(question, pc);
          if (sound) playMidi(midiAt(question.position));
          onAnswer(
            correct,
            {
              correct,
              banner: correct ? copy.quiz.yes(name) : copy.quiz.its(name),
              detail: describePosition(question.position, name),
              pickedPc: pc,
            },
            question.position,
          );
        }}
        onTap={(position) => {
          if (phase.feedback || question.mode !== 'find') return;
          const correct = gradeFretTap(question, position);
          const heard = correct ? position : (question.targets[0] ?? position);
          if (sound) playMidi(midiAt(heard));
          onAnswer(
            correct,
            {
              correct,
              banner: correct ? copy.quiz.found(name) : copy.quiz.notThat(name),
              detail: describePosition(heard, name),
              tapped: position,
            },
            heard,
          );
        }}
      />
    </>
  );
}

function progressOf(phase: Phase, letterCount: number, done: number): number {
  if (phase.kind === 'empty') return 0;
  if (phase.kind === 'shuffle') return phase.questions.length === 0 ? 1 : phase.index / phase.questions.length;
  if (phase.kind === 'result') return 1;
  return letterCount === 0 ? 0 : done / letterCount;
}

function metaOf(phase: Phase, letterCount: number): string {
  if (phase.kind === 'shuffle') return `${phase.index + 1}/${Math.max(phase.questions.length, 1)}`;
  if (phase.kind === 'demo' || phase.kind === 'try') return spellSafe(phase.pc);
  return `${letterCount} letters`;
}

function spellSafe(pc: number): string {
  return ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'][pc] ?? '';
}

function formatPercentSafe(correct: number, total: number): string {
  return `${Math.round(accuracyOf(correct, total) * 100)}%`;
}
