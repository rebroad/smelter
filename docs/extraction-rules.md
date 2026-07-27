# Extraction rules

Where the line sits between the engine and the game. This is the document that decides whether smelter stays useful or turns into a pile of other people's project notes.

## The one test

> Would this help someone building a completely different thing in the same medium?

Run it on every sentence. Not on the entry, on the sentence. Most rejected pull requests pass the test at entry level and fail it line by line.

## The strip, worked

Same source project, same lesson, wrong side and right side of the line.

**Wrong:** "The Kraken boss arena needed three point lighting with a warm key at 4200K so the tentacles read against the dark water."

Names the project, the entity, and the art direction. Useless to anyone else.

**Right:** "Large enclosed interiors with a dark, low albedo floor lose silhouette definition fast. A warm key around 4200K at 40 degrees elevation, plus a cool rim at roughly a quarter of key intensity, keeps foreground geometry readable without lifting the floor. Below about 0.15 albedo the rim stops helping and you need a gradient backdrop instead."

Same lesson, transferable, and now it has numbers and a limit.

**Wrong:** "We used a state machine for the player: idle, run, jump, attack, hurt, dead."

That is the game. Everyone knows what a state machine is.

**Right:** "Animation state transitions driven off a single fixed timestep tick, with input sampled into a buffer and drained once per tick rather than read at event time, removed a class of dropped input at low frame rates. The buffer needs a two tick lifetime, one is too short and swallows fast taps."

The engine, with the failure it fixed and the number that matters.

**Wrong:** "The economy balance was tuned so common drops appear 60% of the time."

Pure game. There is no transferable version. Cut it entirely, do not try to rescue it.

## Take

- **Rendering and lighting**: setups, values, colour temperatures, exposure handling, tone mapping choices
- **Materials and shaders**: recipes, parameter ranges, what breaks at the extremes
- **Asset pipeline**: sourcing, formats, compression, texture budgets, LOD thresholds, draw call counts
- **Performance**: instancing, batching, culling, atlasing, and the budget that actually held on real hardware
- **Architecture that suits the medium**: loop structure, timestep handling, input abstraction, scene graph shape
- **Agent craft**: prompt shapes that produced good output, prompt shapes that produced slop, how the task was framed, where the model needed to be stopped
- **Tooling**: library choices with the tradeoff that drove them, inspection and debug harnesses, how you saw what was wrong
- **Numbers**: any measured value that a stranger would otherwise have to discover by trial

## Leave

- Story, characters, world, setting, tone, art direction
- Level design, encounter design, pacing
- Business rules, scoring, progression, economy, balance, difficulty
- Brand, IP, names, logos, voice
- Product entity names and internal jargon
- Anything you cannot restate without naming the project
- Any asset whose licence you cannot state

## De-identification

After writing, reread as a stranger. If you can tell what the source project was, strip harder.

Rename domain nouns to their generic shape:

| Project noun | Generic |
|---|---|
| Kraken boss arena | large enclosed interior |
| player dash ability | short high acceleration movement burst |
| loot rarity tiers | small ordered category set |
| Wingman companion AI | follower agent with pathing and target selection |

The generic version is usually more useful, because it tells the reader what class of problem they are looking at rather than what your thing was called.

### Identifiers leak just as hard

The mistake almost everyone makes is stripping the story and keeping the code names. A module name is internal IP. It reveals your structure, your domain model, and often your product, to anyone who reads the entry.

| Leaked | Generic |
|---|---|
| `nimbusTrackMath.js` | the track centreline module |
| `TIDE_GUARD` | a render-time height correction |
| `NimbusRally`, `nimbus-*`, `rallycat` | the project's own words, all variants, everywhere |
| `src/game/world/carve.ts` | the terrain carve step |
| `DEV-4127`, `feature/kraken-lighting` | do not reference tickets or branches at all |

**Code samples are where this leaks most.** An illustrative snippet must use names invented for the entry. If you are copying a function out of the source, stop and rewrite it from the idea instead. A snippet that carries the original names is a paste, not an explanation.

The full list of what counts, plus the mechanical sweep, is in [CONTRIBUTE.md](../CONTRIBUTE.md) under Rule one. `tools/leakcheck.mjs` automates the part that can be automated.

## Assets

Redistribution needs a licence that permits it. Three positions:

1. **You made it and you own it.** Ship it, declare the licence.
2. **Third party with a permissive licence.** Ship it, declare the licence, credit as required.
3. **Anything else.** Do not ship it. Describe the technique and point at where to get an equivalent, or say what characteristics an equivalent needs. A texture recipe with no texture is still a good entry.

Position three includes anything generated by a tool whose terms you have not read. If you do not know, treat it as position three.

## Granularity

One technique per entry. The signal that you have this wrong:

- Your title contains "and"
- Your title contains "learnings", "tips", "notes", or "setup"
- Your headstart prompt covers two unrelated problems

Split it. Small sharp entries get found by search and get reused. Omnibus entries get skimmed and forgotten.

## Improving beats adding

If an existing entry is near yours, edit it. Add your numbers, add your failure modes, sharpen its headstart prompt, tighten its limits. A good edit is a better contribution than a fourth entry on soft shadows, and it merges faster.

Duplicate detection is not a punishment. It is the mechanism that keeps this repository worth reading at entry two hundred.

## Honesty

Mark `maturity` accurately. `folklore` is a respectable label and a lot of real craft lives there. Stating folklore as `proven` poisons the well, because someone will build on it, it will not hold, and they will stop trusting the rest.

Do not invent numbers to make an entry look rigorous. An entry that says "we never measured this properly" is more useful than a fabricated figure, because the reader knows what to verify.
