import React, { useEffect } from 'react';
import { Monitor, Moon, X } from 'lucide-react';

export interface ClassicDarkModePromptProps {
  open: boolean;
  onEnableDarkMode: () => void;
  onDismiss: () => void;
}

export const ClassicDarkModePrompt: React.FC<ClassicDarkModePromptProps> = ({
  open,
  onEnableDarkMode,
  onDismiss,
}) => {
  if (!open) return null;

  return (
    <aside
      role="region"
      aria-label="Theme preference suggestion"
      data-testid="dark-mode-prompt"
      className="fixed bottom-4 right-5 z-40 w-[min(324px,calc(100vw-2.5rem))] rounded-xl border border-[#DBD9D0] bg-white p-3.5 shadow-[0_14px_38px_rgba(10,10,10,0.12)] text-[#0A0A0A]"
    >
      <div className="flex items-start justify-between gap-2.5">
        <div className="flex items-center gap-2 min-w-0">
          <span className="inline-flex w-6 h-6 items-center justify-center rounded-md bg-[#F4F3EF] border border-[#E5E3DA] text-[#0A0A0A] shrink-0">
            <Moon className="w-3.5 h-3.5" aria-hidden="true" />
          </span>
          <h3 className="font-display text-[14px] font-bold tracking-[-0.015em] leading-snug">
            A little easier on the eyes?
          </h3>
        </div>

        <button
          type="button"
          onClick={onDismiss}
          data-testid="dark-mode-prompt-close"
          aria-label="Close dark mode recommendation"
          className="w-6 h-6 -mr-1 -mt-0.5 inline-flex items-center justify-center rounded-md text-[#646460] hover:text-[#0A0A0A] hover:bg-[#F4F3EF] transition-colors cursor-pointer shrink-0"
        >
          <X className="w-3.5 h-3.5" aria-hidden="true" />
        </button>
      </div>

      <p className="mt-1.5 text-[12.5px] leading-snug text-[#52524E]">
        Dark Mode gives this portfolio a different feel. Want to explore it?
      </p>

      <div className="mt-3 flex items-center gap-2">
        <button
          type="button"
          data-testid="dark-mode-prompt-enable"
          onClick={onEnableDarkMode}
          className="inline-flex items-center justify-center min-h-[32px] rounded-lg bg-[#0A0A0A] hover:bg-[#1D4ED8] px-3 py-1.5 text-[12px] font-semibold text-white transition-colors cursor-pointer whitespace-nowrap"
        >
          Enable Dark Mode
        </button>
        <button
          type="button"
          data-testid="dark-mode-prompt-later"
          onClick={onDismiss}
          className="inline-flex items-center justify-center min-h-[32px] rounded-lg border border-[#D4D2C8] bg-[#F4F3EF] hover:border-[#0A0A0A] px-3 py-1.5 text-[12px] font-medium text-[#40403C] transition-colors cursor-pointer whitespace-nowrap"
        >
          Maybe later
        </button>
      </div>
    </aside>
  );
};

export interface MobileDesktop3DOverlayProps {
  open: boolean;
  onDismiss: () => void;
}

export const MobileDesktop3DOverlay: React.FC<MobileDesktop3DOverlayProps> = ({
  open,
  onDismiss,
}) => {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onDismiss();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onDismiss]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="mobile-3d-overlay-title"
      data-testid="mobile-desktop-3d-overlay"
      onClick={onDismiss}
      className="fixed inset-0 z-40 flex items-center justify-center p-4 sm:p-6 bg-black/55 backdrop-blur-xs"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-[430px] rounded-2xl border border-[#DBD9D0] dark:border-[#242429] bg-[#F4F3EF] dark:bg-[#0D0D10] p-6 sm:p-7 shadow-2xl text-[#0A0A0A] dark:text-[#FAFAFA]"
      >
        <button
          type="button"
          onClick={onDismiss}
          data-testid="mobile-3d-overlay-close"
          aria-label="Close desktop experience notice"
          className="absolute top-4 right-4 w-9 h-9 rounded-lg border border-[#D4D2C8] dark:border-[#242429] bg-white dark:bg-[#141418] hover:border-[#0A0A0A] dark:hover:border-zinc-500 inline-flex items-center justify-center text-[#40403C] dark:text-[#C8C8D0] transition-colors cursor-pointer"
        >
          <X className="w-4 h-4" aria-hidden="true" />
        </button>

        {/* Minimal Editorial Workstation Vector Illustration */}
        <div
          aria-hidden="true"
          className="w-full rounded-xl border border-[#E5E3DA] dark:border-[#1E1E24] bg-white dark:bg-[#121216] px-5 py-5 mb-5 flex items-center justify-center"
        >
          <svg
            viewBox="0 0 260 110"
            className="w-full max-w-[230px] h-auto"
            fill="none"
          >
            {/* Desk baseline */}
            <line
              x1="18"
              y1="94"
              x2="242"
              y2="94"
              stroke="currentColor"
              strokeOpacity="0.22"
              strokeWidth="2"
              strokeLinecap="round"
            />
            {/* Ultrawide Monitor */}
            <rect
              x="54"
              y="18"
              width="124"
              height="60"
              rx="6"
              stroke="currentColor"
              strokeWidth="2"
            />
            <rect
              x="62"
              y="26"
              width="108"
              height="44"
              rx="3"
              stroke="#2563EB"
              strokeOpacity="0.65"
              strokeWidth="1.5"
            />
            <path
              d="M78 44H126M78 52H112M140 38L154 48L140 58"
              stroke="#2563EB"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            {/* Monitor Stand */}
            <path
              d="M116 78V94M98 94H134"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
            />
            {/* Side Laptop */}
            <rect
              x="192"
              y="52"
              width="38"
              height="28"
              rx="3"
              stroke="currentColor"
              strokeWidth="1.8"
            />
            <path
              d="M186 84H236L232 94H190L186 84Z"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinejoin="round"
            />
            {/* Ambient Lamp Silhouette */}
            <path
              d="M34 94V52L46 38"
              stroke="currentColor"
              strokeOpacity="0.6"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <circle cx="48" cy="37" r="4" fill="#2563EB" />
          </svg>
        </div>

        <div className="inline-flex items-center gap-1.5 text-[11px] font-mono-code font-semibold uppercase tracking-[0.14em] text-[#1D4ED8] dark:text-[#3B82F6]">
          <Monitor className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Desktop Experience Note</span>
        </div>

        <h2
          id="mobile-3d-overlay-title"
          className="font-display text-xl sm:text-2xl font-extrabold tracking-[-0.025em] leading-[1.15] mt-2"
        >
          There&rsquo;s more to explore on a bigger screen.
        </h2>

        <p className="mt-3 text-[14.5px] leading-[1.6] text-[#52524E] dark:text-[#A1A1AA]">
          This portfolio has an interactive 3D workspace designed for desktop. Open it on a laptop or desktop to experience the complete setup.
        </p>

        <div className="mt-6 flex items-center justify-end">
          <button
            type="button"
            data-testid="mobile-3d-overlay-dismiss"
            onClick={onDismiss}
            className="w-full sm:w-auto inline-flex items-center justify-center min-h-[44px] rounded-lg bg-[#0A0A0A] dark:bg-[#FAFAFA] hover:bg-[#1D4ED8] dark:hover:bg-[#3B82F6] dark:hover:text-white px-5 py-2.5 text-[13.5px] font-semibold text-[#FAFAFA] dark:text-[#0A0A0A] transition-colors cursor-pointer"
          >
            Continue to Classic Portfolio
          </button>
        </div>
      </div>
    </div>
  );
};
