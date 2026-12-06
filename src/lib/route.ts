import { KLEIN_ROUTE } from '../data/kleinRoute';
import { locationById } from '../data/lotmLocations';
import type { MapPoint, VolumeId } from '../data/types';

export interface RouteSegment {
  key: string;
  /** Tracé [y, x] sur la carte du monde. */
  points: MapPoint[];
  beyonder: boolean;
  /** Étape du volume choisi (sinon, étape d'un volume déjà lu, tracée en fantôme). */
  current: boolean;
  /** Milieu du tracé et direction du trajet (degrés, sens horaire depuis l'est), pour la flèche. */
  mid: MapPoint;
  angle: number;
}

/**
 * Arc entre deux points, décalé sur la droite du sens de marche : l'aller et le retour entre
 * deux mêmes lieux restent ainsi distincts.
 */
function arc(a: MapPoint, b: MapPoint, bend = 0.12, steps = 16): MapPoint[] {
  const [ay, ax] = a;
  const [by, bx] = b;
  const dx = bx - ax;
  const dy = by - ay;
  // Normale à droite du sens de marche (y vers le bas).
  const cx = (ax + bx) / 2 - dy * bend;
  const cy = (ay + by) / 2 + dx * bend;
  return Array.from({ length: steps + 1 }, (_, i) => {
    const t = i / steps;
    const u = 1 - t;
    return [u * u * ay + 2 * u * t * cy + t * t * by, u * u * ax + 2 * u * t * cx + t * t * bx] as MapPoint;
  });
}

/** Point à mi-longueur d'une polyligne, et direction du tracé en ce point. */
function midpoint(line: MapPoint[]): { mid: MapPoint; angle: number } {
  const len = (p: MapPoint, q: MapPoint) => Math.hypot(q[0] - p[0], q[1] - p[1]);
  const total = line.slice(1).reduce((s, p, i) => s + len(line[i], p), 0);
  let acc = 0;
  for (let i = 1; i < line.length; i++) {
    const d = len(line[i - 1], line[i]);
    if (acc + d >= total / 2) {
      const t = d ? (total / 2 - acc) / d : 0;
      const [y0, x0] = line[i - 1];
      const [y1, x1] = line[i];
      return {
        mid: [y0 + (y1 - y0) * t, x0 + (x1 - x0) * t],
        angle: (Math.atan2(y1 - y0, x1 - x0) * 180) / Math.PI,
      };
    }
    acc += d;
  }
  return { mid: line[0], angle: 0 };
}

/** Étapes du trajet de Klein jusqu'au volume choisi ; celles dont un lieu est inconnu sont ignorées. */
export function kleinRoute(volume: VolumeId): RouteSegment[] {
  const resolve = (p: string | MapPoint) => (typeof p === 'string' ? locationById.get(p)?.coords : p);
  const segments: RouteSegment[] = [];
  KLEIN_ROUTE.forEach((leg, i) => {
    if (leg.volume > volume) return;
    const from = resolve(leg.from);
    const to = resolve(leg.to);
    if (!from || !to) return;
    const stops = [from, ...(leg.via ?? []), to];
    const points = stops.slice(1).flatMap((p, k) => arc(stops[k], p).slice(k ? 1 : 0));
    segments.push({ key: `leg-${i}`, points, beyonder: !!leg.beyonder, current: leg.volume === volume, ...midpoint(points) });
  });
  return segments;
}
