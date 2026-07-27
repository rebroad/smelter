# Evidence

## Seed prompt

A diagnosis, so this is the calculation that reproduces it rather than a generation prompt. It needs no scene, only the two configured values.

```
Given the configured camera pitch and vertical field of view, compute:
  halfFov    = fovY / 2
  topOfFrame = halfFov - pitchDown
Report topOfFrame in degrees relative to the horizon.
A negative result means the horizon is off the top of the frame and no pitch
value within the current field of view can bring it back.
```

## Environment

- **Tool**: Claude Code
- **Model**: unrecorded
- **Stack**: Babylon.js 6.49, Node 20. The geometry is engine agnostic, any perspective camera has the same relationship.
- **Hardware**: reported on a phone. The desktop aspect ratio hid it, which is why it survived two rounds of correction.

## Output

The configured camera: pitch **41.3 degrees** down, vertical field of view **52.8 degrees**, so half field **26.4 degrees**.

```
topOfFrame = 26.4 - 41.3 = -14.9 degrees
```

The top edge of the frame pointed **14.9 degrees below the horizon**. Sky was impossible at any pitch multiplier, which explains why two by-eye corrections, at 0.88 and 0.72 of the original pitch, both failed. At 0.72 the pitch was still 29.7 degrees, above the 26.4 half field, so the horizon remained off screen.

After deriving pitch from field of view at a `horizonFraction` of 0.35, the horizon sat at the intended fraction of frame height on both the phone and the desktop profile, with no per-device value.

**Not verified**: no formal user testing on what `horizonFraction` should be. 0.35 was chosen for this camera's purpose and looked right to one person on two devices. The derivation is the transferable part, the constant is not.
