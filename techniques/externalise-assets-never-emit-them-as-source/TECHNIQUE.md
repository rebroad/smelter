---
id: externalise-assets-never-emit-them-as-source
title: Stop agents emitting assets as source code instead of loading real asset files
kind: practice
medium: asset-pipeline
tags: [gltf, asset-pipeline, prompting, models, textures]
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

Stops a coding agent building your models, textures and audio out of source code instead of asset files. Ask an agent for a bird and it will write two hundred lines of primitive construction and vertex literals into a `.js` file, because emitting text is the thing it can do. It will not go and produce a `.glb`, and it will not mention that it made that choice.

The output looks fine in the diff and forecloses the quality bar permanently.

## When to reach for it

Any project where an agent produces content that has a real asset format: 3D models, textures, audio, fonts, level data, icons. Reach for it before the first content agent runs, because this is an ordering problem and a rebuild costs what the original build cost.

Not relevant for content that is genuinely procedural at runtime, where the generator *is* the asset. Noise-driven terrain, generated waveforms, algorithmic patterns. The test is whether a human artist would ever want to open it.

## The technique

**Name the failure in the brief, not the goal.** "Use glTF" is not enough, because the agent believes inline geometry satisfies it. State what is banned:

> No vertex data, geometry construction or texture data in source files. Models load from `.glb` at runtime through the engine's loader. If you need a model that does not exist, generate the `.glb` with a script and commit the asset, then load it.

**Give it a way to produce the asset.** Banning the easy path without opening another one gets you a placeholder and a `TODO`. A generation script that writes `.glb` (via a headless exporter or a DCC's CLI), a CC0 source such as ambientCG for textures, or Poly Pizza for CC-BY models, all work. The blocker is nearly always licensing, so resolve it up front.

**Keep an `asset-source/` directory separate from the served assets.** Source files and generation scripts live there, the built and compressed assets get served. Otherwise the generation step gets lost and nobody can regenerate.

**Add a lint that fails the build.** This is the only part that holds. A grep for geometry construction calls in source, budgeted per directory, run in CI. Without it the practice decays the moment someone is in a hurry.

**Ship LOD variants from the same pipeline.** Once a model is a file, a mobile variant is an export setting. Once it is source code, it is a second copy of the code.

## Numbers that mattered

One codebase, both paths present, same engine and same operator.

| | Asset file path | Source code path |
|---|---|---|
| How the content exists | `.glb` through the engine loader | primitive construction calls in `.js` |
| Density observed | 40+ committed `.glb` files | **156** construction calls in a single 998 line file |
| Mobile LOD variant | an export setting, shipped for every character | would be a second copy of the code, so none exist |
| PBR maps, UVs, skinning, animation | carried by the format | cannot be expressed |
| Editable by a human in a DCC tool | yes | no |
| Compressible with draco or meshopt | yes | no |

The 156 to 1 comparison is the point. Both were written by agents on the same project. The difference is entirely whether the brief banned the easy path.

Asset file sizes ran from 3.5 MB for a mobile character variant to 34 MB for a large world, which is the honest cost of the good path: you take a download budget and a compression step in exchange for a format that can hold quality at all.

## What we tried that failed

- **Asking for quality without banning the mechanism.** A brief saying models must be well textured still produced flat-colour primitives, because the agent had already chosen a format that cannot carry a texture. The format decision happens before the quality decision and silently caps it.
- **Fixing it afterwards.** Content built as source has to be rebuilt, not converted. There is no vertex data to export, only construction calls, so the rebuild costs what the original build cost. Several systems in the measured project are still on the source path for exactly this reason.
- **Trusting review to catch it.** Four hundred lines of construction calls read as legitimate work in a diff. Nobody reads them as a wrong format choice, because there is nothing obviously wrong with any single line.

## Headstart prompt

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
