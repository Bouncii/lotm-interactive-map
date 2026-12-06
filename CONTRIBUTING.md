# Contributing

## Branches

| Branch | Role | Receives |
| --- | --- | --- |
| `main` | Production: every commit on it is a released version | Pull requests from `develop` only |
| `develop` | Integration: the next version being prepared | Pull requests from work branches |
| `feat/…`, `fix/…`, `refactor/…`, `docs/…`, `build/…`, `chore/…`, `ci/…`, `release/v…` | One change each, branched off `develop` | — |

```bash
git switch develop && git pull
git switch -c feat/city-map-of-backlund
# … commits …
git push -u origin feat/city-map-of-backlund
```

Then open a pull request **into `develop`**.

## Commits and pull requests

- Commit messages and pull request titles follow [Conventional Commits](https://www.conventionalcommits.org/) and are written in English: `type(scope): summary`, e.g. `fix(map): fill the gaps in the western fog`.
- Types: `feat`, `fix`, `perf`, `refactor`, `docs`, `style`, `test`, `build`, `ci`, `chore`, `revert`. A breaking change adds `!` after the type (`feat!: …`).
- Make one commit per logical step.
- Pull requests into `develop` are merged with **Squash and merge**: the pull request title becomes the commit message on `develop`, and the changelog is built from these titles.
- Pull requests from `develop` into `main` are merged with **Create a merge commit**, so that `main` and `develop` share their history.

## Continuous integration

[`.github/workflows/ci.yml`](.github/workflows/ci.yml) builds every pull request and every push to `main` and `develop`; [`.github/workflows/pr.yml`](.github/workflows/pr.yml) checks the pull request itself, again whenever its title is edited:

| Check | What it verifies |
| --- | --- |
| **Typecheck and build** | `npm run typecheck`, `npm run build`, and that the generated maps are up to date: the generators are run again and must not change any committed file. |
| **PR title** | The pull request title follows Conventional Commits. |
| **Source branch** | A pull request into `main` comes from `develop`. |

All checks must pass before merging.

## Versions and releases

Versions follow [Semantic Versioning](https://semver.org/): `MAJOR.MINOR.PATCH`. Before 1.0.0, a minor version may contain breaking changes.

- **patch**: fixes only (`fix`, `perf`, `docs`…);
- **minor**: new features (`feat`);
- **major**: breaking changes (`!`).

To release a version:

1. Prepare it from an up-to-date `develop`:

   ```bash
   git switch develop && git pull
   npm run release -- minor   # or patch, major
   ```

   The script ([`scripts/release.mjs`](scripts/release.mjs)) creates the branch `release/vX.Y.Z`, bumps the version in `package.json`, and adds a section to [`CHANGELOG.md`](CHANGELOG.md) built from the commits since the last tag. Read and polish that section, then push the branch.
2. Open a pull request `release/vX.Y.Z` → `develop`, titled `chore(release): vX.Y.Z`, and merge it.
3. Open a pull request `develop` → `main`, titled `chore(release): vX.Y.Z`, and merge it.
4. On `main`, [`.github/workflows/release.yml`](.github/workflows/release.yml) creates the tag `vX.Y.Z` and the GitHub release, with the changelog section as its notes.
