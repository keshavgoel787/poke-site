import { useEffect, useState } from 'react';

function localSky(hour: number) {
  if (hour < 5) return { phase: 'night', until: 5 } as const;
  if (hour < 8) return { phase: 'sunrise', until: 8 } as const;
  if (hour < 17) return { phase: 'day', until: 17 } as const;
  if (hour < 20) return { phase: 'sunset', until: 20 } as const;
  return { phase: 'night', until: 24 + 5 } as const;
}

export function useLocalSky() {
  const [sky, setSky] = useState(() => localSky(new Date().getHours()).phase);

  useEffect(() => {
    let timer: number;
    function sync() {
      window.clearTimeout(timer);
      const now = new Date();
      const { phase, until } = localSky(now.getHours());
      setSky(phase);
      // Use wall-clock hours so an overnight daylight saving change still ends at 5am.
      const next = new Date(now).setHours(until, 0, 0, 0);
      timer = window.setTimeout(sync, next - now.getTime());
    }
    sync();
    document.addEventListener('visibilitychange', sync);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener('visibilitychange', sync);
    };
  }, []);

  return sky;
}
