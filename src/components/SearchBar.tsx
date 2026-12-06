import { Flag, Search, X } from 'lucide-react';
import { useId, useMemo, useState } from 'react';
import { categoryById } from '../data/categories';
import { countryKindLabel, type CountryInfo } from '../data/countries';
import type { LotmLocation } from '../data/types';
import { searchAtlas, targetKey, targetName, type SearchTarget } from '../lib/search';

interface Props {
  locations: LotmLocation[];
  countries: CountryInfo[];
  onPick: (target: SearchTarget) => void;
}

/** Sous-titre d'un pays dans les résultats : « Country — capital Backlund » ou « Continent ». */
const countryDetail = (c: CountryInfo) => countryKindLabel(c) + (c.capital ? ` — capital ${c.capital}` : '');

/** Recherche de lieux et de pays, au clavier (flèches, Entrée, Échap) ou à la souris. */
export function SearchBar({ locations, countries, onPick }: Props) {
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const listId = useId();

  const hits = useMemo(() => searchAtlas(locations, countries, query), [locations, countries, query]);

  const pick = (target: SearchTarget) => {
    onPick(target);
    setQuery(targetName(target));
    setOpen(false);
  };

  return (
    <div className="search" onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && setOpen(false)}>
      <Search className="search__icon" size={16} aria-hidden />
      <input
        type="search"
        className="search__input"
        placeholder="City, port, island, country…"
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
            pick(hits[active].target);
          } else if (e.key === 'Escape') {
            setOpen(false);
          }
        }}
      />
      {query && (
        <button
          type="button"
          className="search__clear"
          aria-label="Clear search"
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
          {hits.length === 0 && <li className="search__empty">No trace in the archives…</li>}
          {hits.map(({ target, matchedOn }, i) => {
            const Icon = target.kind === 'location' ? categoryById[target.location.category].icon : Flag;
            const detail = target.kind === 'location' ? target.location.region : countryDetail(target.country);
            return (
              <li
                key={targetKey(target)}
                id={`${listId}-${i}`}
                role="option"
                aria-selected={i === active}
                className={`search__hit${i === active ? ' is-active' : ''}`}
                onMouseDown={(e) => e.preventDefault()}
                onMouseEnter={() => setActive(i)}
                onClick={() => pick(target)}
              >
                <Icon size={16} aria-hidden />
                <span className="search__hit-text">
                  <strong>{targetName(target)}</strong>
                  <small>{matchedOn ? `↳ ${matchedOn}` : detail}</small>
                </span>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
