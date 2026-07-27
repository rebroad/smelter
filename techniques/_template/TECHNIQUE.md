---
id: replace-with-folder-name
title: State what the technique achieves, not what your project was
kind: technique          # practice = a standard agents ignore by default | technique = a specific discovery
medium: 3d-web
tags: [three.js, lighting]
maturity: promising
source:
  origin: unpublished
  tool: claude-code
  model: claude-opus-5
  captured: 2026-01-01
licence: MIT
assets: none
---

## What it does

Two or three sentences. The outcome in plain words. A reader should know from this alone whether to keep reading.

## When to reach for it

The conditions where this applies. Then at least one condition where it does not, and what to use instead. A technique with no stated limits is marketing.

## The technique

The method itself. Order of operations, settings, code where code is clearer than prose.

Write it so a stranger can follow it without your repository open. No references to your file layout, your entity names, or your build.

## Numbers that mattered

Measured values. Budgets, thresholds, counts, timings, tolerances, resolutions, the point at which something stopped working.

| What | Value | Why it mattered |
|---|---|---|
| example budget | 1.8 ms | above this the frame missed on mid range hardware |

This section is what separates a useful entry from a blog post. If you genuinely have no numbers, say so in one line and expect a reviewer to push back.

## What we tried that failed

At least one. For each: the approach, what went wrong, and how you noticed.

- **Approach that did not work.** What happened instead, and the symptom that gave it away.

Failures save more reader time than successes. Do not skip this section.

## Headstart prompt

The payload. A block a stranger pastes into their agent before starting work in this medium, that lifts their first attempt to roughly where you finished.

It must stand alone. No reference to your codebase, no instruction to go and fetch anything, no assumed context.

```
You are producing <output type> in <medium> using <stack>.

Defaults to apply unless told otherwise:
- <concrete setting with a value>
- <concrete setting with a value>

Constraints that matter:
- <budget or threshold, with the number>

Common failure to avoid:
- <the thing that goes wrong, and what to do instead>
```
