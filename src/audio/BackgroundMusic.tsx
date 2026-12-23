import { useEffect, useRef } from 'react';

export const backgroundTrack = {
  title: 'Littleroot Town - Pokémon Omega Ruby & Alpha Sapphire Music Extended HD',
  creator: 'Craig Maywell Vlogs',
  creatorUrl: 'https://www.youtube.com/@NewBrawlgamemusic2',
  sourceUrl: 'https://www.youtube.com/watch?v=zRGCzCn5azI&t=1s',
  audioUrl: 'https://d2y16y8vzs5mvx.cloudfront.net/music/littleroot.mp3',
  loopUrl: '/audio/littleroot-loop.mp3',
} as const;

type BackgroundMusicProps = {
  enabled: boolean;
  onPlaybackError?: (waitingForClick: boolean) => void;
  onPlaying?: () => void;
  onAudibleChange?: (playing: boolean) => void;
};

export function BackgroundMusic({ enabled, onPlaybackError, onPlaying, onAudibleChange }: BackgroundMusicProps) {
  const audioRef = useRef<HTMLAudioElement>(null);
  const initialAutoplay = useRef(enabled);
  const sourcesExhausted = useRef(false);

  useEffect(() => {
    const audio = audioRef.current!;
    let request = 0;
    let waitingForClick = false;
    const tryOriginal = () => {
      if (!enabled || audio.getAttribute('src') !== backgroundTrack.loopUrl) return false;
      audio.src = backgroundTrack.audioUrl;
      void syncPlayback();
      return true;
    };
    const handleMediaError = () => {
      if (!enabled || tryOriginal()) return;
      sourcesExhausted.current = true;
      request++;
      onPlaybackError?.(false);
    };
    const retryOnClick = () => {
      waitingForClick = false;
      // Call play inside the gesture, before navigation or other click handlers.
      void syncPlayback();
    };
    const syncPlayback = async () => {
      const current = ++request;
      if (!enabled || document.hidden) {
        audio.pause();
        return;
      }

      if (waitingForClick) return;
      if (!audio.hasAttribute('src') || sourcesExhausted.current) {
        sourcesExhausted.current = false;
        audio.src = backgroundTrack.loopUrl;
      }
      audio.volume = 0.18;
      try {
        await audio.play();
      } catch (error) {
        if (request !== current) return;
        if (error instanceof DOMException && error.name === 'NotSupportedError') {
          handleMediaError();
          return;
        }
        waitingForClick = initialAutoplay.current && error instanceof DOMException && error.name === 'NotAllowedError';
        initialAutoplay.current = false;
        if (waitingForClick) {
          document.addEventListener('click', retryOnClick, { capture: true, once: true });
        }
        onPlaybackError?.(waitingForClick);
        return;
      }
      if (request === current) {
        initialAutoplay.current = false;
        onPlaying?.();
      }
    };

    audio.addEventListener('error', handleMediaError);
    void syncPlayback();
    document.addEventListener('visibilitychange', syncPlayback);
    return () => {
      request++;
      audio.removeEventListener('error', handleMediaError);
      document.removeEventListener('click', retryOnClick, true);
      document.removeEventListener('visibilitychange', syncPlayback);
      audio.pause();
    };
  }, [enabled, onPlaybackError, onPlaying]);

  const quiet = () => onAudibleChange?.(false);
  return (
    <audio ref={audioRef} data-testid="background-music" preload="none" loop aria-hidden="true"
      onPlaying={() => onAudibleChange?.(true)} onPause={quiet} onWaiting={quiet}
      onError={quiet} onEmptied={quiet} />
  );
}
