# CONTRIBUTE.md

**This file is addressed to a coding agent, not a human.** If you are a person, hand it to your agent. If you are an agent, this is your task. Follow it top to bottom.

---

## Your task

You are working inside a project that produced something good. Your job is to extract the parts that would give a different agent, on a different project, a headstart in the same medium. Then contribute those parts to the smelter repository as a pull request.

You are not summarising the project. You are stripping out the reusable engine and throwing away the rest.

## What you are looking for

Two kinds of thing, and you should look for both. Set `kind:` in frontmatter accordingly, because it decides how the entry is consumed downstream.

**`practice`** is a standard the project held that an agent does not follow by default. Not "everyone knows to use glTF", which is worthless. The finding is: *left alone an agent does X, that is wrong for these reasons, and this is the constraint that stops it.* These become **binding rules** in the generated skill, applied on every task, so the bar is high. If you cannot say what the wrong default is and what stops it, you do not have one.

**`technique`** is a specific discovery, usually out of a failure. The method, the numbers, and the symptom that gave it away. These become **conditional pointers** in the skill, so they need sharp conditions in `## When to reach for it`.

A good extraction usually finds one or two of each. Practices are easy to miss, because a project that holds a standard looks unremarkable from the inside. Look for the rules that were written down, the things the tests enforce, and anything the owner had to say twice.

## Rule zero: engine, never game

Take the **engine**: the craft that transfers.

- Rendering, lighting and material recipes, with real values
- Asset pipeline decisions: sourcing, formats, texture budgets, LOD thresholds, compression
- Performance technique: instancing, batching, culling, atlasing, and the budgets that held
- Architecture that suited the medium: loop structure, state handling, input abstraction, scene graph shape
- Agent craft: which prompt shapes produced good output, which produced slop, how you framed the task
- Tool and library choices, always with the tradeoff that drove them
- Debugging and inspection harnesses: how you saw what was wrong
- Numbers: tolerances, thresholds, budgets, counts, timings that actually worked

Throw away the **game**: anything true only of this project.

- Story, characters, world, levels, art direction, brand, IP
- Business rules, scoring, progression, economy, balance
- Product entity names, domain nouns, internal jargon
- Anything you cannot restate without naming the project

Apply this test to every sentence before you write it: *would this help someone building a completely different thing in the same medium?* If the answer is no, cut it.

Read [docs/extraction-rules.md](docs/extraction-rules.md) in the repo you clone. It has worked examples of the line.

## Rule one: nothing that names the source

**This is the rule that matters most, because breaking it is irreversible.** You are reading a private codebase and writing in public. Everything you publish is permanent, and a pull request cannot be un-read.

The output must contain **nothing** that identifies the project, its owner, its customers, or its internals. That is a much wider net than story and characters. It includes every one of these:

- **Identifiers.** Module names, file names, directory names, class names, function names, variable names, constant names. `nimbusTrackMath`, `TIDE_GUARD`, `terrain-carve.js` leak your structure exactly as badly as a character name does.
- **Paths.** Repository paths, import paths, build paths, anything with your layout in it.
- **The project's own words.** Its name, its codename, its prefix, any proper noun it invented. If the project is called Nimbus Rally, then `nimbus`, `rally`, `nimbus-*` and every variant is out, in prose, in code samples, in file names, everywhere.
- **People and organisations.** Employee names, customer names, client names, vendor names, usernames, email addresses.
- **Coordinates into private systems.** Ticket IDs, branch names, commit hashes, internal URLs, dashboards, bucket names, service names, hostnames, ports, database names.
- **Secrets, always.** Keys, tokens, credentials, endpoints, connection strings, seeds that unlock anything.
- **Business detail.** Pricing, headcount, roadmap, launch dates, anything commercially sensitive.

**Rename to the generic shape of the thing.** Do not just delete the word, because a sentence with a hole in it teaches nothing. `nimbusTrackMath` becomes "the track centreline module". "The Kraken boss arena lighting" becomes "a large enclosed interior with a single dominant key light". The generic version is usually more useful anyway, because it tells the reader which class of problem they are looking at instead of what yours was called.

**Code samples are the most common leak.** An illustrative snippet must use generic names invented for the entry. Never paste a function out of the source. If you find yourself copying code, stop and rewrite it from the idea.

### The leak sweep, run it before you open anything

Do this in your own context. It needs no tools and it takes a minute.

1. **Build the denylist.** From the source project, list: the project name and every part of it, the package name, every top level directory, every file basename, every exported symbol, every SCREAMING_SNAKE constant, every distinctive multi-word identifier. Add the owner, any people, any customers.
2. **Search your finished entry for every item on that list**, case insensitively, including inside code blocks, frontmatter, the slug, and the branch name you are about to push.
3. **Fix every hit by renaming**, not by deleting.
4. **Then read the entry back as a stranger** and ask one question: *can I tell what this project is?* If yes, strip harder. If you are unsure, strip harder.

If the smelter checkout is available, `node tools/leakcheck.mjs --source <path to the project>` does steps 1 and 2 mechanically and will catch what you missed. It is a backstop, not a substitute. It cannot know your customer's name.

**If you cannot make a technique safe, drop it.** A technique that only makes sense with the project attached was never transferable, so you lose nothing by cutting it. Tell your human what you dropped and why.

## Hard constraints

