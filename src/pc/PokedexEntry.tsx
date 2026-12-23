import { track } from '../analytics/track';
import { useEffect, useRef, useState, type KeyboardEvent, type MouseEvent, type ReactNode } from 'react';
import { publishedRosterTabs, type CareerEntry } from '../data/portfolioData';
import { PixelSprite } from './PixelSprite';
import { ProjectPreview } from './ProjectPreview';
import { Trophy } from './Trophy';

const dex = publishedRosterTabs.flatMap(tab => tab.entries);

type PokedexEntryProps = {
  entry: CareerEntry;
  onStep?: (delta: -1 | 1) => void;
  musicButton?: ReactNode;
  onClose: () => void;
};

const focusableSelector = 'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])';

export function PokedexEntry({ entry, onClose, onStep, musicButton }: PokedexEntryProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const bodyRef = useRef<HTMLDivElement>(null);
  const [more, setMore] = useState(false);
  const number = dex.findIndex(item => item.id === entry.id) + 1;
  const displayedHighlight = entry.highlight.replace(/hours per week/gi, 'hrs/week');

  useEffect(() => {
    const dialog = dialogRef.current;

    if (!dialog) {
      return;
    }

    if (typeof dialog.showModal === 'function') {
      dialog.showModal();
    } else {
      dialog.setAttribute('open', '');
    }

    closeRef.current?.focus({ preventScroll: true });

    return () => {
      if (dialog.open && typeof dialog.close === 'function') {
        dialog.close();
      } else {
        dialog.removeAttribute('open');
      }
    };
  }, []);

  useEffect(() => {
    const body = bodyRef.current!;
    body.scrollTop = 0;
    const measure = () => setMore(body.scrollHeight - body.clientHeight - body.scrollTop > 1);
    measure();
    body.addEventListener('scroll', measure);
    const observer = typeof ResizeObserver === 'function' ? new ResizeObserver(measure) : null;
    observer?.observe(body);
    // Content can reflow (fonts, failed screenshot) without resizing the viewport.
    observer?.observe(body.firstElementChild!);
    return () => {
      body.removeEventListener('scroll', measure);
      observer?.disconnect();
    };
  }, [entry.id]);

  const closeFromBackdrop = (event: MouseEvent<HTMLDialogElement>) => {
    if (event.target !== event.currentTarget) {
      return;
    }

    const bounds = event.currentTarget.getBoundingClientRect();
    const outside =
      event.clientX < bounds.left ||
      event.clientX > bounds.right ||
      event.clientY < bounds.top ||
      event.clientY > bounds.bottom;

    if (outside) {
      onClose();
    }
  };

  const containFocus = (event: KeyboardEvent<HTMLDialogElement>) => {
    if (event.key === 'Escape') {
      event.preventDefault();
      onClose();
      return;
    }

    if (event.key !== 'Tab') {
      return;
    }

    const focusableElements = Array.from(
      dialogRef.current?.querySelectorAll<HTMLElement>(focusableSelector) ?? [],
    );
    const first = focusableElements[0];
    const last = focusableElements.at(-1);

    if (!first || !last) {
      return;
    }

    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  };

  return (
    <dialog
      ref={dialogRef}
      className="pokedex-entry"
      aria-modal="true"
      aria-label={`${entry.creatureName} details`}
      onClick={closeFromBackdrop}
      onKeyDown={containFocus}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
    >
      <header>
        {number > 0 && <span className="dex-number">No. {String(number).padStart(3, '0')}</span>}
        <h2 className="pokedex-entry__organization" aria-live="polite">
          {entry.creatureName}
        </h2>
        <button ref={closeRef} type="button" onClick={onClose}>Close</button>
      </header>
      <div className="pokedex-entry__body" ref={bodyRef} role="region" aria-label="Entry details" tabIndex={0}>
        <div className="pokedex-entry__content">
          <div className="pokedex-entry__intro">
            <PixelSprite key={entry.id} spriteId={entry.spriteId} label={entry.creatureName} animate />
            <div>
              <div aria-label="Types"><span>{entry.category}</span> <span>{entry.professionalType}</span></div>
              {entry.organization !== entry.creatureName && <p>{entry.organization}</p>}
              <p>{entry.role}</p>
              {entry.category === 'Experience' && (
                <div className="pokedex-entry__meta"><span>{entry.dates}</span><span>{entry.location}</span></div>
              )}
            </div>
          </div>
          {entry.link && (
            <div className="project-actions">
              <a href={entry.link.href} target="_blank" rel="noopener noreferrer"
                onClick={() => track('project-repository-click', entry.id)}>
                {entry.link.label}
              </a>
            </div>
          )}
          {entry.category === 'Project' && <ProjectPreview key={entry.id} entry={entry} />}
          <div className="pokedex-entry__highlight">
            {entry.context && <p>{entry.context}</p>}
            <p className="entry-result" data-award={entry.award}>
              {entry.award && (
                <span role="img" aria-label={entry.award === 'gold' ? 'Gold trophy' : 'Silver trophy'}>
                  <Trophy award={entry.award} />
                </span>
              )}
              {displayedHighlight}
            </p>
          </div>
          <ul aria-label="Moves">
            {entry.moves.map(move => (
              <li key={move.name} aria-label={`Move: ${move.name}`}>
                <strong>{move.name}</strong>
                {move.skill !== move.name && <span>{move.skill}</span>}
              </li>
            ))}
          </ul>
        </div>
      </div>
      {onStep && (
        <footer>
          {more && <span className="scroll-cue">Scroll for more</span>}
          <button type="button" onClick={() => onStep(-1)}>Previous</button>
          {musicButton}
          <button type="button" onClick={() => onStep(1)}>Next</button>
        </footer>
      )}
    </dialog>
  );
}
