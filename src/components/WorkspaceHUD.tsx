import React from 'react';
import {
  Award,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Cpu,
  Github,
  Headphones,
  LampDesk,
  Laptop,
  LayoutGrid,
  Linkedin,
  Monitor,
  RotateCcw,
  Share2,
  Smartphone,
  Sprout,
  Tablet,
  Volume2,
  X,
} from 'lucide-react';
import { PORTFOLIO_DATA } from '../data/portfolio';
import { getFocusLabel } from '../scene/cameraMath';
import type { CompanionScreenPos, HoverPayload } from '../scene/WorkspaceEngine';
import type {
  FocusTarget,
  WorkspaceState,
} from '../state/workspaceState';

interface WorkspaceHUDProps {
  state: WorkspaceState;
  hover: HoverPayload | null;
  companionPos: CompanionScreenPos;
  cactusPos: CompanionScreenPos;
  onFocusTarget: (target: FocusTarget) => void;
  onExitFocus: () => void;
  onResetCamera: () => void;
  onToggleLamp: () => void;
  onToggleAudio: () => void;
  onChangeAudioVolume: (volume: number) => void;
  onOpenShareModal: () => void;
  onToggleHud: () => void;
  onSelectNote: (noteId: string | null) => void;
  onDismissCompanion: () => void;
  onDismissCactus: () => void;
}

