import { useState } from 'react';
import { Fretboard } from '../components/Fretboard';
import { Shell } from '../components/Shell';
import { copy } from '../copy';
import { STANDARD_OPEN_PC } from '../model/fretboard';
import { spell } from '../model/notes';
import { ABSOLUTE_MAX_FRET } from '../model/fretboard';
import { FRETBOARD_THEMES } from '../model/fretboardTheme';
import type { AccidentalStyle, NoteFilter } from '../model/types';
import { useOrientation } from '../hooks/useOrientation';
import { cx } from '../lib/cx';
import { useApp } from '../state/AppState';

const PREVIEW = {
  enabledStrings: [0, 1, 2, 3, 4, 5],
  minFret: 0,
  maxFret: 3,
  noteFilter: 'chromatic' as const,
};

export function SettingsPage() {
  const { data, patchSettings, toggleString, setFret, clearProgress } = useApp();
  const orientation = useOrientation();
  const [armed, setArmed] = useState(false);
  const { settings } = data;
  const tuning = STANDARD_OPEN_PC.map((pc) => spell(pc, 'sharp')).join(' ');

  return (
    <Shell tab>
      <header className="top">
        <div>
          <p className="eyebrow">{copy.settings.eyebrow}</p>
          <h1>{copy.settings.title}</h1>
        </div>
      </header>

      <section className="card">
        <h2>{copy.settings.neck}</h2>
        <p className="muted">{copy.settings.neckHelp}</p>
        <div className="string-row">
          {STANDARD_OPEN_PC.map((pc, stringIndex) => {
            const on = settings.enabledStrings.includes(stringIndex);
            return (
              <button
                key={stringIndex}
                type="button"
                className={cx(on && 'is-on')}
                aria-pressed={on}
                onClick={() => toggleString(stringIndex)}
              >
                <strong>{6 - stringIndex}</strong>
                <span>{spell(pc, settings.accidental)}</span>
              </button>
            );
          })}
        </div>
        <p className="field-label">{copy.settings.theme}</p>
        <p className="muted">{copy.settings.themeHelp}</p>
        <div className="theme-picker" role="radiogroup" aria-label={copy.settings.themeLabel}>
          {FRETBOARD_THEMES.map((id) => (
            <button
              key={id}
              type="button"
              role="radio"
              aria-checked={settings.fretboardTheme === id}
              className={cx('theme-option', settings.fretboardTheme === id && 'is-on')}
              onClick={() => patchSettings({ fretboardTheme: id })}
            >
              <span className={`theme-swatch theme-swatch-${id}`} aria-hidden="true"><i /></span>
              <strong>{copy.settings.themes[id].title}</strong>
              <span>{copy.settings.themes[id].detail}</span>
            </button>
          ))}
        </div>
        <div className="fret-bounds">
          <Stepper label={copy.settings.minFret} value={settings.minFret} min={0} max={ABSOLUTE_MAX_FRET} onChange={(value) => setFret('min', value)} />
          <Stepper label={copy.settings.maxFret} value={settings.maxFret} min={0} max={ABSOLUTE_MAX_FRET} onChange={(value) => setFret('max', value)} />
        </div>
      </section>

      <section className="card">
        <h2>{copy.settings.notes}</h2>
        <p className="field-label">{copy.settings.range}</p>
        <div className="segment" role="group" aria-label={copy.settings.rangeLabel}>
          <SegmentButton on={settings.noteFilter === 'chromatic'} onClick={() => patchSettings({ noteFilter: 'chromatic' satisfies NoteFilter })}>
            {copy.settings.chromatic}
          </SegmentButton>
          <SegmentButton on={settings.noteFilter === 'naturals'} onClick={() => patchSettings({ noteFilter: 'naturals' satisfies NoteFilter })}>
            {copy.settings.naturals}
          </SegmentButton>
        </div>
        <p className="field-label">{copy.settings.spelling}</p>
        <div className="segment" role="group" aria-label={copy.settings.spellingLabel}>
          <SegmentButton on={settings.accidental === 'sharp'} onClick={() => patchSettings({ accidental: 'sharp' satisfies AccidentalStyle })}>
            {copy.settings.sharp}
          </SegmentButton>
          <SegmentButton on={settings.accidental === 'flat'} onClick={() => patchSettings({ accidental: 'flat' satisfies AccidentalStyle })}>
            {copy.settings.flat}
          </SegmentButton>
        </div>
      </section>

      <section className="card">
        <h2>{copy.settings.hands}</h2>
        <Toggle
          label={copy.settings.left}
          detail={copy.settings.leftDetail}
          checked={settings.leftHanded}
          onChange={(checked) => patchSettings({ leftHanded: checked })}
        />
        <div className="fret-scroll preview" data-theme={settings.fretboardTheme}>
          <Fretboard
            scope={PREVIEW}
            leftHanded={settings.leftHanded}
            orientation={orientation === 'landscape' ? 'landscape' : 'portrait'}
            accidental={settings.accidental}
            marks={[{ stringIndex: 0, fret: 1, role: 'ask' }, { stringIndex: 2, fret: 2, role: 'known' }, { stringIndex: 4, fret: 3, role: 'learning' }]}
            theme={settings.fretboardTheme}
            showOpenNames
            gap={30}
          />
        </div>
      </section>

      <section className="card">
        <h2>{copy.settings.sound}</h2>
        <Toggle
          label={copy.settings.soundLabel}
          detail={copy.settings.soundDetail}
          checked={settings.sound}
          onChange={(checked) => patchSettings({ sound: checked })}
        />
      </section>

      <section className="card">
        <h2>{copy.settings.reminder}</h2>
        <Toggle
          label={copy.settings.reminderLabel}
          detail={copy.settings.reminderDetail}
          checked={settings.reminderTime !== null}
          onChange={(checked) => patchSettings({ reminderTime: checked ? settings.reminderTime ?? '20:00' : null })}
        />
        {settings.reminderTime ? (
          <label className="time-label">
            {copy.settings.time}
            <input
              type="time"
              value={settings.reminderTime}
              onChange={(event) => patchSettings({ reminderTime: event.target.value || null })}
            />
          </label>
        ) : null}
      </section>

      <section className="card">
        <h2>{copy.settings.tuning}</h2>
        <p className="tuning-now">{copy.settings.standard(tuning)}</p>
        <div className="tuning-later">
          <span>Drop D</span>
          <span>Open G</span>
          <span>DADGAD</span>
        </div>
        <p className="muted">{copy.settings.tuningLater}</p>
      </section>

      <section className="card">
        <h2>{copy.settings.data}</h2>
        <p className="muted">{copy.settings.dataHelp}</p>
        {armed ? (
          <div className="stack">
            <button
              type="button"
              className="btn btn-danger"
              onClick={() => {
                clearProgress();
                setArmed(false);
              }}
            >
              {copy.settings.confirmClear}
            </button>
            <button type="button" className="btn btn-text" onClick={() => setArmed(false)}>
              {copy.settings.cancel}
            </button>
          </div>
        ) : (
          <button type="button" className="btn btn-secondary" onClick={() => setArmed(true)}>
            {copy.settings.clear}
          </button>
        )}
        <p className="credit">{copy.settings.credit}</p>
      </section>
    </Shell>
  );
}

function Stepper({
  label,
  value,
  min,
  max,
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  onChange: (value: number) => void;
}) {
  return (
    <div className="stepper">
      <span>{label}</span>
      <div>
        <button type="button" aria-label={`${copy.settings.less} ${label}`} disabled={value <= min} onClick={() => onChange(value - 1)}>
          −
        </button>
        <strong>{value}</strong>
        <button type="button" aria-label={`${copy.settings.more} ${label}`} disabled={value >= max} onClick={() => onChange(value + 1)}>
          +
        </button>
      </div>
    </div>
  );
}

function SegmentButton({ on, onClick, children }: { on: boolean; onClick: () => void; children: string }) {
  return (
    <button type="button" className={cx(on && 'is-on')} aria-pressed={on} onClick={onClick}>
      {children}
    </button>
  );
}

function Toggle({
  label,
  detail,
  checked,
  onChange,
}: {
  label: string;
  detail: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}) {
  return (
    <label className="toggle-row">
      <span>
        <strong>{label}</strong>
        <small>{detail}</small>
      </span>
      <input type="checkbox" checked={checked} onChange={(event) => onChange(event.target.checked)} />
    </label>
  );
}
