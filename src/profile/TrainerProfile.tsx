import { useEffect, useRef, useState } from 'react';
import { track, type PortfolioEvent } from '../analytics/track';
import { getRoster, trainerProfile as profile } from '../data/portfolioData';
import { CareerPC } from '../pc/CareerPC';
import { PixelSprite } from '../pc/PixelSprite';
import { usePreferences } from '../preferences/usePreferences';
import { TrainerWalkScene } from './TrainerWalkScene';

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

export function TrainerProfile() {
  const { reducedMotion } = usePreferences();
  const [flipped, setFlipped] = useState(false);
  return (
    <main className="trainer-screen" data-reduced-motion={reducedMotion}>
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
            {getRoster('interests')?.entries.map(({ id, spriteId, creatureName, role }) => (
              <li key={id}>
                <span aria-hidden="true">
                  <PixelSprite spriteId={spriteId} label={creatureName} animate={flipped && !reducedMotion} />
                </span>
                <div><span>{creatureName}</span><p>{role}</p></div>
              </li>
            ))}
          </ul>
        </div>
        <ProfessionalLinks />
      </section>
      <CareerPC />
    </main>
  );
}
