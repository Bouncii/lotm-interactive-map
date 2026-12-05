import L from 'leaflet';
import { useEffect } from 'react';
import { ImageOverlay, MapContainer, Marker, Polyline, Tooltip, ZoomControl, useMap, useMapEvents } from 'react-leaflet';
import { ZOOM } from '../config/map';
import { categoryById } from '../data/categories';
import { KLEIN_JOURNEY } from '../data/kleinJourney';
import type { LocationCategory, LotmLocation, MapImage, MapPoint, RegionLabel, VolumeId } from '../data/types';
import { boundsOf, toLatLng, toMapPoint } from '../lib/coords';
import { fogIcon, locationIcon, regionIcon } from '../lib/markerIcons';
import { isRevealed, type SpoilerMode } from '../lib/spoilers';

export interface FocusRequest {
  point: MapPoint;
  zoom: number;
  /** Change à chaque demande, pour pouvoir recentrer deux fois sur le même point. */
  nonce: number;
}

interface Props {
  image: MapImage;
  /** Lieux placés sur CETTE carte. */
  locations: LotmLocation[];
  labels: RegionLabel[];
  volume: VolumeId;
  spoilerMode: SpoilerMode;
  activeCategories: Set<LocationCategory>;
  selectedId: string | null;
  /** Villes disposant d'un plan (badge et clic d'entrée). */
  citiesWithPlan: Set<string>;
  /** Tracé du parcours de Klein (carte du monde uniquement). */
  journey?: { visible: boolean; locations: LotmLocation[] };
  focus: FocusRequest | null;
  onSelect: (location: LotmLocation) => void;
}

export function AtlasMap({
  image,
  locations,
  labels,
  volume,
  spoilerMode,
  activeCategories,
  selectedId,
  citiesWithPlan,
  journey,
  focus,
  onSelect,
}: Props) {
  const bounds = boundsOf(image);
  const filtered = locations.filter((l) => activeCategories.has(l.category));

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
      attributionControl={false}
    >
      <ImageOverlay url={image.imageUrl} bounds={bounds} />
      <ZoomControl position="bottomright" />
      <LabelScaler />
      <FocusController focus={focus} image={image} />
      {import.meta.env.DEV && <CoordinatePicker image={image} />}

      {labels.map((r) =>
        isRevealed(r, volume) ? (
          <Marker
            key={r.id}
            position={toLatLng(r.coords, image)}
            interactive={false}
            keyboard={false}
            icon={regionIcon(r.name, r.kind)}
          />
        ) : spoilerMode === 'fog' ? (
          <Marker
            key={r.id}
            position={toLatLng(r.coords, image)}
            interactive={false}
            keyboard={false}
            icon={regionIcon('Terres inconnues', 'sealed')}
          />
        ) : null,
      )}

      {journey?.visible && <JourneyLayer locations={journey.locations} volume={volume} image={image} />}

      {filtered.map((loc) => {
        if (isRevealed(loc, volume)) {
          const hasPlan = citiesWithPlan.has(loc.id);
          return (
            <Marker
              key={loc.id}
              position={toLatLng(loc.coords, image)}
              icon={locationIcon(loc.category, loc.id === selectedId, hasPlan)}
              zIndexOffset={hasPlan ? 800 : loc.id === selectedId ? 1000 : 0}
              eventHandlers={{ click: () => onSelect(loc) }}
            >
              <Tooltip direction="top" offset={[0, -18]} className="lotm-tooltip">
                <strong>{loc.name}</strong>
                <em>{hasPlan ? 'Cliquer pour ouvrir le plan de la ville' : categoryById[loc.category].label}</em>
              </Tooltip>
            </Marker>
          );
        }
        if (spoilerMode === 'hide') return null;
        return (
          <Marker key={loc.id} position={toLatLng(loc.coords, image)} icon={fogIcon} zIndexOffset={-500}>
            <Tooltip direction="top" offset={[0, -22]} className="lotm-tooltip lotm-tooltip--fog">
              <strong>Brouillard Gris</strong>
              <em>Révélé au Volume {loc.volume}</em>
            </Tooltip>
          </Marker>
        );
      })}
    </MapContainer>
  );
}

function JourneyLayer({ locations, volume, image }: { locations: LotmLocation[]; volume: VolumeId; image: MapImage }) {
  const byId = new Map(locations.map((l) => [l.id, l]));
  const segments = KLEIN_JOURNEY.slice(1)
    .map((stop, i) => ({ from: KLEIN_JOURNEY[i], to: stop }))
    .filter(({ to }) => isRevealed(to, volume));

  return (
    <>
      {segments.map(({ from, to }, i) => {
        const a = byId.get(from.locationId);
        const b = byId.get(to.locationId);
        if (!a || !b) return null;
        const current = to.volume === volume;
        return (
          <Polyline
            key={`${from.locationId}-${to.locationId}-${i}`}
            positions={[toLatLng(a.coords, image), toLatLng(b.coords, image)]}
            pathOptions={{
              className: `journey-path${current ? ' journey-path--current' : ''}`,
              color: current ? '#c5a059' : '#8a1c1c',
              weight: current ? 3 : 2.5,
              dashArray: '10 12',
            }}
          >
            <Tooltip sticky className="lotm-tooltip">
              <strong>
                {a.name} → {b.name}
              </strong>
              <em>
                Vol. {to.volume} · {to.identity}
              </em>
            </Tooltip>
          </Polyline>
        );
      })}
    </>
  );
}

/** Recentre la caméra quand une nouvelle demande de focus arrive (y compris au montage). */
function FocusController({ focus, image }: { focus: FocusRequest | null; image: MapImage }) {
  const map = useMap();
  useEffect(() => {
    if (!focus) return;
    map.flyTo(toLatLng(focus.point, image), Math.max(map.getZoom(), focus.zoom), { duration: 1.2 });
  }, [focus, image, map]);
  return null;
}

/** Expose le zoom en variables CSS pour adapter la taille des étiquettes et des marqueurs. */
function LabelScaler() {
  const map = useMap();
  useEffect(() => {
    const update = () => {
      const z = map.getZoom();
      const style = map.getContainer().style;
      style.setProperty('--label-scale', Math.min(1.6, Math.max(0.6, 1 + z * 0.3)).toFixed(2));
      // Marqueurs plus petits en vue d'ensemble, pour limiter les chevauchements.
      style.setProperty('--marker-scale', Math.min(1, Math.max(0.5, 1 + z * 0.22)).toFixed(2));
    };
    update();
    map.on('zoom', update);
    return () => {
      map.off('zoom', update);
    };
  }, [map]);
  return null;
}

/** Dev uniquement : Alt+clic copie les coordonnées [y, x] du point cliqué. */
function CoordinatePicker({ image }: { image: MapImage }) {
  useMapEvents({
    click(e) {
      if (!e.originalEvent.altKey) return;
      const [y, x] = toMapPoint(e.latlng.lat, e.latlng.lng, image);
      const text = `[${y}, ${x}]`;
      void navigator.clipboard?.writeText(text);
      console.info(`Coordonnées copiées : ${text}`);
    },
  });
  return null;
}
