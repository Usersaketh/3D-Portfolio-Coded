export type ExperienceRoute = '/' | '/classic';

export const EXPERIENCE_MOBILE_BREAKPOINT_PX = 768;
export const EXPERIENCE_TABLET_MAX_WIDTH_PX = 1366;

export interface DeviceViewportEnv {
  width: number;
  height?: number;
  hasCoarsePointer?: boolean;
  maxTouchPoints?: number;
  userAgent?: string;
}

const MOBILE_OR_TABLET_UA_RE =
  /iPad|Android|Tablet|PlayBook|Silk|Kindle|iPhone|iPod|Mobile|Opera Mini|IEMobile/i;

export function isMobileViewport(width: number): boolean {
  return width < EXPERIENCE_MOBILE_BREAKPOINT_PX;
}

/**
 * Classifies whether the current device/viewport must use Classic-only mode.
 * 3D studio is reserved for desktop/laptop browsers (Windows / macOS / Linux desktop).
 * Mobile phones (< 768px), portrait tablets (e.g. 768x1024), and touch-first tablets
 * (iPadOS / Android tablets even in landscape) always stay Classic-only.
 */
export function isClassicOnlyDevice(env: DeviceViewportEnv): boolean {
  const width = Math.max(0, env.width);
  const height = Math.max(0, env.height ?? 0);

  if (isMobileViewport(width)) {
    return true;
  }

  if (env.userAgent && MOBILE_OR_TABLET_UA_RE.test(env.userAgent)) {
    return true;
  }

  // Portrait tablet viewports (e.g., 768x1024, 820x1180)
  if (height > width && width <= 960) {
    return true;
  }

  // Touch-primary tablets (including iPadOS desktop-mode UA with coarse pointer & touch points)
  if (
    env.hasCoarsePointer &&
    (env.maxTouchPoints ?? 0) > 0 &&
    width <= EXPERIENCE_TABLET_MAX_WIDTH_PX
  ) {
    return true;
  }

  return false;
}

export function normalizeExperiencePathname(pathname: string): string {
  if (!pathname || pathname === '/') return '/';
  const trimmed = pathname.replace(/\/+$/, '');
  return trimmed.toLowerCase() || '/';
}

export interface RouteResolution {
  route: ExperienceRoute;
  shouldRedirectTo: ExperienceRoute | null;
}

/**
 * Resolves the active experience route for a given URL pathname and device class:
 * - On mobile & tablet, Classic is strictly enforced (`/classic`), never initializing 3D.
 * - On desktop, `/` is the primary 3D workspace experience and `/classic` opens Classic.
 * - Legacy `/3d` or unknown paths canonicalize cleanly back to the device's primary route.
 */
export function resolveExperienceRoute(
  pathname: string,
  isClassicOnly = false,
): RouteResolution {
  const normalized = normalizeExperiencePathname(pathname);

  if (isClassicOnly) {
    return {
      route: '/classic',
      shouldRedirectTo: normalized === '/classic' ? null : '/classic',
    };
  }

  if (normalized === '/classic') {
    return {
      route: '/classic',
      shouldRedirectTo: null,
    };
  }

  if (normalized === '/') {
    return {
      route: '/',
      shouldRedirectTo: null,
    };
  }

  return {
    route: '/',
    shouldRedirectTo: '/',
  };
}

export function buildExperienceUrl(
  route: ExperienceRoute,
  search = '',
  hash = '',
): string {
  const safeSearch =
    search && search.startsWith('?') ? search : search ? `?${search}` : '';
  const safeHash =
    hash && hash.startsWith('#') ? hash : hash ? `#${hash}` : '';
  return `${route}${safeSearch}${safeHash}`;
}
