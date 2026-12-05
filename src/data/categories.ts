import { Anchor, Castle, Eye, Hourglass, Landmark, Skull, type LucideIcon } from 'lucide-react';
import type { LocationCategory } from './types';

export interface CategoryInfo {
  id: LocationCategory;
  label: string;
  icon: LucideIcon;
}

export const CATEGORIES: CategoryInfo[] = [
  { id: 'city', label: 'Villes & Capitales', icon: Castle },
  { id: 'landmark', label: 'Bâtiments & Adresses', icon: Landmark },
  { id: 'occult', label: 'Sites Occultes / Ruines', icon: Skull },
  { id: 'sea', label: 'Mers & Îles', icon: Anchor },
  { id: 'organization', label: 'Organisations Secrètes', icon: Eye },
  { id: 'event', label: 'Événements Clés', icon: Hourglass },
];

export const categoryById = Object.fromEntries(CATEGORIES.map((c) => [c.id, c])) as Record<
  LocationCategory,
  CategoryInfo
>;
