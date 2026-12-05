import { Map as MapIcon, MapPin, X } from 'lucide-react';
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
    <aside className={`drawer${location ? ' is-open' : ''}`} aria-hidden={!location} aria-label="Dossier du lieu">
      {location && <DrawerContent key={location.id} location={location} onClose={onClose} onOpenCity={onOpenCity} />}
    </aside>
  );
}

function DrawerContent({ location, onClose, onOpenCity }: Omit<Props, 'location'> & { location: LotmLocation }) {
  const category = categoryById[location.category];

  return (
    <div className="dossier">
      <button type="button" className="dossier__close" onClick={onClose} aria-label="Fermer le dossier">
        <X size={18} />
      </button>

      <header className="dossier__header">
        <span className="dossier__stamp">Dossier n° {location.id.toUpperCase().slice(0, 12)}</span>
        <span className={`dossier__category cat-${location.category}`}>
          <category.icon size={14} /> {category.label}
        </span>
        <h2 className="dossier__title">{location.name}</h2>
        {location.aliases && location.aliases.length > 0 && (
          <p className="dossier__aliases">{location.aliases.join(' · ')}</p>
        )}
      </header>

      <dl className="dossier__facts">
        <div>
          <dt>
            <MapPin size={13} /> Région
          </dt>
          <dd>{location.region}</dd>
        </div>
      </dl>

      {onOpenCity && (
        <button type="button" className="dossier__open-city" onClick={onOpenCity}>
          <MapIcon size={16} /> Ouvrir le plan de {location.name}
        </button>
      )}

      <section className="dossier__section">
        <p className="dossier__description">{location.description}</p>
      </section>

      <footer className="dossier__footer">— Archives des Nighthawks · Classé confidentiel —</footer>
    </div>
  );
}
