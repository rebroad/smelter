/**
 * Camera pitch derived from field of view, so the horizon holds its position in
 * the frame across every aspect ratio and device.
 *
 * From techniques/derive-camera-pitch-from-field-of-view.
 *
 * Pitch and field of view tuned as independent numbers will disagree the moment
 * either changes, and the symptom is reported as the camera pointing wrong. State
 * where the horizon should sit instead, and solve for pitch.
 *
 * @param {number} fovY vertical field of view, radians
 * @param {number} horizonFraction how far down the frame the horizon sits.
 *   0 puts it at the top edge, 0.5 centres it, 1 puts it at the bottom edge.
 * @returns {number} pitch in radians. Positive is nose down.
 */
export function pitchFromFov(fovY, horizonFraction) {
  if (!Number.isFinite(fovY) || fovY <= 0) throw new RangeError('fovY must be a positive number of radians');
  if (!Number.isFinite(horizonFraction)) throw new RangeError('horizonFraction must be a number');
  return (fovY / 2) * (1 - 2 * horizonFraction);
}

/**
 * Where the top edge of the frame points, relative to the horizon.
 *
 * The diagnostic that catches an impossible camera. A negative result means the
 * horizon is off the top of the frame and NO pitch value within this field of
 * view can recover it, so adjusting pitch is wasted effort.
 *
 * @param {number} fovY vertical field of view, radians
 * @param {number} pitchDown current pitch, radians, positive is nose down
 * @returns {number} radians above the horizon. Negative means sky is off screen.
 */
export function topOfFrame(fovY, pitchDown) {
  return fovY / 2 - pitchDown;
}

/** True when no pitch within this field of view can put the horizon on screen. */
export const horizonUnreachable = (fovY, pitchDown) => topOfFrame(fovY, pitchDown) < 0;
