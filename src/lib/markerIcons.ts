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

/** Icône d'un lieu révélé. */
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

/** Icône d'un lieu encore sous le Brouillard Gris. */
export const fogIcon = L.divIcon({
  className: 'lotm-marker-wrapper',
  html: `<div class="lotm-fog"><span class="lotm-fog__cloud"></span><span class="lotm-fog__mark">?</span></div>`,
  iconSize: [56, 56],
  iconAnchor: [28, 28],
});

const regionCache = new Map<string, L.DivIcon>();

/** Étiquette textuelle non interactive (pays, continent…). */
export function regionIcon(text: string, modifier: string) {
  const key = `${modifier}:${text}`;
  let icon = regionCache.get(key);
  if (!icon) {
    icon = L.divIcon({
      className: `region-label region-label--${modifier}`,
      html: `<span>${text}</span>`,
      iconSize: [0, 0],
    });
    regionCache.set(key, icon);
  }
  return icon;
}
