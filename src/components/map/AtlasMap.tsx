import L from 'leaflet';
import { Fragment, useEffect } from 'react';
import { MapContainer, Marker, Polygon, Polyline, Tooltip, ZoomControl, useMap, useMapEvents } from 'react-leaflet';
import { WORLD_ATTRIBUTION, WORLD_MAP, ZOOM } from '../config/map';
import { categoryById } from '../data/categories';
import { countryById } from '../data/countries';
import type { LocationCategory, LotmLocation, MapImage, MapPoint, RegionLabel } from '../data/types';
import { boundsOf, toLatLng, toMapPoint } from '../lib/coords';
import { locationIcon, regionIcon, routeArrowIcon } from '../lib/markerIcons';
import type { RouteSegment } from '../lib/route';
import { fogCanvas } from '../lib/fog';
import { createSvgTileLayer, createUnderlay } from '../lib/svgTileLayer';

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
  /** Brouillard anti-spoil sur la carte du monde. */
  fog: boolean;
  onSelect: (location: LotmLocation) => void;
  /** Contours des pays cliquables ([x, y] en pixels), sur la carte du monde seulement. */
  countries?: { id: string; rings: [number, number][][] }[];
  selectedCountryId: string | null;
  onSelectCountry: (id: string) => void;
  /** Trajet de Klein (carte du monde, si activé dans la légende). */
  route?: RouteSegment[];
}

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
      <SvgTiles image={image} fog={fog} />
      <ZoomControl position="bottomright" />
      <LabelScaler />
      <LabelDeclutter deps={[labels, filtered.length, selectedId]} />
      <FocusController focus={focus} image={image} />
      {import.meta.env.DEV && <CoordinatePicker image={image} />}

      {countries?.map((c) => (
        <Polygon
          key={c.id}
          positions={c.rings.map((ring) => ring.map(([x, y]) => toLatLng([y, x], image)))}
          pathOptions={c.id === selectedCountryId ? COUNTRY_STYLE.selected : COUNTRY_STYLE.idle}
          eventHandlers={{
            click: () => onSelectCountry(c.id),
            mouseover: (e) => c.id !== selectedCountryId && e.target.setStyle(COUNTRY_STYLE.hover),
            mouseout: (e) => c.id !== selectedCountryId && e.target.setStyle(COUNTRY_STYLE.idle),
          }}
        >
          <Tooltip sticky direction="top" offset={[0, -12]} className="lotm-tooltip">
            <strong>{countryById.get(c.id)?.name ?? c.id}</strong>
            <em>{countryById.get(c.id)?.kind === 'continent' ? 'Continent' : 'Country'}</em>
          </Tooltip>
        </Polygon>
      ))}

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
              <em>{hasPlan ? 'Click to open the city map' : categoryById[loc.category].singular}</em>
            </Tooltip>
          </Marker>
        );
      })}
    </MapContainer>
  );
}

/**
 * Trajet de Klein : les étapes du volume choisi en trait plein (pointillés pour un voyage
 * surnaturel ou au chemin inconnu), avec une flèche de sens ; celles des volumes déjà lus en fantôme.
 */
function KleinRoute({ segments, image }: { segments: RouteSegment[]; image: MapImage }) {
  const ordered = [...segments].sort((a, b) => Number(a.current) - Number(b.current));
  return (
    <>
      {ordered.map((s) => {
        const positions = s.points.map((p) => toLatLng(p, image));
        const dash = s.beyonder ? '2 9' : undefined;
        return s.current ? (
          <Fragment key={s.key}>
            <Polyline positions={positions} interactive={false} pathOptions={{ ...ROUTE_STYLE.casing }} />
            <Polyline positions={positions} interactive={false} pathOptions={{ ...ROUTE_STYLE.current, dashArray: dash }} />
            <Marker
              position={toLatLng(s.mid, image)}
              icon={routeArrowIcon(Math.round(s.angle))}
              interactive={false}
              keyboard={false}
            />
          </Fragment>
        ) : (
          <Polyline key={s.key} positions={positions} interactive={false} pathOptions={{ ...ROUTE_STYLE.past, dashArray: dash }} />
        );
      })}
    </>
  );
}

