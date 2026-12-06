/**
 * Prepares a release from an up-to-date develop branch:
 *
 *   npm run release -- <patch|minor|major>
 *
 * Creates the branch release/vX.Y.Z, bumps the version in package.json and package-lock.json,
 * and adds a CHANGELOG.md section built from the commit messages since the last tag (on develop,
 * one squashed commit per pull request, titled in Conventional Commits). The commit is left for
 * you to push; see CONTRIBUTING.md for the rest of the process.
 */
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const git = (...args) => execFileSync('git', args, { cwd: ROOT, encoding: 'utf8' }).trim();
const fail = (message) => {
  console.error(`release: ${message}`);
  process.exit(1);
};

/** Changelog sections, in display order; types not listed go under « Maintenance ». */
const SECTIONS = [
  ['breaking', 'Breaking changes'],
  ['feat', 'Features'],
  ['fix', 'Bug fixes'],
  ['perf', 'Performance'],
  ['refactor', 'Refactoring'],
  ['docs', 'Documentation'],
  ['maintenance', 'Maintenance'],
  ['other', 'Other changes'],
];
const CONVENTIONAL = /^(\w+)(?:\(([^)]+)\))?(!)?: (.+)$/;

function nextVersion(current, bump) {
  const [major, minor, patch] = current.split('.').map(Number);
  if (bump === 'major') return `${major + 1}.0.0`;
  if (bump === 'minor') return `${major}.${minor + 1}.0`;
  return `${major}.${minor}.${patch + 1}`;
}

/** Changelog section of the commits since `since` (or of the whole history). */
function changelogSection(version, since) {
  const log = git('log', since ? `${since}..HEAD` : 'HEAD', '--no-merges', '--format=%s%x1f%h');
  const groups = new Map(SECTIONS.map(([key]) => [key, []]));
  for (const line of log ? log.split('\n') : []) {
    const [subject, hash] = line.split('\x1f');
    const m = subject.match(CONVENTIONAL);
    if (m?.[1] === 'chore' && m[2] === 'release') continue;
    const key = !m ? 'other' : m[3] ? 'breaking' : groups.has(m[1]) ? m[1] : 'maintenance';
    const text = m ? `${m[2] ? `**${m[2]}:** ` : ''}${m[4]}` : subject;
    groups.get(key).push(`- ${text} (${hash})`);
  }
  const date = new Date().toISOString().slice(0, 10);
  const body = SECTIONS.filter(([key]) => groups.get(key).length)
    .map(([key, title]) => `### ${title}\n\n${groups.get(key).join('\n')}`)
    .join('\n\n');
  return `## [${version}] - ${date}\n\n${body || '_No changes._'}\n`;
}

const bump = process.argv[2];
if (!['patch', 'minor', 'major'].includes(bump)) fail('usage: npm run release -- <patch|minor|major>');
if (git('status', '--porcelain')) fail('the working tree is not clean.');
if (git('rev-parse', '--abbrev-ref', 'HEAD') !== 'develop') fail('run it from develop.');
git('fetch', '--quiet', '--tags', 'origin', 'develop');
if (git('rev-parse', 'HEAD') !== git('rev-parse', 'origin/develop')) fail('develop is not in sync with origin/develop: git pull first.');

const pkgPath = resolve(ROOT, 'package.json');
const lockPath = resolve(ROOT, 'package-lock.json');
const pkg = JSON.parse(readFileSync(pkgPath, 'utf8'));
const version = nextVersion(pkg.version, bump);
const lastTag = git('tag', '--list', 'v*', '--sort=-v:refname').split('\n')[0] || null;
const branch = `release/v${version}`;

git('switch', '--quiet', '-c', branch);

pkg.version = version;
writeFileSync(pkgPath, `${JSON.stringify(pkg, null, 2)}\n`);
const lock = JSON.parse(readFileSync(lockPath, 'utf8'));
lock.version = version;
lock.packages[''].version = version;
writeFileSync(lockPath, `${JSON.stringify(lock, null, 2)}\n`);

// The new section goes above the previous versions, below the file's introduction.
const changelogPath = resolve(ROOT, 'CHANGELOG.md');
const changelog = readFileSync(changelogPath, 'utf8');
const at = changelog.indexOf('\n## [');
const section = changelogSection(version, lastTag);
writeFileSync(
  changelogPath,
  at === -1 ? `${changelog.trimEnd()}\n\n${section}` : `${changelog.slice(0, at + 1)}${section}\n${changelog.slice(at + 1)}`,
);

git('add', 'package.json', 'package-lock.json', 'CHANGELOG.md');
git('commit', '--quiet', '-m', `chore(release): v${version}`);

console.log(`Prepared v${version} on ${branch} (changes since ${lastTag ?? 'the beginning'}).

Next steps:
  1. Review the new section of CHANGELOG.md; amend the commit if you polish it.
  2. git push -u origin ${branch}
  3. Pull request ${branch} -> develop, titled "chore(release): v${version}", then merge it.
  4. Pull request develop -> main, titled "chore(release): v${version}", then merge it:
     the Release workflow tags v${version} and publishes the GitHub release.`);
