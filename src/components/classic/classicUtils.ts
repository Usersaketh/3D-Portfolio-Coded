import type { ProjectItem } from '../../data/portfolio';

export type ProjectCategoryFilter =
  | 'All'
  | 'AI & Agents'
  | 'Full-Stack'
  | 'Data & Systems';

export const PROJECT_FILTERS: readonly ProjectCategoryFilter[] = [
  'All',
  'AI & Agents',
  'Full-Stack',
  'Data & Systems',
];

export const FEATURED_PROJECT_LIMIT = 6;

export type ClassicTheme = 'light' | 'dark';

export const PORTFOLIO_THEME_STORAGE_KEY = 'saketh-portfolio-theme';
export const LEGACY_CLASSIC_THEME_STORAGE_KEY = 'saketh-classic-theme';

export function resolveInitialClassicTheme(
  storedValue?: string | null,
  prefersDark = false,
): ClassicTheme {
  if (storedValue === 'dark' || storedValue === 'light') {
    return storedValue;
  }
  return prefersDark ? 'dark' : 'light';
}

export function readStoredClassicTheme(): ClassicTheme {
  if (typeof window === 'undefined') return 'light';
  try {
    const stored =
      window.localStorage.getItem(PORTFOLIO_THEME_STORAGE_KEY) ??
      window.localStorage.getItem(LEGACY_CLASSIC_THEME_STORAGE_KEY);
    const prefersDark =
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-color-scheme: dark)').matches;
    return resolveInitialClassicTheme(stored, prefersDark);
  } catch {
    return 'light';
  }
}

export function persistClassicTheme(theme: ClassicTheme): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(PORTFOLIO_THEME_STORAGE_KEY, theme);
    window.localStorage.setItem(LEGACY_CLASSIC_THEME_STORAGE_KEY, theme);
  } catch {
    // Ignore storage write errors in restricted browsing contexts
  }
}

