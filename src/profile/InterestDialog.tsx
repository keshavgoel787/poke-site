import { useEffect, useRef, useState } from 'react';
import { InterestPreview } from './InterestPreview';
import { InterestDetails, Selector } from './InterestDetails';
import { games, hiking, interests, watchlists } from '../data/interestAlbums';
import { PixelSprite } from '../pc/PixelSprite';

type Props = { index: number; trigger: HTMLButtonElement; onClose: () => void };

export function InterestDialog({ index, trigger, onClose }: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  const [current, setCurrent] = useState(index);
  const [slide, setSlide] = useState(0);
  const [expanded, setExpanded] = useState(false);
  const [failed, setFailed] = useState(false);
  const [activity, setActivity] = useState('Gym');
  const [game, setGame] = useState('Pokémon');
  const [shelf, setShelf] = useState('Books');
  const entry = interests[current];
  const { creatureName, id } = entry;
  const trail = id === 'fitness' && activity === 'Hiking';
  const spriteId = trail ? 'hiking' : entry.spriteId;
  const selectedGame = id === 'games-collecting' ? games[game] : undefined;
  const watchlist = id === 'reading' ? watchlists[shelf] : undefined;
  const album = selectedGame ?? watchlist ?? (trail ? hiking : entry);
  const { photos, previews, description, story, thumbnails, links, panel } = album;
  const count = photos?.length || previews.length;
  const photo = failed ? undefined : photos?.[slide];
  const item = watchlist ? 'poster' : id === 'reading' ? 'book' : photos?.length ? 'photo' : 'preview';
  const itemLabel = item.charAt(0).toUpperCase() + item.slice(1) + (failed ? ' unavailable' : '');
  const caption = photos?.[slide]?.caption ?? photo?.alt ?? previews[slide];

  useEffect(() => {
    const dialog = ref.current!;
    if (dialog.showModal) dialog.showModal();
    else dialog.setAttribute('open', '');
    dialog.querySelector('button')?.focus();
    return () => {
      dialog.close?.();
      trigger.focus({ preventScroll: true });
    };
  }, [trigger]);

  function show(next: number) {
    setSlide((next + count) % count);
    setFailed(false);
  }
  function changeInterest(delta: number) {
    setCurrent((current + delta + interests.length) % interests.length);
    setActivity('Gym');
    setGame('Pokémon');
    setShelf('Books');
    setSlide(0);
    setFailed(false);
    setExpanded(false);
  }
  function dismiss() {
    if (expanded) setExpanded(false);
    else onClose();
  }
  return (
    <dialog
      className="pokedex-entry album"
      ref={ref}
      aria-labelledby="interest-title"
      data-expanded={expanded}
      onCancel={(event) => {
        event.preventDefault();
        dismiss();
      }}
      onKeyDown={(event) => {
        if (event.key === 'Escape') dismiss();
        else if (count > 1 && event.key === 'ArrowRight') show(slide + 1);
        else if (count > 1 && event.key === 'ArrowLeft') show(slide - 1);
        else return;
        event.preventDefault();
      }}
    >
      <header>
        <PixelSprite spriteId={spriteId} label={creatureName} animate />
        <h2 className="pokedex-entry__organization" id="interest-title" aria-live="polite">
          {creatureName}
        </h2>
        <button onClick={onClose} aria-label="Close album">
          Close
        </button>
      </header>
      <div className="pokedex-entry__body" key={current}>
        {id === 'reading' && !expanded && (
          <Selector
            options={['Books', ...Object.keys(watchlists)]}
            value={shelf}
            onChange={(next) => {
              setShelf(next);
              setSlide(0);
              setFailed(false);
            }}
          />
        )}
        {id === 'fitness' && !expanded && (
          <Selector
            options={['Gym', 'Hiking']}
            value={activity}
            onChange={(next) => {
              setActivity(next);
              show(0);
            }}
          />
        )}
        {selectedGame && !expanded && (
          <Selector
            options={Object.keys(games)}
            value={game}
            onChange={(next) => {
              setGame(next);
              show(0);
            }}
          />
        )}
        {selectedGame && !expanded && <p className="album__intro">{selectedGame.intro}</p>}
        {watchlist && !expanded && <p className="album__intro">Some of my favorite {shelf.toLowerCase()}</p>}
        {count > 0 && (
          <>
            <button
              className="album__frame"
              aria-label={(expanded ? 'Shrink ' : 'Expand ') + item}
              aria-expanded={expanded}
              aria-describedby="photo-caption"
              onClick={() => setExpanded(!expanded)}
            >
              {photo ? (
                <img key={photo.src} src={photo.src} alt={photo.alt} onError={() => setFailed(true)} />
              ) : (
                <InterestPreview id={spriteId} slide={slide} />
              )}
              <span className="album__zoom">{expanded ? '−' : '+'}</span>
            </button>
            <p id="photo-caption" aria-live="polite">
              {itemLabel} {slide + 1} / {count}
              {caption && ' · ' + caption}
            </p>
            {count > 1 && (
              <div className="album__controls" data-thumbnails={thumbnails && !expanded}>
                <button aria-label={'Previous ' + item} onClick={() => show(slide - 1)}>
                  ◀
                </button>
                {Array.from({ length: count }, (_, n) => (
                  <button
                    key={n}
                    aria-label={'Show ' + item + ' ' + (n + 1)}
                    aria-current={n === slide}
                    onClick={() => show(n)}
                  >
                    {thumbnails && !expanded ? (
                      photos?.[n] ? (
                        <img alt="" src={photos[n].src} />
                      ) : (
                        <InterestPreview id={spriteId} slide={n} />
                      )
                    ) : (
                      <span />
                    )}
                  </button>
                ))}
                <button aria-label={'Next ' + item} onClick={() => show(slide + 1)}>
                  ▶
                </button>
              </div>
            )}
          </>
        )}
        {!expanded && description && <p className="album__description">{description}</p>}
        {!expanded && story && <p className="album__story">{story}</p>}
        {!expanded && links?.map((link) => (
          <a key={link.href} href={link.href} target="_blank" rel="noopener noreferrer">
            <span>{link.label} <span aria-hidden="true">↗</span></span>
          </a>
        ))}
        <div hidden={expanded}><InterestDetails favorites={panel} id={spriteId} slide={slide} /></div>
      </div>
      <footer>
        <button onClick={() => changeInterest(-1)}>Previous interest</button>
        <button onClick={() => changeInterest(1)}>Next interest</button>
      </footer>
    </dialog>
  );
}
