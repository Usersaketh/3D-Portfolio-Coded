import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Bot,
  BriefcaseBusiness,
  Code2,
  Compass,
  ExternalLink,
  FileText,
  Folder,
  Github,
  LineChart,
  Linkedin,
  Mail,
  ShieldCheck,
  Terminal,
  User,
} from 'lucide-react';
import { PORTFOLIO_DATA, type ProjectItem } from '../../data/portfolio';
import type { FocusTarget } from '../../state/workspaceState';

interface LaptopScreenProps {
  activeProjectId: string | null;
  isDark: boolean;
  onOpenProject: (id: string) => void;
  onReturnDesktop: () => void;
  onCycleProject: (dir: 1 | -1) => void;
  onFocusWorkspace?: (target: FocusTarget) => void;
  onTriggerCompanion?: () => void;
}

function getProjectIcon(id: string) {
  switch (id) {
    case 'grit-interview-hub':
      return Terminal;
    case 'resumegpt':
      return FileText;
    case 'worknix':
      return BriefcaseBusiness;
    case 'mas':
      return Bot;
    case 'friday':
      return Code2;
    case 'stockpulse':
      return LineChart;
    case 'odyssey':
      return Compass;
    case 'fake-news-detection':
    default:
      return ShieldCheck;
  }
}

/**
 * Renders a crisp miniature app-preview thumbnail inside each macOS Work card,
 * matching the live-preview card aesthetic of modern portfolio OS desktops.
 */
