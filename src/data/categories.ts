import { Anchor, Castle, Church, Crown, Sparkles, type LucideIcon } from 'lucide-react';
import type { LocationCategory } from './types';

export interface CategoryInfo {
  id: LocationCategory;
  label: string;
  /** Nom d'un seul lieu de la catégorie (dossier, infobulle). */
  singular: string;
  icon: LucideIcon;
}

export const CATEGORIES: CategoryInfo[] = [
  { id: 'capital', label: 'Capitals', singular: 'Capital', icon: Crown },
  { id: 'city', label: 'Cities', singular: 'City', icon: Castle },
  { id: 'port', label: 'Ports & Islands', singular: 'Port or island', icon: Anchor },
  { id: 'church', label: 'Church Headquarters', singular: 'Church headquarters', icon: Church },
  { id: 'poi', label: 'Points of Interest', singular: 'Point of interest', icon: Sparkles },
];

export const categoryById = Object.fromEntries(CATEGORIES.map((c) => [c.id, c])) as Record<
  LocationCategory,
  CategoryInfo
>;
