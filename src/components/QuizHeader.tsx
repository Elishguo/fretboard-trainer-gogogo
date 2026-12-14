import { copy } from '../copy';
import { cx } from '../lib/cx';

export function QuizHeader({
  eyebrow,
  title,
  progress,
  meta,
  sound,
  onClose,
  onToggleSound,
}: {
  eyebrow?: string;
  title: string;
  progress: number;
  meta: string;
  sound: boolean;
  onClose: () => void;
  onToggleSound: () => void;
}) {
  const width = `${Math.max(0, Math.min(1, progress)) * 100}%`;
  return (
    <header className="quiz-head">
      <button type="button" className="icon-btn" onClick={onClose} aria-label={copy.quiz.end}>
        ‹
      </button>
      <div className="quiz-head-copy">
        {eyebrow ? <p className="eyebrow">{eyebrow}</p> : null}
        <div className="quiz-title-row">
          <h1>{title}</h1>
          <span>{meta}</span>
        </div>
        <div className="bar" aria-hidden="true">
          <span style={{ width }} />
        </div>
      </div>
      <button
        type="button"
        className={cx('icon-btn', !sound && 'is-muted')}
        onClick={onToggleSound}
        aria-pressed={sound}
        aria-label={sound ? copy.quiz.soundOn : copy.quiz.soundOff}
      >
        {sound ? copy.quiz.soundOnShort : copy.quiz.soundOffShort}
      </button>
    </header>
  );
}
