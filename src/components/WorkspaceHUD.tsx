import React from 'react';
import {
  ArrowLeft,
  Award,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Cpu,
  Frame,
  Headphones,
  Heart,
  LampDesk,
  Laptop,
  LayoutGrid,
  Monitor,
  RotateCcw,
  Share2,
  Smartphone,
  Sparkles,
  Sprout,
  Tablet,
  Volume2,
  X,
} from 'lucide-react';
import { PORTFOLIO_DATA } from '../data/portfolio';
import { clampFloatingLabelPosition } from '../scene/screenProjection';
import type { CompanionScreenPos, HoverPayload } from '../scene/WorkspaceEngine';
import type {
  FocusTarget,
  WorkspaceState,
} from '../state/workspaceState';

interface WorkspaceHUDProps {
  state: WorkspaceState;
  introReady: boolean;
  hover: HoverPayload | null;
  companionPos: CompanionScreenPos;
  cactusPos: CompanionScreenPos;
  binPos: CompanionScreenPos;
  onFocusTarget: (target: FocusTarget) => void;
  onExitFocus: () => void;
  onResetCamera: () => void;
  onToggleLamp: () => void;
  onToggleAudio: () => void;
  onChangeAudioVolume: (volume: number) => void;
  onOpenShareModal: () => void;
  onToggleHud: () => void;
  onSelectNote: (noteId: string | null) => void;
  onCycleNote: (direction: 1 | -1) => void;
  onSelectPoster: (posterId: string | null) => void;
  onCyclePoster: (direction: 1 | -1) => void;
  onTogglePosterLike: (posterId: string) => void;
  onDismissCompanion: () => void;
  onDismissCactus: () => void;
  onSwitchToClassic?: () => void;
}

