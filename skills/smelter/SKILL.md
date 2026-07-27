---
name: smelter
description: >-
  Hard-won defaults for building things with a coding agent, extracted from real
  projects. Covers 3d-web, agent-craft, asset-pipeline. Load this BEFORE producing
  3D scenes, models, shaders, procedural worlds, cameras, or asset pipelines, and
  before briefing other agents to produce content. Use it when the user asks for a
  demo, a scene, a game, a visualisation, or any generated asset, so the first
  attempt starts at best practice rather than at the usual defaults.
---

# smelter

Generated from https://github.com/matthewcosier/smelter. Do not edit by hand.

Every rule below came out of a real project that hit the problem, measured it, and
wrote down what fixed it. The numbers are measured, not estimated.

## How to use this

1. **Apply every rule in "Standing rules" before you write code.** They are defaults
   an agent does not reach for on its own, and every one of them is cheap up front
   and expensive to retrofit.
2. **Scan "Reach for these" and open only what matches** the task in front of you.
   Each one links to the full entry with the method, the numbers and the failures.
3. **If a rule conflicts with the user's explicit instruction, the user wins.** Say
   which rule you are setting aside and why.

## Standing rules

### 3D on the web

#### Never let a render-time guard move ground the simulation still queries

Catches a bug where the mesh you draw and the function everything else queries stop agreeing about where the ground is. Objects sink into terrain, characters vanish while fully lit and in frustum, and placement systems build on surfaces that are not there.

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

Full entry, with the measurements and what failed: `techniques/drawn-surface-must-match-queried-surface/` &middot; [read](https://github.com/matthewcosier/smelter/blob/main/techniques/drawn-surface-must-match-queried-surface/TECHNIQUE.md)

### Agent craft

#### State the asset quality bar before agents run, because it does not apply backwards

Stops a project ending up permanently half good. An agent asked to build 3D content with no stated quality bar will produce correct geometry with flat colour, because correct geometry satisfies the request. Raise the bar later and it applies only to work done after it. Everything built before stays as it was, and nobody goes back.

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

Full entry, with the measurements and what failed: `techniques/set-asset-quality-bar-before-agents-run/` &middot; [read](https://github.com/matthewcosier/smelter/blob/main/techniques/set-asset-quality-bar-before-agents-run/TECHNIQUE.md)

### Asset pipeline

#### Stop agents emitting assets as source code instead of loading real asset files

Stops a coding agent building your models, textures and audio out of source code instead of asset files. Ask an agent for a bird and it will write two hundred lines of primitive construction and vertex literals into a `.js` file, because emitting text is the thing it can do. It will not go and produce a `.glb`, and it will not mention that it made that choice.

```
Asset rules for this project. Apply before producing any content.

Do not emit assets as source code. Specifically banned:
- vertex arrays, geometry construction calls or mesh building in source files
- textures as base64 strings, data URIs, or canvas drawing code
- audio synthesised in code where a sample is the real answer
- level, config or fixture data as inline literals where a data file is the answer

Instead:
- Models load from .glb at runtime through the engine's loader
- Textures load as image files through the asset pipeline
- If an asset does not exist, generate it with a committed script that writes the
  asset file, then load the file. Never inline the result.
- Keep generation scripts and source files in asset-source/, serve the built assets
  from a separate directory

Sourcing, so licensing never blocks you finishing:
- Textures: ambientCG (CC0)
- Models: Poly Pizza (CC-BY), or generate and commit your own

The reason this is a hard rule: source-code geometry cannot carry UVs, material
bindings, skinning or animation, cannot be compressed with draco or meshopt,
cannot have a mobile LOD variant without duplicating the code, and cannot be
opened by a human in a DCC tool. Choosing that format silently caps quality
before any quality instruction is read, and undoing it costs a full rebuild.

Add a CI check that greps source directories for geometry construction calls and
fails over a stated budget. Without it this decays.

Exception: content that is genuinely procedural at runtime, where the generator is
the asset. Test: would a human artist ever want to open it? If yes, it is a file.
```

Full entry, with the measurements and what failed: `techniques/externalise-assets-never-emit-them-as-source/` &middot; [read](https://github.com/matthewcosier/smelter/blob/main/techniques/externalise-assets-never-emit-them-as-source/TECHNIQUE.md)

## Reach for these

Conditional. Open the entry when the condition matches, and ignore it otherwise.

### 3D on the web

- **Derive camera pitch from field of view so the horizon holds on every device** (proven)
  <br>When: Any third person or chase camera that has to run across aspect ratios and fields of view, which in practice means anything with a mobile target. Reach for it as soon as you have adjusted a pitch by eye more than once.
  <br>[`techniques/derive-camera-pitch-from-field-of-view/TECHNIQUE.md`](https://github.com/matthewcosier/smelter/blob/main/techniques/derive-camera-pitch-from-field-of-view/TECHNIQUE.md)
- **Stop a no-feature sentinel of zero silently clamping a procedural heightfield** (proven)
  <br>When: Any procedural field that layers optional contributors: terrain height, density, temperature, moisture, erosion. Reach for it the moment a field has a floor or ceiling you did not deliberately put there, or when a large share of the world sits at exactly one value.
  <br>[`techniques/zero-sentinel-clamp-in-heightfields/TECHNIQUE.md`](https://github.com/matthewcosier/smelter/blob/main/techniques/zero-sentinel-clamp-in-heightfields/TECHNIQUE.md)

## Trust and limits

- Entries are marked `proven` (reproduces from its evidence file), `promising`
  (worked once, not isolated) or `folklore` (believed, not demonstrated). Weight them
  accordingly, and do not present folklore to a user as established.
- Numbers came from the projects named in each entry. They are real measurements on
  specific hardware and stacks, not universal constants. Treat them as starting points
  to verify, not as targets to assert.
- This skill is generated from community submissions that passed review. It is not
  a specification and it is not exhaustive.

