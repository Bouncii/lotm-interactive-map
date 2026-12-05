import L from 'leaflet';
import { useEffect } from 'react';
import { ImageOverlay, MapContainer, Marker, Polyline, Tooltip, ZoomControl, useMap, useMapEvents } from 'react-leaflet';
import { MAP_CONFIG } from '../config/map';
import { categoryById } from '../data/categories';
import { KLEIN_JOURNEY } from '../data/kleinJourney';
import { REGION_LABELS } from '../data/regions';
import type { LocationCategory, LotmLocation, VolumeId } from '../data/types';
import { MAP_BOUNDS, toLatLng, toMapPoint } from '../lib/coords';
import { fogIcon, locationIcon, regionIcon } from '../lib/markerIcons';
import { isRevealed, type SpoilerMode } from '../lib/spoilers';

interface Props {
  locations: LotmLocation[];
  volume: VolumeId;
  spoilerMode: SpoilerMode;
  activeCategories: Set<LocationCategory>;
  selectedId: string | null;
  showJourney: boolean;
  onSelect: (id: string) => void;
  onMapReady: (map: L.Map) => void;
}

const PADDED_BOUNDS = L.latLngBounds(MAP_BOUNDS).pad(0.25);

export function WorldMap({
  locations,
  volume,
  spoilerMode,
  activeCategories,
  selectedId,
  showJourney,
  onSelect,
  onMapReady,
}: Props) {
  const filtered = locations.filter((l) => activeCategories.has(l.category));

  return (
    <MapContainer
      className="world-map"
      crs={L.CRS.Simple}
      bounds={MAP_BOUNDS}
      maxBounds={PADDED_BOUNDS}
      minZoom={MAP_CONFIG.minZoom}
      maxZoom={MAP_CONFIG.maxZoom}
      zoomSnap={0.25}
      zoomDelta={0.5}
      wheelPxPerZoomLevel={120}
      zoomControl={false}
      attributionControl={false}
      ref={(map) => {
        if (map) onMapReady(map);
      }}
    >
      <ImageOverlay url={MAP_CONFIG.imageUrl} bounds={MAP_BOUNDS} />
      <ZoomControl position="bottomright" />
      <LabelScaler />
      {import.meta.env.DEV && <CoordinatePicker />}

      {REGION_LABELS.map((r) =>
        isRevealed(r, volume) ? (
          <Marker
            key={r.id}
            position={toLatLng(r.coords)}
            interactive={false}
            keyboard={false}
            icon={regionIcon(r.name, r.kind)}
          />
        ) : spoilerMode === 'fog' ? (
          <Marker
            key={r.id}
            position={toLatLng(r.coords)}
            interactive={false}
            keyboard={false}
            icon={regionIcon('Terres inconnues', 'sealed')}
          />
        ) : null,
      )}

      {showJourney && <JourneyLayer locations={locations} volume={volume} />}

      {filtered.map((loc) => {
        if (isRevealed(loc, volume)) {
          return (
            <Marker
              key={loc.id}
              position={toLatLng(loc.coords)}
              icon={locationIcon(loc.category, loc.id === selectedId)}
              zIndexOffset={loc.id === selectedId ? 1000 : 0}
              eventHandlers={{ click: () => onSelect(loc.id) }}
            >
              <Tooltip direction="top" offset={[0, -18]} className="lotm-tooltip">
                <strong>{loc.name}</strong>
                <em>{categoryById[loc.category].label}</em>
              </Tooltip>
            </Marker>
          );
        }
        if (spoilerMode === 'hide') return null;
        return (
          <Marker key={loc.id} position={toLatLng(loc.coords)} icon={fogIcon} zIndexOffset={-500}>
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

function JourneyLayer({ locations, volume }: { locations: LotmLocation[]; volume: VolumeId }) {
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
            positions={[toLatLng(a.coords), toLatLng(b.coords)]}
            pathOptions={{
              className: `journey-path${current ? ' journey-path--current' : ''}`,
              color: current ? '#c5a059' : '#8a1c1c',
              weight: current ? 3 : 2.5,
              dashArray: '10 12',
              interactive: true,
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

/** Dev uniquement : Alt+clic copie les coordonnées [y, x] du point cliqué. */
function CoordinatePicker() {
  useMapEvents({
    click(e) {
      if (!e.originalEvent.altKey) return;
      const [y, x] = toMapPoint(e.latlng.lat, e.latlng.lng);
      const text = `[${y}, ${x}]`;
      void navigator.clipboard?.writeText(text);
      console.info(`Coordonnées copiées : ${text}`);
    },
  });
  return null;
}

/** Expose le zoom en variable CSS pour adapter la taille des étiquettes de régions. */
function LabelScaler() {
  const map = useMap();
  useEffect(() => {
    const update = () => {
      const scale = Math.min(1.6, Math.max(0.6, 1 + map.getZoom() * 0.3));
      map.getContainer().style.setProperty('--label-scale', scale.toFixed(2));
    };
    update();
    map.on('zoom', update);
    return () => {
      map.off('zoom', update);
    };
  }, [map]);
  return null;
}
