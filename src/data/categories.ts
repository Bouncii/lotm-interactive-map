import { Anchor, Castle, Crown, type LucideIcon } from 'lucide-react';
import type { LocationCategory } from './types';

export interface CategoryInfo {
  id: LocationCategory;
  label: string;
  icon: LucideIcon;
}

export const CATEGORIES: CategoryInfo[] = [
  { id: 'capital', label: 'Capitales', icon: Crown },
  { id: 'city', label: 'Villes & Ports', icon: Castle },
  { id: 'sea', label: 'Mers & Îles', icon: Anchor },
];

export const categoryById = Object.fromEntries(CATEGORIES.map((c) => [c.id, c])) as Record<
  LocationCategory,
  CategoryInfo
>;
