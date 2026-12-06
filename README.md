# Lord of the Mysteries — Interactive Map

An interactive atlas of the *Lord of the Mysteries* universe (Cuttlefish That Loves Diving): a world map, city maps of Tingen and Backlund, files on places and countries, and a chronicle of the novel's events, filtered by how far you have read.

**Stack:** Vite · React 19 · TypeScript · Leaflet / react-leaflet (`CRS.Simple`) · lucide-react · plain CSS (theme variables).

## Getting started

```bash
npm install
npm run dev        # http://localhost:5173
npm run typecheck  # TypeScript check
npm run build      # production build in dist/
```

## Contributing

Work happens on branches off `develop`, merged through pull requests; `main` only receives releases from `develop`. Commits and pull request titles follow Conventional Commits, in English. Branches, CI checks and the release process are described in [CONTRIBUTING.md](CONTRIBUTING.md); changes between versions are listed in [CHANGELOG.md](CHANGELOG.md).

## Deployment

The atlas is live at **https://lotm.bounci.fr/interactive-map/**, deployed from `main` (each commit on it is a release).

To host it yourself, with Docker:

```bash
cp .env.example .env          # LOTM_PORT (published on 127.0.0.1) and BASE_PATH (URL path)
docker compose up -d --build  # also to deploy a new version, after git pull
```

