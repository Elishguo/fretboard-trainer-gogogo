/** Chromatic steel-string samples shipped with the app, E2 through D6. */
export const GUITAR_SAMPLE_MIN = 40;
export const GUITAR_SAMPLE_MAX = 86;

export interface SamplePlayback {
  /** MIDI note of the file to load. */
  midi: number;
  /** 1 when that file is the requested pitch. */
  rate: number;
}

/** Exact sample inside the library. Outside it, the nearest file is pitch-shifted. */
export function samplePlayback(midi: number): SamplePlayback {
  const note = Math.round(midi);
  if (note >= GUITAR_SAMPLE_MIN && note <= GUITAR_SAMPLE_MAX) {
    return { midi: note, rate: 1 };
  }
  const nearest = note < GUITAR_SAMPLE_MIN ? GUITAR_SAMPLE_MIN : GUITAR_SAMPLE_MAX;
  return { midi: nearest, rate: 2 ** ((note - nearest) / 12) };
}
