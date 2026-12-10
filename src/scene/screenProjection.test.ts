import test from 'node:test';
import assert from 'node:assert/strict';
import { clampFloatingLabelPosition } from './screenProjection';

test('clampFloatingLabelPosition positions label below anchor and clamps safely within viewport', () => {
  const centered = clampFloatingLabelPosition({
    x: 720,
    y: 540,
    viewportWidth: 1440,
    viewportHeight: 900,
    offsetY: 16,
    halfLabelWidth: 122,
    labelHeight: 38,
    topSafePx: 68,
    bottomSafePx: 76,
    edgePaddingPx: 14,
  });
  assert.deepEqual(centered, { left: 720, top: 556 });

  const clampedLeftBottom = clampFloatingLabelPosition({
    x: 40,
    y: 880,
    viewportWidth: 1440,
    viewportHeight: 900,
    offsetY: 16,
    halfLabelWidth: 122,
    labelHeight: 38,
    topSafePx: 68,
    bottomSafePx: 76,
    edgePaddingPx: 14,
  });
  assert.deepEqual(clampedLeftBottom, { left: 136, top: 786 });

  const clampedRightTop = clampFloatingLabelPosition({
    x: 1420,
    y: 20,
    viewportWidth: 1440,
    viewportHeight: 900,
    offsetY: 16,
    halfLabelWidth: 122,
    labelHeight: 38,
    topSafePx: 68,
    bottomSafePx: 76,
    edgePaddingPx: 14,
  });
  assert.deepEqual(clampedRightTop, { left: 1304, top: 68 });
});
