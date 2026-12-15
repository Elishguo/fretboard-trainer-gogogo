import { embeddedUri, sampleUrl } from '../audio/samples';
import { useEffect, useRef, useState } from 'react';
import { playMidi } from '../audio/synth';
import { midiAt, openStringLabels, type FretPosition } from '../model/fretboard';
import type { FretboardTheme } from '../model/fretboardTheme';
import type { OctaveMark } from '../model/basics';

const NOTE_R = 8;
let rippleSerial = 0;

interface Ripple {
  id: number;
  x: number;
  y: number;
}

export interface NeckMark extends FretPosition {
  text: string;
  octave?: OctaveMark;
  tone?: 'pink' | 'butter';
}

export function GuideNeck({
  maxFret,
  marks,
  theme,
  leftHanded,
  direction,
  ariaLabel,
}: {
  maxFret: number;
  marks: readonly NeckMark[];
  theme: FretboardTheme;
  leftHanded: boolean;
  /** Portrait: nut on top, string 6 on the left. Landscape: nut on the left, string 6 on top. */
  direction: 'portrait' | 'landscape';
  ariaLabel: string;
}) {
  const [ripples, setRipples] = useState<Ripple[]>([]);
  const landscape = direction === 'landscape';
  const fretGap = landscape ? (maxFret > 6 ? 20 : 36) : 26;
  const stringGap = landscape ? 15 : 28;
  const originX = landscape ? 22 : 18;
  const originY = landscape ? 16 : 14;
  const frets = maxFret + 1;
  const viewW = landscape ? originX + frets * fretGap + 8 : originX + 6 * stringGap + 8;
  const viewH = landscape ? originY + 6 * stringGap + 6 : originY + frets * fretGap + 8;

  const pointOf = (stringIndex: number, fret: number) => {
    const stringSlot = landscape ? stringIndex : leftHanded ? 5 - stringIndex : stringIndex;
    const fretSlot = landscape && leftHanded ? maxFret - fret : fret;
    if (landscape) {
      return {
        x: originX + fretSlot * fretGap + fretGap / 2,
        y: originY + stringSlot * stringGap + stringGap / 2,
      };
    }
    return {
      x: originX + stringSlot * stringGap + stringGap / 2,
      y: originY + fretSlot * fretGap + fretGap / 2,
    };
  };

  const spawn = (x: number, y: number) => {
    const id = rippleSerial += 1;
    setRipples((current) => [...current, { id, x, y }]);
    window.setTimeout(() => {
      setRipples((current) => current.filter((ripple) => ripple.id !== id));
    }, 480);
  };

  const play = (position: FretPosition, x: number, y: number) => {
    spawn(x, y);
    playMidi(midiAt(position));
  };

  const strings = [0, 1, 2, 3, 4, 5];
  const fretIndexes = Array.from({ length: frets }, (_, fret) => fret);

  return (
    <svg className={direction === 'portrait' ? 'fret-svg guide-neck is-portrait' : 'fret-svg guide-neck'} data-theme={theme} viewBox={`0 0 ${viewW} ${viewH}`} role="img" aria-label={ariaLabel}>
      <rect x="1" y="1" width={viewW - 2} height={viewH - 2} rx="16" fill="var(--fb-edge, #2c1816)" />
      {landscape
        ? strings.map((stringIndex) => {
            const y = pointOf(stringIndex, 0).y;
            return (
              <line
                key={`s-${stringIndex}`}
                x1={originX}
                x2={originX + frets * fretGap}
                y1={y}
                y2={y}
                className="string"
                strokeWidth={stringIndex === 0 ? 2.4 : 1.4}
              />
            );
          })
        : strings.map((stringIndex) => {
            const x = pointOf(stringIndex, 0).x;
            return (
              <line
                key={`s-${stringIndex}`}
                y1={originY}
                y2={originY + frets * fretGap}
                x1={x}
                x2={x}
                className="string"
                strokeWidth={stringIndex === 0 ? 2.4 : 1.4}
              />
            );
          })}
      {fretIndexes.map((fret) => {
        if (landscape) {
          const x = originX + (leftHanded ? (maxFret - fret) * fretGap : fret * fretGap);
          return <line key={`f-${fret}`} x1={x} x2={x} y1={originY} y2={originY + 6 * stringGap} className={fret === 0 ? 'nut' : 'fretwire'} />;
        }
        const y = originY + fret * fretGap;
        return <line key={`f-${fret}`} y1={y} y2={y} x1={originX} x2={originX + 6 * stringGap} className={fret === 0 ? 'nut' : 'fretwire'} />;
      })}
      {fretIndexes.map((fret) => {
        const at = pointOf(0, fret);
        const x = landscape ? at.x : 10;
        const y = landscape ? 9 : at.y;
        return (
          <text key={`n-${fret}`} x={x} y={y} textAnchor="middle" className="guide-fret-no">
            {fret}
          </text>
        );
      })}
      {strings.map((stringIndex) => {
        const at = pointOf(stringIndex, 0);
        const x = landscape ? 12 : at.x;
        const y = landscape ? at.y : 9;
        return (
          <text key={`name-${stringIndex}`} x={x} y={y} textAnchor="middle" dominantBaseline={landscape ? 'central' : 'auto'} className="guide-string-no">
            {openStringLabels()[stringIndex]}
          </text>
        );
      })}
      {marks.map((mark) => {
        const at = pointOf(mark.stringIndex, mark.fret);
        return (
          <g key={`${mark.stringIndex}:${mark.fret}`}>
            <circle
              cx={at.x}
              cy={at.y}
              r={NOTE_R}
              className={mark.tone === 'butter' ? 'guide-dot is-butter' : 'guide-dot'}
              role="button"
              tabIndex={0}
              aria-label={mark.text}
              onMouseDown={(event) => event.preventDefault()}
              onClick={() => play(mark, at.x, at.y)}
              onKeyDown={(event) => {
                if (event.key === 'Enter' || event.key === ' ') {
                  event.preventDefault();
                  play(mark, at.x, at.y);
                }
              }}
            />
            <text x={at.x} y={at.y + 0.5} textAnchor="middle" dominantBaseline="central" className="guide-dot-label" pointerEvents="none">
              {mark.text.replace('\u0307', '')}
            </text>
            {mark.octave === 'above' ? <circle cx={at.x + 7} cy={at.y - 7} r="1.6" className="guide-octave" pointerEvents="none" /> : null}
            {mark.octave === 'below' ? <circle cx={at.x + 7} cy={at.y + 7} r="1.6" className="guide-octave" pointerEvents="none" /> : null}
          </g>
        );
      })}
      {ripples.map((ripple) => (
        <circle key={ripple.id} className="tap-ripple" cx={ripple.x} cy={ripple.y} r={NOTE_R} />
      ))}
    </svg>
  );
}

let activeString: HTMLAudioElement | null = null;

export function NoteChip({
  title,
  detail,
  midi,
}: {
  title: string;
  detail: string;
  midi: number;
}) {
  const player = useRef<HTMLAudioElement | null>(null);
  useEffect(() => {
    const audio = new Audio();
    audio.preload = 'auto';
    let disposed = false;
    void embeddedUri(midi).catch(() => null).then(uri => {
      if (disposed) return;
      audio.src = uri ?? sampleUrl(midi);
      player.current = audio;
    });
    return () => {
      disposed = true;
      player.current = null;
      if (activeString === audio) activeString = null;
      audio.pause();
    };
  }, [midi]);

  const play = () => {
    const audio = player.current;
    activeString?.pause();
    activeString = audio;
    if (!audio) return playMidi(midi);
    audio.currentTime = 0;
    void audio.play().catch(error => {
      if (activeString === audio && error.name !== 'AbortError') playMidi(midi);
    });
  };
  return (
    <button type="button" className="note-chip" onClick={play}>
      <strong>{title}</strong>
      <span>{detail}</span>
    </button>
  );
}
