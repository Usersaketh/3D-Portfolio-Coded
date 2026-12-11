import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  Award,
  BatteryCharging,
  ChevronLeft,
  Code2,
  Download,
  ExternalLink,
  FileBadge2,
  FileCheck2,
  FileImage,
  FileText,
  FolderOpen,
  Github,
  Grid2x2,
  Laptop,
  Lock,
  Maximize2,
  Wifi,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { PORTFOLIO_DATA } from '../../data/portfolio';
import {
  flattenDiskFiles,
  formatBytes,
  resolveDocumentFileMeta,
  type WorkspaceDiskEntry,
} from '../../data/workspaceFiles';
import { DOCUMENT_PDF_URLS } from '../classic/classicUtils';
import type { FocusTarget } from '../../state/workspaceState';

interface TabletScreenProps {
  activeDocId: string | null;
  resumePage: number;
  resumeZoom: number;
  isDark: boolean;
  onOpenDoc: (docId: string | null) => void;
  onSetResumePage: (page: number) => void;
  onAdjustZoom: (nextZoom: number) => void;
  onFocusWorkspace?: (target: FocusTarget, projectId?: string) => void;
}

type TabletApp = 'launcher' | 'resume' | 'drive' | 'projects';

function getDocIcon(kind: string) {
  switch (kind) {
    case 'Resume PDF':
      return FileText;
    case 'Certification':
      return FileBadge2;
    case 'Publication':
      return FileCheck2;
    default:
      return Award;
  }
}

