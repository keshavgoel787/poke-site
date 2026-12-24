import { act, render } from '@testing-library/react';
import { vi } from 'vitest';
import { SeasonalWeather, weatherAt } from './SeasonalWeather';

it('follows local seasons with showers only in spring and summer', () => {
  const seasons = [
    'snow',
    'snow',
    'petals',
    'petals',
    'petals',
    'clouds',
    'clouds',
    'clouds',
    'leaves',
    'leaves',
    'leaves',
    'snow',
  ];
  seasons.forEach((season, month) => {
    expect(weatherAt(new Date(2026, month, 1))).toBe(season);
    expect(weatherAt(new Date(2026, month, 1, 12, 2))).toBe(month >= 2 && month < 8 ? 'rain' : season);
    expect(weatherAt(new Date(2026, month, 1, 12, 4))).toBe('clear');
  });
});

it('updates on resuming and removes the weather when motion is reduced', () => {
  vi.useFakeTimers();
  try {
    vi.setSystemTime(new Date(2026, 6, 1, 12, 4));
    const { container, rerender } = render(<SeasonalWeather sky="day" reducedMotion={false} />);
    expect(container.querySelector('canvas')).toBeNull();
    act(() => vi.advanceTimersByTime(60000));
    expect(container.querySelector('canvas')).toHaveAttribute('data-weather', 'clouds');
    vi.setSystemTime(new Date(2026, 11, 1));
    act(() => {
      document.dispatchEvent(new Event('visibilitychange'));
    });
    expect(container.querySelector('canvas')).toHaveAttribute('data-weather', 'snow');
    rerender(<SeasonalWeather sky="night" reducedMotion />);
    expect(container.querySelector('canvas')).toBeNull();
    expect(vi.getTimerCount()).toBe(0);
  } finally {
    vi.useRealTimers();
  }
});
