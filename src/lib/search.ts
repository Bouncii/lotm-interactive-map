import type { LotmLocation } from '../data/types';

const normalize = (s: string) =>
  s
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase();

export interface SearchHit {
  location: LotmLocation;
  /** Ce qui a correspondu, si ce n'est pas le nom lui-même. */
  matchedOn?: string;
}

/** Recherche par nom, alias ou région, insensible aux accents. */
export function searchLocations(locations: LotmLocation[], query: string, limit = 8): SearchHit[] {
  const q = normalize(query.trim());
  if (!q) return [];
  const hits: (SearchHit & { score: number })[] = [];

  for (const location of locations) {
    const name = normalize(location.name);
    if (name.startsWith(q)) {
      hits.push({ location, score: 0 });
      continue;
    }
    if (name.includes(q)) {
      hits.push({ location, score: 1 });
      continue;
    }
    const match = [...(location.aliases ?? []), location.region].find((c) => normalize(c).includes(q));
    if (match) hits.push({ location, matchedOn: match, score: 2 });
  }

  return hits
    .sort((a, b) => a.score - b.score || a.location.name.localeCompare(b.location.name))
    .slice(0, limit)
    .map(({ location, matchedOn }) => ({ location, matchedOn }));
}
