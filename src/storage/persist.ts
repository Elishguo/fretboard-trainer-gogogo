import { defaultAppData, sanitizeAppData, type AppData } from '../model/progress';

/** Bump the suffix when the saved shape changes, and migrate in `loadAppData`. */
export const STORAGE_KEY = 'fretboard-trainer-gogogo:v1';

export const LAST_SESSION_KEY = 'fretboard-trainer-gogogo:last-session';

export function loadAppData(storage: Pick<Storage, 'getItem'> | null = browserStorage()): AppData {
  if (!storage) return defaultAppData();
  try {
    const raw = storage.getItem(STORAGE_KEY);
    if (!raw) return defaultAppData();
    const parsed = JSON.parse(raw) as unknown;
    const envelope = parsed && typeof parsed === 'object' ? (parsed as { version?: number; data?: unknown }) : null;
    if (!envelope || envelope.version !== 1) return defaultAppData();
    return sanitizeAppData(envelope.data);
  } catch {
    return defaultAppData();
  }
}

export function saveAppData(data: AppData, storage: Pick<Storage, 'setItem'> | null = browserStorage()): void {
  if (!storage) return;
  const envelope = { version: 1 as const, data };
  storage.setItem(STORAGE_KEY, JSON.stringify(envelope));
}

function browserStorage(): Storage | null {
  try {
    if (typeof localStorage === 'undefined') return null;
    return localStorage;
  } catch {
    return null;
  }
}
