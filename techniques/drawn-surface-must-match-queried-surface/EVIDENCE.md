# Evidence

## Seed prompt

A diagnosis rather than a generation, so this is the audit that reproduces it. It is now a permanent test.

```
For each of three seeds, over a 6000 unit square:
  sample the authoritative height query on a grid
  sample the finished render mesh at the same world positions
  report every point where they differ by more than 0.01, with both values
  report the worst gap, and the fraction of land points affected
  separately, report the fraction of the world below the waterline that is
    drawn above it
```

## Environment

- **Tool**: Claude Code
- **Model**: unrecorded
- **Stack**: Babylon.js 6.49, Node 20. The technique is engine agnostic. Any setup where a query is authoritative and the mesh is built separately can hit this.
- **Hardware**: not relevant, this is a correctness result

## Output

Before the fix, on each of three seeds:

- Drawn and queried disagreed by the full guard offset of **2.4 units** on **1.7 to 2.5 per cent** of land points.
- Separately and much worse, **18 per cent of the world** sat below the waterline and was drawn 2.4 units above it, so it presented as dry land to everything that reads the query. Placement systems built on it.
- Land measured **80 per cent** of the world against a true **56 per cent**. The difference was paved ocean.

The reproducible visual: a character standing where the query returned **0.08**, on a tile drawn at **2.40**. Her head at **2.32** finished below the drawn dirt. Roughly **90,000 vertices**, lit and in frustum, invisible. Hiding the terrain tiles made her appear immediately, which confirmed the cause in one step.

After changing the guard so it can no longer raise drawn ground: **0 of 5,686** sampled land points disagreed, on each of three seeds. Worst gap **0**.

**Not verified**: the guard was originally added to stop a shoreline flicker, and the flicker did not return once the underlying coplanar surface was removed for other reasons. Whether the guard would still be needed on a world that legitimately has ground at exactly the water plane was not tested, because that case no longer exists here.
