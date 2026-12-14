import { useEffect, useId, useState } from 'react';

const NOTE_RADIUS = 15;
let rippleSerial = 0;

interface Ripple {
  id: number;
  x: number;
  y: number;
}
import { copy } from '../copy';
import { STANDARD_OPEN_PC, STRING_LABELS, pitchClassAt, type BoardScope, type FretPosition } from '../model/fretboard';
import { spell } from '../model/notes';
import type { AccidentalStyle } from '../model/types';
import { cx } from '../lib/cx';
import { layoutFretboard, type BoardOrientation } from './fretboardLayout';
import type { FretboardTheme } from '../model/fretboardTheme';

export type MarkRole = 'ask' | 'correct' | 'wrong' | 'root' | 'tone' | 'bass' | 'asked' | 'known' | 'learning' | 'found';

export interface FretMark {
  stringIndex: number;
  fret: number;
  role: MarkRole;
  label?: string;
}

export function Fretboard({
  scope,
  leftHanded,
  orientation,
  marks,
  onTap,
  showOpenNames,
  accidental,
  gap,
  announceNotes = false,
  theme = 'dark',
}: {
  scope: BoardScope;
  leftHanded: boolean;
  orientation: BoardOrientation;
  marks: readonly FretMark[];
  onTap?: (position: FretPosition) => void;
  showOpenNames?: boolean;
  accidental: AccidentalStyle;
  gap?: number;
  announceNotes?: boolean;
  theme?: FretboardTheme;
}) {
  const rawId = useId().replace(/:/g, '');
  const [ripples, setRipples] = useState<Ripple[]>([]);
  const askKey = marks
    .filter((mark) => mark.role === 'ask')
    .map((mark) => `${mark.stringIndex}:${mark.fret}`)
    .join(',');
  const nutLabels = Array.from({ length: 6 }, (_, stringIndex) =>
    showOpenNames ? spell(STANDARD_OPEN_PC[stringIndex] ?? 0, accidental) : String(6 - stringIndex),
  );
  const spawnRipple = (x: number, y: number) => {
    const id = rippleSerial += 1;
    setRipples((current) => [...current, { id, x, y }]);
    window.setTimeout(() => {
      setRipples((current) => current.filter((ripple) => ripple.id !== id));
    }, 480);
  };

  const geometry = layoutFretboard({
    minFret: scope.minFret,
    maxFret: scope.maxFret,
    enabledStrings: scope.enabledStrings,
    orientation,
    leftHanded,
    nutLabels,
    gap,
  });
  const markAt = new Map(marks.map((mark) => [`${mark.stringIndex}:${mark.fret}`, mark]));

  useEffect(() => {
    if (!askKey) return;
    for (const mark of marks) {
      if (mark.role !== 'ask') continue;
      const point = geometry.points.find((item) => item.stringIndex === mark.stringIndex && item.fret === mark.fret);
      if (point) spawnRipple(point.x, point.y);
    }
    // The highlighted spot is the cue. Re-run only when that spot changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [askKey]);

  return (
    <svg
      className="fret-svg"
      data-theme={theme}
      data-orientation={orientation}
      width={geometry.viewW}
      height={geometry.viewH}
      viewBox={`0 0 ${geometry.viewW} ${geometry.viewH}`}
      role="img"
      aria-label={copy.fretboard}
    >
      <defs>
        <linearGradient id={`${rawId}-wood`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="var(--fb-wood-light, var(--wood-light))" />
          <stop offset="38%" stopColor="var(--fb-wood-mid, var(--wood-mid))" />
          <stop offset="72%" stopColor="var(--fb-wood-light, var(--wood-light))" />
          <stop offset="100%" stopColor="var(--fb-wood-deep, var(--wood-deep))" />
        </linearGradient>
        <pattern id={`${rawId}-grain`} width="22" height="140" patternUnits="userSpaceOnUse">
          <path className="grain-line" d="M3 0 C8 30 1 70 6 140" fill="none" />
          <path className="grain-sheen" d="M14 0 C11 40 18 80 12 140" fill="none" />
        </pattern>
        <filter id={`${rawId}-glow`} x="-60%" y="-60%" width="220%" height="220%">
          <feGaussianBlur stdDeviation="3.2" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>
      <rect
        x={geometry.board.x}
        y={geometry.board.y}
        width={geometry.board.width}
        height={geometry.board.height}
        rx={geometry.board.radius}
        fill={`url(#${rawId}-wood)`}
      />
      <rect
        x={geometry.board.x}
        y={geometry.board.y}
        width={geometry.board.width}
        height={geometry.board.height}
        rx={geometry.board.radius}
        className="grain-layer"
        fill={`url(#${rawId}-grain)`}
      />
      {geometry.inlays.map((inlay, index) => (
        <g key={`inlay-${index}`}>
          <circle cx={inlay.x} cy={inlay.y} r={7} className="inlay" />
          <circle cx={inlay.x - 1.6} cy={inlay.y - 1.6} r={2.2} className="inlay-shine" />
        </g>
      ))}
      {geometry.lines
        .filter((line) => line.kind !== 'string')
        .map((line, index) => (
          <line
            key={`wire-${index}`}
            x1={line.x1}
            y1={line.y1}
            x2={line.x2}
            y2={line.y2}
            className={line.kind === 'nut' ? 'nut' : line.kind === 'partial' ? 'partial' : 'fretwire'}
          />
        ))}
      {geometry.lines
        .filter((line) => line.kind === 'string')
        .map((line) => (
          <line
            key={`string-${line.stringIndex}`}
            x1={line.x1}
            y1={line.y1}
            x2={line.x2}
            y2={line.y2}
            className={cx('string', !scope.enabledStrings.includes(line.stringIndex ?? -1) && 'is-off')}
            strokeWidth={line.gauge}
          />
        ))}
      {geometry.labels.map((label, index) => (
        <text
          key={`label-${index}`}
          x={label.x}
          y={label.y}
          textAnchor={label.anchor}
          dominantBaseline="central"
          className={cx('board-label', label.emphasis && 'is-strong')}
        >
          {label.text}
        </text>
      ))}
      {geometry.points.map((point) => {
        const id = `${point.stringIndex}:${point.fret}`;
        const note = spell(pitchClassAt(point), accidental);
        const place = point.fret === 0 ? copy.open : copy.fret(point.fret);
        const stringName = `${STRING_LABELS[point.stringIndex]} string`;
        const label = announceNotes ? `${stringName}, ${place}, ${note}` : `${stringName}, ${place}`;
        return (
          <rect
            key={id}
            data-testid={`fret-${id}`}
            x={point.x - point.width / 2}
            y={point.y - point.height / 2}
            width={point.width}
            height={point.height}
            rx={10}
            className={cx('fret-hit', point.disabled && 'is-disabled')}
            role={onTap && !point.disabled ? 'button' : undefined}
            tabIndex={onTap && !point.disabled ? 0 : undefined}
            aria-label={label}
            aria-disabled={point.disabled || undefined}
            onMouseDown={(event) => {
              // A tap should not focus the cell. That focus ring is the blue square.
              // Keyboard tab still focuses it, and :focus-visible draws the pastel ring.
              event.preventDefault();
            }}
            onPointerUp={(event) => {
              if (event.pointerType !== 'mouse') event.currentTarget.blur();
            }}
            onClick={() => {
              if (point.disabled) return;
              spawnRipple(point.x, point.y);
              onTap?.({ stringIndex: point.stringIndex, fret: point.fret });
            }}
            onKeyDown={(event) => {
              if (!onTap || point.disabled) return;
              if (event.key === 'Enter' || event.key === ' ') {
                event.preventDefault();
                spawnRipple(point.x, point.y);
                onTap({ stringIndex: point.stringIndex, fret: point.fret });
              }
            }}
          />
        );
      })}
      {geometry.points.map((point) => {
        const mark = markAt.get(`${point.stringIndex}:${point.fret}`);
        if (!mark) return null;
        const glow = mark.role === 'known' || mark.role === 'ask';
        return (
          <g key={`mark-${point.stringIndex}-${point.fret}`} className="mark-group" data-testid={`mark-${point.stringIndex}-${point.fret}`} data-role={mark.role}>
            {glow ? (
              <circle cx={point.x} cy={point.y} r={18} className={cx('mark-glow', `glow-${mark.role}`)} filter={`url(#${rawId}-glow)`} />
            ) : null}
            <circle cx={point.x} cy={point.y} r={NOTE_RADIUS} className={cx('mark', `mark-${mark.role}`)} />
            {mark.label ? (
              <text x={point.x} y={point.y} textAnchor="middle" dominantBaseline="central" className={cx('mark-label', `label-${mark.role}`)}>
                {mark.label}
              </text>
            ) : null}
          </g>
        );
      })}
      {ripples.map((ripple) => (
        <circle key={ripple.id} className="tap-ripple" cx={ripple.x} cy={ripple.y} r={NOTE_RADIUS} />
      ))}
    </svg>
  );
}
