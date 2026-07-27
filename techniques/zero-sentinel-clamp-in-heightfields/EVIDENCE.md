# Evidence

## Seed prompt

This came out of a diagnosis, not a generation, so the reproduction is the audit rather than a prompt. Run against the height query directly, with no renderer involved.

```
For each of three seeds:
  sample the base height function on a 64x64 grid over a 6000 unit square
  histogram the results at 0.01 resolution
  report any value holding more than 2% of samples
  for the top spike, sample the optional feature generators at those exact
    points and report how many of them return a non-zero contribution
```

## Environment

- **Tool**: Claude Code
- **Model**: unrecorded, the session predates anyone writing it down
- **Stack**: Babylon.js 6.49, fastnoise-lite 1.1, Node 20. The technique is engine agnostic, nothing here depends on the renderer.
- **Hardware**: not relevant, this is a correctness result and not a performance one

## Output

The histogram put **18 per cent of all samples at exactly 0.0**, on all three seeds. Sampling the optional feature generators at those points returned a contribution at **0 of 344** of them, which established that the spike was not the feature and was the combine step.

After changing the combine from `Math.max` to a weighted blend:

- Median sea depth **-18**, previously **-8**
- Deepest point **-63**, previously **-8**
- Open water fraction **0.48 to 0.81** across seeds, against a design target of **0.55**
- Land fraction **56 per cent**, previously **80 per cent**. The 24 point difference was ocean that other systems had been building on.

The strongest single indicator, before any of the above: the deepest water anywhere in a procedurally generated ocean was exactly the depth that one hand-written spawn clearing forced. Nothing procedural had ever dug below the waterline.

**Not verified**: whether the same shape appears in fields that never go negative. The reasoning says it cannot, since the sentinel would then sit at the true floor, but that was not tested.
