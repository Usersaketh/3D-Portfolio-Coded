import type { FocusTarget } from '../state/workspaceState';

export interface Vec3 {
  x: number;
  y: number;
  z: number;
}

export interface CameraPose {
  position: Vec3;
  target: Vec3;
}

export interface ObjectBoundsInfo {
  center: Vec3;
  size: Vec3;
  /** Outward normal vector of the readable face / screen */
  faceNormal: Vec3;
  /** Width & height of the primary readable surface in world cm */
  surfaceWidth: number;
  surfaceHeight: number;
  /** Optional subtle upward/sideways viewing angle offset in radians */
  elevationOffsetRad?: number;
  azimuthOffsetRad?: number;
  /** How much of viewport (0-1) the surface should fill */
  fillRatio?: number;
}

export interface DeskBoundsConstraints {
  minZoomDistance: number;
  maxZoomDistance: number;
  minCameraY: number;
  maxCameraY: number;
  boundsMin: Vec3;
  boundsMax: Vec3;
}

export const DEFAULT_OVERVIEW_CONSTRAINTS: DeskBoundsConstraints = {
  minZoomDistance: 106,
  maxZoomDistance: 215,
  minCameraY: 42,
  maxCameraY: 120,
  boundsMin: { x: -24, y: 42, z: -12 },
  boundsMax: { x: 64, y: 120, z: 215 },
};

export function vec3Length(v: Vec3): number {
  return Math.hypot(v.x, v.y, v.z);
}

export function vec3Distance(a: Vec3, b: Vec3): number {
  return Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z);
}

export function vec3Normalize(v: Vec3): Vec3 {
  const len = vec3Length(v);
  if (len < 1e-8) return { x: 0, y: 0, z: 1 };
  return { x: v.x / len, y: v.y / len, z: v.z / len };
}

export function vec3Lerp(a: Vec3, b: Vec3, alpha: number): Vec3 {
  return {
    x: a.x + (b.x - a.x) * alpha,
    y: a.y + (b.y - a.y) * alpha,
    z: a.z + (b.z - a.z) * alpha,
  };
}

export function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, val));
}

/**
 * Computes an object-specific camera pose from the object's actual world bounds,
 * readable surface dimensions, face normal, and camera FOV + viewport aspect ratio.
 */
export function computeObjectFocusPose(
  info: ObjectBoundsInfo,
  fovDeg: number,
  aspect: number,
): CameraPose {
  const vFov = (fovDeg * Math.PI) / 180;
  const tanHalfV = Math.tan(vFov / 2);
  const safeAspect = Math.max(0.42, aspect);
  const tanHalfH = tanHalfV * safeAspect;
  const fill = info.fillRatio ?? 0.78;

  // Distance required so both surfaceHeight and surfaceWidth fit comfortably inside viewport
  const distForHeight = (info.surfaceHeight / 2) / (tanHalfV * fill);
  const distForWidth = (info.surfaceWidth / 2) / (tanHalfH * fill);
  const viewDist = Math.max(distForHeight, distForWidth);

  const n = vec3Normalize(info.faceNormal);

  // Apply gentle elevation/azimuth tweak around the face normal if requested
  const elev = info.elevationOffsetRad ?? 0;
  const azim = info.azimuthOffsetRad ?? 0;

  // Rotate normal horizontally by azim
  const cosA = Math.cos(azim);
  const sinA = Math.sin(azim);
  const rx = n.x * cosA + n.z * sinA;
  const rz = -n.x * sinA + n.z * cosA;
  const ry = n.y;

  // Tilt slightly upward by elev toward +Y while staying normalized
  const tilted = vec3Normalize({
    x: rx,
    y: ry + Math.sin(elev),
    z: rz,
  });

  const position: Vec3 = {
    x: info.center.x + tilted.x * viewDist,
    y: Math.max(8, info.center.y + tilted.y * viewDist),
    z: info.center.z + tilted.z * viewDist,
  };

  return {
    position,
    target: { ...info.center },
  };
}

export function getOverviewConstraints(aspect: number): DeskBoundsConstraints {
  if (aspect < 0.9) {
    return {
      minZoomDistance: 132,
      maxZoomDistance: 270,
      minCameraY: 42,
      maxCameraY: 132,
      boundsMin: { x: -45, y: 42, z: -12 },
      boundsMax: { x: 70, y: 132, z: 265 },
    };
  }
  return DEFAULT_OVERVIEW_CONSTRAINTS;
}

/**
 * Computes default overview pose tailored to desktop vs narrow mobile aspect ratios:
 * zoomed in closer and elevated so most of the side bed is ignored and the upper desk setup + devices fill the frame cleanly.
 */
