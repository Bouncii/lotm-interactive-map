# Lord of the Mysteries — Carte interactive

Atlas interactif de l'univers de *Lord of the Mysteries* (Cuttlefish That Loves Diving), avec un système anti-spoiler basé sur la progression de lecture.

**Stack :** Vite · React 19 · TypeScript · Leaflet / react-leaflet (`CRS.Simple`) · lucide-react · CSS pur (variables de thème).

## Démarrer

```bash
npm install
npm run dev        # http://localhost:5173
npm run typecheck  # vérification TypeScript
npm run build      # build de production dans dist/
```

## Fonctionnalités

- **Carte** : zoom et déplacement fluides, marqueurs par catégorie avec halo au survol, étiquettes de régions.
- **Filtres** : Villes & Capitales, Sites Occultes / Ruines, Mers & Îles, Organisations Secrètes, Événements Clés.
- **Anti-spoiler** : sélecteur de volume (I à VIII) mémorisé dans le navigateur. Les lieux futurs sont affichés sous le *Brouillard Gris* ou masqués. Les événements et identités futurs sont caviardés dans les dossiers, et leur texte n'est jamais injecté dans la page.
- **Dossier de lore** : panneau latéral façon archives des Nighthawks (région, affiliations, personnes liées, chronologie).
- **Parcours de Klein** : tracé pointillé animé, segment par segment selon le volume.
- **Recherche** : par lieu, alias, faction ou personnage (sans spoiler), avec recentrage `flyTo`.

## Ajouter un lieu

Tout se passe dans [`src/data/lotmLocations.ts`](src/data/lotmLocations.ts). Un modèle commenté se trouve en tête du fichier. Les coordonnées sont en `[y, x]` **en pixels sur l'image, origine en haut à gauche**, comme dans un éditeur d'image.

En mode dev, **Alt+clic** sur la carte copie les coordonnées `[y, x]` du point cliqué.

Autres données :

| Fichier | Contenu |
| --- | --- |
| `src/data/regions.ts` | Étiquettes de pays et continents |
| `src/data/kleinJourney.ts` | Étapes du parcours de Klein |
| `src/data/volumes.ts` | Liste des volumes |
| `src/data/categories.ts` | Catégories et icônes |

## Utiliser sa propre image de carte

1. Déposer l'image dans `public/maps/`.
2. Modifier `imageUrl`, `width` et `height` dans [`src/config/map.ts`](src/config/map.ts).
3. Repositionner les lieux si les dimensions changent.

La carte fournie (`public/maps/lotm-world.svg`) est générée par `npm run generate:map` à partir de [`scripts/generate-map.mjs`](scripts/generate-map.mjs). La géographie y est stylisée et approximative.
