import type { LotmLocation, Revealed, VolumeId } from '../data/types';

export type SpoilerMode = 'fog' | 'hide';

export const isRevealed = (item: Revealed, volume: VolumeId) => item.volume <= volume;

/** Sépare une liste en éléments visibles et nombre d'éléments encore scellés. */
export function splitByVolume<T extends Revealed>(items: T[] | undefined, volume: VolumeId) {
  const all = items ?? [];
  const visible = all.filter((i) => isRevealed(i, volume));
  return { visible, sealed: all.filter((i) => !isRevealed(i, volume)) };
}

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

/**
 * Recherche sans spoiler : seuls les lieux révélés sont trouvables, et seuls
 * leurs personnages ou événements révélés servent à la correspondance.
 */
export function searchLocations(
  locations: LotmLocation[],
  query: string,
  volume: VolumeId,
  limit = 8,
): SearchHit[] {
  const q = normalize(query.trim());
  if (!q) return [];
  const hits: (SearchHit & { score: number })[] = [];

  for (const location of locations) {
    if (!isRevealed(location, volume)) continue;
    const name = normalize(location.name);
    if (name.startsWith(q)) {
      hits.push({ location, score: 0 });
      continue;
    }
    if (name.includes(q)) {
      hits.push({ location, score: 1 });
      continue;
    }
    const candidates: string[] = [
      ...(location.aliases ?? []),
      location.region,
      ...location.affiliations,
      ...splitByVolume(location.characters, volume).visible.map((c) => c.name),
      ...splitByVolume(location.events, volume).visible.map((e) => e.title),
    ];
    const match = candidates.find((c) => normalize(c).includes(q));
    if (match) hits.push({ location, matchedOn: match, score: 2 });
  }

  return hits
    .sort((a, b) => a.score - b.score || a.location.name.localeCompare(b.location.name))
    .slice(0, limit)
    .map(({ location, matchedOn }) => ({ location, matchedOn }));
}
