import L from 'leaflet';
import { useEffect } from 'react';
import { MapContainer, Marker, Tooltip, ZoomControl, useMap, useMapEvents } from 'react-leaflet';
import { WORLD_ATTRIBUTION, WORLD_MAP, ZOOM } from '../config/map';
import { categoryById } from '../data/categories';
import type { LocationCategory, LotmLocation, MapImage, MapPoint, RegionLabel } from '../data/types';
import { boundsOf, toLatLng, toMapPoint } from '../lib/coords';
import { locationIcon, regionIcon } from '../lib/markerIcons';
import { createSvgTileLayer } from '../lib/svgTileLayer';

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
  activeCategories: Set<LocationCategory>;
  selectedId: string | null;
  /** Villes disposant d'un plan (badge et clic d'entrée). */
  citiesWithPlan: Set<string>;
  focus: FocusRequest | null;
  onSelect: (location: LotmLocation) => void;
}

export function AtlasMap({
  image,
  locations,
  labels,
  activeCategories,
  selectedId,
  citiesWithPlan,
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
    >
      <SvgTiles image={image} />
      <ZoomControl position="bottomright" />
      <LabelScaler />
      <FocusController focus={focus} image={image} />
      {import.meta.env.DEV && <CoordinatePicker image={image} />}

      {labels.map((r) => (
        <Marker
          key={r.id}
          position={toLatLng(r.coords, image)}
          interactive={false}
          keyboard={false}
          icon={regionIcon(r.name, r.kind)}
        />
      ))}

      {filtered.map((loc) => {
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
      })}
    </MapContainer>
  );
}

/** Fond de carte : le SVG découpé en tuiles raster (voir svgTileLayer.ts). */
function SvgTiles({ image }: { image: MapImage }) {
  const map = useMap();
  useEffect(() => {
    const layer = createSvgTileLayer(image, boundsOf(image)).addTo(map);
    const credits = image === WORLD_MAP ? WORLD_ATTRIBUTION : null;
    map.attributionControl?.setPrefix(false);
    if (credits) map.attributionControl?.addAttribution(credits);
    return () => {
      layer.remove();
      if (credits) map.attributionControl?.removeAttribution(credits);
    };
  }, [image, map]);
  return null;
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
    // En fin de zoom seulement : changer la taille du texte pendant l'animation force une remise en page à chaque image.
    map.on('zoomend', update);
    return () => {
      map.off('zoomend', update);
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
