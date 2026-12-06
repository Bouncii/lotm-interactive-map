import { useCallback, useEffect, useMemo, useState } from 'react';
import { Brand } from './components/Brand';
import { Breadcrumb } from './components/Breadcrumb';
import { ControlPanel } from './components/ControlPanel';
import { LoreDrawer } from './components/drawer/LoreDrawer';
import { AtlasMap, type FocusRequest } from './components/map/AtlasMap';
import { SearchBar } from './components/SearchBar';
import { VolumeSelector } from './components/VolumeSelector';
import { WORLD_MAP, ZOOM } from './config/map';
import { CATEGORIES } from './data/categories';
import { CITY_MAPS, cityMapById } from './data/cityMaps';
import { countryFromKey, countryKey } from './data/countries';
import { locationById } from './data/lotmLocations';
import { REGION_LABELS } from './data/regions';
import type { LocationCategory, LotmLocation, MapPoint, VolumeId } from './data/types';
import { MAX_VOLUME } from './data/volumes';
import { track } from './lib/analytics';
import { isFogActive } from './lib/fog';
import { kleinRoute } from './lib/route';
import { targetName, type SearchTarget } from './lib/search';
import { useCityRoute } from './lib/useCityRoute';
import { usePersistentState } from './lib/usePersistentState';
import { clickableCountries, knownCountries, knownLocations, worldLabels } from './lib/visibility';

const isBoolean = (v: unknown): v is boolean => typeof v === 'boolean';
const isVolume = (v: unknown): v is VolumeId => typeof v === 'number' && v >= 1 && v <= MAX_VOLUME;

const citiesWithPlan = new Set(CITY_MAPS.map((c) => c.cityId));
/** Position du nom d'un pays ou d'un continent sur la carte du monde : la recherche y recentre la carte. */
const labelCoordsById = new Map(REGION_LABELS.map((r) => [r.id, r.coords]));

