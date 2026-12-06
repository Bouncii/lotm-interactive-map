import type L from 'leaflet';
import { Polygon, Tooltip } from 'react-leaflet';
import { countryById, countryKindLabel, type CountryShape } from '../../data/countries';
import type { MapImage } from '../../data/types';
import { toLatLng } from '../../lib/coords';

/** Zones cliquables : invisibles au repos, éclairées au survol et quand elles sont sélectionnées. */
const STYLE = {
  idle: { stroke: false, fillColor: '#e2d5b5', fillOpacity: 0 },
  hover: { stroke: false, fillColor: '#e2d5b5', fillOpacity: 0.08 },
  selected: { stroke: true, color: '#c5a059', weight: 2, opacity: 0.7, fillColor: '#e2d5b5', fillOpacity: 0.12 },
} satisfies Record<string, L.PathOptions>;

interface Props {
  shapes: CountryShape[];
  image: MapImage;
  selectedId: string | null;
  onSelect: (id: string) => void;
}

/** Pays et continents cliquables de la carte du monde, avec leur nom en infobulle. */
export function CountryLayer({ shapes, image, selectedId, onSelect }: Props) {
  return shapes.map(({ id, rings }) => {
    const country = countryById.get(id);
    const selected = id === selectedId;
    return (
      <Polygon
        key={id}
        positions={rings.map((ring) => ring.map(([x, y]) => toLatLng([y, x], image)))}
        pathOptions={selected ? STYLE.selected : STYLE.idle}
        eventHandlers={{
          click: () => onSelect(id),
          mouseover: (e) => !selected && e.target.setStyle(STYLE.hover),
          mouseout: (e) => !selected && e.target.setStyle(STYLE.idle),
        }}
      >
        <Tooltip sticky direction="top" offset={[0, -12]} className="lotm-tooltip">
          <strong>{country?.name ?? id}</strong>
          {country && <em>{countryKindLabel(country)}</em>}
        </Tooltip>
      </Polygon>
    );
  });
}
