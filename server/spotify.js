function summarize(track) {
  if (!track?.id || !/^[a-zA-Z0-9]+$/.test(track.id)) return null;
  const image = track.album?.images?.find(i => i.width >= 160 && i.width <= 400)
    ?? track.album?.images?.[0];
  return {
    id: track.id,
    title: track.name,
    artist: track.artists.map(a => a.name).join(', '),
    image: image?.url.startsWith('https://i.scdn.co/') ? image.url : undefined,
  };
}

export function createFeed({ clientId, refreshToken, read, save }, request = fetch) {
  let access, recent, top, pending, blocked;
  let current = null, nextPlayback = 0;
  let expires = 0, nextRecent = 0, nextTop = 0, retryAt = 0;

  async function get(url, options) {
    const response = await request(url, { ...options, signal: AbortSignal.timeout(7000), redirect: 'error' });
    if (response.status === 204 && url.endsWith('/currently-playing')) return null;
    const data = await response.json().catch(() => null);
    if (response.status === 429) {
      if ((data?.error?.reason ?? data?.reason) === 'QUOTA_EXCEEDED') {
        blocked = 'quota';
        throw new Error(blocked);
      }
      retryAt = Date.now() + (Number(response.headers.get('retry-after')) || 60) * 1000;
      throw new Error('limited');
    }
    if (response.status === 403) throw new Error('forbidden');
    if (response.status === 401) expires = 0;
    if (data?.error === 'invalid_grant') throw new Error('reconnect');
    if (!response.ok || !data) throw new Error('unavailable');
    return data;
  }

  async function load() {
    if (blocked) throw new Error(blocked);
    if (Date.now() < retryAt) throw new Error('limited');
    if (Date.now() < nextPlayback && Date.now() < nextTop && (current || Date.now() < nextRecent)) {
      return { current, recent, top };
    }
    if (Date.now() >= expires) {
      if (read) refreshToken = await read();
      if (!clientId || !refreshToken) throw new Error('reconnect');
      const token = await get('https://accounts.spotify.com/api/token', {
        method: 'POST',
        body: new URLSearchParams({
          grant_type: 'refresh_token', client_id: clientId, refresh_token: refreshToken,
        }),
      });
      if (token.refresh_token && token.refresh_token !== refreshToken) {
        await save(token.refresh_token);
        refreshToken = token.refresh_token;
      }
      access = token.access_token;
      expires = Date.now() + (token.expires_in - 60) * 1000;
    }
    const me = path => get('https://api.spotify.com/v1/me/' + path, {
      headers: { Authorization: 'Bearer ' + access },
    });
    if (Date.now() >= nextPlayback) {
      try {
        const playback = await me('player/currently-playing');
        current = playback?.is_playing && playback.currently_playing_type === 'track'
          ? summarize(playback.item) : null;
        nextPlayback = Date.now() + 15_000;
      } catch (error) {
        if (error.message !== 'forbidden') throw error;
        // Older grants can still read history until the owner reconnects.
        current = null;
        nextPlayback = expires;
      }
      if (current) {
        recent = null;
        nextRecent = 0;
      }
    }
    if (!current && Date.now() >= nextRecent) {
      const { items } = await me('player/recently-played?limit=1');
      const song = summarize(items[0]?.track);
      recent = song && { ...song, playedAt: Date.parse(items[0].played_at) };
      nextRecent = Date.now() + 60_000;
    }
    if (Date.now() >= nextTop) {
      const { items } = await me('top/tracks?time_range=short_term&limit=5');
      top = items.map(summarize).filter(Boolean);
      nextTop = Date.now() + 3600_000;
    }
    return { current, recent, top };
  }
  return () => pending ??= load().finally(() => { pending = undefined; });
}

export function musicHandler(feed) {
  return async (req, res) => {
    res.setHeader('Content-Type', 'application/json');
    res.setHeader('Cache-Control', 'no-store');
    if (req.method !== 'GET') return res.writeHead(405).end('{}');
    try {
      const data = await feed();
      res.end(JSON.stringify(data));
    } catch (error) {
      const code = ['quota', 'limited', 'reconnect', 'forbidden'].includes(error.message)
        ? error.message : 'unavailable';
      console.warn('Spotify:', code);
      res.writeHead(503).end(JSON.stringify({ error: code }));
    }
  };
}
