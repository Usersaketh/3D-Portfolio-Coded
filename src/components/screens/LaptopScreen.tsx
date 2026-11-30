import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Bluetooth,
  Bot,
  BriefcaseBusiness,
  Calendar,
  Code2,
  Compass,
  Download,
  ExternalLink,
  FileCode2,
  FileJson,
  FileText,
  Folder,
  FolderOpen,
  Github,
  Headphones,
  LayoutGrid,
  LineChart,
  Linkedin,
  Mail,
  Moon,
  Pause,
  Play,
  Search,
  ShieldCheck,
  SlidersHorizontal,
  Sun,
  Terminal,
  User,
  Volume2,
  Wifi,
  X,
} from 'lucide-react';
import { PORTFOLIO_DATA, type ProjectItem } from '../../data/portfolio';
import { flattenDiskFiles } from '../../data/workspaceFiles';
import type { FocusTarget } from '../../state/workspaceState';

interface LaptopScreenProps {
  activeProjectId: string | null;
  isDark: boolean;
  audioPlaying?: boolean;
  audioVolume?: number;
  onOpenProject: (id: string) => void;
  onReturnDesktop: () => void;
  onCycleProject: (dir: 1 | -1) => void;
  onFocusWorkspace?: (target: FocusTarget, projectId?: string) => void;
  onTriggerCompanion?: () => void;
  onToggleLamp?: () => void;
  onToggleAudio?: () => void;
  onChangeAudioVolume?: (volume: number) => void;
}

type WallpaperId = 'sequoia' | 'sonoma' | 'midnight';
type SidebarFilter = 'all' | 'AI & Agents' | 'Full-Stack' | 'Data & Systems' | 'folders' | 'documents';
type ProjectTab = 'overview' | 'files';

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

const WALLPAPERS: Record<
  WallpaperId,
  { label: string; lightGrad: string; darkGrad: string; swatch: string; waveA: string; waveB: string }
> = {
  sequoia: {
    label: 'Sequoia',
    lightGrad: 'linear-gradient(135deg, #DBEAFE 0%, #EDE9FE 48%, #FCE7F3 100%)',
    darkGrad: 'linear-gradient(135deg, #0B132B 0%, #1C2541 52%, #2B1E3E 100%)',
    swatch: 'linear-gradient(135deg, #3B82F6, #EC4899)',
    waveA: 'rgba(59, 130, 246, 0.22)',
    waveB: 'rgba(236, 72, 153, 0.18)',
  },
  sonoma: {
    label: 'Sonoma',
    lightGrad: 'linear-gradient(135deg, #D1FAE5 0%, #E0F2FE 52%, #FEF3C7 100%)',
    darkGrad: 'linear-gradient(135deg, #062825 0%, #0F293A 55%, #1E2433 100%)',
    swatch: 'linear-gradient(135deg, #10B981, #F59E0B)',
    waveA: 'rgba(16, 185, 129, 0.22)',
    waveB: 'rgba(245, 158, 11, 0.18)',
  },
  midnight: {
    label: 'Studio',
    lightGrad: 'linear-gradient(135deg, #E2E8F0 0%, #EEF2FF 50%, #F5EAE4 100%)',
    darkGrad: 'linear-gradient(135deg, #090D16 0%, #151C2D 52%, #1D1A2B 100%)',
    swatch: 'linear-gradient(135deg, #334155, #6366F1)',
    waveA: 'rgba(99, 102, 241, 0.20)',
    waveB: 'rgba(148, 163, 184, 0.16)',
  },
};

const ProjectMiniPreview: React.FC<{ project: ProjectItem }> = ({ project }) => {
  switch (project.id) {
    case 'grit-interview-hub':
      return (
        <div className="w-full h-full bg-[#0F172A] text-white p-1.5 flex flex-col justify-between">
          <div className="flex items-center justify-between text-[5.5px] text-slate-400">
            <span className="font-semibold text-blue-400">GRIT HUB</span>
            <span>DSA · SD</span>
          </div>
          <div>
            <div className="text-[7.5px] font-bold leading-tight text-white">
              Master Tech Interviews.
            </div>
            <div className="mt-0.5 flex gap-1">
              <span className="px-1 py-0.2 rounded bg-blue-600 text-[5px] font-semibold">
                Start Drill
              </span>
              <span className="px-1 py-0.2 rounded bg-slate-800 text-[5px] text-slate-300">
                92%
              </span>
            </div>
          </div>
        </div>
      );
    case 'resumegpt':
      return (
        <div className="w-full h-full bg-[#F8FAFC] text-slate-900 p-1.5 flex gap-1 items-center border-b border-slate-100">
          <div className="flex-1 min-w-0">
            <div className="text-[6.5px] font-bold leading-tight">AI Resume & ATS</div>
            <div className="text-[5px] text-slate-500 mt-0.5">Gemini 2.5</div>
            <span className="inline-block mt-0.5 px-1 py-0.2 rounded bg-amber-600 text-white text-[5px] font-semibold">
              Optimize
            </span>
          </div>
          <div className="w-6 h-8 rounded bg-white border border-slate-200 p-0.5 flex flex-col gap-0.5 shrink-0">
            <div className="h-0.5 w-4 bg-slate-800 rounded-xs" />
            <div className="h-0.5 w-4 bg-slate-300 rounded-xs" />
            <div className="mt-auto text-[4.5px] font-bold text-emerald-700">96 ATS</div>
          </div>
        </div>
      );
    case 'worknix':
      return (
        <div className="w-full h-full bg-gradient-to-br from-[#062C22] to-[#0B1721] text-white p-1.5 flex flex-col justify-between">
          <span className="inline-flex items-center gap-1 self-start px-1 py-0.2 rounded-full bg-white/95 text-slate-900 text-[5px] font-semibold">
            <span className="w-1 h-1 rounded-full bg-emerald-500" />
            Active
          </span>
          <div>
            <div className="text-[7.5px] font-bold leading-tight">Next Role Portal</div>
            <div className="text-[5px] text-emerald-300/90">Private + Govt</div>
          </div>
        </div>
      );
    case 'mas':
      return (
        <div className="w-full h-full bg-[#F5F7FA] text-slate-900 p-1.5 flex flex-col justify-between">
          <div className="flex items-center justify-between text-[5px] text-slate-500">
            <span className="font-bold text-violet-700">MAS Graph</span>
            <span>FAISS</span>
          </div>
          <div className="flex items-center justify-between gap-1 my-auto">
            <div className="px-1 py-0.2 rounded bg-violet-600 text-white text-[5px] font-semibold">
              Router
            </div>
            <div className="h-px flex-1 bg-violet-300" />
            <div className="px-1 py-0.2 rounded bg-white border border-slate-200 text-[5px] font-semibold">
              FAISS
            </div>
          </div>
          <div className="text-[5.5px] text-slate-600 font-medium truncate">
            Multi-Agent
          </div>
        </div>
      );
    case 'friday':
      return (
        <div className="w-full h-full bg-[#111318] text-white p-1.5 flex flex-col justify-between">
          <div className="flex items-center justify-between text-[5px] text-sky-400 font-mono-code">
            <span>F.R.I.D.A.Y</span>
            <span>ASYNC</span>
          </div>
          <div>
            <div className="text-[7px] font-bold leading-tight text-amber-300">
              PLANNER → EXEC
            </div>
            <div className="text-[5px] text-slate-300 mt-0.5">
              Voice · Sandbox
            </div>
          </div>
        </div>
      );
    case 'stockpulse':
      return (
        <div className="w-full h-full bg-[#ECFDF5] text-slate-900 p-1.5 flex flex-col justify-between">
          <div className="flex items-center justify-between text-[5px]">
            <span className="font-bold text-teal-800">NSE / BSE</span>
            <span className="text-teal-700 font-semibold">63+ Cos</span>
          </div>
          <div className="flex items-end gap-0.5 h-5 pt-0.5">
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
          <div className="text-[5px] uppercase tracking-wider text-rose-700 font-semibold">
            Travel Log
          </div>
          <div className="text-[7px] font-bold leading-tight">
            Captured journeys.
          </div>
          <div className="text-[5px] text-slate-500">Spring Boot · MySQL</div>
        </div>
      );
    case 'fake-news-detection':
    default:
      return (
        <div className="w-full h-full bg-white text-slate-900 p-1.5 flex flex-col justify-between">
          <div className="flex items-center justify-between text-[5px]">
            <span className="font-bold text-indigo-700">ICRISD 2026</span>
            <span className="px-1 rounded bg-indigo-100 text-indigo-800 font-bold">
              88.87%
            </span>
          </div>
          <div>
            <div className="text-[7px] font-bold leading-tight">
              DeBERTa-v3 Verifier
            </div>
            <div className="text-[5px] text-slate-500">Evidence RAG</div>
          </div>
        </div>
      );
  }
};

