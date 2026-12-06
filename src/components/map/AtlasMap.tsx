import L from 'leaflet';
import { MapContainer, Marker, Tooltip, ZoomControl } from 'react-leaflet';
import { ZOOM } from '../../config/map';
import { categoryById } from '../../data/categories';
import type { CountryShape } from '../../data/countries';
import type { LocationCategory, LotmLocation, MapImage, RegionLabel } from '../../data/types';
import { boundsOf, toLatLng } from '../../lib/coords';
import { locationIcon, regionIcon } from '../../lib/markerIcons';
import type { RouteSegment } from '../../lib/route';
import { CoordinatePicker, FocusController, LabelDeclutter, LabelScaler, type FocusRequest } from './controllers';
import { CountryLayer } from './CountryLayer';
import { KleinRoute } from './KleinRoute';
import { SvgTiles } from './SvgTiles';

export type { FocusRequest } from './controllers';

interface Props {
  image: MapImage;
  /** Lieux placés sur CETTE carte. */
  locations: LotmLocation[];
  labels: RegionLabel[];
  activeCategories: Set<LocationCategory>;
  selectedId: string | null;
  /** Villes disposant d'un plan (badge et clic d'entrée). */
  citiesWithPlan: Set<string>;
  focus: FocusRequest | null;
  /** Brouillard anti-spoil sur la carte du monde. */
  fog: boolean;
  onSelect: (location: LotmLocation) => void;
  /** Pays et continents cliquables, sur la carte du monde seulement. */
  countries?: CountryShape[];
  selectedCountryId: string | null;
  onSelectCountry: (id: string) => void;
  /** Trajet de Klein (carte du monde, si activé dans la légende). */
  route?: RouteSegment[];
}

/** Une carte (monde ou plan de ville) : fond en tuiles, zones cliquables, trajet, étiquettes, lieux. */
export function AtlasMap({
  image,
  locations,
  labels,
  activeCategories,
  selectedId,
  citiesWithPlan,
  focus,
  fog,
  onSelect,
  countries,
  selectedCountryId,
  onSelectCountry,
  route,
}: Props) {
  const bounds = boundsOf(image);
  const shown = locations.filter((l) => activeCategories.has(l.category));

  return (
    <MapContainer
      className="world-map"
      crs={L.CRS.Simple}
      bounds={bounds}
      maxBounds={L.latLngBounds(bounds).pad(0.25)}
      minZoom={ZOOM.min}
      maxZoom={ZOOM.max}
      zoomSnap={0.25}
      zoomDelta={0.5}
      wheelPxPerZoomLevel={120}
      zoomControl={false}
    >
      <SvgTiles image={image} fog={fog} />
      <ZoomControl position="bottomright" />
      <LabelScaler />
      <LabelDeclutter deps={[labels, shown.length, selectedId]} />
      <FocusController focus={focus} image={image} />
      {import.meta.env.DEV && <CoordinatePicker image={image} />}

      {countries && (
        <CountryLayer shapes={countries} image={image} selectedId={selectedCountryId} onSelect={onSelectCountry} />
      )}

      {route && <KleinRoute segments={route} image={image} />}

      {labels.map((r) => (
        <Marker
          key={r.id}
          position={toLatLng(r.coords, image)}
          interactive={false}
          keyboard={false}
          icon={regionIcon(r.name, r.kind, r.angle, r.spacing)}
        />
      ))}

      {shown.map((loc) => {
        const hasPlan = citiesWithPlan.has(loc.id);
        const selected = loc.id === selectedId;
        return (
          <Marker
            key={loc.id}
            position={toLatLng(loc.coords, image)}
            icon={locationIcon(loc.category, selected, hasPlan)}
            zIndexOffset={hasPlan ? 800 : selected ? 1000 : 0}
            eventHandlers={{ click: () => onSelect(loc) }}
          >
            <Tooltip direction="top" offset={[0, -18]} className="lotm-tooltip">
              <strong>{loc.name}</strong>
              <em>{hasPlan ? 'Click to open the city map' : categoryById[loc.category].singular}</em>
            </Tooltip>
          </Marker>
        );
      })}
    </MapContainer>
  );
}
