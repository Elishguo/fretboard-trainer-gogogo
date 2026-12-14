let context: AudioContext | null = null;
let silent: HTMLAudioElement | null = null;
let watching = false;

/** A tiny valid WAV. Playing it inside a tap switches iOS off the silent ringer. */
const SILENT_WAV = 'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQAAAAA=';

function ctor(): (new () => AudioContext) | null {
  if (typeof window === 'undefined') return null;
  const host = window as unknown as {
    AudioContext?: new () => AudioContext;
    webkitAudioContext?: new () => AudioContext;
  };
  return host.AudioContext ?? host.webkitAudioContext ?? null;
}

export function getContext(): AudioContext | null {
  const AudioCtx = ctor();
  if (!AudioCtx) return null;
  if (!context) {
    try {
      context = new AudioCtx();
    } catch {
      return null;
    }
  }
  return context;
}

export function isAudioRunning(): boolean {
  return getContext()?.state === 'running';
}

function publishState(): void {
  if (typeof document === 'undefined') return;
  document.documentElement.dataset.audio = getContext()?.state ?? 'missing';
}

/** Safari 16.4+: play even when the hardware silent switch is on. */
function setPlaybackSession(): void {
  const nav = navigator as Navigator & { audioSession?: { type: string } };
  try {
    if (nav.audioSession) nav.audioSession.type = 'playback';
  } catch {
    // Older browsers have no audio session.
  }
}

/** A real media element started in the gesture is what iOS uses to leave the ringer mix. */
function playSilentUnlock(): void {
  if (typeof Audio === 'undefined') return;
  try {
    if (!silent) {
      silent = new Audio(SILENT_WAV);
      silent.setAttribute('playsinline', '');
      silent.preload = 'auto';
    }
    silent.currentTime = 0;
    void silent.play();
  } catch {
    // Autoplay can still reject. The AudioContext resume is the other half.
  }
}

function watchVisibility(): void {
  if (watching || typeof document === 'undefined') return;
  watching = true;
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState !== 'visible') return;
    const ctx = getContext();
    if (ctx && ctx.state !== 'running') void ctx.resume().then(publishState, publishState);
  });
}

/**
 * Call synchronously from pointerdown or touchstart.
 * Do not await before this: iOS only unlocks audio inside the gesture turn.
 */
export function unlockAudio(): void {
  setPlaybackSession();
  playSilentUnlock();
  watchVisibility();
  const ctx = getContext();
  if (!ctx) {
    publishState();
    return;
  }
  if (ctx.state !== 'running') void ctx.resume().then(publishState, publishState);
  publishState();
}

/** Resume again just before a note starts, including after the sample file loads. */
export async function resumeForPlayback(): Promise<AudioContext | null> {
  const ctx = getContext();
  if (!ctx) return null;
  if (ctx.state !== 'running') {
    try {
      await ctx.resume();
    } catch {
      publishState();
      return ctx;
    }
  }
  publishState();
  return ctx;
}
