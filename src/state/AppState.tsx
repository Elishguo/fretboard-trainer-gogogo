import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { unlockAudio } from '../audio/synth';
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
      <div className="app-root" onPointerDown={() => unlockAudio()}>
        {children}
      </div>
    </AppStateContext.Provider>
  );
}

export function useApp(): AppStateValue {
  const value = useContext(AppStateContext);
  if (!value) throw new Error('useApp must be used inside AppStateProvider');
  return value;
}
