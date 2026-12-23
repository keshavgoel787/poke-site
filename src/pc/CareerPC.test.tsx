import { act, fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import { beforeEach, vi } from 'vitest';
import { CareerPC } from './CareerPC';

function installWorkingAudioContext() {
  const oscillator = {
    type: 'sine',
    frequency: { setValueAtTime: vi.fn() },
    connect: vi.fn(),
    start: vi.fn(),
    stop: vi.fn(),
    addEventListener: vi.fn(),
  };
  const gain = {
    gain: {
      setValueAtTime: vi.fn(),
      exponentialRampToValueAtTime: vi.fn(),
    },
    connect: vi.fn(),
  };
  const context = {
    currentTime: 4,
    destination: {},
    state: 'running',
    createOscillator: vi.fn(() => oscillator),
    createGain: vi.fn(() => gain),
    resume: vi.fn(() => Promise.resolve()),
    close: vi.fn(() => Promise.resolve()),
  };
  const AudioContext = vi.fn(function AudioContext() {
    return context;
  });

  vi.stubGlobal('AudioContext', AudioContext);

  return { AudioContext, context, gain, oscillator };
}

function LocationProbe() {
  const location = useLocation();

  return <span data-testid="current-route">{location.pathname}</span>;
}

function HistoryBack() {
  const navigate = useNavigate();

  return <button onClick={() => navigate(-1)}>Back in history</button>;
}

function HistoryForward() {
  const navigate = useNavigate();

  return <button onClick={() => navigate(1)}>Forward in history</button>;
}

function NavigateToProjects() {
  const navigate = useNavigate();

  return <button onClick={() => navigate('/pokemon/projects')}>Navigate to projects</button>;
}

function renderCareerPC(path: string, priorPath?: string, nextPath?: string) {
  const entries = [priorPath, path, nextPath].filter(
    (entry): entry is string => entry !== undefined,
  );
  const initialIndex = priorPath ? 1 : 0;

  return render(
    <MemoryRouter initialEntries={entries} initialIndex={initialIndex}>
      <Routes>
        <Route
          path="/pokemon/:tab/:entryId?"
          element={
            <>
              <CareerPC />
              <LocationProbe />
              <HistoryBack />
              <HistoryForward />
              <NavigateToProjects />
            </>
          }
        />
        <Route path="/before-pc" element={<LocationProbe />} />
      </Routes>
    </MemoryRouter>,
  );
}

describe('CareerPC', () => {
  beforeEach(() => {
    const values = new Map<string, string>();
    vi.spyOn(HTMLMediaElement.prototype, 'play').mockReset().mockResolvedValue();
    vi.spyOn(HTMLMediaElement.prototype, 'pause').mockClear().mockImplementation(() => undefined);
    vi.stubGlobal('localStorage', {
      getItem: (key: string) => values.get(key) ?? null,
      setItem: (key: string, value: string) => values.set(key, value),
    });
  });

  it('shows only the two published roster tabs and current experience party', () => {
    renderCareerPC('/pokemon/experience/amazon');

    expect(screen.getByRole('navigation', { name: 'Pokémon roster' })).toHaveClass(
      'career-pc__roster-nav',
    );
    expect(screen.getAllByRole('tab', { hidden: true })).toHaveLength(2);
    expect(screen.queryByRole('tab', { name: 'Interests', hidden: true })).not.toBeInTheDocument();
    expect(screen.getByRole('tab', { name: 'Experience', hidden: true })).toHaveAttribute(
      'aria-selected',
      'true',
    );
    expect(
      screen.getByRole('button', { name: 'DraftKings', hidden: true }),
    ).toBeVisible();
    expect(screen.queryByText('Generate')).not.toBeInTheDocument();
    expect(screen.queryByText('VDart')).not.toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'AWS' })).toBeVisible();
    expect(screen.getAllByRole('listitem', { name: /move:/i }).length).toBeGreaterThan(0);
  });

  it('presents each party member with curated metadata and a result', async () => {
    const user = userEvent.setup();
    renderCareerPC('/pokemon/experience');
    const draftKings = screen.getByRole('button', {
      name: 'DraftKings',
      hidden: true,
    });

    expect(draftKings).toHaveTextContent('DraftKings');
    expect(within(draftKings).getAllByText('DraftKings')).toHaveLength(1);
    expect(draftKings).not.toHaveTextContent('Draftion');
    expect(draftKings).toHaveTextContent('Software Engineering Intern');
    expect(draftKings).toHaveTextContent('Jun 2026 - Aug 2026');
    expect(draftKings).toHaveAccessibleName('DraftKings');
    expect(draftKings).toHaveAccessibleDescription(/20 hours/);
    expect(draftKings).not.toHaveAttribute('aria-pressed');
    expect(draftKings).toHaveAttribute('aria-haspopup', 'dialog');
    expect(draftKings.tabIndex).toBe(0);
    expect(draftKings).not.toHaveTextContent(/\b(?:HP|level|gender)\b/i);

    await user.click(screen.getByRole('tab', { name: 'Projects' }));

    expect(screen.getByText('React Native · FastAPI · PostgreSQL')).toBeVisible();
    expect(screen.getByText('FastAPI · Snowflake · Gemini')).toBeVisible();
    expect(screen.getByText('Flutter · Dart · Google Maps')).toBeVisible();
    expect(screen.queryByText('Project')).not.toBeInTheDocument();
  });

  it('renders sprites in the creature grid and selected entry', () => {
    renderCareerPC('/pokemon/experience/amazon');

    expect(screen.getAllByRole('img', { name: 'AWS', hidden: true })).toHaveLength(2);
    expect(screen.getByRole('img', { name: 'DraftKings', hidden: true })).toBeVisible();
  });

  it('animates every roster sprite before and after selecting another entry', async () => {
    const user = userEvent.setup();
    renderCareerPC('/pokemon/experience');
    const careerEntries = screen.getByRole('list', { name: 'Career entries' });

    expect(careerEntries.querySelectorAll('.pixel-sprite')).not.toHaveLength(0);
    for (const sprite of careerEntries.querySelectorAll('.pixel-sprite')) {
      expect(sprite).toHaveAttribute('data-animate', 'true');
    }

    await user.click(screen.getByRole('button', { name: 'DraftKings' }));

    for (const sprite of careerEntries.querySelectorAll('.pixel-sprite')) {
      expect(sprite).toHaveAttribute('data-animate', 'true');
    }
  });

  it('opens a selected card dialog on a shareable route', async () => {
    const user = userEvent.setup();
    renderCareerPC('/pokemon/experience');

    await user.click(screen.getByRole('button', { name: 'DraftKings' }));

    expect(screen.getByTestId('current-route')).toHaveTextContent(
      /^\/pokemon\/experience\/draftkings$/,
    );
    expect(screen.getByRole('dialog', { name: 'DraftKings details' })).toBeVisible();
  });

  it('updates project titles when stepping and restores the portfolio title on close', async () => {
    const user = userEvent.setup();
    renderCareerPC('/pokemon/projects/remetra');
    expect(document.title).toBe('Remetra | Keshav Goel');
    await user.click(screen.getByRole('button', {name: 'Next'}));
    expect(document.title).toBe('ForgetMeNot | Keshav Goel');
    await user.click(screen.getByRole('button', {name: 'Close'}));
    expect(document.title).toBe('Keshav Goel | Software Engineering & Data Science');
  });

  it('restarts the roster entrance on tab change without losing keyboard focus', async () => {
    const user = userEvent.setup();
    renderCareerPC('/pokemon/experience');
    const oldPanel = screen.getByRole('tabpanel');
    const projects = screen.getByRole('tab', { name: /projects/i });
    await user.click(projects);
    expect(screen.getByRole('tabpanel')).not.toBe(oldPanel);
    expect(projects).toHaveFocus();
    expect(projects).toHaveAttribute('aria-selected', 'true');
  });

  it('starts music on first visit without logging a manual play and remembers Pause', async () => {
    const user = userEvent.setup();
    const send = vi.fn();
    vi.stubGlobal('umami', { track: send });
    const page = renderCareerPC('/pokemon/experience');
    expect(HTMLMediaElement.prototype.play).toHaveBeenCalledOnce();
    expect(screen.getByRole('button', { name: 'SFX' })).toHaveAttribute('aria-pressed', 'false');
    await user.click(screen.getByRole('button', { name: 'Pause background music' }));
    expect(send).not.toHaveBeenCalledWith('music-play');
    page.unmount();

    renderCareerPC('/pokemon/projects');
    await user.click(document.body);
    expect(screen.getByTestId('background-music')).not.toHaveAttribute('src');
    expect(HTMLMediaElement.prototype.play).toHaveBeenCalledOnce();
    expect(screen.getByRole('button', { name: 'Play background music' })).toBeVisible();
    vi.unstubAllGlobals();
  });

  it('keeps SFX separate from the bottom-left music control', async () => {
    const user = userEvent.setup();
    const audio = installWorkingAudioContext();
    window.localStorage.setItem('career-pc:music', 'off');
    renderCareerPC('/pokemon/experience');
    const sound = screen.getByRole('button', { name: 'SFX' });
    const music = screen.getByRole('button', { name: 'Play background music' });
    const send = vi.fn();
    vi.stubGlobal('umami', {track: send});
    const musicPlay = vi.mocked(HTMLMediaElement.prototype.play);

    expect(sound).toHaveAttribute('aria-pressed', 'false');
    expect(music).toHaveAttribute('aria-pressed', 'false');
    expect(audio.AudioContext).not.toHaveBeenCalled();
    expect(musicPlay).not.toHaveBeenCalled();

    await user.click(music);

    expect(sound).toHaveAttribute('aria-pressed', 'false');
    expect(screen.getByRole('button', { name: 'Pause background music' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    expect(audio.AudioContext).not.toHaveBeenCalled();
    expect(musicPlay).toHaveBeenCalledTimes(1);

    await user.click(sound);

    expect(sound).toHaveAttribute('aria-pressed', 'true');
    expect(audio.AudioContext).toHaveBeenCalledTimes(1);
    expect(audio.context.createOscillator).toHaveBeenCalledTimes(1);
    expect(audio.context.createGain).toHaveBeenCalledTimes(1);
    expect(audio.oscillator.type).toBe('square');
    expect(audio.oscillator.connect).toHaveBeenCalledWith(audio.gain);
    expect(audio.gain.connect).toHaveBeenCalledWith(audio.context.destination);
    expect(audio.oscillator.start).toHaveBeenCalledWith(4);
    expect(audio.oscillator.stop).toHaveBeenCalledWith(4.07);
    expect(audio.gain.gain.exponentialRampToValueAtTime).toHaveBeenCalledWith(
      0.0001,
      4.07,
    );

    expect(musicPlay).toHaveBeenCalledTimes(1);
    expect(send.mock.calls).toEqual([['music-play']]);
    vi.unstubAllGlobals();
  });

  it('retries blocked autoplay on the first page click and stays silent after Pause', async () => {
    const user = userEvent.setup();
    const play = vi.mocked(HTMLMediaElement.prototype.play);
    play.mockRejectedValueOnce(new DOMException('Blocked', 'NotAllowedError'));
    const send = vi.fn();
    vi.stubGlobal('umami', { track: send });
    renderCareerPC('/pokemon/experience');
    const music = await screen.findByRole('button', { name: 'Play background music' });

    await user.click(screen.getByRole('tab', { name: /projects/i }));
    expect(music).toHaveAccessibleName('Pause background music');
    expect(screen.getByRole('button', { name: 'Remetra' })).toBeVisible();
    expect(play).toHaveBeenCalledTimes(2);
    expect(send).not.toHaveBeenCalledWith('music-play');
    expect(window.localStorage.getItem('career-pc:music')).toBeNull();

    await user.click(music);
    await user.click(document.body);
    expect(music).toHaveAccessibleName('Play background music');
    expect(play).toHaveBeenCalledTimes(2);
    vi.unstubAllGlobals();
  });

  it('tries only once on a background click and leaves manual Play available if still blocked', async () => {
    const user = userEvent.setup();
    const blocked = new DOMException('Blocked', 'NotAllowedError');
    const play = vi.mocked(HTMLMediaElement.prototype.play);
    play.mockRejectedValueOnce(blocked).mockRejectedValueOnce(blocked);
    renderCareerPC('/pokemon/experience');
    const music = await screen.findByRole('button', { name: 'Play background music' });

    await user.click(document.body);
    expect(play).toHaveBeenCalledTimes(2);
    await user.click(document.body);
    expect(play).toHaveBeenCalledTimes(2);
    expect(music).toHaveAccessibleName('Play background music');
    await user.click(music);
    expect(music).toHaveAccessibleName('Pause background music');
  });

  it('offers one-click manual playback in the header after blocked autoplay', async () => {
    const user = userEvent.setup();
    vi.mocked(HTMLMediaElement.prototype.play).mockRejectedValueOnce(new DOMException('Blocked', 'NotAllowedError'));
    renderCareerPC('/pokemon/experience');
    const music = await screen.findByRole('button', {name: 'Play background music'});
    expect(music.closest('header')).toContainElement(screen.getByRole('button', {name: 'SFX'}));
    expect(window.localStorage.getItem('career-pc:music')).toBeNull();
    await user.click(music);
    expect(music).toHaveAccessibleName('Pause background music');
    expect(HTMLMediaElement.prototype.play).toHaveBeenCalledTimes(2);
  });

  it('shows the equalizer only while the audio is playing', async () => {
    const user = userEvent.setup();
    vi.mocked(HTMLMediaElement.prototype.play).mockRejectedValueOnce(new DOMException('Blocked', 'NotAllowedError'));
    renderCareerPC('/pokemon/experience');
    const audio = screen.getByTestId('background-music');
    const bars = () => screen.queryByTitle('Now playing');
    const button = await screen.findByRole('button', { name: 'Play background music' });
    expect(bars()).toBeNull();
    await user.click(button);
    fireEvent.playing(audio);
    expect(bars()).toBeVisible();
    fireEvent.waiting(audio);
    expect(bars()).toBeNull();
    fireEvent.playing(audio);
    await user.click(button);
    expect(bars()).toBeNull();
  });

  it('shares one music player with the dialog and keeps it paused through Next and Close', async () => {
    const user = userEvent.setup();
    const play = vi.mocked(HTMLMediaElement.prototype.play);
    renderCareerPC('/pokemon/experience');
    const audio = screen.getByTestId('background-music');
    await user.click(screen.getByRole('button', { name: 'AWS' }));
    const dialog = within(screen.getByRole('dialog'));
    expect(screen.getAllByTestId('background-music')).toHaveLength(1);
    await user.click(dialog.getByRole('button', { name: 'Pause background music' }));
    await user.click(dialog.getByRole('button', { name: 'Next' }));
    expect(dialog.getByRole('button', { name: 'Play background music' })).toBeVisible();
    await user.click(dialog.getByRole('button', { name: 'Close' }));
    expect(screen.getByRole('button', { name: 'Play background music' })).toBeVisible();
    expect(screen.getByTestId('background-music')).toBe(audio);
    expect(window.localStorage.getItem('career-pc:music')).toBe('off');
    expect(play).toHaveBeenCalledOnce();
  });

  it('starts fresh on manual Play after both recordings fail', async () => {
    const user = userEvent.setup();
    const play = vi.mocked(HTMLMediaElement.prototype.play);
    renderCareerPC('/pokemon/experience');
    const audio = screen.getByTestId('background-music');
    fireEvent.error(audio);
    expect(audio.getAttribute('src')).toContain('cloudfront.net');
    fireEvent.error(audio);
    expect(play).toHaveBeenCalledTimes(2);
    await user.click(screen.getByRole('button', { name: 'Play background music' }));
    expect(audio).toHaveAttribute('src', '/audio/littleroot-loop.mp3');
    expect(play).toHaveBeenCalledTimes(3);
    fireEvent.error(audio);
    expect(audio.getAttribute('src')).toContain('cloudfront.net');
    expect(play).toHaveBeenCalledTimes(4);
  });

  it('does not double play on a first click inside a direct-linked dialog', async () => {
    const user = userEvent.setup();
    const play = vi.mocked(HTMLMediaElement.prototype.play);
    play.mockRejectedValueOnce(new DOMException('Blocked', 'NotAllowedError'));
    renderCareerPC('/pokemon/projects/remetra');
    const dialog = within(screen.getByRole('dialog'));
    await user.click(await dialog.findByRole('button', { name: 'Play background music' }));
    expect(dialog.getByRole('button', { name: 'Pause background music' })).toBeVisible();
    expect(play).toHaveBeenCalledTimes(2);
  });

  it('plays enabled sound only for user-initiated menu, tab, and grid actions', async () => {
    const user = userEvent.setup();
    const audio = installWorkingAudioContext();
    window.localStorage.setItem('career-pc:sound', 'on');
    renderCareerPC('/pokemon/experience');

    await user.click(screen.getByRole('tab', { name: /projects/i }));
    await user.click(screen.getByRole('button', { name: 'ForgetMeNot' }));

    expect(audio.AudioContext).toHaveBeenCalledTimes(2);
  });

  it('does not play stored-on sound during hydration or recovered navigation', async () => {
    const user = userEvent.setup();
    window.localStorage.setItem('career-pc:sound', 'on');
    const audio = installWorkingAudioContext();

    renderCareerPC('/pokemon/projects/missing');

    expect(screen.getByRole('button', { name: 'SFX' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    expect(audio.AudioContext).not.toHaveBeenCalled();

    await user.click(screen.getByRole('tab', { name: /experience/i }));

    expect(audio.AudioContext).toHaveBeenCalledTimes(1);
  });

  it('ignores audio construction errors while enabling sound', async () => {
    const user = userEvent.setup();
    const AudioContext = vi.fn(function AudioContext() {
      throw new DOMException('Audio is blocked', 'NotAllowedError');
    });
    vi.stubGlobal('AudioContext', AudioContext);
    window.localStorage.setItem('career-pc:sound', 'off');
    renderCareerPC('/pokemon/experience');

    await user.click(screen.getByRole('button', { name: 'SFX' }));

    expect(AudioContext).toHaveBeenCalledTimes(1);
    expect(screen.getByRole('button', { name: 'SFX' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
  });

  it('ignores an unavailable Web Audio API while enabling sound', async () => {
    const user = userEvent.setup();
    vi.stubGlobal('AudioContext', undefined);
    window.localStorage.setItem('career-pc:sound', 'off');
    renderCareerPC('/pokemon/experience');

    await user.click(screen.getByRole('button', { name: 'SFX' }));

    expect(screen.getByRole('button', { name: 'SFX' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
  });

  it('renders an embeddable roster section with sound controls', () => {
    renderCareerPC('/pokemon/experience');

    expect(screen.getByRole('region', { name: "Keshav's Pokémon", hidden: true })).toHaveClass(
      'career-pc',
    );
    expect(screen.queryByRole('link', { name: /back to trainer card/i })).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'SFX', hidden: true })).toBeVisible();
    expect(screen.queryByRole('navigation', { name: /quick menu/i })).not.toBeInTheDocument();
    expect(screen.queryByRole('main')).not.toBeInTheDocument();
  });

  it('opens a box route from its tab', async () => {
    const user = userEvent.setup();
    renderCareerPC('/pokemon/experience');

    await user.click(screen.getByRole('tab', { name: /projects/i }));

    expect(screen.getByTestId('current-route')).toHaveTextContent('/pokemon/projects');
    expect(screen.getByRole('tab', { name: /projects/i })).toHaveAttribute(
      'aria-selected',
      'true',
    );
    expect(screen.getByRole('button', { name: 'Remetra' })).toBeVisible();
    expect(screen.getByRole('button', { name: 'ForgetMeNot' })).toBeVisible();
    expect(screen.getByRole('button', { name: 'BreatheEasy' })).toBeVisible();
  });

  it('recovers an unpublished Interests route to Experience', async () => {
    renderCareerPC('/pokemon/interests');

    expect(await screen.findByTestId('current-route')).toHaveTextContent('/pokemon/experience');
    expect(screen.queryByRole('tab', { name: 'Interests' })).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'AWS' })).toBeVisible();
  });

  it('keeps every box tab associated with the mounted active panel', () => {
    renderCareerPC('/pokemon/experience');

    for (const tab of screen.getAllByRole('tab')) {
      const panelId = tab.getAttribute('aria-controls');

      expect(panelId).toBeTruthy();
      expect(document.getElementById(panelId!)).toBe(screen.getByRole('tabpanel'));
    }
  });

  it('moves focus between box tabs with arrows, Home, and End', async () => {
    const user = userEvent.setup();
    renderCareerPC('/pokemon/experience');
    const experience = screen.getByRole('tab', { name: /experience/i });
    const projects = screen.getByRole('tab', { name: /projects/i });

    act(() => experience.focus());
    await user.keyboard('{End}');
    expect(projects).toHaveFocus();

    await user.keyboard('{Home}');
    expect(experience).toHaveFocus();

    await user.keyboard('{ArrowLeft}');
    expect(projects).toHaveFocus();

    await user.keyboard('{ArrowRight}');
    expect(experience).toHaveFocus();
  });

  it('activates a focused box tab with Space without scrolling', async () => {
    window.localStorage.setItem('career-pc:sound', 'on');
    const user = userEvent.setup();
    const audio = installWorkingAudioContext();
    renderCareerPC('/pokemon/experience');
    const projects = screen.getByRole('tab', { name: /projects/i });

    act(() => projects.focus());

    expect(fireEvent.keyDown(projects, { key: ' ', code: 'Space' })).toBe(false);
    expect(screen.getByTestId('current-route')).toHaveTextContent('/pokemon/projects');
    expect(projects).toHaveFocus();
    expect(audio.AudioContext).toHaveBeenCalledTimes(1);
  });

  it('retains native Enter activation for a focused box tab', async () => {
    const user = userEvent.setup();
    renderCareerPC('/pokemon/experience');
    const projects = screen.getByRole('tab', { name: /projects/i });

    act(() => projects.focus());
    await user.keyboard('{Enter}');

    expect(screen.getByTestId('current-route')).toHaveTextContent('/pokemon/projects');
    expect(projects).toHaveFocus();
  });

  it('matches the displayed columns and reaches the last experience', async () => {
    const user = userEvent.setup();
    renderCareerPC('/pokemon/experience');
    const grid = screen.getByRole('list', { name: 'Career entries' });
    const cards = within(grid).getAllByRole('button');
    cards[0].focus();
    grid.style.gridTemplateColumns = '300px';
    await user.keyboard('{ArrowDown}');
    expect(cards[1]).toHaveFocus();
    grid.style.gridTemplateColumns = '300px 300px';
    cards[0].focus();
    await user.keyboard('{ArrowDown}');
    expect(cards[2]).toHaveFocus();
    await user.keyboard('{ArrowRight}{ArrowDown}');
    expect(screen.getByRole('button', { name: 'WPS Data Lab' })).toHaveFocus();
  });

  it('keeps focus on the current project when the cell below is empty', async () => {
    const user = userEvent.setup();
    renderCareerPC('/pokemon/projects');
    const grid = screen.getByRole('list', { name: 'Career entries' });
    grid.style.gridTemplateColumns = '300px 300px';
    const second = within(grid).getByRole('button', { name: 'ForgetMeNot' });
    second.focus();
    await user.keyboard('{ArrowDown}');
    expect(second).toHaveFocus();
  });

  it('moves grid focus with the arrow keys', async () => {
    const user = userEvent.setup();
    renderCareerPC('/pokemon/experience');
    const amazon = screen.getByRole('button', { name: 'AWS' });
    const draftKings = screen.getByRole('button', { name: 'DraftKings' });

    screen.getByRole('list', {name: 'Career entries'}).style.gridTemplateColumns = '300px 300px';
    amazon.focus();
    await user.keyboard('{ArrowRight}');

    expect(draftKings).toHaveFocus();
  });

  it('selects a focused grid item with Enter', async () => {
    const user = userEvent.setup();
    renderCareerPC('/pokemon/experience');
    const amazon = screen.getByRole('button', { name: 'AWS' });
    const draftKings = screen.getByRole('button', { name: 'DraftKings' });

    screen.getByRole('list', {name: 'Career entries'}).style.gridTemplateColumns = '300px 300px';
    amazon.focus();
    await user.keyboard('{ArrowRight}{Enter}');

    expect(draftKings).not.toHaveAttribute('aria-pressed');
    expect(screen.getByTestId('current-route')).toHaveTextContent(/^\/pokemon\/experience\/draftkings$/);
    expect(screen.getByRole('dialog', { name: 'DraftKings details' })).toBeVisible();
  });

  it('moves grid focus and selects a focused item with Space', async () => {
    const user = userEvent.setup();
    renderCareerPC('/pokemon/projects');
    const breatheEasy = screen.getByRole('button', { name: 'BreatheEasy' });
    const forgetMeNot = screen.getByRole('button', { name: 'ForgetMeNot' });

    breatheEasy.focus();
    await user.keyboard('{ArrowUp} ');

    expect(forgetMeNot).not.toHaveAttribute('aria-pressed');
    expect(screen.getByTestId('current-route')).toHaveTextContent(/^\/pokemon\/projects\/forgetmenot$/);
    expect(screen.getByRole('dialog', { name: 'ForgetMeNot details' })).toBeVisible();
  });

  it('recovers an invalid entry by replacing it with a canonical route', async () => {
    const user = userEvent.setup();
    renderCareerPC('/pokemon/projects/not-a-project', '/before-pc');

    expect(screen.getByRole('status')).toHaveTextContent(
      'That PC entry could not be found. Showing Projects.',
    );
    expect(screen.getByTestId('current-route')).toHaveTextContent('/pokemon/projects');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /back in history/i }));

    expect(screen.getByTestId('current-route')).toHaveTextContent('/before-pc');
  });

  it('names the fallback box while recovering an invalid box route', () => {
    renderCareerPC('/pokemon/not-a-box/missing');

    expect(screen.getByRole('status')).toHaveTextContent(
      'That PC entry could not be found. Showing Experience.',
    );
    expect(screen.getByRole('tab', { name: /experience/i })).toHaveAttribute(
      'aria-selected',
      'true',
    );
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('reconstructs the selected entry dialog from a direct URL', () => {
    renderCareerPC('/pokemon/experience/draftkings');
    const dialog = screen.getByRole('dialog', { name: 'DraftKings details' });

    expect(dialog).toBeVisible();
    expect(screen.getByRole('tabpanel', { hidden: true })).toHaveAttribute('inert');
    expect(screen.getByRole('tabpanel', { hidden: true })).toHaveAttribute(
      'aria-hidden',
      'true',
    );
    expect(screen.getByRole('heading', { name: 'DraftKings' })).toBeVisible();
    expect(within(dialog).getByText('Jun 2026 - Aug 2026')).toBeVisible();
    expect(within(dialog).getByText('Boston, MA')).toBeVisible();
  });

  it('closes the dialog with Escape to the active tab route using replace', async () => {
    const user = userEvent.setup();
    renderCareerPC('/pokemon/experience/draftkings', '/before-pc');
    const selectedCard = screen.getByRole('button', {
      name: 'DraftKings',
      hidden: true,
    });

    await user.keyboard('{Escape}');

    expect(screen.getByTestId('current-route')).toHaveTextContent(/^\/pokemon\/experience$/);
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(selectedCard).toHaveFocus();

    await user.click(screen.getByRole('button', { name: /back in history/i }));
    expect(screen.getByTestId('current-route')).toHaveTextContent('/before-pc');
  });

  it('restores focus to the selected card after closing a direct-route dialog', async () => {
    const user = userEvent.setup();
    renderCareerPC('/pokemon/projects/remetra');
    const selectedCard = screen.getByRole('button', {
      name: 'Remetra',
      hidden: true,
    });

    expect(screen.getByRole('button', { name: 'Close' })).toHaveFocus();

    await user.click(screen.getByRole('button', { name: 'Close' }));

    expect(screen.getByTestId('current-route')).toHaveTextContent('/pokemon/projects');
    expect(selectedCard).toHaveFocus();
  });

  it('closes a locally selected dialog in one history step and restores launcher focus', async () => {
    const user = userEvent.setup();
    renderCareerPC('/pokemon/experience', '/before-pc');
    const launcher = screen.getByRole('button', { name: 'DraftKings' });

    await user.click(launcher);
    expect(screen.getByRole('button', { name: 'Close' })).toHaveFocus();

    await user.click(screen.getByRole('button', { name: 'Close' }));

    expect(screen.getByTestId('current-route')).toHaveTextContent('/pokemon/experience');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(launcher).toHaveFocus();
    expect(screen.getByRole('tab', { name: 'Experience' })).toHaveAttribute(
      'aria-selected',
      'true',
    );

    await user.click(screen.getByRole('button', { name: 'Back in history' }));
    expect(screen.getByTestId('current-route')).toHaveTextContent('/before-pc');
  });

  it('closes a locally selected dialog with Escape in one history step and restores launcher focus', async () => {
    const user = userEvent.setup();
    renderCareerPC('/pokemon/experience', '/before-pc');
    const launcher = screen.getByRole('button', { name: 'DraftKings' });

    await user.click(launcher);
    await user.keyboard('{Escape}');

    expect(screen.getByTestId('current-route')).toHaveTextContent('/pokemon/experience');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(launcher).toHaveFocus();

    await user.click(screen.getByRole('button', { name: 'Back in history' }));
    expect(screen.getByTestId('current-route')).toHaveTextContent('/before-pc');
  });

  it('closes a locally selected dialog from its backdrop in one history step and restores launcher focus', async () => {
    const user = userEvent.setup();
    renderCareerPC('/pokemon/experience', '/before-pc');
    const launcher = screen.getByRole('button', { name: 'DraftKings' });

    await user.click(launcher);
    const dialog = screen.getByRole('dialog', { name: 'DraftKings details' });
    vi.spyOn(dialog, 'getBoundingClientRect').mockReturnValue({
      left: 100,
      right: 500,
      top: 100,
      bottom: 500,
      width: 400,
      height: 400,
      x: 100,
      y: 100,
      toJSON: () => ({}),
    });

    fireEvent.click(dialog, { clientX: 50, clientY: 50 });

    expect(screen.getByTestId('current-route')).toHaveTextContent('/pokemon/experience');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(launcher).toHaveFocus();

    await user.click(screen.getByRole('button', { name: 'Back in history' }));
    expect(screen.getByTestId('current-route')).toHaveTextContent('/before-pc');
  });

  it('cycles in one history slot and restores the original launcher on Back', async () => {
    const user = userEvent.setup();
    const send = vi.fn();
    vi.stubGlobal('umami', {track: send});
    renderCareerPC('/pokemon/projects');
    const card = screen.getByRole('button', {name: 'Remetra'});
    await user.click(card);
    await user.click(screen.getByRole('button', {name: 'Previous'}));
    expect(screen.getByTestId('current-route')).toHaveTextContent('/pokemon/projects/breathe-easy');
    const body = screen.getByRole('region', {name: 'Entry details'});
    body.scrollTop = 130;
    await user.click(screen.getByRole('button', {name: 'Next'}));
    expect(body.scrollTop).toBe(0);
    await user.click(screen.getByRole('button', {name: 'Next'}));
    expect(screen.getByTestId('current-route')).toHaveTextContent('/pokemon/projects/forgetmenot');
    await user.click(screen.getByRole('button', {name: 'Back in history'}));
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(card).toHaveFocus();
    await user.click(screen.getByRole('button', {name: 'Forward in history'}));
    expect(screen.getByRole('dialog', {name: 'ForgetMeNot details'})).toBeVisible();
    expect(send).toHaveBeenCalledTimes(4);
    expect(send).toHaveBeenLastCalledWith('project-open', {entry: 'forgetmenot'});
    vi.unstubAllGlobals();
  });

  it('clears local selection before recovering a same-tab invalid entry route', async () => {
    const user = userEvent.setup();
    renderCareerPC('/pokemon/experience', '/pokemon/experience/missing');
    await user.click(screen.getByRole('button', { name: 'DraftKings' }));
    await user.click(screen.getByRole('button', { name: 'Back in history' }));
    await user.click(screen.getByRole('button', { name: 'Back in history' }));

    expect(screen.getByTestId('current-route')).toHaveTextContent('/pokemon/experience');
    expect(screen.getByRole('status')).toHaveTextContent(
      'That PC entry could not be found. Showing Experience.',
    );
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('clears a local dialog when navigating to another tab route', async () => {
    const user = userEvent.setup();
    renderCareerPC('/pokemon/experience');

    await user.click(screen.getByRole('button', { name: 'DraftKings' }));
    expect(screen.getByRole('dialog', { name: 'DraftKings details' })).toBeVisible();

    await user.click(screen.getByRole('button', { name: 'Navigate to projects' }));

    expect(screen.getByTestId('current-route')).toHaveTextContent('/pokemon/projects');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });
});
