# Changelog

All notable changes to this project are listed here. Versions follow [Semantic Versioning](https://semver.org/); each section is prepared by `npm run release` (see [CONTRIBUTING.md](CONTRIBUTING.md)).

## [0.3.2] - 2026-12-12

### Bug fixes

- **seo:** name the subdomain root as the site for Google (#21) (8cd2c0f)

## [0.3.1] - 2026-12-12

### Bug fixes

- **seo:** show the site as LotM Interactive Map in Google (#18) (16c6fd2)
- **map:** apply review feedback and wiki fact-check (#17) (5b26458)

## [0.3.0] - 2026-12-06

### Features

- **seo:** help search engines find and describe the atlas. (#14) (be613a5)

## [0.2.1] - 2026-12-06

### Bug fixes

- **legend:** make the legend collapsible, folded by default on mobile (#11) (275ae6f)

## [0.2.0] - 2026-12-06

### Features

- **analytics:** measure audience and interactions with Umami (#8) (5d5b4b7)

## [0.1.1] - 2026-12-06

### Maintenance

- **docker:** deploy the atlas with Docker under a configurable base path (#5) (2dab0fb)

## [0.1.0] - 2026-12-06

First version of the atlas.

### Features

- **World map**: continents, countries, relief, seas, rivers and parallels, traced from two fan maps. The countries of the Northern Continent, the Southern Continent and the Forsaken Land of the Gods are clickable.
- **Reading progress**: the last volume read (I to VIII) drives the spoiler protection: a fog over the Western Continent and the Forsaken Land of the Gods until volume VI, places revealed at their first mention, and a chronicle limited to the volumes already read.
- **Files**: spoiler-free descriptions of places, countries and continents, with a link to the LotM wiki, credited illustrations, and a chronicle of the novel's events.
- **City maps** of Tingen and Backlund, with their districts and places.
- **Search** for places and countries, accent-insensitive.
- **Legend** to show or hide each category of places.
- **Klein's route**, volume by volume.

### Maintenance

- Continuous integration: typecheck, build, and up-to-date generated maps on every pull request.
- Release process: `develop` and `main` branches, Conventional Commits, changelog and automatic GitHub releases.
