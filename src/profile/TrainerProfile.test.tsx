import userEvent from '@testing-library/user-event';
import { act, fireEvent, render, screen, within } from '@testing-library/react';
import { createMemoryRouter, MemoryRouter, RouterProvider } from 'react-router-dom';
import { interests } from '../data/interestAlbums';
import { beforeEach, vi } from 'vitest';
import { TrainerProfile } from './TrainerProfile';

beforeEach(() => {
  vi.stubGlobal('localStorage', {
    getItem: vi.fn().mockReturnValue(null),
    setItem: vi.fn(),
  });
  vi.stubGlobal('matchMedia', vi.fn().mockReturnValue({
    matches: false,
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
  }));
});

it('presents Keshav\'s Trainer Card and professional destinations', () => {
  render(
    <MemoryRouter>
      <TrainerProfile />
    </MemoryRouter>,
  );

  expect(screen.getByRole('region', { name: 'Trainer Card' })).toBeVisible();
  expect(screen.getByText('ID KESHAVGOEL787')).toBeVisible();
  expect(screen.getByText('Keshav Goel')).toBeVisible();
  expect(screen.getByText('Northeastern University')).toBeVisible();
  expect(screen.getByText('May 2028')).toBeVisible();
  expect(screen.getByText('Data Science')).toBeVisible();
  expect(screen.getAllByRole('heading', {level: 1})).toHaveLength(1);
  expect(screen.getByRole('heading', {level: 1})).toHaveTextContent('Keshav Goel');
  expect(screen.getByText('Software Engineering & Data Science')).toBeVisible();
  expect(screen.getByText(/AWS.*DraftKings.*Johnson & Johnson/)).toBeVisible();
  expect(screen.getByRole('link', {name: 'Download résumé'})).toHaveAttribute('download');
  expect(screen.getByText('Boston, MA')).toBeVisible();
  expect(screen.getByRole('img', { name: 'Keshav walking' })).toBeVisible();
  expect(screen.getByRole('main')).toHaveAttribute('data-reduced-motion', 'false');
  expect(screen.getByTestId('trainer-walk-strip')).toHaveAttribute('src', '/trainer-walk.png');
  expect(screen.queryByTestId('trainer-companion')).not.toBeInTheDocument();
  expect(screen.getByRole('link', { name: /^résumé$/i })).toHaveAttribute('href', '/resume.pdf');
  expect(screen.getByRole('heading', { name: "Keshav's Pokémon" })).toBeVisible();
  expect(screen.getByRole('tab', { name: 'Experience' })).toHaveAttribute(
    'aria-selected',
    'true',
  );
  expect(screen.getByRole('tab', { name: 'Projects' })).toBeVisible();
  expect(screen.getByRole('link', { name: /github/i })).toHaveAttribute(
    'href',
    expect.stringContaining('github.com'),
  );
  expect(screen.getByRole('link', { name: /linkedin/i })).toHaveAttribute(
    'href',
    expect.stringContaining('linkedin.com'),
  );
  expect(screen.getByRole('link', { name: /email/i })).toHaveAttribute(
    'href',
    expect.stringMatching(/^mailto:/),
  );

  for (const label of [/^résumé$/i, /github/i, /linkedin/i]) {
    const link = screen.getByRole('link', { name: label });
    expect(link).toHaveAttribute('target', '_blank');
    expect(link).toHaveAttribute('rel', 'noopener noreferrer');
  }
  expect(screen.getByRole('link', { name: /email/i })).not.toHaveAttribute('target');

  const trainerCard = screen.getByRole('region', { name: 'Trainer Card' });
  expect(trainerCard).toContainElement(screen.getByRole('navigation', { name: 'Professional links' }));
});

