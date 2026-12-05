import L from 'leaflet';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { categoryById } from '../data/categories';
import type { LocationCategory } from '../data/types';

const glyphCache = new Map<LocationCategory, string>();

function glyph(category: LocationCategory) {
  let svg = glyphCache.get(category);
  if (!svg) {
    svg = renderToStaticMarkup(
      createElement(categoryById[category].icon, { size: 18, strokeWidth: 1.75 }),
    );
    glyphCache.set(category, svg);
  }
  return svg;
}

const iconCache = new Map<string, L.DivIcon>();

/** Icône d'un lieu révélé. */
export function locationIcon(category: LocationCategory, selected: boolean) {
  const key = `${category}:${selected}`;
  let icon = iconCache.get(key);
  if (!icon) {
    icon = L.divIcon({
      className: 'lotm-marker-wrapper',
      html: `<div class="lotm-marker cat-${category}${selected ? ' is-selected' : ''}">
               <span class="lotm-marker__ring"></span>
               <span class="lotm-marker__glyph">${glyph(category)}</span>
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
