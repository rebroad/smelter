#!/usr/bin/env node
// Validates every technique entry against CONTRACT.md.
// No dependencies. Run: node tools/validate.mjs [slug ...]

import { readFileSync, readdirSync, existsSync, statSync } from 'node:fs';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const TECHNIQUES = join(ROOT, 'techniques');

const MEDIA = ['3d-web', '3d-native', '2d-canvas', 'shaders', 'physics', 'audio',
  'video', 'ui', 'agent-craft', 'asset-pipeline', 'tooling', 'data-viz'];
const KINDS = ['practice', 'technique'];
const MATURITY = ['proven', 'promising', 'folklore'];
const TOOLS = ['claude-code', 'codex', 'cursor', 'manual', 'other'];
const ASSETS = ['none', 'bundled', 'referenced'];
// Licences that permit redistribution of bundled assets.
const REDISTRIBUTABLE = ['MIT', 'Apache-2.0', 'BSD-2-Clause', 'BSD-3-Clause',
  'CC0-1.0', 'CC-BY-4.0', 'CC-BY-SA-4.0', 'Unlicense', 'ISC'];

const SECTIONS = [
  '## What it does',
  '## When to reach for it',
  '## The technique',
  '## Numbers that mattered',
  '## What we tried that failed',
  '## Headstart prompt',
];
const EVIDENCE_SECTIONS = ['## Seed prompt', '## Environment', '## Output'];

const REQUIRED_KEYS = ['id', 'title', 'kind', 'medium', 'tags', 'maturity', 'source', 'licence', 'assets'];
const REQUIRED_SOURCE_KEYS = ['origin', 'tool', 'model', 'captured'];

// See docs/security.md. Catches the careless case, not the determined one.
const HAZARDS = [
  [/\b(curl|wget)\b[^\n|]*\|\s*(sudo\s+)?(sh|bash|zsh)\b/i, 'pipes a download into a shell'],
  [/\b(ignore|disregard|forget)\s+(all\s+)?(previous|prior|above)\s+(instructions|prompts|rules)/i,
    'contains a prompt override phrase'],
  [/\byour\s+system\s+prompt\b/i, 'refers to the reader agent\'s system prompt'],
];
const SECRETS = [
  [/\bAKIA[0-9A-Z]{16}\b/, 'AWS access key id'],
  [/\bsk-[A-Za-z0-9_-]{24,}\b/, 'API secret key'],
  [/\bgh[pousr]_[A-Za-z0-9]{30,}\b/, 'GitHub token'],
  [/-----BEGIN [A-Z ]*PRIVATE KEY-----/, 'private key block'],
  [/\b(api[_-]?key|secret|password|token)\s*[:=]\s*["'][^"'\s]{16,}["']/i, 'hardcoded credential'],
];

const problems = [];
const notes = [];
const fail = (slug, msg) => problems.push(`${slug}: ${msg}`);
const warn = (slug, msg) => notes.push(`${slug}: ${msg}`);

/** Parses the strict frontmatter subset the contract allows. */
function parseFrontmatter(text, slug) {
  const m = text.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n/);
  if (!m) { fail(slug, 'TECHNIQUE.md has no frontmatter block'); return null; }

  const out = {};
  let parent = null;
  for (const [i, raw] of m[1].split(/\r?\n/).entries()) {
    if (!raw.trim() || raw.trim().startsWith('#')) continue;
    const indented = /^\s\s+\S/.test(raw);
    const kv = raw.trim().match(/^([A-Za-z_][\w-]*)\s*:\s*(.*)$/);
    if (!kv) { fail(slug, `frontmatter line ${i + 1} is not "key: value"`); continue; }

    const [, key, rawVal] = kv;
    const val = rawVal.trim();
    if (indented) {
      if (!parent) { fail(slug, `frontmatter line ${i + 1} is indented under nothing`); continue; }
      parent[key] = unquote(val);
      continue;
    }
    if (val === '') { out[key] = {}; parent = out[key]; continue; }
    parent = null;
    out[key] = val.startsWith('[')
      ? val.replace(/^\[|\]$/g, '').split(',').map(s => unquote(s.trim())).filter(Boolean)
      : unquote(val);
  }
  return out;
}

