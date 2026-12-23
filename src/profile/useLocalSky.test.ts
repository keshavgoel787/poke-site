import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, vi } from 'vitest';
import { useLocalSky } from './useLocalSky';

beforeEach(() => { vi.useFakeTimers(); });
afterEach(() => { vi.useRealTimers(); });

it.each([
  [5, 'night', 'sunrise'],
  [8, 'sunrise', 'day'],
  [17, 'day', 'sunset'],
  [20, 'sunset', 'night'],
] as const)('updates an open page exactly at local hour %i', (hour, before, after) => {
  vi.setSystemTime(new Date(2026, 11, 23, hour, 0, -1));
  const { result } = renderHook(useLocalSky);
  expect(result.current).toBe(before);
  act(() => { vi.advanceTimersByTime(1000); });
  expect(result.current).toBe(after);
});

it('keeps the night sky past midnight and stops scheduling on unmount', () => {
  vi.setSystemTime(new Date(2026, 11, 23, 23));
  const { result, unmount } = renderHook(useLocalSky);
  act(() => { vi.advanceTimersByTime(3600000); });
  expect(result.current).toBe('night');
  act(() => { vi.advanceTimersByTime(5 * 3600000); });
  expect(result.current).toBe('sunrise');
  unmount();
  document.dispatchEvent(new Event('visibilitychange'));
  expect(vi.getTimerCount()).toBe(0);
});

it('resyncs when a sleeping tab returns and schedules the next local change', () => {
  vi.setSystemTime(new Date(2026, 11, 23, 22));
  const { result } = renderHook(useLocalSky);
  expect(result.current).toBe('night');
  vi.setSystemTime(new Date(2026, 11, 24, 9));
  act(() => { document.dispatchEvent(new Event('visibilitychange')); });
  expect(result.current).toBe('day');
  expect(vi.getTimerCount()).toBe(1);
  act(() => { vi.advanceTimersByTime(8 * 3600000); });
  expect(result.current).toBe('sunset');
});
