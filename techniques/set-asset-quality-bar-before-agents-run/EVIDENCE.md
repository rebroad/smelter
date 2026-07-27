# Evidence

## Seed prompt

The bar itself is the artifact. This is the wording that landed, after an adjectives-only version failed to change anything.

```
Every model must be world class: sharply accurate and detailed, well textured,
well coloured, no slop. Primitive boxes with flat colour do not meet this,
however correct the geometry.

The reference implementation is the hero structure already in this repository:
PBR materials with albedo, normal and roughness maps at a stated world UV scale,
merged geometry, named fallbacks that are only ever fallbacks.

Source textures from ambientCG (CC0) so licensing never blocks completion.
```

## Environment

- **Tool**: Claude Code, across many sessions
- **Model**: unrecorded
- **Stack**: Babylon.js 6.49, Node 20
- **Hardware**: mobile render profile is the target, so all frame numbers are from that profile rather than desktop

## Output

Content briefed **after** the bar existed:

- Hero structure: **23,828 triangles, 6 draw calls**, full PBR maps, CC0 sourced.
- Building district: **14 archetypes, 5 map sets**, merged templates plus thin instances, **about 75 draw calls** for a whole district.

Content briefed **before** the bar existed, and unchanged since:

- Scattered-prop system: roughly **1,500 small meshes**, primitive geometry, flat colour. About **18 per cent** of the 8,305 meshes in the scene, while looking the worst of anything in it.
- Several other systems in the same state, all of them briefed earlier.

Whole scene at time of measurement: **8,305 meshes, 987 active**, frame median **20.6 ms** against a **16.7 ms** target, p95 **24.9 ms**, worst **33.4 ms**.

The comparison holds the engine, the project and the operator constant. The only variable is whether the standard existed when the work was briefed.

**Not verified**: this is one project, so it is a strong observation rather than a controlled result. No A/B was run, and no attempt was made to separate the effect of the standard from the effect of the operator getting better at briefing over the same period. The ordering claim is the confident part. The size of the effect is not.
