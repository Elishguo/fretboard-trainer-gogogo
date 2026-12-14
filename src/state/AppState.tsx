import { useRef, useContext, useEffect, useMemo, useState, type ReactNode, createContext } from 'react';
import { preloadMidis } from '../audio/samples';
import { isAudioRunning, unlockAudio } from '../audio/synth';
import type { BeginnerProgress } from '../model/learn';
import {
  applyHarmonyReview,
  applyLessonResult,
  applyPlacement,
  applyPositionReviews,
  resetProgress,
  type AppData,
  type PositionReview,
} from '../model/progress';
import { sanitizeSettings, setFretBound, toggleString, type Settings } from '../model/settings';
import type { SkillId } from '../model/types';
import { midiAt, positionsInScope } from '../model/fretboard';
import { copy } from '../copy';
import { loadAppData, saveAppData } from '../storage/persist';

interface AppStateValue {
  data: AppData;
  now: Date;
  patchSettings: (patch: Partial<Settings>) => void;
  toggleString: (stringIndex: number) => void;
  setFret: (bound: 'min' | 'max', value: number) => void;
  reviewPositions: (reviews: readonly PositionReview[]) => void;
  reviewHarmony: (cardId: string, skill: SkillId, correct: boolean) => void;
  finishLesson: (lessonId: string, accuracy: number) => void;
  savePlacement: (accuracy: number) => void;
  saveBeginner: (beginner: BeginnerProgress) => void;
  clearProgress: () => void;
}

const AppStateContext = createContext<AppStateValue | null>(null);

export function AppStateProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<AppData>(() => loadAppData());
  const [now, setNow] = useState(() => new Date());
  const [audioHint, setAudioHint] = useState(false);
  const hinted = useRef(false);
  const dataRef = useRef(data);
  dataRef.current = data;

  const armAudio = () => {
    unlockAudio();
    const settings = dataRef.current.settings;
    const midis = positionsInScope({
      enabledStrings: settings.enabledStrings,
      minFret: settings.minFret,
      maxFret: settings.maxFret,
      noteFilter: 'chromatic',
    }).map((position) => midiAt(position));
    preloadMidis(midis);
    if (isAudioRunning()) {
      setAudioHint(false);
      return;
    }
    window.setTimeout(() => {
      if (isAudioRunning()) {
        setAudioHint(false);
        return;
      }
      if (hinted.current) return;
      hinted.current = true;
      setAudioHint(true);
    }, 400);
  };

  useEffect(() => {
    saveAppData(data);
  }, [data]);

  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 30_000);
    return () => window.clearInterval(id);
  }, []);

  const value = useMemo<AppStateValue>(
    () => ({
      data,
      now,
      patchSettings: (patch) => {
        setData((prev) => ({ ...prev, settings: sanitizeSettings({ ...prev.settings, ...patch }) }));
      },
      toggleString: (stringIndex) => {
        setData((prev) => ({ ...prev, settings: toggleString(prev.settings, stringIndex) }));
      },
      setFret: (bound, fret) => {
        setData((prev) => ({ ...prev, settings: setFretBound(prev.settings, bound, fret) }));
      },
      reviewPositions: (reviews) => {
        setData((prev) => applyPositionReviews(prev, reviews, new Date()));
      },
      reviewHarmony: (cardId, skill, correct) => {
        setData((prev) => applyHarmonyReview(prev, cardId, skill, correct, new Date()));
      },
      finishLesson: (lessonId, accuracy) => {
        setData((prev) => applyLessonResult(prev, lessonId, accuracy));
      },
      savePlacement: (accuracy) => {
        setData((prev) => applyPlacement(prev, accuracy, new Date()));
      },
      saveBeginner: (beginner) => {
        setData((prev) => ({ ...prev, beginner }));
      },
      clearProgress: () => {
        setData((prev) => resetProgress(prev));
      },
    }),
    [data, now],
  );

  return (
    <AppStateContext.Provider value={value}>
      <div className="app-root" onPointerDown={armAudio} onTouchStart={armAudio}>
        {children}
        {audioHint ? (
          <button type="button" className="audio-hint" onClick={() => setAudioHint(false)}>
            {copy.audio.locked}
          </button>
        ) : null}
      </div>
    </AppStateContext.Provider>
  );
}

export function useApp(): AppStateValue {
  const value = useContext(AppStateContext);
  if (!value) throw new Error('useApp must be used inside AppStateProvider');
  return value;
}
