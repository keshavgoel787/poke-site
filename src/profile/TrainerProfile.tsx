import { useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { track, type PortfolioEvent } from '../analytics/track';
import { trainerProfile as profile } from '../data/portfolioData';
import { interests } from '../data/interestAlbums';
import { InterestDialog } from './InterestDialog';
import { CareerPC } from '../pc/CareerPC';
import { PixelSprite } from '../pc/PixelSprite';
import { usePreferences } from '../preferences/usePreferences';
import { TrainerWalkScene } from './TrainerWalkScene';
import { useLocalSky } from './useLocalSky';
import { SeasonalWeather } from './SeasonalWeather';

const events: Record<string, PortfolioEvent> = {
  Résumé: 'resume-open', GitHub: 'github-click', LinkedIn: 'linkedin-click', Email: 'email-click',
};

function ProfessionalLinks() {
  const [feedback, setFeedback] = useState<{ text: string; copied: boolean } | null>(null);
  const lastCopy = useRef(0);

  useEffect(() => {
    if (!feedback?.copied) return;
    const timer = window.setTimeout(() => setFeedback(null), 2000);
    return () => window.clearTimeout(timer);
  }, [feedback]);

  const copy = async (address: string) => {
    const attempt = ++lastCopy.current;
    try {
      await navigator.clipboard.writeText(address);
      if (attempt === lastCopy.current) setFeedback({ text: 'Email copied!', copied: true });
      track('email-copy');
    } catch {
      if (attempt === lastCopy.current) setFeedback({ text: address, copied: false });
    }
  };

  return (
    <nav aria-label="Professional links">
      <ul>
        {profile.links.map(({ label, href }) => {
          const email = href.startsWith('mailto:');
          return (
            <li key={label}>
              <a href={href} onClick={() => track(events[label])}
                {...(!email && { target: '_blank', rel: 'noopener noreferrer' })}>
                {label}
              </a>
              {label === 'Résumé' && (
                <a href={href} download="Keshav-Goel-Resume.pdf" aria-label="Download résumé"
                  title="Download résumé" onClick={() => track('resume-download')}>
                  <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
                    <path d="M7 1h2v6h3v2h-2v2H6V9H4V7h3zM1 11h2v2h10v-2h2v4H1z"/>
                  </svg>
                </a>
              )}
              {email && (
                <button type="button" aria-label="Copy email" title="Copy email" onClick={() => copy(href.slice(7))}>
                  <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
                    <path fillRule="evenodd" d="M1 1h10v3H9V3H3v7h1v2H1zM5 5h10v10H5zM7 7v6h6V7z"/>
                  </svg>
                </button>
              )}
            </li>
          );
        })}
      </ul>
      {feedback && <p role="status">{feedback.text}</p>}
    </nav>
  );
}

function NightSky() {
  return (
    <svg className="night-sky" aria-hidden="true" shapeRendering="crispEdges">
      <defs>
        <pattern id="stars" width="225" height="172" patternUnits="userSpaceOnUse">
          <path fill="#a9d8f3" d="M15 24h2v2h-2zM112 86h3v3h-3zM52 136h2v2h-2zM190 58h2v2h-2zM158 9h2v2h-2z"/>
          <path fill="#fffbd8" d="M80 50h2v3h3v2h-3v3h-2v-3h-3v-2h3zM28 95h3v3h-3zM180 143h3v3h-3z"/>
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill="url(#stars)" />
      <svg className="night-sky__moon" viewBox="0 0 16 16" width="48" height="48">
        <path fill="#fffbd8" d="M6 1h4v1H8v1H7v2H6v4h1v2h2v1h4v-1h2v1h-1v1h-2v1h-2v1H6v-1H4v-1H3v-1H2v-2H1V6h1V4h1V3h1V2h2z"/>
        <path fill="#ffd76a" d="M2 9h1v2h1v1h2v1h6v1h-2v1H6v-1H4v-1H3v-1H2z"/>
      </svg>
    </svg>
  );
}

export function TrainerProfile() {
  const { reducedMotion } = usePreferences();
  const sky = useLocalSky();
  const [flipped, setFlipped] = useState(false);
  const { key } = useLocation();
  const [album, setAlbum] = useState<{ index: number; trigger: HTMLButtonElement; key: string } | null>(null);
  // Clear before a history navigation can mount a second modal.
  if (album && album.key !== key) setAlbum(null);
  return (
    <main className="trainer-screen" data-reduced-motion={reducedMotion} data-sky={sky}>
      {sky === 'night' && <NightSky />}
      <SeasonalWeather sky={sky} reducedMotion={reducedMotion} />
      <section className="trainer-card" aria-labelledby="trainer-card-title">
        <header className="trainer-card__header">
          <span id="trainer-card-title">Trainer Card</span>
          <span>ID KESHAVGOEL787</span>
          <button type="button" className="trainer-card__flip" onClick={() => setFlipped(value => !value)}
            aria-label={flipped ? 'Back to trainer profile' : 'Flip to interests'}>
            <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
              <path d="M10 1h2v2h2v2h2v2h-2v2h-2v2h-2V7H4v2H2v3h2v1h6v2H3v-1H1v-2H0V8h2V6h2V5h6z"/>
            </svg>
            {flipped ? 'Back' : 'Flip'}
          </button>
        </header>
        <div className="trainer-card__faces">
          <div className="trainer-card__body" aria-hidden={flipped}>
            <div className="trainer-card__intro">
              <h1>{profile.name}</h1>
              <p>Software Engineering &amp; Data Science</p>
            </div>
            <p className="trainer-card__history">Previously at AWS, DraftKings and Johnson &amp; Johnson</p>
            <div className="trainer-card__fields">
              <span>{profile.school}</span><span>{profile.major}</span>
              <span>{profile.graduation}</span><span>{profile.hometown}</span>
            </div>
            <div className="trainer-card__walk-viewport">
              <TrainerWalkScene trainerSrc="/trainer-walk.png" label="Keshav walking" />
            </div>
          </div>
          <ul className="trainer-card__interests" aria-label="Interests" aria-hidden={!flipped}>
            {interests.map(({ id, spriteId, creatureName, role }, index) => (
              <li key={id}>
                <button type="button" aria-label={creatureName} aria-haspopup="dialog" disabled={!flipped}
                  onClick={event => setAlbum({ index, trigger: event.currentTarget, key })}>
                  <PixelSprite spriteId={spriteId} label={creatureName} animate={flipped && !reducedMotion} />
                  <span><span>{creatureName}</span><span>{role}</span></span>
                </button>
              </li>
            ))}
          </ul>
        </div>
        <ProfessionalLinks />
      </section>
      <CareerPC />
      {album && <InterestDialog index={album.index} trigger={album.trigger} onClose={() => setAlbum(null)} />}
    </main>
  );
}
