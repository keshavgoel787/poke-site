import { act, fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { vi } from 'vitest';
import { getRosterEntry, rosterTabs, type CareerEntry } from '../data/portfolioData';
import { PokedexEntry } from './PokedexEntry';

const amazon = rosterTabs[0].entries[0];
const draftKings = rosterTabs[0].entries[1];

describe('PokedexEntry', () => {
  it('presents the selected experience as an accessible dialog', () => {
    render(<PokedexEntry entry={draftKings} onClose={vi.fn()} />);
    const entry = screen.getByRole('dialog', { name: 'DraftKings details' });

    expect(entry.tagName).toBe('DIALOG');
    expect(entry).toHaveAttribute('open');
    expect(entry).toHaveClass('pokedex-entry');
    expect(within(entry).getAllByRole('heading')).toHaveLength(1);
    expect(within(entry).getByRole('heading', { name: 'DraftKings' })).toBeVisible();
    expect(within(entry).getByText('Jun 2026 - Aug 2026')).toBeVisible();
    expect(within(entry).getByText('Boston, MA')).toBeVisible();
    expect(within(entry).getByText(/20 hrs\/week/i)).toBeVisible();
    expect(within(entry).getByText('Experience')).toBeVisible();
    expect(within(entry).getByText('Software Engineering Intern')).toBeVisible();
    expect(within(entry).getByText('Software Engineering')).toBeVisible();
    expect(within(entry).getAllByRole('listitem', { name: /move:/i })).toHaveLength(5);
  });

  it.each([
    ['wps-data-lab', 'WPS-Data-Lab'],
    ['gerstein-lab', 'gerstein-lab-research'],
  ])('opens %s research separately without reporting a project click', (id, repository) => {
    const send = vi.fn();
    vi.stubGlobal('umami', { track: send });
    try {
      render(<PokedexEntry entry={getRosterEntry('experience', id)!} onClose={vi.fn()} />);
      const link = screen.getByRole('link', { name: /view research/i });
      expect(link).toHaveAttribute('href', 'https://github.com/keshavgoel787/' + repository);
      expect(link).toHaveAttribute('target', '_blank');
      expect(link).toHaveAttribute('rel', 'noopener noreferrer');
      fireEvent.click(link);
      expect(send).not.toHaveBeenCalledWith('project-repository-click', expect.anything());
    } finally {
      vi.unstubAllGlobals();
    }
  });

  it('shows the WPS publication credit alongside the research result', () => {
    render(<PokedexEntry entry={getRosterEntry('experience', 'wps-data-lab')!} onClose={vi.fn()} />);
    expect(screen.getByText(/co-author.*American Journal of Industrial Medicine/i)).toBeVisible();
    expect(screen.getByText(/77%/)).toBeVisible();
  });

  it('explains the project and links to source in a new tab', () => {
    const send = vi.fn();
    vi.stubGlobal('umami', {track: send});
    render(<PokedexEntry entry={rosterTabs[1].entries[0]} onClose={vi.fn()} />);
    expect(screen.getByText(/meals/i)).toBeVisible();
    const link = screen.getByRole('link', {name: 'View on GitHub'});
    expect(link).toHaveAttribute('target', '_blank');
    expect(link).toHaveAttribute('href', 'https://github.com/GenerateNU/remetra');
    fireEvent.click(link);
    expect(send.mock.calls).toEqual([['project-repository-click', {entry: 'remetra'}]]);
    vi.unstubAllGlobals();
  });

  it.each(rosterTabs[1].entries)('puts $creatureName evidence before the skills and description', (entry) => {
    render(<PokedexEntry entry={entry} onClose={vi.fn()} />);
    const source = screen.getByRole('link', { name: 'View on GitHub' });
    const preview = screen.getByRole('figure', { name: /preview|walkthrough/i });
    const moves = screen.getByRole('list', { name: 'Moves' });
    expect(source).toAppearBefore(preview);
    expect(preview).toAppearBefore(screen.getByText(entry.context!));
    expect(preview).toAppearBefore(moves);
    for (const { skill } of entry.moves) expect(within(moves).getByText(skill)).toBeVisible();
    if (entry.id === 'remetra') {
      expect(preview).toHaveAccessibleName(/walkthrough/i);
      expect(preview).toHaveTextContent(/meal.*symptom.*insights/i);
    } else {
      const image = within(preview).getByRole('img');
      expect(within(preview).getByRole('link')).toHaveAccessibleName(/^View full size/i);
      fireEvent.error(image);
      expect(image).not.toBeInTheDocument();
      expect(source).toBeVisible();
    }
  });

  it('resets the preview and sprite on Next, even after a failed image', () => {
    const { rerender } = render(<PokedexEntry entry={rosterTabs[1].entries[1]} onClose={vi.fn()} />);
    const sprite = screen.getByRole('img', { name: 'ForgetMeNot' });
    fireEvent.error(screen.getByRole('img', { name: /memory topics/i }));
    rerender(<PokedexEntry entry={rosterTabs[1].entries[2]} onClose={vi.fn()} />);
    expect(screen.getByRole('img', { name: 'BreatheEasy' })).not.toBe(sprite);
    expect(screen.getByRole('img', { name: /route/i })).toBeVisible();
  });

  it('keeps one full-size screenshot action alongside GitHub', () => {
    const { rerender } = render(<PokedexEntry entry={rosterTabs[1].entries[1]} onClose={vi.fn()} />);
    expect(screen.getByRole('img', {name: /memory topics/i})).toHaveAttribute('loading', 'lazy');
    rerender(<PokedexEntry entry={rosterTabs[1].entries[2]} onClose={vi.fn()} />);
    expect(screen.queryByRole('link', {name: 'Route screenshot'})).toBeNull();
    expect(screen.getByRole('link', { name: /View full size/i })).toHaveAttribute('href', '/projects/breathe-easy.png');
    expect(screen.getByRole('link', { name: /GitHub/i })).toBeVisible();
  });

  it('preserves published project numbers and shows only the earned trophies', () => {
    const draw = (entry: CareerEntry) => <PokedexEntry entry={entry} onClose={vi.fn()} />;
    const { rerender } = render(draw(amazon));
    expect(screen.getByText('No. 001')).toBeVisible();
    expect(screen.queryByLabelText(/trophy/i)).toBeNull();
    rerender(draw(rosterTabs[1].entries[0]));
    expect(screen.getByText('No. 006')).toBeVisible();
    rerender(draw(rosterTabs[1].entries[1]));
    expect(screen.getByText('No. 007')).toBeVisible();
    expect(screen.getByLabelText('Silver trophy')).toBeVisible();
    rerender(draw(rosterTabs[1].entries[2]));
    expect(screen.getByText('No. 008')).toBeVisible();
    expect(screen.getByLabelText('Gold trophy')).toBeVisible();
  });

  it('shows a scroll cue only while more detail is below the visible area', () => {
    let resize = () => {};
    vi.stubGlobal('ResizeObserver', class {
      constructor(callback: () => void) { resize = callback; }
      observe() {}
      disconnect() {}
    });
    try {
      const { rerender } = render(<PokedexEntry entry={amazon} onClose={vi.fn()} onStep={vi.fn()} />);
      const region = screen.getByRole('region');
      const cue = () => screen.queryByText('Scroll for more');
      expect(cue()).toBeNull();
      let height = 300;
      Object.defineProperties(region, { scrollHeight: { value: 500 }, clientHeight: { get: () => height } });
      act(() => resize());
      expect(cue()).toBeInTheDocument();
      region.scrollTop = 200;
      fireEvent.scroll(region);
      expect(cue()).toBeNull();
      rerender(<PokedexEntry entry={draftKings} onClose={vi.fn()} onStep={vi.fn()} />);
      expect(region.scrollTop).toBe(0);
      expect(cue()).toBeInTheDocument();
      height = 500;
      act(() => resize());
      expect(cue()).toBeNull();
    } finally {
      vi.unstubAllGlobals();
    }
  });

  it('renders the optional entry link when one is provided', () => {
    const linkedEntry: CareerEntry = {
      ...amazon,
      link: { label: 'View Amazon', href: 'https://example.com/amazon' },
    };

    render(<PokedexEntry entry={linkedEntry} onClose={vi.fn()} />);

    expect(screen.getByRole('link', { name: 'View Amazon' })).toHaveAttribute(
      'href',
      'https://example.com/amazon',
    );
  });

  it('does not render an entry link when one is not provided', () => {
    render(<PokedexEntry entry={amazon} onClose={vi.fn()} />);

    expect(screen.queryByRole('link')).not.toBeInTheDocument();
  });

  it('does not present dates or locations for project entries', () => {
    const projectWithExperienceMetadata: CareerEntry = {
      ...rosterTabs[1].entries[0],
      dates: 'Jan 2026 - Present',
      location: 'Boston, MA',
    };

    render(<PokedexEntry entry={projectWithExperienceMetadata} onClose={vi.fn()} />);

    expect(screen.queryByText('Jan 2026 - Present')).not.toBeInTheDocument();
    expect(screen.queryByText('Boston, MA')).not.toBeInTheDocument();
  });

  it('renders one visible label when a move name and skill are identical', () => {
    render(<PokedexEntry entry={amazon} onClose={vi.fn()} />);
    const move = screen.getByRole('listitem', { name: 'Move: MCP / AgentCore Gateway' });

    expect(within(move).getAllByText('MCP / AgentCore Gateway')).toHaveLength(1);
  });

  it('keeps a distinct verified skill visible alongside its move name', () => {
    const entryWithDistinctMove: CareerEntry = {
      ...amazon,
      moves: [{ name: 'Graph workflow', skill: 'LangGraph' }],
    };

    render(<PokedexEntry entry={entryWithDistinctMove} onClose={vi.fn()} />);
    const move = screen.getByRole('listitem', { name: 'Move: Graph workflow' });

    expect(within(move).getByText('Graph workflow')).toBeVisible();
    expect(within(move).getByText('LangGraph')).toBeVisible();
  });

  it('lets keyboard visitors scroll the details before reaching the footer', async () => {
    const user = userEvent.setup();
    render(<PokedexEntry entry={draftKings} onClose={vi.fn()} onStep={vi.fn()} />);

    expect(screen.getByRole('button', { name: 'Close' })).toHaveFocus();
    await user.tab();
    expect(screen.getByRole('region', { name: 'Entry details' })).toHaveFocus();
    await user.keyboard('{PageDown}');
    await user.tab();
    expect(screen.getByRole('button', { name: 'Previous' })).toHaveFocus();
  });

  it('focuses Close on open and wraps Tab focus inside the dialog', async () => {
    const user = userEvent.setup();
    const linkedEntry: CareerEntry = {
      ...amazon,
      link: { label: 'View Amazon', href: 'https://example.com/amazon' },
    };

    render(<PokedexEntry entry={linkedEntry} onClose={vi.fn()} />);
    const close = screen.getByRole('button', { name: 'Close' });
    const link = screen.getByRole('link', { name: 'View Amazon' });

    expect(close).toHaveFocus();

    await user.tab({ shift: true });
    expect(link).toHaveFocus();
    await user.tab();
    expect(close).toHaveFocus();
    await user.tab();
    expect(screen.getByRole('region', { name: 'Entry details' })).toHaveFocus();
    await user.tab();
    expect(link).toHaveFocus();
  });

  it('requests close when Escape is pressed', async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();
    render(<PokedexEntry entry={amazon} onClose={onClose} />);

    await user.keyboard('{Escape}');

    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('requests close only when a click lands outside the dialog bounds', () => {
    const onClose = vi.fn();
    render(<PokedexEntry entry={amazon} onClose={onClose} />);
    const dialog = screen.getByRole('dialog', { name: 'AWS details' });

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

    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('does not request close when clicking visible dialog content', () => {
    const onClose = vi.fn();
    render(<PokedexEntry entry={amazon} onClose={onClose} />);
    const dialog = screen.getByRole('dialog', { name: 'AWS details' });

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

    fireEvent.click(screen.getByText(/built a python service/i), {
      clientX: 200,
      clientY: 200,
    });

    expect(onClose).not.toHaveBeenCalled();
  });
});