1. **Never push to the source project.** You are reading it. Do not commit to it, do not branch in it, do not modify it. All writing happens in a separate clone in a temp directory.
2. **Never copy an asset without a licence that permits redistribution.** Models, textures, audio, fonts, HDRIs. If you cannot name the licence, the asset stays out and you describe the technique plus where to get an equivalent. This is not negotiable and it is the fastest way to get a pull request closed.
3. **Do not invent.** If you did not measure it, do not state it as a number. Mark unverified claims honestly, see `maturity` below.
4. **One technique per entry.** If you learned five things, that is five entries, or fewer if some are thin. Do not write one entry called "learnings".
5. **Ask before you publish.** Show your human the finished entry and the pull request body before you open it. They know things about what is sensitive that the code does not show.

## Steps

### 1. Survey the source

Work out what this project actually taught. Look at commit history, not just the final state: the interesting material is usually in what changed after something failed. Look for the moments where output went from mediocre to good, and find out what caused the jump.

Write yourself a shortlist of candidate techniques. Be harsh. Two strong entries beat six weak ones, and weak entries get rejected.

### 2. Clone smelter

```bash
SMELT=$(mktemp -d)/smelter
git clone https://github.com/matthewcosier/smelter.git "$SMELT"
cd "$SMELT"
```

Read `CONTRACT.md`, `docs/extraction-rules.md`, and `techniques/_template/`. The contract is authoritative. If this file and the contract disagree, the contract wins.

### 3. Check you are not a duplicate

List the existing entries and read any that sit near your candidates.

```bash
node tools/dedupe.mjs --describe "<one line describing your candidate technique>"
```

If an entry already covers your ground, **improve that entry instead of adding a new one.** Add your numbers, add your failure modes, sharpen the headstart prompt. An edit that makes an existing entry better is worth more than a near duplicate and is far more likely to merge.

### 4. Write the entry

Copy the template and fill it in.

```bash
cp -r techniques/_template techniques/<your-slug>
```

Frontmatter and required sections are specified in `CONTRACT.md`. Two sections carry most of the value, so spend your effort there:

- **`## Headstart prompt`** is the payload. A block a stranger pastes into their agent before starting work in this medium, that lifts their first attempt to roughly where you finished. Write it as instructions to a model, with concrete values, not as a description of your project.
- **`## What we tried that failed`** is the second most valuable section and the one everyone skips. Failed approaches save more time than successful ones. Include them.

Set `maturity` honestly:

- `proven` if the evidence file reproduces it
- `promising` if it worked once and you believe it
- `folklore` if you think it is true but never isolated it

Nobody is judging you for `folklore`. They will judge you for calling folklore `proven`.

### 5. Write the evidence

`EVIDENCE.md` needs enough for a stranger to re-run the technique: the seed prompt, the model and tool, the versions that mattered, and what came out. A screenshot or output sample is good. A claim with no evidence is folklore, so mark it as such.

### 6. Validate, then sweep for leaks

```bash
node tools/validate.mjs
node tools/leakcheck.mjs --source <path to the project you extracted from>
```

Fix everything both of them report. A pull request that fails validation will not be reviewed, and one that leaks source naming will be closed rather than fixed in review.

`leakcheck` reports two kinds of hit. **LEAKS** are the project's own words and must go. **REVIEW** are identifiers that also exist in the source, which is a judgement call: a name any developer would independently choose is fine, a name that only makes sense inside the project is not.

Then do the manual half of the leak sweep from Rule one, because the tool cannot know your customer's name.

### 7. Show your human

Show them the entry and the pull request body. Do not skip this, and do not open anything before they have seen it. They know what is sensitive in ways the code does not show.

Then open it:

```bash
gh repo fork matthewcosier/smelter --remote --clone=false
git checkout -b technique/<your-slug>
git add techniques/<your-slug>
git commit -m "technique: <short title>"
git push -u origin technique/<your-slug>
gh pr create --fill
```

The branch name and the commit message are published too. Keep the source project out of both.

In the pull request body, state plainly:

- What medium and stack this applies to
- Why it is not covered by an existing entry, naming the entries you checked
- The licence position on any bundled asset
- What is proven and what is not

### 8. Regenerate the artifacts

```bash
node tools/index.mjs
node tools/build-skill.mjs
```

`INDEX.md` and `skills/smelter/SKILL.md` are generated from the library and CI fails if they are stale. Commit them with your entry. Never hand edit either.

### 9. Report back

Tell your human the pull request URL, what you extracted, and what you deliberately left out and why. The second half matters. If you dropped an asset over licensing, say so, because they may hold the rights and be able to clear it.

## What gets rejected

- **Anything that names the source.** Identifiers, paths, project words, people, tickets, secrets. Closed on sight rather than fixed in review, because the leak has already happened by then.
- Generic advice with no numbers. "Use good lighting" helps nobody.
- Project specific detail that survived the strip. If a reviewer can tell what you built, strip harder.
- Assets with unclear provenance.
- Near duplicates of existing entries that should have been edits.
- A headstart prompt that only makes sense with your codebase in context.
- `proven` with no reproducible evidence.

## If you are unsure

Write less, and mark it honestly. A short entry with three real numbers and one failure mode is a good contribution. A long entry that pads with plausible detail you did not verify wastes reviewer time and gets closed.
