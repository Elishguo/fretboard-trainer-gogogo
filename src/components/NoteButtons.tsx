import { copy } from '../copy';
import { noteButtons } from '../model/notes';
import type { AccidentalStyle, NoteFilter } from '../model/types';
import { cx } from '../lib/cx';

export function NoteButtons({
  filter,
  accidental,
  disabled,
  picked,
  answer,
  onPick,
}: {
  filter: NoteFilter;
  accidental: AccidentalStyle;
  disabled: boolean;
  picked?: number;
  answer?: number;
  onPick: (pitchClass: number) => void;
}) {
  const buttons = noteButtons(filter, accidental);
  return (
    <div className={cx('note-grid', filter === 'naturals' && 'is-naturals')} role="group" aria-label={copy.modes.notes}>
      {buttons.map((button) => {
        const isAnswer = disabled && answer === button.pc;
        const isPicked = disabled && picked === button.pc;
        return (
          <button
            key={button.pc}
            type="button"
            className={cx('note-key', isAnswer && 'is-right', isPicked && !isAnswer && 'is-wrong')}
            disabled={disabled}
            onMouseDown={(event) => event.preventDefault()}
            onPointerUp={(event) => {
              if (event.pointerType !== 'mouse') event.currentTarget.blur();
            }}
            onClick={() => onPick(button.pc)}
          >
            {button.label}
          </button>
        );
      })}
    </div>
  );
}
