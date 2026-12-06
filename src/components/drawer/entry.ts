import { Flag, Landmark, MapPin, type LucideIcon } from 'lucide-react';
import { categoryById } from '../../data/categories';
import { countryKey, countryKindLabel, type CountryInfo } from '../../data/countries';
import type { LotmLocation } from '../../data/types';

/** Ce que la fiche affiche, qu'il s'agisse d'un lieu, d'un pays ou d'un continent. */
export interface Entry {
  /** Clé des événements et des images : `id` du lieu ou `country:<id>`. */
  key: string;
  name: string;
  aliases?: string[];
  badge: { label: string; icon: LucideIcon; className: string };
  facts: { label: string; icon: LucideIcon; value: string }[];
  wiki?: string;
  /** Paragraphes séparés par `\n\n`. */
  description: string;
}

export function locationEntry(l: LotmLocation): Entry {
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
}

export function countryEntry(c: CountryInfo): Entry {
  const facts: Entry['facts'] = [];
  if (c.capital) facts.push({ label: 'Capital', icon: Landmark, value: c.capital });
  if (c.kind !== 'continent') facts.push({ label: 'Continent', icon: MapPin, value: 'Northern Continent' });
  return {
    key: countryKey(c.id),
    name: c.name,
    aliases: c.aliases,
    badge: { label: countryKindLabel(c), icon: Flag, className: 'cat-country' },
    facts,
    wiki: c.wiki,
    description: c.description,
  };
}

/** Lien vers une page du wiki LotM. */
export const wikiUrl = (page: string) =>
  `https://lordofthemysteries.fandom.com/wiki/${encodeURIComponent(page.replace(/ /g, '_')).replace(/%2F/g, '/')}`;
