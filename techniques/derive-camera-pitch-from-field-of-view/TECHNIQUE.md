---
id: derive-camera-pitch-from-field-of-view
title: Derive camera pitch from field of view so the horizon holds on every device
kind: technique
medium: 3d-web
tags: [camera, framing, mobile, third-person]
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

Fixes a chase camera that shows too much ground and not enough sky, permanently, on the devices where it matters. Pitch and field of view are usually tuned as independent numbers, so a value that frames well on a desktop aspect ratio can put the horizon off the top of the frame on a phone.

Deriving one from the other makes the framing hold everywhere, and turns an endless tuning loop into a single constant.

## When to reach for it

Any third person or chase camera that has to run across aspect ratios and fields of view, which in practice means anything with a mobile target. Reach for it as soon as you have adjusted a pitch by eye more than once.

Not needed for a fixed-platform camera at one known aspect ratio, where a hand-set pitch is simpler and fine.

## The technique

Stop expressing the camera as "pitched down N degrees". Express it as **where the horizon sits in the frame**, and solve for pitch.

```js
// horizonFraction: how far down the frame the horizon should sit.
// 0.5 puts it centre, 0.35 gives a slightly high horizon with more ground.
const halfFov = fovY / 2;
const pitch = halfFov * (1 - 2 * horizonFraction);
```

Pick `horizonFraction` from what the camera is for, then never touch pitch again. It follows the field of view automatically, on every device.

The diagnostic that finds this class of bug: **compute where the top of the frame is pointing**, not where the camera is pointing.

```
topOfFrame = horizonAngle - pitchDown + halfFov
```

If that is negative, the sky is off screen and no amount of pitch tuning within the current field of view can recover it. The framing is impossible by construction, and you are looking at a relationship bug, not a value bug.

The general rule this is an instance of: **when two numbers have to agree, compute one from the other.** Two independently tuned values that must stay in a relationship will drift apart the moment anything changes, and the symptom will be reported as one of them being wrong.

## Numbers that mattered

| What | Value |
|---|---|
| Pitch, hand tuned | 41.3 degrees down |
| Half field of view | 26.4 degrees |
| Resulting top of frame | **14.9 degrees below the horizon** |
| Eyeball corrections attempted before diagnosis | 2, at 0.88 and 0.72 of the original |
| Sky visible at any of those values | none, by construction |

41.3 against 26.4 is the whole bug. The camera could not see the horizon at any pitch multiplier, because 26.4 degrees of half-field cannot reach up past 41.3 degrees of pitch.

## What we tried that failed

- **Shallowing the pitch by eye, twice.** Multipliers of 0.88 then 0.72. Neither could work, because both left pitch greater than the half field of view. Two failed attempts at the same kind of fix is the signal to stop adjusting and start computing.
- **Taking the bug report literally.** It arrived as "the camera is weirdly pointed at the ground", which describes pitch and points straight at the wrong variable. The reporter described the symptom accurately and the cause was the relationship between two values, only one of which they mentioned.

## Headstart prompt

```
You are setting up a third person or chase camera that must work across aspect
ratios and field of view values, including phones.

Do not tune pitch and field of view as independent numbers. Express the framing
requirement instead, and derive pitch from it:

  halfFov = fovY / 2
  pitch   = halfFov * (1 - 2 * horizonFraction)

where horizonFraction is how far down the frame the horizon should sit. Choose
that value from what the camera is for, then never hand tune pitch again.

Diagnostic before you adjust anything: compute where the TOP of the frame points.

  topOfFrame = horizonAngle - pitchDown + halfFov

If it is negative, sky is off screen by construction and no pitch value within the
current field of view can recover it. That is a relationship bug, not a value bug.

If you have adjusted a value by eye twice and it is still wrong, stop adjusting.
Two numbers that must agree should have one computed from the other.
```
