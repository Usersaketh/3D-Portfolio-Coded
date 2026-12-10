import test from 'node:test';
import assert from 'node:assert/strict';
import { PORTFOLIO_DATA } from '../../data/portfolio';
import {
  CLASSIC_SECTION_ORDER,
  DOCUMENT_PDF_URLS,
  FEATURED_PROJECT_LIMIT,
  buildContactMailtoUrl,
  computeClassicScrollTargetTop,
  filterClassicProjects,
  parseClassicSectionId,
  resolveActiveClassicSection,
  resolveInitialClassicHash,
  resolveInitialClassicTheme,
  selectVisibleClassicProjects,
  shouldShowDarkModePrompt,
  shouldShowDesktop3DOverlay,
  validateContactDraft,
} from './classicUtils';

test('filterClassicProjects returns all projects for All and scopes by category', () => {
  const all = filterClassicProjects(PORTFOLIO_DATA.projects, 'All');
  assert.equal(all.length, PORTFOLIO_DATA.projects.length);

  const ai = filterClassicProjects(PORTFOLIO_DATA.projects, 'AI & Agents');
  assert.ok(ai.length > 0);
  assert.ok(ai.every((p) => p.category === 'AI & Agents'));

  const fullStack = filterClassicProjects(PORTFOLIO_DATA.projects, 'Full-Stack');
  assert.ok(fullStack.length > 0);
  assert.ok(fullStack.every((p) => p.category === 'Full-Stack'));
});

test('selectVisibleClassicProjects shows 6 featured projects initially and expands cleanly', () => {
  assert.equal(FEATURED_PROJECT_LIMIT, 6);
  const collapsed = selectVisibleClassicProjects(PORTFOLIO_DATA.projects, 'All', false);
  assert.equal(collapsed.projects.length, FEATURED_PROJECT_LIMIT);
  assert.equal(collapsed.totalMatching, PORTFOLIO_DATA.projects.length);
  assert.equal(collapsed.hiddenCount, PORTFOLIO_DATA.projects.length - FEATURED_PROJECT_LIMIT);
  assert.equal(collapsed.canExpand, true);

  const expanded = selectVisibleClassicProjects(PORTFOLIO_DATA.projects, 'All', true);
  assert.equal(expanded.projects.length, PORTFOLIO_DATA.projects.length);
  assert.equal(expanded.hiddenCount, 0);
  assert.equal(expanded.canExpand, true);

  const filtered = selectVisibleClassicProjects(PORTFOLIO_DATA.projects, 'AI & Agents', false);
  assert.ok(filtered.projects.length <= FEATURED_PROJECT_LIMIT);
  assert.equal(filtered.hiddenCount, 0);
  assert.equal(filtered.canExpand, false);
});

test('parseClassicSectionId and computeClassicScrollTargetTop calculate exact section offsets', () => {
  assert.equal(parseClassicSectionId('#projects'), 'projects');
  assert.equal(parseClassicSectionId('/classic#about'), 'about');
  assert.equal(parseClassicSectionId('top'), 'top');
  assert.equal(parseClassicSectionId(''), null);
  assert.equal(parseClassicSectionId('#'), null);

  assert.equal(
    computeClassicScrollTargetTop({
      sectionId: 'top',
      containerRectTop: 0,
      targetRectTop: -400,
      currentScrollTop: 500,
    }),
    0,
  );

  assert.equal(
    computeClassicScrollTargetTop({
      sectionId: 'projects',
      containerRectTop: 0,
      targetRectTop: 1200,
      currentScrollTop: 200,
      headerOffsetPx: 80,
    }),
    1320,
  );
});

