import { describe, expect, it } from 'vitest';
import { getLesson, lessonsFor, scopeForLesson } from './catalog';
import {
  STANDARD_OPEN_MIDI,
  STANDARD_OPEN_PC,
  midiAt,
  openStringLabels,
  pitchClassAt,
  positionsForPitchClass,
  positionsInScope,
  type FretPosition,
} from './fretboard';
import { ARPEGGIOS, INTERVALS, SCALES, TRIADS, bassPitchClass, pitchClassesOf } from './harmony';
import { midiToFrequency, mod12, noteButtons, spell } from './notes';
import { levelFromAccuracy } from './placement';
import {
  applyPlacement,
  applyPositionReviews,
  defaultAppData,
  neckStats,
  positionCardId,
  sanitizeAppData,
} from './progress';
import {
  accuracyOf,
  buildTodayQuestions,
  findIntervalTarget,
  gradeFretTap,
  gradePitchClass,
  makeHarmonyQuestion,
  makeEveryQuestion,
  makeFindQuestion,
  makeNameQuestion,
  sessionLength,
} from './quiz';
import { emptyStreak, nextReviewCard, recordPractice, weekDays } from './review';
import { sanitizeSettings } from './settings';
import { loadAppData, saveAppData } from '../storage/persist';

const fullNeck = {
  enabledStrings: [0, 1, 2, 3, 4, 5],
  minFret: 0,
  maxFret: 12,
  noteFilter: 'chromatic' as const,
};

const zero = () => 0;

describe('notes', () => {
  it('wraps semitones into a pitch class', () => {
    expect(mod12(0)).toBe(0);
    expect(mod12(12)).toBe(0);
    expect(mod12(-1)).toBe(11);
    expect(mod12(16)).toBe(4);
  });

  it('spells sharps or flats and hides accidentals in the natural set', () => {
    expect(spell(6, 'sharp')).toBe('F#');
    expect(spell(6, 'flat')).toBe('Gb');
    expect(spell(0, 'flat')).toBe('C');
    expect(noteButtons('naturals', 'sharp').map((button) => button.label)).toEqual([
      'C',
      'D',
      'E',
      'F',
      'G',
      'A',
      'B',
    ]);
    expect(noteButtons('chromatic', 'flat')).toHaveLength(12);
  });

  it('maps MIDI 69 to 440 Hz', () => {
    expect(midiToFrequency(69)).toBeCloseTo(440);
  });
});

describe('fretboard', () => {
  it('uses standard tuning E A D G B E', () => {
    expect(STANDARD_OPEN_PC.map((pc) => spell(pc, 'sharp'))).toEqual(['E', 'A', 'D', 'G', 'B', 'E']);
    expect(openStringLabels()).toEqual(['E', 'A', 'D', 'G', 'B', 'E']);
    expect(openStringLabels('flat')).toEqual(['E', 'A', 'D', 'G', 'B', 'E']);
    expect(STANDARD_OPEN_MIDI).toEqual([40, 45, 50, 55, 59, 64]);
    for (let stringIndex = 0; stringIndex < 6; stringIndex += 1) {
      expect(pitchClassAt({ stringIndex, fret: 0 })).toBe(STANDARD_OPEN_PC[stringIndex]);
      expect(midiAt({ stringIndex, fret: 0 })).toBe(STANDARD_OPEN_MIDI[stringIndex]);
    }
  });

  it('adds the fret to the open string', () => {
    expect(spell(pitchClassAt({ stringIndex: 0, fret: 5 }), 'sharp')).toBe('A');
    expect(spell(pitchClassAt({ stringIndex: 1, fret: 2 }), 'sharp')).toBe('B');
    expect(spell(pitchClassAt({ stringIndex: 3, fret: 1 }), 'sharp')).toBe('G#');
    expect(spell(pitchClassAt({ stringIndex: 3, fret: 1 }), 'flat')).toBe('Ab');
    expect(midiAt({ stringIndex: 0, fret: 12 })).toBe(52);
  });

  it('counts 78 cells on six strings from fret 0 through 12', () => {
    expect(positionsInScope(fullNeck)).toHaveLength(78);
    const stats = neckStats(defaultAppData());
    expect(stats).toEqual({ known: 0, learning: 0, unknown: 78, total: 78 });
  });

  it('finds every C and both octaves of open E', () => {
    const cs = positionsForPitchClass(0, fullNeck).map(key);
    expect(cs).toEqual(['0:8', '1:3', '2:10', '3:5', '4:1', '5:8']);
    const es = positionsForPitchClass(4, fullNeck).map(key);
    expect(es).toEqual(['0:0', '0:12', '1:7', '2:2', '3:9', '4:5', '5:0', '5:12']);
  });

  it('drops accidentals when the natural filter is on', () => {
    const naturals = positionsInScope({ ...fullNeck, noteFilter: 'naturals' });
    expect(naturals.length).toBeLessThan(78);
    expect(naturals.every((position) => ['C', 'D', 'E', 'F', 'G', 'A', 'B'].includes(spell(pitchClassAt(position), 'sharp')))).toBe(
      true,
    );
    expect(positionsForPitchClass(1, { ...fullNeck, noteFilter: 'naturals' })).toEqual([]);
  });
});