- [`Dockerfile`](Dockerfile): Node builds the site for its `BASE_PATH`, then a non-root nginx serves it on port 8080 ([`deploy/nginx.conf`](deploy/nginx.conf): hashed assets cached for a year, everything else revalidated).
- [`docker-compose.yml`](docker-compose.yml): publishes the container on `127.0.0.1` only; put a reverse proxy in front of it for HTTPS (with Caddy: `example.com { reverse_proxy 127.0.0.1:<LOTM_PORT> }`).
- `SITE_URL`, the public address of the atlas, is optional: it adds a canonical URL, a social-network preview image, structured data and a `sitemap.xml` (see [`vite-plugin-seo.ts`](vite-plugin-seo.ts)). `robots.txt` is always served at the root of the domain.
- Audience measurement is optional: set `UMAMI_URL` and `UMAMI_WEBSITE_ID` to send page views and interactions (reading volume, files and city maps opened, searches, wiki links) to an [Umami](https://umami.is) server, without cookies. See [`src/lib/analytics.ts`](src/lib/analytics.ts).
- `BASE_PATH` is also read by `npm run build` (see [`vite.config.ts`](vite.config.ts)); files of `public/` are referenced through `publicUrl()` so that they follow it.

## Features

- **World map**: continents, countries, relief, seas, rivers and parallels. Borders are drawn in red. The countries of the Northern Continent are clickable, as are the Southern Continent (Balam, with no inner borders) and the Forsaken Land of the Gods once the fog has lifted.
- **My reading**: pick the last volume you have read (I to VIII); the choice is saved in the browser. It drives all the spoiler protection:
  - a fog hides the Western Continent and the Forsaken Land of the Gods until volume VI;
  - places whose very existence is a spoiler (`revealVolume`) stay hidden until the volume where they are first mentioned;
  - the chronicle in each file only shows events from volumes already read.
- **Files**: a side panel styled as the Nighthawks' archives. Each file gives the region, a spoiler-free description, a link to the LotM wiki, a credited illustration when there is one, then the **chronicle** of events that happened there (volume, chapters, date).
- **City maps**: clicking a city marked with a badge (Tingen, Backlund) opens its map, with its districts and places. The URL follows navigation (`#/city/tingen`), so the browser's Back button works.
- **Search**: places (by name, alias or region) and countries (by name or alias), accent-insensitive. It switches to the right map if needed, centres the map and opens the file.
- **Legend**: shows or hides each category of places (capitals, cities, ports and islands, church headquarters, points of interest).
- **Klein's route**: a layer, off by default, that can be turned on in the world map's legend. It draws Klein's journeys during the selected volume, with an arrow showing the direction; supernatural journeys, or journeys whose path is unknown, are dashed, and those of volumes already read stay faded. The legs are in `src/data/kleinRoute.ts`.

## Code structure

```
src/
  App.tsx              application state: volume, displayed map, selection, search
  main.tsx             entry point (checks data consistency in dev)
  config/map.ts        world map image, credits, zoom levels
  data/                the novel's data (see below) and checks.ts
  lib/
    visibility.ts      spoiler rules: what is visible at the selected volume
    fog.ts, raster.ts  spoiler fog and its image computations
    route.ts           geometry of Klein's route
    search.ts          search for places and countries
    svgTileLayer.ts    renders the SVG as raster tiles
    coords.ts, markerIcons.ts, useCityRoute.ts, usePersistentState.ts
  components/
    map/               the Leaflet map: background, clickable countries, route, controllers
    drawer/            the side file: header, description, chronicle
    Brand, Breadcrumb, ControlPanel, SearchBar, VolumeSelector
  styles/              one stylesheet per part of the interface, gathered by index.css
scripts/
  generate-map.mjs     world map; the details are in scripts/world/
  generate-city-maps.mjs  city maps; one module per city in scripts/cities/
  trace-reference.py   extracts the world geometry from the reference maps
  trace-tingen.py      extracts Tingen's geometry from the novel's map
  data/                extracted geometry (world, Tingen), read by the generators
  lib/                 shared tools (seeded randomness, geometry, contours)
```

## Data

| File | Contents |
| --- | --- |
| [`src/data/lotmLocations.ts`](src/data/lotmLocations.ts) | Places on the world map and the city maps |
| [`src/data/events.ts`](src/data/events.ts) | Chronicle: the novel's events, attached to one or more places |
| [`src/data/countries.ts`](src/data/countries.ts) | Files of the clickable countries and continents |
| [`src/data/images.ts`](src/data/images.ts) | Illustrations of the files, with credit and source |
| [`src/data/regions.ts`](src/data/regions.ts) | World map labels (countries, seas, relief…) |
| [`src/data/cityMaps.ts`](src/data/cityMaps.ts) | City maps: image, dimensions, district labels |
| [`src/data/volumes.ts`](src/data/volumes.ts) | List of volumes |
| [`src/data/categories.ts`](src/data/categories.ts) | Place categories and icons |
| [`src/data/kleinRoute.ts`](src/data/kleinRoute.ts) | Legs of Klein's route, volume by volume |
| `src/data/country-shapes.json`, `src/data/fog-shape.json` | Outlines of the countries, continents and fog, written by `npm run generate:map` |

**Spoiler rule.** Descriptions of places and countries stick to geography, politics and culture: no events, no mysticism. The plot goes in `events.ts`, where each event carries the volume in which it happens. Volumes and chapters are checked against the LotM wiki (Volume 1 to 8 pages, "Timeline of Major Events"). Chapters follow the numbering of the English translation: vol. I = 1-213, II = 214-482, III = 483-732, IV = 733-946, V = 947-1150, VI = 1151-1266, VII = 1267-1353, VIII = 1354-1394.

### Adding a place

A commented template is at the top of `lotmLocations.ts`. Coordinates are `[y, x]`, **in pixels on the image, origin at the top left**, as in an image editor. To put the place on a city map, add `cityId: '<city id>'`: the coordinates are then those of the city map.

In dev mode, **Alt+click** on the map copies the `[y, x]` coordinates of the clicked point.

### Adding an event

Add an entry to `EVENTS` in `events.ts`. It has `volume`, `chapters` (with a plain hyphen: the Cinzel font does not display the en dash), `date`, `title`, `text` and `places`. `places` holds place `id`s or `country:<id>` keys. An event in a city is attached both to the city and to the exact place: `['tingen', 'raphael-cemetery']`.

### Adding an illustration

Put the image in `public/images/places/`, then add an entry in `images.ts`, keyed by the place's `id` or `country:<id>`. The credit (the author, or the origin if the author is unknown) and the link to the source are required.

### Adding a city map

1. Write the city's module in `scripts/cities/`, register it in `generate-city-maps.mjs`, and run `npm run generate:cities` (see below).
2. Add an entry in `cityMaps.ts`, with `cityId` equal to the city's `id` in `lotmLocations.ts`.
3. Place locations on it with `cityId`.

## Maps and credits

### World map

`public/maps/lotm-world.svg` is traced from two fan maps:

- *Map of the Mysterious Planet World* (detailed map): cartographer 阿憾空城. It provides the Forsaken Land of the Gods, the Western Continent, the ice shelf and the far islands.
- *诡秘之主世界地图 2.1*: author 阙憾空梦, translated by aptop6. It provides the shape of the Northern and Southern Continents, their islands, their countries and their rivers.

To regenerate it:

```bash
# 1. Extract the geometry from the reference maps (Python 3 + numpy + Pillow)
python -I scripts/trace-reference.py <map.png> <Map_of_World_2.1_translated.webp> scripts/data/world-geometry.json
# 2. Produce the SVG, the country outlines and the fog
npm run generate:map
```

The reference images are not versioned; only the extracted geometry is.

- Coastlines, countries and the ice shelf are extracted automatically.
- Rivers follow the line of map 2.1 between waypoints picked by hand (`RIVERS`).
- Mountain ranges and named points are defined at the top of `trace-reference.py`.

### City maps

```bash
# Tingen: extract the geometry from the source map (Python 3 + numpy + Pillow)
python -I scripts/trace-tingen.py <Map_of_Tingen_Clean_Version.webp>
# Both maps, drawn as SVG with their cartouche and frame
npm run generate:cities
```

- **Tingen**: the map is redrawn after the map of Tingen from the Hong Kong edition of the novel (*Map of Tingen Clean Version*, on the LotM wiki).
  - The outline of the city, the suburbs and the parks are extracted from the source map. As for the world map, the source image is not versioned: only the extracted geometry is (`scripts/data/tingen-geometry.json`), and `scripts/cities/tingen.mjs` draws it.
  - Rivers, avenues and the orientation of the districts are defined at the top of `trace-tingen.py`.
  - Places are positioned after the wiki's interactive map (*Map:Tingen City*).
- **Backlund**: the map is an interpretation, generated by `scripts/cities/backlund.mjs`.
  - The layout follows the novel and a schematic map posted on r/LordofTheMysteries: the Tussock River cuts the city in two and has only one bridge.
  - The proportions of the districts come from a fan map taken from an MMO.
  - Places are put in the right district, at an approximate position.

### Illustrations

Each illustration is credited in its file and in `src/data/images.ts` (official art, edition, or artist), with a link to its source.
