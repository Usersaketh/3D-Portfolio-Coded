import test from 'node:test';
import assert from 'node:assert/strict';
import {
  EXPERIENCE_MOBILE_BREAKPOINT_PX,
  buildExperienceUrl,
  isClassicOnlyDevice,
  isMobileViewport,
  resolveExperienceRoute,
} from './experienceRouter';

test('mobile breakpoint helper remains accurate for responsive checks', () => {
  assert.equal(EXPERIENCE_MOBILE_BREAKPOINT_PX, 768);
  assert.equal(isMobileViewport(390), true);
  assert.equal(isMobileViewport(767), true);
  assert.equal(isMobileViewport(768), false);
  assert.equal(isMobileViewport(1440), false);
});

test('isClassicOnlyDevice separates desktop browsers from phones and tablets', () => {
  // Desktop & laptop browsers stay 3D-capable
  assert.equal(
    isClassicOnlyDevice({
      width: 1920,
      height: 1080,
      hasCoarsePointer: false,
      maxTouchPoints: 0,
      userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)',
    }),
    false,
  );
  assert.equal(
    isClassicOnlyDevice({
      width: 1440,
      height: 900,
      hasCoarsePointer: false,
      maxTouchPoints: 0,
      userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)',
    }),
    false,
  );
  assert.equal(
    isClassicOnlyDevice({
      width: 1024,
      height: 768,
      hasCoarsePointer: false,
      maxTouchPoints: 0,
      userAgent: 'Mozilla/5.0 (X11; Linux x86_64)',
    }),
    false,
  );

  // Mobile phones stay Classic-only
  assert.equal(isClassicOnlyDevice({ width: 360, height: 800 }), true);
  assert.equal(isClassicOnlyDevice({ width: 390, height: 844 }), true);
  assert.equal(isClassicOnlyDevice({ width: 480, height: 900 }), true);

  // Portrait tablets & touch tablets stay Classic-only
  assert.equal(isClassicOnlyDevice({ width: 768, height: 1024 }), true);
  assert.equal(
    isClassicOnlyDevice({
      width: 1024,
      height: 768,
      hasCoarsePointer: true,
      maxTouchPoints: 5,
      userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)',
    }),
    true,
  );
  assert.equal(
    isClassicOnlyDevice({
      width: 1180,
      height: 820,
      userAgent: 'Mozilla/5.0 (iPad; CPU OS 17_0 like Mac OS X)',
    }),
    true,
  );
});

test('root path resolves to / on desktop and redirects to /classic on mobile/tablet', () => {
  assert.deepEqual(resolveExperienceRoute('/', false), {
    route: '/',
    shouldRedirectTo: null,
  });
  assert.deepEqual(resolveExperienceRoute('/', true), {
    route: '/classic',
    shouldRedirectTo: '/classic',
  });
});

test('/classic resolves cleanly on both desktop and mobile', () => {
  assert.deepEqual(resolveExperienceRoute('/classic', false), {
    route: '/classic',
    shouldRedirectTo: null,
  });
  assert.deepEqual(resolveExperienceRoute('/classic/', true), {
    route: '/classic',
    shouldRedirectTo: null,
  });
});

test('legacy /3d and unknown routes canonicalize to / on desktop and /classic on mobile', () => {
  assert.deepEqual(resolveExperienceRoute('/3d', false), {
    route: '/',
    shouldRedirectTo: '/',
  });
  assert.deepEqual(resolveExperienceRoute('/3d/', true), {
    route: '/classic',
    shouldRedirectTo: '/classic',
  });
  assert.deepEqual(resolveExperienceRoute('/unknown-page', false), {
    route: '/',
    shouldRedirectTo: '/',
  });
  assert.deepEqual(resolveExperienceRoute('/unknown-page', true), {
    route: '/classic',
    shouldRedirectTo: '/classic',
  });
});

test('buildExperienceUrl preserves query params and hashes cleanly', () => {
  assert.equal(
    buildExperienceUrl('/', '?autostart=1', ''),
    '/?autostart=1',
  );
  assert.equal(
    buildExperienceUrl('/classic', '', '#projects'),
    '/classic#projects',
  );
});
