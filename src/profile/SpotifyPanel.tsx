import { useEffect, useState } from 'react';

type Song = { id: string; title: string; artist: string; image?: string };
type Feed = { current?: Song | null; recent: (Song & { playedAt: number }) | null; top: Song[] };

function timeAgo(date: number) {
  const minutes = Math.floor((Date.now() - date) / 60000);
  if (minutes < 1) return 'Just now';
  if (minutes < 60) return minutes + ' min ago';
  if (minutes < 1440) return Math.floor(minutes / 60) + ' hr ago';
  return new Date(date).toLocaleDateString();
}

function Track({ song }: { song: Song }) {
  return (
    <a href={'https://open.spotify.com/track/' + song.id} target="_blank" rel="noopener noreferrer">
      {song.image && <img src={song.image} alt="" referrerPolicy="no-referrer" />}
      <div><strong>{song.title}</strong><br />{song.artist}</div>
      <span aria-hidden="true">↗</span>
    </a>
  );
}

export function SpotifyPanel() {
  const [feed, setFeed] = useState<Feed>();
  const [configured, setConfigured] = useState(true);
  const [message, setMessage] = useState('Loading Spotify…');
  useEffect(() => {
    const controller = new AbortController();
    let timer: number;
    async function update() {
      try {
        const response = await fetch('/api/spotify', { signal: controller.signal });
        const data = await response.json();
        if (data.configured === false) {
          setConfigured(false);
          return;
        }
        if (!response.ok || !Array.isArray(data.top)) {
          setMessage(data.error === 'reconnect' ? 'Spotify needs to be reconnected.' : 'Spotify is unavailable right now.');
          return;
        }
        setFeed(data);
        setMessage('');
        timer = window.setTimeout(update, 15000);
      } catch {
        if (!controller.signal.aborted) setMessage('Couldn’t update Spotify. Reopen Music to try again.');
      }
    }
    void update();
    return () => {
      controller.abort();
      window.clearTimeout(timer);
    };
  }, []);

  if (!configured) return (
    <div className="album__details">
      <h3>Favorite genres</h3>
      <ol><li>House</li><li>R&amp;B</li></ol>
    </div>
  );
  return (
    <div className="album__details spotify">
      <div className="spotify__brand"><img src="/Primary_Logo_Black_RGB.svg" alt="" />Spotify</div>
      {message && <p role="status">{message}</p>}
      {feed && <>
        {feed.current ? <>
          <h3>Now playing</h3>
          <Track song={feed.current} />
        </> : <>
          <h3>Recently played {feed.recent && <small>{timeAgo(feed.recent.playedAt)}</small>}</h3>
          {feed.recent ? <Track song={feed.recent} /> : <p>No recent tracks.</p>}
        </>}
        <h3>On repeat <small>Last 4 weeks</small></h3>
        {feed.top.length ? (
          <ol>{feed.top.map(song => <li key={song.id}><Track song={song} /></li>)}</ol>
        ) : <p>No top tracks yet.</p>}
      </>}
    </div>
  );
}
