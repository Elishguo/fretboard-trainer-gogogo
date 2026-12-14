/**
 * All user-facing English copy. Note names stay letters (C, F#, Bb).
 * Pages, the catalog, and quiz prompts should read strings from here.
 */

export const copy = {
  audio: {
    locked: 'No sound yet. Tap once more, or turn off silent mode.',
  },

  appName: 'Fretboard',
  appShort: 'Fretboard',
  appDescription: 'A personal guitar fretboard trainer. Notes, intervals, triads, scales, and arpeggios — saved on this device.',

  tabs: {
    today: 'Today',
    skills: 'Skills',
    progress: 'Progress',
    settings: 'Settings',
    nav: 'Main',
  },

  greetings: {
    late: 'Still up',
    morning: 'Good morning',
    noon: 'Good afternoon',
    afternoon: 'Good afternoon',
    evening: 'Good evening',
  },

  weekdays: ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'] as const,

  strings: ['6th', '5th', '4th', '3rd', '2nd', '1st'] as const,
  open: 'open',
  fret: (n: number) => `fret ${n}`,
  fretboard: 'Guitar fretboard',

  basics: {
    kicker: 'New to music?',
    homeTitle: 'Read the basics',
    homeBlurb: 'Letters, steps, and where C sits.',
    skill: 'Music basics',
    title: 'Basics',
    pageOf: (page: number, total: number) => `${page} / ${total}`,
    back: 'Back',
    next: 'Next',
    page1: 'Notes & the rule',
    page2: 'Find it on the neck',
    halfSteps: 'E→F and B→C are half steps.',
    opensTitle: 'Open strings',
    opensBody: '1 is the thin string. 6 is the thick one. On the neck, 6 is on the left.',
    ruleTitle: 'One fret = one half step',
    ruleBody: 'E–F and B–C are 1 fret apart. Other neighbours are 2. That finds any note.',
    boardCaption: '0 is open. String 6 is on the left.',
    findTitle: 'Every C',
    findBody: 'Tap a dot to hear it.',
    stripCaption: 'Nut on the left. String 6 on top.',
    gTitle: 'G major',
    gBody: 'Same steps as C, so the 7th is F#.',
    numbers: 'Numbers',
    letters: 'Letters',
    try: 'Try it: Learn the notes',
    solfege: ['Do', 'Re', 'Mi', 'Fa', 'Sol', 'La', 'Ti', 'Do'] as const,
    whole: 'W',
    half: 'H',
  },

  home: {
    brand: 'Fretboard',
    startToday: 'Start today',
    reminderTitle: (time: string) => `It's ${time}`,
    reminderBody: "You haven't practiced yet. One round keeps the streak.",
    placementEyebrow: 'A short check',
    placementTitle: 'Two minutes to see where to start',
    placementBody: 'Twelve questions: name some notes, find others on the neck. Lessons you already know can be skipped.',
    startPlacement: 'Start placement',
    placementChip: (level: string) => `Placement · ${level}`,
    retake: 'Retake',
    todayEyebrow: "Today's practice",
    todayDue: (n: number) => `${n} notes are due for review`,
    todayFresh: 'Keep going from the current lesson',
    todayMeta: (due: number, fresh: number, lesson: string) =>
      `Review ${due} · about ${fresh} new spots\nCurrent lesson: ${lesson}`,
    startSession: "Start today's practice",
    quick: 'Quick start',
    week: 'This week',
    best: (n: number) => `Best ${n}`,
  },

  quickModes: [
    { to: '/quiz/notes/name', title: 'Name the note', text: 'See a fret, pick the name' },
    { to: '/quiz/notes/find', title: 'Find the note', text: 'See a name, tap the board' },
    { to: '/quiz/notes/every', title: 'Find every', text: 'Tap every spot of one note' },
    { to: '/quiz/notes/speed', title: 'Speed round', text: 'How many in 60 seconds' },
  ],

  skillsPage: {
    eyebrow: 'Five skills',
    title: 'What do you want to practice?',
    known: (known: number, total: number) => `${known}/${total} known`,
    lessons: (done: number, total: number) => `${done}/${total} lessons`,
  },

  skillDetail: {
    back: 'Skills',
    free: 'Free practice',
    reviewDue: (n: number) => `Review ${n} due`,
    noDue: 'Nothing is due yet. Missed items show up here later.',
    lessons: 'Lessons',
    start: 'Start lesson',
    skipped: 'Skipped',
    done: 'Done',
    active: 'Started',
    fresh: 'New',
  },

  learn: {
    kicker: 'Start here',
    title: 'Learn the notes',
    blurb: 'A guided first pass for new players. One letter at a time, then a short mixed round.',
    homeBlurb: 'New to the neck? Walk through the letters, hear each spot, then find them yourself.',
    start: 'Learn the notes',
    continue: 'Continue',
    letters: (done: number, total: number) => `${done} of ${total} letters`,
    range: (min: number, max: number) => `Uses frets ${min}–${max} from Settings.`,
    accidentals: 'Include sharps and flats',
    accidentalsDetail: 'Off for the first pass: C D E F G A B. Turn on for C# D# F# G# A#.',
    sharps: 'Sharps and flats',
    frets: (min: number, max: number) => `Frets ${min}–${max}`,
    demoTitle: (name: string) => `This is ${name}`,
    demoCount: (index: number, total: number) => `Spot ${index} of ${total}`,
    replay: 'Replay demo',
    next: 'Next',
    skipDemo: 'Skip',
    tryTitle: (name: string) => `Find every ${name}`,
    tryHint: 'Tap each spot you just saw.',
    check: 'Check',
    tryAgain: 'Try again',
    missing: (n: number) => (n === 1 ? '1 spot still hiding. It is lit now.' : `${n} spots still hiding. They are lit now.`),
    missDetail: 'Have another go whenever you are ready.',
    foundAll: (name: string) => `That's every ${name}`,
    saved: 'Saved to your progress map.',
    nextLetter: 'Next letter',
    notThat: (name: string) => `Not ${name}. Keep looking.`,
    offerTitle: 'Sharps and flats?',
    offerBody: 'The natural letters are done. You can add the five accidentals, or go straight to the mixed round.',
    offerYes: 'Add sharps and flats',
    offerNo: 'Mixed round',
    shuffleTitle: 'Mixed round',
    shuffleBody: 'No demo this time. Name some notes, find others.',
    shuffleStart: 'Start',
    resultTitle: 'Nice work',
    resultBody: (correct: number, total: number, percent: string) => `${correct} of ${total} in the mixed round (${percent}).`,
    resultNext: 'Name the note and Find the note are the next step.',
    nameMode: 'Name the note',
    findMode: 'Find the note',
    empty: 'This fret range has nowhere to put these notes. Widen it in Settings.',
    doneTitle: 'You finished this pass',
    practiceAgain: 'Practice the mixed round again',
  },
  noteModes: [
    { mode: 'name' as const, title: 'Name the note', text: 'A fret lights up. Pick its name.' },
    { mode: 'find' as const, title: 'Find the note', text: 'You get a name. Tap any matching fret.' },
    { mode: 'every' as const, title: 'Find every', text: 'Tap every spot of that note in range.' },
    { mode: 'speed' as const, title: 'Speed round', text: 'Name notes for 60 seconds.' },
  ],

  modes: {
    name: 'Name the note',
    find: 'Find the note',
    every: 'Find every',
    speed: 'Speed round',
    today: "Today's practice",
    notes: 'Notes',
  },

  quiz: {
    end: 'End session',
    soundOn: 'Turn sound off',
    soundOff: 'Turn sound on',
    soundOnShort: 'On',
    soundOffShort: 'Off',
    seconds: (n: number) => `${n}s`,
    emptyTitle: 'Nothing to practice here',
    emptyBody: 'Turn on more strings, or widen the fret range. Naturals-only can leave some frets empty.',
    openSettings: 'Open settings',
    harmonyEmptyTitle: 'This range is too small',
    harmonyEmptyBody: 'Intervals, scales, and chords need more of the neck. Try frets 0–12.',
    nameTitle: 'What note is this?',
    nameHint: 'Pick the name',
    findTitle: (name: string) => `Find ${name}`,
    findHint: 'Any spot in range counts',
    everyTitle: (name: string) => `Find every ${name}`,
    everyHint: (found: number, total: number) => `Found ${found} / ${total}`,
    yes: (name: string) => `Yes · ${name}`,
    its: (name: string) => `It's ${name}`,
    found: (name: string) => `Found ${name}`,
    notThat: (name: string) => `Not ${name}`,
    oneSpot: (label: string) => `One spot is ${label}`,
    allFound: (name: string) => `All found · ${name}`,
    allMarked: (name: string) => `${name} is all marked`,
    noMisses: 'No wrong taps',
    wrongTaps: (n: number) => `${n} wrong taps`,
    reveal: (name: string) => `Here's ${name}`,
    showRest: 'Show the rest',
    right: "That's right",
    lookAgain: 'Look again',
    intervalPrompt: 'What interval is this?',
    intervalDetail: 'Up or down counts as the same interval.',
    setPrompt: (root: string, noun: string) => `Root ${root}. Which ${noun}?`,
    triadDetail: 'Peach dots are the root. Blue dots are the other chord tones.',
    rootDetail: 'Peach dots are the root.',
    inversionPrompt: (root: string, quality: string, bass: string) => `Root ${root}, ${quality}. Lowest note is ${bass}.`,
    inversionDetail: "The inversion follows the lowest note. Lilac dots mark it. Fingerings aren't drawn yet.",
    due: 'Due for review.',
    noun: { triad: 'triad', scale: 'scale', arpeggio: 'arpeggio' } as const,
  },

  results: {
    eyebrow: 'Session done',
    missingTitle: 'No saved session',
    home: 'Home',
    correct: 'Correct',
    avg: 'Avg time',
    weakCount: 'Weak spots',
    weakTitle: 'Shakiest spots',
    none: 'Nothing missed this round.',
    missed: (n: number) => `Missed ${n}`,
    note: 'Missed items go back into the review boxes.',
    again: 'Again',
    progress: 'Progress',
  },

  placement: {
    back: 'Today',
    eyebrow: 'About two minutes',
    title: 'Placement',
    body1: 'Twelve questions on all six strings, frets 0–5. Odd questions name the note. Even questions find it.',
    body2: 'You get a starting point. Lessons that look familiar are marked skipped. You can still open them.',
    start: 'Start',
    doneEyebrow: 'Placement done',
    score: (correct: number, total: number) => `${correct}/${total} correct.`,
    skipped: (names: string) => `Skipping for now: ${names}.`,
    startOpen: 'Start from the open strings.',
    today: "Do today's practice",
    lessons: 'See note lessons',
  },

  levels: {
    intro: { label: 'Starting out', blurb: 'The open strings are the steadiest place to begin.' },
    elementary: { label: 'Elementary', blurb: 'Open strings can wait. Continue with low-fret naturals.' },
    intermediate: { label: 'Intermediate', blurb: 'You can skip the easy natural-note lessons.' },
    advanced: { label: 'Comfortable', blurb: 'Move on to accidentals and higher frets.' },
  },

  progress: {
    eyebrow: 'On the neck',
    known: (known: number, total: number) => `${known}/${total} notes known`,
    lead: (strings: number, min: number, max: number) =>
      `Mint is known. Butter is still learning. Range: ${strings} strings · frets ${min}–${max}.`,
    bar: (pct: number) => `${pct}% known`,
    counts: (learning: number, unknown: number) => `Learning ${learning} · New ${unknown}`,
    legendKnown: 'Known',
    legendLearning: 'Learning',
    legendNew: 'New',
    tap: 'Tap a fret to see how well you know it.',
    skills: 'Skills',
    streak: (n: number) => `${n}-day streak`,
    best: (n: number) => `Best ${n}`,
    boxes: 'Review boxes',
    due: (n: number) => `${n} due`,
    explain: 'A miss goes back to box 1. A correct answer moves up once per day. Four days in a row and it counts as known.',
    box: (n: number) => `Box ${n}`,
    mastery: { known: 'Known', learning: 'Learning', unknown: 'New' } as const,
  },

  settings: {
    eyebrow: 'On this device only',
    title: 'Settings',
    neck: 'Neck',
    neckHelp: 'Keep at least one string. The default is frets 0–12: 78 spots on six strings.',
    minFret: 'Lowest fret',
    maxFret: 'Highest fret',
    less: 'Decrease',
    more: 'Increase',
    notes: 'Note names',
    range: 'Which notes',
    rangeLabel: 'Which notes to ask',
    chromatic: 'All 12 notes',
    naturals: 'Naturals only',
    spelling: 'Accidentals',
    spellingLabel: 'How accidentals are spelled',
    sharp: 'Sharps C#',
    flat: 'Flats Db',
    theme: 'Fretboard look',
    themeHelp: 'Used on every fretboard. Saved on this device.',
    themeLabel: 'Fretboard look',
    themes: {
      dark: { title: 'Dark wood', detail: 'Rosewood' },
      light: { title: 'Light wood', detail: 'Maple' },
      minimal: { title: 'Minimal', detail: 'Flat' },
    },
    hands: 'Hands',
    left: 'Left-handed mirror',
    leftDetail: 'The neck flips, and the low string moves with it.',
    sound: 'Sound',
    soundLabel: 'Play the note after each answer',
    soundDetail: 'The first tap unlocks audio on iPhone.',
    reminder: 'Reminder',
    reminderLabel: 'Daily reminder',
    reminderDetail: "After this time, Today shows a note if you haven't practiced. System notifications aren't hooked up yet.",
    time: 'Time',
    tuning: 'Tuning',
    standard: (names: string) => `Standard · ${names}`,
    tuningLater: 'Other tunings come later. Every note uses standard pitch for now.',
    data: 'Data',
    dataHelp: 'Progress, streaks, and review cards stay in this browser. No account.',
    confirmClear: 'Clear practice data',
    cancel: 'Cancel',
    clear: 'Clear practice data',
    credit:
      'The layout idea follows the open-source project guitar-fretboard-trainer-web. That repo has no license, so none of its code is used here. This app is not affiliated with Fretboard Trainer Pro.',
  },

  music: {
    intervals: {
      m2: 'minor 2nd',
      M2: 'major 2nd',
      m3: 'minor 3rd',
      M3: 'major 3rd',
      P4: 'perfect 4th',
      TT: 'tritone',
      P5: 'perfect 5th',
      m6: 'minor 6th',
      M6: 'major 6th',
      m7: 'minor 7th',
      M7: 'major 7th',
      P8: 'octave',
    },
    inversions: ['Root position', '1st inversion', '2nd inversion'] as const,
    triads: {
      maj: 'Major triad',
      min: 'Minor triad',
      dim: 'Diminished triad',
      aug: 'Augmented triad',
    },
    scales: {
      major: 'Major',
      naturalMinor: 'Natural minor',
      majorPent: 'Major pentatonic',
      minorPent: 'Minor pentatonic',
      blues: 'Blues',
    },
    arpeggios: {
      maj: 'Major arpeggio',
      min: 'Minor arpeggio',
      dom7: 'Dominant 7',
      maj7: 'Major 7',
      m7: 'Minor 7',
    },
  },

  skillInfo: {
    notes: {
      title: 'Notes',
      blurb: 'Name the note you see, or find a named note on the neck.',
    },
    intervals: {
      title: 'Intervals',
      blurb: 'From a semitone up to the octave, including the tritone.',
      limitNote: 'You name the interval between two frets. Ear training is not built yet.',
    },
    triads: {
      title: 'Triads',
      blurb: 'Major, minor, diminished, augmented, and inversions.',
      limitNote: 'Quality questions light the chord tones. Inversions use the lowest note. No fingering diagrams yet.',
    },
    scales: {
      title: 'Scales',
      blurb: 'Major, natural minor, pentatonics, and blues.',
      limitNote: 'You identify the lit scale. Finding every degree is not built yet.',
    },
    arpeggios: {
      title: 'Arpeggios',
      blurb: 'Major, minor, dominant 7, major 7, and minor 7.',
      limitNote: 'You identify the lit arpeggio. Position runs are not built yet.',
    },
  },

  lessons: {
    'notes-open': {
      title: 'Open strings',
      blurb: 'The six open strings are E A D G B E. Learn these first.',
    },
    'notes-nat-1-3': {
      title: 'Naturals, frets 1–3',
      blurb: 'Only C D E F G A B, on frets 1 to 3.',
    },
    'notes-fret5': {
      title: 'The 5th fret',
      blurb: 'At the 5th fret the strings read A D G C E A.',
    },
    'notes-sharp-1-5': {
      title: 'Low frets with accidentals',
      blurb: 'Frets 1 to 5, all twelve note names.',
    },
    'notes-mid': {
      title: 'Frets 5–12',
      blurb: 'The same names show up again on other strings.',
    },
    'notes-full': {
      title: 'The whole neck',
      blurb: 'Frets 0 to 12, all six strings. This is the default progress map.',
    },
    'intervals-perfect': {
      title: 'Perfect intervals',
      blurb: 'Perfect 4th, perfect 5th, and the octave.',
    },
    'intervals-seconds-thirds': {
      title: '2nds and 3rds',
      blurb: 'Minor and major 2nds, minor and major 3rds.',
    },
    'intervals-tritone': {
      title: 'The tritone',
      blurb: 'Six semitones. Also called an augmented 4th or diminished 5th.',
    },
    'intervals-upper': {
      title: '6ths and 7ths',
      blurb: 'Minor and major 6ths, minor and major 7ths.',
    },
    'intervals-all': {
      title: 'Every interval',
      blurb: 'From a semitone through the octave.',
    },
    'triads-major-minor': {
      title: 'Major and minor',
      blurb: 'Tell the major third from the minor third.',
    },
    'triads-dim-aug': {
      title: 'Diminished and augmented',
      blurb: 'Diminished has a diminished 5th. Augmented has an augmented 5th.',
    },
    'triads-inversion': {
      title: 'Inversions',
      blurb: 'Is the lowest note the root, the 3rd, or the 5th?',
    },
    'triads-mix': {
      title: 'Mixed',
      blurb: 'All four qualities, with a few inversions mixed in.',
    },
    'scales-major': {
      title: 'Major',
      blurb: 'Whole, whole, half, whole, whole, whole, half.',
    },
    'scales-minor': {
      title: 'Natural minor',
      blurb: 'Whole, half, whole, whole, half, whole, whole.',
    },
    'scales-pent': {
      title: 'Pentatonic',
      blurb: 'Major pentatonic and minor pentatonic.',
    },
    'scales-blues': {
      title: 'Blues',
      blurb: 'Minor pentatonic, plus the flat 5.',
    },
    'scales-mix': {
      title: 'Mixed scales',
      blurb: 'All five scales together.',
    },
    'arp-triad': {
      title: 'Triad arpeggios',
      blurb: 'Major and minor, one note at a time.',
    },
    'arp-dom7': {
      title: 'Dominant 7',
      blurb: 'A major triad plus a minor 7th.',
    },
    'arp-sevenths': {
      title: 'Major 7 and minor 7',
      blurb: 'Major 7 is a major triad plus a major 7th. Minor 7 is a minor triad plus a minor 7th.',
    },
    'arp-mix': {
      title: 'Mixed arpeggios',
      blurb: 'All five arpeggios together.',
    },
  },
} as const;

export type LessonCopyId = keyof typeof copy.lessons;

export function dayPartLabel(hour: number): string {
  if (hour < 5) return copy.greetings.late;
  if (hour < 12) return copy.greetings.morning;
  if (hour < 17) return copy.greetings.afternoon;
  return copy.greetings.evening;
}

export function streakLabel(days: number): string {
  if (days <= 0) return copy.home.startToday;
  return days === 1 ? '1-day streak' : `${days}-day streak`;
}

export function formatDuration(ms: number): string {
  if (!Number.isFinite(ms) || ms <= 0) return '—';
  const seconds = ms / 1000;
  return seconds < 10 ? `${seconds.toFixed(1)}s` : `${Math.round(seconds)}s`;
}

export function describeSpot(stringLabel: string, fret: number, note: string): string {
  const place = fret === 0 ? copy.open : copy.fret(fret);
  return `${stringLabel} · ${place} · ${note}`;
}
