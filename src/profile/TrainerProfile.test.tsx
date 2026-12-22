import userEvent from '@testing-library/user-event';
import { act, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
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
