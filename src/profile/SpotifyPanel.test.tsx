import { act, render, screen } from '@testing-library/react';
import { vi, it, expect } from 'vitest';
import { SpotifyPanel } from './SpotifyPanel';

it('switches between history and live playback every 15 seconds', async () => {
  vi.useFakeTimers();
  const recent = { id: 'a', title: 'Prior', artist: 'Artist', playedAt: Date.now() };
  const current = { ...recent, title: 'Live song', id: 'b' };
  vi.stubGlobal('fetch', vi.fn()
    .mockResolvedValueOnce(Response.json({ recent, top: [] }))
    .mockResolvedValueOnce(Response.json({ recent, current, top: [] }))
    .mockResolvedValueOnce(Response.json({ recent, current: null, top: [] })));
  try {
    await act(async () => { render(<SpotifyPanel />); });
    expect(screen.getByText('Prior')).toBeVisible();
    await act(() => vi.advanceTimersByTimeAsync(15000));
    expect(screen.getByText('Now playing')).toBeVisible();
    expect(screen.getByText('Live song')).toBeVisible();
    expect(screen.queryByText('Prior')).toBeNull();
    await act(() => vi.advanceTimersByTimeAsync(15000));
    expect(screen.getByText('Prior')).toBeVisible();
  } finally {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  }
});