it('flips to eight interactive interests and back without losing focus or changing the roster', async () => {
  const user = userEvent.setup();
  render(<MemoryRouter><TrainerProfile /></MemoryRouter>);
  const links = screen.getByRole('navigation', { name: 'Professional links' });
  const toggle = screen.getByRole('button', { name: /flip/i });
  expect(screen.queryByRole('list', { name: 'Interests' })).toBeNull();
  toggle.focus();
  await user.keyboard('{Enter}');
  expect(toggle).toHaveFocus();
  expect(toggle).toHaveAccessibleName(/back/i);
  expect(screen.queryByRole('heading', { name: 'Keshav Goel' })).toBeNull();
  const interests = within(screen.getByRole('list', { name: 'Interests' }));
  expect(interests.getAllByRole('listitem')).toHaveLength(8);
  expect(interests.getAllByRole('button')).toHaveLength(8);
  expect(interests.queryByRole('link')).toBeNull();
  for (const caption of ['Captain', 'Fundraising & Academic Lead', 'Pokémon · Destiny 2 · League · Elden Ring',
    'Books, movies & shows', 'Life in photos', 'Gym & hiking', 'House & R&B', 'Trying new restaurants']) {
    expect(interests.getByText(caption)).toBeVisible();
  }
  expect(links).toBeVisible();
  expect(screen.getAllByRole('tab')).toHaveLength(2);
  expect(screen.getByRole('tab', { name: 'Experience' })).toHaveAttribute('aria-selected', 'true');
  await user.click(toggle);
  expect(toggle).toHaveAccessibleName(/flip/i);
  expect(screen.getByRole('heading', { name: 'Keshav Goel' })).toBeVisible();
  expect(screen.queryByRole('list', { name: 'Interests' })).toBeNull();
});

it('browses Bhangra and Sigma Beta Rho photos in one dialog and returns to the original launcher', async () => {
  const user = userEvent.setup();
  render(<MemoryRouter><TrainerProfile /></MemoryRouter>);
  await user.click(screen.getByRole('button', { name: /flip/i }));
  const button = (name: string) => screen.getByRole('button', { name });
  const trigger = button('Bhangra');
  await user.click(trigger);
  const dialog = screen.getByRole('dialog', { name: 'Bhangra' });
  expect(dialog).toHaveTextContent('Photo 1 / 6');
  await user.click(button('Previous photo'));
  expect(dialog).toHaveTextContent('Photo 6 / 6');
  await user.keyboard('{ArrowRight}');
  expect(dialog).toHaveTextContent('Photo 1 / 6');
  await user.click(button('Show photo 2'));
  await user.click(button('Expand photo'));
  expect(button('Shrink photo')).toBeVisible();
  await user.click(button('Next interest'));
  expect(screen.getByRole('dialog')).toBe(dialog);
  expect(dialog).toHaveAccessibleName('Sigma Beta Rho');
  expect(dialog).toHaveTextContent('Photo 1 / 4');
  await user.click(button('Show photo 4'));
  expect(dialog).toHaveTextContent('Photo 4 / 4');
  await user.click(button('Expand photo'));
  await user.keyboard('{Escape}');
  expect(button('Expand photo')).toBeVisible();
  await user.keyboard('{Escape}');
  expect(screen.queryByRole('dialog')).toBeNull();
  expect(trigger).toHaveFocus();
});

