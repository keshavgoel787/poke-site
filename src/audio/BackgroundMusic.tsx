import { useEffect, useRef } from 'react';

export const backgroundTrack = {
  title: 'Littleroot Town - Pokémon Omega Ruby & Alpha Sapphire Music Extended HD',
  creator: 'Craig Maywell Vlogs',
  creatorUrl: 'https://www.youtube.com/@NewBrawlgamemusic2',
  sourceUrl: 'https://www.youtube.com/watch?v=zRGCzCn5azI&t=1s',
  audioUrl: 'https://d2y16y8vzs5mvx.cloudfront.net/music/littleroot.mp3',
} as const;

type BackgroundMusicProps = {
  enabled: boolean;
  onPlaybackError?: () => void;
  onPlaying?: () => void;
};

export function BackgroundMusic({ enabled, onPlaybackError, onPlaying }: BackgroundMusicProps) {
  const audioRef = useRef<HTMLAudioElement>(null);

  useEffect(() => {
    const audio = audioRef.current!;
    let request = 0;
    const syncPlayback = async () => {
      const current = ++request;
      if (!enabled || document.hidden) {
        audio.pause();
        return;
      }

      if (!audio.hasAttribute('src')) audio.src = backgroundTrack.audioUrl;
      audio.volume = 0.18;
      try {
        await audio.play();
      } catch {
        if (request === current) onPlaybackError?.();
        return;
      }
      if (request === current) onPlaying?.();
    };

    void syncPlayback();
    document.addEventListener('visibilitychange', syncPlayback);
    return () => {
      request++;
      document.removeEventListener('visibilitychange', syncPlayback);
      audio.pause();
    };
  }, [enabled, onPlaybackError, onPlaying]);

  return <audio ref={audioRef} data-testid="background-music" preload="none" loop aria-hidden="true" />;
}
