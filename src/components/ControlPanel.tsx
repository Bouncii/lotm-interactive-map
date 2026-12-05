import { CloudFog, EyeOff, Footprints } from 'lucide-react';
import { CATEGORIES } from '../data/categories';
import type { LocationCategory, LotmLocation, VolumeId } from '../data/types';
import { isRevealed, type SpoilerMode } from '../lib/spoilers';

interface Props {
  locations: LotmLocation[];
  volume: VolumeId;
  activeCategories: Set<LocationCategory>;
  onToggleCategory: (c: LocationCategory) => void;
  /** `null` : option indisponible sur cette carte. */
  showJourney: boolean | null;
  onToggleJourney: () => void;
  spoilerMode: SpoilerMode;
  onSpoilerModeChange: (m: SpoilerMode) => void;
}

export function ControlPanel({
  locations,
  volume,
  activeCategories,
  onToggleCategory,
  showJourney,
  onToggleJourney,
  spoilerMode,
  onSpoilerModeChange,
}: Props) {
  return (
    <aside className="control-panel" aria-label="Filtres de la carte">
      <h2 className="panel-heading">Légende</h2>
      <ul className="filter-list">
        {CATEGORIES.map(({ id, label, icon: Icon }) => {
          const all = locations.filter((l) => l.category === id);
          if (all.length === 0) return null;
          const known = all.filter((l) => isRevealed(l, volume)).length;
          const active = activeCategories.has(id);
          return (
            <li key={id}>
              <button
                type="button"
                className={`filter cat-${id}${active ? ' is-active' : ''}`}
                aria-pressed={active}
                onClick={() => onToggleCategory(id)}
              >
                <span className="filter__icon">
                  <Icon size={15} />
                </span>
                <span className="filter__label">{label}</span>
                <span className="filter__count" title={`${known} révélé(s) sur ${all.length}`}>
                  {known}
                  {known < all.length && <span className="filter__sealed">+{all.length - known}</span>}
                </span>
              </button>
            </li>
          );
        })}
      </ul>

      <h2 className="panel-heading">Options</h2>
      {showJourney !== null && (
        <button
          type="button"
          className={`toggle${showJourney ? ' is-active' : ''}`}
          aria-pressed={showJourney}
          onClick={onToggleJourney}
        >
          <Footprints size={15} /> Parcours de Klein
        </button>
      )}

      <div className="segmented" role="radiogroup" aria-label="Lieux non encore révélés">
        <button
          type="button"
          role="radio"
          aria-checked={spoilerMode === 'fog'}
          className={spoilerMode === 'fog' ? 'is-active' : ''}
          onClick={() => onSpoilerModeChange('fog')}
          title="Afficher les lieux futurs sous le Brouillard Gris"
        >
          <CloudFog size={14} /> Brouillard
        </button>
        <button
          type="button"
          role="radio"
          aria-checked={spoilerMode === 'hide'}
          className={spoilerMode === 'hide' ? 'is-active' : ''}
          onClick={() => onSpoilerModeChange('hide')}
          title="Masquer complètement les lieux futurs"
        >
          <EyeOff size={14} /> Masquer
        </button>
      </div>
    </aside>
  );
}
