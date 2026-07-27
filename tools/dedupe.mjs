#!/usr/bin/env node
// Scores a candidate technique against everything already in the library.
// No dependencies.
//
//   node tools/dedupe.mjs --describe "soft shadow budget for webgl scenes"
//   node tools/dedupe.mjs <slug>      compare one entry against the rest
//   node tools/dedupe.mjs             compare every pair

import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const TECHNIQUES = join(ROOT, 'techniques');

// Advisory bands, not a verdict. They were set against a handful of entries and
// want revisiting once the library has real volume. Ranking is the reliable part.
const NEAR = 0.55;    // treat as the same technique, edit the existing entry
const RELATED = 0.35; // worth reading before you write

const STOP = new Set(('the and for with that this from your you its are was were has have had not but '
  + 'can will when where which while into onto over under than then them they their there here what '
  + 'how why all any some most more less very just also only same such each other another about '
  + 'use used using uses make makes made get gets got set sets does done doing way ways thing things '
  + 'technique entry section prompt project demo repo repository code file files').split(' '));

/** Crude suffix stripping so "shadows" and "shadow" match. Library names are left alone. */
function stem(t) {
  if (t.length < 5 || /[.+#-]/.test(t)) return t;
  if (t.endsWith('ies')) return `${t.slice(0, -3)}y`;
  if (t.endsWith('ing') && t.length > 6) return t.slice(0, -3);
  if (t.endsWith('ed') && t.length > 5) return t.slice(0, -2);
  if (t.endsWith('es') && /(s|x|z|ch|sh)es$/.test(t)) return t.slice(0, -2);
  if (t.endsWith('s') && !t.endsWith('ss')) return t.slice(0, -1);
  return t;
}

const tokenise = s => (s.toLowerCase().match(/[a-z0-9][a-z0-9+.#-]{2,}/g) || [])
  .filter(t => !STOP.has(t) && !/^\d+$/.test(t))
  .map(stem);

/** Title, tags and the two summary sections. The body adds noise, not signal. */
function surface(slug) {
  const path = join(TECHNIQUES, slug, 'TECHNIQUE.md');
  if (!existsSync(path)) return null;
  const text = readFileSync(path, 'utf8');
  const fm = text.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  const head = fm ? fm[1] : '';
  const title = (head.match(/^title:\s*(.+)$/m) || [, ''])[1];
  const tags = (head.match(/^tags:\s*\[(.*)\]$/m) || [, ''])[1];
  const medium = (head.match(/^medium:\s*(.+)$/m) || [, ''])[1];
  const grab = h => (text.split(`\n## ${h}`)[1] || '').split('\n## ')[0];
  return {
    slug, title: title.trim(), medium: medium.trim(),
    // The slug carries real signal, so it is part of the compared text.
    text: [slug.replace(/-/g, ' '), title, tags, medium,
      grab('What it does'), grab('When to reach for it')].join(' '),
  };
}

function vector(tokens, idf) {
  const tf = new Map();
  for (const t of tokens) tf.set(t, (tf.get(t) || 0) + 1);
  const v = new Map();
  let norm = 0;
  for (const [t, n] of tf) {
    const w = (1 + Math.log(n)) * (idf.get(t) || Math.log(1 + idf.size));
    v.set(t, w);
    norm += w * w;
  }
  norm = Math.sqrt(norm) || 1;
  for (const [t, w] of v) v.set(t, w / norm);
  return v;
}

function cosine(a, b) {
  let dot = 0;
  const [small, large] = a.size < b.size ? [a, b] : [b, a];
  for (const [t, w] of small) { const o = large.get(t); if (o) dot += w * o; }
  return dot;
}

/**
 * How much of a short description is already present in an entry.
 *
 * Cosine punishes short text against long text no matter how well it matches,
 * so a one line --describe always scores near zero. This is asymmetric instead:
 * the share of the description's weight that the entry already covers.
 *
 * Weights are dampened with a square root. Plain IDF is wrong here, because a
 * term appearing across many entries is evidence the topic is already covered,
 * not evidence the term is uninformative. Undamped, the rare filler words in a
 * description drown out the topical words that actually matched.
 */
function coverage(candTokens, docTokens, idf) {
  const doc = new Set(docTokens);
  let matched = 0, total = 0;
  for (const t of new Set(candTokens)) {
    const w = Math.sqrt(Math.max(idf.get(t) || 0, 0.05));
    total += w;
    if (doc.has(t)) matched += w;
  }
  return total ? matched / total : 0;
}

const slugs = readdirSync(TECHNIQUES, { withFileTypes: true })
  .filter(d => d.isDirectory() && !d.name.startsWith('_') && !d.name.startsWith('.'))
  .map(d => d.name);
const docs = slugs.map(surface).filter(Boolean);

const argv = process.argv.slice(2);
const describeAt = argv.indexOf('--describe');
const candidate = describeAt !== -1
  ? { slug: '<candidate>', title: argv.slice(describeAt + 1).join(' '), text: argv.slice(describeAt + 1).join(' ') }
  : argv[0] ? docs.find(d => d.slug === argv[0]) : null;

if (describeAt !== -1 && !candidate.text.trim()) {
  console.error('usage: node tools/dedupe.mjs --describe "<one line describing the technique>"');
  process.exit(2);
}
if (argv[0] && describeAt === -1 && !candidate) {
  console.error(`no entry named "${argv[0]}"`);
  process.exit(2);
}
if (docs.length === 0) {
  console.log('The library is empty, so nothing to duplicate. Go ahead.');
  process.exit(0);
}

// Document frequency over the library, plus the candidate when there is one.
const corpus = candidate ? [...docs, candidate] : docs;
const tokenised = new Map(corpus.map(d => [d.slug, tokenise(d.text)]));
const df = new Map();
for (const d of corpus) for (const t of new Set(tokenised.get(d.slug))) df.set(t, (df.get(t) || 0) + 1);
const idf = new Map([...df].map(([t, n]) => [t, Math.log((corpus.length + 1) / (n + 0.5))]));
const vectors = new Map(corpus.map(d => [d.slug, vector(tokenised.get(d.slug), idf)]));

const band = s => (s >= NEAR ? 'NEAR   ' : s >= RELATED ? 'related' : '       ');

if (candidate) {
  // A one line description is a query, not a document, so it is scored by coverage.
  // A whole entry is a document, so it is scored symmetrically.
  const isQuery = describeAt !== -1;
  const score = d => (isQuery
    ? coverage(tokenised.get(candidate.slug), tokenised.get(d.slug), idf)
    : cosine(vectors.get(candidate.slug), vectors.get(d.slug)));

  const scored = docs
    .filter(d => d.slug !== candidate.slug)
    .map(d => ({ d, score: score(d) }))
    .sort((a, b) => b.score - a.score);

  console.log(`\ncandidate: ${candidate.title || candidate.slug}\n`);
  if (!scored.length) console.log('  nothing else in the library yet.');
  for (const { d, score } of scored.slice(0, 8)) {
    console.log(`  ${score.toFixed(2)}  ${band(score)}  ${d.slug}`);
    console.log(`              ${d.title}`);
  }
  const top = scored[0];
  console.log('');
  if (top && top.score >= NEAR) {
    console.log(`This looks like "${top.d.slug}" already covers it. Edit that entry instead: add your`);
    console.log('numbers, add your failure modes, sharpen its headstart prompt. See docs/extraction-rules.md.');
    process.exit(1);
  }
  if (top && top.score >= RELATED) {
    console.log(`Read "${top.d.slug}" before writing. If your technique is a variation of it, edit it instead.`);
  } else {
    console.log('No close match. Write it as a new entry.');
  }
  process.exit(0);
}

let flagged = 0;
for (let i = 0; i < docs.length; i++) {
  for (let j = i + 1; j < docs.length; j++) {
    const score = cosine(vectors.get(docs[i].slug), vectors.get(docs[j].slug));
    if (score < RELATED) continue;
    flagged++;
    console.log(`  ${score.toFixed(2)}  ${band(score)}  ${docs[i].slug}  <->  ${docs[j].slug}`);
  }
}
console.log(flagged
  ? `\n${flagged} pair(s) above ${RELATED}. Consider merging anything at or above ${NEAR}.`
  : `no pairs above ${RELATED} across ${docs.length} entr${docs.length === 1 ? 'y' : 'ies'}.`);
