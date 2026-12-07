export interface DeskRectFootprint {
  id: string;
  x: number;
  z: number;
  halfW: number;
  halfD: number;
  rotY?: number;
  surface: 'desk' | 'mat';
}

export interface ScreenSpec {
  id: 'monitor' | 'laptop' | 'tablet' | 'phone';
  elWidthPx: number;
  elHeightPx: number;
  cssScale: number;
  worldWidthCm: number;
  worldHeightCm: number;
  cornerRadiusCm: number;
}

export const DESK_DIMENSIONS = {
  width: 186,
  depth: 92,
  thickness: 4.4,
  cornerRadius: 5.5,
  surfaceY: 0,
};

export const DESK_MAT_BOUNDS = {
  x: 3,
  z: 11,
  width: 62,
  depth: 34,
  thickness: 0.36,
  cornerRadius: 3.4,
};

export const SCREEN_SPECS: Record<ScreenSpec['id'], ScreenSpec> = {
  monitor: {
    id: 'monitor',
    elWidthPx: 1800,
    elHeightPx: 820,
    cssScale: 0.034,
    worldWidthCm: 61.2,
    worldHeightCm: 27.88,
    cornerRadiusCm: 0.32,
  },
  laptop: {
    id: 'laptop',
    elWidthPx: 1272,
    elHeightPx: 792,
    cssScale: 0.025,
    worldWidthCm: 31.8,
    worldHeightCm: 19.8,
    cornerRadiusCm: 0.6,
  },
  tablet: {
    id: 'tablet',
    elWidthPx: 1280,
    elHeightPx: 800,
    cssScale: 0.0185,
    worldWidthCm: 23.68,
    worldHeightCm: 14.8,
    cornerRadiusCm: 0.44,
  },
  phone: {
    id: 'phone',
    elWidthPx: 560,
    elHeightPx: 1168,
    cssScale: 0.0126,
    worldWidthCm: 7.056,
    worldHeightCm: 14.7168,
    cornerRadiusCm: 0.7,
  },
};

export const DESK_LAYOUT_FOOTPRINTS: DeskRectFootprint[] = [
  // Asymmetric creative atelier zoning (varied depths, elevations & inward focus angles)
  { id: 'lamp', x: -75.2, z: -15.5, halfW: 5.2, halfD: 5.2, surface: 'desk' },
  { id: 'laptopAdapter', x: -60.5, z: -32.5, halfW: 3.8, halfD: 2.0, rotY: 0.25, surface: 'desk' },
  { id: 'laptop', x: -49.5, z: -9.5, halfW: 16.5, halfD: 11.4, rotY: 0.36, surface: 'desk' },
  { id: 'switchboard', x: 2.5, z: -39.5, halfW: 9.8, halfD: 2.8, surface: 'desk' },
  { id: 'monitor', x: 2.5, z: -27, halfW: 31.0, halfD: 8.2, surface: 'desk' },
  { id: 'tablet', x: 48.5, z: -14, halfW: 12.6, halfD: 7.5, rotY: -0.30, surface: 'desk' },
  { id: 'cpu', x: 77, z: -19, halfW: 9.6, halfD: 17.2, rotY: -0.18, surface: 'desk' },

  // Mid-ground working zone & prominently visible collectibles
  { id: 'keyboard', x: -4, z: 10, halfW: 16.2, halfD: 6.8, rotY: 0.03, surface: 'mat' },
  { id: 'mouse', x: 20.5, z: 11.5, halfW: 3.9, halfD: 6.1, rotY: -0.09, surface: 'mat' },
  { id: 'phone', x: 58.5, z: 15.5, halfW: 4.2, halfD: 4.5, rotY: -0.34, surface: 'desk' },
  { id: 'headphones', x: 79.0, z: 24.5, halfW: 6.5, halfD: 7.5, rotY: -0.52, surface: 'desk' },

  // Foreground tactile stationery, collectibles & coffee ritual
  { id: 'photoFrame', x: -77.5, z: 3.5, halfW: 5.2, halfD: 3.4, rotY: 0.48, surface: 'desk' },
  { id: 'companion', x: -80.5, z: 22.5, halfW: 5.6, halfD: 5.6, rotY: 0.56, surface: 'desk' },
  { id: 'notebook', x: -51, z: 26, halfW: 18.5, halfD: 10.9, rotY: 0.16, surface: 'desk' },
  { id: 'mug', x: 41, z: 29.5, halfW: 4.3, halfD: 4.3, rotY: -0.24, surface: 'desk' },
  { id: 'cactus', x: 60.5, z: 34.5, halfW: 4.2, halfD: 4.2, surface: 'desk' },
];

export function getRotatedAabb(fp: DeskRectFootprint): {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
} {
  const angle = Math.abs(fp.rotY ?? 0);
  const c = Math.cos(angle);
  const s = Math.sin(angle);
  const hx = fp.halfW * c + fp.halfD * s;
  const hz = fp.halfW * s + fp.halfD * c;
  return {
    minX: fp.x - hx,
    maxX: fp.x + hx,
    minZ: fp.z - hz,
    maxZ: fp.z + hz,
  };
}

export function boxesOverlapXZ(
  a: { minX: number; maxX: number; minZ: number; maxZ: number },
  b: { minX: number; maxX: number; minZ: number; maxZ: number },
  margin = 0,
): boolean {
  return (
    a.minX < b.maxX + margin &&
    a.maxX > b.minX - margin &&
    a.minZ < b.maxZ + margin &&
    a.maxZ > b.minZ - margin
  );
}