export function computeOverviewPose(aspect: number): CameraPose {
  const isNarrow = aspect < 0.9;
  if (isNarrow) {
    return {
      position: { x: 0, y: 110, z: 212 },
      target: { x: 0, y: 10, z: -10 },
    };
  }
  return {
    position: { x: 0, y: 76, z: 146 },
    target: { x: 0, y: 10, z: -12 },
  };
}

/**
 * Computes pointer-directed zoom: moves camera along the ray toward the 3D surface
 * under the cursor (rather than always zooming straight to world origin), while
 * clamping distance, camera floor height, and preventing clipping through desk/objects.
 */
export function computePointerZoomStep(params: {
  cameraPos: Vec3;
  targetPos: Vec3;
  pointerHitPoint: Vec3;
  wheelDeltaY: number;
  constraints: DeskBoundsConstraints;
}): CameraPose {
  const { cameraPos, targetPos, pointerHitPoint, wheelDeltaY, constraints } = params;
  const zoomingIn = wheelDeltaY < 0;
  const currentDist = vec3Distance(cameraPos, targetPos);

  // Proportional step so zooming feels responsive far away and delicate up close
  const stepFraction = clamp(Math.abs(wheelDeltaY) * 0.0011, 0.04, 0.16);
  const desiredDist = zoomingIn
    ? currentDist * (1 - stepFraction)
    : currentDist * (1 + stepFraction);

  const clampedDist = clamp(
    desiredDist,
    constraints.minZoomDistance,
    constraints.maxZoomDistance,
  );

  // Shift target subtly toward pointer hit point when zooming in (clamped to desk without bed)
  const targetShiftAlpha = zoomingIn ? stepFraction * 0.42 : stepFraction * 0.25;
  const anchorGoal: Vec3 = zoomingIn
    ? {
        x: clamp(pointerHitPoint.x, -4, 16),
        y: clamp(pointerHitPoint.y, 4, 24),
        z: clamp(pointerHitPoint.z, -24, 20),
      }
    : { x: 2, y: 2, z: -6 };

  const nextTarget = vec3Lerp(targetPos, anchorGoal, targetShiftAlpha);

  // Direction from target to camera (preserve orbit angle while nudging toward pointer ray)
  const dirToCam = vec3Normalize({
    x: cameraPos.x - targetPos.x,
    y: cameraPos.y - targetPos.y,
    z: cameraPos.z - targetPos.z,
  });

  const rawPos: Vec3 = {
    x: clamp(
      nextTarget.x + dirToCam.x * clampedDist,
      constraints.boundsMin.x,
      constraints.boundsMax.x,
    ),
    y: clamp(
      nextTarget.y + dirToCam.y * clampedDist,
      constraints.minCameraY,
      constraints.maxCameraY,
    ),
    z: clamp(
      nextTarget.z + dirToCam.z * clampedDist,
      constraints.boundsMin.z,
      constraints.boundsMax.z,
    ),
  };

  return {
    position: rawPos,
    target: nextTarget,
  };
}

/**
 * Exponential frame-rate independent damping between two CameraPoses.
 */
export function dampCameraPose(
  current: CameraPose,
  goal: CameraPose,
  lambda: number,
  dt: number,
): { pose: CameraPose; settled: boolean } {
  const alpha = 1 - Math.exp(-lambda * Math.min(dt, 0.1));
  const nextPos = vec3Lerp(current.position, goal.position, alpha);
  const nextTarget = vec3Lerp(current.target, goal.target, alpha);

  const posErr = vec3Distance(nextPos, goal.position);
  const tgtErr = vec3Distance(nextTarget, goal.target);
  const settled = posErr < 0.04 && tgtErr < 0.04;

  return {
    pose: settled
      ? { position: { ...goal.position }, target: { ...goal.target } }
      : { position: nextPos, target: nextTarget },
    settled,
  };
}

export function getFocusLabel(target: FocusTarget): string {
  switch (target) {
    case 'monitor':
      return 'Monitor · Studio PC';
    case 'laptop':
      return 'Laptop · Projects';
    case 'tablet':
      return 'Tablet · Resume & Drive';
    case 'phone':
      return 'Phone · Contact';
    case 'notebook':
      return 'Notebook · Skills';
    case 'board':
      return 'Wall Board · Achievements';
    case 'poster':
      return 'Wall Posters · My Favourites';
    case 'shelf':
      return 'Wall Shelf · Books';
    case 'photoFrame':
      return 'Photo Frame · Studio Memory';
    case 'cpu':
      return 'Workstation Tower · System Info';
    case 'bin':
      return 'Trash Bin · Empty';
    case 'overview':
    default:
      return 'Workspace Overview';
  }
}
