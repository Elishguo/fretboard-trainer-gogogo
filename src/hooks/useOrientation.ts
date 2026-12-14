import { useEffect, useState } from 'react';
import type { BoardOrientation } from '../components/fretboardLayout';

/** A short, wide window gets a horizontal neck. A phone held upright stays vertical. */
export function useOrientation(): BoardOrientation {
  const [orientation, setOrientation] = useState<BoardOrientation>(() => current());

  useEffect(() => {
    const apply = () => setOrientation(current());
    apply();
    window.addEventListener('resize', apply);
    const media = window.matchMedia('(orientation: landscape)');
    media.addEventListener('change', apply);
    return () => {
      window.removeEventListener('resize', apply);
      media.removeEventListener('change', apply);
    };
  }, []);

  return orientation;
}

function current(): BoardOrientation {
  if (typeof window === 'undefined') return 'portrait';
  return window.innerWidth > window.innerHeight && window.innerHeight <= 640 ? 'landscape' : 'portrait';
}
