import React, {
  Component,
  Suspense,
  lazy,
  useCallback,
  useEffect,
  useRef,
  useState,
} from 'react';
import { LoadingScreen } from './components/LoadingScreen';
import { ClassicPortfolio } from './experiences/ClassicPortfolio';
import {
  CLASSIC_SECTION_ORDER,
  parseClassicSectionId,
  persistClassicTheme,
  readStoredClassicTheme,
  resolveActiveClassicSection,
  resolveInitialClassicHash,
  scrollToClassicSection,
  type ClassicSectionId,
  type ClassicTheme,
} from './components/classic/classicUtils';
import {
  buildExperienceUrl,
  isClassicOnlyDevice,
  resolveExperienceRoute,
  type ExperienceRoute,
} from './routing/experienceRouter';

const loadWorkspace3D = () => import('./experiences/Workspace3DExperience');
const Workspace3DExperience = lazy(loadWorkspace3D);

function detectClassicOnlyDevice(): boolean {
  if (typeof window === 'undefined') return false;
  const hasCoarsePointer =
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(pointer: coarse)').matches;
  return isClassicOnlyDevice({
    width: window.innerWidth,
    height: window.innerHeight,
    hasCoarsePointer,
    maxTouchPoints: typeof navigator !== 'undefined' ? navigator.maxTouchPoints ?? 0 : 0,
    userAgent: typeof navigator !== 'undefined' ? navigator.userAgent : '',
  });
}

function getNavigationType(): string {
  if (typeof performance === 'undefined' || !performance.getEntriesByType) {
    return 'navigate';
  }
  const entry = performance.getEntriesByType(
    'navigation',
  )[0] as PerformanceNavigationTiming | undefined;
  return entry?.type ?? 'navigate';
}

function shouldSkipBootLoader(): boolean {
  if (typeof window === 'undefined') return false;
  return new URLSearchParams(window.location.search).get('autostart') === '1';
}

function getInitialRoute(isClassicOnly: boolean): ExperienceRoute {
  if (typeof window === 'undefined') {
    return isClassicOnly ? '/classic' : '/';
  }
  if ('scrollRestoration' in window.history) {
    window.history.scrollRestoration = 'manual';
  }
  const resolved = resolveExperienceRoute(window.location.pathname, isClassicOnly);
  const navType = getNavigationType();
  const hashCheck =
    resolved.route === '/classic'
      ? resolveInitialClassicHash(window.location.hash, navType)
      : { targetSectionId: null, shouldClearHashInUrl: false };

  if (resolved.shouldRedirectTo || hashCheck.shouldClearHashInUrl) {
    const nextRoute = resolved.shouldRedirectTo ?? resolved.route;
    const nextHash = hashCheck.shouldClearHashInUrl ? '' : window.location.hash;
    const redirectUrl = buildExperienceUrl(
      nextRoute,
      window.location.search,
      nextHash,
    );
    window.history.replaceState({ route: nextRoute }, '', redirectUrl);
  }
  return resolved.route;
}

