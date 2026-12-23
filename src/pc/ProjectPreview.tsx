import { useState } from 'react';
import type { CareerEntry } from '../data/portfolioData';

const stepIcons = [
  // Bowl, symptom journal, and chart on a 16 × 16 pixel grid.
  'M4 1h2v4H4zM9 1h2v4H9zM1 7h14v3h-1v2h-2v2H4v-2H2v-2H1z',
  'M3 2h3V1h4v1h3v13H3zM7 5v2H5v2h2v2h2V9h2V7H9V5z',
  'M1 2h2v11h12v2H1zM5 8h2v3H5zM9 5h2v6H9zM13 1h2v10h-2z',
];

export function ProjectPreview({ entry }: { entry: CareerEntry }) {
  const [failed, setFailed] = useState(false);
  const { media, walkthrough, creatureName } = entry;
  if (walkthrough) {
    return (
      <figure className="project-preview" aria-label={creatureName + ' walkthrough'}>
        <figcaption>How it works</figcaption>
        <ol>
          {walkthrough.map((step, index) => (
            <li key={step}>
              <svg aria-hidden="true" width="32" height="32" viewBox="0 0 16 16">
                <path d={stepIcons[index]} fill="currentColor" fillRule="evenodd" />
              </svg>
              {step}
            </li>
          ))}
        </ol>
      </figure>
    );
  }
  if (!media || failed) return null;
  return (
    <figure className="project-preview" data-project={entry.id} aria-label={creatureName + ' preview'}>
      <a href={media.src} target="_blank" rel="noopener noreferrer"
        aria-label={'View full size: ' + creatureName + ' screenshot'}>
        <img src={media.src} alt={media.alt} loading="lazy" onError={() => setFailed(true)} />
        <span>View full size ↗</span>
      </a>
    </figure>
  );
}
