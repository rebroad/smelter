# primitives

Small pure functions extracted from techniques. Zero dependencies, no engine, no renderer, no device.

## The line

A primitive lives here only if it touches nothing. Maths, curves, easing, budgets, colour, spatial logic. If it needs a scene graph, a GPU, a device or a library, it stays as prose in a technique entry and does not come here.

That line is not tidiness, it is the reason this folder can exist at all. Entries come from projects on Babylon, three.js, r3f, Unity and raw WebGPU. Prose crosses those. Code only crosses them when it depends on none of them.

## Graduation, not submission

**You cannot submit a primitive.** They are earned.

When two or more entries reference the same calculation, it graduates: a maintainer lifts it here with tests, and the entries link to it. Until then the technique explains the method and you type it yourself.

The reason is maintenance gravity. Prose that is 80 per cent right is still useful. Code that is 80 per cent right is a bug somebody ships. Every function here takes on tests, semver and a support burden forever, so it has to have proved demand first.

## Using them

Copy the file. They are single functions with no imports, deliberately, so vendoring one is less work than adding a dependency.

```js
import { pitchFromFov } from './primitives/camera/pitch-from-fov.mjs';

const pitch = pitchFromFov(degToRad(52.8), 0.35);
```

## Tests

```bash
node --test primitives/
```

Every primitive ships tests, including the cases that made it necessary. A primitive without a test that would have caught the original bug is not finished.
