let context: AudioContext | null = null;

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

/** Call from the first tap so iOS Safari lets later notes play. */
export function unlockAudio(): void {
  const ctx = getContext();
  if (ctx && ctx.state === 'suspended') void ctx.resume();
}
