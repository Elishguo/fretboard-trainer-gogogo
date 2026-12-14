import type { BoardScope } from './fretboard';
import { ARPEGGIOS, INTERVALS, SCALES, TRIADS } from './harmony';
import type { Settings } from './settings';
import type { NoteFilter, QuizMode, SkillId } from './types';

export interface Lesson {
  id: string;
  skill: SkillId;
  title: string;
  blurb: string;
  mode: QuizMode;
  minFret?: number;
  maxFret?: number;
  noteFilter?: NoteFilter;
  /** Ids drawn from INTERVALS, TRIADS, SCALES, or ARPEGGIOS. */
  pool?: readonly string[];
  /** Triad lessons can mix in bass-note inversion questions. */
  mixInversions?: boolean;
}

export interface SkillInfo {
  id: SkillId;
  title: string;
  blurb: string;
  /** Shown on the skill page. Harmony drills identify sets; shapes come later. */
  limitNote?: string;
}

export const SKILLS: readonly SkillInfo[] = [
  {
    id: 'notes',
    title: '音名',
    blurb: '看见品位就说出音名，或按音名在指板上找到它。',
  },
  {
    id: 'intervals',
    title: '音程',
    blurb: '从半音到八度，包含三全音。',
    limitNote: '现在练习的是：看两个品位，说出音程。听音辨程还没做。',
  },
  {
    id: 'triads',
    title: '三和弦',
    blurb: '大三、小三、减三、增三，以及转位。',
    limitNote: '性质题会把和弦音标在指板上。转位题看最低音，还没有具体按法图。',
  },
  {
    id: 'scales',
    title: '音阶',
    blurb: '大调、自然小调、五声音阶和布鲁斯。',
    limitNote: '现在是辨认亮起来的音阶。逐音找全音阶还没做。',
  },
  {
    id: 'arpeggios',
    title: '琶音',
    blurb: '大三、小三、属七、大七、小七。',
    limitNote: '现在是辨认亮起来的琶音。把位走句还没做。',
  },
];

