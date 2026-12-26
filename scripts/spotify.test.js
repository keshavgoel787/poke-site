// @vitest-environment node
import { it, expect, vi } from 'vitest';
import { createFeed } from '../server/spotify.js';

const credentials = { clientId: 'id', refreshToken: 'secret', save: vi.fn() };
const track = { id: 'abc', name: 'Test', artists: [{ name: 'Artist' }], private: 'hidden' };
it('rotates credentials, returns only public fields and shares requests', async () => {
  const request = vi.fn()
    .mockResolvedValueOnce(Response.json({ access_token: 'hidden', expires_in: 3600, refresh_token: 'replacement' }))
    .mockResolvedValueOnce(Response.json({ items: [{ track, played_at: '2026-01-01T01:00:00Z' }] }))
    .mockResolvedValueOnce(Response.json({ items: [track] }));
  const feed = createFeed({ ...credentials }, request);
  const [data] = await Promise.all([feed(), feed()]);
  expect(credentials.save).toHaveBeenCalledWith('replacement');
  expect(data.top[0].title).toBe('Test');
  expect(data.recent.artist).toBe('Artist');
  expect(JSON.stringify(data)).not.toContain('hidden');
  await feed();
  expect(request).toHaveBeenCalledTimes(3);
});

it('stops requesting after a quota error', async () => {
  const request = vi.fn().mockResolvedValue(Response.json({ error: { reason: 'QUOTA_EXCEEDED' } }, { status: 429 }));
  const feed = createFeed(credentials, request);
  await expect(feed()).rejects.toThrow('quota');
  await expect(feed()).rejects.toThrow('quota');
  expect(request).toHaveBeenCalledTimes(1);
});
