import { bhangraSets, lifts, samples, trails, type ListPanel } from '../data/interestAlbums';
import { SpotifyPanel } from './SpotifyPanel';

export function Selector({
  options,
  value,
  onChange,
}: {
  options: string[];
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <div className="album__selector">
      {options.map((option) => (
        <button key={option} aria-pressed={value === option} onClick={() => onChange(option)}>
          {option}
        </button>
      ))}
    </div>
  );
}

export function InterestDetails({ id, slide, favorites }: { id: string; slide: number; favorites?: ListPanel }) {
  if (id === 'music') return <SpotifyPanel />;
  if (id === 'bhangra') {
    return (
      <div className="album__details">
        <h3>Favorite sets</h3>
        <ol className="album__sets">
          {bhangraSets.map(({ team, event, video }) => (
            <li key={video}>
              <a href={`https://www.youtube.com/watch?v=${video}`} target="_blank" rel="noopener noreferrer">
                <span>{team}<br />{event}</span>
                <span>Watch <span aria-hidden="true">↗</span></span>
              </a>
            </li>
          ))}
        </ol>
      </div>
    );
  }
  let panel: ListPanel | undefined = favorites ?? samples[id];
  if (id === 'gym') panel = { title: 'Favorite lifts', rows: lifts[slide] ?? [] };
  if (id === 'hiking' && trails[slide]) {
    const [location, distance, elevation] = trails[slide];
    panel = {
      title: 'Trail journal',
      rows: [
        ['Location', location],
        ['Distance', distance],
        ['Elevation gain', elevation],
      ],
    };
  }
  if (!panel?.rows.length) return null;
  return (
    <div className="album__details">
      <h3>
        {panel.title}
        {!favorites && <small>Sample</small>}
      </h3>
      <ol>
        {panel.rows.map(([title, value]) => (
          <li key={title}>
            <span>{title}</span>
            <span>{value}</span>
          </li>
        ))}
      </ol>
    </div>
  );
}
