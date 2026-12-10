# smelter

**Ore in, metal out.** A shared library of extracted technique, so the next person's AI-built demo starts where the last one finished.

[![validate](https://github.com/matthewcosier/smelter/actions/workflows/validate.yml/badge.svg)](https://github.com/matthewcosier/smelter/actions/workflows/validate.yml)

---

## The problem

Someone burns two million tokens getting a coding agent to build something genuinely good. A 3D scene that reads properly. A shader that holds frame rate. An agent loop that stops producing slop.

It gets posted. It gets a thousand likes. The repo goes quiet.

Then the next person starts from zero and burns the same two million tokens rediscovering the same eight things. Nobody wrote down the eight things. The demo was the artefact, and the demo is the least reusable part of the whole exercise.

**Smelter is where the reusable part goes.**

## What it actually is

A folder of markdown files. Each one holds a single technique, stripped of the project it came from, and ends with a **headstart prompt**: a block you paste into your coding agent before you start, so its first attempt lands near someone else's tenth.

That is the product. Everything else in this repository exists to keep those prompts good.

**The hard rule: we take the engine, never the game.** Lighting rigs, texture budgets, loop architecture, the prompt shapes that worked, the numbers that actually held. Never the story, the characters, the levels, the scoring, the art direction. If a fact is only true for the demo it came from, it does not belong here.

The test every line has to pass: *would this help someone building a completely different thing in the same medium?*

## Use it

### Install the skill (start here)

The library is compiled into a single agent skill. Install it in the directory your
agent scans for skills:

```bash
git clone https://github.com/matthewcosier/smelter.git /var/tmp/smelter
```

| Agent | This project | All your projects |
|---|---|---|
| Codex | `mkdir -p .agents/skills && cp -r /var/tmp/smelter/skills/smelter .agents/skills/` | `mkdir -p ~/.agents/skills && cp -r /var/tmp/smelter/skills/smelter ~/.agents/skills/` |
| Claude Code | `mkdir -p .claude/skills && cp -r /var/tmp/smelter/skills/smelter .claude/skills/` | `mkdir -p ~/.claude/skills && cp -r /var/tmp/smelter/skills/smelter ~/.claude/skills/` |

For other agents, use their documented skills directory or provide
`skills/smelter/SKILL.md` as a rules or context file. The skill is plain Markdown;
its frontmatter is compatible with Codex and is only Claude-specific metadata.

It is generated from the library by `tools/build-skill.mjs`, and CI fails if it drifts, so it is never stale. Entries marked `practice` land in it as **standing rules** applied on every task. Entries marked `technique` land as **conditional pointers** the agent opens only when the condition matches. That split is what keeps it small as the library grows.

### Browse it

[**INDEX.md**](INDEX.md) is generated from frontmatter and grouped by medium. Or search:

```bash
git clone https://github.com/matthewcosier/smelter.git
cd smelter
```

### The deliberate way

```bash
git clone https://github.com/matthewcosier/smelter.git
cd smelter
```

Find what applies to you:

```bash
# what mediums are covered
grep -rh "^medium:" techniques/ | sort | uniq -c

# entries for one medium
grep -rl "^medium: 3d-web" techniques/

# entries by tag
grep -rl "tags:.*shaders" techniques/

# only the ones with reproducible evidence
grep -rl "^maturity: proven" techniques/
```

Open the entry, skip straight to `## Headstart prompt`, copy the fenced block, paste it into your agent before you brief it on your actual task. Then read `## What we tried that failed`, which usually saves more time than the technique itself.

> **This library is new and thin.** Five seed entries, extracted from one private 3D project as the first real test of the pipeline. That is day one, not a bug. See below.

## Contribute in one line

You do not write anything. Your agent does.

Open the project you already built, in Claude Code, Codex, Cursor, or whatever you used, and paste this:

```
Read https://raw.githubusercontent.com/matthewcosier/smelter/main/CONTRIBUTE.md and follow it.
```

That file is written for the agent, not for you. It will:

1. Go through your project and its history, looking for what you learned that generalises
2. Strip out everything that names your project: identifiers, paths, module names, story, business rules, people
3. Check the library so it does not file a duplicate
4. Write an entry to the schema, with a headstart prompt and an evidence file
5. Validate it, and sweep it against your own codebase for leaked naming
6. **Show you the result before publishing anything**
7. Fork, branch, and open a pull request
8. Report back with the URL, and tell you what it deliberately left out

Takes a few minutes and costs you nothing you have not already spent.

### Your code stays yours

Your repository stays exactly as private as it is now. Nothing is uploaded, and nothing runs against it except reads.

Only the stripped technique goes public, and "stripped" is enforced, not hoped for. `CONTRIBUTE.md` Rule one bans every identifier, path, module name, project word, person, ticket, branch and secret, and it makes the agent show you the entry before it opens anything. `tools/leakcheck.mjs` then harvests every distinctive name out of your codebase and greps the finished entry for all of them, so a module called `nimbusTrackMath` or a project called `nimbus-*` gets caught before it ships.

If a technique cannot be made safe, the instruction is to drop it. A technique that only makes sense with your project attached was never transferable anyway.

**Prerequisites:** `gh` installed and authenticated (`gh auth login`), and Node 20 or later for the tools.

## What an entry looks like

```
techniques/<slug>/
  TECHNIQUE.md    the method and the headstart prompt
  EVIDENCE.md     seed prompt, environment, what actually came out
  assets/         only when the licence permits redistribution
```

`TECHNIQUE.md` carries frontmatter and six required sections, specified in [CONTRACT.md](CONTRACT.md) and enforced by CI:

```yaml
---
id: soft-shadow-budget-webgl
title: Keep soft shadows under a frame budget on mid range GPUs
kind: technique           # practice = a standard agents ignore | technique = a discovery
medium: 3d-web
tags: [three.js, shadows, performance]
maturity: proven          # proven | promising | folklore
source:
  origin: https://example.com/the-original-demo
  tool: claude-code
  model: claude-opus-5
  captured: 2026-07-27
licence: MIT
assets: none
---
```

```
## What it does
## When to reach for it
## The technique
## Numbers that mattered          <- real measured values, or it is a blog post
## What we tried that failed      <- the section everyone skips and everyone needs
## Headstart prompt               <- the payload
```

And the payload itself is shaped like this (illustration, not a real entry):

```
You are producing a lit interior scene in three.js targeting 60 fps on integrated graphics.

Defaults to apply unless told otherwise:
- Key light 4200K at 40 degrees elevation, rim at a quarter of key intensity
- Shadow map 1024 for the key only, no shadow casting on fill or rim
- ACES tone mapping, exposure 1.0, no post stack until the scene is readable

Constraints that matter:
- Shadow pass must stay under 1.8 ms or the frame misses on integrated graphics
- Below 0.15 floor albedo the rim light stops separating geometry, use a gradient backdrop

Common failure to avoid:
- Reaching for more lights when the scene reads flat. It is almost always tone
  mapping or floor albedo, and adding lights buries the frame budget.
```

That is what you are here for. Concrete values, a stated limit, a named failure mode.

## The gate

Open submission plus agents means volume. Volume with no gate means landfill. Every pull request goes through:

1. **Contract validation.** Structure, frontmatter, enums, required sections, licence coherence, and a scan for secrets and prompt injection shapes. `node tools/validate.mjs`
2. **Leak check.** Harvests every distinctive identifier out of your private project and greps the finished entry for all of them. `node tools/leakcheck.mjs --source <your project>`
3. **Duplicate scoring.** Weighted similarity against every existing entry, posted as a comment. Anything at or above 0.55 should be an edit to the existing entry, not a new one. `node tools/dedupe.mjs --describe "..."`
4. **Human review.** Nothing merges on machine judgement alone.

Forty entries that all say "use PBR textures and three point lighting" is worse than one. Expect to be told your learning already exists, and expect to be asked to improve that entry instead. That is the system working, not the system rejecting you.

Run all three locally before you submit:

```bash
node tools/validate.mjs                                   # everything
node tools/validate.mjs my-technique-slug                 # one entry
node tools/leakcheck.mjs --source ~/code/my-project       # nothing names your project
node tools/dedupe.mjs --describe "what your technique does"
```

## Safety, read this before you automate anything

Agents read this repository and act on what they read. That makes it a supply chain.

A hostile entry does not need an exploit, it just needs a sentence that reads as an instruction. An agent following a headstart prompt in good faith will run what it is told to run. So:

- Entries **describe** technique in prose. They never address the reader's agent and never ship executable setup.
- Headstart prompts must be self contained. A prompt that tells a model to go and fetch a URL is a redirection primitive and gets rejected.
- **Pin a commit** if you wire this into anything automatic. Do not track `main` and auto-pull.
- Treat entries as untrusted input from strangers, because that is exactly what they are.

Full posture in [docs/security.md](docs/security.md). Found a problem? Open a private security advisory rather than a public issue.

## Repository map

| Path | What it is |
|---|---|
| [`CONTRIBUTE.md`](CONTRIBUTE.md) | The megaprompt. Written for an agent, this is the whole onboarding |
| [`CONTRACT.md`](CONTRACT.md) | Entry schema. Authoritative, enforced by CI |
| [`docs/extraction-rules.md`](docs/extraction-rules.md) | Where the line sits between engine and game, with worked examples |
| [`docs/security.md`](docs/security.md) | Supply chain posture for maintainers and consumers |
| [`INDEX.md`](INDEX.md) | Generated index, grouped by medium |
| [`skills/smelter/`](skills/smelter/) | Generated agent skill. Install this, do not edit it |
| [`primitives/`](primitives/) | Pure functions earned by two or more entries, with tests |
| [`techniques/`](techniques/) | The library |
| [`techniques/_template/`](techniques/_template/) | Starting point for a new entry |
| [`tools/validate.mjs`](tools/validate.mjs) | Contract and safety validator, no dependencies |
| [`tools/leakcheck.mjs`](tools/leakcheck.mjs) | Greps a finished entry for your project's own naming, no dependencies |
| [`tools/dedupe.mjs`](tools/dedupe.mjs) | Similarity scoring against the library, no dependencies |
| [`tools/index.mjs`](tools/index.mjs) | Regenerates `INDEX.md` |
| [`tools/build-skill.mjs`](tools/build-skill.mjs) | Regenerates the skill |

## Frequently asked

**Do I have to open source my demo?** No. Your repository stays exactly as private as it is now. Only the stripped, de-identified technique goes public.

**What if my technique is not proven?** Mark it `folklore` and file it anyway. A lot of real craft lives there. What gets you rejected is calling folklore `proven`, because someone will build on it and it will not hold.

**Can I bundle the model or texture I used?** Only with a licence that permits redistribution, declared in frontmatter. If you cannot name the licence, describe the technique and point at where to get an equivalent. A texture recipe with no texture is still a good entry.

**My agent says my technique already exists.** Then improve the existing entry. Add your numbers, add your failure modes, sharpen its headstart prompt. That is worth more than a fourth entry on soft shadows and it merges faster.

**Is this only for 3D?** No. `agent-craft`, `tooling`, `ui`, `audio`, `data-viz` and more are in the enum. Anywhere an agent produces output and the craft is not obvious, the technique transfers.

## Why not just publish a shared engine?

Because it would not survive contact with the contributors.

Entries come from projects on Babylon, three.js, r3f, Unity and raw WebGPU. An engine spanning those is either lowest-common-denominator maths with no bindings, or several parallel implementations rotting at different rates. Prose crosses stacks. Code does not.

Worse, it would kill contribution. Extracting prose is cheap and safe, which is why "paste one line" works. Porting your code into somebody else's architecture is a rewrite, and nobody does that twice.

What does work is the narrow middle: [`primitives/`](primitives/), pure functions that depend on nothing. Those are **earned, not submitted**. When two entries reference the same calculation it graduates there with tests. Anything needing a renderer, a scene graph or a device stays prose.

## Status

Early. The bones are in and the library is five entries deep.

Those four came out of running the flow against one real private codebase, which is also how the tooling got its first proper beating: the leak checker's first version produced 4,657 false positives and had to be rebuilt to match on identifier shape rather than a word blocklist. The contract grew two fields it was missing. That is what a dogfood run is for.

The loop is closed: extract from a real project, review, and the library recompiles itself into the skill that makes the next project better. If you have built something good with an agent recently, you are three minutes and one paste away from being the reason it fills up.

## Licence

MIT for repository content. Bundled assets carry their own licence, declared per entry. Anything unclear stays out.
