import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, vi } from 'vitest';
import { BackgroundMusic, backgroundTrack } from './BackgroundMusic';

const play = vi.fn(() => Promise.resolve());
const pause = vi.fn();

beforeEach(() => {
  play.mockClear();
  pause.mockClear();
  vi.spyOn(HTMLMediaElement.prototype, 'play').mockImplementation(play);
  vi.spyOn(HTMLMediaElement.prototype, 'pause').mockImplementation(pause);
  Object.defineProperty(document, 'hidden', { configurable: true, value: false });
});

it('renders the credited CloudFront track as a looping background audio element', () => {
  render(<BackgroundMusic enabled={false} />);

  const audio = screen.getByTestId('background-music');
  expect(audio).not.toHaveAttribute('src');
  expect(audio).toHaveAttribute('loop');
  expect(audio).toHaveAttribute('preload', 'none');
});

it('plays only while sound is enabled and the page is visible', () => {
  const { rerender } = render(<BackgroundMusic enabled={false} />);

  expect(play).not.toHaveBeenCalled();
  expect(pause).toHaveBeenCalled();

  rerender(<BackgroundMusic enabled />);
  expect(screen.getByTestId('background-music')).toHaveAttribute('src', backgroundTrack.audioUrl);
  expect(play).toHaveBeenCalledTimes(1);

  Object.defineProperty(document, 'hidden', { configurable: true, value: true });
  fireEvent(document, new Event('visibilitychange'));
  expect(pause).toHaveBeenCalledTimes(3);

  Object.defineProperty(document, 'hidden', { configurable: true, value: false });
  fireEvent(document, new Event('visibilitychange'));
  expect(play).toHaveBeenCalledTimes(2);
});

it('removes the pending first-click retry when the player unmounts', async () => {
  play.mockRejectedValueOnce(new DOMException('Blocked', 'NotAllowedError'));
  const blocked = vi.fn();
  const { unmount } = render(<BackgroundMusic enabled onPlaybackError={blocked} />);

  await waitFor(() => expect(blocked).toHaveBeenCalledWith(true));
  unmount();
  fireEvent.click(document.body);
  expect(play).toHaveBeenCalledOnce();
});

it('does not retry media failures on unrelated clicks', async () => {
  const fail = vi.fn();
  play.mockRejectedValueOnce(new DOMException('Unsupported audio', 'NotSupportedError'));
  render(<BackgroundMusic enabled onPlaybackError={fail} />);
  await waitFor(() => expect(fail).toHaveBeenCalledWith(false));
  fireEvent.click(document.body);
  expect(play).toHaveBeenCalledOnce();
});

it('ignores stale playback errors after a newer request', async () => {
  let reject!: (reason: Error) => void;
  play.mockImplementationOnce(() => new Promise<void>((_, fail) => { reject = fail; }));
  const fail = vi.fn();
  const {rerender} = render(<BackgroundMusic enabled onPlaybackError={fail} />);
  rerender(<BackgroundMusic enabled={false} onPlaybackError={fail} />);
  rerender(<BackgroundMusic enabled onPlaybackError={fail} />);
  reject(new Error('stale'));
  await Promise.resolve();
  expect(fail).not.toHaveBeenCalled();
});
