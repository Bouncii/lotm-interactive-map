import { CATEGORIES } from '../data/categories';
import type { LocationCategory, LotmLocation } from '../data/types';

interface Props {
  locations: LotmLocation[];
  activeCategories: Set<LocationCategory>;
  onToggleCategory: (c: LocationCategory) => void;
}

export function ControlPanel({ locations, activeCategories, onToggleCategory }: Props) {
  // Rien à filtrer (ex. plan de ville sans lieux) : pas de légende vide.
  if (locations.length === 0) return null;
  return (
    <aside className="control-panel" aria-label="Filtres de la carte">
      <h2 className="panel-heading">Légende</h2>
      <ul className="filter-list">
        {CATEGORIES.map(({ id, label, icon: Icon }) => {
          const count = locations.filter((l) => l.category === id).length;
          if (count === 0) return null;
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
                <span className="filter__count">{count}</span>
              </button>
            </li>
          );
        })}
      </ul>
    </aside>
  );
}
