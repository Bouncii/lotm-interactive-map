import type { Map as LeafletMap } from 'leaflet';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { ControlPanel } from './components/ControlPanel';
import { LoreDrawer } from './components/LoreDrawer';
import { SearchBar } from './components/SearchBar';
import { VolumeSelector } from './components/VolumeSelector';
import { WorldMap } from './components/WorldMap';
import { MAP_CONFIG } from './config/map';
import { CATEGORIES } from './data/categories';
import { LOTM_LOCATIONS } from './data/lotmLocations';
import type { LocationCategory, LotmLocation, VolumeId } from './data/types';
import { MAX_VOLUME } from './data/volumes';
import { toLatLng } from './lib/coords';
import { isRevealed, type SpoilerMode } from './lib/spoilers';
import { usePersistentState } from './lib/usePersistentState';

const isVolume = (v: unknown): v is VolumeId => typeof v === 'number' && v >= 1 && v <= MAX_VOLUME;

if (import.meta.env.DEV) {
  const ids = LOTM_LOCATIONS.map((l) => l.id);
  const dupes = ids.filter((id, i) => ids.indexOf(id) !== i);
  if (dupes.length) console.error('Identifiants de lieux en double :', dupes);
}

export default function App() {
  // Volume 1 par défaut : on suppose le pire (lecteur débutant).
  const [volume, setVolume] = usePersistentState<VolumeId>('lotm.volume', 1, isVolume);
  const [spoilerMode, setSpoilerMode] = usePersistentState<SpoilerMode>(
    'lotm.spoilerMode',
    'fog',
    (v): v is SpoilerMode => v === 'fog' || v === 'hide',
  );
  const [showJourney, setShowJourney] = usePersistentState<boolean>(
    'lotm.showJourney',
    true,
    (v): v is boolean => typeof v === 'boolean',
  );
  const [activeCategories, setActiveCategories] = useState<Set<LocationCategory>>(
    () => new Set(CATEGORIES.map((c) => c.id)),
  );
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [map, setMap] = useState<LeafletMap | null>(null);

  const selected = useMemo(() => {
    const loc = LOTM_LOCATIONS.find((l) => l.id === selectedId);
    return loc && isRevealed(loc, volume) ? loc : null;
  }, [selectedId, volume]);

  // Si le lecteur recule dans les volumes, on referme un dossier devenu spoiler.
  useEffect(() => {
    if (selectedId && !selected) setSelectedId(null);
  }, [selected, selectedId]);

  const toggleCategory = useCallback((c: LocationCategory) => {
    setActiveCategories((prev) => {
      const next = new Set(prev);
      if (next.has(c)) next.delete(c);
      else next.add(c);
      return next;
    });
  }, []);

  const focusLocation = useCallback(
    (loc: LotmLocation) => {
      setActiveCategories((prev) => (prev.has(loc.category) ? prev : new Set(prev).add(loc.category)));
      setSelectedId(loc.id);
      map?.flyTo(toLatLng(loc.coords), Math.max(map.getZoom(), MAP_CONFIG.focusZoom), { duration: 1.2 });
    },
    [map],
  );

  const closeDrawer = useCallback(() => setSelectedId(null), []);

  return (
    <div className={`app${selected ? ' has-drawer' : ''}`}>
      <header className="topbar">
        <div className="brand">
          <span className="brand__sigil" aria-hidden>
            ✦
          </span>
          <div>
            <h1>Lord of the Mysteries</h1>
            <p>Atlas du monde connu</p>
          </div>
        </div>
        <VolumeSelector volume={volume} onChange={setVolume} />
        <SearchBar locations={LOTM_LOCATIONS} volume={volume} onPick={focusLocation} />
      </header>

      <main className="stage">
        <WorldMap
          locations={LOTM_LOCATIONS}
          volume={volume}
          spoilerMode={spoilerMode}
          activeCategories={activeCategories}
          selectedId={selected?.id ?? null}
          showJourney={showJourney}
          onSelect={setSelectedId}
          onMapReady={setMap}
        />
        <div className="vignette" aria-hidden />
        <ControlPanel
          locations={LOTM_LOCATIONS}
          volume={volume}
          activeCategories={activeCategories}
          onToggleCategory={toggleCategory}
          showJourney={showJourney}
          onToggleJourney={() => setShowJourney((s) => !s)}
          spoilerMode={spoilerMode}
          onSpoilerModeChange={setSpoilerMode}
        />
        <LoreDrawer location={selected} volume={volume} onClose={closeDrawer} />
      </main>
    </div>
  );
}