test('CLASSIC_SECTION_ORDER and resolveActiveClassicSection enforce exact nav & scroll-spy order', () => {
  assert.deepEqual(
    CLASSIC_SECTION_ORDER.map((s) => s.id),
    ['top', 'about', 'experience', 'skills', 'projects', 'achievements', 'contact'],
  );

  const offsets = [
    { id: 'top' as const, top: 0 },
    { id: 'about' as const, top: 840 },
    { id: 'experience' as const, top: 1500 },
    { id: 'skills' as const, top: 2300 },
    { id: 'projects' as const, top: 3000 },
    { id: 'achievements' as const, top: 4100 },
    { id: 'contact' as const, top: 4900 },
  ];

  assert.equal(
    resolveActiveClassicSection({
      scrollTop: 0,
      clientHeight: 900,
      scrollHeight: 5600,
      sections: offsets,
    }),
    'top',
  );
  assert.equal(
    resolveActiveClassicSection({
      scrollTop: 1400,
      clientHeight: 900,
      scrollHeight: 5600,
      sections: offsets,
    }),
    'experience',
  );
  assert.equal(
    resolveActiveClassicSection({
      scrollTop: 4700,
      clientHeight: 900,
      scrollHeight: 5600,
      sections: offsets,
    }),
    'contact',
  );
});

test('resolveInitialClassicHash clears stale hashes on reload while keeping explicit deep links', () => {
  assert.deepEqual(resolveInitialClassicHash('#skills', 'reload'), {
    targetSectionId: null,
    shouldClearHashInUrl: true,
  });
  assert.deepEqual(resolveInitialClassicHash('#projects', 'navigate'), {
    targetSectionId: 'projects',
    shouldClearHashInUrl: false,
  });
  assert.deepEqual(resolveInitialClassicHash('#top', 'navigate'), {
    targetSectionId: null,
    shouldClearHashInUrl: false,
  });
});

test('first-time prompts only activate on their intended device & theme conditions', () => {
  assert.equal(
    shouldShowDarkModePrompt({
      isClassicOnly: false,
      isClassicActive: true,
      theme: 'light',
      dismissed: false,
    }),
    true,
  );
  assert.equal(
    shouldShowDarkModePrompt({
      isClassicOnly: false,
      isClassicActive: true,
      theme: 'dark',
      dismissed: false,
    }),
    false,
  );
  assert.equal(
    shouldShowDarkModePrompt({
      isClassicOnly: true,
      isClassicActive: true,
      theme: 'light',
      dismissed: false,
    }),
    false,
  );
  assert.equal(
    shouldShowDesktop3DOverlay({
      isClassicOnly: true,
      isClassicActive: true,
      loadingDone: true,
      dismissed: false,
    }),
    true,
  );
  assert.equal(
    shouldShowDesktop3DOverlay({
      isClassicOnly: false,
      isClassicActive: true,
      loadingDone: true,
      dismissed: false,
    }),
    false,
  );
});

test('resolveInitialClassicTheme respects explicit saved theme and falls back to system preference', () => {
  assert.equal(resolveInitialClassicTheme('dark', false), 'dark');
  assert.equal(resolveInitialClassicTheme('light', true), 'light');
  assert.equal(resolveInitialClassicTheme(null, true), 'dark');
  assert.equal(resolveInitialClassicTheme(null, false), 'light');
  assert.equal(resolveInitialClassicTheme('invalid', false), 'light');
});

test('DOCUMENT_PDF_URLS maps all documented credentials to real public paths', () => {
  for (const doc of PORTFOLIO_DATA.documents) {
    const url = DOCUMENT_PDF_URLS[doc.id];
    assert.ok(url && url.startsWith('/documents/'), `Missing URL for ${doc.id}`);
  }
});

test('validateContactDraft rejects invalid fields and accepts valid messages', () => {
  const emptyResult = validateContactDraft({ name: '', email: 'bad', message: 'hi' });
  assert.equal(emptyResult.valid, false);
  assert.ok(emptyResult.errors.name);
  assert.ok(emptyResult.errors.email);
  assert.ok(emptyResult.errors.message);

  const validResult = validateContactDraft({
    name: 'Alex Rivera',
    email: 'alex@company.com',
    message: 'Interested in collaborating on a full-stack AI role.',
  });
  assert.equal(validResult.valid, true);
  assert.deepEqual(validResult.errors, {});

  const mailto = buildContactMailtoUrl('sakethdussa1234@gmail.com', {
    name: 'Alex Rivera',
    email: 'alex@company.com',
    message: 'Interested in collaborating on a full-stack AI role.',
  });
  assert.ok(mailto.startsWith('mailto:sakethdussa1234@gmail.com?subject='));
});
