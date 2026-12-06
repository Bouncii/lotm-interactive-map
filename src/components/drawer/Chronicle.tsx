import { BookOpen, ExternalLink } from 'lucide-react';
import type { LoreEvent } from '../../data/events';
import type { VolumeId } from '../../data/types';
import { VOLUMES, toRoman } from '../../data/volumes';
import { track } from '../../lib/analytics';
import { wikiUrl } from './entry';

const volumeTitle = (v: VolumeId) => VOLUMES[v - 1].title;

/** Chronique d'une fiche : ses événements jusqu'au volume choisi, sur une ligne de temps. */
export function Chronicle({ events, volume }: { events: LoreEvent[]; volume: VolumeId }) {
  return (
    <section className="dossier__section dossier__chronicle" aria-label="Chronicle">
      <h3 className="dossier__heading">
        <BookOpen size={14} /> Chronicle
      </h3>
      {events.length > 0 ? (
        <ol className="chronicle">
          {events.map((e) => (
            <li key={e.id} className="chronicle__event">
              <p className="chronicle__meta">
                <span className="chronicle__volume" title={`Volume ${e.volume} — ${volumeTitle(e.volume)}`}>
                  Vol. {toRoman(e.volume)}
                </span>
                <span>Ch. {e.chapters}</span>
                {e.date && <span>{e.date}</span>}
              </p>
              <h4 className="chronicle__title">{e.title}</h4>
              <p className="chronicle__text">{e.text}</p>
              {e.wiki && (
                <a
                  className="chronicle__wiki"
                  href={wikiUrl(e.wiki)}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => track('Wiki link', { page: e.wiki! })}
                >
                  <ExternalLink size={12} /> {e.wiki}
                </a>
              )}
            </li>
          ))}
        </ol>
      ) : (
        <p className="chronicle__empty">
          No recorded events here up to Volume {toRoman(volume)} — {volumeTitle(volume)}.
        </p>
      )}
    </section>
  );
}
