#!/usr/bin/env node
// Scans a finished entry for anything that leaks the source project:
// module names, symbol names, constants, file paths, the project name itself.
//
// Run it from the smelter checkout, pointed at the private project you extracted from.
// The source is only ever read, never written to, and nothing about it leaves this process.
//
//   node tools/leakcheck.mjs --source ~/code/my-private-project
//   node tools/leakcheck.mjs --source ~/code/my-private-project --entry my-technique-slug
//   node tools/leakcheck.mjs --source ~/code/my-private-project --list
//   node tools/leakcheck.mjs --source ~/code/my-private-project --all    # also scan the repo's own docs
//
// Exit 1 means something leaked. Fix the entry, not the check.
//
// What it flags, and why only this:
//   - COMPOUND names of two or more parts: nimbusTrackMath, TIDE_GUARD, nimbus-track-math.
//     A compound is a name somebody invented, so it is project IP.
//   - The PROJECT NAME and each of its parts, even single words. This is the "nimbus-*"
//     case: a project's own proper noun leaks it however it is spelled.
// A single ordinary word like "pitch", "ground" or "field" is domain vocabulary, not IP,
// and flagging it would bury the real hits. That was the first version of this tool and
// it produced 4,657 identifiers and 84KB of noise, which trains people to ignore it.

