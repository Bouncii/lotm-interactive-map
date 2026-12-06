import { BookOpen, ExternalLink, Flag, Landmark, Map as MapIcon, MapPin, X, type LucideIcon } from 'lucide-react';
import { useEffect } from 'react';
import { categoryById } from '../data/categories';
import type { CountryInfo } from '../data/countries';
import { eventsFor, type LoreEvent } from '../data/events';
import { PLACE_IMAGES, type LoreImage } from '../data/images';
import type { LotmLocation, VolumeId } from '../data/types';
import { VOLUMES, toRoman } from '../data/volumes';

interface Props {
  location: LotmLocation | null;
  country: CountryInfo | null;
  /** Volume sélectionné : seuls les événements de ce volume ou d'avant sont montrés. */
  volume: VolumeId;
  onClose: () => void;
  /** Présent si le lieu est une ville dont on peut ouvrir le plan. */
  onOpenCity?: () => void;
}

/** Ce que le dossier affiche, qu'il s'agisse d'un lieu ou d'un pays. */
interface Entry {
  /** Clé des événements : `id` du lieu ou `country:<id>`. */
  key: string;
  name: string;
  aliases?: string[];
  badge: { label: string; icon: LucideIcon; className: string };
  facts: { label: string; icon: LucideIcon; value: string }[];
  wiki?: string;
  description: string;
}

const fromLocation = (l: LotmLocation): Entry => {
  const category = categoryById[l.category];
  return {
    key: l.id,
    name: l.name,
    aliases: l.aliases,
    badge: { label: category.singular, icon: category.icon, className: `cat-${l.category}` },
    facts: [{ label: 'Region', icon: MapPin, value: l.region }],
    wiki: l.wiki,
    description: l.description,
  };
};

const fromCountry = (c: CountryInfo): Entry => ({
  key: `country:${c.id}`,
  name: c.name,
  aliases: c.aliases,
  badge: { label: c.kind === 'continent' ? 'Continent' : 'Country', icon: Flag, className: 'cat-country' },
  facts: [
    ...(c.capital ? [{ label: 'Capital', icon: Landmark, value: c.capital }] : []),
    ...(c.kind === 'continent' ? [] : [{ label: 'Continent', icon: MapPin, value: c.continent ?? 'Northern Continent' }]),
  ],
  wiki: c.wiki,
  description: c.description,
});

const wikiUrl = (page: string) =>
  `https://lordofthemysteries.fandom.com/wiki/${encodeURIComponent(page.replace(/ /g, '_')).replace(/%2F/g, '/')}`;

export function LoreDrawer({ location, country, volume, onClose, onOpenCity }: Props) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const entry = location ? fromLocation(location) : country ? fromCountry(country) : null;

  return (
    <aside className={`drawer${entry ? ' is-open' : ''}`} aria-hidden={!entry} aria-label="File">
      {entry && (
        <DrawerContent
          key={entry.key}
          entry={entry}
          events={eventsFor(entry.key, volume)}
          image={PLACE_IMAGES[entry.key]}
          volume={volume}
          onClose={onClose}
          onOpenCity={location ? onOpenCity : undefined}
        />
      )}
    </aside>
  );
}

function DrawerContent({
  entry,
  events,
  image,
  volume,
  onClose,
  onOpenCity,
}: {
  entry: Entry;
  events: LoreEvent[];
  image?: LoreImage;
  volume: VolumeId;
  onClose: () => void;
  onOpenCity?: () => void;
}) {
  const Badge = entry.badge.icon;

  return (
    <div className="dossier">
      <button type="button" className="dossier__close" onClick={onClose} aria-label="Close file">
        <X size={18} />
      </button>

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

      {onOpenCity && (
        <button type="button" className="dossier__open-city" onClick={onOpenCity}>
          <MapIcon size={16} /> Open the {entry.name} city map
        </button>
      )}

      <section className="dossier__section">
        {entry.description.split('\n\n').map((para, i) => (
          <p key={i} className="dossier__description">
            {para}
          </p>
        ))}
        {entry.wiki && (
          <a className="dossier__wiki" href={wikiUrl(entry.wiki)} target="_blank" rel="noopener noreferrer">
            <ExternalLink size={14} /> More on the LotM Wiki
            {entry.wiki !== entry.name && <span className="dossier__wiki-page">{entry.wiki}</span>}
          </a>
        )}
      </section>

      {image && (
        <figure className="dossier__figure">
          <img src={image.src} alt={image.alt} loading="lazy" />
          <figcaption>
            Image: {image.credit} —{' '}
            <a href={image.sourceUrl} target="_blank" rel="noopener noreferrer">
              source
            </a>
          </figcaption>
        </figure>
      )}

      <section className="dossier__section dossier__chronicle" aria-label="Chronicle">
        <h3 className="dossier__heading">
          <BookOpen size={14} /> Chronicle
        </h3>
        {events.length > 0 ? (
          <ol className="chronicle">
            {events.map((e) => (
              <li key={e.id} className="chronicle__event">
                <p className="chronicle__meta">
                  <span className="chronicle__volume" title={`Volume ${e.volume} — ${VOLUMES[e.volume - 1].title}`}>
                    Vol. {toRoman(e.volume)}
                  </span>
                  <span>Ch. {e.chapters}</span>
                  {e.date && <span>{e.date}</span>}
                </p>
                <h4 className="chronicle__title">{e.title}</h4>
                <p className="chronicle__text">{e.text}</p>
                {e.wiki && (
                  <a className="chronicle__wiki" href={wikiUrl(e.wiki)} target="_blank" rel="noopener noreferrer">
                    <ExternalLink size={12} /> {e.wiki}
                  </a>
                )}
              </li>
            ))}
          </ol>
        ) : (
          <p className="chronicle__empty">
            No recorded events here up to Volume {toRoman(volume)} — {VOLUMES[volume - 1].title}.
          </p>
        )}
      </section>

      <footer className="dossier__footer">— Nighthawks Archives · Classified —</footer>
    </div>
  );
}