describe('harmony', () => {
  it('lists semitone-to-octave intervals, including the tritone', () => {
    expect(INTERVALS.map((interval) => interval.semitones)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]);
    expect(INTERVALS.find((interval) => interval.semitones === 6)?.label).toBe('tritone');
  });

  it('builds triads, inversions, scales, and seventh arpeggios', () => {
    expect(pitchClassesOf(0, TRIADS[0]!.tones)).toEqual([0, 4, 7]);
    expect(pitchClassesOf(0, TRIADS[1]!.tones)).toEqual([0, 3, 7]);
    expect(pitchClassesOf(0, TRIADS[2]!.tones)).toEqual([0, 3, 6]);
    expect(pitchClassesOf(0, TRIADS[3]!.tones)).toEqual([0, 4, 8]);
    expect(spell(bassPitchClass(0, TRIADS[0]!.tones, 0), 'sharp')).toBe('C');
    expect(spell(bassPitchClass(0, TRIADS[0]!.tones, 1), 'sharp')).toBe('E');
    expect(spell(bassPitchClass(0, TRIADS[0]!.tones, 2), 'sharp')).toBe('G');
    expect(SCALES.find((scale) => scale.id === 'major')?.tones).toHaveLength(7);
    expect(SCALES.find((scale) => scale.id === 'blues')?.tones).toEqual([0, 3, 5, 6, 7, 10]);
    expect(ARPEGGIOS.find((arp) => arp.id === 'dom7')?.tones).toEqual([0, 4, 7, 10]);
    expect(ARPEGGIOS.find((arp) => arp.id === 'maj7')?.tones).toEqual([0, 4, 7, 11]);
    expect(ARPEGGIOS.find((arp) => arp.id === 'm7')?.tones).toEqual([0, 3, 7, 10]);
  });

  it('finds a real fret for an octave above low E', () => {
    const target = findIntervalTarget({ stringIndex: 0, fret: 0 }, 12, fullNeck);
    expect(target && midiAt(target) - midiAt({ stringIndex: 0, fret: 0 })).toBe(12);
    expect(target).toEqual({ stringIndex: 2, fret: 2 });
  });
});

describe('note questions', () => {
  it('grades name and find answers', () => {
    const named = makeNameQuestion(fullNeck, zero, { stringIndex: 0, fret: 5 });
    expect(gradePitchClass(named, 9)).toBe(true);
    expect(gradePitchClass(named, 0)).toBe(false);
    const found = makeFindQuestion(fullNeck, zero);
    expect(found.pitchClass).toBe(4);
    expect(gradeFretTap(found, { stringIndex: 0, fret: 0 })).toBe(true);
    expect(gradeFretTap(found, { stringIndex: 0, fret: 12 })).toBe(true);
    expect(gradeFretTap(found, { stringIndex: 0, fret: 1 })).toBe(false);
    const every = makeEveryQuestion(fullNeck, zero, 4);
    expect(every.targets).toHaveLength(8);
  });

  it('shortens a session that only has the open strings', () => {
    const open = scopeForLesson(defaultAppData().settings, lessonsFor('notes')[0]);
    expect(positionsInScope(open)).toHaveLength(6);
    expect(sessionLength('name', open)).toBe(6);
    expect(sessionLength('name', fullNeck)).toBe(10);
    expect(buildTodayQuestions(defaultAppData(), zero, Date.now())).toHaveLength(10);
  });

  it('builds harmony questions from the real pitch set', () => {
    const interval = makeHarmonyQuestion(getLesson('intervals-perfect'), fullNeck, 'sharp', zero, 'intervals');
    expect(interval?.kind).toBe('interval');
    expect(interval?.marks).toHaveLength(2);
    expect(interval?.options.some((option) => option.id === interval.answerId)).toBe(true);

    const triad = makeHarmonyQuestion(getLesson('triads-major-minor'), fullNeck, 'flat', zero, 'triads');
    expect(triad?.kind).toBe('triad');
    expect(new Set(triad?.marks.map((mark) => mark.role)).has('root')).toBe(true);

    const scale = makeHarmonyQuestion(getLesson('scales-blues'), fullNeck, 'sharp', zero, 'scales');
    expect(scale?.kind).toBe('scale');
    expect(['blues', 'minorPent', 'majorPent']).toContain(scale?.answerId);
  });
});

