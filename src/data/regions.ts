import type { RegionLabel } from './types';

/**
 * Étiquettes de la carte du monde (noms affichés en anglais), placées d'après les cartes de
 * référence (voir scripts/trace-reference.py, qui exporte les positions des points nommés).
 */
export const REGION_LABELS: RegionLabel[] = [
  // Continent Nord
  { id: 'north-continent', name: 'North Continent', kind: 'continent', coords: [330, 1930] },
  { id: 'feysac', name: 'Feysac Empire', kind: 'country', coords: [365, 2530] },
  { id: 'plains-evernight', name: 'Plains of Evernight', kind: 'district', coords: [280, 2560] },
  { id: 'intis', name: 'Intis Republic', kind: 'country', coords: [640, 2185] },
  { id: 'loen', name: 'Loen Kingdom', kind: 'country', coords: [860, 2575] },
  { id: 'feynapotter', name: 'Feynapotter Kingdom', kind: 'country', coords: [950, 2330] },
  { id: 'masin', name: 'Masin', kind: 'country', coords: [818, 2282] },
  { id: 'segar', name: 'Segar', kind: 'country', coords: [878, 2205] },
  { id: 'lenburg', name: 'Lenburg', kind: 'country', coords: [772, 2470] },
  { id: 'central-highlands', name: 'Central Highlands', kind: 'district', coords: [772, 2405] },
  { id: 'antares', name: 'Antares Range', kind: 'mountain', coords: [425, 2215] },
  { id: 'hornacis', name: 'Hornacis Mountain Range', kind: 'mountain', coords: [672, 2385] },
  { id: 'pyraez', name: 'Pyraez Mountains', kind: 'mountain', coords: [770, 2352] },
  { id: 'amantha', name: 'Amantha Mountain Range', kind: 'mountain', coords: [575, 2620] },
  { id: 'vark', name: 'Vark Mountain', kind: 'mountain', coords: [660, 2668] },
  { id: 'mirminsk', name: 'Mirminsk Mountains', kind: 'mountain', coords: [640, 2532] },
  { id: 'midseashire', name: 'Midseashire', kind: 'sea', coords: [580, 2480] },
  // Fleuves : noms posés le long du cours, inclinés comme lui (Srenzo et Ryan d'après la carte 2.1)
  { id: 'river-tussock', name: 'Tussock River', kind: 'river', coords: [754, 2648], angle: 72 },
  { id: 'river-khoy', name: 'Khoy River', kind: 'river', coords: [684, 2646], angle: -86 },
  { id: 'river-stratford', name: 'Stratford River', kind: 'river', coords: [795, 2614], angle: 22 },
  { id: 'river-srenzo', name: 'Srenzo River', kind: 'river', coords: [672, 2306], angle: -82 },
  { id: 'river-ryan', name: 'Ryan River', kind: 'river', coords: [786, 2257], angle: -64 },
  { id: 'desi-bay', name: 'Desi Bay', kind: 'sea', coords: [975, 2560] },
  // Comtés du Loen, affichés seulement de près (ZOOM.counties). Aucune carte n'en trace les limites :
  // chaque nom est posé près des villes que le wiki y situe (Southville, sans ville connue, est omis).
  { id: 'winter-county', name: 'Winter County', kind: 'county', coords: [600, 2655] }, // Amantha, Cathedral of Serenity
  { id: 'midseashire-county', name: 'Midseashire County', kind: 'county', coords: [715, 2500] }, // Constant, Belltaine, Limon
  { id: 'awwa-county', name: 'Awwa County', kind: 'county', coords: [748, 2590] }, // Tingen, Lamud
  { id: 'east-chester-county', name: 'East Chester County', kind: 'county', coords: [668, 2662] }, // Stoen, Hartlarkh
  { id: 'east-tucker-county', name: 'East Tucker County', kind: 'county', coords: [742, 2688] }, // Enmat Harbor
  { id: 'desi-county', name: 'Desi County', kind: 'county', coords: [872, 2560] }, // Conant City
  { id: 'sivellaus-county', name: 'Sivellaus County', kind: 'county', coords: [805, 2488] }, // à l'ouest, face à l'Intis
  // Continent Sud
  { id: 'south-continent', name: 'South Continent', kind: 'continent', coords: [1790, 2850] },
  { id: 'west-balam', name: 'West Balam', kind: 'country', coords: [1563, 2598] },
  { id: 'east-balam', name: 'East Balam', kind: 'country', coords: [1576, 3022] },
  { id: 'star-highlands', name: 'Star Highlands', kind: 'district', coords: [1440, 2666] },
  { id: 'paz-valley', name: 'Paz Valley', kind: 'district', coords: [1474, 2790] },
  { id: 'primitive-forests', name: 'Primitive Forests', kind: 'district', coords: [1520, 2963] },
  { id: 'haagenti', name: 'Haagenti Plains', kind: 'district', coords: [1640, 2641] },
  { id: 'harvest', name: 'Harvest Plains', kind: 'district', coords: [1640, 3019] },
  // Mers et archipels
  { id: 'north-sea', name: 'North Sea', kind: 'sea', coords: [300, 3125] },
  { id: 'fog-sea', name: 'Fog Sea', kind: 'sea', coords: [1225, 1625] },
  // Au sud du continent Sud (page « Map of the World » du wiki).
  { id: 'polar-sea', name: 'Polar Sea', kind: 'sea', coords: [2050, 2850] },
  // Étirée du nord au sud, entre l'archipel de Gargas et la côte de la Terre abandonnée des dieux.
  { id: 'ruins-sea', name: 'Sea of Ruins', kind: 'sea', coords: [1010, 3470], angle: 90, spacing: 1.1 },
  { id: 'beluga', name: 'Sea of Beluga Whales', kind: 'sea', coords: [880, 3300] },
  { id: 'gargas', name: 'Gargas Archipelago', kind: 'sea', coords: [745, 3230] },
  { id: 'aurak', name: 'Aurak Archipelago', kind: 'sea', coords: [960, 1925] },
  { id: 'sonia-sea', name: 'Sonia Sea', kind: 'sea', coords: [662, 3146] },
  { id: 'berserk-sea', name: 'Berserk Sea', kind: 'sea', coords: [1237, 2572] },
  { id: 'rorsted', name: 'Rorsted Archipelago', kind: 'sea', coords: [950, 2950] },
  // Terres Abandonnées des Dieux
  { id: 'forsaken-land', name: 'Forsaken Land of the Gods', kind: 'continent', coords: [900, 4350] },
  { id: 'kingdom-silver', name: 'Kingdom of Silver', kind: 'country', coords: [721, 3996] },
  { id: 'west-continent', name: 'Western Continent', kind: 'continent', coords: [625, 375] },
  // Parallèles (les lignes sont dessinées dans la carte, voir scripts/generate-map.mjs)
  { id: 'equator', name: 'Equator', kind: 'parallel', coords: [1257, 1560] },
];
