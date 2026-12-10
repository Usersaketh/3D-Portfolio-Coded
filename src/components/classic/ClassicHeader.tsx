import React, { useEffect, useRef, useState } from 'react';
import { Moon, Sun } from 'lucide-react';
import { PORTFOLIO_DATA } from '../../data/portfolio';
import {
  CLASSIC_SECTION_ORDER,
  type ClassicSectionId,
  type ClassicTheme,
} from './classicUtils';

export interface ClassicHeaderProps {
  theme: ClassicTheme;
  activeSection: ClassicSectionId;
  onToggleTheme: () => void;
  onNavigateSection: (href: string) => void;
}

export const ClassicHeader: React.FC<ClassicHeaderProps> = ({
  theme,
  activeSection,
  onToggleTheme,
  onNavigateSection,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement | null>(null);

  // Close on Escape and auto-close when viewport widens to desktop (>= 1024px)
  useEffect(() => {
    if (!mobileMenuOpen) return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        setMobileMenuOpen(false);
        triggerRef.current?.focus();
      }
    };

    const mql =
      typeof window.matchMedia === 'function'
        ? window.matchMedia('(min-width: 1024px)')
        : null;
    const onBreakpointChange = () => {
      if (window.innerWidth >= 1024) {
        setMobileMenuOpen(false);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('resize', onBreakpointChange);
    mql?.addEventListener?.('change', onBreakpointChange);

    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('resize', onBreakpointChange);
      mql?.removeEventListener?.('change', onBreakpointChange);
    };
  }, [mobileMenuOpen]);

  // Lock background scrolling on the Classic scroll root while drawer is open
  useEffect(() => {
    if (!mobileMenuOpen) return;

    const scrollRoot = document.querySelector<HTMLElement>(
      '[data-classic-scroll-root="true"]',
    );
    const prevOverflowY = scrollRoot?.style.overflowY ?? '';
    const prevOverscroll = scrollRoot?.style.overscrollBehavior ?? '';
    if (scrollRoot) {
      scrollRoot.style.overflowY = 'hidden';
      scrollRoot.style.overscrollBehavior = 'none';
    }

    return () => {
      if (scrollRoot) {
        scrollRoot.style.overflowY = prevOverflowY;
        scrollRoot.style.overscrollBehavior = prevOverscroll;
      }
    };
  }, [mobileMenuOpen]);

  const isDark = theme === 'dark';

  const handleLinkClick = (
    e: React.MouseEvent<HTMLAnchorElement>,
    href: string,
    closeDrawer = false,
  ) => {
    e.preventDefault();
    if (closeDrawer) {
      setMobileMenuOpen(false);
    }
    onNavigateSection(href);
  };

  return (
    <header className="sticky top-0 z-30 border-b border-[#DCDAD1] dark:border-[#1E1E24] bg-[#F4F3EF] dark:bg-[#060608] transition-colors duration-200">
      <div className="max-w-[1360px] mx-auto px-4 sm:px-8 lg:px-10 h-14 flex items-center justify-between gap-3 lg:gap-6">
        {/* Left: Brand */}
        <a
          href="#top"
          onClick={(e) => handleLinkClick(e, '#top', true)}
          className="font-display text-[14px] sm:text-[15px] font-bold tracking-[-0.02em] text-[#0A0A0A] dark:text-[#FAFAFA] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#2563EB]"
        >
          {PORTFOLIO_DATA.personal.name}
        </a>

        {/* Center: Canonical Editorial Navigation in Exact Section Order */}
        <nav
          aria-label="Primary navigation"
          data-testid="classic-desktop-nav"
          className="hidden lg:flex items-center gap-5 xl:gap-6 text-[13.5px] font-medium text-[#52524E] dark:text-[#A1A1AA]"
        >
          {CLASSIC_SECTION_ORDER.map((link) => {
            const isActive = activeSection === link.id;
            return (
              <a
                key={link.href}
                href={link.href}
                aria-current={isActive ? 'location' : undefined}
                data-active={isActive ? 'true' : 'false'}
                onClick={(e) => handleLinkClick(e, link.href)}
                className={`relative py-1.5 transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#2563EB] ${
                  isActive
                    ? 'text-[#0A0A0A] dark:text-[#FAFAFA] font-semibold'
                    : 'hover:text-[#0A0A0A] dark:hover:text-[#FAFAFA]'
                }`}
              >
                {link.label}
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute left-0 right-0 -bottom-[1px] h-[2px] rounded-full bg-[#1D4ED8] dark:bg-[#3B82F6]"
                  />
                )}
              </a>
            );
          })}
        </nav>

        {/* Right: Theme Toggle, Contact CTA & Mobile/Tablet Menu Trigger */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onToggleTheme}
            data-testid="theme-toggle-btn"
            aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
            aria-pressed={isDark}
            title={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            className="w-10 h-10 inline-flex items-center justify-center rounded-lg border border-[#D4D2C8] dark:border-[#242429] bg-white dark:bg-[#0E0E11] text-[#0A0A0A] dark:text-[#FAFAFA] hover:border-[#0A0A0A] dark:hover:border-zinc-400 active:scale-[0.96] transition-[border-color,transform] duration-150 cursor-pointer shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB]"
          >
            {isDark ? (
              <Moon className="w-4 h-4" aria-hidden="true" />
            ) : (
              <Sun className="w-4 h-4" aria-hidden="true" />
            )}
          </button>

          <a
            href="#contact"
            onClick={(e) => handleLinkClick(e, '#contact', true)}
            className="inline-flex items-center justify-center min-h-[40px] rounded-lg bg-[#0A0A0A] dark:bg-[#FAFAFA] hover:bg-[#2563EB] dark:hover:bg-[#3B82F6] dark:hover:text-white active:scale-[0.98] px-3.5 sm:px-4 py-2 text-[13px] font-semibold text-[#FAFAFA] dark:text-[#0A0A0A] transition-[background-color,color,transform] duration-150 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB]"
          >
            Contact
          </a>

          <button
            ref={triggerRef}
            type="button"
            data-testid="mobile-menu-trigger"
            onClick={() => setMobileMenuOpen((v) => !v)}
            aria-expanded={mobileMenuOpen}
            aria-controls="classic-mobile-drawer"
            aria-label={
              mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'
            }
            className="lg:hidden w-10 h-10 inline-flex items-center justify-center rounded-lg border border-[#D4D2C8] dark:border-[#242429] bg-white dark:bg-[#0E0E11] text-[#0A0A0A] dark:text-[#FAFAFA] hover:border-[#0A0A0A] dark:hover:border-zinc-400 active:scale-[0.96] transition-[border-color,background-color,transform] duration-150 cursor-pointer shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB]"
          >
            <span
              aria-hidden="true"
              className="w-4 h-3 flex flex-col justify-between items-center"
            >
              <span
                className={`block w-4 h-[1.5px] rounded-full bg-current origin-center transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                  mobileMenuOpen ? 'translate-y-[5.25px] rotate-45' : ''
                }`}
              />
              <span
                className={`block w-4 h-[1.5px] rounded-full bg-current transition-[opacity,transform] duration-150 ease-out ${
                  mobileMenuOpen ? 'opacity-0 scale-x-50' : 'opacity-100 scale-x-100'
                }`}
              />
              <span
                className={`block w-4 h-[1.5px] rounded-full bg-current origin-center transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                  mobileMenuOpen ? '-translate-y-[5.25px] -rotate-45' : ''
                }`}
              />
            </span>
          </button>
        </div>
      </div>

      {/* Compact Editorial Mobile/Tablet Drawer + Dimmed Backdrop */}
      <div
        className={`lg:hidden fixed inset-x-0 top-[57px] bottom-0 z-20 ${
          mobileMenuOpen ? 'pointer-events-auto' : 'pointer-events-none'
        }`}
        aria-hidden={!mobileMenuOpen}
      >
        <div
          data-testid="mobile-menu-backdrop"
          onClick={() => setMobileMenuOpen(false)}
          className={`absolute inset-0 bg-black/25 dark:bg-black/55 backdrop-blur-[2px] transition-opacity duration-200 ease-out ${
            mobileMenuOpen ? 'opacity-100' : 'opacity-0'
          }`}
        />

        <nav
          id="classic-mobile-drawer"
          aria-label="Mobile section navigation"
          data-testid="classic-mobile-nav"
          className={`relative z-10 max-h-[calc(100dvh-57px)] overflow-y-auto border-b border-[#DCDAD1] dark:border-[#1E1E24] bg-[#F4F3EF] dark:bg-[#060608] shadow-[0_18px_40px_-16px_rgba(10,10,10,0.18)] dark:shadow-[0_20px_48px_-14px_rgba(0,0,0,0.75)] transition-[opacity,transform] duration-240 ease-[cubic-bezier(0.22,1,0.36,1)] ${
            mobileMenuOpen
              ? 'opacity-100 translate-y-0'
              : 'opacity-0 -translate-y-2'
          }`}
        >
          <div className="max-w-[1360px] mx-auto px-5 sm:px-8 py-3 sm:py-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 sm:gap-x-8">
              {CLASSIC_SECTION_ORDER.map((link, idx) => {
                const isActive = activeSection === link.id;
                const indexLabel = String(idx + 1).padStart(2, '0');
                return (
                  <a
                    key={link.href}
                    href={link.href}
                    tabIndex={mobileMenuOpen ? 0 : -1}
                    aria-current={isActive ? 'location' : undefined}
                    data-active={isActive ? 'true' : 'false'}
                    onClick={(e) => handleLinkClick(e, link.href, true)}
                    className={`group min-h-[46px] flex items-center justify-between gap-4 border-b border-[#E5E3DA] dark:border-[#1B1B20] last:border-b-0 transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB] ${
                      isActive
                        ? 'text-[#1D4ED8] dark:text-[#3B82F6] font-semibold'
                        : 'text-[#0A0A0A] dark:text-[#FAFAFA] font-medium hover:text-[#1D4ED8] dark:hover:text-[#3B82F6]'
                    }`}
                  >
                    <span className="flex items-baseline gap-3">
                      <span
                        className={`font-mono-code text-[11px] tabular-nums ${
                          isActive
                            ? 'text-[#1D4ED8] dark:text-[#3B82F6]'
                            : 'text-[#73736D] dark:text-[#787882]'
                        }`}
                      >
                        {indexLabel}
                      </span>
                      <span className="font-display text-[16px] tracking-[-0.015em]">
                        {link.label}
                      </span>
                    </span>

                    <span
                      aria-hidden="true"
                      className={`h-1.5 w-1.5 rounded-full transition-transform duration-150 ${
                        isActive
                          ? 'bg-[#1D4ED8] dark:bg-[#3B82F6] scale-100'
                          : 'bg-[#DCDAD1] dark:bg-[#2A2A32] scale-75 opacity-0 group-hover:opacity-100'
                      }`}
                    />
                  </a>
                );
              })}
            </div>
          </div>
        </nav>
      </div>
    </header>
  );
};
