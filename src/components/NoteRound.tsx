import { useEffect, type ReactNode } from 'react';
import { canonicalPosition, notePrompt, type NoteQuestion } from '../model/quiz';
import { describePosition, pitchClassAt, samePosition, type FretPosition } from '../model/fretboard';
import { spell } from '../model/notes';
import type { Settings } from '../model/settings';
import { useOrientation } from '../hooks/useOrientation';
import { Fretboard, type FretMark } from './Fretboard';
import { NoteButtons } from './NoteButtons';

export interface RoundFeedback {
  correct: boolean;
  banner: string;
  detail: string;
  pickedPc?: number;
  tapped?: FretPosition;
  revealAll?: boolean;
  /** Softer than a miss banner. Used when a beginner round shows the spots they skipped. */
  tone?: 'warn';
}

export function NoteRound({
  question,
  settings,
  found,
  wrongTap,
  feedback,
  onPickNote,
  onTap,
  footer,
}: {
  question: NoteQuestion;
  settings: Settings;
  found: readonly FretPosition[];
  wrongTap?: FretPosition | null;
  feedback: RoundFeedback | null;
  onPickNote: (pitchClass: number) => void;
  onTap: (position: FretPosition) => void;
  footer?: ReactNode;
}) {
  const orientation = useOrientation();
  const prompt = notePrompt(question, settings.accidental, found.length);
  useEffect(() => {
    document
      .querySelector('.quiz-screen [data-role="ask"]')
      ?.scrollIntoView({ block: 'center', inline: 'nearest' });
  }, [question, feedback]);
  const marks = marksFor(question, settings, found, wrongTap, feedback);
  const showButtons = question.mode === 'name';

  return (
    <>
      <div className="fret-scroll" data-theme={settings.fretboardTheme}>
        <Fretboard
          scope={question.scope}
          leftHanded={settings.leftHanded}
          orientation={orientation}
          accidental={settings.accidental}
          theme={settings.fretboardTheme}
          marks={marks}
          onTap={feedback || question.mode === 'name' ? undefined : onTap}
        />
      </div>
      <div className="quiz-dock">
        <div className="prompt">
          <h2>{prompt.title}</h2>
          <p>{prompt.hint}</p>
        </div>
        {feedback ? (
          <div
            className={feedback.correct ? 'banner is-good' : feedback.tone === 'warn' ? 'banner is-warn' : 'banner is-bad'}
            role="status"
          >
            <strong>{feedback.banner}</strong>
            <span>{feedback.detail}</span>
          </div>
        ) : null}
        {footer}
        {showButtons ? (
          <NoteButtons
            filter={question.scope.noteFilter}
            accidental={settings.accidental}
            disabled={Boolean(feedback)}
            picked={feedback?.pickedPc}
            answer={feedback ? question.pitchClass : undefined}
            onPick={onPickNote}
          />
        ) : null}
      </div>
    </>
  );
}

function marksFor(
  question: NoteQuestion,
  settings: Settings,
  found: readonly FretPosition[],
  wrongTap: FretPosition | null | undefined,
  feedback: RoundFeedback | null,
): FretMark[] {
  const name = spell(question.pitchClass, settings.accidental);
  if (question.mode === 'name' && question.position) {
    return [
      {
        ...question.position,
        role: feedback ? (feedback.correct ? 'correct' : 'wrong') : 'ask',
        label: feedback ? name : undefined,
      },
    ];
  }
  if (question.mode === 'find') {
    if (!feedback) return [];
    const tapped = feedback.tapped;
    const canonical = canonicalPosition(question.targets);
    const reveal = feedback.correct && tapped ? tapped : canonical;
    const marks: FretMark[] = [{ ...reveal, role: 'correct', label: name }];
    if (tapped && !feedback.correct && !samePosition(tapped, reveal)) {
      marks.unshift({
        ...tapped,
        role: 'wrong',
        label: spell(pitchClassAt(tapped), settings.accidental),
      });
    }
    return marks;
  }
  const marks: FretMark[] = found.map((position) => ({ ...position, role: 'found' as const, label: name }));
  if (wrongTap && !found.some((position) => samePosition(position, wrongTap))) {
    marks.push({
      ...wrongTap,
      role: 'wrong',
      label: spell(pitchClassAt(wrongTap), settings.accidental),
    });
  }
  if (feedback?.revealAll) {
    for (const position of question.targets) {
      if (marks.some((mark) => mark.stringIndex === position.stringIndex && mark.fret === position.fret)) continue;
      marks.push({ ...position, role: 'ask', label: name });
    }
  }
  return marks;
}

export function findMissLabel(question: NoteQuestion, settings: Settings): string {
  const name = spell(question.pitchClass, settings.accidental);
  if (question.position) return describePosition(question.position, name);
  return describePosition(canonicalPosition(question.targets), name);
}
