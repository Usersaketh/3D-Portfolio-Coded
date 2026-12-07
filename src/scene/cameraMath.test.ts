import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeObjectFocusPose,
  computeOverviewPose,
  computePointerZoomStep,
  dampCameraPose,
  DEFAULT_OVERVIEW_CONSTRAINTS,
  getFocusLabel,
  vec3Distance,
} from './cameraMath';

test('object-specific focus calculates tighter distance for phone than laptop', () => {
  const laptopPose = computeObjectFocusPose(
    {
      center: { x: -26, y: 12, z: 2 },
      size: { x: 32, y: 20, z: 22 },
      faceNormal: { x: 0.3, y: 0.2, z: 0.93 },
      surfaceWidth: 30,
      surfaceHeight: 19,
      fillRatio: 0.78,
    },
    42,
    16 / 10,
  );

  const phonePose = computeObjectFocusPose(
    {
      center: { x: 18, y: 9, z: 22 },
      size: { x: 8, y: 16, z: 6 },
      faceNormal: { x: -0.25, y: 0.45, z: 0.85 },
      surfaceWidth: 7.4,
      surfaceHeight: 15,
      fillRatio: 0.76,
    },
    42,
    16 / 10,
  );

  const laptopDist = vec3Distance(laptopPose.position, laptopPose.target);
  const phoneDist = vec3Distance(phonePose.position, phonePose.target);
  assert.ok(phoneDist < laptopDist, `Expected phone (${phoneDist}) closer than laptop (${laptopDist})`);
  assert.ok(laptopPose.position.y >= 8, 'Camera should stay above desk surface');
  assert.ok(phonePose.position.y >= 8, 'Phone focus camera should stay above desk surface');
});

test('pointer-directed zoom moves target toward hovered surface and respects zoom clamps', () => {
  const overview = computeOverviewPose(16 / 10);
  const zoomedIn = computePointerZoomStep({
    cameraPos: overview.position,
    targetPos: overview.target,
    pointerHitPoint: { x: -28, y: 6, z: 12 },
    wheelDeltaY: -120,
    constraints: DEFAULT_OVERVIEW_CONSTRAINTS,
  });

  // Target should shift toward pointerHitPoint (-28, 6, 12) instead of staying at (0, 10, -6)
  assert.ok(zoomedIn.target.x < overview.target.x);
  assert.ok(zoomedIn.target.z > overview.target.z);

  // Repeated zoom out must never exceed maxZoomDistance
  let pose = overview;
  for (let i = 0; i < 40; i++) {
    pose = computePointerZoomStep({
      cameraPos: pose.position,
      targetPos: pose.target,
      pointerHitPoint: { x: 0, y: 0, z: 0 },
      wheelDeltaY: 200,
      constraints: DEFAULT_OVERVIEW_CONSTRAINTS,
    });
  }
  const distOut = vec3Distance(pose.position, pose.target);
  assert.ok(
    distOut <= DEFAULT_OVERVIEW_CONSTRAINTS.maxZoomDistance + 1,
    `Expected distOut (${distOut}) <= maxZoomDistance`,
  );
  assert.ok(pose.position.y >= DEFAULT_OVERVIEW_CONSTRAINTS.minCameraY);

  // Repeated zoom in must never clip below minZoomDistance or desk Y
  pose = overview;
  for (let i = 0; i < 40; i++) {
    pose = computePointerZoomStep({
      cameraPos: pose.position,
      targetPos: pose.target,
      pointerHitPoint: { x: 10, y: 0, z: 10 },
      wheelDeltaY: -200,
      constraints: DEFAULT_OVERVIEW_CONSTRAINTS,
    });
  }
  const distIn = vec3Distance(pose.position, pose.target);
  assert.ok(
    distIn >= DEFAULT_OVERVIEW_CONSTRAINTS.minZoomDistance - 1,
    `Expected distIn (${distIn}) >= minZoomDistance`,
  );
  assert.ok(pose.position.y >= DEFAULT_OVERVIEW_CONSTRAINTS.minCameraY);
});

test('dampCameraPose converges smoothly and marks settled near target', () => {
  let current: { position: { x: number; y: number; z: number }; target: { x: number; y: number; z: number } } = {
    position: { x: 0, y: 66, z: 98 },
    target: { x: 0, y: 10, z: -6 },
  };
  const goal = {
    position: { x: -16, y: 24, z: 32 },
    target: { x: -26, y: 11, z: 2 },
  };
  let settled = false;
  for (let i = 0; i < 120; i++) {
    const res = dampCameraPose(current, goal, 7.5, 0.016);
    current = res.pose;
    settled = res.settled;
    if (settled) break;
  }
  assert.equal(settled, true);
  assert.equal(current.position.x, goal.position.x);
});

test('focus labels include workstation cpu, empty trash bin, wall shelf books, and my favourites posters', () => {
  assert.equal(getFocusLabel('cpu'), 'Workstation Tower · System Info');
  assert.equal(getFocusLabel('bin'), 'Trash Bin · Empty');
  assert.equal(getFocusLabel('shelf'), 'Wall Shelf · Books');
  assert.equal(getFocusLabel('poster'), 'Wall Posters · My Favourites');
});

test('overview pose zooms closer and elevated to focus desk over bed', () => {
  const overview = computeOverviewPose(16 / 10);
  const overviewDist = vec3Distance(overview.position, overview.target);
  assert.ok(
    overviewDist >= 140 && overviewDist <= 185,
    `Expected tighter elevated overview distance in [140..185], got ${overviewDist}`,
  );
  assert.ok(
    overview.position.y >= 65 && overview.target.x >= 0,
    `Expected camera elevated and centered away from bed, got y=${overview.position.y}, targetX=${overview.target.x}`,
  );
  assert.ok(
    DEFAULT_OVERVIEW_CONSTRAINTS.minZoomDistance >= 100,
    `Expected minZoomDistance >= 100 to prevent desk clipping, got ${DEFAULT_OVERVIEW_CONSTRAINTS.minZoomDistance}`,
  );
});
