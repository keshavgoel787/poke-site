import { useRef, type KeyboardEvent } from 'react';
import type { CareerEntry } from '../data/portfolioData';
import { PixelSprite } from './PixelSprite';
import { Trophy } from './Trophy';

type CreatureGridProps = {
  entries: CareerEntry[];
  onSelect?: (entryId: string) => void;
  interactive?: boolean;
  ariaLabel?: string;
};

function CardContents({ entry }: { entry: CareerEntry }) {
  return (
    <>
      <PixelSprite spriteId={entry.spriteId} label={entry.creatureName} animate />
      <span className="party-card__copy">
        <span className="party-card__name">{entry.creatureName}</span>
        <span id={`summary-${entry.id}`} className="party-card__summary">
          <span>{entry.role}</span>
          <span className="party-card__metadata">{entry.cardMetadata}</span>
          {entry.result && (
            <span className="party-card__result">
              {entry.award && <Trophy award={entry.award} />}
              {entry.result}
            </span>
          )}
        </span>
      </span>
    </>
  );
}

export function CreatureGrid({ entries, onSelect, interactive = true, ariaLabel = 'Career entries' }: CreatureGridProps) {
  const grid = useRef<HTMLUListElement>(null);

  const moveFocus = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    if (!grid.current || !event.key.startsWith('Arrow')) return;
    const columns = getComputedStyle(grid.current).gridTemplateColumns.trim().split(/\s+/).length;
    const column = index % columns;
    event.preventDefault();
    let target = index;
    if (event.key === 'ArrowUp') target -= columns;
    if (event.key === 'ArrowDown') target += columns;
    if (event.key === 'ArrowLeft' && column > 0) target--;
    if (event.key === 'ArrowRight' && column < columns - 1) target++;
    grid.current.children[target]?.querySelector('button')?.focus();
  };

  return (
    <ul ref={grid} className="party-grid" aria-label={ariaLabel}>
      {entries.map((entry, index) => (
        <li key={entry.id}>
          {interactive ? (
            <button
              id={`entry-${entry.id}`}
              type="button"
              aria-label={entry.creatureName}
              aria-describedby={`summary-${entry.id}`}
              aria-haspopup="dialog"
              onClick={() => onSelect?.(entry.id)}
              onKeyDown={(event) => moveFocus(event, index)}
            >
              <CardContents entry={entry} />
            </button>
          ) : (
            <div className="party-card--informational"><CardContents entry={entry} /></div>
          )}
        </li>
      ))}
    </ul>
  );
}
