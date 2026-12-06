import { countryKey, type CountryInfo } from '../data/countries';
import type { LotmLocation } from '../data/types';

const normalize = (s: string) =>
  s
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase();

/** Résultat de recherche : un lieu, ou un pays (dont la fiche s'ouvre sur la carte du monde). */
export type SearchTarget = { kind: 'location'; location: LotmLocation } | { kind: 'country'; country: CountryInfo };

export interface SearchHit {
  target: SearchTarget;
  /** Ce qui a correspondu, si ce n'est pas le nom lui-même. */
  matchedOn?: string;
}

export const targetKey = (t: SearchTarget) => (t.kind === 'location' ? t.location.id : countryKey(t.country.id));
export const targetName = (t: SearchTarget) => (t.kind === 'location' ? t.location.name : t.country.name);

/**
 * Recherche par nom, alias ou région (lieux) et par nom ou alias (pays), insensible aux accents.
 * Les noms qui commencent par la requête passent devant ; à égalité, les pays passent devant les lieux.
 */
export function searchAtlas(
  locations: LotmLocation[],
  countries: CountryInfo[],
  query: string,
  limit = 8,
): SearchHit[] {
  const q = normalize(query.trim());
  if (!q) return [];
  const hits: (SearchHit & { score: number })[] = [];

  const consider = (target: SearchTarget, name: string, others: string[], bonus: number) => {
    const n = normalize(name);
    if (n.startsWith(q)) return hits.push({ target, score: 0 + bonus });
    if (n.includes(q)) return hits.push({ target, score: 1 + bonus });
    const match = others.find((c) => normalize(c).includes(q));
    if (match) hits.push({ target, matchedOn: match, score: 2 + bonus });
  };

  for (const country of countries) consider({ kind: 'country', country }, country.name, country.aliases ?? [], 0);
  for (const location of locations) {
    consider({ kind: 'location', location }, location.name, [...(location.aliases ?? []), location.region], 0.5);
  }

  return hits
    .sort((a, b) => a.score - b.score || targetName(a.target).localeCompare(targetName(b.target)))
    .slice(0, limit)
    .map(({ target, matchedOn }) => ({ target, matchedOn }));
}
