import { Lock, Map as MapIcon, MapPin, Scroll, Users, X } from 'lucide-react';
import { useEffect } from 'react';
import { categoryById } from '../data/categories';
import type { LotmLocation, VolumeId } from '../data/types';
import { splitByVolume } from '../lib/spoilers';

interface Props {
  location: LotmLocation | null;
  volume: VolumeId;
  onClose: () => void;
  /** Présent si le lieu est une ville dont on peut ouvrir le plan. */
  onOpenCity?: () => void;
}

export function LoreDrawer({ location, volume, onClose, onOpenCity }: Props) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <aside className={`drawer${location ? ' is-open' : ''}`} aria-hidden={!location} aria-label="Dossier du lieu">
      {location && (
        <DrawerContent key={location.id} location={location} volume={volume} onClose={onClose} onOpenCity={onOpenCity} />
      )}
    </aside>
  );
}

function DrawerContent({ location, volume, onClose, onOpenCity }: Omit<Props, 'location'> & { location: LotmLocation }) {
  const category = categoryById[location.category];
  const events = splitByVolume(location.events, volume);
  const characters = splitByVolume(location.characters, volume);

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
        {location.affiliations.length > 0 && (
          <div>
            <dt>
              <Scroll size={13} /> Affiliation
            </dt>
            <dd>
              <ul className="tags">
                {location.affiliations.map((a) => (
                  <li key={a}>{a}</li>
                ))}
              </ul>
            </dd>
          </div>
        )}
        <div>
          <dt>Première apparition</dt>
          <dd>Volume {location.volume}</dd>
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

      {(characters.visible.length > 0 || characters.sealed.length > 0) && (
        <section className="dossier__section">
          <h3>
            <Users size={15} /> Personnes liées
          </h3>
          <ul className="characters">
            {characters.visible.map((c) => (
              <li key={c.name + (c.role ?? '')}>
                <span>{c.name}</span>
                {c.role && <em>{c.role}</em>}
              </li>
            ))}
            {characters.sealed.length > 0 && (
              <li className="sealed-inline">
                <Lock size={12} /> {characters.sealed.length} identité(s) scellée(s)
              </li>
            )}
          </ul>
        </section>
      )}

      {(events.visible.length > 0 || events.sealed.length > 0) && (
        <section className="dossier__section">
          <h3>Événements majeurs</h3>
          <ol className="timeline">
            {events.visible.map((e) => (
              <li key={e.title} className="timeline__item">
                <span className="timeline__vol">Vol. {e.volume}</span>
                <h4>{e.title}</h4>
                <p>{e.description}</p>
              </li>
            ))}
            {events.sealed.map((e, i) => (
              // Le texte réel n'est jamais injecté dans le DOM : aucun spoiler via l'inspecteur.
              <li key={`sealed-${i}`} className="timeline__item timeline__item--sealed">
                <span className="timeline__vol">Vol. {e.volume}</span>
                <h4 className="redacted" aria-hidden>
                  ████████ ██████
                </h4>
                <p className="redacted" aria-hidden>
                  ████ ███████ ██ █████████ ████ ██████ ████████ ███ ██████.
                </p>
                <span className="seal">
                  <Lock size={13} /> Scellé jusqu'au Volume {e.volume}
                </span>
              </li>
            ))}
          </ol>
        </section>
      )}

      <footer className="dossier__footer">— Archives des Nighthawks · Classé confidentiel —</footer>
    </div>
  );
}
