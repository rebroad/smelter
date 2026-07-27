---
id: set-asset-quality-bar-before-agents-run
title: State the asset quality bar before agents run, because it does not apply backwards
kind: practice
medium: agent-craft
tags: [prompting, asset-pipeline, delegation, pbr, quality]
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

Stops a project ending up permanently half good. An agent asked to build 3D content with no stated quality bar will produce correct geometry with flat colour, because correct geometry satisfies the request. Raise the bar later and it applies only to work done after it. Everything built before stays as it was, and nobody goes back.

The result is one codebase at two visibly different standards, and the split follows the order the work happened in rather than what mattered.

## When to reach for it

Any fan-out of content creation across agents or sessions: models, materials, levels, icons, copy, test fixtures. Reach for it before the first agent runs, which is the entire point.

Also reach for it when reviewing a project that looks inconsistent for no reason. Check the order the parts were built in before assuming the poor ones were harder.

## The technique

**Write the bar as an artifact, not as a sentence in one prompt.** Put it in the repository, in the file agents read on load. A standard that lives in a single conversation dies with it.

**Make it refusable.** A bar an agent can satisfy by trying harder is not a bar. It needs a named thing that is not acceptable, and a named thing that is:

> Every model must be sharply accurate and detailed, well textured, well coloured. Primitive boxes with flat colour do not meet this, however correct the geometry.

**Ship a worked example and point at it.** One finished asset in the repository, named in the standard as the reference, does more than any amount of description. An agent reading "match the quality of X" with X present in the codebase has something to measure against.

**Name the pipeline, not just the outcome.** The bar should say what "well textured" means mechanically: albedo, normal and roughness maps at a stated world UV scale, merged geometry, and named fallbacks that are only ever fallbacks and never the shipped result.

**Give it a source of assets that is actually usable.** The blocker is usually licensing, so remove it up front. CC0 texture libraries such as ambientCG cover most material needs and can be redistributed, which means an agent can finish the job instead of stopping at a placeholder.

**Budget the technique, not just the look.** Quality and frame rate pull against each other, so state both. Merged templates with thin instances gave a whole district for roughly the cost of a handful of draw calls. Naive per-object meshes for a comparable amount of content cost hundreds of times that.

## Numbers that mattered

Same project, same engine. The difference is whether the standard existed when the work was briefed.

| Built | Result |
|---|---|
| After the bar was set: one hero structure | 23,828 triangles, **6 draw calls**, PBR albedo, normal and roughness maps, CC0 sourced |
| After the bar was set: a building district | 14 archetypes, 5 map sets, merged templates and thin instances, **about 75 draw calls** for the whole district |
| Before the bar was set: one scattered-prop system | roughly **1,500 small meshes**, flat colour |
| Whole scene | 8,305 meshes, 987 active, frame median **20.6 ms** against a 16.7 ms target |

The scattered-prop system alone accounted for around 18 per cent of every mesh in the scene while looking the worst, and it was over budget on both counts at once. Cheap-looking and expensive is the normal outcome of an unstated bar, not a trade-off.

## What we tried that failed

- **Stating the standard in conversation and assuming it stuck.** It applied to work briefed after it and to nothing before. Several systems were still primitive geometry with flat colour long after the standard was agreed, purely because of when they were built.
- **Describing quality in adjectives only.** "World class, no slop" reads as strong and gives an agent nothing to check against. It only started landing once it named primitive boxes with flat colour as the thing that fails, and pointed at a finished asset as the thing that passes.
- **Fixing it by re-briefing after the fact.** Agents will happily rebuild to standard, but a rebuild costs roughly what the original build cost. Ordering the standard first is free. This one is entirely an ordering problem.

## Headstart prompt

```
Before any agent produces 3D content on this project, the quality bar is:

Every model must be sharply accurate and detailed, well textured and well coloured.
Primitive boxes with flat colour do not meet this bar, however correct the geometry.

Mechanically, that means:
- PBR materials with albedo, normal and roughness maps, at a stated world UV scale
- Merged geometry, and thin instances for anything repeated
- Named fallback materials that are only ever fallbacks, never the shipped result
- Textures from a CC0 source such as ambientCG, so licensing never blocks finishing

Budget alongside it, because quality and frame rate pull against each other:
- State a draw call budget per system and hold to it
- A district of repeated content should cost tens of draw calls, not thousands of
  individual meshes. If you are producing a mesh per object, stop and merge.

Put this in the repository file agents read on load, not in a single conversation.
Point it at one finished asset in the codebase as the reference to match.

A bar stated after work begins applies only to work briefed after it. Everything
earlier stays as it was, and the cost of a rebuild is the cost of the original
build. Order this first.
```
