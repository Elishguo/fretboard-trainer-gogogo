import type { MouseEvent } from 'react';
import { copy } from '../copy';
import { FRETBOARD_THEMES } from '../model/fretboardTheme';
import { cx } from '../lib/cx';
import { useApp } from '../state/AppState';

/** Keep a click from focusing the control. Keyboard tab still can. */
function skipPointerFocus(event: MouseEvent) {
  event.preventDefault();
}

export function ThemePicker({ compact = false }: { compact?: boolean }) {
  const { data, patchSettings } = useApp();
  const current = data.settings.fretboardTheme;

  return (
    <div className={cx('theme-picker', compact && 'is-compact')} role="radiogroup" aria-label={copy.settings.themeLabel}>
      {FRETBOARD_THEMES.map((id) => (
        <button
          key={id}
          type="button"
          role="radio"
          aria-checked={current === id}
          className={cx('theme-option', current === id && 'is-on')}
          onMouseDown={skipPointerFocus}
          onPointerUp={(event) => {
            if (event.pointerType !== 'mouse') event.currentTarget.blur();
          }}
          onClick={() => patchSettings({ fretboardTheme: id })}
        >
          <span className={`theme-swatch theme-swatch-${id}`} aria-hidden="true">
            <i />
          </span>
          <strong>{copy.settings.themes[id].title}</strong>
          {compact ? null : <span>{copy.settings.themes[id].detail}</span>}
        </button>
      ))}
    </div>
  );
}