describe('review and placement', () => {
  const position: FretPosition = { stringIndex: 0, fret: 5 };

  it('promotes once per day and marks the position known on the fourth day', () => {
    let data = defaultAppData();
    const answer = (day: number, correct = true) =>
      applyPositionReviews(data, [{ position, correct, elapsedMs: 500 }], new Date(2026, 11, day, 12));

    data = answer(14);
    expect(data.cards[positionCardId(position)]?.box).toBe(2);
    data = answer(14);
    expect(data.cards[positionCardId(position)]?.box).toBe(2);
    expect(data.positions['0:5']?.correct).toBe(2);
    expect(data.positions['0:5']?.mastery).toBe('learning');

    data = answer(15);
    data = answer(16);
    data = answer(17);
    expect(data.cards[positionCardId(position)]?.box).toBe(5);
    expect(data.positions['0:5']?.mastery).toBe('known');
    expect(neckStats(data).known).toBe(1);

    data = answer(18, false);
    expect(data.cards[positionCardId(position)]?.box).toBe(1);
    expect(data.positions['0:5']?.mastery).toBe('learning');
  });

  it('moves a missed card to box 1 immediately', () => {
    const card = nextReviewCard(undefined, false, 1_000, 'interval:m3:0', 'intervals');
    expect(card.box).toBe(1);
    expect(card.dueAt).toBe(1_000);
    const again = nextReviewCard(card, true, 1_000 + 86_400_000, card.id, 'intervals');
    expect(again.box).toBe(2);
  });

  it('counts a streak only across consecutive local days', () => {
    let streak = emptyStreak();
    streak = recordPractice(streak, new Date(2026, 11, 14, 9));
    streak = recordPractice(streak, new Date(2026, 11, 14, 21));
    expect(streak.current).toBe(1);
    streak = recordPractice(streak, new Date(2026, 11, 15, 9));
    expect(streak.current).toBe(2);
    expect(streak.best).toBe(2);
    streak = recordPractice(streak, new Date(2026, 11, 17, 9));
    expect(streak.current).toBe(1);
  });

  it('builds a Monday-first week around 14 Dec 2026', () => {
    const days = weekDays(new Date(2026, 11, 14, 12));
    expect(days.map((day) => day.date)).toEqual([
      '2026-12-14',
      '2026-12-15',
      '2026-12-16',
      '2026-12-17',
      '2026-12-18',
      '2026-12-19',
      '2026-12-20',
    ]);
    expect(days[0]).toMatchObject({ weekday: 'Mo', isToday: true, isFuture: false });
    expect(days[6]?.isFuture).toBe(true);
  });

  it('estimates a level and skips earlier note lessons', () => {
    expect(levelFromAccuracy(0.49)).toBe('intro');
    expect(levelFromAccuracy(0.5)).toBe('elementary');
    expect(levelFromAccuracy(0.7)).toBe('intermediate');
    expect(levelFromAccuracy(0.9)).toBe('advanced');
    const placed = applyPlacement(defaultAppData(), 0.95, new Date(2026, 11, 14));
    expect(placed.placement?.levelLabel).toBe('Comfortable');
    expect(placed.lessons['notes-open']?.skipped).toBe(true);
    expect(placed.lessons['notes-sharp-1-5']?.status).toBe('done');
    expect(placed.lessons['notes-mid']).toBeUndefined();
  });
});

describe('settings and storage', () => {
  it('keeps at least one string and repairs a reversed fret range', () => {
    const settings = sanitizeSettings({ enabledStrings: [], minFret: 9, maxFret: 2, reminderTime: '25:99' });
    expect(settings.enabledStrings).toEqual([0]);
    expect(settings.minFret).toBe(2);
    expect(settings.maxFret).toBe(9);
    expect(settings.reminderTime).toBeNull();
    expect(settings.fretboardTheme).toBe('dark');
    expect(sanitizeSettings({ reminderTime: '20:00', fretboardTheme: 'minimal' }).fretboardTheme).toBe('minimal');
    expect(sanitizeSettings({ fretboardTheme: 'nope' }).fretboardTheme).toBe('dark');
  });

  it('drops corrupt progress instead of crashing', () => {
    expect(sanitizeAppData(null).settings.maxFret).toBe(12);
    expect(sanitizeAppData({ positions: { 'nope': { mastery: 'known' } }, cards: { x: { box: 9 } } }).positions).toEqual({});
    expect(accuracyOf(0, 0)).toBe(0);
    expect(accuracyOf(3, 4)).toBe(0.75);
  });

  it('round-trips versioned local storage', () => {
    const memory = new Map<string, string>();
    const storage = {
      getItem: (key: string) => memory.get(key) ?? null,
      setItem: (key: string, value: string) => {
        memory.set(key, value);
      },
    };
    const saved = applyPlacement(defaultAppData(), 0.8, new Date(2026, 11, 14));
    saveAppData(saved, storage);
    const loaded = loadAppData(storage);
    expect(loaded.placement?.level).toBe('intermediate');
    memory.set('fretboard-trainer-gogogo:v1', '{');
    expect(loadAppData(storage).placement).toBeNull();
  });
});

function key(position: { stringIndex: number; fret: number }): string {
  return `${position.stringIndex}:${position.fret}`;
}
