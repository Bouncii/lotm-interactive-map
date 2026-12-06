import type L from 'leaflet';
import { Fragment } from 'react';
import { Marker, Polyline } from 'react-leaflet';
import type { MapImage } from '../../data/types';
import { toLatLng } from '../../lib/coords';
import { routeArrowIcon } from '../../lib/markerIcons';
import type { RouteSegment } from '../../lib/route';

const STYLE = {
  casing: { color: '#1a140c', weight: 6, opacity: 0.55, lineCap: 'round', lineJoin: 'round' },
  current: { color: '#f0d49a', weight: 2.6, opacity: 0.95, lineCap: 'round', lineJoin: 'round' },
  past: { color: '#f0d49a', weight: 1.6, opacity: 0.28, lineCap: 'round', lineJoin: 'round' },
} satisfies Record<string, L.PathOptions>;

/** Pointillés des voyages surnaturels ou au chemin inconnu. */
const BEYONDER_DASH = '2 9';

/**
 * Trajet de Klein : les étapes du volume choisi en trait plein, avec une flèche de sens ; celles
 * des volumes déjà lus en fantôme, dessinées dessous.
 */
export function KleinRoute({ segments, image }: { segments: RouteSegment[]; image: MapImage }) {
  const ordered = [...segments].sort((a, b) => Number(a.current) - Number(b.current));
  return ordered.map((s) => {
    const positions = s.points.map((p) => toLatLng(p, image));
    const dashArray = s.beyonder ? BEYONDER_DASH : undefined;
    if (!s.current) {
      return <Polyline key={s.key} positions={positions} interactive={false} pathOptions={{ ...STYLE.past, dashArray }} />;
    }
    return (
      <Fragment key={s.key}>
        <Polyline positions={positions} interactive={false} pathOptions={STYLE.casing} />
        <Polyline positions={positions} interactive={false} pathOptions={{ ...STYLE.current, dashArray }} />
        <Marker
          position={toLatLng(s.mid, image)}
          icon={routeArrowIcon(Math.round(s.angle))}
          interactive={false}
          keyboard={false}
        />
      </Fragment>
    );
  });
}
