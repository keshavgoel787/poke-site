import type { CareerEntry } from '../data/portfolioData';

export function Trophy({ award }: { award: NonNullable<CareerEntry['award']> }) {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" shapeRendering="crispEdges" aria-hidden="true">
      <path fill="currentColor" fillRule="evenodd" d="M3 1h10v1h3v5h-2v2h-3v1H9v2h3v1h1v2H3v-2h1v-1h3v-2H5V9H2V7H0V2h3zM1 3v3h2V3zm12 0v3h2V3z"/>
      <path fill={award === 'gold' ? '#ffc42c' : '#a9d8f3'} d="M4 2h8v5h-2v2H6V7H4zM5 13h6v1H5z"/>
    </svg>
  );
}
