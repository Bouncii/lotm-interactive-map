import type { LatLngTuple } from 'leaflet';
import type { MapImage, MapPoint } from '../data/types';

/** Pixels [y depuis le haut, x] → LatLng Leaflet en CRS.Simple (y depuis le bas). */
export const toLatLng = ([y, x]: MapPoint, img: MapImage): LatLngTuple => [img.height - y, x];

/** LatLng Leaflet → pixels [y depuis le haut, x], arrondis par défaut. */
export const toMapPoint = (lat: number, lng: number, img: MapImage, round = true): MapPoint =>
  round ? [Math.round(img.height - lat), Math.round(lng)] : [img.height - lat, lng];

export const boundsOf = (img: MapImage): [LatLngTuple, LatLngTuple] => [
  [0, 0],
  [img.height, img.width],
];
