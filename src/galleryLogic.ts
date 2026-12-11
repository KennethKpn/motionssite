export const R_OUTER = 18;
export const R_INNER = 12.2;
export const WALL_H = 6.2;

export const OUTER_SLOTS = 36;
export const INNER_SLOTS = 24;
export const STEP_ANGLE = (Math.PI * 2) / OUTER_SLOTS;

export const PRINT_W = 1.36;
export const PRINT_H = PRINT_W * (763 / 567);
export const PRINT_Y = 1.95;

export type WallSide = 'outer' | 'inner';

export interface CameraPose {
  th: number;
  r: number;
  yaw: number;
  y: number;
  pitch: number;
}

export interface CameraVectors {
  position: [number, number, number];
  tangent: [number, number, number];
  normal: [number, number, number];
  lookAt: [number, number, number];
}

export function clamp01(value: number): number {
  return value < 0 ? 0 : value > 1 ? 1 : value;
}

export function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

export function normalizeAngleDelta(fromAngle: number, toAngle: number): number {
  let diff = (toAngle - fromAngle) % (Math.PI * 2);
  if (diff > Math.PI) diff -= Math.PI * 2;
  if (diff < -Math.PI) diff += Math.PI * 2;
  return diff;
}

export function getWalkOffset(isPortraitSmall: boolean): number {
  return isPortraitSmall ? 0.14 + 0.9 * STEP_ANGLE : 0.14;
}

export function getWalkPose(th: number, isPortraitSmall: boolean): CameraPose {
  if (isPortraitSmall) {
    return {
      th,
      r: 15.4,
      yaw: -0.42,
      y: 1.9,
      pitch: -0.1,
    };
  }
  return {
    th,
    r: 15.6,
    yaw: -0.3,
    y: 1.92,
    pitch: -0.12,
  };
}

export function getFocusPose(
  wall: WallSide,
  th: number,
  isPortraitSmall: boolean
): CameraPose {
  const dist = isPortraitSmall ? 5.2 : 4.26;
  const yOffset = isPortraitSmall ? 1.05 : 0.52;
  if (wall === 'outer') {
    return {
      th,
      r: R_OUTER - dist,
      yaw: Math.PI / 2,
      y: PRINT_Y - yOffset,
      pitch: 0,
    };
  }
  return {
    th,
    r: R_INNER + dist,
    yaw: -Math.PI / 2,
    y: PRINT_Y - yOffset,
    pitch: 0,
  };
}

export function computeCameraVectors(pose: CameraPose): CameraVectors {
  const cosTh = Math.cos(pose.th);
  const sinTh = Math.sin(pose.th);

  const px = pose.r * cosTh;
  const py = pose.y;
  const pz = pose.r * sinTh;

  // Tangent points forward along decreasing th; center of ring stays on the left.
  const tx = sinTh;
  const tz = -cosTh;

  // Outward normal points away from ring center.
  const nx = cosTh;
  const nz = sinTh;

  const cosYaw = Math.cos(pose.yaw);
  const sinYaw = Math.sin(pose.yaw);

  const dx = cosYaw * tx + sinYaw * nx;
  const dz = cosYaw * tz + sinYaw * nz;

  return {
    position: [px, py, pz],
    tangent: [tx, 0, tz],
    normal: [nx, 0, nz],
    lookAt: [px + dx, py + pose.pitch, pz + dz],
  };
}

export function snapWalkTarget(
  currentTarget: number,
  walkOffset: number,
  direction: 1 | -1
): number {
  return (Math.round((currentTarget - walkOffset) / STEP_ANGLE) - direction) * STEP_ANGLE + walkOffset;
}

export function interpolateFocusPose(
  from: CameraPose,
  to: CameraPose,
  rawT: number
): CameraPose {
  const t = clamp01(rawT);
  const easeTh = 1 - Math.pow(1 - t, 4); // quartic ease-out
  const easeYaw = 1 - Math.pow(1 - t, 2); // quadratic ease-out
  const easePos = 1 - Math.pow(1 - t, 3); // cubic ease-out

  const thDelta = normalizeAngleDelta(from.th, to.th);
  const yawDelta = normalizeAngleDelta(from.yaw, to.yaw);

  return {
    th: from.th + thDelta * easeTh,
    yaw: from.yaw + yawDelta * easeYaw,
    r: lerp(from.r, to.r, easePos),
    y: lerp(from.y, to.y, easePos),
    pitch: lerp(from.pitch, to.pitch, easePos),
  };
}

export function findNearestOuterAngle(
  currentTh: number,
  projectIndex: number,
  totalProjects: number
): number {
  let bestTh = currentTh;
  let bestDist = Infinity;

  for (let s = 0; s < OUTER_SLOTS; s++) {
    if (s % totalProjects !== projectIndex) continue;
    const baseTh = s * STEP_ANGLE;
    const dist = Math.abs(normalizeAngleDelta(currentTh, baseTh));
    if (dist < bestDist) {
      bestDist = dist;
      bestTh = currentTh + normalizeAngleDelta(currentTh, baseTh);
    }
  }
  return bestTh;
}

export function shouldGalleryInterceptWheel(
  sectionTop: number,
  viewportHeight: number,
  isOverlayOpen: boolean,
  isFocused: boolean,
  deltaY: number,
  currentTargetTh: number,
  walkOffset: number
): boolean {
  if (isOverlayOpen) return false;
  // Section 2 must be essentially pinned in viewport
  if (Math.abs(sectionTop) > Math.max(24, viewportHeight * 0.14)) return false;

  // If focused on a painting, scrolling steps back instead of leaving the page abruptly
  if (isFocused) return true;

  // Allow user to scroll cleanly back UP into Section 1 Hero when at the entrance of the corridor
  const relativeAngleFromEntry = currentTargetTh - walkOffset;
  if (deltaY < 0 && relativeAngleFromEntry >= -0.08) {
    return false;
  }

  return true;
}
