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
import { COUNTRIES, COUNTRY_SHAPES, countryById } from './data/countries';
import { LOTM_LOCATIONS } from './data/lotmLocations';
import { REGION_LABELS } from './data/regions';
import type { LocationCategory, LotmLocation, VolumeId } from './data/types';
import { MAX_VOLUME } from './data/volumes';
import { FOG, isFogActive, isUnderFog } from './lib/fog';
import { kleinRoute } from './lib/route';
import type { SearchTarget } from './lib/search';
import { useCityRoute } from './lib/useCityRoute';
import { usePersistentState } from './lib/usePersistentState';

const isBoolean = (v: unknown): v is boolean => typeof v === 'boolean';
const isVolume = (v: unknown): v is VolumeId => typeof v === 'number' && v >= 1 && v <= MAX_VOLUME;

const locationById = new Map(LOTM_LOCATIONS.map((l) => [l.id, l]));
const citiesWithPlan = new Set(CITY_MAPS.map((c) => c.cityId));
/** Position du nom d'un pays ou d'un continent sur la carte du monde : la recherche y recentre la carte. */
const countryLabelById = new Map(REGION_LABELS.map((r) => [r.id, r.coords]));
/** Cachée par le brouillard : ni cliquable ni dans la recherche tant qu'il n'est pas levé. */
const FOGGED_COUNTRIES = new Set(['forsaken-land']);
const COUNTRIES_IN_FOG = COUNTRIES.filter((c) => !FOGGED_COUNTRIES.has(c.id));
const SHAPES_IN_FOG = COUNTRY_SHAPES.filter((c) => !FOGGED_COUNTRIES.has(c.id));

if (import.meta.env.DEV) {
  const ids = LOTM_LOCATIONS.map((l) => l.id);
  const dupes = ids.filter((id, i) => ids.indexOf(id) !== i);
  if (dupes.length) console.error('Duplicate location ids:', dupes);
  for (const l of LOTM_LOCATIONS) {
    if (l.cityId && !cityMapById.has(l.cityId)) console.error(`"${l.id}": no city map for cityId "${l.cityId}"`);
  }
  for (const c of CITY_MAPS) {
    if (!locationById.has(c.cityId)) console.error(`City map "${c.cityId}": no location with this id`);
  }
}

export default function App() {
  // Progression de lecture : elle lève le brouillard anti-spoil (voir src/lib/fog.ts), révèle
  // les lieux qui sont des spoilers (`revealVolume`) et filtre la chronique des fiches.
  const [volume, setVolume] = usePersistentState<VolumeId>('lotm.volume', 1, isVolume);
  const fog = isFogActive(volume);
  // Trajet de Klein : désactivé par défaut, activable dans la légende de la carte du monde.
  const [showRoute, setShowRoute] = usePersistentState('lotm.route', false, isBoolean);
  const route = useMemo(() => kleinRoute(volume, locationById), [volume]);
  const toggleRoute = useCallback(() => setShowRoute((v) => !v), [setShowRoute]);
  /** Lieux connus au tome choisi : pas encore révélés ou sous le brouillard = cachés. */
  const knownLocations = useMemo(
    () =>
      LOTM_LOCATIONS.filter((l) => !l.revealVolume || volume >= l.revealVolume).filter(
        (l) => !fog || l.cityId || FOG.visibleIds.includes(l.id) || !isUnderFog(l.coords, WORLD_MAP),
      ),
    [fog, volume],
  );
  const worldLabels = useMemo(
    () =>
      fog
        ? REGION_LABELS.filter(
            (r) => r.kind === 'parallel' || FOG.visibleLabels.includes(r.id) || !isUnderFog(r.coords, WORLD_MAP),
          )
        : REGION_LABELS,
    [fog],
  );
  const [activeCategories, setActiveCategories] = useState<Set<LocationCategory>>(
    () => new Set(CATEGORIES.map((c) => c.id)),
  );
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [focus, setFocus] = useState<{ view: string | null; focus: FocusRequest } | null>(null);
  const [routeCityId, navigate] = useCityRoute();

  // Une ville sans plan n'est pas accessible, même par l'URL.
  const city = useMemo(() => {
    const plan = routeCityId ? cityMapById.get(routeCityId) : undefined;
    const loc = plan && locationById.get(plan.cityId);
    return plan && loc ? { plan, loc } : null;
  }, [routeCityId]);

  useEffect(() => {
    if (routeCityId && !city) navigate(null);
  }, [routeCityId, city, navigate]);

  const viewLocations = useMemo(
    () => knownLocations.filter((l) => (l.cityId ?? null) === (city?.plan.cityId ?? null)),
    [city, knownLocations],
  );

  const selectedLoc = selectedId ? locationById.get(selectedId) : undefined;
  const selected = selectedLoc && knownLocations.includes(selectedLoc) ? selectedLoc : null;
  /** Un pays sélectionné est noté « country:<id> » dans selectedId. */
  const selectedCountry = selectedId?.startsWith('country:')
    ? (countryById.get(selectedId.slice('country:'.length)) ?? null)
    : null;
  const selectCountry = useCallback((id: string) => setSelectedId(`country:${id}`), []);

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

  /** Recherche : bascule sur la bonne carte si besoin, puis recentre (sur le nom du pays pour un pays). */
  const focusTarget = useCallback(
    (target: SearchTarget) => {
      if (target.kind === 'country') {
        const { id } = target.country;
        setSelectedId(`country:${id}`);
        navigate(null);
        const point = countryLabelById.get(id);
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

  const closeDrawer = useCallback(() => setSelectedId(null), []);

  return (
    <div className={`app${selected || selectedCountry ? ' has-drawer' : ''}`}>
      <header className="topbar">
        <div className="brand">
          <span className="brand__sigil" aria-hidden>
            ✦
          </span>
          <div>
            <h1>Lord of the Mysteries</h1>
            <p>Atlas of the Known World</p>
          </div>
        </div>
        <VolumeSelector volume={volume} onChange={setVolume} />
        <SearchBar locations={knownLocations} countries={fog ? COUNTRIES_IN_FOG : COUNTRIES} onPick={focusTarget} />
      </header>

      <main className="stage">
        <AtlasMap
          // Une carte Leaflet par image : on remonte le composant quand la vue change.
          key={city?.plan.cityId ?? 'world'}
          image={city?.plan ?? WORLD_MAP}
          locations={viewLocations}
          labels={city?.plan.labels ?? worldLabels}
          activeCategories={activeCategories}
          selectedId={selected?.id ?? null}
          citiesWithPlan={citiesWithPlan}
          focus={focus && focus.view === (city?.plan.cityId ?? null) ? focus.focus : null}
          fog={fog}
          onSelect={handleSelect}
          countries={city ? undefined : fog ? SHAPES_IN_FOG : COUNTRY_SHAPES}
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
            selected && citiesWithPlan.has(selected.id) && city?.plan.cityId !== selected.id
              ? () => handleSelect(selected)
              : undefined
          }
        />
      </main>
    </div>
  );
}
