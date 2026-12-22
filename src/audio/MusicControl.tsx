import { useCallback, useRef, useState } from 'react';
import { track } from '../analytics/track';
import { BackgroundMusic } from './BackgroundMusic';

type MusicControlProps = {
  enabled: boolean;
  setEnabled: (enabled: boolean) => void;
};

export function MusicControl({ enabled, setEnabled }: MusicControlProps) {
  const [blocked, setBlocked] = useState(false);
  const requested = useRef(false);
  const active = enabled && !blocked;
  const onPlaying = useCallback(() => {
    if (requested.current) track('music-play');
    requested.current = false;
  }, []);
  const onPlaybackError = useCallback(() => {
    requested.current = false;
    setBlocked(true);
  }, []);

  return (
    <div className="music-control">
      <BackgroundMusic enabled={active} onPlaybackError={onPlaybackError} onPlaying={onPlaying} />
      <button
        type="button"
        aria-label={active ? 'Pause background music' : 'Play background music'}
        aria-pressed={active}
        onClick={() => {
          requested.current = !active;
          setBlocked(false);
          setEnabled(!active);
        }}
      >
        <span aria-hidden="true">{active ? 'Ⅱ' : '▶'}</span>
        Music
      </button>
    </div>
  );
}
