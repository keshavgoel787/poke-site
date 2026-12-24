import { useEffect, useRef, useState } from 'react';
import { interests } from '../data/interestAlbums';
import { PixelSprite } from '../pc/PixelSprite';

type Props = { index: number; trigger: HTMLButtonElement; onClose: () => void };

export function InterestDialog({ index, trigger, onClose }: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  const [current, setCurrent] = useState(index);
  const [slide, setSlide] = useState(0);
  const [expanded, setExpanded] = useState(false);
  const [failed, setFailed] = useState(false);
  const { creatureName, spriteId, description, photos } = interests[current];
  const count = photos?.length || 3;
  const photo = failed ? undefined : photos?.[slide];
  const item = photos?.length ? 'photo' : 'preview';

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
    show(0);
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
        else if (event.key === 'ArrowRight') show(slide + 1);
        else if (event.key === 'ArrowLeft') show(slide - 1);
        else return;
        event.preventDefault();
      }}
    >
      <header>
        <PixelSprite spriteId={spriteId} label={creatureName} animate={false} />
        <h2 className="pokedex-entry__organization" id="interest-title" aria-live="polite">
          {creatureName}
        </h2>
        <button onClick={onClose} aria-label="Close album">
          Close
        </button>
      </header>
      <div className="pokedex-entry__body" key={current}>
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
            <span className="album__preview" data-scene={slide % 3} aria-hidden="true">
              <PixelSprite spriteId={spriteId} label={creatureName} animate={false} />
            </span>
          )}
          <span className="album__zoom">{expanded ? '−' : '+'}</span>
        </button>
        <p id="photo-caption" aria-live="polite">
          {photo ? 'Photo' : failed ? 'Photo unavailable' : 'Preview'} {slide + 1} / {count}
          {photo && ' · ' + (photo.caption || photo.alt)}
        </p>
        {count > 1 && (
          <div className="album__controls">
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
                <span />
              </button>
            ))}
            <button aria-label={'Next ' + item} onClick={() => show(slide + 1)}>
              ▶
            </button>
          </div>
        )}
        {!expanded && <p className="album__description">{description}</p>}
      </div>
      <footer>
        <button onClick={() => changeInterest(-1)}>Previous interest</button>
        <button onClick={() => changeInterest(1)}>Next interest</button>
      </footer>
    </dialog>
  );
}