import { readFileSync, readdirSync, existsSync, statSync } from 'node:fs';
import { join, dirname, resolve, basename, extname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const TECHNIQUES = join(ROOT, 'techniques');
const MAX_SHOWN = 12; // per entry, so a bad entry reports rather than floods

const SKIP_DIRS = new Set(['node_modules', '.git', 'dist', 'build', 'vendor', 'target',
  '.next', '.venv', 'venv', '__pycache__', 'coverage', '.cache', 'bin', 'obj', 'Pods']);
const CODE_EXT = new Set(['.js', '.mjs', '.cjs', '.ts', '.tsx', '.jsx', '.py', '.rb', '.go',
  '.rs', '.cs', '.java', '.kt', '.swift', '.c', '.h', '.cpp', '.hpp', '.php', '.glsl', '.wgsl']);

// Compounds where EVERY part is one of these are standard programming vocabulary,
// not project IP. getValue, isEnabled, HTTP_TIMEOUT and friends.
const GENERIC = new Set(('get set add put has is are was should will can may on off pre post '
  + 'index main test spec util utils helper common shared core base config setting constant '
  + 'type model view controller service component module server client public private static '
  + 'asset script style image source src lib package build dist doc readme licence license '
  + 'error event state store action reducer router route api http https url uri request response '
  + 'result data value item list array object string number int float bool boolean map dict '
  + 'render update create delete remove insert select query fetch load save read write parse '
  + 'format encode decode serialize validate check verify handle process run exec init setup '
  + 'start stop open close begin end first last next prev min max sum avg count size length '
  + 'width height depth left right top bottom near far new old temp tmp default custom '
  + 'callback promise async await export import class function const let var enum interface '
  + 'manager factory builder provider handler listener wrapper adapter abstract impl base '
  + 'to from with without by at in out up down all any each every one two three no not '
  + 'math time date number text file dir path name key id uid guid ref node item entry '
  + 'title label desc description info debug warn log level').split(/\s+/));

const args = process.argv.slice(2);
const argOf = flag => { const i = args.indexOf(flag); return i === -1 ? null : args[i + 1]; };
const sourceArg = argOf('--source');
const entryArg = argOf('--entry');
const listOnly = args.includes('--list');

if (!sourceArg) {
  console.error('usage: node tools/leakcheck.mjs --source <path to the project you extracted from> [--entry <slug>] [--list]');
  process.exit(2);
}
const SOURCE = resolve(sourceArg.replace(/^~/, process.env.HOME || '~'));
if (!existsSync(SOURCE)) { console.error(`no such directory: ${SOURCE}`); process.exit(2); }

/** camelCase, kebab-case, snake_case and SCREAMING_SNAKE all decompose the same way. */
const parts = s => s
  .replace(/([a-z0-9])([A-Z])/g, '$1 $2')
  .replace(/([A-Z]+)([A-Z][a-z])/g, '$1 $2')
  .split(/[^A-Za-z0-9]+/)
  .filter(Boolean)
  .map(p => p.toLowerCase());

/** The comparison key: separators and casing do not matter, the sequence of parts does. */
const normalise = s => parts(s).join(' ');

const compounds = new Map(); // normalised "a b c" -> {name, origin}
const projectWords = new Map(); // single words from the project's own name

function noteCompound(name, origin) {
  const p = parts(name);
  if (p.length < 2) return;
  if (p.every(x => x.length < 3 || GENERIC.has(x))) return; // all standard vocabulary
  if (p.join('').length < 6) return;
  const key = p.join(' ');
  if (!compounds.has(key)) compounds.set(key, { name, origin });
}

function noteProjectWord(word, origin) {
  const w = word.toLowerCase();
  if (w.length < 4 || GENERIC.has(w)) return;
  if (!projectWords.has(w)) projectWords.set(w, { name: word, origin });
}

const DECLARATIONS = [
  /\b(?:function|class|interface|enum|struct|type)\s+([A-Za-z_$][\w$]*)/g,
  /\b(?:const|let|var)\s+([A-Za-z_$][\w$]*)\s*=/g,
  /\bdef\s+([A-Za-z_][\w]*)/g,
  /\b([A-Z][A-Z0-9]*(?:_[A-Z0-9]+)+)\b/g,        // SCREAMING_SNAKE
  /\b([a-z][a-z0-9]*(?:[A-Z][a-z0-9]+)+)\b/g,     // camelCase
];

let filesRead = 0;
function harvest(dir, depth = 0) {
  if (depth > 8) return;
  let entries;
  try { entries = readdirSync(dir, { withFileTypes: true }); } catch { return; }
  for (const e of entries) {
    if (e.name.startsWith('.')) continue;
    const full = join(dir, e.name);
    if (e.isDirectory()) {
      if (SKIP_DIRS.has(e.name)) continue;
      noteCompound(e.name, 'directory name');
      harvest(full, depth + 1);
      continue;
    }
    const ext = extname(e.name);
    noteCompound(basename(e.name, ext), 'file name');
    if (!CODE_EXT.has(ext) || filesRead > 1500) continue;
    let text;
    try {
      if (statSync(full).size > 600_000) continue;
      text = readFileSync(full, 'utf8');
    } catch { continue; }
    filesRead++;
    for (const re of DECLARATIONS) {
      for (const m of text.matchAll(re)) noteCompound(m[1], 'symbol');
    }
  }
}

// The project's own name leaks it however it is spelled, so its parts count on their own.
noteCompound(basename(SOURCE), 'project directory');
for (const p of parts(basename(SOURCE))) noteProjectWord(p, 'project name');
const pkgPath = join(SOURCE, 'package.json');
if (existsSync(pkgPath)) {
  try {
    const pkg = JSON.parse(readFileSync(pkgPath, 'utf8'));
    if (typeof pkg.name === 'string') {
      noteCompound(pkg.name, 'package name');
      for (const p of parts(pkg.name)) noteProjectWord(p, 'package name');
    }
  } catch { /* a malformed package.json is not this tool's problem */ }
}
harvest(SOURCE);

if (listOnly) {
  console.log(`${compounds.size} compound identifiers, ${projectWords.size} project words, from ${filesRead} files.\n`);
  for (const { name, origin } of projectWords.values()) console.log(`  word      ${name}  (${origin})`);
  for (const { name, origin } of [...compounds.values()].slice(0, 60)) console.log(`  compound  ${name}  (${origin})`);
  if (compounds.size > 60) console.log(`  ... and ${compounds.size - 60} more`);
  process.exit(0);
}

const slugs = readdirSync(TECHNIQUES, { withFileTypes: true })
  .filter(d => d.isDirectory() && !d.name.startsWith('_') && !d.name.startsWith('.'))
  .map(d => d.name)
  .filter(s => !entryArg || s === entryArg);

if (!slugs.length) {
  console.error(entryArg ? `no entry named "${entryArg}"` : 'no entries to check');
  process.exit(2);
}

const esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const bounded = (body, flags) => new RegExp(`(?<![A-Za-z0-9_$-])(?:${body})(?![A-Za-z0-9_$-])`, flags);

// Project words are matched anywhere in prose, case insensitively. "Nimbus", "nimbus-sky"
// and "NIMBUS" all leak the project equally, and this is the check that actually matters.
const wordRes = [...projectWords.values()].map(w => ({ ...w, re: bounded(esc(w.name), 'i') }));

// Compounds are matched only as IDENTIFIERS, in any separator style, case sensitively.
// Matching their normalised word sequence instead flagged ordinary English: "land area"
// hit landArea, "create ground" hit createGround, "ground and" hit groundA. None of those
// leak anything. An identifier written out in full is a real signal; prose that happens to
// use the same two common words is not.
const compoundRes = [...compounds.values()].map(({ name, origin }) => {
  const p = parts(name);
  const forms = new Set([
    name,
    p.join('-'),
    p.join('_'),
    p.map(x => x.toUpperCase()).join('_'),
    p[0] + p.slice(1).map(x => x[0].toUpperCase() + x.slice(1)).join(''),
    p.map(x => x[0].toUpperCase() + x.slice(1)).join(''),
  ]);
  return { name, origin, re: bounded([...forms].map(esc).join('|'), '') };
});

// Scan targets: the entries, plus the repository's own prose when --all is passed.
// The framework docs were originally out of scope, and that is exactly how a real
// project's module names ended up in this tool's own examples. Nothing is exempt.
const targets = slugs.flatMap(slug =>
  ['TECHNIQUE.md', 'EVIDENCE.md'].map(file => ({ slug, file, path: join(TECHNIQUES, slug, file) })));

if (args.includes('--all')) {
  for (const f of ['README.md', 'CONTRIBUTE.md', 'CONTRACT.md',
    'docs/extraction-rules.md', 'docs/security.md', 'techniques/README.md',
    'techniques/_template/TECHNIQUE.md', 'techniques/_template/EVIDENCE.md']) {
    targets.push({ slug: 'repository docs', file: f, path: join(ROOT, f) });
  }
}

const hits = [];
{
  for (const { slug, file, path } of targets) {
    if (!existsSync(path)) continue;
    for (const [i, line] of readFileSync(path, 'utf8').split(/\r?\n/).entries()) {
      const where = { slug, file, line: i + 1, text: line.trim() };
      for (const { name, origin, re } of wordRes) {
        if (re.test(line)) hits.push({ ...where, name, origin, leak: true });
      }
      for (const { name, origin, re } of compoundRes) {
        if (re.test(line)) hits.push({ ...where, name, origin, leak: false });
      }
    }
  }
}

console.log(`Checked ${targets.length} file(s) against ${compounds.size} compound identifiers `
  + `and ${projectWords.size} project words from ${basename(SOURCE)} (${filesRead} files read).`);

if (!hits.length) {
  console.log(`clean: no source project naming found in ${slugs.length} entr${slugs.length === 1 ? 'y' : 'ies'}.`);
  process.exit(0);
}

const leaks = hits.filter(h => h.leak);
const reviews = hits.filter(h => !h.leak);

function report(list, heading) {
  if (!list.length) return;
  const byEntry = new Map();
  for (const h of list) {
    if (!byEntry.has(h.slug)) byEntry.set(h.slug, []);
    byEntry.get(h.slug).push(h);
  }
  console.log(`\n${heading}`);
  for (const [slug, items] of byEntry) {
    console.log(`\n  ${slug}`);
    for (const h of items.slice(0, MAX_SHOWN)) {
      console.log(`    ${h.file}:${h.line}  "${h.name}" (${h.origin})`);
      console.log(`        ${h.text.slice(0, 105)}`);
    }
    if (items.length > MAX_SHOWN) console.log(`    ... and ${items.length - MAX_SHOWN} more`);
  }
}

report(leaks, 'LEAKS: the project\'s own naming. These must go.');
report(reviews, 'REVIEW: identifiers that also exist in the source. Judgement call.');

if (leaks.length) {
  console.log(`\n${leaks.length} leak(s). Rename to the generic shape of the thing, do not just delete the word.`);
  console.log('A reader should learn the class of problem, not what your module was called.');
}
if (reviews.length) {
  console.log(`\n${reviews.length} identifier(s) to review. A name any developer would independently`);
  console.log('choose is not a leak. A name that only makes sense inside your project is. Decide each one.');
}
process.exit(leaks.length || (reviews.length && args.includes('--strict')) ? 1 : 0);
