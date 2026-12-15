# AGENTS.md

Read `docs/PRODUCT.md` before changing behavior. It is the product spec. This file is how to work in the repo.

The UI copy is English. All of it lives in `src/copy.ts`. Note names stay Latin letters (`C`, `F#`, `Bb`). Colors are CSS variables in `src/styles/global.css`; the palette and fretboard themes are written down in `docs/DESIGN.md`. Do not add a backend, accounts, or a new state library.

## Commands

```bash
npm install
npm run dev        # Vite, http://127.0.0.1:5173
npm test           # Vitest, pure modules only
npm run build      # tsc --noEmit && vite build -> dist/
npm run build:single  # one file:// HTML -> dist-single/fretboard-trainer.html (no service worker)
npm run preview
```

Node 22 or newer. `npm test` must pass before you finish. `npm run build` must pass if you touched TypeScript or the PWA config.

## Layout

```
src/copy.ts      English UI strings
src/model/        pure TypeScript. No React, no localStorage, no AudioContext.
src/model/*.test.ts
src/components/   fretboard SVG and shared chrome
src/quiz/         note and harmony session runners
src/pages/        one route each
src/state/        React context over the model
src/storage/      localStorage envelope
src/audio/        Web Audio synth
src/styles/global.css
```

Import music helpers from `src/model/index.ts` when a page needs several of them. Keep new rules in the model and unit-test them there. Pages should grade answers by calling the model, not by reimplementing semitone math.

## Music conventions

- Pitch class 0 is C. Sharps and flats are spellings of the same class.
- `stringIndex` 0 is the lowest, thickest string. In standard tuning that is low E (MIDI 40, pitch class 4). Index 5 is high E (MIDI 64).
- The note at a fret is `(openPitchClass + fret) mod 12`. MIDI is `openMidi + fret`.
- Default neck is frets 0 through 12 on 6 strings = 78 cells. Settings may go to fret 15. Fret 0 is the open string.
- Intervals are 1 through 12 semitones, including the tritone (6). Octave is 12, not 0.
- Triad inversions are defined by which chord tone is in the bass (0 root, 1 third, 2 fifth), not by a fretted shape. There is no CAGED or finger-number library yet.
- A lesson may only narrow the settings window (`scopeForLesson`). It must not quiz frets or strings the learner turned off.

## Fretboard drawing

Right-handed:

- Portrait: nut at the top, frets increase downward, low E on the left.
- Landscape (short viewport): nut on the left, frets increase to the right, low E on top.

Left-handed is a mirror of that: low E moves to the right in portrait, and the nut moves to the right in landscape. Do not flip with CSS `scaleX`; text must stay upright. `src/components/fretboardLayout.test.ts` locks this.

Nut labels are the open-string letters `E A D G B E` on every fretboard, including quizzes. Fret numbers stay numeric. Basics copy can still explain string numbers 1–6.

## Progress and storage

`localStorage` key `fretboard-trainer-gogogo:v1` holds `{ version: 1, data }`. Read and write it only through `src/storage/persist.ts`. If you change the shape, bump the version and migrate old envelopes in `loadAppData`. Corrupt data must fall back, not throw.

A miss always drops a Leitner card to box 1. A correct answer promotes at most once per local day. Four spaced correct days move a fret position from new to box 5, which is `known`. Anything reviewed but not yet box 5 is `learning`. Harmony cards use the same boxes but do not paint fret cells green.

A lesson is `done` at 80% or better on a finished session started from that lesson. Quitting with zero answers does not record an attempt. Placement can mark early note lessons `skipped` without an attempt. A later real attempt clears `skipped`.

The daily queue is note cards only. Harmony due cards are reviewed from the skill page (`?review=1`).

## Routing and Pages

Routes use `HashRouter` (`/#/skills/...`) so GitHub Pages can host the static `dist/` without a SPA fallback. Do not switch to `BrowserRouter` unless you also add a Pages 404 redirect and retest deep links.

Production base path is `/fretboard-trainer-gogogo/`, set with `VITE_BASE` in `.github/workflows/pages.yml`. Local dev leaves the base as `/`.

## Audio

Guitar notes are the mp3s in `public/samples/guitar/` (credit in `public/samples/CREDITS.md`). `npm run build` copies them into `dist/samples/guitar/`, and the service worker precaches every mp3. `playMidi` fetches `${import.meta.env.BASE_URL}samples/guitar/{midi}.mp3` and falls back to the synth if a file fails. It must resume `AudioContext` inside the user gesture. The app root calls `unlockAudio` on pointer down for iOS Safari. Do not autoplay on load.

## Copy and assets

Write new UI strings in Simplified Chinese, short enough for a phone. Do not copy text, icons, or audio from the commercial app Fretboard Trainer Pro.

`https://github.com/Jfadelli/guitar-fretboard-trainer-web` has no license. Do not copy its source. The architecture idea (pure model, SVG fretboard, local-only PWA) is acknowledged in the README; the code here is original.

The app mark is `public/logo.svg`, a cropped pink fretboard segment on cream. `python3 scripts/gen-icons.py` (needs `rsvg-convert`) refreshes `public/favicon.svg`, `favicon-32.png`, `apple-touch-icon.png`, `pwa-192.png`, `pwa-512.png`, and `pwa-512-maskable.png` from that file. Commit the rendered PNGs. Do not download icon packs.

## Checks before you stop

- `npm test`
- `npm run build`
- If you changed a page, click through it at a 390×844 viewport and in a short landscape viewport. Quiz controls must stay reachable. Touch targets stay at least 44px.
