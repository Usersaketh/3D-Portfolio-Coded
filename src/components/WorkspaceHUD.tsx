import React from 'react';
import {
  Award,
  BookOpen,
  ChevronDown,
  ChevronUp,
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
  Tablet,
  Trash2,
  Volume2,
  X,
} from 'lucide-react';
import { PORTFOLIO_DATA } from '../data/portfolio';
import { getFocusLabel } from '../scene/cameraMath';
import type { CompanionScreenPos, HoverPayload } from '../scene/WorkspaceEngine';
import type {
  FocusTarget,
  NotebookSpread,
  WorkspaceState,
} from '../state/workspaceState';

interface WorkspaceHUDProps {
  state: WorkspaceState;
  hover: HoverPayload | null;
  companionPos: CompanionScreenPos;
  onFocusTarget: (target: FocusTarget) => void;
  onExitFocus: () => void;
  onResetCamera: () => void;
  onToggleLamp: () => void;
  onToggleAudio: () => void;
  onChangeAudioVolume: (volume: number) => void;
  onOpenShareModal: () => void;
  onToggleHud: () => void;
  onSelectNote: (noteId: string | null) => void;
  onSelectNotebookSpread: (spread: NotebookSpread) => void;
  onDismissCompanion: () => void;
  onTriggerBin: () => void;
  onDismissBin: () => void;
}

