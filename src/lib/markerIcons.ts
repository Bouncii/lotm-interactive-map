import L from 'leaflet';
import { createElement } from 'react';
import { flushSync } from 'react-dom';
import { createRoot } from 'react-dom/client';
import { CATEGORIES } from '../data/categories';
import type { LocationCategory } from '../data/types';

/**
 * SVG des icônes lucide, pré-rendus une seule fois au chargement du module,
 * avant le premier rendu React (flushSync est interdit pendant un rendu).
 * Ce rendu synchrone dans un nœud détaché évite d'embarquer react-dom/server.
 */
const GLYPHS = (() => {
  const host = document.createElement('div');
  const root = createRoot(host);
  const out = {} as Record<LocationCategory, string>;
  for (const c of CATEGORIES) {
    flushSync(() => root.render(createElement(c.icon, { size: 18, strokeWidth: 1.75 })));
    out[c.id] = host.innerHTML;
  }
  root.unmount();
  return out;
})();

const glyph = (category: LocationCategory) => GLYPHS[category];

const iconCache = new Map<string, L.DivIcon>();

/** Icône d'un lieu. */
export function locationIcon(category: LocationCategory, selected: boolean, hasPlan = false) {
  const key = `${category}:${selected}:${hasPlan}`;
  let icon = iconCache.get(key);
  if (!icon) {
    icon = L.divIcon({
      className: 'lotm-marker-wrapper',
      html: `<div class="lotm-marker cat-${category}${selected ? ' is-selected' : ''}${hasPlan ? ' has-plan' : ''}">
               <span class="lotm-marker__ring"></span>
               <span class="lotm-marker__glyph">${glyph(category)}</span>
               ${hasPlan ? '<span class="lotm-marker__plan" aria-hidden="true">⌖</span>' : ''}
             </div>`,
      iconSize: [40, 40],
      iconAnchor: [20, 20],
    });
    iconCache.set(key, icon);
  }
  return icon;
}

const arrowCache = new Map<number, L.DivIcon>();

/** Flèche de sens du trajet de Klein, tournée de `angle` degrés (sens horaire depuis l'est). */
export function routeArrowIcon(angle: number) {
  let icon = arrowCache.get(angle);
  if (!icon) {
    icon = L.divIcon({
      className: 'route-arrow',
      html: `<svg viewBox="-6 -6 12 12" width="14" height="14" style="transform: rotate(${angle}deg)"><path d="M-3,-4 L3,0 L-3,4" /></svg>`,
      iconSize: [14, 14],
      iconAnchor: [7, 7],
    });
    arrowCache.set(angle, icon);
  }
  return icon;
}

const regionCache = new Map<string, L.DivIcon>();

/** Étiquette textuelle non interactive (pays, continent…), éventuellement inclinée de `angle` degrés. */
export function regionIcon(text: string, modifier: string, angle = 0, spacing?: number) {
  const key = `${modifier}:${text}:${angle}:${spacing}`;
  let icon = regionCache.get(key);
  if (!icon) {
    icon = L.divIcon({
      className: `region-label region-label--${modifier}`,
      html: `<span style="${angle ? `--angle: ${angle}deg;` : ''}${spacing ? `letter-spacing: ${spacing}em;` : ''}">${text}</span>`,
      iconSize: [0, 0],
    });
    regionCache.set(key, icon);
  }
  return icon;
}
