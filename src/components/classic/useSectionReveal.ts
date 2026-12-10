import { useEffect, useRef, useState } from 'react';

/**
 * Lightweight IntersectionObserver hook for calm, compositor-only section reveals
 * anchored to the Classic scroll container. Immediately reveals content when
 * `prefers-reduced-motion` is enabled or IntersectionObserver is unavailable.
 */
export function useSectionReveal<T extends HTMLElement = HTMLElement>(
  threshold = 0.08,
): { ref: React.RefObject<T | null>; revealed: boolean } {
  const ref = useRef<T | null>(null);
  const [revealed, setRevealed] = useState<boolean>(() => {
    if (typeof window === 'undefined') return true;
    if (
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return true;
    }
    return typeof IntersectionObserver === 'undefined';
  });

  useEffect(() => {
    if (revealed) return;
    const node = ref.current;
    if (!node || typeof IntersectionObserver === 'undefined') {
      setRevealed(true);
      return;
    }

    const scrollRoot = node.closest('[data-classic-scroll-root="true"]');
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting || entry.boundingClientRect.top < window.innerHeight) {
            setRevealed(true);
            observer.disconnect();
            break;
          }
        }
      },
      {
        root: scrollRoot ?? null,
        threshold,
        rootMargin: '0px 0px -36px 0px',
      },
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [revealed, threshold]);

  return { ref, revealed };
}
