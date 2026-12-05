import { ExternalLink, Map as MapIcon, MapPin, X } from 'lucide-react';
import { useEffect } from 'react';
import { categoryById } from '../data/categories';
import type { LotmLocation } from '../data/types';

interface Props {
  location: LotmLocation | null;
  onClose: () => void;
  /** Présent si le lieu est une ville dont on peut ouvrir le plan. */
  onOpenCity?: () => void;
}

export function LoreDrawer({ location, onClose, onOpenCity }: Props) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <aside className={`drawer${location ? ' is-open' : ''}`} aria-hidden={!location} aria-label="Location file">
      {location && <DrawerContent key={location.id} location={location} onClose={onClose} onOpenCity={onOpenCity} />}
    </aside>
  );
}

const wikiUrl = (page: string) =>
  `https://lordofthemysteries.fandom.com/wiki/${encodeURIComponent(page.replace(/ /g, '_')).replace(/%2F/g, '/')}`;

function DrawerContent({ location, onClose, onOpenCity }: Omit<Props, 'location'> & { location: LotmLocation }) {
  const category = categoryById[location.category];

  return (
    <div className="dossier">
      <button type="button" className="dossier__close" onClick={onClose} aria-label="Close file">
        <X size={18} />
      </button>

      <header className="dossier__header">
        <span className="dossier__stamp">File: {location.name}</span>
        <span className={`dossier__category cat-${location.category}`}>
          <category.icon size={14} /> {category.singular}
        </span>
        <h2 className="dossier__title">{location.name}</h2>
        {location.aliases && location.aliases.length > 0 && (
          <p className="dossier__aliases">{location.aliases.join(' · ')}</p>
        )}
      </header>

      <dl className="dossier__facts">
        <div>
          <dt>
            <MapPin size={13} /> Region
          </dt>
          <dd>{location.region}</dd>
        </div>
      </dl>

      {onOpenCity && (
        <button type="button" className="dossier__open-city" onClick={onOpenCity}>
          <MapIcon size={16} /> Open the {location.name} city map
        </button>
      )}

      <section className="dossier__section">
        {location.description.split('\n\n').map((para, i) => (
          <p key={i} className="dossier__description">
            {para}
          </p>
        ))}
        {location.wiki && (
          <a className="dossier__wiki" href={wikiUrl(location.wiki)} target="_blank" rel="noopener noreferrer">
            <ExternalLink size={14} /> More on the LotM Wiki
            {location.wiki !== location.name && <span className="dossier__wiki-page">{location.wiki}</span>}
          </a>
        )}
      </section>

      <footer className="dossier__footer">— Nighthawks Archives · Classified —</footer>
    </div>
  );
}