export const WorkspaceHUD: React.FC<WorkspaceHUDProps> = ({
  state,
  hover,
  companionPos,
  cactusPos,
  onFocusTarget,
  onExitFocus,
  onResetCamera,
  onToggleLamp,
  onToggleAudio,
  onChangeAudioVolume,
  onOpenShareModal,
  onToggleHud,
  onSelectNote,
  onDismissCompanion,
  onDismissCactus,
}) => {
  const isOverview = state.focusedTarget === 'overview';
  const isDark = !state.isLampOn;
  const selectedNote =
    PORTFOLIO_DATA.achievements.find((n) => n.id === state.selectedNoteId) ?? null;
  const companionMsg = PORTFOLIO_DATA.companionMessages[state.companionIndex];
  const cactusMsg = PORTFOLIO_DATA.cactusMessages[state.cactusIndex];

  const surfaceClass = isDark
    ? 'bg-[#121620]/95 text-zinc-100 border-zinc-800'
    : 'bg-[#FAF8F4]/95 text-zinc-900 border-zinc-300/90';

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
    { id: 'cpu', label: 'CPU', icon: Cpu },
  ];

  return (
    <div className="pointer-events-none fixed inset-0 z-20 select-none">

      {/* Restored Overview Header & Intro */}
      {isOverview && (
        <header className="pointer-events-none absolute top-5 left-6 max-w-md pr-4">
          <div
            className={`inline-block text-[11px] font-mono-code uppercase tracking-[0.18em] ${
              isDark ? 'text-amber-300/90' : 'text-amber-800/85'
            }`}
          >
            {PORTFOLIO_DATA.personal.title}
          </div>
          <h1
            className={`font-display text-2xl sm:text-3xl font-bold tracking-tight mt-0.5 leading-tight ${
              isDark ? 'text-zinc-100' : 'text-zinc-900'
            }`}
          >
            {PORTFOLIO_DATA.personal.name}
          </h1>
          <p
            className={`text-xs sm:text-[13px] leading-relaxed mt-1.5 ${
              isDark ? 'text-zinc-300/85' : 'text-zinc-700/90'
            }`}
          >
            {PORTFOLIO_DATA.personal.tagline}
          </p>
        </header>
      )}

      {/* Subtle Top-Right Social & Share Controls (Overview only) */}
      {isOverview && (
        <div className="pointer-events-auto absolute top-4 right-4 hidden sm:flex items-center gap-1.5">
          <a
            href={PORTFOLIO_DATA.personal.linkedin}
            target="_blank"
            rel="noopener noreferrer"
            title="LinkedIn Profile"
            className={`px-2.5 py-1.5 rounded-xl border text-xs font-medium flex items-center gap-1.5 transition-colors shadow-sm ${surfaceClass} ${
              isDark ? 'hover:bg-zinc-800' : 'hover:bg-white'
            }`}
          >
            <span className="w-4 h-4 rounded-[5px] bg-[#0A66C2] text-white flex items-center justify-center shrink-0">
              <Linkedin className="w-2.5 h-2.5" />
            </span>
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
            <span className="w-4 h-4 rounded-[5px] bg-[#6E40C9] text-white flex items-center justify-center shrink-0">
              <Github className="w-2.5 h-2.5" />
            </span>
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
      )}

      {/* Focused View Top Return Bar */}
      {!isOverview && (
        <div className="pointer-events-auto absolute top-4 left-4 right-4 flex flex-wrap items-center justify-between gap-3">
          <div
            className={`inline-flex items-center gap-3 px-3.5 py-2 rounded-xl border shadow-sm ${surfaceClass}`}
          >
            <button
              type="button"
              onClick={onExitFocus}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                isDark
                  ? 'bg-zinc-100 text-zinc-900 hover:bg-white'
                  : 'bg-zinc-900 text-white hover:bg-zinc-800'
              }`}
            >
              Back to Desk
            </button>
            <span className="text-xs font-medium opacity-80 whitespace-nowrap">
              {getFocusLabel(state.focusedTarget)}
            </span>
          </div>

          {state.focusedTarget === 'board' && !selectedNote && (
            <div
              className={`px-3 py-1.5 rounded-xl border shadow-sm text-xs opacity-85 ${surfaceClass}`}
            >
              Click any sticky note on the wall board to zoom in
            </div>
          )}

          {state.focusedTarget === 'board' && selectedNote && (
            <button
              type="button"
              onClick={() => onSelectNote(null)}
              className={`px-3 py-1.5 rounded-xl border shadow-sm text-xs font-semibold cursor-pointer ${surfaceClass}`}
            >
              Full Wall Board
            </button>
          )}

          {state.focusedTarget === 'bin' && (
            <div
              className={`px-3.5 py-2 rounded-xl border shadow-sm text-xs ${surfaceClass}`}
            >
              <span className="font-semibold">Empty Trash Can</span>
              <span className="opacity-65 ml-2 font-mono-code">
                “I never make mistakes”
              </span>
            </div>
          )}
        </div>
      )}

      {/* Selected Achievement Note Inspection Card */}
      {state.focusedTarget === 'board' && selectedNote && (
        <div className="pointer-events-auto absolute top-16 right-4 max-w-sm">
          <div className={`p-4 rounded-xl border shadow-md ${surfaceClass}`}>
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="text-[11px] font-mono-code opacity-65">
                  {selectedNote.year} · {selectedNote.category}
                </div>
                <h3 className="font-display text-base font-bold mt-0.5">
                  {selectedNote.title}
                </h3>
                <div className="text-xs font-medium opacity-80">
                  {selectedNote.subtitle}
                </div>
              </div>
              <button
                type="button"
                onClick={() => onSelectNote(null)}
                aria-label="Close note details"
                className="p-1 rounded-lg opacity-65 hover:opacity-100 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-xs leading-relaxed opacity-85 mt-2">
              {selectedNote.description}
            </p>
          </div>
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

      {/* Minimal Hover Tooltip */}
      {hover && (isOverview || hover.kind === 'note') && (
        <div
          className={`pointer-events-none fixed z-30 px-2.5 py-1.5 rounded-lg border shadow-sm text-xs ${surfaceClass}`}
          style={{
            left: Math.min(hover.x + 14, window.innerWidth - 220),
            top: Math.max(hover.y - 36, 12),
          }}
        >
          <div className="font-display font-semibold leading-tight whitespace-nowrap">
            {hover.label}
          </div>
          {hover.sublabel && (
            <div className="text-[11px] opacity-65 whitespace-nowrap">
              {hover.sublabel}
            </div>
          )}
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
                    ? 'Switch to Dark Mode (Desk Lamp primary lighting)'
                    : 'Switch to Light Mode (Room lighting on)'
                }
                aria-label={state.isLampOn ? 'Lamp On' : 'Lamp Off'}
                className={`px-2 sm:px-2.5 py-1.5 rounded-full text-xs font-medium flex items-center gap-1 sm:gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  state.isLampOn
                    ? 'bg-amber-100 text-amber-900 hover:bg-amber-200'
                    : 'bg-amber-500/20 text-amber-300 hover:bg-amber-500/30'
                }`}
              >
                <LampDesk className="w-3.5 h-3.5 shrink-0" />
                <span className="sm:hidden text-[11px] whitespace-nowrap">
                  {state.isLampOn ? 'On' : 'Off'}
                </span>
                <span className="hidden sm:inline whitespace-nowrap">
                  {state.isLampOn ? 'Lamp On' : 'Lamp Off'}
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
};