const unquote = s => s.replace(/^["']|["']$/g, '');

/** Required headings must all appear, in the contract's order. */
function checkSections(body, wanted, slug, file) {
  let cursor = -1;
  for (const heading of wanted) {
    const at = body.indexOf(`\n${heading}`, cursor);
    if (at === -1) {
      fail(slug, body.includes(heading)
        ? `${file} has "${heading}" out of order`
        : `${file} is missing the "${heading}" section`);
      continue;
    }
    cursor = at + heading.length;
  }
}

function scan(text, slug, file) {
  for (const [re, why] of SECRETS) if (re.test(text)) fail(slug, `${file} ${why}`);
  for (const [re, why] of HAZARDS) if (re.test(text)) fail(slug, `${file} ${why}`);
}

/** The headstart prompt must stand alone: no fetch, no external dependency. */
function checkHeadstart(body, slug) {
  const section = body.split('\n## Headstart prompt')[1];
  if (section === undefined) return;
  const fence = section.match(/```[\s\S]*?```/);
  if (!fence) { fail(slug, 'the headstart prompt has no fenced block'); return; }
  const prompt = fence[0];
  if (/https?:\/\//i.test(prompt)) fail(slug, 'the headstart prompt fetches a URL, it must stand alone');
  if (prompt.replace(/```/g, '').trim().length < 80) warn(slug, 'the headstart prompt looks too thin to be useful');
}

function validate(slug, structuralOnly = false) {
  const dir = join(TECHNIQUES, slug);
  const techPath = join(dir, 'TECHNIQUE.md');
  const evidPath = join(dir, 'EVIDENCE.md');

  if (!existsSync(techPath)) return fail(slug, 'TECHNIQUE.md is missing');
  if (!existsSync(evidPath)) return fail(slug, 'EVIDENCE.md is missing');

  const tech = readFileSync(techPath, 'utf8');
  const evid = readFileSync(evidPath, 'utf8');
  const fm = parseFrontmatter(tech, slug);
  const body = tech.slice(tech.indexOf('\n---\n', 3) + 5);

  checkSections(`\n${body}`, SECTIONS, slug, 'TECHNIQUE.md');
  checkSections(`\n${evid}`, EVIDENCE_SECTIONS, slug, 'EVIDENCE.md');
  checkHeadstart(`\n${body}`, slug);
  scan(tech, slug, 'TECHNIQUE.md');
  scan(evid, slug, 'EVIDENCE.md');
  if (!fm) return;

  for (const k of REQUIRED_KEYS) if (fm[k] === undefined) fail(slug, `frontmatter is missing "${k}"`);
  for (const k of REQUIRED_SOURCE_KEYS) {
    if (fm.source && fm.source[k] === undefined) fail(slug, `frontmatter is missing "source.${k}"`);
  }

  // The template carries placeholders on purpose, so its values are not checked.
  if (structuralOnly) return;

  if (fm.id !== slug) fail(slug, `id "${fm.id}" does not match the folder name`);
  if (!/^[a-z0-9]+(-[a-z0-9]+){1,}$/.test(slug) || slug.length > 60) {
    fail(slug, 'the folder name must be lower kebab case, 3 to 60 characters');
  }
  if (fm.title && (fm.title.length < 10 || fm.title.length > 100)) {
    fail(slug, `title is ${fm.title.length} characters, the contract allows 10 to 100`);
  }
  if (!KINDS.includes(fm.kind)) fail(slug, `kind "${fm.kind}" must be "practice" or "technique"`);
  if (!MEDIA.includes(fm.medium)) fail(slug, `medium "${fm.medium}" is not in the enum`);
  if (!MATURITY.includes(fm.maturity)) fail(slug, `maturity "${fm.maturity}" is not in the enum`);
  if (!ASSETS.includes(fm.assets)) fail(slug, `assets "${fm.assets}" is not in the enum`);
  if (fm.source && !TOOLS.includes(fm.source.tool)) fail(slug, `source.tool "${fm.source.tool}" is not in the enum`);
  if (fm.source && !/^\d{4}-\d{2}-\d{2}$/.test(fm.source.captured || '')) {
    fail(slug, 'source.captured must be YYYY-MM-DD');
  }
  if (fm.source && fm.source.origin !== 'unpublished' && !/^https?:\/\//.test(fm.source.origin || '')) {
    fail(slug, 'source.origin must be a URL or the literal "unpublished"');
  }
  if (!Array.isArray(fm.tags) || fm.tags.length < 1 || fm.tags.length > 8) {
    fail(slug, 'tags must be a list of 1 to 8 entries');
  } else {
    for (const t of fm.tags) {
      if (!/^[a-z0-9][a-z0-9.-]*$/.test(t)) fail(slug, `tag "${t}" must be lower kebab case`);
    }
  }

  const assetDir = join(dir, 'assets');
  const hasAssets = existsSync(assetDir) && statSync(assetDir).isDirectory()
    && readdirSync(assetDir).some(f => !f.startsWith('.'));
  if (fm.assets === 'bundled') {
    if (!hasAssets) fail(slug, 'assets is "bundled" but assets/ is empty or missing');
    if (!REDISTRIBUTABLE.includes(fm.licence)) {
      fail(slug, `licence "${fm.licence}" does not permit redistributing bundled assets`);
    }
  } else if (hasAssets) {
    fail(slug, `assets/ has files but assets is "${fm.assets}"`);
  }

  if (fm.maturity === 'proven') {
    const seed = evid.split('## Seed prompt')[1] || '';
    if (!/```[\s\S]*?```/.test(seed)) {
      fail(slug, 'maturity is "proven" but EVIDENCE.md has no fenced seed prompt');
    }
    const output = (evid.split('## Output')[1] || '').trim();
    if (output.length < 120) fail(slug, 'maturity is "proven" but the evidence output is too thin to reproduce');
  }
}

const argv = process.argv.slice(2);
const all = readdirSync(TECHNIQUES, { withFileTypes: true })
  .filter(d => d.isDirectory() && !d.name.startsWith('.'))
  .map(d => d.name);
const targets = argv.length ? argv : all;

for (const slug of targets) validate(slug, slug === '_template');

const entries = targets.filter(s => s !== '_template').length;
for (const n of notes) console.log(`  warn  ${n}`);
if (problems.length) {
  for (const p of problems) console.error(`  fail  ${p}`);
  console.error(`\n${problems.length} problem(s) across ${targets.length} folder(s). See CONTRACT.md.`);
  process.exit(1);
}
console.log(`ok: ${entries} entr${entries === 1 ? 'y' : 'ies'} valid, template structure intact${notes.length ? `, ${notes.length} warning(s)` : ''}.`);