const ProjectMiniPreview: React.FC<{ project: ProjectItem }> = ({ project }) => {
  switch (project.id) {
    case 'grit-interview-hub':
      return (
        <div className="w-full h-full bg-[#0F172A] text-white p-1.5 flex flex-col justify-between">
          <div className="flex items-center justify-between text-[6px] text-slate-400">
            <span className="font-semibold text-blue-400">GRIT HUB</span>
            <span>DSA · SD</span>
          </div>
          <div>
            <div className="text-[8.5px] font-bold leading-tight text-white">
              Master Tech Interviews.
            </div>
            <div className="mt-1 flex gap-1">
              <span className="px-1 py-0.5 rounded bg-blue-600 text-[5.5px] font-semibold">
                Start Drill
              </span>
              <span className="px-1 py-0.5 rounded bg-slate-800 text-[5.5px] text-slate-300">
                92% Ready
              </span>
            </div>
          </div>
        </div>
      );
    case 'resumegpt':
      return (
        <div className="w-full h-full bg-[#F8FAFC] text-slate-900 p-1.5 flex gap-1.5 items-center border-b border-slate-100">
          <div className="flex-1 min-w-0">
            <div className="text-[7px] font-bold leading-tight">AI Resume & ATS</div>
            <div className="text-[5.5px] text-slate-500 mt-0.5">Gemini 2.5 Match</div>
            <span className="inline-block mt-1 px-1 py-0.5 rounded bg-amber-600 text-white text-[5.5px] font-semibold">
              Optimize PDF
            </span>
          </div>
          <div className="w-8 h-10 rounded bg-white border border-slate-200 p-0.5 flex flex-col gap-0.5 shrink-0 shadow-2xs">
            <div className="h-1 w-5 bg-slate-800 rounded-xs" />
            <div className="h-0.5 w-6 bg-slate-300 rounded-xs" />
            <div className="h-0.5 w-4 bg-slate-300 rounded-xs" />
            <div className="mt-auto text-[5px] font-bold text-emerald-700">96 ATS</div>
          </div>
        </div>
      );
    case 'worknix':
      return (
        <div className="w-full h-full bg-gradient-to-br from-[#062C22] to-[#0B1721] text-white p-1.5 flex flex-col justify-between">
          <span className="inline-flex items-center gap-1 self-start px-1 py-0.5 rounded-full bg-white/95 text-slate-900 text-[5.5px] font-semibold">
            <span className="w-1 h-1 rounded-full bg-emerald-500" />
            Active build
          </span>
          <div>
            <div className="text-[8.5px] font-bold leading-tight">Find Your Next Role.</div>
            <div className="text-[5.5px] text-emerald-300/90">Private + Govt Portal</div>
          </div>
        </div>
      );
    case 'mas':
      return (
        <div className="w-full h-full bg-[#F5F7FA] text-slate-900 p-1.5 flex flex-col justify-between">
          <div className="flex items-center justify-between text-[5.5px] text-slate-500">
            <span className="font-bold text-violet-700">MAS Graph</span>
            <span>FAISS + React</span>
          </div>
          <div className="flex items-center justify-between gap-1 my-auto">
            <div className="px-1 py-0.5 rounded bg-violet-600 text-white text-[5.5px] font-semibold">
              Router
            </div>
            <div className="h-px flex-1 bg-violet-300" />
            <div className="px-1 py-0.5 rounded bg-white border border-slate-200 text-[5.5px] font-semibold">
              FAISS
            </div>
          </div>
          <div className="text-[6px] text-slate-600 font-medium truncate">
            Multi-Agent Routing
          </div>
        </div>
      );
    case 'friday':
      return (
        <div className="w-full h-full bg-[#111318] text-white p-1.5 flex flex-col justify-between">
          <div className="flex items-center justify-between text-[5.5px] text-sky-400 font-mono-code">
            <span>F.R.I.D.A.Y</span>
            <span>ASYNC</span>
          </div>
          <div>
            <div className="text-[8px] font-bold leading-tight text-amber-300">
              PLANNER → EXEC
            </div>
            <div className="text-[5.5px] text-slate-300 mt-0.5">
              Voice · Sandbox · Vector Memory
            </div>
          </div>
        </div>
      );
    case 'stockpulse':
      return (
        <div className="w-full h-full bg-[#ECFDF5] text-slate-900 p-1.5 flex flex-col justify-between">
          <div className="flex items-center justify-between text-[5.5px]">
            <span className="font-bold text-teal-800">NSE / BSE ETL</span>
            <span className="text-teal-700 font-semibold">63+ Cos</span>
          </div>
          <div className="flex items-end gap-1 h-6 pt-1">
            {[45, 68, 52, 85, 74, 95].map((h, i) => (
              <div
                key={i}
                className="flex-1 rounded-t-xs bg-teal-600/85"
                style={{ height: `${h}%` }}
              />
            ))}
          </div>
        </div>
      );
    case 'odyssey':
      return (
        <div className="w-full h-full bg-[#F7F3EE] text-slate-900 p-1.5 flex flex-col justify-between">
          <div className="text-[5.5px] uppercase tracking-wider text-rose-700 font-semibold">
            Travel Log
          </div>
          <div className="text-[8px] font-bold leading-tight">
            Captured journeys, fast & secure.
          </div>
          <div className="text-[5.5px] text-slate-500">Spring Boot · MySQL</div>
        </div>
      );
    case 'fake-news-detection':
    default:
      return (
        <div className="w-full h-full bg-white text-slate-900 p-1.5 flex flex-col justify-between">
          <div className="flex items-center justify-between text-[5.5px]">
            <span className="font-bold text-indigo-700">ICRISD 2026</span>
            <span className="px-1 rounded bg-indigo-100 text-indigo-800 font-bold">
              88.87%
            </span>
          </div>
          <div>
            <div className="text-[7.5px] font-bold leading-tight">
              DeBERTa-v3 Verifier
            </div>
            <div className="text-[5.5px] text-slate-500">Evidence Retrieval</div>
          </div>
        </div>
      );
  }
};

