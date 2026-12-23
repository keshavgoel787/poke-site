import { track } from '../analytics/track';
import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { playBleep } from '../audio/playBleep';
import { useMusicControl } from '../audio/MusicControl';
import { getRoster, portfolioTitle, publishedRosterTabs } from '../data/portfolioData';
import { pokemonPath, resolvePokemonRoute } from '../navigation/routes';
import { CreatureGrid } from './CreatureGrid';
import { PokedexEntry } from './PokedexEntry';
import { usePreferences } from '../preferences/usePreferences';

type RecoveryLocationState = {
  launcherId?: string;
  pokemonRouteRecovered?: boolean;
};

export function CareerPC() {
  const { tab, entryId } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const resolvedRoute = resolvePokemonRoute(tab, entryId);
  const box = getRoster(resolvedRoute.tab) ?? publishedRosterTabs[0];
  const interestsActive = box.id === 'interests';
  const selectedEntry = box.entries.find(entry => entry.id === resolvedRoute.entryId);
  const recoveryState = location.state as RecoveryLocationState | null;
  const showRecoveryMessage =
    resolvedRoute.recovered || recoveryState?.pokemonRouteRecovered === true;
  const [focusedBoxId, setFocusedBoxId] = useState(box.id);
  const boxTabRefs = useRef<Array<HTMLAnchorElement | null>>([]);
  const launcher = useRef<{ id: string; internal: boolean } | null>(null);
  const {
    soundEnabled,
    setSoundEnabled,
    musicEnabled,
    setMusicEnabled,
  } = usePreferences();
  const music = useMusicControl(musicEnabled, setMusicEnabled);

  useEffect(() => {
    document.title = portfolioTitle(selectedEntry);
  }, [selectedEntry]);

  const playEnabledBleep = () => {
    if (soundEnabled) {
      playBleep();
    }
  };

  const toggleSound = () => {
    const nextSoundEnabled = !soundEnabled;

    setSoundEnabled(nextSoundEnabled);
    if (nextSoundEnabled) {
      playBleep();
    }
  };

  useEffect(() => {
    if (resolvedRoute.recovered) {
      navigate(pokemonPath(resolvedRoute.tab, resolvedRoute.entryId), {
        replace: true,
        state: { pokemonRouteRecovered: true } satisfies RecoveryLocationState,
      });
    }
  }, [navigate, resolvedRoute.tab, resolvedRoute.entryId, resolvedRoute.recovered]);

  useEffect(() => {
    setFocusedBoxId(box.id);
  }, [box.id]);

  const launcherId = recoveryState?.launcherId;
  useEffect(() => {
    if (selectedEntry) {
      launcher.current = { id: launcherId ?? selectedEntry.id, internal: Boolean(launcherId) };
    } else if (launcher.current) {
      const { id, internal } = launcher.current;
      document.getElementById(`entry-${id}`)?.focus({ preventScroll: internal });
      launcher.current = null;
    }
  }, [selectedEntry, launcherId]);

  const selectEntry = (id: string) => {
    playEnabledBleep();
    track(box.id === 'projects' ? 'project-open' : 'experience-open', id);
    navigate(pokemonPath(box.id, id), {
      replace: Boolean(selectedEntry),
      state: selectedEntry ? location.state : { launcherId: id },
    });
  };

  const stepEntry = (delta: -1 | 1) => {
    const index = box.entries.findIndex(entry => entry.id === selectedEntry?.id);
    selectEntry(box.entries[(index + delta + box.entries.length) % box.entries.length].id);
  };

  const closeEntry = () => {
    if (launcherId) navigate(-1);
    else navigate(pokemonPath(box.id), { replace: true });
  };

  const moveTabFocus = (event: KeyboardEvent<HTMLAnchorElement>, currentIndex: number) => {
    if (event.key === ' ') {
      const selectedTab = publishedRosterTabs[currentIndex];

      event.preventDefault();
      setFocusedBoxId(selectedTab.id);
      boxTabRefs.current[currentIndex]?.focus();
      playEnabledBleep();
      navigate(pokemonPath(selectedTab.id));
      return;
    }

    let nextIndex: number | undefined;

    if (event.key === 'ArrowLeft') {
      nextIndex = (currentIndex - 1 + publishedRosterTabs.length) % publishedRosterTabs.length;
    } else if (event.key === 'ArrowRight') {
      nextIndex = (currentIndex + 1) % publishedRosterTabs.length;
    } else if (event.key === 'Home') {
      nextIndex = 0;
    } else if (event.key === 'End') {
      nextIndex = publishedRosterTabs.length - 1;
    }

    if (nextIndex === undefined) {
      return;
    }

    event.preventDefault();
    setFocusedBoxId(publishedRosterTabs[nextIndex].id);
    boxTabRefs.current[nextIndex]?.focus();
  };

  return (
    <section className="career-pc" data-booting aria-labelledby="career-pc-title">
      <header className="career-pc__header">
        <h2 id="career-pc-title">Keshav&apos;s Pokémon</h2>
        <div className="music-control">{music.audio}{music.button}</div>
        <button type="button" aria-label="SFX" aria-pressed={soundEnabled} onClick={toggleSound}>
          SFX
        </button>
      </header>

      {showRecoveryMessage ? (
        <p role="status">
          That PC entry could not be found. Showing {box.label}.
        </p>
      ) : null}

      <nav className="career-pc__roster-nav" aria-label="Pokémon roster">
        <div role="tablist" aria-label="Roster tabs">
          {publishedRosterTabs.map((careerBox, index) => (
            <Link
              key={careerBox.id}
              ref={(element) => {
                boxTabRefs.current[index] = element;
              }}
              id={`box-tab-${careerBox.id}`}
              role="tab"
              aria-selected={careerBox.id === box.id}
              aria-controls="box-panel-active"
              tabIndex={careerBox.id === focusedBoxId ? 0 : -1}
              to={pokemonPath(careerBox.id)}
              onFocus={() => setFocusedBoxId(careerBox.id)}
              onClick={playEnabledBleep}
              onKeyDown={(event) => moveTabFocus(event, index)}
            >
              {careerBox.label}
            </Link>
          ))}
        </div>
      </nav>

      <section
        key={box.id}
        id="box-panel-active"
        role="tabpanel"
        aria-labelledby={`box-tab-${box.id}`}
        aria-hidden={selectedEntry ? true : undefined}
        inert={selectedEntry ? true : undefined}
      >
        <CreatureGrid
          entries={box.entries}
          onSelect={interestsActive ? undefined : selectEntry}
          interactive={!interestsActive}
          ariaLabel={interestsActive ? 'Interest entries' : 'Career entries'}
        />
      </section>
      {selectedEntry && (
        <PokedexEntry entry={selectedEntry} onStep={stepEntry} onClose={closeEntry} musicButton={music.button} />
      )}
    </section>
  );
}
