import { useCallback, useRef, useState } from 'react';
import { track } from '../analytics/track';
import { BackgroundMusic } from './BackgroundMusic';

type MusicControlProps = {
  enabled: boolean;
  setEnabled: (enabled: boolean) => void;
};

export function MusicControl({ enabled, setEnabled }: MusicControlProps) {
  const [status, setStatus] = useState<'ready' | 'waiting' | 'failed'>('ready');
  const requested = useRef(false);
  const active = enabled && status === 'ready';
  const onPlaying = useCallback(() => {
    setStatus('ready');
    if (requested.current) track('music-play');
    requested.current = false;
  }, []);
  const onPlaybackError = useCallback((waitingForClick: boolean) => {
    requested.current = false;
    setStatus(waitingForClick ? 'waiting' : 'failed');
  }, []);

  return (
    <div className="music-control">
      <BackgroundMusic enabled={enabled && status !== 'failed'} onPlaybackError={onPlaybackError} onPlaying={onPlaying} />
      <button
        type="button"
        aria-label={active ? 'Pause background music' : 'Play background music'}
        aria-pressed={active}
        onClick={() => {
          requested.current = !active;
          setStatus('ready');
          setEnabled(!active);
        }}
      >
        <span aria-hidden="true">{active ? 'Ⅱ' : '▶'}</span>
        Music
      </button>
    </div>
  );
}