export const LaptopScreen: React.FC<LaptopScreenProps> = ({
  activeProjectId,
  isDark,
  audioPlaying = false,
  audioVolume = 0.45,
  onOpenProject,
  onReturnDesktop,
  onCycleProject,
  onFocusWorkspace,
  onTriggerCompanion,
  onToggleLamp,
  onToggleAudio,
  onChangeAudioVolume,
}) => {
  const { personal, projects, workspaceMeta } = PORTFOLIO_DATA;
  const activeProject = projects.find((p) => p.id === activeProjectId) ?? null;
  const diskFiles = useMemo(() => flattenDiskFiles(), []);

  const [now, setNow] = useState(() => new Date());
  const [wallpaper, setWallpaper] = useState<WallpaperId>('sequoia');
  const [brightness, setBrightness] = useState(100);
  const [wifiOn, setWifiOn] = useState(true);
  const [bluetoothOn, setBluetoothOn] = useState(true);

  const [windowOpen, setWindowOpen] = useState(true);
  const [windowMinimized, setWindowMinimized] = useState(false);
  const [windowMaximized, setWindowMaximized] = useState(false);
  const [sidebarFilter, setSidebarFilter] = useState<SidebarFilter>('all');
  const [projectTab, setProjectTab] = useState<ProjectTab>('overview');
  const [selectedRepoFile, setSelectedRepoFile] = useState<'README.md' | 'architecture.ts' | 'stack.json'>('README.md');

  const [appleMenuOpen, setAppleMenuOpen] = useState(false);
  const [aboutMacOpen, setAboutMacOpen] = useState(false);
  const [controlCenterOpen, setControlCenterOpen] = useState(false);
  const [calendarOpen, setCalendarOpen] = useState(false);
  const [spotlightOpen, setSpotlightOpen] = useState(false);
  const [spotlightQuery, setSpotlightQuery] = useState('');

  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 15000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    if (activeProjectId) {
      setWindowOpen(true);
      setWindowMinimized(false);
      setProjectTab('overview');
      setSelectedRepoFile('README.md');
    }
  }, [activeProjectId]);

  const closePopovers = () => {
    setAppleMenuOpen(false);
    setControlCenterOpen(false);
    setCalendarOpen(false);
    setSpotlightOpen(false);
  };

  const formattedTime = new Intl.DateTimeFormat('en-IN', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
    timeZone: workspaceMeta.clockTimeZone,
  }).format(now);

  const formattedWeekdayDate = new Intl.DateTimeFormat('en-IN', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    timeZone: workspaceMeta.clockTimeZone,
  }).format(now);

  const fullDateLabel = new Intl.DateTimeFormat('en-IN', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
    timeZone: workspaceMeta.clockTimeZone,
  }).format(now);

  const utcTime = new Intl.DateTimeFormat('en-GB', {
    hour: '2-digit',
    minute: '2-digit',
    timeZone: 'UTC',
  }).format(now);

  const currentDay = now.getDate();
  const daysInMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
  const firstWeekday = new Date(now.getFullYear(), now.getMonth(), 1).getDay();

  const filteredProjects = useMemo(() => {
    if (
      sidebarFilter === 'AI & Agents' ||
      sidebarFilter === 'Full-Stack' ||
      sidebarFilter === 'Data & Systems'
    ) {
      return projects.filter((p) => p.category === sidebarFilter);
    }
    return projects;
  }, [projects, sidebarFilter]);

  const spotlightResults = useMemo(() => {
    const q = spotlightQuery.trim().toLowerCase();
    if (!q) return projects.slice(0, 5);
    return projects.filter((p) =>
      `${p.name} ${p.tagline} ${p.category} ${p.tech.join(' ')}`
        .toLowerCase()
        .includes(q),
    );
  }, [projects, spotlightQuery]);

  const activeWallpaper = WALLPAPERS[wallpaper];

  const openFinderSection = (filter: SidebarFilter) => {
    closePopovers();
    setWindowOpen(true);
    setWindowMinimized(false);
    setSidebarFilter(filter);
    if (activeProject) {
      onReturnDesktop();
    }
  };

  const rightRailItems = [
    {
      id: 'work',
      label: 'Work',
      icon: Folder,
      color: 'text-blue-600',
      bg: isDark ? 'bg-[#1D2432]' : 'bg-white',
      onClick: () => openFinderSection('all'),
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

  const getRepoFilePreview = (proj: ProjectItem, file: 'README.md' | 'architecture.ts' | 'stack.json') => {
    if (file === 'README.md') {
      return `# ${proj.name}\n> ${proj.tagline} (${proj.duration})\n\n## Overview\n${proj.description}\n\n## Problem Solved\n${proj.problem}\n\n## Key Features\n${proj.features.map((f) => `- ${f}`).join('\n')}`;
    }
    if (file === 'architecture.ts') {
      return `// ${proj.id}/src/architecture.ts\nexport const PIPELINE = {\n  service: '${proj.name}',\n  domain: '${proj.category}',\n  highlights: [\n${proj.highlights.map((h) => `    '${h}'`).join(',\n')}\n  ],\n};`;
    }
    return JSON.stringify(
      {
        name: proj.id,
        displayName: proj.name,
        category: proj.category,
        duration: proj.duration,
        stack: proj.tech,
        repository: proj.github || 'private-workspace',
      },
      null,
      2,
    );
  };

  return (
    <div className="w-[1272px] h-[792px] overflow-hidden">
      <div
        data-testid="laptop-screen"
        style={{
          zoom: 2,
          background: isDark ? activeWallpaper.darkGrad : activeWallpaper.lightGrad,
        }}
        className="w-[636px] h-[396px] select-none overflow-hidden flex flex-col relative"
      >
      {/* macOS Wallpaper Flowing SVG Waves */}
      <svg
        aria-hidden="true"
        viewBox="0 0 636 396"
        className="absolute inset-0 w-full h-full pointer-events-none"
        preserveAspectRatio="none"
      >
        <path
          d="M0,290 C140,210 280,350 430,240 C520,175 585,205 636,155 L636,396 L0,396 Z"
          fill={activeWallpaper.waveA}
        />
        <path
          d="M0,335 C180,260 310,375 490,285 C565,248 610,265 636,230 L636,396 L0,396 Z"
          fill={activeWallpaper.waveB}
        />
      </svg>

      {/* Brightness Adjustment Layer */}
      {brightness < 100 && (
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-black pointer-events-none z-40"
          style={{ opacity: ((100 - brightness) / 100) * 0.65 }}
        />
      )}

      {/* macOS Top Menu Bar */}
      <div
        className={`h-6 px-2.5 flex items-center justify-between text-[9.5px] shrink-0 relative z-30 border-b ${
          isDark
            ? 'bg-[#0F141F]/92 text-zinc-100 border-white/10'
            : 'bg-white/86 text-zinc-800 border-black/10'
        }`}
      >
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              const next = !appleMenuOpen;
              closePopovers();
              setAppleMenuOpen(next);
            }}
            className={`px-1.5 py-0.5 rounded font-bold cursor-pointer ${
              appleMenuOpen
                ? 'bg-blue-600 text-white'
                : 'hover:bg-black/10 dark:hover:bg-white/10'
            }`}
            aria-label="Apple menu"
          >
            
          </button>
          <button
            type="button"
            onClick={() => openFinderSection('all')}
            className="font-bold tracking-tight cursor-pointer hover:opacity-75"
          >
            Finder
          </button>
          <button
            type="button"
            onClick={() => openFinderSection('all')}
            className="cursor-pointer hover:opacity-70"
          >
            Work
          </button>
          <button
            type="button"
            onClick={() => openFinderSection('folders')}
            className="cursor-pointer hover:opacity-70"
          >
            Folders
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
            href={personal.github}
            target="_blank"
            rel="noopener noreferrer"
            className="hover:opacity-70"
          >
            GitHub
          </a>
        </div>

        {/* Camera Notch Housing */}
        <div
          aria-hidden="true"
          className="absolute left-1/2 -translate-x-1/2 top-0 w-12 h-2.5 rounded-b-md bg-black/95 pointer-events-none"
        />

        {/* Right Menu Bar Controls: Spotlight, Command Centre, Date & Time */}
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => {
              const next = !spotlightOpen;
              closePopovers();
              setSpotlightOpen(next);
            }}
            title="Spotlight Search"
            aria-label="Spotlight Search"
            className={`p-0.5 rounded cursor-pointer ${
              spotlightOpen
                ? 'bg-blue-600 text-white'
                : 'hover:bg-black/10 dark:hover:bg-white/10'
            }`}
          >
            <Search className="w-3 h-3" />
          </button>

          <button
            type="button"
            onClick={() => {
              const next = !controlCenterOpen;
              closePopovers();
              setControlCenterOpen(next);
            }}
            title="Command Centre"
            aria-label="Command Centre"
            className={`px-1 py-0.5 rounded flex items-center gap-1 cursor-pointer ${
              controlCenterOpen
                ? 'bg-blue-600 text-white'
                : 'hover:bg-black/10 dark:hover:bg-white/10'
            }`}
          >
            <SlidersHorizontal className="w-3 h-3" />
          </button>

          <button
            type="button"
            onClick={() => {
              const next = !calendarOpen;
              closePopovers();
              setCalendarOpen(next);
            }}
            title="Date & Time"
            className={`px-1.5 py-0.5 rounded font-medium tabular-nums cursor-pointer ${
              calendarOpen
                ? 'bg-blue-600 text-white'
                : 'hover:bg-black/10 dark:hover:bg-white/10'
            }`}
          >
            {formattedWeekdayDate} · {formattedTime}
          </button>
        </div>
      </div>

      {/* Apple Menu Dropdown */}
      {appleMenuOpen && (
        <div
          className={`absolute top-7 left-2.5 z-30 w-44 rounded-xl border shadow-xl p-1 text-[10px] backdrop-blur-xl ${
            isDark
              ? 'bg-[#19202E]/95 border-zinc-700 text-zinc-100'
              : 'bg-white/95 border-zinc-200 text-zinc-900'
          }`}
        >
          <button
            type="button"
            onClick={() => {
              setAppleMenuOpen(false);
              setAboutMacOpen(true);
            }}
            className="w-full text-left px-2.5 py-1.5 rounded-lg hover:bg-blue-600 hover:text-white cursor-pointer"
          >
            About This Mac
          </button>
          <button
            type="button"
            onClick={() => {
              setAppleMenuOpen(false);
              setControlCenterOpen(true);
            }}
            className="w-full text-left px-2.5 py-1.5 rounded-lg hover:bg-blue-600 hover:text-white cursor-pointer"
          >
            Command Centre...
          </button>
          <div className="my-1 border-t border-black/10 dark:border-white/10" />
          <button
            type="button"
            onClick={() => {
              setAppleMenuOpen(false);
              setWindowOpen(false);
              onReturnDesktop();
            }}
            className="w-full text-left px-2.5 py-1.5 rounded-lg hover:bg-blue-600 hover:text-white cursor-pointer"
          >
            Show Desktop Folders
          </button>
          <button
            type="button"
            onClick={() => {
              setAppleMenuOpen(false);
              openFinderSection('all');
            }}
            className="w-full text-left px-2.5 py-1.5 rounded-lg hover:bg-blue-600 hover:text-white cursor-pointer"
          >
            Open Work Finder
          </button>
        </div>
      )}

      {/* Command Centre (Control Center) Popover */}
      {controlCenterOpen && (
        <div
          className={`absolute top-7 right-2.5 z-30 w-[238px] rounded-2xl border shadow-2xl p-2.5 backdrop-blur-xl ${
            isDark
              ? 'bg-[#161D2B]/95 border-zinc-700 text-zinc-100'
              : 'bg-white/92 border-white/80 text-zinc-900'
          }`}
        >
          <div className="flex items-center justify-between mb-2">
            <span className="text-[10px] font-bold tracking-tight">
              Command Centre
            </span>
            <button
              type="button"
              onClick={() => setControlCenterOpen(false)}
              className="p-0.5 rounded hover:bg-black/10 dark:hover:bg-white/10 cursor-pointer"
            >
              <X className="w-3 h-3" />
            </button>
          </div>

          <div className="grid grid-cols-2 gap-1.5">
            {/* Connectivity Controls */}
            <div
              className={`rounded-xl p-2 space-y-1.5 border ${
                isDark ? 'bg-[#1E2638] border-zinc-700/70' : 'bg-[#F4F5F8] border-zinc-200'
              }`}
            >
              <button
                type="button"
                onClick={() => setWifiOn((v) => !v)}
                className="w-full flex items-center gap-1.5 text-left cursor-pointer"
              >
                <span
                  className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 ${
                    wifiOn ? 'bg-blue-600 text-white' : 'bg-zinc-400/30 text-zinc-500'
                  }`}
                >
                  <Wifi className="w-3 h-3" />
                </span>
                <div className="min-w-0">
                  <div className="text-[9.5px] font-semibold leading-none">Wi-Fi</div>
                  <div className="text-[8px] opacity-65 truncate mt-0.5">
                    {wifiOn ? 'Studio-5G' : 'Off'}
                  </div>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setBluetoothOn((v) => !v)}
                className="w-full flex items-center gap-1.5 text-left cursor-pointer"
              >
                <span
                  className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 ${
                    bluetoothOn ? 'bg-blue-600 text-white' : 'bg-zinc-400/30 text-zinc-500'
                  }`}
                >
                  <Bluetooth className="w-3 h-3" />
                </span>
                <div className="min-w-0">
                  <div className="text-[9.5px] font-semibold leading-none">Bluetooth</div>
                  <div className="text-[8px] opacity-65 truncate mt-0.5">
                    {bluetoothOn ? 'Connected' : 'Off'}
                  </div>
                </div>
              </button>
            </div>

            {/* Studio Lamp + Audio Toggles */}
            <div className="grid grid-rows-2 gap-1.5">
              <button
                type="button"
                onClick={() => onToggleLamp?.()}
                className={`rounded-xl px-2 py-1.5 border flex items-center gap-1.5 text-left cursor-pointer ${
                  isDark ? 'bg-[#1E2638] border-zinc-700/70' : 'bg-[#F4F5F8] border-zinc-200'
                }`}
              >
                <span
                  className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 ${
                    !isDark ? 'bg-amber-500 text-white' : 'bg-indigo-600 text-white'
                  }`}
                >
                  {isDark ? <Moon className="w-3 h-3" /> : <Sun className="w-3 h-3" />}
                </span>
                <div className="min-w-0">
                  <div className="text-[9px] font-semibold leading-none">Studio Lamp</div>
                  <div className="text-[7.5px] opacity-65 mt-0.5">
                    {isDark ? 'Dark Mode' : 'Light Mode'}
                  </div>
                </div>
              </button>

              <button
                type="button"
                onClick={() => onToggleAudio?.()}
                className={`rounded-xl px-2 py-1.5 border flex items-center gap-1.5 text-left cursor-pointer ${
                  isDark ? 'bg-[#1E2638] border-zinc-700/70' : 'bg-[#F4F5F8] border-zinc-200'
                }`}
              >
                <span
                  className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 ${
                    audioPlaying ? 'bg-emerald-600 text-white' : 'bg-zinc-400/30 text-zinc-500'
                  }`}
                >
                  {audioPlaying ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />}
                </span>
                <div className="min-w-0">
                  <div className="text-[9px] font-semibold leading-none">Studio Audio</div>
                  <div className="text-[7.5px] opacity-65 mt-0.5">
                    {audioPlaying ? 'Playing' : 'Paused'}
                  </div>
                </div>
              </button>
            </div>
          </div>

          {/* Display Brightness Slider */}
          <div
            className={`mt-1.5 rounded-xl p-2 border ${
              isDark ? 'bg-[#1E2638] border-zinc-700/70' : 'bg-[#F4F5F8] border-zinc-200'
            }`}
          >
            <div className="flex items-center justify-between text-[8.5px] font-semibold mb-1">
              <span className="flex items-center gap-1">
                <Sun className="w-2.5 h-2.5" />
                Display Brightness
              </span>
              <span className="font-mono-code opacity-70">{brightness}%</span>
            </div>
            <input
              type="range"
              min={40}
              max={100}
              value={brightness}
              onChange={(e) => setBrightness(Number(e.target.value))}
              className="w-full accent-blue-600 h-1 cursor-pointer"
            />
          </div>

          {/* Headphones Volume Slider */}
          <div
            className={`mt-1.5 rounded-xl p-2 border ${
              isDark ? 'bg-[#1E2638] border-zinc-700/70' : 'bg-[#F4F5F8] border-zinc-200'
            }`}
          >
            <div className="flex items-center justify-between text-[8.5px] font-semibold mb-1">
              <span className="flex items-center gap-1">
                <Headphones className="w-2.5 h-2.5" />
                Sound Output
              </span>
              <span className="font-mono-code opacity-70">
                {Math.round(audioVolume * 100)}%
              </span>
            </div>
            <input
              type="range"
              min={0}
              max={100}
              value={Math.round(audioVolume * 100)}
              onChange={(e) => onChangeAudioVolume?.(Number(e.target.value) / 100)}
              className="w-full accent-emerald-600 h-1 cursor-pointer"
            />
          </div>

          {/* Wallpaper Picker */}
          <div className="mt-2 flex items-center justify-between gap-1.5">
            <span className="text-[8.5px] font-semibold opacity-75">Wallpaper</span>
            <div className="flex items-center gap-1">
              {(Object.keys(WALLPAPERS) as WallpaperId[]).map((id) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setWallpaper(id)}
                  className={`px-1.5 py-0.5 rounded-md text-[8px] font-semibold flex items-center gap-1 border cursor-pointer ${
                    wallpaper === id
                      ? 'border-blue-500 bg-blue-600 text-white'
                      : isDark
                        ? 'border-zinc-700 bg-[#1E2638]'
                        : 'border-zinc-300 bg-white'
                  }`}
                >
                  <span
                    className="w-2 h-2 rounded-full"
                    style={{ background: WALLPAPERS[id].swatch }}
                  />
                  {WALLPAPERS[id].label}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Date & Time Calendar Widget Popover */}
      {calendarOpen && (
        <div
          className={`absolute top-7 right-2.5 z-30 w-52 rounded-2xl border shadow-2xl p-2.5 backdrop-blur-xl ${
            isDark
              ? 'bg-[#161D2B]/95 border-zinc-700 text-zinc-100'
              : 'bg-white/94 border-zinc-200 text-zinc-900'
          }`}
        >
          <div className="flex items-center justify-between pb-1.5 border-b border-black/10 dark:border-white/10">
            <div>
              <div className="font-display text-sm font-bold tabular-nums">
                {formattedTime} <span className="text-[9px] opacity-60">IST</span>
              </div>
              <div className="text-[9px] opacity-70">{fullDateLabel}</div>
            </div>
            <Calendar className="w-4 h-4 text-blue-500" />
          </div>

          <div className="mt-2 grid grid-cols-7 gap-0.5 text-center text-[8px]">
            {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((d, i) => (
              <div key={i} className="font-bold opacity-50 py-0.5">
                {d}
              </div>
            ))}
            {Array.from({ length: firstWeekday }).map((_, i) => (
              <div key={`blank-${i}`} />
            ))}
            {Array.from({ length: daysInMonth }, (_, i) => i + 1).map((day) => (
              <div
                key={day}
                className={`py-0.5 rounded-full tabular-nums ${
                  day === currentDay
                    ? 'bg-blue-600 text-white font-bold'
                    : 'opacity-80'
                }`}
              >
                {day}
              </div>
            ))}
          </div>

          <div className="mt-2 pt-1.5 border-t border-black/10 dark:border-white/10 flex justify-between text-[8.5px] font-mono-code opacity-65">
            <span>UTC {utcTime}</span>
            <span>Khammam, IN</span>
          </div>
        </div>
      )}

      {/* Spotlight Search Overlay */}
      {spotlightOpen && (
        <div
          className={`absolute top-12 left-1/2 -translate-x-1/2 z-30 w-[340px] rounded-2xl border shadow-2xl overflow-hidden backdrop-blur-xl ${
            isDark
              ? 'bg-[#161D2B]/95 border-zinc-700 text-zinc-100'
              : 'bg-white/95 border-zinc-300 text-zinc-900'
          }`}
        >
          <div className="px-3 py-2 flex items-center gap-2 border-b border-black/10 dark:border-white/10">
            <Search className="w-3.5 h-3.5 text-blue-500 shrink-0" />
            <input
              type="text"
              autoFocus
              value={spotlightQuery}
              onChange={(e) => setSpotlightQuery(e.target.value)}
              placeholder="Spotlight Search: projects, tech, folders..."
              className="flex-1 bg-transparent text-[11px] outline-none"
            />
            <button
              type="button"
              onClick={() => setSpotlightOpen(false)}
              className="p-0.5 rounded hover:bg-black/10 dark:hover:bg-white/10 cursor-pointer"
            >
              <X className="w-3 h-3" />
            </button>
          </div>
          <div className="max-h-44 overflow-y-auto device-scroll p-1.5 space-y-0.5">
            {spotlightResults.map((p) => {
              const Icon = getProjectIcon(p.id);
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => {
                    setSpotlightOpen(false);
                    onOpenProject(p.id);
                  }}
                  className="w-full px-2 py-1.5 rounded-lg flex items-center justify-between text-left hover:bg-blue-600 hover:text-white cursor-pointer group"
                >
                  <span className="flex items-center gap-2 min-w-0">
                    <span
                      className="w-5 h-5 rounded flex items-center justify-center text-white shrink-0"
                      style={{ backgroundColor: p.accent }}
                    >
                      <Icon className="w-3 h-3" />
                    </span>
                    <span className="min-w-0">
                      <span className="block text-[10px] font-semibold truncate">
                        {p.name}
                      </span>
                      <span className="block text-[8.5px] opacity-65 group-hover:opacity-90 truncate">
                        {p.tagline}
                      </span>
                    </span>
                  </span>
                  <span className="text-[8px] font-mono-code opacity-60 shrink-0">
                    Folder
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* About This Mac Modal */}
      {aboutMacOpen && (
        <div className="absolute inset-0 z-30 bg-black/30 flex items-center justify-center p-4">
          <div
            className={`w-64 rounded-2xl border shadow-2xl p-4 text-center ${
              isDark
                ? 'bg-[#19202E] border-zinc-700 text-zinc-100'
                : 'bg-white border-zinc-200 text-zinc-900'
            }`}
          >
            <div className="w-10 h-10 mx-auto rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 text-white flex items-center justify-center font-bold text-base shadow">
              
            </div>
            <h3 className="font-display font-bold text-sm mt-2">
              MacBook Pro 16"
            </h3>
            <p className="text-[9.5px] opacity-65">macOS Sequoia 15.3 · Saketh OS</p>
            <div className="mt-3 text-[9.5px] space-y-1 text-left bg-black/5 dark:bg-white/5 rounded-xl p-2.5 font-mono-code">
              <div className="flex justify-between">
                <span className="opacity-65">Chip</span>
                <span>Apple M4 Max</span>
              </div>
              <div className="flex justify-between">
                <span className="opacity-65">Memory</span>
                <span>36 GB Unified</span>
              </div>
              <div className="flex justify-between">
                <span className="opacity-65">Owner</span>
                <span>{personal.shortName}</span>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setAboutMacOpen(false)}
              className="mt-3 px-4 py-1 rounded-lg bg-blue-600 text-white text-[10px] font-semibold cursor-pointer"
            >
              Close
            </button>
          </div>
        </div>
      )}

      {/* Desktop Area: Floating/Maximized Finder OR Desktop Project Folders + Right Rail */}
      <div
        className={`flex-1 min-h-0 flex items-stretch gap-2 relative z-10 ${
          windowMaximized ? 'p-0' : 'px-3 pt-2 pb-1'
        }`}
        onClick={() => {
          if (appleMenuOpen || controlCenterOpen || calendarOpen) {
            closePopovers();
          }
        }}
      >
        {windowOpen && !windowMinimized ? (
          <div
            className={`flex-1 min-w-0 flex flex-col overflow-hidden border shadow-xl ${
              windowMaximized ? 'rounded-none' : 'rounded-xl'
            } ${
              isDark
                ? 'bg-[#141A26]/96 text-zinc-100 border-zinc-700/80'
                : 'bg-white/95 text-zinc-900 border-zinc-200/90'
            }`}
          >
            {/* Window Titlebar */}
            <div
              className={`h-7 px-3 flex items-center justify-between border-b shrink-0 ${
                isDark
                  ? 'bg-[#19202E] border-zinc-800'
                  : 'bg-[#F8F9FB] border-zinc-200/80'
              }`}
            >
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    setWindowOpen(false);
                    setWindowMaximized(false);
                    onReturnDesktop();
                  }}
                  title="Close to Desktop Folders"
                  aria-label="Close Finder window"
                  className="w-2.5 h-2.5 rounded-full bg-[#FF5F56] cursor-pointer hover:brightness-90"
                />
                <button
                  type="button"
                  onClick={() => setWindowMinimized(true)}
                  title="Minimize to Dock"
                  aria-label="Minimize Finder window"
                  className="w-2.5 h-2.5 rounded-full bg-[#FFBD2E] cursor-pointer hover:brightness-90"
                />
                <button
                  type="button"
                  onClick={() => setWindowMaximized((v) => !v)}
                  title="Toggle Fullscreen"
                  aria-label="Maximize Finder window"
                  className="w-2.5 h-2.5 rounded-full bg-[#27C93F] cursor-pointer hover:brightness-90"
                />
              </div>

              <div className="text-[10.5px] font-medium opacity-85 truncate px-2">
                {activeProject
                  ? `Finder · Work / ${activeProject.name}`
                  : sidebarFilter === 'folders'
                    ? 'Finder · Project Folders'
                    : sidebarFilter === 'documents'
                      ? 'Finder · Documents'
                      : 'Finder · Work'}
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
                    className={`ml-1 px-1.5 py-0.5 rounded text-[9px] font-medium cursor-pointer ${
                      isDark
                        ? 'bg-zinc-800 text-zinc-100 hover:bg-zinc-700'
                        : 'bg-zinc-900 text-white hover:bg-zinc-800'
                    }`}
                  >
                    All Work
                  </button>
                </div>
              ) : (
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => setSidebarFilter('all')}
                    title="Card View"
                    className={`p-0.5 rounded cursor-pointer ${
                      sidebarFilter !== 'folders' && sidebarFilter !== 'documents'
                        ? 'bg-blue-600 text-white'
                        : 'opacity-65 hover:opacity-100'
                    }`}
                  >
                    <LayoutGrid className="w-3 h-3" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setSidebarFilter('folders')}
                    title="Project Folders View"
                    className={`p-0.5 rounded cursor-pointer ${
                      sidebarFilter === 'folders'
                        ? 'bg-blue-600 text-white'
                        : 'opacity-65 hover:opacity-100'
                    }`}
                  >
                    <Folder className="w-3 h-3" />
                  </button>
                </div>
              )}
            </div>

            {/* Finder Body with Sidebar */}
            <div className="flex-1 min-h-0 flex">
              {/* Finder Sidebar */}
              {!activeProject && (
                <aside
                  className={`w-[114px] shrink-0 border-r p-2 flex flex-col justify-between text-[9.5px] ${
                    isDark
                      ? 'bg-[#111622]/90 border-zinc-800'
                      : 'bg-[#F4F5F7] border-zinc-200/80'
                  }`}
                >
                  <div className="space-y-0.5">
                    <div className="px-1.5 pb-0.5 text-[8px] font-bold uppercase tracking-wider opacity-45">
                      Favorites
                    </div>
                    {(
                      [
                        { id: 'all', label: `All Work (${projects.length})` },
                        { id: 'folders', label: 'Project Folders' },
                        { id: 'AI & Agents', label: 'AI & Agents' },
                        { id: 'Full-Stack', label: 'Full-Stack' },
                        { id: 'Data & Systems', label: 'Data & Systems' },
                        { id: 'documents', label: `Documents (${diskFiles.length})` },
                      ] as { id: SidebarFilter; label: string }[]
                    ).map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setSidebarFilter(item.id)}
                        className={`w-full text-left px-2 py-1 rounded-md truncate cursor-pointer flex items-center gap-1.5 ${
                          sidebarFilter === item.id
                            ? 'bg-blue-600 text-white font-semibold'
                            : isDark
                              ? 'hover:bg-white/5 text-zinc-300'
                              : 'hover:bg-black/5 text-zinc-700'
                        }`}
                      >
                        <Folder className="w-3 h-3 shrink-0" />
                        <span className="truncate">{item.label}</span>
                      </button>
                    ))}
                  </div>

                  <div className="pt-2 border-t border-black/10 dark:border-white/10 text-[8.5px] opacity-60 px-1.5">
                    Macintosh HD · 418 GB free
                  </div>
                </aside>
              )}

              {/* Finder Main View */}
              {!activeProject ? (
                sidebarFilter === 'documents' ? (
                  <div className="flex-1 p-3 overflow-y-auto device-scroll">
                    <div className="flex items-center justify-between mb-2">
                      <div>
                        <h2 className="font-display text-xs font-bold">
                          Codebase Documents & Certifications
                        </h2>
                        <p className="text-[9px] opacity-65">
                          Synced directly from workspace repository
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => onFocusWorkspace?.('tablet')}
                        className="px-2 py-1 rounded-md bg-blue-600 text-white text-[9px] font-semibold cursor-pointer"
                      >
                        Open on Tablet
                      </button>
                    </div>
                    <div className="grid grid-cols-2 gap-1.5">
                      {diskFiles.map((file) => (
                        <div
                          key={file.path}
                          className={`p-2 rounded-lg border flex items-center justify-between gap-1.5 ${
                            isDark
                              ? 'bg-[#19202E] border-zinc-800'
                              : 'bg-zinc-50 border-zinc-200'
                          }`}
                        >
                          <div className="min-w-0 flex items-center gap-1.5">
                            <FileText className="w-3.5 h-3.5 text-blue-500 shrink-0" />
                            <div className="min-w-0">
                              <div className="text-[9.5px] font-semibold truncate">
                                {file.name}
                              </div>
                              <div className="text-[8px] opacity-60 truncate font-mono-code">
                                {file.path}
                              </div>
                            </div>
                          </div>
                          <a
                            href={file.url}
                            download={file.name}
                            className="p-1 rounded hover:bg-black/10 dark:hover:bg-white/10 shrink-0"
                            title={`Download ${file.name}`}
                          >
                            <Download className="w-3 h-3" />
                          </a>
                        </div>
                      ))}
                    </div>
                  </div>
                ) : sidebarFilter === 'folders' ? (
                  <div className="flex-1 p-3 overflow-y-auto device-scroll">
                    <div className="flex items-baseline justify-between mb-2">
                      <h2 className="font-display text-xs font-bold">
                        ~/Projects · 8 Folders
                      </h2>
                      <span className="font-mono-code text-[8.5px] opacity-60">
                        Click folder to inspect repo
                      </span>
                    </div>
                    <div className="grid grid-cols-4 gap-2">
                      {projects.map((proj) => (
                        <button
                          key={proj.id}
                          type="button"
                          onClick={() => onOpenProject(proj.id)}
                          className={`p-2 rounded-xl border text-center cursor-pointer transition-transform hover:-translate-y-0.5 ${
                            isDark
                              ? 'bg-[#19202E]/80 border-zinc-800 hover:border-blue-500'
                              : 'bg-[#F9FAFC] border-zinc-200 hover:border-blue-400'
                          }`}
                        >
                          <div className="w-9 h-7 mx-auto rounded-md bg-gradient-to-b from-sky-400 to-blue-600 text-white flex items-center justify-center shadow-2xs">
                            <FolderOpen className="w-4 h-4" />
                          </div>
                          <div className="font-display font-semibold text-[9.5px] truncate mt-1.5">
                            {proj.name}
                          </div>
                          <div className="text-[8px] font-mono-code opacity-60 truncate">
                            {proj.category}
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>
                ) : (
                  <div className="flex-1 px-3 py-2.5 overflow-y-auto device-scroll">
                    <h2 className="font-display text-[13.5px] font-bold tracking-tight leading-snug">
                      {sidebarFilter === 'all'
                        ? 'Eight projects, all running.'
                        : `${sidebarFilter} Builds (${filteredProjects.length})`}
                    </h2>
                    <p className="text-[9.5px] opacity-65 mt-0.5">
                      Open a project to inspect architecture, repository folder files & links.
                    </p>

                    <div className="grid grid-cols-4 gap-2 mt-2.5">
                      {filteredProjects.map((project) => (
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
                          <div className="font-display font-semibold text-[9.5px] truncate mt-1">
                            {project.name}
                          </div>
                          <div className="text-[8px] opacity-60 truncate leading-tight">
                            {project.shortSubtitle}
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>
                )
              ) : (
                <div className="flex-1 px-3.5 py-2.5 overflow-y-auto device-scroll">
                  <div className="flex items-start justify-between gap-2 pb-2 border-b border-zinc-200 dark:border-zinc-800">
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5 text-[9.5px] opacity-65">
                        <span>{activeProject.category}</span>
                        <span>·</span>
                        <span className="tabular-nums">{activeProject.duration}</span>
                      </div>
                      <h2 className="font-display text-base font-bold tracking-tight">
                        {activeProject.name}
                      </h2>
                      <p className="text-[10.5px] opacity-80">{activeProject.tagline}</p>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <div
                        className={`flex rounded-lg p-0.5 text-[9px] font-semibold ${
                          isDark ? 'bg-[#1D2432]' : 'bg-zinc-100'
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => setProjectTab('overview')}
                          className={`px-2 py-0.5 rounded-md cursor-pointer ${
                            projectTab === 'overview'
                              ? 'bg-blue-600 text-white'
                              : 'opacity-70'
                          }`}
                        >
                          Overview
                        </button>
                        <button
                          type="button"
                          onClick={() => setProjectTab('files')}
                          className={`px-2 py-0.5 rounded-md cursor-pointer ${
                            projectTab === 'files'
                              ? 'bg-blue-600 text-white'
                              : 'opacity-70'
                          }`}
                        >
                          Folder Files
                        </button>
                      </div>

                      {activeProject.github && (
                        <a
                          href={activeProject.github}
                          target="_blank"
                          rel="noopener noreferrer"
                          className={`px-2 py-1 rounded-lg text-[9.5px] font-medium flex items-center gap-1 shrink-0 ${
                            isDark
                              ? 'bg-zinc-100 text-zinc-900 hover:bg-white'
                              : 'bg-zinc-900 text-white hover:bg-zinc-800'
                          }`}
                        >
                          GitHub
                          <ExternalLink className="w-2.5 h-2.5" />
                        </a>
                      )}
                    </div>
                  </div>

                  {projectTab === 'overview' ? (
                    <div className="mt-2 space-y-2 text-[10.5px] leading-relaxed">
                      <p className="opacity-90">{activeProject.description}</p>

                      <div
                        className={`p-2 rounded-lg border ${
                          isDark
                            ? 'bg-[#192130] border-zinc-800'
                            : 'bg-zinc-50 border-zinc-200'
                        }`}
                      >
                        <h3 className="font-semibold text-[9.5px] opacity-60 mb-0.5">
                          Problem
                        </h3>
                        <p className="opacity-85">{activeProject.problem}</p>
                      </div>

                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <h3 className="font-semibold text-[9.5px] opacity-60 mb-1">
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
                          <h3 className="font-semibold text-[9.5px] opacity-60 mb-1">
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
                        className={`pt-1.5 border-t flex items-center justify-between gap-2 ${
                          isDark ? 'border-zinc-800' : 'border-zinc-200'
                        }`}
                      >
                        <span className="text-[9.5px] opacity-55 shrink-0">Stack</span>
                        <span className="font-mono-code text-[9.5px] opacity-85 text-right">
                          {activeProject.tech.join(' · ')}
                        </span>
                      </div>
                    </div>
                  ) : (
                    <div className="mt-2.5 grid grid-cols-12 gap-2.5 h-[208px]">
                      <div className="col-span-4 space-y-1">
                        {(
                          [
                            { name: 'README.md', icon: FileText },
                            { name: 'architecture.ts', icon: FileCode2 },
                            { name: 'stack.json', icon: FileJson },
                          ] as const
                        ).map((f) => {
                          const FIcon = f.icon;
                          return (
                            <button
                              key={f.name}
                              type="button"
                              onClick={() => setSelectedRepoFile(f.name)}
                              className={`w-full px-2 py-1.5 rounded-lg border text-left text-[9.5px] font-mono-code flex items-center gap-1.5 cursor-pointer ${
                                selectedRepoFile === f.name
                                  ? 'bg-blue-600 text-white border-blue-600'
                                  : isDark
                                    ? 'bg-[#19202E] border-zinc-800 hover:border-zinc-600'
                                    : 'bg-zinc-50 border-zinc-200 hover:border-zinc-400'
                              }`}
                            >
                              <FIcon className="w-3.5 h-3.5 shrink-0" />
                              <span className="truncate">{f.name}</span>
                            </button>
                          );
                        })}
                      </div>
                      <pre
                        className={`col-span-8 rounded-xl border p-2.5 text-[9px] font-mono-code whitespace-pre-wrap overflow-auto device-scroll ${
                          isDark
                            ? 'bg-[#0D111A] border-zinc-800 text-emerald-300'
                            : 'bg-zinc-900 border-zinc-800 text-emerald-300'
                        }`}
                      >
                        {getRepoFilePreview(activeProject, selectedRepoFile)}
                      </pre>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        ) : (
          /* Desktop Project Folders View when Finder is Closed or Minimized */
          <div className="flex-1 p-2 flex flex-col justify-between">
            <div>
              <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-black/15 dark:bg-white/10 backdrop-blur-md text-[9.5px] font-medium mb-2.5">
                <FolderOpen className="w-3 h-3 text-blue-500" />
                <span className={isDark ? 'text-zinc-100' : 'text-zinc-900'}>
                  macOS Desktop · Tap any Project Folder to open in Finder
                </span>
              </div>
              <div className="grid grid-cols-4 gap-2.5 max-w-[490px]">
                {projects.map((proj) => (
                  <button
                    key={proj.id}
                    type="button"
                    onClick={() => onOpenProject(proj.id)}
                    className="group p-2 rounded-xl hover:bg-white/25 dark:hover:bg-white/10 backdrop-blur-xs text-center cursor-pointer transition-transform hover:-translate-y-0.5"
                  >
                    <div className="w-10 h-8 mx-auto rounded-lg bg-gradient-to-b from-sky-400 to-blue-600 text-white flex items-center justify-center shadow-md">
                      <Folder className="w-4 h-4" />
                    </div>
                    <div
                      className={`text-[9.5px] font-semibold mt-1 truncate ${
                        isDark ? 'text-white drop-shadow' : 'text-zinc-900'
                      }`}
                    >
                      {proj.name}
                    </div>
                  </button>
                ))}
              </div>
            </div>

            <button
              type="button"
              onClick={() => openFinderSection('all')}
              className="self-start px-3 py-1 rounded-lg bg-blue-600 text-white text-[10px] font-semibold shadow cursor-pointer"
            >
              Restore Work Window
            </button>
          </div>
        )}

        {/* Right Desktop Icon Rail */}
        {!windowMaximized && (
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
        )}
      </div>

      {/* Bottom Floating macOS Dock */}
      {!windowMaximized && (
        <div className="pb-1.5 pt-1 flex justify-center shrink-0 relative z-20">
          <div
            className={`px-2 py-1 rounded-2xl border shadow-md flex items-center gap-1.5 backdrop-blur-md ${
              isDark
                ? 'bg-[#19202E]/90 border-zinc-700/80'
                : 'bg-white/88 border-white/80'
            }`}
          >
            {/* Finder / Work Toggle */}
            <button
              type="button"
              onClick={() => openFinderSection('all')}
              title="Finder · Work"
              aria-label="Open Finder"
              className="relative w-6 h-6 rounded-md bg-gradient-to-b from-sky-400 to-blue-600 text-white flex items-center justify-center shadow-2xs transition-transform hover:-translate-y-0.5 cursor-pointer"
            >
              <Folder className="w-3.5 h-3.5" />
              {windowOpen && !windowMinimized && (
                <span className="absolute -bottom-1 w-1 h-1 rounded-full bg-zinc-700 dark:bg-zinc-200" />
              )}
            </button>

            {projects.map((project) => {
              const Icon = getProjectIcon(project.id);
              const isActive = activeProjectId === project.id && windowOpen && !windowMinimized;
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

            <button
              type="button"
              onClick={() => {
                closePopovers();
                setControlCenterOpen((v) => !v);
              }}
              title="Command Centre"
              aria-label="Command Centre"
              className="w-6 h-6 rounded-md bg-zinc-700 text-white flex items-center justify-center transition-transform hover:-translate-y-0.5 cursor-pointer"
            >
              <Volume2 className="w-3.5 h-3.5" />
            </button>

            <a
              href={personal.github}
              target="_blank"
              rel="noopener noreferrer"
              title="GitHub"
              aria-label="Open GitHub"
              className="w-6 h-6 rounded-md bg-zinc-900 text-white flex items-center justify-center transition-transform hover:-translate-y-0.5"
            >
              <Github className="w-3.5 h-3.5" />
            </a>

            <a
              href={`mailto:${personal.email}`}
              title="Email Saketh"
              aria-label="Send Email"
              className="w-6 h-6 rounded-md bg-blue-600 text-white flex items-center justify-center transition-transform hover:-translate-y-0.5"
            >
              <Mail className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>
      )}
      </div>
    </div>
  );
};