export const TabletScreen: React.FC<TabletScreenProps> = React.memo(({
  activeDocId,
  resumeZoom,
  isDark,
  onOpenDoc,
  onAdjustZoom,
  onFocusWorkspace,
}) => {
  const {
    personal,
    education,
    experience,
    projects,
    skills,
    achievements,
    documents,
    workspaceMeta,
  } = PORTFOLIO_DATA;

  const [now, setNow] = useState(() => new Date());
  const [activeApp, setActiveApp] = useState<TabletApp>('launcher');
  const [activeDiskFile, setActiveDiskFile] = useState<WorkspaceDiskEntry | null>(
    null,
  );

  const diskFiles = useMemo(() => flattenDiskFiles(), []);
  const codebaseResumeFile = useMemo(() => {
    const resumeDoc = documents.find((d) => d.id === 'resume-pdf');
    const resolved = resolveDocumentFileMeta(
      resumeDoc ?? {
        id: 'resume-pdf',
        title: workspaceMeta.resumePdfName,
        size: '',
      },
      workspaceMeta.resumePdfPath,
    );
    return {
      url: resolved.url,
      name: resumeDoc?.title ?? workspaceMeta.resumePdfName,
    };
  }, [documents, workspaceMeta.resumePdfName, workspaceMeta.resumePdfPath]);

  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 15000);
    return () => window.clearInterval(id);
  }, []);

  // Sync external document openings cleanly
  useEffect(() => {
    if (activeDocId === 'resume-pdf') {
      setActiveDiskFile(null);
      setActiveApp('resume');
    } else if (activeDocId) {
      setActiveDiskFile(null);
      setActiveApp('drive');
    }
  }, [activeDocId]);

  const formattedTime = new Intl.DateTimeFormat('en-IN', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
    timeZone: workspaceMeta.clockTimeZone,
  }).format(now);

  const formattedDay = new Intl.DateTimeFormat('en-IN', {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
    timeZone: workspaceMeta.clockTimeZone,
  }).format(now);

  const shortDay = new Intl.DateTimeFormat('en-IN', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    timeZone: workspaceMeta.clockTimeZone,
  }).format(now);

  const activeDoc = documents.find((d) => d.id === activeDocId) ?? null;

  const returnToDesktop = () => {
    setActiveDiskFile(null);
    onOpenDoc(null);
    setActiveApp('launcher');
  };

  const openResumeApp = () => {
    setActiveDiskFile(null);
    onOpenDoc('resume-pdf');
    setActiveApp('resume');
  };

  const openDriveApp = () => {
    setActiveDiskFile(null);
    onOpenDoc(null);
    setActiveApp('drive');
  };

  const openProjectsApp = () => {
    setActiveDiskFile(null);
    onOpenDoc(null);
    setActiveApp('projects');
  };

  const handleAndroidBack = () => {
    if (activeDiskFile) {
      setActiveDiskFile(null);
      return;
    }
    if (activeApp === 'drive' && activeDoc) {
      onOpenDoc(null);
      return;
    }
    if (activeApp !== 'launcher') {
      returnToDesktop();
    }
  };

  return (
    <div className="w-[1280px] h-[800px] overflow-hidden">
      <div
        data-testid="tablet-screen"
        style={{ zoom: 2 }}
        className={`w-[640px] h-[400px] select-none overflow-hidden flex flex-col relative ${
          isDark ? 'bg-[#0F141E] text-[#E6E1E5]' : 'bg-[#EAF3EC] text-[#1D1B20]'
        }`}
      >
        {/* Android 15 Tablet Status Bar */}
        <div
          className={`h-6 px-3.5 flex items-center justify-between text-[10px] shrink-0 relative z-20 ${
            isDark
              ? 'bg-[#101622]/92 text-zinc-200 border-b border-white/10'
              : 'bg-white/75 text-slate-900 border-b border-black/5'
          }`}
        >
          <div className="flex items-center gap-2 font-medium tabular-nums">
            <span>{formattedTime}</span>
            <span className="opacity-45">·</span>
            <span className="opacity-80">{shortDay}</span>
          </div>
          <div className="flex items-center gap-2.5 opacity-90">
            <Wifi className="w-3 h-3" />
            <span className="font-mono-code text-[9.5px] flex items-center gap-1">
              <BatteryCharging className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
              94%
            </span>
          </div>
        </div>

        {/* App Toolbar when inside Resume / Drive / Projects */}
        {activeApp !== 'launcher' && (
          <div
            className={`h-9 px-3.5 flex items-center justify-between border-b shrink-0 relative z-20 ${
              isDark
                ? 'bg-[#171D28] border-zinc-800'
                : 'bg-white/95 border-slate-200'
            }`}
          >
            <div className="flex items-center gap-2 min-w-0">
              <button
                type="button"
                onClick={handleAndroidBack}
                className={`px-2.5 py-1 rounded-full text-[10px] font-semibold flex items-center gap-1 cursor-pointer transition-colors shrink-0 ${
                  isDark
                    ? 'bg-[#252E3E] text-zinc-100 hover:bg-[#313C50]'
                    : 'bg-slate-100 text-slate-900 hover:bg-slate-200'
                }`}
              >
                <ArrowLeft className="w-3 h-3" />
                {activeDiskFile || (activeApp === 'drive' && activeDoc)
                  ? 'Drive'
                  : 'Apps'}
              </button>
              <span className="font-display text-xs font-semibold truncate">
                {activeApp === 'resume'
                  ? 'Resume'
                  : activeApp === 'projects'
                    ? 'Projects & GitHub Source'
                    : activeDiskFile
                      ? activeDiskFile.name
                      : activeDoc
                        ? activeDoc.label
                        : 'Drive · Certs & Files'}
              </span>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              {activeApp === 'resume' && (
                <>
                  <button
                    type="button"
                    onClick={openDriveApp}
                    className={`px-2 py-1 rounded-full text-[10px] font-semibold flex items-center gap-1 cursor-pointer transition-colors ${
                      isDark
                        ? 'bg-[#252E3E] text-sky-300 hover:bg-[#313C50]'
                        : 'bg-sky-50 text-sky-800 border border-sky-200 hover:bg-sky-100'
                    }`}
                  >
                    <FolderOpen className="w-3 h-3" />
                    Drive &amp; Certs
                  </button>
                  <button
                    type="button"
                    onClick={openProjectsApp}
                    className={`px-2 py-1 rounded-full text-[10px] font-semibold flex items-center gap-1 cursor-pointer transition-colors ${
                      isDark
                        ? 'bg-[#252E3E] text-zinc-200 hover:bg-[#313C50]'
                        : 'bg-slate-100 text-slate-800 border border-slate-200 hover:bg-slate-200'
                    }`}
                  >
                    <Code2 className="w-3 h-3" />
                    Projects
                  </button>
                  <div
                    className={`flex items-center rounded-full border px-1 py-0.5 text-[10px] ${
                      isDark
                        ? 'border-zinc-700 bg-[#10151F]'
                        : 'border-slate-300 bg-white'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => onAdjustZoom(resumeZoom - 0.15)}
                      aria-label="Zoom out"
                      className="p-0.5 cursor-pointer hover:opacity-75"
                    >
                      <ZoomOut className="w-3 h-3" />
                    </button>
                    <span className="px-1 font-mono-code tabular-nums w-9 text-center">
                      {Math.round(resumeZoom * 100)}%
                    </span>
                    <button
                      type="button"
                      onClick={() => onAdjustZoom(resumeZoom + 0.15)}
                      aria-label="Zoom in"
                      className="p-0.5 cursor-pointer hover:opacity-75"
                    >
                      <ZoomIn className="w-3 h-3" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onAdjustZoom(1)}
                      title="Reset zoom"
                      aria-label="Reset zoom"
                      className="px-1 py-0.5 rounded-full opacity-75 hover:opacity-100 cursor-pointer"
                    >
                      <Maximize2 className="w-2.5 h-2.5" />
                    </button>
                  </div>

                  <a
                    href={codebaseResumeFile.url}
                    download={codebaseResumeFile.name}
                    className="px-2.5 py-1 rounded-full text-[10px] font-semibold flex items-center gap-1 bg-emerald-600 text-white hover:bg-emerald-700 shadow-xs"
                  >
                    <Download className="w-3 h-3" />
                    Download PDF
                  </a>
                </>
              )}

              {activeApp === 'drive' && (activeDiskFile || activeDoc) && (
                <a
                  href={
                    activeDiskFile
                      ? activeDiskFile.url
                      : resolveDocumentFileMeta(
                          activeDoc!,
                          DOCUMENT_PDF_URLS[activeDoc!.id] ??
                            workspaceMeta.resumePdfPath,
                        ).url
                  }
                  download={activeDiskFile ? activeDiskFile.name : activeDoc?.title}
                  className="px-2.5 py-1 rounded-full text-[10px] font-semibold flex items-center gap-1 bg-sky-600 text-white hover:bg-sky-700"
                >
                  <Download className="w-3 h-3" />
                  Download File
                </a>
              )}
            </div>
          </div>
        )}

        {/* ==================== MAIN VIEWPORT ==================== */}
        {activeApp === 'launcher' ? (
          /* Android 15 Scenic Landscape Launcher with 3 Apps + Date & Time */
          <div className="flex-1 min-h-0 relative overflow-hidden flex flex-col justify-between p-6">
            {/* Scenic Landscape Wallpaper SVG */}
            <svg
              aria-hidden="true"
              viewBox="0 0 640 340"
              preserveAspectRatio="none"
              className="pointer-events-none absolute inset-0 w-full h-full"
            >
              <defs>
                <linearGradient id="androidSky" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={isDark ? '#0B162C' : '#7BC6F8'} />
                  <stop offset="55%" stopColor={isDark ? '#182C4A' : '#BEE5FB'} />
                  <stop offset="100%" stopColor={isDark ? '#23364D' : '#FFF1D6'} />
                </linearGradient>
                <radialGradient id="androidSun" cx="76%" cy="28%" r="24%">
                  <stop offset="0%" stopColor={isDark ? '#E2E8F0' : '#FFF9D6'} stopOpacity="0.95" />
                  <stop offset="55%" stopColor={isDark ? '#94A3B8' : '#FDE68A'} stopOpacity="0.35" />
                  <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
                </radialGradient>
              </defs>
              <rect width="640" height="340" fill="url(#androidSky)" />
              <rect width="640" height="340" fill="url(#androidSun)" />
              {/* Soft clouds */}
              <g fill={isDark ? 'rgba(255,255,255,0.08)' : 'rgba(255,255,255,0.78)'}>
                <ellipse cx="140" cy="72" rx="52" ry="16" />
                <ellipse cx="168" cy="68" rx="34" ry="13" />
                <ellipse cx="385" cy="54" rx="46" ry="14" />
                <ellipse cx="412" cy="52" rx="28" ry="11" />
              </g>
              {/* Distant mountain ridge */}
              <path
                d="M0 225 L95 162 L185 204 L295 144 L415 198 L530 154 L640 198 L640 340 L0 340 Z"
                fill={isDark ? '#1A2D42' : '#8EB5D6'}
              />
              {/* Mid green valley hills */}
              <path
                d="M0 250 C140 205 260 272 415 224 C515 192 585 218 640 205 L640 340 L0 340 Z"
                fill={isDark ? '#1D4238' : '#7EC876'}
              />
              {/* Foreground meadow */}
              <path
                d="M0 284 C160 256 320 306 500 264 C568 248 612 260 640 255 L640 340 L0 340 Z"
                fill={isDark ? '#15322A' : '#58AD56'}
              />
            </svg>

            {/* Live Android Clock & Date Widget */}
            <div className="relative z-10 flex items-start justify-between">
              <div
                className={`px-4 py-3 rounded-2xl border shadow-sm ${
                  isDark
                    ? 'bg-[#0F172A]/80 border-white/12 text-white'
                    : 'bg-white/82 border-white/90 text-slate-900'
                }`}
              >
                <div
                  data-testid="tablet-live-clock"
                  className="font-display text-4xl font-bold tracking-tight tabular-nums leading-none"
                >
                  {formattedTime}
                </div>
                <div className="text-xs font-medium opacity-80 mt-1.5">
                  {formattedDay}
                </div>
                <div className="text-[10px] font-mono-code opacity-60 mt-0.5">
                  {personal.name} · {personal.location}
                </div>
              </div>

              <a
                href={codebaseResumeFile.url}
                download={codebaseResumeFile.name}
                className={`px-3 py-2 rounded-2xl border text-[11px] font-semibold flex items-center gap-1.5 shadow-sm transition-transform hover:-translate-y-0.5 ${
                  isDark
                    ? 'bg-[#0F172A]/85 border-white/15 text-emerald-300 hover:bg-[#16213A]'
                    : 'bg-white/88 border-white text-slate-900 hover:bg-white'
                }`}
              >
                <Download className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                Download Resume PDF
              </a>
            </div>

            {/* Strictly Three Android App Icons: Resume, Drive, Projects */}
            <div className="relative z-10 flex items-center justify-center">
              <div
                className={`px-6 py-4 rounded-3xl border shadow-lg grid grid-cols-3 gap-7 ${
                  isDark
                    ? 'bg-[#0F172A]/82 border-white/15'
                    : 'bg-white/84 border-white/95'
                }`}
              >
                <button
                  type="button"
                  onClick={openResumeApp}
                  className="group flex flex-col items-center gap-2 cursor-pointer"
                >
                  <div className="w-14 h-14 rounded-2xl bg-[#0F766E] text-white flex items-center justify-center shadow-md transition-transform group-hover:-translate-y-1">
                    <FileText className="w-7 h-7" />
                  </div>
                  <span className="text-xs font-semibold tracking-tight">
                    Resume
                  </span>
                </button>

                <button
                  type="button"
                  onClick={openDriveApp}
                  className="group flex flex-col items-center gap-2 cursor-pointer"
                >
                  <div className="w-14 h-14 rounded-2xl bg-[#2563EB] text-white flex items-center justify-center shadow-md transition-transform group-hover:-translate-y-1">
                    <FolderOpen className="w-7 h-7" />
                  </div>
                  <span className="text-xs font-semibold tracking-tight">
                    Drive
                  </span>
                </button>

                <button
                  type="button"
                  onClick={openProjectsApp}
                  className="group flex flex-col items-center gap-2 cursor-pointer"
                >
                  <div className="w-14 h-14 rounded-2xl bg-[#18181B] text-white flex items-center justify-center shadow-md transition-transform group-hover:-translate-y-1">
                    <Code2 className="w-7 h-7" />
                  </div>
                  <span className="text-xs font-semibold tracking-tight">
                    Projects
                  </span>
                </button>
              </div>
            </div>

            <div className="relative z-10 text-center text-[10px] font-medium text-white drop-shadow-xs">
              Tap Resume, Drive, or Projects to open
            </div>
          </div>
        ) : activeApp === 'resume' ? (
          /* Unified Single-Page Resume Reader combining all sections */
          <div
            className={`flex-1 min-h-0 overflow-auto device-scroll p-3 ${
              isDark ? 'bg-[#0A0E16]' : 'bg-[#DDE3EA]'
            }`}
          >
            <div
              style={{ zoom: resumeZoom }}
              className="w-[572px] mx-auto bg-white text-zinc-900 rounded-lg shadow-md border border-slate-300 p-5 mb-2 space-y-3 text-[10px] leading-snug"
            >
              {/* Header */}
              <div className="border-b border-zinc-300 pb-2">
                <div className="flex items-baseline justify-between gap-2">
                  <h2 className="font-display text-lg font-bold text-zinc-950">
                    {personal.name}
                  </h2>
                  <span className="text-[11px] font-semibold text-teal-800">
                    {personal.title}
                  </span>
                </div>
                <div className="text-[9px] text-zinc-600 mt-1 flex flex-wrap gap-x-2 gap-y-0.5">
                  <span>{personal.email}</span>
                  <span>·</span>
                  <span>{personal.phone}</span>
                  <span>·</span>
                  <span>{personal.location}</span>
                  <span>·</span>
                  <span>{personal.githubHandle}</span>
                  <span>·</span>
                  <span>{personal.linkedinHandle}</span>
                </div>
              </div>

              {/* Summary */}
              <div>
                <h3 className="text-[9px] font-bold uppercase tracking-wider text-zinc-500 mb-0.5">
                  Summary
                </h3>
                <p className="text-[10px] text-zinc-800 leading-relaxed">
                  {personal.summary}
                </p>
              </div>

              {/* Education & Experience side-by-side / compact */}
              <div className="grid grid-cols-1 gap-2.5">
                <div>
                  <h3 className="text-[9px] font-bold uppercase tracking-wider text-zinc-500 mb-0.5">
                    Education
                  </h3>
                  {education.map((edu) => (
                    <div key={edu.institution}>
                      <div className="flex justify-between font-semibold text-zinc-900">
                        <span>
                          {edu.degree} — {edu.specialization}
                        </span>
                        <span className="tabular-nums">{edu.duration}</span>
                      </div>
                      <div className="flex justify-between text-zinc-700 mt-0.5">
                        <span>{edu.institution}</span>
                        <span className="font-mono-code font-semibold">
                          CGPA: {edu.cgpa}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>

                <div>
                  <h3 className="text-[9px] font-bold uppercase tracking-wider text-zinc-500 mb-0.5">
                    Experience
                  </h3>
                  {experience.map((exp) => (
                    <div key={exp.company}>
                      <div className="flex justify-between font-semibold text-zinc-900">
                        <span>
                          {exp.company} — {exp.role}
                        </span>
                        <span className="tabular-nums">{exp.duration}</span>
                      </div>
                      <ul className="mt-0.5 space-y-0.5 list-disc pl-4 text-zinc-800">
                        {exp.highlights.map((h) => (
                          <li key={h}>{h}</li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </div>

              {/* Technical Skills */}
              <div>
                <h3 className="text-[9px] font-bold uppercase tracking-wider text-zinc-500 mb-1">
                  Technical Skills
                </h3>
                <div className="grid grid-cols-2 gap-x-4 gap-y-1 text-[9.5px]">
                  {skills.map((group) => (
                    <div key={group.id}>
                      <span className="font-semibold text-zinc-900">{group.title}: </span>
                      <span className="text-zinc-700">{group.items.join(', ')}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Selected Projects */}
              <div>
                <h3 className="text-[9px] font-bold uppercase tracking-wider text-zinc-500 mb-1">
                  Projects ({projects.length})
                </h3>
                <div className="grid grid-cols-2 gap-x-4 gap-y-1.5">
                  {projects.map((proj) => (
                    <div key={proj.id}>
                      <div className="flex justify-between gap-1 font-semibold text-zinc-900 text-[9.5px]">
                        <span className="truncate">{proj.name}</span>
                        <span className="text-[8.5px] text-zinc-500 tabular-nums shrink-0">
                          {proj.duration}
                        </span>
                      </div>
                      <p className="text-[9px] text-zinc-700 leading-snug mt-0.5">
                        {proj.tagline}.{' '}
                        <span className="font-mono-code text-zinc-500">
                          [{proj.tech.slice(0, 4).join(', ')}]
                        </span>
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Achievements, Publications & Certifications */}
              <div>
                <h3 className="text-[9px] font-bold uppercase tracking-wider text-zinc-500 mb-1">
                  Achievements, Publications & Certifications
                </h3>
                <ul className="space-y-0.5 list-disc pl-4 text-[9.5px] text-zinc-800">
                  {achievements.map((a) => (
                    <li key={a.id}>
                      <strong>
                        {a.title} ({a.year}):
                      </strong>{' '}
                      {a.description}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        ) : activeApp === 'projects' ? (
          /* Android Projects App: Clean List with GitHub Source Download Links */
          <div
            className={`flex-1 min-h-0 overflow-y-auto device-scroll p-3.5 ${
              isDark ? 'bg-[#10151F]' : 'bg-[#F3F5F8]'
            }`}
          >
            <div className="space-y-2 max-w-[590px] mx-auto">
              {projects.map((proj) => {
                const isPublic =
                  proj.visibility === 'public' && Boolean(proj.github);
                const repoHref = proj.github;
                const zipHref = isPublic
                  ? `${repoHref.replace(/\/$/, '')}/archive/refs/heads/main.zip`
                  : '';
                return (
                  <div
                    key={proj.id}
                    className={`p-3 rounded-xl border flex items-center justify-between gap-3 ${
                      isDark
                        ? 'bg-[#171E2C] border-zinc-800'
                        : 'bg-white border-slate-200'
                    }`}
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <span className="font-display text-xs font-bold truncate">
                          {proj.name}
                        </span>
                        <span
                          className={`px-1.5 py-0.5 rounded text-[8.5px] font-mono-code ${
                            isDark
                              ? 'bg-zinc-800 text-zinc-300'
                              : 'bg-slate-100 text-slate-700'
                          }`}
                        >
                          {proj.category}
                        </span>
                      </div>
                      <p className="text-[10px] opacity-75 truncate mt-0.5">
                        {proj.tagline}
                      </p>
                      <div className="text-[9px] font-mono-code opacity-55 truncate mt-1">
                        {proj.tech.slice(0, 5).join(' · ')}
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      {isPublic ? (
                        <>
                          <a
                            href={zipHref}
                            target="_blank"
                            rel="noopener noreferrer"
                            title={`Download ${proj.name} source zip`}
                            className="px-2.5 py-1.5 rounded-lg bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 text-[10px] font-semibold flex items-center gap-1 hover:opacity-90"
                          >
                            <Download className="w-3 h-3" />
                            Source
                          </a>
                          <a
                            href={repoHref}
                            target="_blank"
                            rel="noopener noreferrer"
                            title={`Open ${proj.name} on GitHub`}
                            className={`px-2 py-1.5 rounded-lg border text-[10px] font-medium flex items-center gap-1 ${
                              isDark
                                ? 'border-zinc-700 text-zinc-200 hover:bg-zinc-800'
                                : 'border-slate-300 text-slate-700 hover:bg-slate-100'
                            }`}
                          >
                            <Github className="w-3 h-3" />
                            GitHub
                            <ExternalLink className="w-2.5 h-2.5 opacity-60" />
                          </a>
                        </>
                      ) : (
                        <span
                          data-testid={`tablet-private-badge-${proj.id}`}
                          className={`px-2.5 py-1.5 rounded-lg border text-[10px] font-mono-code font-medium flex items-center gap-1 ${
                            isDark
                              ? 'border-zinc-700 bg-zinc-800/70 text-zinc-300'
                              : 'border-slate-300 bg-slate-100 text-slate-700'
                          }`}
                        >
                          <Lock className="w-3 h-3" />
                          Private Repository
                        </span>
                      )}
                      <button
                        type="button"
                        onClick={() => onFocusWorkspace?.('laptop', proj.id)}
                        title="Open in MacBook"
                        className={`p-1.5 rounded-lg border cursor-pointer ${
                          isDark
                            ? 'border-zinc-700 text-zinc-300 hover:bg-zinc-800'
                            : 'border-slate-300 text-slate-600 hover:bg-slate-100'
                        }`}
                      >
                        <Laptop className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ) : activeDiskFile ? (
          /* Built-in Drive File Viewer (Never blocked by Chrome) */
          <div
            className={`flex-1 min-h-0 overflow-y-auto device-scroll p-3.5 ${
              isDark ? 'bg-[#0A0E16]' : 'bg-[#EAECEF]'
            }`}
          >
            {['png', 'jpg', 'jpeg', 'webp', 'avif'].includes(activeDiskFile.ext ?? '') ? (
              <div className="h-full rounded-xl border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 flex items-center justify-center p-3">
                <img
                  src={activeDiskFile.url}
                  alt={activeDiskFile.name}
                  className="max-w-full max-h-full object-contain rounded-lg"
                />
              </div>
            ) : (
              (() => {
                const matched = documents.find(
                  (d) => d.title.toLowerCase() === activeDiskFile.name.toLowerCase(),
                );
                return (
                  <div className="max-w-[560px] mx-auto bg-white text-zinc-900 rounded-xl shadow-md border border-slate-300 p-5 space-y-3">
                    <div className="flex items-start justify-between gap-3 border-b border-zinc-200 pb-2.5">
                      <div className="min-w-0">
                        <div className="font-mono-code text-[10px] uppercase tracking-wider text-sky-700">
                          {matched?.kind ?? 'Repository Document'} ·{' '}
                          {formatBytes(activeDiskFile.sizeBytes)}
                        </div>
                        <h3 className="font-display text-base font-bold truncate mt-0.5">
                          {matched?.label ?? activeDiskFile.name}
                        </h3>
                        <div className="font-mono-code text-[10px] text-zinc-500 truncate">
                          {activeDiskFile.path}
                        </div>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <a
                          href={activeDiskFile.url}
                          download={activeDiskFile.name}
                          className="px-2.5 py-1.5 rounded-lg bg-sky-600 text-white text-[10px] font-semibold flex items-center gap-1"
                        >
                          <Download className="w-3 h-3" />
                          Download
                        </a>
                        <a
                          href={activeDiskFile.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="px-2.5 py-1.5 rounded-lg border border-zinc-300 text-[10px] font-medium flex items-center gap-1"
                        >
                          Open Tab
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      </div>
                    </div>

                    <p className="text-xs text-zinc-700 leading-relaxed">
                      {matched?.summary ??
                        `Stored inside repository at public${activeDiskFile.url}. Download or open in a browser tab to inspect the raw ${activeDiskFile.ext?.toUpperCase() || 'file'} document.`}
                    </p>

                    <div className="p-3 rounded-lg bg-slate-50 border border-slate-200 text-[11px] space-y-1">
                      <div>
                        <span className="font-semibold">Holder:</span> {personal.name}
                      </div>
                      <div>
                        <span className="font-semibold">Institution:</span>{' '}
                        {education[0].institution}
                      </div>
                      <div>
                        <span className="font-semibold">Verified Path:</span>{' '}
                        <span className="font-mono-code">{activeDiskFile.url}</span>
                      </div>
                    </div>
                  </div>
                );
              })()
            )}
          </div>
        ) : activeDoc ? (
          /* Built-in Verified Credential Detail Card */
          <div
            className={`flex-1 min-h-0 overflow-auto device-scroll p-4 flex justify-center ${
              isDark ? 'bg-[#0A0E16]' : 'bg-[#EAECEF]'
            }`}
          >
            <div className="w-[540px] bg-white text-zinc-900 rounded-xl shadow-md border border-slate-300 p-5 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between border-b border-zinc-200 pb-2.5">
                  <span className="font-mono-code text-[10px] uppercase tracking-wider text-sky-700">
                    {activeDoc.kind} · Verified {activeDoc.updated}
                  </span>
                  <span className="font-mono-code text-[10px] text-zinc-500">
                    {activeDoc.title}
                  </span>
                </div>
                <h2 className="font-display text-lg font-bold text-zinc-950 mt-3">
                  {activeDoc.label}
                </h2>
                <p className="text-xs text-zinc-700 leading-relaxed mt-2">
                  {activeDoc.summary}
                </p>
                <div className="mt-4 p-3 rounded-lg bg-slate-50 border border-slate-200 text-xs space-y-1">
                  <div>
                    <span className="font-semibold">Issued To:</span> {personal.name}
                  </div>
                  <div>
                    <span className="font-semibold">Program:</span>{' '}
                    {education[0].degree} ({education[0].specialization})
                  </div>
                  <div>
                    <span className="font-semibold">Institution:</span>{' '}
                    {education[0].institution}
                  </div>
                </div>
              </div>
              <div className="text-[10px] font-mono-code text-zinc-500 border-t border-zinc-200 pt-2.5 flex justify-between">
                <span>{personal.website}</span>
                <span>Document ID: {activeDoc.id}</span>
              </div>
            </div>
          </div>
        ) : (
          /* Drive Directory: Credentials & Codebase Files */
          <div
            className={`flex-1 min-h-0 overflow-y-auto device-scroll p-3.5 space-y-3 ${
              isDark ? 'bg-[#10151F]' : 'bg-[#F3F5F8]'
            }`}
          >
            <div>
              <div className="text-[10px] font-mono-code uppercase tracking-wider opacity-60 mb-1.5">
                Verified Credentials
              </div>
              <div className="grid grid-cols-2 gap-2">
                {documents.map((doc) => {
                  const Icon = getDocIcon(doc.kind);
                  const docMeta = resolveDocumentFileMeta(
                    doc,
                    DOCUMENT_PDF_URLS[doc.id] ?? '',
                  );
                  return (
                    <div
                      key={doc.id}
                      className={`p-2 rounded-xl border flex items-center gap-2 ${
                        isDark
                          ? 'bg-[#171E2C] border-zinc-800'
                          : 'bg-white border-slate-200'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => {
                          if (doc.id === 'resume-pdf') {
                            openResumeApp();
                          } else {
                            onOpenDoc(doc.id);
                          }
                        }}
                        className="flex-1 min-w-0 flex items-center gap-2 text-left cursor-pointer"
                      >
                        <div
                          className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${
                            isDark
                              ? 'bg-[#252E3E] text-sky-300'
                              : 'bg-sky-50 text-sky-700'
                          }`}
                        >
                          <Icon className="w-3.5 h-3.5" />
                        </div>
                        <div className="min-w-0">
                          <div className="text-[10px] font-semibold truncate">
                            {doc.label}
                          </div>
                          <div className="text-[8.5px] opacity-60 truncate font-mono-code">
                            {doc.kind} · {doc.updated} · {docMeta.size}
                          </div>
                        </div>
                      </button>
                      {docMeta.url && (
                        <a
                          href={docMeta.url}
                          download={doc.title}
                          title={`Download ${doc.title}`}
                          className="p-1.5 rounded-lg hover:bg-black/5 dark:hover:bg-white/10 shrink-0"
                        >
                          <Download className="w-3 h-3" />
                        </a>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            <div>
              <div className="text-[10px] font-mono-code uppercase tracking-wider opacity-60 mb-1.5">
                Repository Files ({diskFiles.length})
              </div>
              <div className="grid grid-cols-2 gap-2">
                {diskFiles.map((file) => {
                  const isImg = ['png', 'jpg', 'jpeg', 'webp', 'avif'].includes(
                    file.ext ?? '',
                  );
                  return (
                    <div
                      key={file.path}
                      className={`p-2 rounded-xl border flex items-center gap-2 ${
                        isDark
                          ? 'bg-[#171E2C] border-zinc-800'
                          : 'bg-white border-slate-200'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => setActiveDiskFile(file)}
                        className="flex-1 min-w-0 flex items-center gap-2 text-left cursor-pointer"
                      >
                        <div
                          className={`w-6 h-6 rounded-lg flex items-center justify-center shrink-0 ${
                            isDark
                              ? 'bg-zinc-800 text-amber-300'
                              : 'bg-amber-50 text-amber-700'
                          }`}
                        >
                          {isImg ? (
                            <FileImage className="w-3.5 h-3.5" />
                          ) : (
                            <FileText className="w-3.5 h-3.5" />
                          )}
                        </div>
                        <div className="min-w-0">
                          <div className="text-[9.5px] font-semibold truncate">
                            {file.name}
                          </div>
                          <div className="text-[8px] opacity-55 truncate font-mono-code">
                            {file.path} · {formatBytes(file.sizeBytes)}
                          </div>
                        </div>
                      </button>
                      <a
                        href={file.url}
                        download={file.name}
                        title={`Download ${file.name}`}
                        className="p-1 rounded-lg hover:bg-black/5 dark:hover:bg-white/10 shrink-0"
                      >
                        <Download className="w-3 h-3" />
                      </a>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* Android 15 Tablet Bottom Taskbar (Strictly 3 Apps, Zero "Home" Label) */}
        <div
          className={`h-9 px-4 flex items-center justify-between border-t shrink-0 relative z-20 ${
            isDark
              ? 'bg-[#101622]/94 border-white/10 text-zinc-300'
              : 'bg-white/88 border-black/10 text-slate-700'
          }`}
        >
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={handleAndroidBack}
              title="Back"
              aria-label="Back"
              className="p-1 rounded-full hover:bg-black/10 dark:hover:bg-white/10 cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={returnToDesktop}
              title="App Drawer"
              aria-label="App Drawer"
              className="p-1 rounded-full hover:bg-black/10 dark:hover:bg-white/10 cursor-pointer"
            >
              <Grid2x2 className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Three Pinned Android Apps: Resume, Drive, Projects */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={openResumeApp}
              className={`px-2.5 py-1 rounded-full text-[9.5px] font-semibold flex items-center gap-1 cursor-pointer ${
                activeApp === 'resume'
                  ? 'bg-[#0F766E] text-white'
                  : 'hover:bg-black/10 dark:hover:bg-white/10'
              }`}
            >
              <FileText className="w-3 h-3" />
              Resume
            </button>
            <button
              type="button"
              onClick={openDriveApp}
              className={`px-2.5 py-1 rounded-full text-[9.5px] font-semibold flex items-center gap-1 cursor-pointer ${
                activeApp === 'drive'
                  ? 'bg-[#2563EB] text-white'
                  : 'hover:bg-black/10 dark:hover:bg-white/10'
              }`}
            >
              <FolderOpen className="w-3 h-3" />
              Drive
            </button>
            <button
              type="button"
              onClick={openProjectsApp}
              className={`px-2.5 py-1 rounded-full text-[9.5px] font-semibold flex items-center gap-1 cursor-pointer ${
                activeApp === 'projects'
                  ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900'
                  : 'hover:bg-black/10 dark:hover:bg-white/10'
              }`}
            >
              <Code2 className="w-3 h-3" />
              Projects
            </button>
          </div>

          <div className="font-mono-code text-[9px] opacity-60 hidden sm:block">
            {workspaceMeta.documentsFolderPath}
          </div>
        </div>
      </div>
    </div>
  );
});
