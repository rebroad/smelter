---
id: zero-sentinel-clamp-in-heightfields
title: Stop a no-feature sentinel of zero silently clamping a procedural heightfield
kind: technique
medium: 3d-web
tags: [procedural-generation, terrain, noise, debugging]
maturity: proven
source:
  origin: unpublished
  tool: claude-code
  model: unrecorded
  captured: 2026-07-27
licence: MIT
assets: none
---

## What it does

Finds a class of bug where a procedural heightfield loses a whole biome and nobody notices for weeks. An optional feature generator returns `0` to mean "nothing here", the base height combines it with `Math.max`, and every point below zero in the world gets clamped flat to exactly zero.

Below-sea-level terrain is the usual casualty, because sea level is almost always the zero.

## When to reach for it

Any procedural field that layers optional contributors: terrain height, density, temperature, moisture, erosion. Reach for it the moment a field has a floor or ceiling you did not deliberately put there, or when a large share of the world sits at exactly one value.

Not relevant where every contributor is always present and always signed, which is rare once features become optional.

## The technique

The bug shape is this, and it reads as correct:

```js
height = Math.max(height, featureHeight(x, z, seed));  // 0 means "no feature here"
```

`Math.max` says "take the higher of these". With a zero sentinel it also silently says "and never go below zero". Every ocean floor, every canyon, every basin gets clamped to the waterline.

Three fixes, in order of preference:

1. **Return a weight and blend.** The contributor returns influence in `0..1` plus its own height, and you lerp. A missing feature contributes weight `0` and changes nothing, at any depth. This also removes the hard step where the feature meets the ground, because the flank arrives at the surrounding height instead of stepping to it.
2. **Return `null` for absent** and skip the combine entirely. Cheaper than blending, but it keeps the step.
3. **Never let a sentinel share a number with real data.** If you must use one, put it outside the possible range, and assert that.

Then audit for it. Sample the field on a grid, histogram the results, and look for a spike at one exact value. A legitimate field does not pile thousands of samples on a single float. Cross-check by sampling only the points at the suspect value and asking whether the feature is actually present at any of them.

## Numbers that mattered

Measured across three seeds on a 64 by 64 unit sampling grid.

| What | Before | After |
|---|---|---|
| World at exactly sea level | 18% | not measurable as a spike |
| Sampled zero points that actually had a feature | 0 of 344 | n/a |
| Median sea depth | -8 | -18 |
| Deepest point anywhere | -8 | -63 |
| Open water fraction | clamped | 0.48 to 0.81 against a 0.55 target |
| Land fraction | 80% | 56% |

The -8 was the giveaway. It was the exact depth a spawn clearing forced by hand, which meant nothing else in the entire world had ever dug below the waterline. One hand-set number was the deepest water in a procedurally generated ocean.

## What we tried that failed

- **Fixing the visible symptom instead of the cause.** The flat plate was coplanar with the water plane, which read on screen as shoreline flicker. The first fix pushed any height near the waterline away from it at render time. It stopped the flicker and made the drawn ground disagree with the queried ground, which cost far more than the original bug. See `drawn-surface-must-match-queried-surface`.
- **Masking the feature out of the areas it was interfering with.** Made the artifact worse, from 26 units to 140. The interference was not the feature being in the wrong place, it was the combine step being wrong everywhere.
- **Trusting the test suite after the fix.** Nine tests went red when the ocean came back. None of them were the fix being wrong. Every one was a system that had quietly grown to depend on the clamp. When a fix breaks a lot at once, check whether what broke was relying on the defect before you doubt the fix.

## Headstart prompt

```
You are writing or reviewing a procedural heightfield that layers optional feature
generators over a base surface.

Rules to apply:
- A generator that means "no feature here" must never signal it with a value that
  could also be real data. Zero is real data in any field that goes negative.
- Prefer returning an influence weight in 0..1 alongside the height, and blend.
  A missing feature then contributes weight 0 and changes nothing at any depth.
  Blending also removes the hard step where a feature meets the surrounding ground.
- Never combine an optional contributor with Math.max or Math.min. It reads as
  "take the higher" and it means "and never go past this value".

Before declaring the field correct, audit it:
- Sample on a grid across several seeds and histogram the output.
- A spike of many samples at one exact value is a clamp, not terrain.
- Sample only the points at the suspect value and check whether the feature is
  present at any of them. If it is present at none, the sentinel is the cause.

If a fix makes many existing tests fail at once, check whether those tests were
depending on the defect before you doubt the fix.
```