function prefersReducedMotion(): boolean {
  return (
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

interface ThreeDErrorBoundaryProps {
  onOpenClassic: () => void;
  children: React.ReactNode;
}

interface ThreeDErrorBoundaryState {
  hasError: boolean;
}

class ThreeDErrorBoundary extends Component<
  ThreeDErrorBoundaryProps,
  ThreeDErrorBoundaryState
> {
  constructor(props: ThreeDErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): ThreeDErrorBoundaryState {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div
          data-testid="workspace-3d-error"
          className="w-screen h-screen bg-[#10151E] text-zinc-100 flex flex-col items-center justify-center gap-4 px-6 text-center"
        >
          <p className="font-display text-lg font-semibold">
            Unable to initialize the 3D studio on this browser context.
          </p>
          <p className="text-sm text-zinc-400 max-w-md">
            The classic developer portfolio remains fully available.
          </p>
          <button
            type="button"
            onClick={() => {
              this.setState({ hasError: false });
              this.props.onOpenClassic();
            }}
            className="rounded-lg bg-[#2563EB] hover:bg-[#3B82F6] px-5 py-2.5 text-sm font-medium text-white cursor-pointer"
          >
            Open Classic Portfolio →
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

type SheetState = 'closed' | 'entering-start' | 'entering' | 'open' | 'exiting';

export default function App() {
  const initialClassicOnlyRef = useRef<boolean>(detectClassicOnlyDevice());
  const initialRouteRef = useRef<ExperienceRoute>(
    getInitialRoute(initialClassicOnlyRef.current),
  );
  const initialSkipLoader =
    shouldSkipBootLoader() ||
    (!initialClassicOnlyRef.current && initialRouteRef.current === '/classic');

  const [isClassicOnly, setIsClassicOnly] = useState<boolean>(
    initialClassicOnlyRef.current,
  );
  const [activeRoute, setActiveRoute] = useState<ExperienceRoute>(
    initialRouteRef.current,
  );
  const [sheetState, setSheetState] = useState<SheetState>(
    initialRouteRef.current === '/classic' ? 'open' : 'closed',
  );
  const [theme, setTheme] = useState<ClassicTheme>(readStoredClassicTheme);
  const [activeSection, setActiveSection] = useState<ClassicSectionId>('top');
  const [loadingDone, setLoadingDone] = useState<boolean>(initialSkipLoader);
  const [introReady, setIntroReady] = useState<boolean>(initialSkipLoader);
  const [startedOnClassic] = useState<boolean>(
    initialRouteRef.current === '/classic',
  );
  // Strict performance rule: never mount or fetch 3D assets on mobile/tablet or unsolicited on /classic cold load
  const [mountBackground3D, setMountBackground3D] = useState<boolean>(
    !initialClassicOnlyRef.current && initialRouteRef.current === '/',
  );
  const [scene3DReady, setScene3DReady] = useState<boolean>(false);
  const [pendingExitTo3D, setPendingExitTo3D] = useState<boolean>(false);

  const activeRouteRef = useRef<ExperienceRoute>(activeRoute);
  activeRouteRef.current = activeRoute;

  const classicScrollRef = useRef<HTMLDivElement | null>(null);
  const transitionTimerRef = useRef<number | null>(null);
  const rafRef = useRef<number | null>(null);
  const initialHashHandledRef = useRef(false);

  const clearTimers = useCallback(() => {
    if (transitionTimerRef.current !== null) {
      window.clearTimeout(transitionTimerRef.current);
      transitionTimerRef.current = null;
    }
    if (rafRef.current !== null) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
  }, []);

  useEffect(() => clearTimers, [clearTimers]);

  const isClassicVisible = sheetState !== 'closed';
  const isClassicInteractive = sheetState === 'open';
  const is3DInteractive =
    !isClassicOnly && activeRoute === '/' && sheetState === 'closed';
  const is3DVisualActive =
    !isClassicOnly &&
    mountBackground3D &&
    (activeRoute === '/' ||
      sheetState === 'entering-start' ||
      sheetState === 'entering' ||
      sheetState === 'exiting');

  // Single shared theme state across Classic and 3D
  const handleToggleTheme = useCallback(() => {
    setTheme((prev) => {
      const next: ClassicTheme = prev === 'dark' ? 'light' : 'dark';
      persistClassicTheme(next);
      return next;
    });
  }, []);

  const handleEnableDarkMode = useCallback(() => {
    setTheme('dark');
    persistClassicTheme('dark');
  }, []);

  useEffect(() => {
    document.documentElement.classList.add('mode-3d');
    document.documentElement.classList.toggle('dark', theme === 'dark');
    document.body.dataset.theme = theme;
    document.body.dataset.experience =
      activeRoute === '/classic' || isClassicOnly ? 'classic' : '3d';

    if (activeRoute === '/classic' || isClassicOnly) {
      delete document.body.dataset.focus;
    }

    document.title =
      activeRoute === '/classic' || isClassicOnly
        ? 'Dussa Pranay Saketh — AI Full Stack Developer'
        : 'Dussa Pranay Saketh — 3D Developer Workspace';
  }, [activeRoute, isClassicOnly, theme]);

  // Live responsive mobile & tablet enforcement: unmounts 3D immediately on mobile/tablet
  useEffect(() => {
    const syncViewport = () => {
      const nextClassicOnly = detectClassicOnlyDevice();
      setIsClassicOnly(nextClassicOnly);
      if (nextClassicOnly) {
        clearTimers();
        setPendingExitTo3D(false);
        setMountBackground3D(false);
        setScene3DReady(false);
        setActiveRoute('/classic');
        setSheetState('open');
        if (window.location.pathname !== '/classic') {
          const nextUrl = buildExperienceUrl(
            '/classic',
            window.location.search,
            window.location.hash,
          );
          window.history.replaceState({ route: '/classic' }, '', nextUrl);
        }
      }
    };

    const widthMql =
      typeof window.matchMedia === 'function'
        ? window.matchMedia('(max-width: 767px)')
        : null;
    const pointerMql =
      typeof window.matchMedia === 'function'
        ? window.matchMedia('(pointer: coarse)')
        : null;
    widthMql?.addEventListener('change', syncViewport);
    pointerMql?.addEventListener('change', syncViewport);
    window.addEventListener('resize', syncViewport);
    return () => {
      widthMql?.removeEventListener('change', syncViewport);
      pointerMql?.removeEventListener('change', syncViewport);
      window.removeEventListener('resize', syncViewport);
    };
  }, [clearTimers]);

  // Ensure initial Classic view resets scroll cleanly (and honors intentional deep links on fresh navigate)
  useEffect(() => {
    if (
      initialHashHandledRef.current ||
      activeRoute !== '/classic' ||
      sheetState !== 'open'
    ) {
      return;
    }
    initialHashHandledRef.current = true;
    const scrollEl = classicScrollRef.current;
    if (!scrollEl) return;

    const navType = getNavigationType();
    const { targetSectionId } = resolveInitialClassicHash(
      window.location.hash,
      navType,
    );

    if (targetSectionId) {
      window.requestAnimationFrame(() => {
        scrollToClassicSection(scrollEl, `#${targetSectionId}`, {
          behavior: 'auto',
        });
        const parsed = parseClassicSectionId(targetSectionId);
        if (parsed) {
          setActiveSection(parsed as ClassicSectionId);
        }
      });
    } else {
      window.scrollTo(0, 0);
      scrollEl.scrollTop = 0;
      setActiveSection('top');
    }
  }, [activeRoute, sheetState]);

  // Passive active-section tracking on the Classic scroll root
  useEffect(() => {
    const scrollEl = classicScrollRef.current;
    if (!scrollEl || !isClassicVisible) return;

    const computeCurrentSection = () => {
      const containerRect = scrollEl.getBoundingClientRect();
      const offsets = CLASSIC_SECTION_ORDER.map((item) => {
        const el = scrollEl.querySelector<HTMLElement>(`#${item.id}`);
        if (!el) return { id: item.id, top: Number.MAX_SAFE_INTEGER };
        const rect = el.getBoundingClientRect();
        return {
          id: item.id,
          top:
            item.id === 'top'
              ? 0
              : Math.max(0, rect.top - containerRect.top + scrollEl.scrollTop),
        };
      });

      const nextActive = resolveActiveClassicSection({
        scrollTop: scrollEl.scrollTop,
        clientHeight: scrollEl.clientHeight,
        scrollHeight: scrollEl.scrollHeight,
        sections: offsets,
      });
      setActiveSection((prev) => (prev === nextActive ? prev : nextActive));
    };

    computeCurrentSection();
    scrollEl.addEventListener('scroll', computeCurrentSection, { passive: true });
    window.addEventListener('resize', computeCurrentSection);
    return () => {
      scrollEl.removeEventListener('scroll', computeCurrentSection);
      window.removeEventListener('resize', computeCurrentSection);
    };
  }, [isClassicVisible]);

  const handleNavigateSection = useCallback((href: string) => {
    const parsed = parseClassicSectionId(href) as ClassicSectionId | null;
    if (parsed) {
      setActiveSection(parsed);
    }
    scrollToClassicSection(classicScrollRef.current, href, {
      behavior: prefersReducedMotion() ? 'auto' : 'smooth',
      updateUrlHash: true,
    });
  }, []);

  const slideOpenClassic = useCallback(
    (pushHistory: boolean, targetHash = '') => {
      clearTimers();
      setPendingExitTo3D(false);
      if (pushHistory) {
        const nextUrl = buildExperienceUrl('/classic', '', targetHash);
        window.history.pushState({ route: '/classic' }, '', nextUrl);
      }
      setActiveRoute('/classic');

      const applyScrollTarget = () => {
        if (!classicScrollRef.current) return;
        if (targetHash && targetHash !== '#top') {
          scrollToClassicSection(classicScrollRef.current, targetHash, {
            behavior: 'auto',
          });
          const parsed = parseClassicSectionId(targetHash) as ClassicSectionId | null;
          if (parsed) setActiveSection(parsed);
        } else {
          classicScrollRef.current.scrollTop = 0;
          setActiveSection('top');
        }
      };

      if (prefersReducedMotion()) {
        setSheetState('open');
        window.requestAnimationFrame(applyScrollTarget);
        return;
      }

      setSheetState('entering-start');
      rafRef.current = window.requestAnimationFrame(() => {
        rafRef.current = window.requestAnimationFrame(() => {
          setSheetState('entering');
          applyScrollTarget();
          transitionTimerRef.current = window.setTimeout(() => {
            setSheetState('open');
          }, 420);
        });
      });
    },
    [clearTimers],
  );

  const performSlideCloseClassic = useCallback(
    (pushHistory: boolean) => {
      if (detectClassicOnlyDevice()) return;
      clearTimers();
      setPendingExitTo3D(false);
      if (pushHistory) {
        const nextUrl = buildExperienceUrl('/');
        window.history.pushState({ route: '/' }, '', nextUrl);
      }

      if (prefersReducedMotion()) {
        setActiveRoute('/');
        setSheetState('closed');
        return;
      }

      setSheetState('exiting');
      transitionTimerRef.current = window.setTimeout(() => {
        setActiveRoute('/');
        setSheetState('closed');
      }, 420);
    },
    [clearTimers],
  );

  const slideCloseClassic = useCallback(
    (pushHistory: boolean) => {
      if (detectClassicOnlyDevice()) return;
      void loadWorkspace3D();
      setMountBackground3D(true);
      if (!scene3DReady) {
        if (pushHistory) {
          const nextUrl = buildExperienceUrl('/');
          window.history.pushState({ route: '/' }, '', nextUrl);
        }
        setPendingExitTo3D(true);
        return;
      }
      performSlideCloseClassic(pushHistory);
    },
    [performSlideCloseClassic, scene3DReady],
  );

  // When cold-loaded /classic finishes warming up 3D in the background, slide out smoothly without black flash
  useEffect(() => {
    if (pendingExitTo3D && scene3DReady) {
      performSlideCloseClassic(false);
    }
  }, [pendingExitTo3D, scene3DReady, performSlideCloseClassic]);

  // Browser Back / Forward navigation
  useEffect(() => {
    const onPopState = () => {
      const classicOnlyNow = detectClassicOnlyDevice();
      const resolved = resolveExperienceRoute(
        window.location.pathname,
        classicOnlyNow,
      );
      if (resolved.shouldRedirectTo) {
        const nextUrl = buildExperienceUrl(
          resolved.shouldRedirectTo,
          window.location.search,
          window.location.hash,
        );
        window.history.replaceState(
          { route: resolved.shouldRedirectTo },
          '',
          nextUrl,
        );
      }

      if (resolved.route === '/classic') {
        if (activeRouteRef.current === '/classic') {
          const target = window.location.hash || '#top';
          scrollToClassicSection(classicScrollRef.current, target, {
            behavior: prefersReducedMotion() ? 'auto' : 'smooth',
          });
          const parsed = parseClassicSectionId(target) as ClassicSectionId | null;
          if (parsed) setActiveSection(parsed);
          return;
        }
        slideOpenClassic(false, window.location.hash);
      } else {
        slideCloseClassic(false);
      }
    };

    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, [slideCloseClassic, slideOpenClassic]);

  const handleOpenClassic = useCallback(() => {
    if (sheetState === 'open' || sheetState === 'entering') return;
    slideOpenClassic(true);
  }, [sheetState, slideOpenClassic]);

  const handleReturnTo3D = useCallback(() => {
    if (
      isClassicOnly ||
      sheetState === 'closed' ||
      sheetState === 'exiting' ||
      pendingExitTo3D
    ) {
      return;
    }
    slideCloseClassic(true);
  }, [isClassicOnly, pendingExitTo3D, sheetState, slideCloseClassic]);

  const handlePrefetch3D = useCallback(() => {
    if (isClassicOnly) return;
    void loadWorkspace3D();
    setMountBackground3D(true);
  }, [isClassicOnly]);

  const handle3DSceneReady = useCallback(() => {
    setScene3DReady(true);
  }, []);

  const handleLoadingBeginTransition = useCallback(() => {
    window.setTimeout(() => {
      setIntroReady(true);
    }, 120);
  }, []);

  const handleLoadingComplete = useCallback(() => {
    setLoadingDone(true);
  }, []);

  const sheetAnimating =
    sheetState === 'entering-start' ||
    sheetState === 'entering' ||
    sheetState === 'exiting';

  const sheetTransformStyle: React.CSSProperties | undefined =
    sheetState === 'entering-start' || sheetState === 'exiting'
      ? { transform: 'translate3d(100%, 0, 0)', opacity: 0.98 }
      : sheetState === 'entering'
        ? { transform: 'translate3d(0, 0, 0)', opacity: 1 }
        : undefined;

  return (
    <div className="relative h-dvh w-screen overflow-hidden bg-[#F4F3EF] dark:bg-[#060608]">
      {/* Desktop-only 3D Studio Layer (never mounted or fetched on mobile & tablet devices) */}
      {!isClassicOnly && mountBackground3D && (
        <div
          className={`fixed inset-0 z-10 ${
            is3DInteractive ? 'pointer-events-auto' : 'pointer-events-none'
          }`}
        >
          <ThreeDErrorBoundary onOpenClassic={handleOpenClassic}>
            <Suspense fallback={null}>
              <Workspace3DExperience
                theme={theme}
                onToggleTheme={handleToggleTheme}
                isActive={is3DInteractive}
                isVisualActive={is3DVisualActive || pendingExitTo3D}
                introReady={introReady}
                skipLoadingOverlay={startedOnClassic || initialSkipLoader}
                onReady={handle3DSceneReady}
                onSwitchToClassic={handleOpenClassic}
              />
            </Suspense>
          </ThreeDErrorBoundary>
        </div>
      )}

      {/* Editorial Classic Portfolio Layer (fully opaque isolated surface & scroll root) */}
      {isClassicVisible && (
        <div
          data-testid="classic-sheet-layer"
          aria-hidden={!isClassicInteractive}
          style={sheetTransformStyle}
          className={`fixed inset-0 z-30 isolate bg-[#F4F3EF] dark:bg-[#060608] transition-[transform,opacity] duration-[420ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${
            sheetAnimating
              ? 'will-change-transform border-l border-[#DCDAD1] dark:border-[#1E1E24]'
              : ''
          } ${isClassicInteractive ? 'pointer-events-auto' : 'pointer-events-none'}`}
        >
          <div
            ref={classicScrollRef}
            data-classic-scroll-root="true"
            className="classic-scroll h-full w-full overflow-y-auto overflow-x-clip bg-[#F4F3EF] dark:bg-[#060608] scroll-pt-20"
          >
            <ClassicPortfolio
              theme={theme}
              activeSection={activeSection}
              isClassicOnly={isClassicOnly}
              isClassicActive={isClassicInteractive}
              loadingDone={loadingDone}
              onToggleTheme={handleToggleTheme}
              onEnableDarkMode={handleEnableDarkMode}
              onSwitchTo3D={handleReturnTo3D}
              onPrefetch3D={handlePrefetch3D}
              onNavigateSection={handleNavigateSection}
            />
          </div>
        </div>
      )}

      {/* Single Cohesive Branded Loading Screen (Desktop 3D & Mobile/Tablet Classic; never duplicated) */}
      {!loadingDone && (
        <LoadingScreen
          onBeginTransition={handleLoadingBeginTransition}
          onComplete={handleLoadingComplete}
        />
      )}
    </div>
  );
}
