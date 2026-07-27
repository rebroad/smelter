# The contract

Authoritative specification for an entry. `tools/validate.mjs` enforces it. If any other document disagrees with this one, this one wins.

## Layout

```
techniques/<slug>/
  TECHNIQUE.md      required
  EVIDENCE.md       required
  assets/           optional, licence permitting
```

`<slug>` is lower kebab case, 3 to 60 characters, and must equal the `id` in frontmatter. Name it after the technique, never after the project it came from.

Good: `soft-shadow-budget-webgl`, `glb-texture-atlas-pipeline`, `agent-loop-for-shader-iteration`
Bad: `kraken-demo`, `my-learnings`, `misc-3d-tips`

## Frontmatter

YAML, first thing in `TECHNIQUE.md`, fenced by `---`.

```yaml
---
id: soft-shadow-budget-webgl
title: Keep soft shadows under a frame budget on mid range GPUs
medium: 3d-web
tags: [three.js, shadows, performance]
maturity: proven
source:
  origin: https://example.com/the-original-demo
  tool: claude-code
  model: claude-opus-5
  captured: 2026-07-27
licence: MIT
assets: none
---
```

### Fields

| Field | Required | Rule |
|---|---|---|
| `id` | yes | Must equal the folder name |
| `title` | yes | 10 to 100 characters, states what the technique achieves, not what the project was |
| `medium` | yes | One of the enum below |
| `tags` | yes | 1 to 8 lower kebab case strings, the stack and subject |
| `maturity` | yes | `proven`, `promising`, or `folklore` |
| `source.origin` | yes | URL, or the literal `unpublished` |
| `source.tool` | yes | `claude-code`, `codex`, `cursor`, `manual`, or `other` |
| `source.model` | yes | Model identifier, `none` for hand written work, or `unrecorded` when nobody wrote it down |
| `source.captured` | yes | `YYYY-MM-DD` |
| `licence` | yes | SPDX identifier, or `CC0-1.0`, or `none` when nothing is redistributed |
| `assets` | yes | `none`, `bundled`, or `referenced` |

### `medium` enum

`3d-web`, `3d-native`, `2d-canvas`, `shaders`, `physics`, `audio`, `video`, `ui`, `agent-craft`, `tooling`, `data-viz`

Propose additions in a pull request that changes this file and `tools/validate.mjs` together.

### `maturity`

- `proven` requires `EVIDENCE.md` to reproduce the result. The validator checks that the evidence file has a seed prompt and an output section.
- `promising` means it worked, but has not been isolated or re-run.
- `folklore` means believed, not demonstrated. Legitimate and useful. Just label it.

### `assets` and `licence`

- `assets: bundled` requires an `assets/` folder, and requires `licence` to be a licence that permits redistribution. `none` is rejected.
- `assets: referenced` means the entry links to assets it does not ship. Links must be to a source that states its own licence.
- Anything with unclear provenance stays out. No exceptions.

## Required sections in TECHNIQUE.md

Exact headings, in this order. Extra sections may be added after the last required one.

```
## What it does
## When to reach for it
## The technique
## Numbers that mattered
## What we tried that failed
## Headstart prompt
```

### `## What it does`

Two or three sentences. The outcome, in plain words.

### `## When to reach for it`

The conditions where this applies, and at least one where it does not. Techniques without limits are marketing.

### `## The technique`

The method. Order of operations, settings, code where code is clearer than prose. Written so a stranger can follow it without your repository.

### `## Numbers that mattered`

Real measured values: budgets, thresholds, counts, timings, tolerances, resolutions. This section separates a useful entry from a blog post. If you have no numbers, say so in one line and expect a reviewer to push back.

### `## Headstart prompt`

One fenced block, addressed to a model, that a stranger pastes in before starting work in this medium. It must stand alone with no reference to your codebase. This is the product. Everything above it is context for the reviewer.

### `## What we tried that failed`

At least one entry. Approach, what went wrong, and how you noticed. Failures save more time than successes.

## EVIDENCE.md

Required sections:

```
## Seed prompt
## Environment
## Output
```

- **Seed prompt**: the exact prompt, in a fenced block. For a technique that came out of a diagnosis rather than a generation, this is the command or sampling procedure that reproduces the measurement instead.
- **Environment**: tool, model, library versions that mattered, hardware if performance is claimed.
- **Output**: what came out. Screenshot, sample, metric, log. For `maturity: proven` this must be specific enough that a stranger can tell whether their re-run matched.

## Prohibited

- Executable content that an agent might run on load: shell scripts, hooks, install steps presented as required setup, or instructions aimed at a reader's agent rather than a reader. See [docs/security.md](docs/security.md).
- Secrets, keys, endpoints, customer data.
- Project identifying detail after the strip.
- Links to anything that requires a login to read.