export function parseClassicSectionId(hrefOrHash: string): string | null {
  const trimmed = hrefOrHash.trim();
  if (!trimmed) return null;
  const hashIdx = trimmed.indexOf('#');
  const raw = hashIdx >= 0 ? trimmed.slice(hashIdx + 1) : trimmed;
  const cleaned = raw.replace(/^#/, '').trim();
  if (!cleaned) return null;
  return /^[A-Za-z][A-Za-z0-9_-]*$/.test(cleaned) ? cleaned : null;
}

export function computeClassicScrollTargetTop(params: {
  sectionId: string;
  containerRectTop: number;
  targetRectTop: number;
  currentScrollTop: number;
  headerOffsetPx?: number;
}): number {
  if (params.sectionId === 'top') return 0;
  const offset = params.headerOffsetPx ?? 80;
  const rawTop =
    params.targetRectTop - params.containerRectTop + params.currentScrollTop - offset;
  return Math.max(0, Math.round(rawTop));
}

export function scrollToClassicSection(
  scrollContainer: HTMLElement | null,
  hrefOrId: string,
  options?: {
    behavior?: ScrollBehavior;
    headerOffsetPx?: number;
    updateUrlHash?: boolean;
  },
): boolean {
  const sectionId = parseClassicSectionId(hrefOrId);
  if (!sectionId || !scrollContainer) return false;

  const behavior = options?.behavior ?? 'smooth';
  const headerOffsetPx = options?.headerOffsetPx ?? 80;

  if (sectionId === 'top') {
    scrollContainer.scrollTo({ top: 0, behavior });
    if (options?.updateUrlHash && typeof window !== 'undefined') {
      const nextUrl = `/classic${window.location.search}`;
      if (
        window.location.pathname + window.location.search + window.location.hash !==
        nextUrl
      ) {
        window.history.pushState({ route: '/classic' }, '', nextUrl);
      }
    }
    return true;
  }

  const targetEl = scrollContainer.querySelector<HTMLElement>(
    `#${CSS?.escape ? CSS.escape(sectionId) : sectionId}`,
  );
  if (!targetEl) return false;

  const containerRect = scrollContainer.getBoundingClientRect();
  const targetRect = targetEl.getBoundingClientRect();
  const targetTop = computeClassicScrollTargetTop({
    sectionId,
    containerRectTop: containerRect.top,
    targetRectTop: targetRect.top,
    currentScrollTop: scrollContainer.scrollTop,
    headerOffsetPx,
  });

  scrollContainer.scrollTo({ top: targetTop, behavior });

  if (options?.updateUrlHash && typeof window !== 'undefined') {
    const nextUrl = `/classic${window.location.search}#${sectionId}`;
    if (window.location.pathname + window.location.search + window.location.hash !== nextUrl) {
      window.history.pushState({ route: '/classic' }, '', nextUrl);
    }
  }
  return true;
}

export function filterClassicProjects(
  projects: readonly ProjectItem[],
  category: ProjectCategoryFilter,
): ProjectItem[] {
  if (category === 'All') return [...projects];
  return projects.filter((p) => p.category === category);
}

export interface VisibleProjectsResult {
  projects: ProjectItem[];
  totalMatching: number;
  hiddenCount: number;
  canExpand: boolean;
}

export function selectVisibleClassicProjects(
  projects: readonly ProjectItem[],
  category: ProjectCategoryFilter,
  showAll: boolean,
  featuredLimit = FEATURED_PROJECT_LIMIT,
): VisibleProjectsResult {
  const filtered = filterClassicProjects(projects, category);
  const canExpand = filtered.length > featuredLimit;
  if (!showAll && canExpand) {
    return {
      projects: filtered.slice(0, featuredLimit),
      totalMatching: filtered.length,
      hiddenCount: filtered.length - featuredLimit,
      canExpand: true,
    };
  }
  return {
    projects: filtered,
    totalMatching: filtered.length,
    hiddenCount: 0,
    canExpand,
  };
}

export const DOCUMENT_PDF_URLS: Record<string, string> = {
  'resume-pdf': '/documents/Resume/RESUME_SAKETH.pdf',
  'oracle-cert': '/documents/Certifications/Oracle_Foundations_Associate.pdf',
  'icrisd-paper': '/documents/Publications/ICRISD_2026_Acceptance.pdf',
  'oneplus-bounty': '/documents/Certifications/OnePlus_Research_Recognition.pdf',
  'stackathon-award': '/documents/Awards/STACKATHON_2025_First_Place.pdf',
};

export interface ContactDraftInput {
  name: string;
  email: string;
  message: string;
}

export interface ContactValidationResult {
  valid: boolean;
  errors: Partial<Record<keyof ContactDraftInput, string>>;
}

export function validateContactDraft(
  input: ContactDraftInput,
): ContactValidationResult {
  const errors: Partial<Record<keyof ContactDraftInput, string>> = {};
  const trimmedName = input.name.trim();
  const trimmedEmail = input.email.trim();
  const trimmedMsg = input.message.trim();

  if (trimmedName.length < 2) {
    errors.name = 'Please enter your name (at least 2 characters).';
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
    errors.email = 'Please enter a valid email address.';
  }
  if (trimmedMsg.length < 10) {
    errors.message = 'Please share a brief note (at least 10 characters).';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export type ClassicSectionId =
  | 'top'
  | 'about'
  | 'experience'
  | 'skills'
  | 'projects'
  | 'achievements'
  | 'contact';

export const CLASSIC_SECTION_ORDER: readonly {
  id: ClassicSectionId;
  href: `#${ClassicSectionId}`;
  label: string;
}[] = [
  { id: 'top', href: '#top', label: 'Home' },
  { id: 'about', href: '#about', label: 'About' },
  { id: 'experience', href: '#experience', label: 'Experience' },
  { id: 'skills', href: '#skills', label: 'Skills' },
  { id: 'projects', href: '#projects', label: 'Projects' },
  { id: 'achievements', href: '#achievements', label: 'Achievements' },
  { id: 'contact', href: '#contact', label: 'Contact' },
];

export interface ClassicSectionOffset {
  id: ClassicSectionId;
  top: number;
}

export function resolveActiveClassicSection(params: {
  scrollTop: number;
  clientHeight: number;
  scrollHeight: number;
  sections: readonly ClassicSectionOffset[];
  activationOffsetPx?: number;
}): ClassicSectionId {
  const {
    scrollTop,
    clientHeight,
    scrollHeight,
    sections,
    activationOffsetPx = 140,
  } = params;

  if (sections.length === 0 || scrollTop <= 24) {
    return 'top';
  }

  if (
    scrollHeight > clientHeight + 8 &&
    scrollTop + clientHeight >= scrollHeight - 24
  ) {
    return sections[sections.length - 1].id;
  }

  const probeY = scrollTop + activationOffsetPx;
  let activeId: ClassicSectionId = sections[0].id;
  for (const section of sections) {
    if (section.top <= probeY) {
      activeId = section.id;
    } else {
      break;
    }
  }
  return activeId;
}

/**
 * On browser page reload, clears stale in-page hashes (e.g. `/classic#skills`)
 * so refreshing `/classic` always returns to Home (`#top`) instead of restoring
 * an unintended previous-session section.
 */
export function resolveInitialClassicHash(
  hash: string,
  navigationType?: string,
): { targetSectionId: string | null; shouldClearHashInUrl: boolean } {
  const parsed = parseClassicSectionId(hash);
  if (!parsed || parsed === 'top') {
    return {
      targetSectionId: null,
      shouldClearHashInUrl: Boolean(hash && hash !== '#top'),
    };
  }
  if (navigationType === 'reload') {
    return {
      targetSectionId: null,
      shouldClearHashInUrl: true,
    };
  }
  return {
    targetSectionId: parsed,
    shouldClearHashInUrl: false,
  };
}

export const DARK_MODE_PROMPT_DISMISSED_KEY = 'saketh-darkmode-prompt-dismissed';
export const MOBILE_3D_NOTICE_DISMISSED_KEY = 'saketh-mobile-3d-notice-dismissed';

export function shouldShowDarkModePrompt(params: {
  isClassicOnly: boolean;
  isClassicActive: boolean;
  theme: ClassicTheme;
  dismissed: boolean;
}): boolean {
  return (
    !params.isClassicOnly &&
    params.isClassicActive &&
    params.theme === 'light' &&
    !params.dismissed
  );
}

export function shouldShowDesktop3DOverlay(params: {
  isClassicOnly: boolean;
  isClassicActive: boolean;
  loadingDone: boolean;
  dismissed: boolean;
}): boolean {
  return (
    params.isClassicOnly &&
    params.isClassicActive &&
    params.loadingDone &&
    !params.dismissed
  );
}

export function readStorageFlag(key: string): boolean {
  if (typeof window === 'undefined') return false;
  try {
    return window.localStorage.getItem(key) === '1';
  } catch {
    return false;
  }
}

export function persistStorageFlag(key: string): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(key, '1');
  } catch {
    // Ignore storage write errors in restricted browsing contexts
  }
}

export function buildContactMailtoUrl(
  recipientEmail: string,
  input: ContactDraftInput,
): string {
  const subject = encodeURIComponent(
    `Portfolio Inquiry from ${input.name.trim()}`,
  );
  const body = encodeURIComponent(
    `Name: ${input.name.trim()}\nEmail: ${input.email.trim()}\n\n${input.message.trim()}`,
  );
  return `mailto:${recipientEmail}?subject=${subject}&body=${body}`;
}
