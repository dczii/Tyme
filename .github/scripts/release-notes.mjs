// Decides whether the version in package.json still needs a GitHub release and, if
// so, builds its notes from CHANGELOG.md. Used by .github/workflows/release.yml.
//
//   RELEASED_TAGS="v2.8.5" node .github/scripts/release-notes.mjs notes.md
//
// The notes cover every changelog section newer than the last release, so versions
// that were bumped but never released are caught up in the next one.
import { appendFileSync, readFileSync, writeFileSync } from 'node:fs';

const REPO_URL = `https://github.com/${process.env.GITHUB_REPOSITORY || 'dczii/Tyme'}`;

function fail(message) {
  console.error(`::error::${message}`);
  process.exit(1);
}

function parse(version) {
  const match = /^v?(\d+)\.(\d+)\.(\d+)$/.exec(version);
  return match && match.slice(1).map(Number);
}

function compare(a, b) {
  const [x, y] = [parse(a), parse(b)];
  return x[0] - y[0] || x[1] - y[1] || x[2] - y[2];
}

function output(values) {
  const lines = Object.entries(values).map(([key, value]) => `${key}=${value}\n`).join('');
  if (process.env.GITHUB_OUTPUT) appendFileSync(process.env.GITHUB_OUTPUT, lines);
  process.stdout.write(lines);
}

// Splits "## [X.Y.Z] — date" sections out of the changelog.
function readSections(changelog) {
  const sections = [];
  for (const line of changelog.split(/\r?\n/)) {
    const heading = /^## \[(\d+\.\d+\.\d+)\](.*)$/.exec(line);
    if (heading) sections.push({ version: heading[1], suffix: heading[2].trimEnd(), lines: [] });
    else if (/^## /.test(line)) sections.push(null); // e.g. "## [Unreleased]"
    else sections.at(-1)?.lines.push(line);
  }
  return sections
    .filter(Boolean)
    .map(({ lines, ...section }) => ({ ...section, body: lines.join('\n').trim() }));
}

// GitHub renders every newline in release notes as a line break, so the changelog's
// hard-wrapped paragraphs and list items have to be joined back into single lines.
function unwrap(markdown) {
  const out = [];
  let inFence = false;
  for (const line of markdown.split('\n')) {
    const isFence = /^\s*(```|~~~)/.test(line);
    const startsBlock = /^\s*([-*+] |\d+[.)] |#{1,6} |>|\||<)/.test(line);
    const previous = out.at(-1);
    const joinable = previous?.trim() && !/^\s*(#{1,6} |```|~~~|\|)/.test(previous);
    if (!inFence && !isFence && line.trim() && !startsBlock && joinable) {
      out[out.length - 1] = `${previous} ${line.trim()}`;
    } else {
      out.push(line);
    }
    if (isFence) inFence = !inFence;
  }
  return out.join('\n');
}

// Relative links work in CHANGELOG.md but not on the releases page. Code spans are
// matched first so that link syntax quoted inside them is left alone.
function absoluteLinks(markdown, tag) {
  return markdown.replace(
    /(`+)[^`][\s\S]*?\1|\]\((?![a-z][a-z\d+.-]*:|#|\/)([^)\s]+)\)/gi,
    (match, _ticks, path) => (path ? `](${REPO_URL}/blob/${tag}/${path})` : match),
  );
}

const notesPath = process.argv[2];
if (!notesPath) fail('Usage: release-notes.mjs <notes-output-path>');

const { version } = JSON.parse(readFileSync('package.json', 'utf8'));
if (!parse(version)) fail(`package.json version "${version}" is not X.Y.Z.`);
const tag = `v${version}`;

const released = (process.env.RELEASED_TAGS ?? '').split(/\s+/).filter(parse).sort(compare);
const last = released.at(-1);

if (last && compare(last, tag) >= 0) {
  console.log(`Nothing to release: package.json is at ${tag} and ${last} is already released.`);
  output({ publish: false, tag });
  process.exit(0);
}

const sections = readSections(readFileSync('CHANGELOG.md', 'utf8'))
  .filter((s) => compare(s.version, version) <= 0 && (!last || compare(s.version, last) > 0))
  .sort((a, b) => compare(b.version, a.version));

if (!sections.find((s) => s.version === version)?.body) {
  fail(`CHANGELOG.md has no notes for ${version}. Add a "## [${version}] — YYYY-MM-DD" section and push again.`);
}

const parts = [];
if (sections.length === 1) {
  parts.push(sections[0].body);
} else {
  parts.push(`This release covers everything ${last ? `since ${last}` : 'so far'}: versions ${sections.at(-1).version} through ${version}.`);
  for (const s of sections) parts.push(`## ${s.version}${s.suffix}`, s.body);
}
if (last) parts.push(`**Full changelog**: ${REPO_URL}/compare/${last}...${tag}`);

writeFileSync(notesPath, `${absoluteLinks(unwrap(parts.join('\n\n')), tag)}\n`);
output({ publish: true, tag });
