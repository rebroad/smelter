#!/usr/bin/env node
// Generates skills/smelter/SKILL.md from the library. Never edit that file by hand.
//
//   node tools/build-skill.mjs           write the skill
//   node tools/build-skill.mjs --check   fail if the skill is stale (used in CI)
//
// Why generated: a hand written skill is stale the first time an entry lands. The
// library is the source of truth and the skill is a build artifact.
//
// Why practices and techniques are treated differently: practices are standards
// agents ignore by default, so they load as binding rules every time. Techniques
// only apply in their conditions, so they load as pointers and the agent opens the
// entry when it is relevant. Inlining everything would make the skill a context
// bomb at fifty entries, which would get it uninstalled.

import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { ROOT, readEntries, byMedium, MEDIUM_LABELS } from './lib/entries.mjs';

const REPO = 'https://github.com/matthewcosier/smelter';
const SKILL_DIR = join(ROOT, 'skills', 'smelter');

const indent = (text, pad = '') => text.split('\n').map(l => (l ? pad + l : l)).join('\n');

function build(entries) {
  const practices = entries.filter(e => e.kind === 'practice');
  const techniques = entries.filter(e => e.kind === 'technique');
  const media = [...new Set(entries.map(e => e.medium))].sort();

  const out = [];
  out.push('---');
  out.push('name: smelter');
  out.push(`description: >-`);
  out.push('  Hard-won defaults for building things with a coding agent, extracted from real');
  out.push(`  projects. Covers ${media.join(', ')}. Load this BEFORE producing`);
  out.push('  3D scenes, models, shaders, procedural worlds, cameras, or asset pipelines, and');
  out.push('  before briefing other agents to produce content. Use it when the user asks for a');
  out.push('  demo, a scene, a game, a visualisation, or any generated asset, so the first');
  out.push('  attempt starts at best practice rather than at the usual defaults.');
  out.push('---');
  out.push('');
  out.push('# smelter');
  out.push('');
  out.push(`Generated from ${REPO}. Do not edit by hand.`);
  out.push('');
  out.push('Every rule below came out of a real project that hit the problem, measured it, and');
  out.push('wrote down what fixed it. The numbers are measured, not estimated.');
  out.push('');
  out.push('## How to use this');
  out.push('');
  out.push('1. **Apply every rule in "Standing rules" before you write code.** They are defaults');
  out.push('   an agent does not reach for on its own, and every one of them is cheap up front');
  out.push('   and expensive to retrofit.');
  out.push('2. **Scan "Reach for these" and open only what matches** the task in front of you.');
  out.push('   Each one links to the full entry with the method, the numbers and the failures.');
  out.push('3. **If a rule conflicts with the user\'s explicit instruction, the user wins.** Say');
  out.push('   which rule you are setting aside and why.');
  out.push('');

  out.push('## Standing rules');
  out.push('');
  if (!practices.length) out.push('_None yet._');
  for (const [medium, group] of byMedium(practices)) {
    out.push(`### ${MEDIUM_LABELS[medium] || medium}`);
    out.push('');
    for (const e of group) {
      out.push(`#### ${e.title}`);
      out.push('');
      out.push(e.summary);
      out.push('');
      if (e.headstart) {
        out.push('```');
        out.push(e.headstart);
        out.push('```');
        out.push('');
      }
      out.push(`Full entry, with the measurements and what failed: \`techniques/${e.slug}/\` &middot; [read](${REPO}/blob/main/techniques/${e.slug}/TECHNIQUE.md)`);
      out.push('');
    }
  }

  out.push('## Reach for these');
  out.push('');
  out.push('Conditional. Open the entry when the condition matches, and ignore it otherwise.');
  out.push('');
  if (!techniques.length) out.push('_None yet._');
  for (const [medium, group] of byMedium(techniques)) {
    out.push(`### ${MEDIUM_LABELS[medium] || medium}`);
    out.push('');
    for (const e of group) {
      out.push(`- **${e.title}** (${e.maturity})`);
      out.push(`  <br>When: ${e.when}`);
      out.push(`  <br>[\`techniques/${e.slug}/TECHNIQUE.md\`](${REPO}/blob/main/techniques/${e.slug}/TECHNIQUE.md)`);
    }
    out.push('');
  }

  out.push('## Trust and limits');
  out.push('');
  out.push('- Entries are marked `proven` (reproduces from its evidence file), `promising`');
  out.push('  (worked once, not isolated) or `folklore` (believed, not demonstrated). Weight them');
  out.push('  accordingly, and do not present folklore to a user as established.');
  out.push('- Numbers came from the projects named in each entry. They are real measurements on');
  out.push('  specific hardware and stacks, not universal constants. Treat them as starting points');
  out.push('  to verify, not as targets to assert.');
  out.push('- This skill is generated from community submissions that passed review. It is not');
  out.push('  a specification and it is not exhaustive.');
  out.push('');

  return `${out.join('\n')}\n`;
}

const entries = readEntries();
const next = build(entries);
const target = join(SKILL_DIR, 'SKILL.md');

if (process.argv.includes('--check')) {
  const current = existsSync(target) ? readFileSync(target, 'utf8') : '';
  if (current !== next) {
    console.error('skills/smelter/SKILL.md is stale. Run `node tools/build-skill.mjs` and commit the result.');
    process.exit(1);
  }
  console.log(`skill is current (${entries.length} entries).`);
  process.exit(0);
}

mkdirSync(SKILL_DIR, { recursive: true });
writeFileSync(target, next);
const practices = entries.filter(e => e.kind === 'practice').length;
console.log(`wrote skills/smelter/SKILL.md: ${practices} standing rules, ${entries.length - practices} pointers, `
  + `${Math.round(next.length / 1024 * 10) / 10} KB.`);
