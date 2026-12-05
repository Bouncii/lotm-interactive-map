# Lord of the Mysteries — Carte interactive

Atlas interactif de l'univers de *Lord of the Mysteries* (Cuttlefish That Loves Diving). Pour l'instant, l'atlas ne couvre que la géographie : continents, pays, reliefs, mers, villes et îles.

**Stack :** Vite · React 19 · TypeScript · Leaflet / react-leaflet (`CRS.Simple`) · lucide-react · CSS pur (variables de thème).

## Démarrer

```bash
npm install
npm run dev        # http://localhost:5173
npm run typecheck  # vérification TypeScript
npm run build      # build de production dans dist/
```

## Fonctionnalités

- **Carte** : zoom et déplacement fluides, marqueurs par catégorie avec halo au survol, étiquettes de pays, mers, reliefs et régions.
- **Filtres** : Villes & Ports, Mers & Îles.
- **Dossier** : panneau latéral façon archives des Nighthawks (région, description).
- **Plans de ville** : cliquer sur une ville marquée d'un badge (Tingen, Backlund) ouvre son plan avec ses quartiers. L'URL suit la navigation (`#/ville/tingen`), donc le bouton Retour fonctionne.
- **Recherche** : par nom, alias ou région, avec recentrage `flyTo`.
- **Ma lecture** : sélecteur de volume (I à VIII) mémorisé dans le navigateur. Il n'agit encore sur rien.

## Ajouter un lieu

Tout se passe dans [`src/data/lotmLocations.ts`](src/data/lotmLocations.ts). Un modèle commenté se trouve en tête du fichier. Les coordonnées sont en `[y, x]` **en pixels sur l'image, origine en haut à gauche**, comme dans un éditeur d'image.

En mode dev, **Alt+clic** sur la carte copie les coordonnées `[y, x]` du point cliqué.

Autres données :

| Fichier | Contenu |
| --- | --- |
| `src/data/regions.ts` | Étiquettes de pays, mers, reliefs et continents |
| `src/data/cityMaps.ts` | Plans de ville : image, dimensions, étiquettes de quartiers |
| `src/data/volumes.ts` | Liste des volumes |
| `src/data/categories.ts` | Catégories et icônes |

## Ajouter un plan de ville

1. Déposer l'image dans `public/maps/cities/`.
2. Ajouter une entrée dans `src/data/cityMaps.ts`, avec `cityId` égal à l'`id` de la ville dans `lotmLocations.ts`.
3. Pour placer un lieu sur le plan, lui donner `cityId: '<id>'`. Ses `coords` sont alors relatives au plan.

## Utiliser sa propre image de carte

1. Déposer l'image dans `public/maps/`.
2. Modifier `imageUrl`, `width` et `height` de `WORLD_MAP` dans [`src/config/map.ts`](src/config/map.ts).
3. Repositionner les lieux si les dimensions changent.

## Carte du monde et crédits

La carte du monde (`public/maps/lotm-world.svg`) est tracée d'après deux cartes de fans :

- *Map of the Mysterious Planet World* (carte détaillée, `map.png`) : cartographe 阿憾空城. Elle donne les fleuves, les Terres Abandonnées des Dieux, le Continent Ouest, la banquise et les îles lointaines ;
- *诡秘之主世界地图 2.1* : auteur 阙憾空梦, traduction aptop6. Elle donne la forme des continents Nord et Sud, leurs îles et leurs pays.

Pour régénérer la carte :

```bash
# 1. Extraire la géométrie des cartes de référence (Python 3 + numpy + Pillow)
python -I scripts/trace-reference.py <map.png> <Map_of_World_2.1_translated.webp> scripts/data/world-geometry.json
# 2. Produire le SVG à partir de la géométrie
npm run generate:map
```

Les images de référence ne sont pas versionnées, seule la géométrie extraite l'est. Les côtes, pays, fleuves et la banquise sont extraits automatiquement. Les deux cartes n'ont pas les mêmes proportions : les fleuves de la carte détaillée sont déformés sur les continents de la carte 2.1 à partir des villes présentes sur les deux. Les chaînes de montagnes et les points nommés sont définis en tête de `trace-reference.py`.

Les plans de Tingen et Backlund (`npm run generate:cities`) restent schématiques.