it('shows themed content and resets galleries and selectors while moving through all eight interests', async () => {
  const user = userEvent.setup();
  render(<MemoryRouter><TrainerProfile /></MemoryRouter>);
  const click = (name: string) => user.click(screen.getByRole('button', { name }));
  await click('Flip to interests');
  await click('Bhangra');
  const dialog = screen.getByRole('dialog');
  const next = async (name: string) => {
    await click('Next interest');
    expect(dialog).toHaveAccessibleName(name);
    if (name === 'Bhangra') expect(within(dialog).getAllByRole('link')).toHaveLength(6);
    else if (name === 'Sigma Beta Rho' || name === 'Games & Collecting') expect(within(dialog).getAllByRole('link')).toHaveLength(1);
    else expect(within(dialog).queryByRole('link')).toBeNull();
  };
  expect(dialog).toHaveTextContent(/Captain.*BU Bhangra/);
  expect(dialog).toHaveTextContent('I joined BU Bhangra in fall 2024');
  expect(dialog).toHaveTextContent('2025–26 school year');
  const instagram = within(dialog).getByRole('link', { name: /BU Bhangra Instagram/i });
  expect(instagram).toHaveAttribute('href', 'https://www.instagram.com/bubhangra/');
  expect(instagram).toHaveAttribute('target', '_blank');
  expect(instagram).toHaveAttribute('rel', 'noopener noreferrer');
  expect(dialog).toHaveTextContent('Favorite sets');
  expect(dialog).not.toHaveTextContent(/sample/i);
  const sets = within(dialog).getAllByRole('link', { name: /watch/i });
  expect(sets.map(set => set.getAttribute('href'))).toEqual([
    'https://www.youtube.com/watch?v=jdgx5bwbik8',
    'https://www.youtube.com/watch?v=Bl8invTfdMU',
    'https://www.youtube.com/watch?v=hccR_yhMjDM',
    'https://www.youtube.com/watch?v=OJ3byWoAN7c',
    'https://www.youtube.com/watch?v=tuGvOzOHwac',
  ]);
  for (const set of sets) {
    expect(set).toHaveAttribute('target', '_blank');
    expect(set).toHaveAttribute('rel', 'noopener noreferrer');
  }
  await next('Sigma Beta Rho');
  expect(dialog).not.toHaveTextContent('I joined BU Bhangra');
  expect(dialog).toHaveTextContent('Chapter photo');
  expect(dialog).toHaveTextContent('spring 2025 as #142, Brother Trion');
  expect(dialog).toHaveTextContent('Society, Brotherhood, and Remembrance');
  const chapter = within(dialog).getByRole('link', { name: /Sigma Beta Rho Instagram/i });
  expect(chapter).toHaveAttribute('href', 'https://www.instagram.com/neusigrho/');
  expect(chapter).toHaveAttribute('target', '_blank');
  expect(chapter).toHaveAttribute('rel', 'noopener noreferrer');
  await next('Games & Collecting');
  expect(within(dialog).getByRole('link')).toHaveAttribute('href', 'https://app.getcollectr.com/showcase/profile/@lwsgl6');
  await click('Show photo 7');
  expect(dialog).toHaveTextContent('Slakoth');
  for (const [game, first, detail, category] of [
    ['Destiny 2', 'Vow of the Disciple', 'Sunshot', 'raids'],
    ['Elden Ring', 'Midra', 'Backhand Blades', 'bosses'],
    ['League', 'Sylas', 'Mid, ADC', 'champions'],
    ['Pokémon', 'Mew', 'Slaking', 'cards'],
  ]) {
    await click(game);
    expect(dialog).toHaveTextContent('Some of my favorite ' + category);
    expect(dialog).toHaveTextContent(/Photo 1 \//);
    expect(within(dialog).getByAltText(new RegExp(first))).toBeInTheDocument();
    expect(dialog).toHaveTextContent(detail);
    if (game !== 'Pokémon') expect(within(dialog).queryByRole('list')).toBeNull();
    if (game === 'Destiny 2') {
      expect(dialog).toHaveTextContent(/500\+ hours.*sunsets.*Red War campaign/);
    }
    if (game === 'Elden Ring') {
      expect(dialog).toHaveTextContent(/1,000\+ times.*Dexterity/);
    }
    if (game === 'League') {
      expect(dialog).not.toHaveTextContent('My mains');
      expect(dialog).toHaveTextContent('Silver II');
      expect(dialog).toHaveTextContent('2,803 hours');
      const links = within(dialog).getAllByRole('link');
      expect(links.map(link => link.getAttribute('href'))).toEqual([
        'https://op.gg/lol/summoners/na/DalKhor-6974',
        'https://wol.gg/stats/na/DalKhor%20-6974/',
      ]);
      for (const link of links) expect(link).toHaveAttribute('target', '_blank');
    } else {
      expect(dialog).not.toHaveTextContent(/Silver II|Wasted on League/);
    }
    expect(dialog).not.toHaveTextContent(/sample/i);
    if (game === 'Destiny 2') expect(within(dialog).getByRole('link')).toHaveAttribute('href',
      'https://destinytracker.com/destiny-2/profile/bungie/4611686018484404171/overview');
  }
  await next('Entertainment');
  const cover = (title: string) => within(dialog).getByAltText('Cover of ' + title);
  expect(cover('The Secret History')).toHaveAttribute('src', '/interests/reading/secret-history.webp');
  expect(dialog).not.toHaveTextContent(/sample|preview/i);
  expect(dialog).toHaveTextContent(/Currently reading.*The Secret History.*Donna Tartt/);
  expect(within(dialog).getAllByRole('listitem').map(row =>
    Array.from(row.querySelectorAll('span'), span => span.textContent),
  )).toEqual([
    ['No Longer Human', 'Osamu Dazai'],
    ['Life of Pi', 'Yann Martel'],
    ['Murder on the Orient Express', 'Agatha Christie'],
    ['The Metamorphosis', 'Franz Kafka'],
    ['Hellstar Remina', 'Junji Ito'],
  ]);
  await click('Next book');
  expect(dialog).toHaveTextContent(/Last finished.*Shiver.*Junji Ito/);
  expect(cover('Shiver')).toHaveAttribute('src', '/interests/reading/shiver.webp');
  await click('Next book');
  expect(dialog).toHaveTextContent(/Up next.*The Brothers Karamazov.*Fyodor Dostoevsky/);
  expect(cover('The Brothers Karamazov')).toHaveAttribute('src', '/interests/reading/brothers-karamazov.webp');
  for (const [tab, first, last] of [
    ['Movies', 'Parasite', 'Marty Supreme'],
    ['Shows', 'Devilman Crybaby', 'Regular Show'],
  ]) {
    await click(tab);
    expect(within(dialog).getByRole('button', { name: tab, pressed: true })).toBeVisible();
    expect(dialog).toHaveTextContent(first);
    await click('Previous poster');
    expect(dialog).toHaveTextContent(last);
    expect(dialog).not.toHaveTextContent('No Longer Human');
    expect(dialog).not.toHaveTextContent('The Brothers Karamazov');
  }
  await click('Books');
  expect(cover('The Secret History')).toBeVisible();
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue(Response.json({
    recent: { title: 'Recent song', artist: 'Artist', id: 'abc', playedAt: Date.now() },
    top: [{ title: 'Top song', artist: 'Artist', id: 'xyz' }],
  })));
  await click('Next interest');
  expect(dialog).toHaveAccessibleName('Music');
  expect(await within(dialog).findByText('Recent song')).toBeVisible();
  expect(within(dialog).getByRole('link', { name: /Top song/ })).toHaveAttribute('href', 'https://open.spotify.com/track/xyz');
  expect(dialog).not.toHaveTextContent(/sample/i);
  vi.unstubAllGlobals();
  expect(dialog).toHaveTextContent('On repeat');
  expect(dialog.querySelector('audio')).toBeNull();
  await next('Food');
  expect(dialog).toHaveTextContent('Favorite restaurants');
  expect(dialog).toHaveTextContent('Preview 1 / 3 · Spicy ramen');
  await next('Memories');
  await click('Show preview 2');
  expect(dialog).toHaveTextContent('Friends');
  await next('Fitness');
  await click('Hiking');
  expect(dialog).toHaveTextContent('Trail journal');
  await click('Next preview');
  expect(dialog).toHaveTextContent('Preview 2 / 3');
  await click('Gym');
  expect(dialog).toHaveTextContent('Preview 1 / 3');
  expect(dialog).toHaveTextContent('Favorite lifts');
  await click('Hiking');
  await click('Expand preview');
  await next('Bhangra');
  await click('Previous interest');
  expect(dialog).toHaveTextContent('Favorite lifts');
});

