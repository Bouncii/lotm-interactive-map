import { ExternalLink, Map as MapIcon, X } from 'lucide-react';
import { useEffect } from 'react';
import type { CountryInfo } from '../../data/countries';
import { eventsFor } from '../../data/events';
import { PLACE_IMAGES, type LoreImage } from '../../data/images';
import type { LotmLocation, VolumeId } from '../../data/types';
import { track } from '../../lib/analytics';
import { Chronicle } from './Chronicle';
import { countryEntry, locationEntry, wikiUrl, type Entry } from './entry';

interface Props {
  location: LotmLocation | null;
  country: CountryInfo | null;
  /** Volume sélectionné : seuls les événements de ce volume ou d'avant sont montrés. */
  volume: VolumeId;
  onClose: () => void;
  /** Présent si le lieu est une ville dont on peut ouvrir le plan. */
  onOpenCity?: () => void;
}

/** Tiroir latéral : la fiche du lieu, du pays ou du continent sélectionné. Échap le ferme. */
export function LoreDrawer({ location, country, volume, onClose, onOpenCity }: Props) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const entry = location ? locationEntry(location) : country ? countryEntry(country) : null;

  return (
    <aside className={`drawer${entry ? ' is-open' : ''}`} aria-hidden={!entry} aria-label="File">
      {entry && (
        <div className="dossier" key={entry.key}>
          <button type="button" className="dossier__close" onClick={onClose} aria-label="Close file">
            <X size={18} />
          </button>
          <DossierHeader entry={entry} />
          {location && onOpenCity && (
            <button type="button" className="dossier__open-city" onClick={onOpenCity}>
              <MapIcon size={16} /> Open the {entry.name} city map
            </button>
          )}
          <Description entry={entry} />
          {PLACE_IMAGES[entry.key] && <Illustration image={PLACE_IMAGES[entry.key]} />}
          <Chronicle events={eventsFor(entry.key, volume)} volume={volume} />
          <footer className="dossier__footer">— Nighthawks Archives · Classified —</footer>
        </div>
      )}
    </aside>
  );
}

/** Tampon, catégorie, nom, autres noms et faits clés (région, capitale…). */
function DossierHeader({ entry }: { entry: Entry }) {
  const Badge = entry.badge.icon;
  return (
    <>
      <header className="dossier__header">
        <span className="dossier__stamp">File: {entry.name}</span>
        <span className={`dossier__category ${entry.badge.className}`}>
          <Badge size={14} /> {entry.badge.label}
        </span>
        <h2 className="dossier__title">{entry.name}</h2>
        {entry.aliases && entry.aliases.length > 0 && <p className="dossier__aliases">{entry.aliases.join(' · ')}</p>}
      </header>
      <dl className="dossier__facts">
        {entry.facts.map(({ label, icon: Icon, value }) => (
          <div key={label}>
            <dt>
              <Icon size={13} /> {label}
            </dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
    </>
  );
}

/** Description en paragraphes, et lien vers la page du wiki. */
function Description({ entry }: { entry: Entry }) {
  return (
    <section className="dossier__section">
      {entry.description.split('\n\n').map((para, i) => (
        <p key={i} className="dossier__description">
          {para}
        </p>
      ))}
      {entry.wiki && (
        <a
          className="dossier__wiki"
          href={wikiUrl(entry.wiki)}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => track('Wiki link', { page: entry.wiki! })}
        >
          <ExternalLink size={14} /> More on the LotM Wiki
          {entry.wiki !== entry.name && <span className="dossier__wiki-page">{entry.wiki}</span>}
        </a>
      )}
    </section>
  );
}

function Illustration({ image }: { image: LoreImage }) {
  return (
    <figure className="dossier__figure">
      <img src={image.src} alt={image.alt} loading="lazy" />
      <figcaption>
        Image: {image.credit} —{' '}
        <a href={image.sourceUrl} target="_blank" rel="noopener noreferrer">
          source
        </a>
      </figcaption>
    </figure>
  );
}
