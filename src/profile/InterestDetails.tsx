import { useState } from 'react';
import { bhangraSets, books, games, lifts, samples, trails, type ListPanel } from '../data/interestAlbums';
import { PixelSprite } from '../pc/PixelSprite';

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

function MusicPreview() {
  return (
    <div className="album__player">
      <PixelSprite spriteId="music" label="Headphones" animate={false} />
      <div>
        <small>Recently played · Sample</small>
        <h3>Show Me How</h3>Men I Trust
        <div aria-hidden="true">
          {[2, 3, 1, 4, 3, 5, 4, 2, 3, 1, 3, 4, 2, 1, 2, 3, 2, 1].map((height, i) => (
            <i key={i} style={{ height: height * 6 }} />
          ))}
        </div>
      </div>
    </div>
  );
}

export function InterestDetails({ id, slide }: { id: string; slide: number }) {
  const [game, setGame] = useState('Pokémon');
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
  let panel: ListPanel | undefined = samples[id];
  if (id === 'games-collecting') panel = games[game];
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
      {id === 'games-collecting' && (
        <Selector options={Object.keys(games)} value={game} onChange={setGame} />
      )}
      {id === 'music' && <MusicPreview />}
      {id === 'reading' && books[slide] && <p>{books[slide].join(' · ')} <small>Sample</small></p>}
      <h3>
        {panel.title}
        <small>Sample</small>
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
