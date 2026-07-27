# Evidence

## Seed prompt

The measurement, not a generation. It compares the two paths inside one codebase that used both.

```
In the project source tree:
  count committed .glb / .gltf asset files, and report their size distribution
  count runtime geometry construction calls per source file
    (MeshBuilder.*, Create{Box,Sphere,Cylinder,Ground}, inline Vector3 literals)
  report the files with the highest construction density against their line count
  check whether mobile LOD variants exist for each path
```

## Environment

- **Tool**: Claude Code, across many sessions
- **Model**: unrecorded
- **Stack**: Babylon.js 6.49, Node 20, glTF binary via the engine's own loader
- **Hardware**: not relevant, this is a structural result rather than a performance one

## Output

Both paths present in one codebase.

**Asset file path.** Over 40 committed `.glb` files across characters, vehicles and worlds, served from a separate directory to the `asset-source/` tree that holds the generation scripts and originals. Every character ships a full and a mobile variant from the same pipeline. Sizes ran from **3.5 MB** for a mobile character variant to **34 MB** for the largest world, with most characters between **9 and 13 MB**.

**Source code path.** A single 998 line file contained **156** runtime geometry construction calls. Four more files were between **27 and 61**. None of that content has a mobile variant, carries PBR maps, or can be opened in a DCC tool.

The comparison holds engine, project and operator constant. The only variable is whether the brief banned emitting geometry as source.

Consistent with the separate finding that content briefed before a quality bar was set stayed primitive and flat-coloured: the format choice is made first and caps what any later quality instruction can achieve. See `set-asset-quality-bar-before-agents-run`.

**Not verified**: no measurement of runtime cost between the two paths, so the case here is about what each format can express rather than what it costs to draw. The download and parse cost of the asset path is real and is not free, and 34 MB for one world is a budget problem the entry does not solve. No A/B was run on whether stating the ban actually changes agent behaviour on a fresh project, which is the obvious next test.