export default function App() {
  // Progression de lecture : elle lève le brouillard anti-spoil, révèle les lieux qui sont des
  // spoilers et filtre la chronique des fiches (voir src/lib/visibility.ts).
  const [volume, setVolume] = usePersistentState<VolumeId>('lotm.volume', 1, isVolume);
  const changeVolume = useCallback(
    (v: VolumeId) => {
      setVolume(v);
      track('Reading volume', { volume: v });
    },
    [setVolume],
  );
  const visible = useMemo(
    () => ({
      locations: knownLocations(volume),
      labels: worldLabels(volume),
      countries: knownCountries(volume),
      shapes: clickableCountries(volume),
    }),
    [volume],
  );

  // Trajet de Klein : désactivé par défaut, activable dans la légende de la carte du monde.
  const [showRoute, setShowRoute] = usePersistentState('lotm.route', false, isBoolean);
  const route = useMemo(() => kleinRoute(volume), [volume]);
  const toggleRoute = useCallback(() => {
    setShowRoute(!showRoute);
    track('Klein route', { shown: !showRoute });
  }, [showRoute, setShowRoute]);

  const [activeCategories, setActiveCategories] = useState<Set<LocationCategory>>(
    () => new Set(CATEGORIES.map((c) => c.id)),
  );
  const toggleCategory = useCallback((c: LocationCategory) => {
    setActiveCategories((prev) => {
      const next = new Set(prev);
      if (next.has(c)) next.delete(c);
      else next.add(c);
      return next;
    });
  }, []);

  // Carte affichée : le monde, ou le plan d'une ville (#/city/<id>). Une ville sans plan n'est
  // pas accessible, même par l'URL.
  const [routeCityId, navigate] = useCityRoute();
  const city = useMemo(() => {
    const plan = routeCityId ? cityMapById.get(routeCityId) : undefined;
    const loc = plan && locationById.get(plan.cityId);
    return plan && loc ? { plan, loc } : null;
  }, [routeCityId]);
  useEffect(() => {
    if (routeCityId && !city) navigate(null);
  }, [routeCityId, city, navigate]);
  const viewId = city?.plan.cityId ?? null;
  const viewLocations = useMemo(
    () => visible.locations.filter((l) => (l.cityId ?? null) === viewId),
    [visible, viewId],
  );

  // Sélection : un lieu (son id) ou un pays (`country:<id>`), dont la fiche s'ouvre.
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const selectedLoc = selectedId ? locationById.get(selectedId) : undefined;
  const selected = selectedLoc && visible.locations.includes(selectedLoc) ? selectedLoc : null;
  const selectedCountry = countryFromKey(selectedId) ?? null;
  const selectCountry = useCallback((id: string) => setSelectedId(countryKey(id)), []);
  const closeDrawer = useCallback(() => setSelectedId(null), []);

  // Mesure d'audience (voir src/lib/analytics.ts) : fiches et plans de ville ouverts.
  const openedFile = selected?.name ?? selectedCountry?.name;
  useEffect(() => {
    if (openedFile) track('Open file', { name: openedFile });
  }, [openedFile]);
  const openedCity = city?.loc.name;
  useEffect(() => {
    if (openedCity) track('Open city map', { city: openedCity });
  }, [openedCity]);

  // Recentrage de la caméra. Le focus est lié à une carte : il n'est jamais rejoué sur une autre.
  const [focus, setFocus] = useState<{ view: string | null; focus: FocusRequest } | null>(null);
  const requestFocus = (view: string | null, point: MapPoint, zoom: number) =>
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

  /** Recherche : bascule sur la bonne carte si besoin, puis recentre (sur son nom pour un pays). */
  const focusTarget = useCallback(
    (target: SearchTarget) => {
      track('Search', { result: targetName(target) });
      if (target.kind === 'country') {
        const { id } = target.country;
        setSelectedId(countryKey(id));
        navigate(null);
        const point = labelCoordsById.get(id);
        if (point) requestFocus(null, point, ZOOM.country);
        return;
      }
      const loc = target.location;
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

  return (
    <div className={`app${selected || selectedCountry ? ' has-drawer' : ''}`}>
      <header className="topbar">
        <Brand />
        <VolumeSelector volume={volume} onChange={changeVolume} />
        <SearchBar locations={visible.locations} countries={visible.countries} onPick={focusTarget} />
      </header>

      <main className="stage">
        <AtlasMap
          // Une carte Leaflet par image : on remonte le composant quand la vue change.
          key={viewId ?? 'world'}
          image={city?.plan ?? WORLD_MAP}
          locations={viewLocations}
          labels={city?.plan.labels ?? visible.labels}
          activeCategories={activeCategories}
          selectedId={selected?.id ?? null}
          citiesWithPlan={citiesWithPlan}
          focus={focus && focus.view === viewId ? focus.focus : null}
          fog={isFogActive(volume)}
          onSelect={handleSelect}
          countries={city ? undefined : visible.shapes}
          selectedCountryId={selectedCountry?.id ?? null}
          onSelectCountry={selectCountry}
          route={!city && showRoute ? route : undefined}
        />
        <div className="vignette" aria-hidden />
        {city && <Breadcrumb cityName={city.loc.name} onBack={backToWorld} />}
        <ControlPanel
          locations={viewLocations}
          activeCategories={activeCategories}
          onToggleCategory={toggleCategory}
          route={
            city ? undefined : { steps: route.filter((s) => s.current).length, active: showRoute, onToggle: toggleRoute }
          }
        />
        <LoreDrawer
          location={selected}
          country={selectedCountry}
          volume={volume}
          onClose={closeDrawer}
          onOpenCity={
            selected && citiesWithPlan.has(selected.id) && viewId !== selected.id
              ? () => handleSelect(selected)
              : undefined
          }
        />
      </main>
    </div>
  );
}
