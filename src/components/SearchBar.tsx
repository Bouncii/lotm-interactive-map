import { Search, X } from 'lucide-react';
import { useId, useMemo, useState } from 'react';
import { categoryById } from '../data/categories';
import type { LotmLocation, VolumeId } from '../data/types';
import { searchLocations } from '../lib/spoilers';

interface Props {
  locations: LotmLocation[];
  volume: VolumeId;
  onPick: (location: LotmLocation) => void;
}

export function SearchBar({ locations, volume, onPick }: Props) {
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const listId = useId();

  const hits = useMemo(() => searchLocations(locations, query, volume), [locations, query, volume]);

  const pick = (loc: LotmLocation) => {
    onPick(loc);
    setQuery(loc.name);
    setOpen(false);
  };

  return (
    <div className="search" onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && setOpen(false)}>
      <Search className="search__icon" size={16} aria-hidden />
      <input
        type="search"
        className="search__input"
        placeholder="Lieu, faction, personnage…"
        value={query}
        role="combobox"
        aria-expanded={open && hits.length > 0}
        aria-controls={listId}
        aria-activedescendant={hits[active] ? `${listId}-${active}` : undefined}
        onChange={(e) => {
          setQuery(e.target.value);
          setActive(0);
          setOpen(true);
        }}
        onFocus={() => setOpen(true)}
        onKeyDown={(e) => {
          if (e.key === 'ArrowDown') {
            e.preventDefault();
            setActive((a) => Math.min(a + 1, hits.length - 1));
          } else if (e.key === 'ArrowUp') {
            e.preventDefault();
            setActive((a) => Math.max(a - 1, 0));
          } else if (e.key === 'Enter' && hits[active]) {
            pick(hits[active].location);
          } else if (e.key === 'Escape') {
            setOpen(false);
          }
        }}
      />
      {query && (
        <button
          type="button"
          className="search__clear"
          aria-label="Effacer la recherche"
          onClick={() => {
            setQuery('');
            setOpen(false);
          }}
        >
          <X size={14} />
        </button>
      )}
      {open && query.trim() && (
        <ul className="search__results" id={listId} role="listbox">
          {hits.length === 0 && <li className="search__empty">Aucune trace dans les archives…</li>}
          {hits.map(({ location, matchedOn }, i) => {
            const Icon = categoryById[location.category].icon;
            return (
              <li
                key={location.id}
                id={`${listId}-${i}`}
                role="option"
                aria-selected={i === active}
                className={`search__hit${i === active ? ' is-active' : ''}`}
                onMouseDown={(e) => e.preventDefault()}
                onMouseEnter={() => setActive(i)}
                onClick={() => pick(location)}
              >
                <Icon size={16} aria-hidden />
                <span className="search__hit-text">
                  <strong>{location.name}</strong>
                  <small>{matchedOn ? `↳ ${matchedOn}` : location.region}</small>
                </span>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
