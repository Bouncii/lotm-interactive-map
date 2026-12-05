import type { LatLngBoundsExpression, LatLngTuple } from 'leaflet';
import { MAP_CONFIG } from '../config/map';
import type { MapPoint } from '../data/types';

/** Pixels [y depuis le haut, x] → LatLng Leaflet en CRS.Simple (y depuis le bas). */
export const toLatLng = ([y, x]: MapPoint): LatLngTuple => [MAP_CONFIG.height - y, x];

/** LatLng Leaflet → pixels [y depuis le haut, x], arrondis. */
export const toMapPoint = (lat: number, lng: number): MapPoint => [
  Math.round(MAP_CONFIG.height - lat),
  Math.round(lng),
];

export const MAP_BOUNDS: LatLngBoundsExpression = [
  [0, 0],
  [MAP_CONFIG.height, MAP_CONFIG.width],
];
