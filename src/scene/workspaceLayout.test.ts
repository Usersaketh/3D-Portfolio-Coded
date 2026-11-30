import test from 'node:test';
import assert from 'node:assert/strict';
import {
  boxesOverlapXZ,
  DESK_DIMENSIONS,
  DESK_LAYOUT_FOOTPRINTS,
  DESK_MAT_BOUNDS,
  getRotatedAabb,
  SCREEN_SPECS,
} from './workspaceLayout';

test('all desk objects stay inside tabletop bounds with zero XZ overlaps', () => {
  const deskHalfW = DESK_DIMENSIONS.width / 2;
  const deskHalfD = DESK_DIMENSIONS.depth / 2;
  const aabbs = DESK_LAYOUT_FOOTPRINTS.map((fp) => ({
    fp,
    box: getRotatedAabb(fp),
  }));

  for (const { fp, box } of aabbs) {
    assert.ok(
      box.minX >= -deskHalfW + 1 && box.maxX <= deskHalfW - 1,
      `${fp.id} X bounds [${box.minX.toFixed(1)}, ${box.maxX.toFixed(1)}] exceed desk`,
    );
    assert.ok(
      box.minZ >= -deskHalfD + 1 && box.maxZ <= deskHalfD - 1,
      `${fp.id} Z bounds [${box.minZ.toFixed(1)}, ${box.maxZ.toFixed(1)}] exceed desk`,
    );
  }

  for (let i = 0; i < aabbs.length; i++) {
    for (let j = i + 1; j < aabbs.length; j++) {
      const a = aabbs[i];
      const b = aabbs[j];
      assert.equal(
        boxesOverlapXZ(a.box, b.box, 0.5),
        false,
        `Footprint overlap detected between ${a.fp.id} and ${b.fp.id}`,
      );
    }
  }
});

test('mat objects sit fully inside desk mat and non-mat objects avoid mat edge straddling', () => {
  const matBox = {
    minX: DESK_MAT_BOUNDS.x - DESK_MAT_BOUNDS.width / 2,
    maxX: DESK_MAT_BOUNDS.x + DESK_MAT_BOUNDS.width / 2,
    minZ: DESK_MAT_BOUNDS.z - DESK_MAT_BOUNDS.depth / 2,
    maxZ: DESK_MAT_BOUNDS.z + DESK_MAT_BOUNDS.depth / 2,
  };

  for (const fp of DESK_LAYOUT_FOOTPRINTS) {
    const box = getRotatedAabb(fp);
    if (fp.surface === 'mat') {
      assert.ok(
        box.minX >= matBox.minX + 1 &&
          box.maxX <= matBox.maxX - 1 &&
          box.minZ >= matBox.minZ + 1 &&
          box.maxZ <= matBox.maxZ - 1,
        `${fp.id} should sit cleanly inside desk mat`,
      );
    } else {
      assert.equal(
        boxesOverlapXZ(box, matBox, 0.2),
        false,
        `Desk-surface object ${fp.id} should not straddle desk mat edge`,
      );
    }
  }
});

test('CSS3D screen dimensions match world geometry dimensions accurately', () => {
  for (const spec of Object.values(SCREEN_SPECS)) {
    const computedW = spec.elWidthPx * spec.cssScale;
    const computedH = spec.elHeightPx * spec.cssScale;
    assert.ok(
      Math.abs(computedW - spec.worldWidthCm) < 0.01,
      `${spec.id} width mismatch: ${computedW} vs ${spec.worldWidthCm}`,
    );
    assert.ok(
      Math.abs(computedH - spec.worldHeightCm) < 0.01,
      `${spec.id} height mismatch: ${computedH} vs ${spec.worldHeightCm}`,
    );
  }
});