export const LaptopScreen: React.FC<LaptopScreenProps> = ({
  activeProjectId,
  isDark,
  onOpenProject,
  onReturnDesktop,
  onCycleProject,
  onFocusWorkspace,
  onTriggerCompanion,
}) => {
  const { personal, projects, workspaceMeta } = PORTFOLIO_DATA;
  const activeProject = projects.find((p) => p.id === activeProjectId) ?? null;
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 15000);
    return () => window.clearInterval(timer);
  }, []);

  const formattedTime = new Intl.DateTimeFormat('en-IN', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
    timeZone: workspaceMeta.clockTimeZone,
  }).format(now);

  const rightRailItems = [
    {
      id: 'work',
      label: 'Work',
      icon: Folder,
      color: 'text-blue-600',
      bg: isDark ? 'bg-[#1D2432]' : 'bg-white',
      onClick: () => onReturnDesktop(),
    },
    {
      id: 'about',
      label: 'About me',
      icon: User,
      color: isDark ? 'text-zinc-200' : 'text-zinc-700',
      bg: isDark ? 'bg-[#1D2432]' : 'bg-white',
      onClick: () => onFocusWorkspace?.('monitor'),
    },
    {
      id: 'contact',
      label: 'Contact',
      icon: Mail,
      color: isDark ? 'text-zinc-200' : 'text-zinc-700',
      bg: isDark ? 'bg-[#1D2432]' : 'bg-white',
      onClick: () => onFocusWorkspace?.('phone'),
    },
    {
      id: 'github',
      label: 'GitHub',
      icon: Github,
      color: isDark ? 'text-white' : 'text-zinc-900',
      bg: isDark ? 'bg-[#1D2432]' : 'bg-white',
      href: personal.github,
    },
    {
      id: 'linkedin',
      label: 'LinkedIn',
      icon: Linkedin,
      color: 'text-[#0A66C2]',
      bg: isDark ? 'bg-[#1D2432]' : 'bg-white',
      href: personal.linkedin,
    },
    {
      id: 'resume',
      label: 'Resume',
      icon: FileText,
      color: 'text-emerald-600',
      bg: isDark ? 'bg-[#1D2432]' : 'bg-white',
      onClick: () => onFocusWorkspace?.('tablet'),
    },
    {
      id: 'bit8',
      label: workspaceMeta.companionName,
      icon: Bot,
      color: 'text-white',
      bg: 'bg-gradient-to-br from-amber-500 to-orange-600',
      onClick: () => onTriggerCompanion?.(),
    },
  ];

  return (
    <div
      data-testid="laptop-screen"
      className="w-[636px] h-[396px] select-none overflow-hidden flex flex-col relative"
      style={{
        background: isDark
          ? 'linear-gradient(135deg, #0E1320 0%, #151C2D 52%, #1D1A2B 100%)'
          : 'linear-gradient(135deg, #E5E9F8 0%, #EFEFF7 50%, #F5EAE4 100%)',
      }}
    >
      {/* macOS Top Menu Bar */}
      <div
        className={`h-6 px-3 flex items-center justify-between text-[9.5px] shrink-0 relative border-b ${
          isDark
            ? 'bg-[#111622]/90 text-zinc-200 border-white/10'
            : 'bg-white/65 text-zinc-800 border-black/5'
        }`}
      >
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={onReturnDesktop}
            className="font-bold tracking-tight cursor-pointer hover:opacity-75"
          >
            {personal.shortName}
          </button>
          <button
            type="button"
            onClick={onReturnDesktop}
            className="cursor-pointer hover:opacity-70"
          >
            Work
          </button>
          <button
            type="button"
            onClick={() => onFocusWorkspace?.('monitor')}
            className="cursor-pointer hover:opacity-70"
          >
            About
          </button>
          <button
            type="button"
            onClick={() => onFocusWorkspace?.('phone')}
            className="cursor-pointer hover:opacity-70"
          >
            Contact
          </button>
          <a
            href={PORTFOLIO_DATA.personal.github}
            target="_blank"
            rel="noopener noreferrer"
            className="hover:opacity-70"
          >
            GitHub
          </a>
          <a
            href={PORTFOLIO_DATA.personal.linkedin}
            target="_blank"
            rel="noopener noreferrer"
            className="hover:opacity-70"
          >
            LinkedIn
          </a>
        </div>

        {/* Subtle centered camera notch housing echo */}
        <div
          aria-hidden="true"
          className="absolute left-1/2 -translate-x-1/2 top-0 w-12 h-3 rounded-b-md bg-black/95 pointer-events-none"
        />

        <div className="font-medium tabular-nums opacity-85">
          {workspaceMeta.clockZoneLabel} {formattedTime}
        </div>
      </div>

      {/* Desktop Body: Floating Finder Window + Right Icon Rail */}
      <div className="flex-1 min-h-0 px-3.5 pt-2.5 pb-1 flex items-stretch gap-2.5">
        {/* Main macOS Application Window */}
        <div
          className={`flex-1 min-w-0 rounded-xl border shadow-lg flex flex-col overflow-hidden ${
            isDark
              ? 'bg-[#141A26]/98 text-zinc-100 border-zinc-700/80'
              : 'bg-white/96 text-zinc-900 border-zinc-200/90'
          }`}
        >
          {/* Window Titlebar */}
          <div
            className={`h-7 px-3 flex items-center justify-between border-b shrink-0 ${
              isDark ? 'bg-[#19202E] border-zinc-800' : 'bg-[#FAFAFB] border-zinc-200/80'
            }`}
          >
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={onReturnDesktop}
                aria-label="Close project window"
                className="w-2.5 h-2.5 rounded-full bg-[#FF5F56] cursor-pointer hover:brightness-90"
              />
              <span className="w-2.5 h-2.5 rounded-full bg-[#FFBD2E]" />
              <span className="w-2.5 h-2.5 rounded-full bg-[#27C93F]" />
            </div>

            <div className="text-[10.5px] font-medium opacity-80 truncate px-2">
              {activeProject ? `Work — ${activeProject.name}` : 'Work'}
            </div>

            {activeProject ? (
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => onCycleProject(-1)}
                  aria-label="Previous project"
                  className={`p-0.5 rounded cursor-pointer ${
                    isDark ? 'hover:bg-zinc-700' : 'hover:bg-zinc-200'
                  }`}
                >
                  <ArrowLeft className="w-3 h-3" />
                </button>
                <button
                  type="button"
                  onClick={() => onCycleProject(1)}
                  aria-label="Next project"
                  className={`p-0.5 rounded cursor-pointer ${
                    isDark ? 'hover:bg-zinc-700' : 'hover:bg-zinc-200'
                  }`}
                >
                  <ArrowRight className="w-3 h-3" />
                </button>
                <button
                  type="button"
                  onClick={onReturnDesktop}
                  className={`ml-1 px-1.5 py-0.5 rounded text-[9.5px] font-medium cursor-pointer ${
                    isDark
                      ? 'bg-zinc-800 text-zinc-100 hover:bg-zinc-700'
                      : 'bg-zinc-900 text-white hover:bg-zinc-800'
                  }`}
                >
                  All Work
                </button>
              </div>
            ) : (
              <div className="w-10" aria-hidden="true" />
            )}
          </div>

          {/* Window Content */}
          {!activeProject ? (
            <div className="flex-1 px-4 py-3 overflow-y-auto device-scroll">
              <h2 className="font-display text-[15px] font-bold tracking-tight leading-snug">
                Eight projects, all running.
              </h2>
              <p className="text-[10px] opacity-65 mt-0.5">
                Open one to inspect architecture, problem, solution & verified links.
              </p>

              <div className="grid grid-cols-4 gap-x-2.5 gap-y-2.5 mt-3">
                {projects.map((project) => (
                  <button
                    key={project.id}
                    type="button"
                    onClick={() => onOpenProject(project.id)}
                    className="group text-left cursor-pointer focus:outline-none"
                  >
                    <div
                      className={`w-full aspect-[16/10] rounded-md border overflow-hidden shadow-2xs transition-transform duration-150 group-hover:-translate-y-0.5 ${
                        isDark
                          ? 'border-zinc-700 group-hover:border-zinc-500'
                          : 'border-zinc-200 group-hover:border-zinc-400'
                      }`}
                    >
                      <ProjectMiniPreview project={project} />
                    </div>
                    <div className="font-display font-semibold text-[10px] truncate mt-1">
                      {project.name}
                    </div>
                    <div className="text-[8.5px] opacity-60 truncate leading-tight">
                      {project.shortSubtitle}
                    </div>
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="flex-1 px-4 py-3 overflow-y-auto device-scroll">
              <div className="flex items-start justify-between gap-3 pb-2.5 border-b border-zinc-200 dark:border-zinc-800">
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5 text-[10px] opacity-65">
                    <span>{activeProject.category}</span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">{activeProject.duration}</span>
                  </div>
                  <h2 className="font-display text-lg font-bold tracking-tight mt-0.5">
                    {activeProject.name}
                  </h2>
                  <p className="text-[11px] opacity-80">{activeProject.tagline}</p>
                </div>

                {activeProject.github ? (
                  <a
                    href={activeProject.github}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`px-2.5 py-1 rounded-lg text-[10.5px] font-medium flex items-center gap-1 shrink-0 transition-colors ${
                      isDark
                        ? 'bg-zinc-100 text-zinc-900 hover:bg-white'
                        : 'bg-zinc-900 text-white hover:bg-zinc-800'
                    }`}
                  >
                    GitHub
                    <ExternalLink className="w-3 h-3" />
                  </a>
                ) : (
                  <span className="text-[10px] opacity-55 shrink-0 pt-1">
                    Private Workspace Build
                  </span>
                )}
              </div>

              <div className="mt-2.5 space-y-2.5 text-[11px] leading-relaxed">
                <p className="opacity-90">{activeProject.description}</p>

                <div
                  className={`p-2.5 rounded-lg border ${
                    isDark
                      ? 'bg-[#192130] border-zinc-800'
                      : 'bg-zinc-50 border-zinc-200'
                  }`}
                >
                  <h3 className="font-semibold text-[10px] opacity-60 mb-0.5">
                    Problem
                  </h3>
                  <p className="opacity-85">{activeProject.problem}</p>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <h3 className="font-semibold text-[10px] opacity-60 mb-1">
                      Core Features
                    </h3>
                    <ul className="space-y-0.5">
                      {activeProject.features.map((feat) => (
                        <li key={feat} className="flex items-start gap-1.5">
                          <span
                            className="mt-1.5 w-1 h-1 rounded-full shrink-0"
                            style={{ backgroundColor: activeProject.accent }}
                          />
                          <span className="opacity-85">{feat}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div>
                    <h3 className="font-semibold text-[10px] opacity-60 mb-1">
                      Solution & Highlights
                    </h3>
                    <ul className="space-y-0.5">
                      {activeProject.highlights.map((hl) => (
                        <li key={hl} className="flex items-start gap-1.5">
                          <span className="opacity-50">→</span>
                          <span className="opacity-85">{hl}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div
                  className={`pt-2 border-t flex items-center justify-between gap-2 ${
                    isDark ? 'border-zinc-800' : 'border-zinc-200'
                  }`}
                >
                  <span className="text-[10px] opacity-55 shrink-0">Stack</span>
                  <span className="font-mono-code text-[10px] opacity-85 text-right">
                    {activeProject.tech.join(' · ')}
                  </span>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Right Desktop Icon Rail */}
        <div className="w-11 flex flex-col items-center justify-between py-0.5 shrink-0">
          {rightRailItems.map((item) => {
            const Icon = item.icon;
            const inner = (
              <>
                <div
                  className={`w-7 h-7 rounded-lg shadow-sm border flex items-center justify-center transition-transform group-hover:scale-105 ${
                    item.bg
                  } ${isDark ? 'border-zinc-700' : 'border-black/10'}`}
                >
                  <Icon className={`w-3.5 h-3.5 ${item.color}`} />
                </div>
                <span
                  className={`text-[7.5px] font-medium leading-none mt-0.5 whitespace-nowrap ${
                    isDark ? 'text-zinc-200' : 'text-zinc-800'
                  }`}
                >
                  {item.label}
                </span>
              </>
            );
            if (item.href) {
              return (
                <a
                  key={item.id}
                  href={item.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex flex-col items-center cursor-pointer"
                >
                  {inner}
                </a>
              );
            }
            return (
              <button
                key={item.id}
                type="button"
                onClick={item.onClick}
                className="group flex flex-col items-center cursor-pointer"
              >
                {inner}
              </button>
            );
          })}
        </div>
      </div>

      {/* Bottom Floating macOS Dock */}
      <div className="pb-2 pt-1 flex justify-center shrink-0">
        <div
          className={`px-2 py-1 rounded-2xl border shadow-md flex items-center gap-1.5 ${
            isDark
              ? 'bg-[#19202E]/95 border-zinc-700/80'
              : 'bg-white/90 border-white/80'
          }`}
        >
          {projects.map((project) => {
            const Icon = getProjectIcon(project.id);
            const isActive = activeProjectId === project.id;
            return (
              <button
                key={project.id}
                type="button"
                onClick={() => onOpenProject(project.id)}
                title={project.name}
                aria-label={project.name}
                className="relative group w-6 h-6 rounded-md flex items-center justify-center text-white shadow-2xs transition-transform hover:-translate-y-0.5 cursor-pointer"
                style={{ backgroundColor: project.accent }}
              >
                <Icon className="w-3.5 h-3.5" />
                {isActive && (
                  <span className="absolute -bottom-1 w-1 h-1 rounded-full bg-zinc-700 dark:bg-zinc-200" />
                )}
              </button>
            );
          })}

          <div
            className={`w-px h-4 mx-0.5 ${
              isDark ? 'bg-zinc-700' : 'bg-zinc-300'
            }`}
          />

          <a
            href={PORTFOLIO_DATA.personal.github}
            target="_blank"
            rel="noopener noreferrer"
            title="GitHub"
            aria-label="Open GitHub"
            className="w-6 h-6 rounded-md bg-zinc-900 text-white flex items-center justify-center transition-transform hover:-translate-y-0.5"
          >
            <Github className="w-3.5 h-3.5" />
          </a>

          <a
            href={`mailto:${PORTFOLIO_DATA.personal.email}`}
            title="Email Saketh"
            aria-label="Send Email"
            className="w-6 h-6 rounded-md bg-blue-600 text-white flex items-center justify-center transition-transform hover:-translate-y-0.5"
          >
            <Mail className="w-3.5 h-3.5" />
          </a>
        </div>
      </div>
    </div>
  );
};
