import { useCallback, useEffect, useMemo, useState } from 'react';
import { AtlasMap, type FocusRequest } from './components/AtlasMap';
import { Breadcrumb } from './components/Breadcrumb';
import { ControlPanel } from './components/ControlPanel';
import { LoreDrawer } from './components/LoreDrawer';
import { SearchBar } from './components/SearchBar';
import { VolumeSelector } from './components/VolumeSelector';
import { WORLD_MAP, ZOOM } from './config/map';
import { CATEGORIES } from './data/categories';
import { CITY_MAPS, cityMapById } from './data/cityMaps';
import { LOTM_LOCATIONS } from './data/lotmLocations';
import { REGION_LABELS } from './data/regions';
import type { LocationCategory, LotmLocation, VolumeId } from './data/types';
import { MAX_VOLUME } from './data/volumes';
import { isRevealed, type SpoilerMode } from './lib/spoilers';
import { useCityRoute } from './lib/useCityRoute';
import { usePersistentState } from './lib/usePersistentState';

const isVolume = (v: unknown): v is VolumeId => typeof v === 'number' && v >= 1 && v <= MAX_VOLUME;

const locationById = new Map(LOTM_LOCATIONS.map((l) => [l.id, l]));
const citiesWithPlan = new Set(CITY_MAPS.map((c) => c.cityId));

if (import.meta.env.DEV) {
  const ids = LOTM_LOCATIONS.map((l) => l.id);
  const dupes = ids.filter((id, i) => ids.indexOf(id) !== i);
  if (dupes.length) console.error('Identifiants de lieux en double :', dupes);
  for (const l of LOTM_LOCATIONS) {
    if (l.cityId && !cityMapById.has(l.cityId)) console.error(`« ${l.id} » : aucun plan pour cityId « ${l.cityId} »`);
  }
  for (const c of CITY_MAPS) {
    if (!locationById.has(c.cityId)) console.error(`Plan « ${c.cityId} » : aucun lieu-ville avec cet id`);
  }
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
  const [focus, setFocus] = useState<{ view: string | null; focus: FocusRequest } | null>(null);
  const [routeCityId, navigate] = useCityRoute();

  // Une ville non encore révélée (ou sans plan) n'est pas accessible, même par l'URL.
  const city = useMemo(() => {
    const plan = routeCityId ? cityMapById.get(routeCityId) : undefined;
    const loc = plan && locationById.get(plan.cityId);
    return plan && loc && isRevealed(loc, volume) ? { plan, loc } : null;
  }, [routeCityId, volume]);

  useEffect(() => {
    if (routeCityId && !city) navigate(null);
  }, [routeCityId, city, navigate]);

  const viewLocations = useMemo(
    () => LOTM_LOCATIONS.filter((l) => (l.cityId ?? null) === (city?.plan.cityId ?? null)),
    [city],
  );

  const selected = useMemo(() => {
    const loc = selectedId ? locationById.get(selectedId) : undefined;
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

  /** Le focus est lié à une carte : il n'est jamais rejoué sur une autre. */
  const requestFocus = (view: string | null, point: LotmLocation['coords'], zoom: number) =>
    setFocus({ view, focus: { point, zoom, nonce: Date.now() } });

  /** Clic sur un marqueur : une ville avec plan s'ouvre, sinon on ouvre le dossier. */
  const handleSelect = useCallback(
    (loc: LotmLocation) => {
      setSelectedId(loc.id);
      if (citiesWithPlan.has(loc.id) && !loc.cityId) {
        setFocus(null);
        navigate(loc.id);
      }
    },
    [navigate],
  );

  /** Recherche : bascule sur la bonne carte si besoin, puis recentre. */
  const focusLocation = useCallback(
    (loc: LotmLocation) => {
      setActiveCategories((prev) => (prev.has(loc.category) ? prev : new Set(prev).add(loc.category)));
      setSelectedId(loc.id);
      navigate(loc.cityId ?? null);
      requestFocus(loc.cityId ?? null, loc.coords, ZOOM.focus);
    },
    [navigate],
  );

  const backToWorld = useCallback(() => {
    const from = city?.loc;
    navigate(null);
    if (from) requestFocus(null, from.coords, 0);
  }, [city, navigate]);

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
        <AtlasMap
          // Une carte Leaflet par image : on remonte le composant quand la vue change.
          key={city?.plan.cityId ?? 'world'}
          image={city?.plan ?? WORLD_MAP}
          locations={viewLocations}
          labels={city?.plan.labels ?? REGION_LABELS}
          volume={volume}
          spoilerMode={spoilerMode}
          activeCategories={activeCategories}
          selectedId={selected?.id ?? null}
          citiesWithPlan={citiesWithPlan}
          journey={city ? undefined : { visible: showJourney, locations: LOTM_LOCATIONS }}
          focus={focus && focus.view === (city?.plan.cityId ?? null) ? focus.focus : null}
          onSelect={handleSelect}
        />
        <div className="vignette" aria-hidden />
        {city && <Breadcrumb cityName={city.loc.name} onBack={backToWorld} />}
        <ControlPanel
          locations={viewLocations}
          volume={volume}
          activeCategories={activeCategories}
          onToggleCategory={toggleCategory}
          showJourney={city ? null : showJourney}
          onToggleJourney={() => setShowJourney((s) => !s)}
          spoilerMode={spoilerMode}
          onSpoilerModeChange={setSpoilerMode}
        />
        <LoreDrawer
          location={selected}
          volume={volume}
          onClose={closeDrawer}
          onOpenCity={
            selected && citiesWithPlan.has(selected.id) && city?.plan.cityId !== selected.id
              ? () => handleSelect(selected)
              : undefined
          }
        />
      </main>
    </div>
  );
}