export const WorkspaceHUD: React.FC<WorkspaceHUDProps> = ({
  state,
  hover,
  companionPos,
  onFocusTarget,
  onExitFocus,
  onResetCamera,
  onToggleLamp,
  onToggleAudio,
  onChangeAudioVolume,
  onOpenShareModal,
  onToggleHud,
  onSelectNote,
  onSelectNotebookSpread,
  onDismissCompanion,
  onTriggerBin,
  onDismissBin,
}) => {
  const isOverview = state.focusedTarget === 'overview';
  const isDark = !state.isLampOn;
  const selectedNote =
    PORTFOLIO_DATA.achievements.find((n) => n.id === state.selectedNoteId) ?? null;
  const companionMsg = PORTFOLIO_DATA.companionMessages[state.companionIndex];
  const binEgg = PORTFOLIO_DATA.binEasterEggs[state.binEasterEggIndex];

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
  ];

  return (
    <div className="pointer-events-none fixed inset-0 z-20 select-none">
      {/* Top-Center Unboxed Intro (Overview only) */}
      <div
        className={`absolute inset-x-0 top-[2.0%] md:top-[2.6%] flex flex-col items-center text-center px-6 transition-opacity duration-300 ${
          isOverview ? 'opacity-100' : 'opacity-0'
        }`}
      >
        <div
          className={`text-xs md:text-sm font-semibold tracking-wide transition-colors duration-300 ${
            isDark ? 'text-amber-300' : 'text-amber-800'
          }`}
        >
          {PORTFOLIO_DATA.personal.title}
        </div>
        <h1
          className={`font-display text-3xl sm:text-4xl md:text-[42px] font-bold tracking-tight mt-0.5 leading-[1.08] transition-colors duration-300 text-balance ${
            isDark ? 'text-zinc-50' : 'text-zinc-900'
          }`}
        >
          {PORTFOLIO_DATA.personal.name}
        </h1>
        <p
          className={`max-w-xl text-xs md:text-[13px] mt-1.5 leading-snug transition-colors duration-300 ${
            isDark ? 'text-zinc-300/90' : 'text-zinc-700'
          }`}
        >
          {PORTFOLIO_DATA.personal.tagline}
        </p>
      </div>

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
            <Linkedin className="w-3.5 h-3.5" />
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
            <Github className="w-3.5 h-3.5" />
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
            <Share2 className="w-3.5 h-3.5" />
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

          {state.focusedTarget === 'notebook' && (
            <div
              className={`inline-flex items-center gap-1 p-1 rounded-xl border shadow-sm ${surfaceClass}`}
            >
              {(
                [
                  { id: 'all', label: 'Full Spread' },
                  { id: 'left', label: 'Stack & Backend' },
                  { id: 'right', label: 'AI & Core CS' },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => onSelectNotebookSpread(opt.id)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                    state.notebookSpread === opt.id
                      ? isDark
                        ? 'bg-zinc-100 text-zinc-900'
                        : 'bg-zinc-900 text-white'
                      : 'opacity-70 hover:opacity-100'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          )}

          {state.focusedTarget === 'board' && !selectedNote && (
            <div
              className={`px-3 py-1.5 rounded-xl border shadow-sm text-xs opacity-85 ${surfaceClass}`}
            >
              Click any sticky note on the wall board to inspect details
            </div>
          )}
        </div>
      )}

      {/* Selected Achievement Note Inspection Card */}
      {state.focusedTarget === 'board' && selectedNote && (
        <div className="pointer-events-auto absolute top-4 right-4 max-w-sm">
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
          className="pointer-events-auto absolute -translate-x-1/2 -translate-y-full pb-2"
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

      {/* Recycle Bin Easter Egg Card */}
      {state.binEasterEggOpen && isOverview && (
        <div className="pointer-events-auto fixed bottom-24 right-5 max-w-xs z-30">
          <div className={`p-3.5 rounded-xl border shadow-lg text-xs ${surfaceClass}`}>
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-1.5">
                <Trash2 className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                <span className="font-mono-code text-[10px] opacity-70">
                  Recycle Bin · {binEgg.badge}
                </span>
              </div>
              <button
                type="button"
                onClick={onDismissBin}
                aria-label="Close recycle bin easter egg"
                className="opacity-60 hover:opacity-100 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
            <h3 className="font-display font-semibold text-sm mt-1">
              {binEgg.title}
            </h3>
            <p className="opacity-80 mt-1 leading-relaxed">{binEgg.detail}</p>
            <div className="mt-2.5 flex items-center justify-between gap-2">
              <span className="text-[10px] opacity-55">
                {state.binEasterEggIndex + 1} / {PORTFOLIO_DATA.binEasterEggs.length}
              </span>
              <button
                type="button"
                onClick={onTriggerBin}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-medium cursor-pointer transition-colors ${
                  isDark
                    ? 'bg-zinc-100 text-zinc-900 hover:bg-white'
                    : 'bg-zinc-900 text-white hover:bg-zinc-800'
                }`}
              >
                Dig Another
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Minimal Hover Tooltip */}
      {hover &&
        (isOverview || hover.kind === 'note') &&
        !(hover.kind === 'bin' && state.binEasterEggOpen) && (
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

      {/* Collapsible Bottom Control Dock */}
      <div className="pointer-events-auto fixed bottom-4 left-1/2 -translate-x-1/2 flex flex-col items-center max-w-[96vw]">
        <button
          type="button"
          onClick={onToggleHud}
          aria-expanded={!state.hudCollapsed}
          className={`mb-1.5 px-3 py-1 rounded-lg border text-[11px] font-medium flex items-center gap-1 cursor-pointer transition-colors ${surfaceClass}`}
        >
          {state.hudCollapsed ? (
            <>
              <ChevronUp className="w-3.5 h-3.5" />
              Show Controls
            </>
          ) : (
            <>
              <ChevronDown className="w-3.5 h-3.5" />
              Hide Controls
            </>
          )}
        </button>

        {!state.hudCollapsed && (
          <div
            className={`flex items-center gap-0.5 sm:gap-1 p-1 sm:p-1.5 rounded-2xl border shadow-md overflow-x-auto max-w-[96vw] ${surfaceClass}`}
          >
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
                  className={`px-1.5 sm:px-2.5 py-1.5 rounded-xl text-xs font-medium flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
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
              className={`px-1.5 sm:px-2.5 py-1.5 rounded-xl text-xs font-medium flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                isDark
                  ? 'text-zinc-300 hover:bg-zinc-800'
                  : 'text-zinc-700 hover:bg-zinc-200/70'
              }`}
            >
              <RotateCcw className="w-3.5 h-3.5 shrink-0" />
              <span className="hidden lg:inline">Reset Camera</span>
            </button>

            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                onClick={onToggleAudio}
                title={state.audioPlaying ? 'Pause ambient studio audio' : 'Play ambient studio audio'}
                aria-label={state.audioPlaying ? 'Pause ambient studio audio' : 'Play ambient studio audio'}
                className={`px-1.5 sm:px-2.5 py-1.5 rounded-xl text-xs font-medium flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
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
              className={`px-2 sm:px-2.5 py-1.5 rounded-xl text-xs font-medium flex items-center gap-1 sm:gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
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
          </div>
        )}
      </div>
    </div>
  );
};
