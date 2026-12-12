import { useEffect } from 'react';
import { useMap, useMapEvents } from 'react-leaflet';
import { ZOOM } from '../../config/map';
import type { MapImage, MapPoint } from '../../data/types';
import { toLatLng, toMapPoint } from '../../lib/coords';

/**
 * Composants sans rendu qui pilotent la carte Leaflet : caméra, taille des étiquettes,
 * chevauchements, outil de relevé des coordonnées.
 */

export interface FocusRequest {
  point: MapPoint;
  zoom: number;
  /** Change à chaque demande, pour pouvoir recentrer deux fois sur le même point. */
  nonce: number;
}

/** Recentre la caméra quand une nouvelle demande de focus arrive (y compris au montage). */
export function FocusController({ focus, image }: { focus: FocusRequest | null; image: MapImage }) {
  const map = useMap();
  useEffect(() => {
    if (!focus) return;
    map.flyTo(toLatLng(focus.point, image), Math.max(map.getZoom(), focus.zoom), { duration: 1.2 });
  }, [focus, image, map]);
  return null;
}

/** Expose le zoom en variables CSS pour adapter la taille des étiquettes et des marqueurs. */
export function LabelScaler() {
  const map = useMap();
  useEffect(() => {
    const update = () => {
      const z = map.getZoom();
      const style = map.getContainer().style;
      style.setProperty('--label-scale', Math.min(1.6, Math.max(0.6, 1 + z * 0.3)).toFixed(2));
      // Marqueurs plus petits en vue d'ensemble, pour limiter les chevauchements.
      style.setProperty('--marker-scale', Math.min(1, Math.max(0.5, 1 + z * 0.22)).toFixed(2));
      // Comtés : seulement de près, sinon ils encombrent la vue d'ensemble.
      map.getContainer().classList.toggle('show-counties', z >= ZOOM.counties);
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
const LABEL_PRIORITY = ['continent', 'country', 'sea', 'mountain', 'river', 'district', 'county', 'parallel'];
/** Marge autour de chaque étiquette, en pixels écran. */
const LABEL_GAP = 4;

const overlaps = (r: DOMRect, p: DOMRect) =>
  r.left - LABEL_GAP < p.right && r.right + LABEL_GAP > p.left && r.top - LABEL_GAP < p.bottom && r.bottom + LABEL_GAP > p.top;

/**
 * Masque les étiquettes qui en chevauchent une plus importante, ou un marqueur de lieu.
 * Les positions relatives ne changent qu'avec le zoom : on recalcule en fin de zoom
 * (après la mise à jour de --label-scale) et quand les éléments affichés changent.
 */
export function LabelDeclutter({ deps }: { deps: unknown[] }) {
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
        const rank = (el: HTMLElement) => LABEL_PRIORITY.findIndex((k) => el.classList.contains(`region-label--${k}`));
        labels.sort((a, b) => rank(a) - rank(b)); // tri stable : l'ordre des données départage
        for (const el of labels) {
          const span = el.firstElementChild;
          if (!span) continue;
          const r = span.getBoundingClientRect();
          if (!r.width) continue; // étiquette masquée par le zoom (comtés) : elle ne gêne personne
          const hit = placed.some((p) => overlaps(r, p));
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
export function CoordinatePicker({ image }: { image: MapImage }) {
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
