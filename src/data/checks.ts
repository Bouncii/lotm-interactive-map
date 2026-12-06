import { CITY_MAPS, cityMapById } from './cityMaps';
import { LOTM_LOCATIONS, locationById } from './lotmLocations';

/** Dev uniquement : signale dans la console les incohérences entre les fichiers de données. */
export function checkData() {
  const ids = LOTM_LOCATIONS.map((l) => l.id);
  const dupes = ids.filter((id, i) => ids.indexOf(id) !== i);
  if (dupes.length) console.error('Duplicate location ids:', dupes);
  for (const l of LOTM_LOCATIONS) {
    if (l.cityId && !cityMapById.has(l.cityId)) console.error(`"${l.id}": no city map for cityId "${l.cityId}"`);
  }
  for (const c of CITY_MAPS) {
    if (!locationById.has(c.cityId)) console.error(`City map "${c.cityId}": no location with this id`);
  }
}
