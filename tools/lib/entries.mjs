// Shared reader for technique entries. Both generators use this so they can never
// disagree about what is in the library.

import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

export const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
export const TECHNIQUES = join(ROOT, 'techniques');

/** The strict frontmatter subset CONTRACT.md allows. */
function frontmatter(text) {
  const m = text.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n/);
  if (!m) return null;
  const out = {};
  let parent = null;
  for (const raw of m[1].split(/\r?\n/)) {
    if (!raw.trim()) continue;
    const kv = raw.trim().match(/^([A-Za-z_][\w-]*)\s*:\s*(.*)$/);
    if (!kv) continue;
    const [, key, rawVal] = kv;
    const val = rawVal.replace(/\s+#.*$/, '').trim();
    if (/^\s\s+\S/.test(raw)) { if (parent) parent[key] = unquote(val); continue; }
    if (val === '') { out[key] = {}; parent = out[key]; continue; }
    parent = null;
    out[key] = val.startsWith('[')
      ? val.replace(/^\[|\]$/g, '').split(',').map(s => unquote(s.trim())).filter(Boolean)
      : unquote(val);
  }
  return out;
}

const unquote = s => s.replace(/^["']|["']$/g, '');

/** Body text of a `## Heading` section, up to the next `## `. */
const section = (body, heading) => (body.split(`\n## ${heading}`)[1] || '').split('\n## ')[0].trim();

/** The single fenced block inside a section, without its fences. */
function fenced(body, heading) {
  const m = section(body, heading).match(/```[a-z]*\n([\s\S]*?)```/);
  return m ? m[1].trimEnd() : '';
}

export function readEntries() {
  return readdirSync(TECHNIQUES, { withFileTypes: true })
    .filter(d => d.isDirectory() && !d.name.startsWith('_') && !d.name.startsWith('.'))
    .map(d => d.name)
    .sort()
    .map(slug => {
      const path = join(TECHNIQUES, slug, 'TECHNIQUE.md');
      if (!existsSync(path)) return null;
      const text = readFileSync(path, 'utf8');
      const fm = frontmatter(text);
      if (!fm) return null;
      const body = text.slice(text.indexOf('\n---\n', 3) + 5);
      return {
        slug,
        ...fm,
        tags: Array.isArray(fm.tags) ? fm.tags : [],
        summary: section(body, 'What it does').split('\n\n')[0].replace(/\n/g, ' ').trim(),
        when: section(body, 'When to reach for it').split('\n\n')[0].replace(/\n/g, ' ').trim(),
        headstart: fenced(body, 'Headstart prompt'),
      };
    })
    .filter(Boolean);
}

export const MEDIUM_LABELS = {
  '3d-web': '3D on the web',
  '3d-native': '3D, native',
  '2d-canvas': '2D and canvas',
  shaders: 'Shaders',
  physics: 'Physics',
  audio: 'Audio',
  video: 'Video',
  ui: 'Interface',
  'agent-craft': 'Agent craft',
  'asset-pipeline': 'Asset pipeline',
  tooling: 'Tooling',
  'data-viz': 'Data visualisation',
};

export const byMedium = entries => {
  const groups = new Map();
  for (const e of entries) {
    if (!groups.has(e.medium)) groups.set(e.medium, []);
    groups.get(e.medium).push(e);
  }
  return [...groups.entries()].sort((a, b) => a[0].localeCompare(b[0]));
};
