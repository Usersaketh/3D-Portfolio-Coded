export interface ScreenProjectionPoint {
  x: number;
  y: number;
  visible: boolean;
}

export interface ClampedLabelCoords {
  left: number;
  top: number;
}

export interface ClampLabelParams {
  x: number;
  y: number;
  viewportWidth: number;
  viewportHeight: number;
  offsetY?: number;
  halfLabelWidth?: number;
  labelHeight?: number;
  topSafePx?: number;
  bottomSafePx?: number;
  edgePaddingPx?: number;
}

/**
 * Clamps a 3D-projected floating object caption directly below the projected
 * object anchor while ensuring it never clips past viewport edges or HUD bars.
 */
export function clampFloatingLabelPosition({
  x,
  y,
  viewportWidth,
  viewportHeight,
  offsetY = 14,
  halfLabelWidth = 115,
  labelHeight = 36,
  topSafePx = 64,
  bottomSafePx = 20,
  edgePaddingPx = 12,
}: ClampLabelParams): ClampedLabelCoords {
  const safeHalfW = Math.min(halfLabelWidth, Math.max(40, viewportWidth / 2 - edgePaddingPx));
  const minLeft = safeHalfW + edgePaddingPx;
  const maxLeft = Math.max(minLeft, viewportWidth - safeHalfW - edgePaddingPx);

  const minTop = topSafePx;
  const maxTop = Math.max(minTop, viewportHeight - bottomSafePx - labelHeight);

  return {
    left: Math.round(Math.min(Math.max(x, minLeft), maxLeft)),
    top: Math.round(Math.min(Math.max(y + offsetY, minTop), maxTop)),
  };
}
