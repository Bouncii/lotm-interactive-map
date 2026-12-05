import type { RegionLabel } from './types';

/**
 * Étiquettes de la carte du monde, placées d'après les cartes de référence
 * (voir scripts/trace-reference.py, qui exporte les positions des points nommés).
 */
export const REGION_LABELS: RegionLabel[] = [
  // Continent Nord
  { id: 'north-continent', name: 'Continent Nord', kind: 'continent', coords: [330, 1930] },
  { id: 'feysac', name: 'Empire de Feysac', kind: 'country', coords: [365, 2530] },
  { id: 'plains-evernight', name: 'Plaines de la Nuit Éternelle', kind: 'district', coords: [280, 2560] },
  { id: 'intis', name: "République d'Intis", kind: 'country', coords: [640, 2185] },
  { id: 'loen', name: 'Royaume de Loen', kind: 'country', coords: [860, 2575] },
  { id: 'feynapotter', name: 'Royaume de Feynapotter', kind: 'country', coords: [950, 2330] },
  { id: 'masin', name: 'Masin', kind: 'country', coords: [818, 2282] },
  { id: 'segar', name: 'Segar', kind: 'country', coords: [878, 2205] },
  { id: 'lenburg', name: 'Lenburg', kind: 'country', coords: [772, 2470] },
  { id: 'central-highlands', name: 'Hauts Plateaux Centraux', kind: 'district', coords: [772, 2405] },
  { id: 'antal', name: 'Monts Antal', kind: 'mountain', coords: [425, 2215] },
  { id: 'hornacis', name: 'Monts Hornacis', kind: 'mountain', coords: [690, 2470] },
  { id: 'amantha', name: "Chaîne d'Amantha", kind: 'mountain', coords: [575, 2620] },
  { id: 'vark', name: 'Mont Vark', kind: 'mountain', coords: [660, 2668] },
  { id: 'midseashire', name: 'Midseashire', kind: 'sea', coords: [580, 2480] },
  { id: 'desi-bay', name: 'Baie de Desi', kind: 'sea', coords: [975, 2560] },
  // Continent Sud
  { id: 'south-continent', name: 'Continent Sud', kind: 'continent', coords: [1790, 2850] },
  { id: 'west-balam', name: 'Balam Occidental', kind: 'country', coords: [1563, 2598] },
  { id: 'east-balam', name: 'Balam Oriental', kind: 'country', coords: [1576, 3022] },
  { id: 'star-highlands', name: "Hautes Terres de l'Étoile", kind: 'district', coords: [1440, 2666] },
  { id: 'paz-valley', name: 'Vallée de Paz', kind: 'district', coords: [1474, 2790] },
  { id: 'primitive-forests', name: 'Forêts Primitives', kind: 'district', coords: [1520, 2963] },
  { id: 'haagenti', name: 'Plaines de Haagenti', kind: 'district', coords: [1640, 2641] },
  { id: 'harvest', name: 'Plaines des Moissons', kind: 'district', coords: [1640, 3019] },
  // Mers et archipels
  { id: 'north-sea', name: 'Mer du Nord', kind: 'sea', coords: [300, 3125] },
  { id: 'fog-sea', name: 'Mer des Brumes', kind: 'sea', coords: [1225, 1625] },
  { id: 'polar-sea', name: 'Mer Polaire', kind: 'sea', coords: [2050, 2850] },
  { id: 'ruins-sea', name: 'Mer des Ruines', kind: 'sea', coords: [1125, 3480] },
  { id: 'beluga', name: 'Mer des Bélugas', kind: 'sea', coords: [880, 3300] },
  { id: 'gargas', name: 'Archipel de Gargas', kind: 'sea', coords: [745, 3230] },
  { id: 'aurak', name: "Archipel d'Aurak", kind: 'sea', coords: [960, 1925] },
  { id: 'sonia-sea', name: 'Mer de Sonia', kind: 'sea', coords: [662, 3146] },
  { id: 'berserk-sea', name: 'Mer de Berserk', kind: 'sea', coords: [1237, 2572] },
  { id: 'rorsted', name: 'Archipel de Rorsted', kind: 'sea', coords: [950, 2950] },
  // Terres Abandonnées des Dieux
  { id: 'forsaken-land', name: 'Terres Abandonnées des Dieux', kind: 'continent', coords: [900, 4350] },
  { id: 'nation-gold', name: "Nation de l'Or", kind: 'country', coords: [640, 3960] },
  { id: 'kingdom-silver', name: "Royaume d'Argent", kind: 'country', coords: [690, 4160] },
  { id: 'west-continent', name: 'Continent Ouest', kind: 'continent', coords: [625, 375] },
  // Parallèles (les lignes sont dessinées dans la carte, voir scripts/generate-map.mjs)
  { id: 'arctic-circle', name: 'Cercle Arctique', kind: 'parallel', coords: [356, 470] },
  { id: 'tropic-cancer', name: 'Tropique du Cancer', kind: 'parallel', coords: [942, 470] },
  { id: 'equator', name: 'Équateur', kind: 'parallel', coords: [1257, 470] },
  { id: 'tropic-capricorn', name: 'Tropique du Capricorne', kind: 'parallel', coords: [1570, 470] },
  { id: 'antarctic-circle', name: 'Cercle Antarctique', kind: 'parallel', coords: [2162, 470] },
];
