import { useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { GuideNeck, NoteChip, type NeckMark } from '../components/GuideDiagrams';
import { Shell } from '../components/Shell';
import { copy } from '../copy';
import {
  cMajorTones,
  findCOnEachString,
  gMajorDegrees,
  gMajorShapes,
  lowFretNaturals,
  openStringGuide,
} from '../model/basics';
import { midiAt } from '../model/fretboard';
import { useApp } from '../state/AppState';

const PAGES = 2;

export function BasicsPage() {
  const { data } = useApp();
  const navigate = useNavigate();
  const [page, setPage] = useState(0);
  const [letters, setLetters] = useState(false);
  const touchX = useRef<number | null>(null);
  const theme = data.settings.fretboardTheme;
  const leftHanded = data.settings.leftHanded;

  const go = (next: number) => setPage(Math.max(0, Math.min(PAGES - 1, next)));

  return (
    <Shell tab className="basics-screen">
      <header className="basics-head">
        <button type="button" className="back-link" onClick={() => navigate(-1)}>
          {`‹ ${copy.basics.back}`}
        </button>
        <p className="eyebrow">{copy.basics.title}</p>
        <p className="basics-count">{copy.basics.pageOf(page + 1, PAGES)}</p>
      </header>
      <div
        className="basics-body"
        onTouchStart={(event) => {
          touchX.current = event.changedTouches[0]?.clientX ?? null;
        }}
        onTouchEnd={(event) => {
          const start = touchX.current;
          const end = event.changedTouches[0]?.clientX;
          touchX.current = null;
          if (start == null || end == null) return;
          const delta = end - start;
          if (Math.abs(delta) < 48) return;
          go(page + (delta < 0 ? 1 : -1));
        }}
      >
        <h1>{page === 0 ? copy.basics.page1 : copy.basics.page2}</h1>
        {page === 0 ? <NotesPage theme={theme} leftHanded={leftHanded} /> : <NeckPage theme={theme} leftHanded={leftHanded} letters={letters} onLetters={setLetters} />}
      </div>
      <div className="basics-nav">
        <button type="button" className="btn btn-secondary" onClick={() => (page === 0 ? navigate('/') : go(page - 1))}>
          {copy.basics.back}
        </button>
        {page === 0 ? (
          <button type="button" className="btn btn-primary" onClick={() => go(1)}>
            {copy.basics.next}
          </button>
        ) : (
          <Link className="btn btn-primary" to="/quiz/notes/learn">
            {copy.basics.try}
          </Link>
        )}
      </div>
    </Shell>
  );
}

function NotesPage({ theme, leftHanded }: { theme: ReturnType<typeof useApp>['data']['settings']['fretboardTheme']; leftHanded: boolean }) {
  const tones = cMajorTones();
  const naturals = lowFretNaturals();
  return (
    <>
      <svg className="scale-ladder" viewBox="0 0 360 118" role="img" aria-label={copy.basics.page1}>
        {tones.map((tone, index) => {
          const x = 22 + index * 42;
          const half = tone.stepAfter === 'H';
          return (
            <g key={`${tone.letter}-${index}`}>
              {half ? <rect x={x - 16} y="58" width="36" height="22" rx="8" className="ladder-half" /> : null}
              <text x={x} y="18" textAnchor="middle" className="ladder-degree">
                {tone.degree.replace('\u0307', '')}
              </text>
              {tone.degree.includes('\u0307') ? <circle cx={x + 7} cy="10" r="1.5" className="ladder-dot" /> : null}
              <text x={x} y="40" textAnchor="middle" className="ladder-solfege">
                {copy.basics.solfege[index]}
              </text>
              <text x={x} y="74" textAnchor="middle" className="ladder-letter">
                {tone.letter}
              </text>
              {tone.stepAfter ? (
                <text x={x + 21} y="100" textAnchor="middle" className={half ? 'ladder-step is-half' : 'ladder-step'}>
                  {tone.stepAfter === 'H' ? copy.basics.half : copy.basics.whole}
                </text>
              ) : null}
            </g>
          );
        })}
      </svg>
      <p className="basics-note">{copy.basics.halfSteps}</p>
      <section className="card basics-card">
        <h2>{copy.basics.opensTitle}</h2>
        <p>{copy.basics.opensBody}</p>
        <div className="open-row">
          {openStringGuide().map((string) => (
            <NoteChip
              key={string.stringNumber}
              title={`${string.stringNumber} ${string.letter}`}
              detail={string.solfege}
              midi={midiAt({ stringIndex: string.stringIndex, fret: 0 })}
            />
          ))}
        </div>
      </section>
      <section className="card basics-card">
        <h2>{copy.basics.ruleTitle}</h2>
        <p>{copy.basics.ruleBody}</p>
        <GuideNeck
          maxFret={3}
          direction="portrait"
          theme={theme}
          leftHanded={leftHanded}
          ariaLabel={copy.basics.boardCaption}
          marks={naturals.map((spot) => ({
            ...spot,
            text: spot.letter,
            tone: spot.letter === 'F' || spot.letter === 'C' ? 'butter' : 'pink',
          }))}
        />
      </section>
    </>
  );
}

function NeckPage({
  theme,
  leftHanded,
  letters,
  onLetters,
}: {
  theme: ReturnType<typeof useApp>['data']['settings']['fretboardTheme'];
  leftHanded: boolean;
  letters: boolean;
  onLetters: (value: boolean) => void;
}) {
  const degrees = gMajorDegrees();
  const shapes = gMajorShapes();
  const marks: NeckMark[] = shapes.map((spot) => ({
    stringIndex: spot.stringIndex,
    fret: spot.fret,
    text: letters ? spot.letter : spot.degree,
    octave: letters ? null : spot.octave,
    tone: spot.letter === 'F#' ? 'butter' : 'pink',
  }));
  return (
    <>
      <section className="card basics-card">
        <h2>{copy.basics.findTitle}</h2>
        <p>{copy.basics.findBody}</p>
        <GuideNeck
          maxFret={12}
          direction="landscape"
          theme={theme}
          leftHanded={leftHanded}
          ariaLabel={copy.basics.findTitle}
          marks={findCOnEachString().map((spot) => ({ ...spot, text: 'C', tone: 'pink' }))}
        />
        <p className="basics-caption">{copy.basics.stripCaption}</p>
      </section>
      <section className="card basics-card">
        <div className="row-between">
          <h2>{copy.basics.gTitle}</h2>
          <div className="segment basics-toggle" role="group" aria-label={copy.basics.gTitle}>
            <button type="button" className={!letters ? 'is-on' : ''} onClick={() => onLetters(false)}>
              {copy.basics.numbers}
            </button>
            <button type="button" className={letters ? 'is-on' : ''} onClick={() => onLetters(true)}>
              {copy.basics.letters}
            </button>
          </div>
        </div>
        <p>{copy.basics.gBody}</p>
        <p className="g-line">
          {degrees.map((tone) => tone.letter).join(' ')}
          <span>{'  W W H W W W H'}</span>
        </p>
        <GuideNeck maxFret={4} direction="landscape" theme={theme} leftHanded={leftHanded} ariaLabel={copy.basics.gTitle} marks={marks} />
      </section>
    </>
  );
}
