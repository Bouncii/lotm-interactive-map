# Lord of the Mysteries — Carte interactive

Atlas interactif de l'univers de *Lord of the Mysteries* (Cuttlefish That Loves Diving) : carte du monde, plans de Tingen et de Backlund, fiches des lieux et des pays, et chronique des événements du roman, filtrée selon le volume que l'on a lu.

L'interface est en anglais.

**Stack :** Vite · React 19 · TypeScript · Leaflet / react-leaflet (`CRS.Simple`) · lucide-react · CSS pur (variables de thème).

## Démarrer

```bash
npm install
npm run dev        # http://localhost:5173
npm run typecheck  # vérification TypeScript
npm run build      # build de production dans dist/
```

## Contribuer

- `main` est protégée : on ne pousse jamais dessus directement.
- Chaque changement se fait sur une branche nommée d'après son type (`feat/…`, `fix/…`, `refactor/…`, `chore/…`), puis passe par une pull request.
- Les messages de commit suivent les [Conventional Commits](https://www.conventionalcommits.org/fr/), en français.
- La CI ([`.github/workflows/ci.yml`](.github/workflows/ci.yml)) vérifie chaque pull request : typecheck, build, et cartes générées à jour (une carte modifiée à la main, ou un générateur modifié sans régénérer, la fait échouer). Elle doit passer avant la fusion.

## Fonctionnalités

- **Carte du monde** : continents, pays, reliefs, mers, fleuves et parallèles. Les frontières sont tracées en rouge. Les pays du continent Nord sont cliquables, comme le continent Sud (Balam, sans frontière intérieure) et la Terre abandonnée des dieux une fois le brouillard levé.
- **Ma lecture** : on choisit le dernier volume lu (I à VIII), et ce choix est mémorisé dans le navigateur. Il pilote tout l'anti-spoil :
  - un brouillard cache le Continent Ouest et les Terres Abandonnées des Dieux jusqu'au volume VI ;
  - les lieux dont l'existence même est un spoiler (`revealVolume`) restent masqués jusqu'au volume de leur première mention ;
  - la chronique des fiches ne montre que les événements des volumes déjà lus.
- **Fiches** : panneau latéral façon archives des Nighthawks. Chaque fiche donne la région, une description sans spoiler, un lien vers le wiki LotM, une illustration créditée quand il y en a une, puis la **chronique** des événements survenus à cet endroit (volume, chapitres, date).
- **Plans de ville** : cliquer sur une ville marquée d'un badge (Tingen, Backlund) ouvre son plan, avec ses quartiers et ses lieux. L'URL suit la navigation (`#/city/tingen`), donc le bouton Retour du navigateur fonctionne.
- **Recherche** : lieux (par nom, alias ou région) et pays (par nom ou alias), insensible aux accents. Elle bascule sur la bonne carte si besoin, recentre la carte et ouvre la fiche.
- **Légende** : affiche ou masque chaque catégorie de lieux (capitales, villes, ports et îles, sièges d'Églises, points d'intérêt).
- **Trajet de Klein** : calque désactivé par défaut, activable dans la légende de la carte du monde. Il trace les voyages de Klein pendant le volume choisi, avec une flèche de sens ; les voyages surnaturels ou au chemin inconnu sont en pointillés, et ceux des volumes déjà lus restent en fantôme. Les étapes sont dans `src/data/kleinRoute.ts`.

## Structure du code

```
src/
  App.tsx              état de l'application : volume, carte affichée, sélection, recherche
  main.tsx             point d'entrée (vérifie la cohérence des données en dev)
  config/map.ts        image de la carte du monde, crédits, niveaux de zoom
  data/                données du roman (voir ci-dessous) et checks.ts
  lib/
    visibility.ts      règles anti-spoil : ce qui est visible au volume choisi
    fog.ts, raster.ts  brouillard anti-spoil et ses calculs d'image
    route.ts           géométrie du trajet de Klein
    search.ts          recherche de lieux et de pays
    svgTileLayer.ts    rendu du SVG en tuiles raster
    coords.ts, markerIcons.ts, useCityRoute.ts, usePersistentState.ts
  components/
    map/               la carte Leaflet : fond, pays cliquables, trajet, contrôleurs
    drawer/            la fiche latérale : en-tête, description, chronique
    Brand, Breadcrumb, ControlPanel, SearchBar, VolumeSelector
  styles/              une feuille par partie de l'interface, réunies par index.css
scripts/
  generate-map.mjs     carte du monde ; le détail est dans scripts/world/
  generate-city-maps.mjs  plans de ville ; un module par ville dans scripts/cities/
  trace-reference.py   extrait la géométrie du monde des cartes de référence
  trace-tingen.py      extrait la géométrie de Tingen de la carte du roman
  data/                géométries extraites (monde, Tingen), lues par les générateurs
  lib/                 outils partagés (hasard à graine fixe, géométrie, contours)
```

## Données

| Fichier | Contenu |
| --- | --- |
| [`src/data/lotmLocations.ts`](src/data/lotmLocations.ts) | Lieux de la carte du monde et des plans de ville |
| [`src/data/events.ts`](src/data/events.ts) | Chronique : événements du roman, rattachés à un ou plusieurs lieux |
| [`src/data/countries.ts`](src/data/countries.ts) | Fiches des pays et continents cliquables |
| [`src/data/images.ts`](src/data/images.ts) | Illustrations des fiches, avec crédit et source |
| [`src/data/regions.ts`](src/data/regions.ts) | Étiquettes de la carte du monde (pays, mers, reliefs…) |
| [`src/data/cityMaps.ts`](src/data/cityMaps.ts) | Plans de ville : image, dimensions, étiquettes des quartiers |
| [`src/data/volumes.ts`](src/data/volumes.ts) | Liste des volumes |
| [`src/data/categories.ts`](src/data/categories.ts) | Catégories de lieux et icônes |
| [`src/data/kleinRoute.ts`](src/data/kleinRoute.ts) | Étapes du trajet de Klein, volume par volume |
| `src/data/country-shapes.json`, `src/data/fog-shape.json` | Contours des pays, des continents et du brouillard, écrits par `npm run generate:map` |

**Règle anti-spoil.** Les descriptions des lieux et des pays s'en tiennent à la géographie, à la politique et à la culture : ni événements, ni mysticisme. L'intrigue va dans `events.ts`, où chaque événement porte le volume dans lequel il se produit. Les volumes et les chapitres sont vérifiés sur le wiki LotM (pages Volume 1 à 8, « Timeline of Major Events »). Les chapitres suivent la numérotation de la traduction anglaise : vol. I = 1-213, II = 214-482, III = 483-732, IV = 733-946, V = 947-1150, VI = 1151-1266, VII = 1267-1353, VIII = 1354-1394.

### Ajouter un lieu

Un modèle commenté se trouve en tête de `lotmLocations.ts`. Les coordonnées sont en `[y, x]`, **en pixels sur l'image, origine en haut à gauche**, comme dans un éditeur d'image. Pour placer le lieu sur un plan de ville, ajoutez `cityId: '<id de la ville>'` : les coordonnées sont alors celles du plan.

En mode dev, **Alt+clic** sur la carte copie les coordonnées `[y, x]` du point cliqué.

### Ajouter un événement

Ajoutez une entrée à `EVENTS` dans `events.ts`. Elle comporte `volume`, `chapters` (avec un tiret simple, la police Cinzel n'affiche pas le tiret demi-cadratin), `date`, `title`, `text` et `places`. `places` contient des `id` de lieux ou des `country:<id>`. Un événement en ville se rattache à la fois à la ville et au lieu précis : `['tingen', 'raphael-cemetery']`.

### Ajouter une illustration

Déposez l'image dans `public/images/places/`, puis ajoutez une entrée dans `images.ts`, avec pour clé l'`id` du lieu ou `country:<id>`. Le crédit (auteur, ou origine si l'auteur est inconnu) et le lien vers la source sont obligatoires.

### Ajouter un plan de ville

1. Déposez l'image dans `public/maps/cities/`, ou générez-la (voir plus bas).
2. Ajoutez une entrée dans `cityMaps.ts`, avec `cityId` égal à l'`id` de la ville dans `lotmLocations.ts`.
3. Placez-y des lieux avec `cityId`.

## Cartes et crédits

### Carte du monde

`public/maps/lotm-world.svg` est tracée d'après deux cartes de fans :

- *Map of the Mysterious Planet World* (carte détaillée) : cartographe 阿憾空城. Elle donne les Terres Abandonnées des Dieux, le Continent Ouest, la banquise et les îles lointaines.
- *诡秘之主世界地图 2.1* : auteur 阙憾空梦, traduction aptop6. Elle donne la forme des continents Nord et Sud, leurs îles, leurs pays et leurs fleuves.

Pour la régénérer :

```bash
# 1. Extraire la géométrie des cartes de référence (Python 3 + numpy + Pillow)
python -I scripts/trace-reference.py <map.png> <Map_of_World_2.1_translated.webp> scripts/data/world-geometry.json
# 2. Produire le SVG, les contours des pays et le brouillard
npm run generate:map
```

Les images de référence ne sont pas versionnées ; seule la géométrie extraite l'est.

- Les côtes, les pays et la banquise sont extraits automatiquement.
- Les fleuves suivent le trait de la carte 2.1 entre des points de passage relevés à la main (`RIVERS`).
- Les chaînes de montagnes et les points nommés sont définis en tête de `trace-reference.py`.

### Plans de ville

```bash
# Tingen : extraire la géométrie de la carte source (Python 3 + numpy + Pillow)
python -I scripts/trace-tingen.py <Map_of_Tingen_Clean_Version.webp>
# Les deux plans, dessinés en SVG avec leur cartouche et leur cadre
npm run generate:cities
```

- **Tingen** : le plan est redessiné d'après la carte de Tingen de l'édition hongkongaise du roman (*Map of Tingen Clean Version*, sur le wiki LotM).
  - La silhouette de la ville, les faubourgs et les parcs sont extraits de la carte source. Comme pour la carte du monde, l'image source n'est pas versionnée : seule la géométrie extraite l'est (`scripts/data/tingen-geometry.json`), et `scripts/cities/tingen.mjs` la dessine.
  - Les fleuves, les avenues et l'orientation des quartiers sont définis en tête de `trace-tingen.py`.
  - Les lieux sont placés d'après la carte interactive du wiki (*Map:Tingen City*).
- **Backlund** : le plan est une interprétation, générée par `scripts/cities/backlund.mjs`.
  - La disposition suit le roman et une carte schématique publiée sur r/LordofTheMysteries : la Tussock coupe la ville en deux et n'a qu'un seul pont.
  - Les proportions des quartiers viennent d'une carte de fan tirée d'un MMO.
  - Les lieux sont placés dans le bon quartier, à une position indicative.

### Illustrations

Chaque illustration est créditée dans sa fiche et dans `src/data/images.ts` (art officiel, édition, ou artiste), avec un lien vers sa source.
