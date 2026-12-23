import { useCallback, useRef, useState } from 'react';
import { track } from '../analytics/track';
import { BackgroundMusic } from './BackgroundMusic';

export function useMusicControl(enabled: boolean, setEnabled: (enabled: boolean) => void) {
  const [status, setStatus] = useState<'ready' | 'waiting' | 'failed'>('ready');
  const requested = useRef(false);
  const [playing, setPlaying] = useState(false);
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

  return {
    audio: (
      <BackgroundMusic
        enabled={enabled && status !== 'failed'}
        onPlaybackError={onPlaybackError}
        onPlaying={onPlaying}
        onAudibleChange={setPlaying}
      />
    ),
    button: (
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
        {active && playing && (
          <span aria-hidden="true" title="Now playing" className="music-bars"><i /><i /><i /></span>
        )}
      </button>
    ),
  };
}
