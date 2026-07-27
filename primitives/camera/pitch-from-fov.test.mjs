import { test } from 'node:test';
import assert from 'node:assert/strict';
import { pitchFromFov, topOfFrame, horizonUnreachable } from './pitch-from-fov.mjs';

const deg = d => (d * Math.PI) / 180;
const close = (a, b, tol = 1e-9) => Math.abs(a - b) < tol;

test('horizon centred means no pitch', () => {
  assert.ok(close(pitchFromFov(deg(52.8), 0.5), 0));
});

test('horizon at the top edge means looking fully down', () => {
  // Horizon at the top of the frame can only mean the camera is pitched down.
  assert.ok(close(pitchFromFov(deg(60), 0), deg(30)));
});

test('horizon at the bottom edge means looking fully up', () => {
  assert.ok(close(pitchFromFov(deg(60), 1), deg(-30)));
});

test('the horizon holds its frame position across fields of view', () => {
  // The whole point: same framing on a phone and a desktop without a per-device value.
  for (const fov of [deg(40), deg(52.8), deg(75), deg(100)]) {
    const pitch = pitchFromFov(fov, 0.35);
    // Fraction of the frame above the horizon should always be 0.35.
    const fraction = (fov / 2 - pitch) / fov;
    assert.ok(close(fraction, 0.35, 1e-12), `fov ${fov} gave ${fraction}`);
  }
});

test('reproduces the original defect: 41.3 pitch against 26.4 half field', () => {
  // The configuration that shipped. Sky was impossible by construction.
  const fovY = deg(52.8);
  const shipped = deg(41.3);
  assert.ok(close(topOfFrame(fovY, shipped), deg(-14.9), 1e-3));
  assert.ok(horizonUnreachable(fovY, shipped));
});

test('the two by-eye corrections could not have worked', () => {
  const fovY = deg(52.8);
  for (const multiplier of [0.88, 0.72]) {
    assert.ok(horizonUnreachable(fovY, deg(41.3) * multiplier),
      `multiplier ${multiplier} should still leave the horizon off screen`);
  }
});

test('the derived pitch is always reachable', () => {
  const fovY = deg(52.8);
  assert.equal(horizonUnreachable(fovY, pitchFromFov(fovY, 0.35)), false);
});

test('rejects nonsense input rather than returning a plausible number', () => {
  assert.throws(() => pitchFromFov(0, 0.5), RangeError);
  assert.throws(() => pitchFromFov(-1, 0.5), RangeError);
  assert.throws(() => pitchFromFov(deg(60), NaN), RangeError);
});