export const LESSONS: readonly Lesson[] = [
  {
    id: 'notes-open',
    skill: 'notes',
    title: '空弦',
    blurb: '六根空弦是 E、A、D、G、B、E。先把它们认熟。',
    mode: 'name',
    minFret: 0,
    maxFret: 0,
  },
  {
    id: 'notes-nat-1-3',
    skill: 'notes',
    title: '一至三品自然音',
    blurb: '只练 C、D、E、F、G、A、B，范围在 1 到 3 品。',
    mode: 'name',
    minFret: 1,
    maxFret: 3,
    noteFilter: 'naturals',
  },
  {
    id: 'notes-fret5',
    skill: 'notes',
    title: '第五品',
    blurb: '第五品从 6 弦到 1 弦是 A、D、G、C、E、A。',
    mode: 'name',
    minFret: 5,
    maxFret: 5,
  },
  {
    id: 'notes-sharp-1-5',
    skill: 'notes',
    title: '低把位升降号',
    blurb: '1 到 5 品，十二个音名都会出现。',
    mode: 'name',
    minFret: 1,
    maxFret: 5,
    noteFilter: 'chromatic',
  },
  {
    id: 'notes-mid',
    skill: 'notes',
    title: '五至十二品',
    blurb: '把位往上走，同样的音名会在别的弦上再出现。',
    mode: 'name',
    minFret: 5,
    maxFret: 12,
  },
  {
    id: 'notes-full',
    skill: 'notes',
    title: '全指板',
    blurb: '0 到 12 品，六根弦都算。这也是进度图的默认范围。',
    mode: 'name',
    minFret: 0,
    maxFret: 12,
  },
  {
    id: 'intervals-perfect',
    skill: 'intervals',
    title: '纯音程',
    blurb: '纯四度、纯五度、纯八度。',
    mode: 'interval',
    pool: ['P4', 'P5', 'P8'],
  },
  {
    id: 'intervals-seconds-thirds',
    skill: 'intervals',
    title: '二度与三度',
    blurb: '小二、大二、小三、大三。',
    mode: 'interval',
    pool: ['m2', 'M2', 'm3', 'M3'],
  },
  {
    id: 'intervals-tritone',
    skill: 'intervals',
    title: '三全音',
    blurb: '六个半音。叫增四度或减五度，这里统一称三全音。',
    mode: 'interval',
    pool: ['TT', 'P4', 'P5'],
  },
  {
    id: 'intervals-upper',
    skill: 'intervals',
    title: '六度与七度',
    blurb: '小六、大六、小七、大七。',
    mode: 'interval',
    pool: ['m6', 'M6', 'm7', 'M7'],
  },
  {
    id: 'intervals-all',
    skill: 'intervals',
    title: '全部音程',
    blurb: '从半音一直到八度。',
    mode: 'interval',
    pool: INTERVALS.map((item) => item.id),
  },
  {
    id: 'triads-major-minor',
    skill: 'triads',
    title: '大三与小三',
    blurb: '先把大三度和小三度分开。',
    mode: 'triad',
    pool: ['maj', 'min'],
  },
  {
    id: 'triads-dim-aug',
    skill: 'triads',
    title: '减三与增三',
    blurb: '减三和弦含减五度，增三和弦含增五度。',
    mode: 'triad',
    pool: ['dim', 'aug', 'maj', 'min'],
  },
  {
    id: 'triads-inversion',
    skill: 'triads',
    title: '转位',
    blurb: '最低音是根音、三音，还是五音。',
    mode: 'inversion',
    pool: ['maj', 'min', 'dim', 'aug'],
  },
  {
    id: 'triads-mix',
    skill: 'triads',
    title: '混合',
    blurb: '四种性质，中间会夹几道转位。',
    mode: 'triad',
    pool: TRIADS.map((item) => item.id),
    mixInversions: true,
  },
  {
    id: 'scales-major',
    skill: 'scales',
    title: '大调',
    blurb: '全全半，全全全半。',
    mode: 'scale',
    pool: ['major', 'naturalMinor'],
  },
  {
    id: 'scales-minor',
    skill: 'scales',
    title: '自然小调',
    blurb: '全半全全，半全全。',
    mode: 'scale',
    pool: ['naturalMinor', 'major'],
  },
  {
    id: 'scales-pent',
    skill: 'scales',
    title: '五声音阶',
    blurb: '大调五声，和小调五声。',
    mode: 'scale',
    pool: ['majorPent', 'minorPent'],
  },
  {
    id: 'scales-blues',
    skill: 'scales',
    title: '布鲁斯',
    blurb: '小调五声，再加上降五音。',
    mode: 'scale',
    pool: ['blues', 'minorPent', 'majorPent'],
  },
  {
    id: 'scales-mix',
    skill: 'scales',
    title: '混合辨认',
    blurb: '五种音阶放在一起。',
    mode: 'scale',
    pool: SCALES.map((item) => item.id),
  },
  {
    id: 'arp-triad',
    skill: 'arpeggios',
    title: '三音琶音',
    blurb: '大三与小三，一个音一个音地看。',
    mode: 'arpeggio',
    pool: ['maj', 'min'],
  },
  {
    id: 'arp-dom7',
    skill: 'arpeggios',
    title: '属七',
    blurb: '大三和弦，再加一个小七度。',
    mode: 'arpeggio',
    pool: ['dom7', 'maj7', 'm7'],
  },
  {
    id: 'arp-sevenths',
    skill: 'arpeggios',
    title: '大七与小七',
    blurb: '大七是大三加大七度，小七是小三加小七度。',
    mode: 'arpeggio',
    pool: ['maj7', 'm7', 'dom7'],
  },
  {
    id: 'arp-mix',
    skill: 'arpeggios',
    title: '混合',
    blurb: '五种琶音放在一起。',
    mode: 'arpeggio',
    pool: ARPEGGIOS.map((item) => item.id),
  },
];

export function lessonsFor(skill: SkillId): Lesson[] {
  return LESSONS.filter((lesson) => lesson.skill === skill);
}

export function getLesson(id: string | null | undefined): Lesson | undefined {
  if (!id) return undefined;
  return LESSONS.find((lesson) => lesson.id === id);
}

export function getSkill(id: string | undefined): SkillInfo | undefined {
  return SKILLS.find((skill) => skill.id === id);
}

export function defaultMode(skill: SkillId): QuizMode {
  switch (skill) {
    case 'notes':
      return 'name';
    case 'intervals':
      return 'interval';
    case 'triads':
      return 'triad';
    case 'scales':
      return 'scale';
    case 'arpeggios':
      return 'arpeggio';
  }
}

/**
 * A lesson narrows the settings window. It never reaches outside the frets
 * and strings the learner turned on in Settings.
 */
export function scopeForLesson(settings: Settings, lesson?: Lesson): BoardScope {
  let minFret = settings.minFret;
  let maxFret = settings.maxFret;
  if (lesson?.minFret !== undefined) minFret = Math.max(minFret, lesson.minFret);
  if (lesson?.maxFret !== undefined) maxFret = Math.min(maxFret, lesson.maxFret);
  if (minFret > maxFret) {
    minFret = settings.minFret;
    maxFret = settings.maxFret;
  }
  return {
    enabledStrings: settings.enabledStrings,
    minFret,
    maxFret,
    noteFilter: lesson?.noteFilter ?? settings.noteFilter,
  };
}

export function neckScope(settings: Settings): BoardScope {
  return {
    enabledStrings: settings.enabledStrings,
    minFret: settings.minFret,
    maxFret: settings.maxFret,
    noteFilter: 'chromatic',
  };
}