it('dismisses the album when browser Forward opens a career entry', async () => {
  const user = userEvent.setup();
  const router = createMemoryRouter([
    { path: '/', element: <TrainerProfile /> },
    { path: '/pokemon/:tab/:entryId', element: <TrainerProfile /> },
  ], { initialEntries: ['/', '/pokemon/experience/amazon'], initialIndex: 0 });
  render(<RouterProvider router={router} />);
  await user.click(screen.getByRole('button', { name: /flip/i }));
  await user.click(screen.getByRole('button', { name: 'Bhangra' }));
  await act(async () => { await router.navigate(1); });
  expect(screen.getAllByRole('dialog')).toHaveLength(1);
  expect(screen.getByRole('dialog')).toHaveTextContent('AWS');
});

it('recovers from a missing photo on the next slide', async () => {
  const user = userEvent.setup();
  const original = interests[0].photos;
  interests[0].photos = [{ src: '/missing.jpg', alt: 'Missing' }, { src: '/next.jpg', alt: 'Next slide' }];
  try {
    render(<MemoryRouter><TrainerProfile /></MemoryRouter>);
    await user.click(screen.getByRole('button', { name: /flip/i }));
    await user.click(screen.getByRole('button', { name: 'Bhangra' }));
    fireEvent.error(screen.getByAltText('Missing'));
    expect(screen.getByText(/Photo unavailable/)).toBeVisible();
    await user.click(screen.getByRole('button', { name: 'Next photo' }));
    expect(screen.getByAltText('Next slide')).toBeVisible();
  } finally {
    interests[0].photos = original;
  }
});

