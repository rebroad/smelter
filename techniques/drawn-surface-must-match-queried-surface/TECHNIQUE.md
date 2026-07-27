---
id: drawn-surface-must-match-queried-surface
title: Never let a render-time guard move ground the simulation still queries
kind: practice
medium: 3d-web
tags: [rendering, terrain, collision, debugging]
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

Catches a bug where the mesh you draw and the function everything else queries stop agreeing about where the ground is. Objects sink into terrain, characters vanish while fully lit and in frustum, and placement systems build on surfaces that are not there.

The cause is nearly always a render-time correction added to fix a visual artifact, applied to the drawn vertices only.

## When to reach for it

Any world where a height or collision query is authoritative and the visible mesh is produced separately: procedural terrain, tessellated or LOD'd surfaces, displacement mapping, anything with a render-side smoothing or clamping pass.

Not relevant where the mesh itself is the source of truth and everything raycasts against it. That is slower, and it cannot drift.

## The technique

Two rules.

**A guard may only push in the direction that cannot create ground.** A correction that raises the drawn surface invents land. A correction that lowers it, at worst, reveals a gap you can see. One of those is a silent bug and the other is a visible one, so prefer the visible one. If you find yourself raising drawn geometry to fix an artifact, the fix belongs somewhere else, usually in how the *other* surface is drawn.

**Assert the agreement, do not assume it.** Sample both the query and the finished mesh at the same world positions and compare. This is a cheap test and it is the only way to see the failure, because the symptom never looks like a height disagreement. It looks like a missing character.

```js
// runs over a grid, on several seeds
const queried = heightAt(x, z);
const drawn = sampleFinishedMesh(x, z);
assert(Math.abs(drawn - queried) < EPSILON, `${x},${z}: drawn ${drawn}, queried ${queried}`);
```

When a shoreline or a coplanar surface flickers, the honest fixes are to change how the *other* surface is drawn, add a depth offset at draw time that does not move geometry, or remove the coplanarity at its source. Moving the ground is not one of them.

## Numbers that mattered

| What | Value |
|---|---|
| Guard offset applied to drawn vertices | 2.4 units |
| Land area where drawn disagreed with queried | 1.7 to 2.5% |
| Submerged world drawn as dry land | 18% of the whole world |
| Character height, standing on ground queried at 0.08 | 2.32, against a tile drawn at 2.40 |
| Vertices lit, in frustum and invisible | roughly 90,000 |
| Disagreeing samples after the fix | 0 of 5,686 land points, on each of three seeds |

The 2.4 was smaller than the character. That is why it hid: everything looked right until something short stood in the wrong place.

## What we tried that failed

- **Hunting the invisible character as a rendering bug.** Nothing was wrong with the rendering. The mesh was lit, in frustum, and correct. It was underground by 0.08 units. Hiding the terrain tiles made the character appear instantly, which was the measurement that ended the search, and it should have been the first thing tried rather than the last.
- **Treating the downstream breakage as separate bugs.** Placement systems building in the sea, a character sinking, and the world having too much land were filed as three problems. They were one problem seen from three directions. When several unrelated systems all go wrong at once, suspect a shared source of truth before you suspect each of them.
- **The guard itself, which was added as a fix.** It solved a real flicker problem and cost more than the flicker. A guard that lies about the world is not a guard.

## Headstart prompt

```
You are working on a world where a height or collision query is authoritative and
the visible mesh is generated separately from it.

Rules to apply:
- Any render-time correction must only ever push in the direction that cannot
  invent surface. Raising drawn ground creates land the simulation does not know
  about. Lowering it, at worst, shows a visible gap. Prefer the visible failure.
- If an artifact tempts you to move drawn geometry, fix it somewhere else instead:
  change how the other surface is drawn, apply a depth offset that does not move
  vertices, or remove the coplanarity at its source.
- Write an assertion that samples the authoritative query and the finished mesh at
  the same world positions across several seeds and fails on any disagreement.
  Run it in CI. Without it the drift is invisible.

Diagnosis order when something is missing on screen but reported as lit and in
frustum: hide the terrain before you debug the renderer. If it appears, the
surfaces disagree and the renderer was never the problem.

When several unrelated systems break at once, suspect a shared source of truth
before you suspect each system.
```