export const WorkspaceHUD = React.memo<WorkspaceHUDProps>(({
  state,
  introReady,
  hover,
  companionPos,
  cactusPos,
  binPos,
  onFocusTarget,
  onExitFocus,
  onResetCamera,
  onToggleLamp,
  onToggleAudio,
  onChangeAudioVolume,
  onOpenShareModal,
  onToggleHud,
  onSelectNote,
  onCycleNote,
  onSelectPoster,
  onCyclePoster,
  onTogglePosterLike,
  onDismissCompanion,
  onDismissCactus,
  onSwitchToClassic,
}) => {
  const isOverview = state.focusedTarget === 'overview';
  const isDark = !state.isLampOn;
  const noteIndex = PORTFOLIO_DATA.achievements.findIndex(
    (n) => n.id === state.selectedNoteId,
  );
  const selectedNote =
    noteIndex >= 0 ? PORTFOLIO_DATA.achievements[noteIndex] : null;
  const posterIndex = PORTFOLIO_DATA.wallPosters.findIndex(
    (p) => p.id === state.selectedPosterId,
  );
  const selectedPoster =
    posterIndex >= 0 ? PORTFOLIO_DATA.wallPosters[posterIndex] : null;
  const selectedPosterLikes = selectedPoster
    ? state.posterLikes[selectedPoster.id] ?? selectedPoster.defaultLikes
    : 0;
  const selectedPosterLiked = selectedPoster
    ? Boolean(state.likedPosterIds[selectedPoster.id])
    : false;
  const companionMsg = PORTFOLIO_DATA.companionMessages[state.companionIndex];
  const cactusMsg = PORTFOLIO_DATA.cactusMessages[state.cactusIndex];

  const surfaceClass = isDark
    ? 'bg-[#121620]/95 text-zinc-100 border-zinc-800'
    : 'bg-[#FAF8F4]/95 text-zinc-900 border-zinc-300/90';

  const clampedBinPos =
    state.focusedTarget === 'bin' && binPos.visible
      ? clampFloatingLabelPosition({
          x: binPos.x,
          y: binPos.y,
          viewportWidth: typeof window !== 'undefined' ? window.innerWidth : 1280,
          viewportHeight: typeof window !== 'undefined' ? window.innerHeight : 800,
          offsetY: 16,
          halfLabelWidth: 122,
          labelHeight: 38,
          topSafePx: 68,
          bottomSafePx: state.hudCollapsed ? 32 : 82,
          edgePaddingPx: 14,
        })
      : null;

  const navItems: {
    id: FocusTarget;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
  }[] = [
    { id: 'overview', label: 'Desk', icon: LayoutGrid },
    { id: 'monitor', label: 'About', icon: Monitor },
    { id: 'laptop', label: 'Projects', icon: Laptop },
    { id: 'tablet', label: 'Resume', icon: Tablet },
    { id: 'phone', label: 'Contact', icon: Smartphone },
    { id: 'notebook', label: 'Skills', icon: BookOpen },
    { id: 'board', label: 'Awards', icon: Award },
    { id: 'poster', label: 'Posters', icon: Frame },
    { id: 'shelf', label: 'Shelf', icon: Sparkles },
    { id: 'cpu', label: 'CPU', icon: Cpu },
  ];

  return (
    <div className="pointer-events-none fixed inset-0 z-20 select-none">

      {/* Unboxed Architectural Studio Header (Overview only) */}
      {isOverview && (
        <header
          data-testid="workspace-header"
          className="pointer-events-none absolute top-4 left-4 right-4 md:right-auto md:left-6 md:w-[min(34rem,calc(100vw-24rem))] xl:left-1/2 xl:-translate-x-1/2 xl:w-[min(34rem,calc(100vw-46rem))]"
        >
          <div
            className={`transition-all duration-700 ease-out ${
              introReady
                ? 'opacity-100 translate-y-0'
                : 'opacity-0 -translate-y-3'
            }`}
          >
            <div className="flex flex-col md:items-start md:text-left xl:items-center xl:text-center">
              <div
                style={{ transitionDelay: '80ms' }}
                className={`text-[10.5px] font-mono-code font-semibold uppercase tracking-[0.28em] transition-all duration-500 ease-out ${
                  introReady
                    ? 'opacity-100 translate-y-0'
                    : 'opacity-0 translate-y-2'
                } ${
                  isDark
                    ? 'text-sky-300 drop-shadow-[0_1px_6px_rgba(0,0,0,0.65)]'
                    : 'text-amber-800'
                }`}
              >
                {PORTFOLIO_DATA.header.eyebrow}
              </div>

              <h1
                style={{ transitionDelay: '160ms' }}
                className={`font-display text-3xl sm:text-[38px] lg:text-[42px] font-extrabold tracking-[-0.035em] leading-[1.02] mt-1 transition-all duration-500 ease-out ${
                  introReady
                    ? 'opacity-100 translate-y-0'
                    : 'opacity-0 translate-y-3'
                } ${
                  isDark
                    ? 'text-white drop-shadow-[0_2px_12px_rgba(0,0,0,0.75)]'
                    : 'text-zinc-950'
                }`}
              >
                {PORTFOLIO_DATA.personal.name}
              </h1>

              <div
                style={{ transitionDelay: '240ms' }}
                className={`mt-1.5 flex flex-wrap md:justify-start xl:justify-center items-center gap-x-2.5 gap-y-1 text-xs sm:text-[13px] transition-all duration-500 ease-out ${
                  introReady
                    ? 'opacity-100 translate-y-0'
                    : 'opacity-0 translate-y-2'
                } ${
                  isDark
                    ? 'text-zinc-100 drop-shadow-[0_1px_6px_rgba(0,0,0,0.7)]'
                    : 'text-zinc-800'
                }`}
              >
                <span className="font-semibold">
                  {PORTFOLIO_DATA.personal.title}
                </span>
                <span className="opacity-40">•</span>
                <span
                  className={
                    isDark
                      ? 'text-emerald-300 font-medium'
                      : 'text-emerald-800 font-medium'
                  }
                >
                  {PORTFOLIO_DATA.header.availability}
                </span>
              </div>

              <p
                style={{ transitionDelay: '320ms' }}
                className={`text-[11px] mt-1 font-medium transition-all duration-500 ease-out ${
                  introReady
                    ? 'opacity-85 translate-y-0'
                    : 'opacity-0 translate-y-2'
                } ${
                  isDark
                    ? 'text-zinc-300 drop-shadow-[0_1px_4px_rgba(0,0,0,0.65)]'
                    : 'text-zinc-700'
                }`}
              >
                {PORTFOLIO_DATA.header.hint}
              </p>
            </div>
          </div>
        </header>
      )}

      {/* Top-Right Social Controls & Secondary Experience Switcher (Desktop Overview only) */}
      {isOverview && (
        <div
          style={{ transitionDelay: '240ms' }}
          className={`pointer-events-auto absolute top-4 right-4 hidden sm:flex flex-col items-end gap-2 transition-all duration-500 ease-out ${
            introReady ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-2'
          }`}
        >
          <div className="flex items-center gap-1.5">
            <a
              href={PORTFOLIO_DATA.personal.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              title="LinkedIn Profile"
              className={`px-2.5 py-1.5 rounded-xl border text-xs font-medium flex items-center gap-1.5 transition-colors shadow-sm ${surfaceClass} ${
                isDark ? 'hover:bg-zinc-800' : 'hover:bg-white'
              }`}
            >
              <svg
                viewBox="0 0 24 24"
                aria-hidden="true"
                className="w-4 h-4 shrink-0 text-[#0A66C2] dark:text-[#3B82F6]"
                fill="currentColor"
              >
                <path d="M6.94 8.5H3.56V19.5H6.94V8.5ZM5.25 3.5C4.14 3.5 3.25 4.39 3.25 5.5C3.25 6.6 4.14 7.5 5.25 7.5C6.35 7.5 7.25 6.6 7.25 5.5C7.25 4.39 6.35 3.5 5.25 3.5ZM20.44 13.02C20.44 9.88 18.76 8.22 16.16 8.22C14.37 8.22 13.48 9.2 13.02 9.93V8.5H9.65C9.7 9.48 9.65 19.5 9.65 19.5H13.02V13.36C13.02 13.02 13.05 12.69 13.15 12.45C13.42 11.78 14.03 11.09 15.07 11.09C16.41 11.09 17.06 12.11 17.06 13.6V19.5H20.44V13.02Z" />
              </svg>
              <span className="hidden md:inline">LinkedIn</span>
            </a>
            <a
              href={PORTFOLIO_DATA.personal.github}
              target="_blank"
              rel="noopener noreferrer"
              title="GitHub Repositories"
              className={`px-2.5 py-1.5 rounded-xl border text-xs font-medium flex items-center gap-1.5 transition-colors shadow-sm ${surfaceClass} ${
                isDark ? 'hover:bg-zinc-800' : 'hover:bg-white'
              }`}
            >
              <svg
                viewBox="0 0 24 24"
                aria-hidden="true"
                className="w-4 h-4 shrink-0 text-[#181717] dark:text-zinc-100"
                fill="currentColor"
              >
                <path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12" />
              </svg>
              <span className="hidden md:inline">GitHub</span>
            </a>
            <button
              type="button"
              onClick={onOpenShareModal}
              title="Share portfolio card"
              className={`px-2.5 py-1.5 rounded-xl border text-xs font-medium flex items-center gap-1.5 transition-colors cursor-pointer shadow-sm ${surfaceClass} ${
                isDark ? 'hover:bg-zinc-800' : 'hover:bg-white'
              }`}
            >
              <Share2 className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
              <span className="hidden md:inline">Share</span>
            </button>
          </div>

          {onSwitchToClassic && (
            <button
              type="button"
              data-testid="switch-to-classic-btn"
              onClick={onSwitchToClassic}
              aria-label="Too complex? Explore Classic Portfolio"
              className={`group hidden md:flex items-center justify-between gap-3.5 px-3.5 py-2 rounded-xl border text-left shadow-sm transition-all duration-150 cursor-pointer ${surfaceClass} ${
                isDark
                  ? 'hover:border-zinc-500 hover:bg-[#171C28]'
                  : 'hover:border-zinc-400 hover:bg-white'
              }`}
            >
              <div className="min-w-0 leading-tight">
                <span className="block text-[10.5px] font-mono-code font-semibold uppercase tracking-[0.08em] opacity-65">
                  Too complex?
                </span>
                <span className="block text-[11.5px] opacity-85 mt-0.5 whitespace-nowrap">
                  Prefer a simpler way?
                </span>
              </div>
              <span
                className={`inline-flex items-center gap-1 text-[12px] font-semibold whitespace-nowrap shrink-0 px-2.5 py-1 rounded-lg transition-colors ${
                  isDark
                    ? 'bg-zinc-100 text-zinc-900 group-hover:bg-white'
                    : 'bg-[#0A0A0A] text-white group-hover:bg-[#1D4ED8]'
                }`}
              >
                <span>Explore Classic Portfolio</span>
                <span
                  aria-hidden="true"
                  className="transition-transform duration-150 group-hover:translate-x-0.5"
                >
                  →
                </span>
              </span>
            </button>
          )}
        </div>
      )}

      {/* Focused View Top Return Bar — Button Only (No Current Object Label) */}
      {!isOverview && (
        <div className="pointer-events-auto absolute top-4 left-4 right-4 flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={onExitFocus}
            data-testid="back-to-desk-btn"
            className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shadow-md ${
              isDark
                ? 'bg-zinc-100 text-zinc-900 border-white hover:bg-white'
                : 'bg-zinc-900 text-white border-zinc-950 hover:bg-zinc-800'
            }`}
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            {PORTFOLIO_DATA.hud.backToDesk}
          </button>

          {state.focusedTarget === 'board' && !selectedNote && (
            <div
              className={`px-3 py-1.5 rounded-xl border shadow-sm text-xs opacity-85 ${surfaceClass}`}
            >
              {PORTFOLIO_DATA.hud.boardHint}
            </div>
          )}

          {state.focusedTarget === 'photoFrame' && (
            <div
              className={`px-3.5 py-2 rounded-xl border shadow-sm text-xs ${surfaceClass}`}
            >
              <span className="font-semibold">
                {PORTFOLIO_DATA.photoFrame.title}
              </span>
              <span className="opacity-70 ml-2">
                {PORTFOLIO_DATA.photoFrame.caption}
              </span>
            </div>
          )}

          {state.focusedTarget === 'poster' && !selectedPoster && (
            <div
              className={`px-3 py-1.5 rounded-xl border shadow-sm text-xs opacity-85 ${surfaceClass}`}
            >
              {PORTFOLIO_DATA.hud.posterHint}
            </div>
          )}

          {state.focusedTarget === 'poster' && selectedPoster && (
            <div
              className={`px-3.5 py-1.5 rounded-xl border shadow-sm text-xs ${surfaceClass}`}
            >
              <span className="font-mono-code text-[11px] opacity-70 mr-2">
                {selectedPoster.tag}
              </span>
              <span className="font-medium opacity-90">{selectedPoster.quote}</span>
            </div>
          )}

          {state.focusedTarget === 'shelf' && (
            <div
              className={`px-3.5 py-1.5 rounded-xl border shadow-sm text-xs opacity-90 ${surfaceClass}`}
            >
              {PORTFOLIO_DATA.hud.shelfHint}
            </div>
          )}
        </div>
      )}

      {/* Workstation System Info Card (CPU Tower Focus) */}
      {state.focusedTarget === 'cpu' && (
        <aside
          aria-label="Workstation System Information"
          data-testid="cpu-system-info"
          className={`pointer-events-auto fixed top-16 right-4 w-[min(22rem,calc(100vw-2rem))] rounded-2xl border p-4 shadow-xl ${surfaceClass}`}
        >
          <div className="flex items-start justify-between gap-3 border-b pb-3 border-current/10">
            <div className="flex items-center gap-2.5 min-w-0">
              <div
                className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                  isDark
                    ? 'bg-sky-500/15 text-sky-300'
                    : 'bg-sky-50 text-sky-700'
                }`}
              >
                <Cpu className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <div className="text-[10px] font-mono-code uppercase tracking-wider opacity-65">
                  System Information
                </div>
                <h2 className="font-display text-sm font-bold leading-tight truncate">
                  {PORTFOLIO_DATA.systemSpecs.workstationName}
                </h2>
              </div>
            </div>
            <span
              className={`px-2 py-0.5 rounded-md text-[10px] font-mono-code font-semibold shrink-0 ${
                isDark
                  ? 'bg-emerald-500/15 text-emerald-300'
                  : 'bg-emerald-100 text-emerald-800'
              }`}
            >
              Online
            </span>
          </div>

          <p className="text-[11px] opacity-75 mt-2.5">
            {PORTFOLIO_DATA.systemSpecs.chassis}
          </p>

          <dl className="mt-3 space-y-1.5 text-xs">
            {[
              ['Processor', PORTFOLIO_DATA.systemSpecs.processor],
              ['Graphics', PORTFOLIO_DATA.systemSpecs.graphics],
              ['Memory', PORTFOLIO_DATA.systemSpecs.memory],
              ['Storage', PORTFOLIO_DATA.systemSpecs.storage],
              ['Cooling', PORTFOLIO_DATA.systemSpecs.cooling],
              ['Operating System', PORTFOLIO_DATA.systemSpecs.os],
            ].map(([label, value]) => (
              <div
                key={label}
                className={`flex items-center justify-between gap-3 px-2.5 py-1.5 rounded-lg border ${
                  isDark
                    ? 'bg-zinc-900/70 border-zinc-800'
                    : 'bg-white/80 border-zinc-200/80'
                }`}
              >
                <dt className="text-[11px] opacity-65 shrink-0">{label}</dt>
                <dd className="font-mono-code text-[11px] font-semibold text-right truncate">
                  {value}
                </dd>
              </div>
            ))}
          </dl>

          <div className="mt-3 pt-3 border-t border-current/10 flex items-center justify-between gap-2">
            <span className="text-[10px] font-mono-code opacity-60">
              Wired via DisplayPort → Monitor
            </span>
            <button
              type="button"
              onClick={() => onFocusTarget('monitor')}
              className={`px-2.5 py-1.5 rounded-lg text-[11px] font-semibold flex items-center gap-1.5 transition-colors cursor-pointer shrink-0 ${
                isDark
                  ? 'bg-zinc-100 text-zinc-900 hover:bg-white'
                  : 'bg-zinc-900 text-white hover:bg-zinc-800'
              }`}
            >
              <Monitor className="w-3 h-3" />
              Open Studio Monitor
            </button>
          </div>
        </aside>
      )}

      {/* Bottom Sticky-Note Traversal Arrows (Wall Board Focus) */}
      {state.focusedTarget === 'board' && (
        <div
          className={`pointer-events-auto fixed left-1/2 -translate-x-1/2 flex items-center gap-1.5 px-2 py-1.5 rounded-full border shadow-lg transition-all duration-300 ${surfaceClass} ${
            state.hudCollapsed ? 'bottom-4' : 'bottom-16'
          }`}
        >
          <button
            type="button"
            onClick={() => onCycleNote(-1)}
            aria-label="Previous sticky note"
            title="Previous sticky note"
            className={`w-8 h-8 rounded-full flex items-center justify-center transition-colors cursor-pointer ${
              isDark
                ? 'hover:bg-zinc-800 text-zinc-100'
                : 'hover:bg-zinc-200/80 text-zinc-900'
            }`}
          >
            <ChevronLeft className="w-4 h-4" />
          </button>

          <div className="px-2 flex items-center gap-2 text-xs whitespace-nowrap">
            {selectedNote ? (
              <>
                <span className="font-mono-code text-[11px] opacity-65">
                  {noteIndex + 1} / {PORTFOLIO_DATA.achievements.length}
                </span>
                <span className="font-display font-semibold max-w-[170px] sm:max-w-[240px] truncate">
                  {selectedNote.title}
                </span>
                <button
                  type="button"
                  onClick={() => onSelectNote(null)}
                  aria-label="Zoom out to full board"
                  title="Zoom out to full board"
                  className={`ml-0.5 px-2 py-0.5 rounded-full text-[11px] font-medium transition-colors cursor-pointer ${
                    isDark
                      ? 'bg-zinc-800 text-zinc-200 hover:bg-zinc-700'
                      : 'bg-zinc-200/80 text-zinc-800 hover:bg-zinc-300/80'
                  }`}
                >
                  All
                </button>
              </>
            ) : (
              <span className="font-medium opacity-80">
                All Notes ({PORTFOLIO_DATA.achievements.length})
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={() => onCycleNote(1)}
            aria-label="Next sticky note"
            title="Next sticky note"
            className={`w-8 h-8 rounded-full flex items-center justify-center transition-colors cursor-pointer ${
              isDark
                ? 'hover:bg-zinc-800 text-zinc-100'
                : 'hover:bg-zinc-200/80 text-zinc-900'
            }`}
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Bottom Wall Poster Gallery & Independent Live Like Bar */}
      {state.focusedTarget === 'poster' && (
        <div
          data-testid="poster-like-bar"
          className={`pointer-events-auto fixed left-1/2 -translate-x-1/2 flex items-center gap-1.5 px-2.5 py-1.5 rounded-full border shadow-lg transition-all duration-300 ${surfaceClass} ${
            state.hudCollapsed ? 'bottom-4' : 'bottom-16'
          }`}
        >
          <button
            type="button"
            onClick={() => onCyclePoster(-1)}
            aria-label="Previous poster"
            title="Previous poster"
            className={`w-8 h-8 rounded-full flex items-center justify-center transition-colors cursor-pointer ${
              isDark
                ? 'hover:bg-zinc-800 text-zinc-100'
                : 'hover:bg-zinc-200/80 text-zinc-900'
            }`}
          >
            <ChevronLeft className="w-4 h-4" />
          </button>

          <div className="px-2 flex items-center gap-2 text-xs whitespace-nowrap">
            {selectedPoster ? (
              <>
                <span className="font-mono-code text-[11px] opacity-65">
                  {posterIndex + 1} / {PORTFOLIO_DATA.wallPosters.length}
                </span>
                <span className="font-display font-semibold max-w-[160px] sm:max-w-[220px] truncate">
                  {selectedPoster.title}
                </span>
                <button
                  type="button"
                  data-testid="poster-all-btn"
                  onClick={() => onSelectPoster(null)}
                  aria-label="Zoom out to all wall posters"
                  title="Zoom out to all wall posters"
                  className={`ml-0.5 px-2 py-0.5 rounded-full text-[11px] font-medium transition-colors cursor-pointer ${
                    isDark
                      ? 'bg-zinc-800 text-zinc-200 hover:bg-zinc-700'
                      : 'bg-zinc-200/80 text-zinc-800 hover:bg-zinc-300/80'
                  }`}
                >
                  All
                </button>
              </>
            ) : (
              <span className="font-medium opacity-80">
                All Posters ({PORTFOLIO_DATA.wallPosters.length})
              </span>
            )}
          </div>

          {selectedPoster && (
            <button
              type="button"
              data-testid="poster-like-btn"
              onClick={() => onTogglePosterLike(selectedPoster.id)}
              aria-pressed={selectedPosterLiked}
              aria-label={selectedPosterLiked ? 'Unlike poster' : 'Like poster'}
              className={`px-3 py-1 rounded-full text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap ${
                selectedPosterLiked
                  ? 'bg-rose-500 text-white hover:bg-rose-600'
                  : isDark
                    ? 'bg-zinc-800 text-zinc-100 hover:bg-zinc-700'
                    : 'bg-zinc-200/85 text-zinc-900 hover:bg-zinc-300'
              }`}
            >
              <Heart
                className={`w-3.5 h-3.5 ${selectedPosterLiked ? 'fill-current' : 'text-rose-500'}`}
              />
              <span>{selectedPosterLiked ? 'Liked' : 'Like'}</span>
              <span className="font-mono-code font-bold">{selectedPosterLikes}</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => onCyclePoster(1)}
            aria-label="Next poster"
            title="Next poster"
            className={`w-8 h-8 rounded-full flex items-center justify-center transition-colors cursor-pointer ${
              isDark
                ? 'hover:bg-zinc-800 text-zinc-100'
                : 'hover:bg-zinc-200/80 text-zinc-900'
            }`}
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Trash Bin Spatial Caption Anchored Directly Below 3D Trashcan */}
      {clampedBinPos && (
        <div
          data-testid="bin-easter-egg-caption"
          className={`pointer-events-auto fixed -translate-x-1/2 px-4 py-2 rounded-full border shadow-lg text-xs sm:text-[13px] font-medium whitespace-nowrap transition-opacity duration-200 ${surfaceClass}`}
          style={{
            left: clampedBinPos.left,
            top: clampedBinPos.top,
          }}
        >
          <span
            aria-hidden="true"
            className={`absolute -top-[5px] left-1/2 -translate-x-1/2 w-2.5 h-2.5 rotate-45 border-l border-t ${
              isDark
                ? 'bg-[#121620] border-zinc-800'
                : 'bg-[#FAF8F4] border-zinc-300/90'
            }`}
          />
          <span className="relative z-10">{PORTFOLIO_DATA.hud.binLabel}</span>
        </div>
      )}

      {/* Bottom Curated Library Legend (Wall Shelf Focus) */}
      {state.focusedTarget === 'shelf' && (
        <div
          data-testid="shelf-showcase-bar"
          className={`pointer-events-auto fixed left-1/2 -translate-x-1/2 flex flex-wrap sm:flex-nowrap items-center justify-center gap-1.5 px-2.5 py-1.5 rounded-2xl border shadow-lg transition-all duration-300 max-w-[calc(100vw-2rem)] ${surfaceClass} ${
            state.hudCollapsed ? 'bottom-4' : 'bottom-20'
          }`}
        >
          {Array.from(new Set(PORTFOLIO_DATA.shelfBooks.map((b) => b.genre))).map((genre) => {
            const count = PORTFOLIO_DATA.shelfBooks.filter((b) => b.genre === genre).length;
            return (
              <div
                key={genre}
                className={`px-2.5 py-1 rounded-xl border text-[11px] flex items-center gap-1.5 whitespace-nowrap shrink-0 ${
                  isDark
                    ? 'bg-zinc-900/75 border-zinc-800 text-zinc-100'
                    : 'bg-white/90 border-zinc-200/80 text-zinc-900'
                }`}
              >
                <span className="font-display font-semibold">{genre}</span>
                <span className="opacity-55 font-mono-code text-[10px]">
                  · {count} {count === 1 ? 'book' : 'books'}
                </span>
              </div>
            );
          })}
        </div>
      )}

      {/* Companion Automaton Speech Bubble */}
      {state.companionVisible && companionPos.visible && isOverview && (
        <div
          className="pointer-events-auto absolute -translate-x-1/2 -translate-y-full pb-2 transition-opacity duration-200"
          style={{
            left: Math.min(Math.max(companionPos.x, 140), window.innerWidth - 140),
            top: Math.max(companionPos.y, 110),
          }}
        >
          <div className={`w-64 p-3 rounded-xl border shadow-md text-xs ${surfaceClass}`}>
            <div className="flex items-start justify-between gap-2">
              <span className="font-display font-semibold">
                {PORTFOLIO_DATA.workspaceMeta.companionName}
              </span>
              <button
                type="button"
                onClick={onDismissCompanion}
                aria-label="Dismiss companion greeting"
                className="opacity-60 hover:opacity-100 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
            <p className="font-medium mt-1">{companionMsg.greeting}</p>
            <p className="opacity-75 mt-1 leading-relaxed">{companionMsg.fact}</p>
          </div>
        </div>
      )}

      {/* Cactus Low-Maintenance Personality Speech Bubble */}
      {state.cactusVisible && cactusPos.visible && isOverview && cactusMsg && (
        <div
          className="pointer-events-auto absolute -translate-x-1/2 -translate-y-full pb-2 transition-opacity duration-200"
          style={{
            left: Math.min(Math.max(cactusPos.x, 155), window.innerWidth - 155),
            top: Math.max(cactusPos.y, 120),
          }}
        >
          <div className={`w-72 p-3 rounded-xl border shadow-md text-xs ${surfaceClass}`}>
            <div className="flex items-start justify-between gap-2">
              <span className="font-display font-semibold flex items-center gap-1.5 text-emerald-700 dark:text-emerald-400">
                <Sprout className="w-3.5 h-3.5 shrink-0" />
                {cactusMsg.title}
              </span>
              <button
                type="button"
                onClick={onDismissCactus}
                aria-label="Dismiss cactus philosophy"
                className="opacity-60 hover:opacity-100 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
            <p className="opacity-85 mt-1.5 leading-relaxed">{cactusMsg.note}</p>
          </div>
        </div>
      )}

      {/* Compact Solid Black Opaque Hover Popup */}
      {hover && (isOverview || hover.kind === 'note' || hover.kind === 'poster') && (
        <div
          data-testid="hover-popup"
          className="pointer-events-none fixed z-30 bg-[#090A0D] text-white border border-zinc-800 px-2.5 py-1 rounded-md shadow-lg text-[11.5px] font-medium whitespace-nowrap"
          style={{
            left: Math.min(hover.x + 14, window.innerWidth - 260),
            top: Math.max(hover.y - 34, 12),
          }}
        >
          {hover.label}
        </div>
      )}

      {/* Bottom-Right Expandable Corner Blob Dock */}
      <div className="pointer-events-none fixed bottom-4 right-4 flex items-center justify-end max-w-[calc(100vw-2rem)]">
        <div
          className={`pointer-events-auto flex items-center rounded-full border shadow-lg transition-all duration-300 ease-out overflow-x-auto max-w-full ${surfaceClass} ${
            state.hudCollapsed ? 'p-1' : 'gap-0.5 sm:gap-1 p-1 sm:p-1.5 pl-2'
          }`}
        >
          {!state.hudCollapsed && (
            <>
              {navItems.map((item) => {
                const Icon = item.icon;
                const active = state.focusedTarget === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onFocusTarget(item.id)}
                    title={item.label}
                    aria-label={item.label}
                    className={`px-1.5 sm:px-2.5 py-1.5 rounded-full text-xs font-medium flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                      active
                        ? isDark
                          ? 'bg-zinc-100 text-zinc-900'
                          : 'bg-zinc-900 text-white'
                        : isDark
                          ? 'text-zinc-300 hover:bg-zinc-800'
                          : 'text-zinc-700 hover:bg-zinc-200/70'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5 shrink-0" />
                    <span className="hidden sm:inline">{item.label}</span>
                  </button>
                );
              })}

              <div
                className={`w-px h-5 mx-0.5 sm:mx-1 shrink-0 ${
                  isDark ? 'bg-zinc-700' : 'bg-zinc-300'
                }`}
              />

              <button
                type="button"
                onClick={onResetCamera}
                title="Reset camera framing"
                aria-label="Reset camera framing"
                className={`px-1.5 sm:px-2.5 py-1.5 rounded-full text-xs font-medium flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  isDark
                    ? 'text-zinc-300 hover:bg-zinc-800'
                    : 'text-zinc-700 hover:bg-zinc-200/70'
                }`}
              >
                <RotateCcw className="w-3.5 h-3.5 shrink-0" />
                <span className="hidden lg:inline">Reset</span>
              </button>

              <div className="flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  onClick={onToggleAudio}
                  title={state.audioPlaying ? 'Pause ambient studio audio' : 'Play ambient studio audio'}
                  aria-label={state.audioPlaying ? 'Pause ambient studio audio' : 'Play ambient studio audio'}
                  className={`px-1.5 sm:px-2.5 py-1.5 rounded-full text-xs font-medium flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    state.audioPlaying
                      ? isDark
                        ? 'bg-emerald-500/20 text-emerald-300 hover:bg-emerald-500/30'
                        : 'bg-emerald-100 text-emerald-900 hover:bg-emerald-200'
                      : isDark
                        ? 'text-zinc-300 hover:bg-zinc-800'
                        : 'text-zinc-700 hover:bg-zinc-200/70'
                  }`}
                >
                  {state.audioPlaying ? (
                    <Volume2 className="w-3.5 h-3.5 shrink-0" />
                  ) : (
                    <Headphones className="w-3.5 h-3.5 shrink-0" />
                  )}
                  <span className="hidden md:inline">
                    {state.audioPlaying ? 'Audio On' : 'Audio'}
                  </span>
                </button>

                {state.audioPlaying && (
                  <input
                    type="range"
                    min={0}
                    max={1}
                    step={0.05}
                    value={state.audioVolume}
                    onChange={(e) => onChangeAudioVolume(Number(e.target.value))}
                    aria-label="Ambient audio volume"
                    className="w-12 sm:w-14 accent-emerald-600 cursor-pointer"
                  />
                )}
              </div>

              <button
                type="button"
                onClick={onToggleLamp}
                title={
                  state.isLampOn
                    ? 'Switch to Dark Mode (Turns Desk Lamp On)'
                    : 'Switch to Light Mode (Turns Desk Lamp Off)'
                }
                aria-label={
                  state.isLampOn
                    ? 'Switch to Dark Mode (Desk Lamp Off)'
                    : 'Switch to Light Mode (Desk Lamp On)'
                }
                className={`px-2 sm:px-2.5 py-1.5 rounded-full text-xs font-medium flex items-center gap-1 sm:gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  state.isLampOn
                    ? 'bg-zinc-200/80 text-zinc-900 hover:bg-zinc-300/80'
                    : 'bg-amber-500/20 text-amber-300 hover:bg-amber-500/30'
                }`}
              >
                <LampDesk className="w-3.5 h-3.5 shrink-0" />
                <span className="sm:hidden text-[11px] whitespace-nowrap">
                  {state.isLampOn ? 'Light' : 'Lamp'}
                </span>
                <span className="hidden sm:inline whitespace-nowrap">
                  {state.isLampOn ? 'Light · Lamp Off' : 'Dark · Lamp On'}
                </span>
              </button>

              <div
                className={`w-px h-5 mx-0.5 shrink-0 ${
                  isDark ? 'bg-zinc-700' : 'bg-zinc-300'
                }`}
              />
            </>
          )}

          <button
            type="button"
            onClick={onToggleHud}
            aria-expanded={!state.hudCollapsed}
            aria-label={state.hudCollapsed ? 'Show Controls' : 'Hide Controls'}
            title={state.hudCollapsed ? 'Show Controls' : 'Hide Controls'}
            className={`w-9 h-9 rounded-full flex items-center justify-center transition-colors cursor-pointer shrink-0 ${
              isDark
                ? 'hover:bg-zinc-800 text-zinc-100'
                : 'hover:bg-zinc-200/80 text-zinc-900'
            }`}
          >
            {state.hudCollapsed ? (
              <ChevronLeft className="w-4 h-4" />
            ) : (
              <ChevronRight className="w-4 h-4" />
            )}
          </button>
        </div>
      </div>
    </div>
  );
});
