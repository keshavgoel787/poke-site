import { vi } from 'vitest';
import { track } from './track';

afterEach(() => vi.unstubAllGlobals());

it('sends only the action and optional public entry ID', () => {
  const send = vi.fn();
  vi.stubGlobal('umami', { track: send });
  track('resume-open');
  track('project-open', 'remetra');
  expect(send.mock.calls).toEqual([['resume-open'], ['project-open', { entry: 'remetra' }]]);
});

it('does not interrupt navigation when tracking is blocked', () => {
  expect(() => track('email-click')).not.toThrow();
  vi.stubGlobal('umami', { track: () => { throw new Error('blocked'); } });
  expect(() => track('github-click')).not.toThrow();
});
