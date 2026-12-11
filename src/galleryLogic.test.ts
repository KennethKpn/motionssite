import test from 'node:test';
import assert from 'node:assert/strict';
import {
  R_OUTER,
  R_INNER,
  STEP_ANGLE,
  getWalkOffset,
  getWalkPose,
  getFocusPose,
  computeCameraVectors,
  snapWalkTarget,
  interpolateFocusPose,
  normalizeAngleDelta,
  findNearestOuterAngle,
  shouldGalleryInterceptWheel,
} from './galleryLogic';

test('camera vectors follow corridor tangent at yaw 0 and outer wall at yaw +pi/2', () => {
  const walk = getWalkPose(0, false);
  const vec = computeCameraVectors({ ...walk, yaw: 0, pitch: 0 });
  assert.ok(Math.abs(vec.position[0] - 15.6) < 1e-6);
  assert.ok(Math.abs(vec.position[2]) < 1e-6);
  // At th = 0, tangent is (0, 0, -1)
  assert.ok(Math.abs(vec.lookAt[0] - 15.6) < 1e-6);
  assert.ok(Math.abs(vec.lookAt[2] - -1) < 1e-6);

  const outerFocus = getFocusPose('outer', 0, false);
  const outerVec = computeCameraVectors(outerFocus);
  // Facing outward along +X toward R = 18
  assert.ok(Math.abs(outerVec.position[0] - (R_OUTER - 4.26)) < 1e-6);
  assert.ok(outerVec.lookAt[0] > outerVec.position[0]);

  const innerFocus = getFocusPose('inner', 0, false);
  const innerVec = computeCameraVectors(innerFocus);
  // Facing inward toward R_INNER = 12.2
  assert.ok(Math.abs(innerVec.position[0] - (R_INNER + 4.26)) < 1e-6);
  assert.ok(innerVec.lookAt[0] < innerVec.position[0]);
});

test('focus interpolation applies quartic th, quadratic yaw, and cubic r/y/pitch easing', () => {
  const start = getWalkPose(0.2, false);
  const end = getFocusPose('outer', 0.2 + STEP_ANGLE * 2, false);
  const mid = interpolateFocusPose(start, end, 0.5);

  // Quartic ease-out at 0.5 is 1 - 0.5^4 = 0.9375 (leads strongly)
  // Quadratic ease-out at 0.5 is 1 - 0.5^2 = 0.75 (turn lags slightly relative to translation)
  const thRatio = (mid.th - start.th) / (end.th - start.th);
  const yawRatio = (mid.yaw - start.yaw) / (end.yaw - start.yaw);
  const rRatio = (mid.r - start.r) / (end.r - start.r);

  assert.ok(Math.abs(thRatio - 0.9375) < 1e-6);
  assert.ok(Math.abs(yawRatio - 0.75) < 1e-6);
  assert.ok(Math.abs(rRatio - 0.875) < 1e-6);
  assert.ok(thRatio > rRatio && rRatio > yawRatio);
});

test('shortest angular wrap avoids full 2pi rotation across 0 boundary', () => {
  const delta = normalizeAngleDelta(0.1, Math.PI * 2 - 0.1);
  assert.ok(Math.abs(delta - -0.2) < 1e-6);
});

test('walk target snaps cleanly to next and previous corridor slots', () => {
  const d = getWalkOffset(false);
  const next = snapWalkTarget(d, d, 1);
  const prev = snapWalkTarget(d, d, -1);
  assert.ok(Math.abs(next - (d - STEP_ANGLE)) < 1e-6);
  assert.ok(Math.abs(prev - (d + STEP_ANGLE)) < 1e-6);
});

test('findNearestOuterAngle locates closest copy of a project along the 36-slot outer wall', () => {
  const target = findNearestOuterAngle(0.15, 1, 9);
  assert.ok(Math.abs(target - STEP_ANGLE * 1) < 1e-6);

  const targetWrap = findNearestOuterAngle(Math.PI * 2 - 0.05, 0, 9);
  assert.ok(Math.abs(targetWrap - Math.PI * 2) < 1e-6);
});

test('gallery wheel interception hands control back up to Hero 1 when scrolling up at entrance', () => {
  const d = getWalkOffset(false);
  assert.equal(shouldGalleryInterceptWheel(0, 900, false, false, 40, d, d), true);
  assert.equal(shouldGalleryInterceptWheel(0, 900, false, false, -40, d, d), false);
  // Once deeper in corridor, scrolling up walks backward inside gallery
  assert.equal(shouldGalleryInterceptWheel(0, 900, false, false, -40, d - 0.6, d), true);
  // Scrolling when overlay open or outside section bounds is ignored
  assert.equal(shouldGalleryInterceptWheel(0, 900, true, false, 40, d, d), false);
  assert.equal(shouldGalleryInterceptWheel(400, 900, false, false, 40, d, d), false);
});
