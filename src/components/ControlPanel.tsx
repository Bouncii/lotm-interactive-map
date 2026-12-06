import { ChevronDown, Route } from 'lucide-react';
import { useId, useState } from 'react';
import { CATEGORIES } from '../data/categories';
import type { LocationCategory, LotmLocation } from '../data/types';

interface Props {
  locations: LotmLocation[];
  activeCategories: Set<LocationCategory>;
  onToggleCategory: (c: LocationCategory) => void;
  /** Calque du trajet de Klein (carte du monde) : nombre d'étapes du volume choisi. */
  route?: { steps: number; active: boolean; onToggle: () => void };
}

/** Écran étroit (mobile) : la légende y couvrirait une bonne part de la carte, elle démarre repliée. */
const isNarrowScreen = () => window.matchMedia('(max-width: 820px)').matches;

export function ControlPanel({ locations, activeCategories, onToggleCategory, route }: Props) {
  const [open, setOpen] = useState(() => !isNarrowScreen());
  const listId = useId();
  // Rien à filtrer (ex. plan de ville sans lieux) : pas de légende vide.
  if (locations.length === 0) return null;
  return (
    <aside className={`control-panel${open ? '' : ' is-collapsed'}`} aria-label="Map filters">
      <h2 className="control-panel__title">
        <button
          type="button"
          className="panel-heading"
          aria-expanded={open}
          aria-controls={listId}
          onClick={() => setOpen((o) => !o)}
        >
          Legend
          <span className="panel-heading__rule" aria-hidden />
          <ChevronDown className="panel-heading__chevron" size={14} aria-hidden />
        </button>
      </h2>
      <ul className="filter-list" id={listId} hidden={!open}>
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
        {route && (
          <>
            <li className="filter-list__separator" aria-hidden />
            <li>
              <button
                type="button"
                className={`filter cat-route${route.active ? ' is-active' : ''}`}
                aria-pressed={route.active}
                onClick={route.onToggle}
                title="Klein's journey in the selected volume; earlier volumes appear faded"
              >
                <span className="filter__icon">
                  <Route size={15} />
                </span>
                <span className="filter__label">Klein's Route</span>
                <span className="filter__count">{route.steps}</span>
              </button>
            </li>
          </>
        )}
      </ul>
    </aside>
  );
}
