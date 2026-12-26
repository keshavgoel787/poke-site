// @vitest-environment node
import { it, expect, vi } from 'vitest';
import { createFeed } from '../server/spotify.js';

const credentials = { clientId: 'id', refreshToken: 'secret', save: vi.fn() };
const track = { id: 'abc', name: 'Test', artists: [{ name: 'Artist' }], private: 'hidden' };
it('rotates credentials, returns only public fields and shares requests', async () => {
  const request = vi.fn()
    .mockResolvedValueOnce(Response.json({ access_token: 'hidden', expires_in: 3600, refresh_token: 'replacement' }))
    .mockResolvedValueOnce(new Response(null, { status: 204 }))
    .mockResolvedValueOnce(Response.json({ items: [{ track, played_at: '2026-01-01T01:00:00Z' }] }))
    .mockResolvedValueOnce(Response.json({ items: [track] }));
  const feed = createFeed({ ...credentials }, request);
  const [data] = await Promise.all([feed(), feed()]);
  expect(credentials.save).toHaveBeenCalledWith('replacement');
  expect(data.top[0].title).toBe('Test');
  expect(data.recent.artist).toBe('Artist');
  expect(JSON.stringify(data)).not.toContain('hidden');
  await feed();
  expect(request).toHaveBeenCalledTimes(4);
});

it('updates playback within the next poll and returns to history when paused', async () => {
  vi.useFakeTimers();
  try {
    let playing = true;
    const feed = createFeed(credentials, async url => {
      if (url.endsWith('/api/token')) return Response.json({ access_token: 'access', expires_in: 3600 });
      if (url.endsWith('/me/player/currently-playing')) return Response.json({
        is_playing: playing, currently_playing_type: 'track', item: track,
      });
      if (url.includes('recently-played')) return Response.json({ items: [{ track: { ...track, id: 'prior' }, played_at: '2026-01-01T01:00:00Z' }] });
      return Response.json({ items: [track] });
    });
    expect((await feed()).current?.id).toBe('abc');
    playing = false;
    vi.advanceTimersByTime(15000);
    expect(await feed()).toMatchObject({ current: null, recent: { id: 'prior' } });
  } finally {
    vi.useRealTimers();
  }
});

it('keeps recently played available with an older Spotify grant', async () => {
  const feed = createFeed(credentials, async url => {
    if (url.endsWith('/api/token')) return Response.json({ access_token: 'access', expires_in: 3600 });
    if (url.endsWith('/currently-playing')) return Response.json({}, { status: 403 });
    if (url.includes('recently-played')) return Response.json({ items: [{ track, played_at: '2026-01-01T01:00:00Z' }] });
    return Response.json({ items: [track] });
  });
  expect(await feed()).toMatchObject({ current: null, recent: { id: 'abc' }, top: [{ id: 'abc' }] });
});

it('stops requesting after a quota error', async () => {
  const request = vi.fn().mockResolvedValue(Response.json({ error: { reason: 'QUOTA_EXCEEDED' } }, { status: 429 }));
  const feed = createFeed(credentials, request);
  await expect(feed()).rejects.toThrow('quota');
  await expect(feed()).rejects.toThrow('quota');
  expect(request).toHaveBeenCalledTimes(1);
});