it('uses still interest sprites for visitors who prefer reduced motion', async () => {
  vi.stubGlobal('matchMedia', () => ({ matches: true, addEventListener() {}, removeEventListener() {} }));
  const user = userEvent.setup();
  render(<MemoryRouter><TrainerProfile /></MemoryRouter>);
  await user.click(screen.getByRole('button', { name: /flip/i }));
  const list = screen.getByRole('list', { name: 'Interests' });
  expect(list.querySelectorAll('img')).toHaveLength(8);
  expect(screen.getByRole('main')).toHaveAttribute('data-reduced-motion', 'true');
});

it('clears success two seconds after the latest copy but never clears the fallback address', async () => {
  vi.useFakeTimers();
  try {
    userEvent.setup();
    render(<MemoryRouter><TrainerProfile /></MemoryRouter>);
    const copy = screen.getByRole('button', { name: 'Copy email' });
    const clickCopy = () => act(async () => { copy.click(); });
    await clickCopy();
    act(() => vi.advanceTimersByTime(1000));
    await clickCopy();
    act(() => vi.advanceTimersByTime(1999));
    expect(screen.getByRole('status')).toHaveTextContent(/copied/i);
    act(() => vi.advanceTimersByTime(1));
    expect(screen.queryByRole('status')).not.toBeInTheDocument();

    await clickCopy();
    vi.spyOn(navigator.clipboard, 'writeText').mockRejectedValueOnce(new Error('denied'));
    await clickCopy();
    act(() => vi.advanceTimersByTime(3000));
    expect(screen.getByRole('status')).toHaveTextContent('kgoel9657@gmail.com');
  } finally {
    vi.useRealTimers();
  }
});

it.each([true, false])('provides a usable address when clipboard success is %s', async (allowed) => {
  const user = userEvent.setup();
  if (!allowed) vi.spyOn(navigator.clipboard, 'writeText').mockRejectedValueOnce(new Error('denied'));
  render(<MemoryRouter><TrainerProfile /></MemoryRouter>);
  await user.click(screen.getByRole('button', {name: 'Copy email'}));
  if (allowed) {
    expect(await navigator.clipboard.readText()).toBe('kgoel9657@gmail.com');
    expect(screen.getByRole('status')).toHaveTextContent(/copied/i);
  } else {
    expect(screen.getByText('kgoel9657@gmail.com')).toBeVisible();
  }
});