const ROUTE_STYLE = {
  casing: { color: '#1a140c', weight: 6, opacity: 0.55, lineCap: 'round', lineJoin: 'round' },
  current: { color: '#f0d49a', weight: 2.6, opacity: 0.95, lineCap: 'round', lineJoin: 'round' },
  past: { color: '#f0d49a', weight: 1.6, opacity: 0.28, lineCap: 'round', lineJoin: 'round' },
} satisfies Record<string, L.PathOptions>;

/** Pays cliquables : invisibles au repos, éclairés au survol et quand ils sont sélectionnés. */
const COUNTRY_STYLE = {
  idle: { stroke: false, fillColor: '#e2d5b5', fillOpacity: 0 },
  hover: { stroke: false, fillColor: '#e2d5b5', fillOpacity: 0.08 },
  selected: { stroke: true, color: '#c5a059', weight: 2, opacity: 0.7, fillColor: '#e2d5b5', fillOpacity: 0.12 },
} satisfies Record<string, L.PathOptions>;

/** Fond de carte : le SVG découpé en tuiles raster (voir svgTileLayer.ts). */
function SvgTiles({ image, fog }: { image: MapImage; fog: boolean }) {
  const map = useMap();
  useEffect(() => {
    const overlay = fog && image === WORLD_MAP ? fogCanvas(image) : null;
    const layer = createSvgTileLayer(image, boundsOf(image), overlay).addTo(map);
    // Sous-couche sans jointures, sous les tuiles (voir createUnderlay).
    if (!map.getPane('underlay')) map.createPane('underlay').style.zIndex = '150';
    const underlay = createUnderlay(image, boundsOf(image), overlay, 'underlay');
    let underlayLayer: L.ImageOverlay | null = null;
    void underlay.layer.then((l) => {
      underlayLayer = l;
      if (l && map.hasLayer(layer)) l.addTo(map);
    });
    const credits = image === WORLD_MAP ? WORLD_ATTRIBUTION : null;
    map.attributionControl?.setPrefix(false);
    if (credits) map.attributionControl?.addAttribution(credits);
    return () => {
      layer.remove();
      underlay.cancel();
      underlayLayer?.remove();
      if (credits) map.attributionControl?.removeAttribution(credits);
    };
  }, [image, map, fog]);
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

/** Ordre de priorité des étiquettes : les premières sont placées d'abord et gardées. */
const LABEL_PRIORITY = ['continent', 'country', 'sea', 'mountain', 'river', 'district', 'parallel'];
/** Marge autour de chaque étiquette, en pixels écran. */
const LABEL_GAP = 4;

/**
 * Masque les étiquettes qui en chevauchent une plus importante, ou un marqueur de lieu.
 * Les positions relatives ne changent qu'avec le zoom : on recalcule en fin de zoom
 * (après la mise à jour de --label-scale) et quand les éléments affichés changent.
 */
function LabelDeclutter({ deps }: { deps: unknown[] }) {
  const map = useMap();
  useEffect(() => {
    let frame = 0;
    const run = () => {
      cancelAnimationFrame(frame);
      // Image suivante : la taille du texte (--label-scale) et les marqueurs sont alors à jour.
      frame = requestAnimationFrame(() => {
        const root = map.getContainer();
        const placed: DOMRect[] = [];
        root.querySelectorAll('.lotm-marker').forEach((m) => placed.push(m.getBoundingClientRect()));
        const labels = [...root.querySelectorAll<HTMLElement>('.region-label')];
        const rank = (el: HTMLElement) =>
          LABEL_PRIORITY.findIndex((k) => el.classList.contains(`region-label--${k}`));
        labels.sort((a, b) => rank(a) - rank(b)); // tri stable : l'ordre des données départage
        for (const el of labels) {
          const span = el.firstElementChild;
          if (!span) continue;
          const r = span.getBoundingClientRect();
          const hit = placed.some(
            (p) =>
              r.left - LABEL_GAP < p.right &&
              r.right + LABEL_GAP > p.left &&
              r.top - LABEL_GAP < p.bottom &&
              r.bottom + LABEL_GAP > p.top,
          );
          el.classList.toggle('is-hidden', hit);
          if (!hit) placed.push(r);
        }
      });
    };
    run();
    map.on('zoomend', run);
    return () => {
      cancelAnimationFrame(frame);
      map.off('zoomend', run);
    };
  }, [map, ...deps]);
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
      console.info(`Coordinates copied: ${text}`);
    },
  });
  return null;
}
