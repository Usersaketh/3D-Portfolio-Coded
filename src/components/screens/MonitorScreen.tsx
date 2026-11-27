import React, { useEffect, useState } from 'react';
import {
  Briefcase,
  Compass,
  Cpu,
  ExternalLink,
  Folder,
  Globe,
  GraduationCap,
  LayoutGrid,
  Lock,
  MapPin,
  Minus,
  RotateCw,
  Search,
  Square,
  Terminal,
  User,
  Volume2,
  Wifi,
  X,
} from 'lucide-react';
import { PORTFOLIO_DATA } from '../../data/portfolio';
import type { MonitorSection } from '../../state/workspaceState';

interface MonitorScreenProps {
  activeSection: MonitorSection;
  isDark: boolean;
  onSelectSection: (section: MonitorSection) => void;
}

export const MonitorScreen: React.FC<MonitorScreenProps> = ({
  activeSection,
  isDark,
  onSelectSection,
}) => {
  const { personal, about, education, experience, achievements, workspaceMeta } =
    PORTFOLIO_DATA;

  const [now, setNow] = useState(() => new Date());
  const [windowState, setWindowState] = useState<'restored' | 'maximized' | 'minimized'>(
    'restored',
  );
  const [startMenuOpen, setStartMenuOpen] = useState(false);

  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 15000);
    return () => window.clearInterval(timer);
  }, []);

  const navTabs: {
    id: MonitorSection;
    label: string;
    path: string;
    icon: React.ComponentType<{ className?: string }>;
  }[] = [
    { id: 'about', label: 'About Me', path: 'about', icon: User },
    { id: 'experience', label: 'Experience', path: 'experience', icon: Briefcase },
    { id: 'education', label: 'Education', path: 'education', icon: GraduationCap },
    { id: 'journey', label: 'Journey', path: 'journey', icon: Compass },
  ];

  const currentTab = navTabs.find((t) => t.id === activeSection) ?? navTabs[0];

  const clockTime = new Intl.DateTimeFormat('en-IN', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
    timeZone: workspaceMeta.clockTimeZone,
  }).format(now);

  const clockDate = new Intl.DateTimeFormat('en-IN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    timeZone: workspaceMeta.clockTimeZone,
  }).format(now);

  const openSectionInBrowser = (section: MonitorSection) => {
    onSelectSection(section);
    if (windowState === 'minimized') {
      setWindowState('restored');
    }
    setStartMenuOpen(false);
  };

  return (
    <div
      data-testid="monitor-screen"
      className="w-[900px] h-[410px] select-none overflow-hidden flex flex-col relative"
      style={{
        background: isDark
          ? 'radial-gradient(circle at 65% 32%, #1E3A5F 0%, #101A2C 45%, #090D16 100%)'
          : 'radial-gradient(circle at 68% 30%, #93C5FD 0%, #DBEAFE 38%, #E0E7FF 70%, #CBD5E1 100%)',
      }}
    >
      {/* Subtle Windows 11 Bloom Wallpaper Ribbon */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute right-14 top-7 w-72 h-56 rounded-full blur-2xl opacity-45"
        style={{
          background: isDark
            ? 'linear-gradient(135deg, #2563EB 0%, #38BDF8 50%, #6366F1 100%)'
            : 'linear-gradient(135deg, #3B82F6 0%, #60A5FA 45%, #818CF8 100%)',
        }}
      />

      {/* Windows 11 Desktop Area */}
      <div className="flex-1 min-h-0 relative flex">
        {/* Left Windows Desktop Icons */}
        <div
          className={`w-[78px] py-3 px-2 flex flex-col gap-2.5 shrink-0 z-10 ${
            windowState === 'maximized' ? 'hidden' : 'flex'
          }`}
        >
          <button
            type="button"
            onClick={() => setWindowState('restored')}
            className="group flex flex-col items-center gap-1 p-1.5 rounded-md hover:bg-white/20 cursor-pointer text-center"
          >
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-sky-500 to-blue-700 text-white flex items-center justify-center shadow-sm">
              <Globe className="w-4 h-4" />
            </div>
            <span
              className={`text-[9.5px] font-medium leading-tight drop-shadow-xs ${
                isDark ? 'text-zinc-100' : 'text-slate-900'
              }`}
            >
              Browser
            </span>
          </button>

          {navTabs.map((tab) => {
            const Icon = tab.icon;
            const active = activeSection === tab.id && windowState !== 'minimized';
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => openSectionInBrowser(tab.id)}
                className={`group flex flex-col items-center gap-1 p-1.5 rounded-md cursor-pointer text-center transition-colors ${
                  active ? 'bg-white/30 ring-1 ring-white/40' : 'hover:bg-white/20'
                }`}
              >
                <div
                  className={`w-7 h-7 rounded-md flex items-center justify-center shadow-xs ${
                    isDark
                      ? 'bg-[#172133]/95 text-sky-300 border border-white/10'
                      : 'bg-white/90 text-blue-700 border border-white'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                </div>
                <span
                  className={`text-[9px] font-medium leading-tight ${
                    isDark ? 'text-zinc-100' : 'text-slate-900'
                  }`}
                >
                  {tab.label}
                </span>
              </button>
            );
          })}
        </div>

        {/* Open Browser Window inside Windows 11 */}
        {windowState !== 'minimized' && (
          <div
            className={`flex-1 min-w-0 flex flex-col overflow-hidden shadow-2xl border transition-all ${
              windowState === 'maximized'
                ? 'm-0 rounded-none'
                : 'my-2 mr-2.5 rounded-xl'
            } ${
              isDark
                ? 'bg-[#0F131B] text-zinc-100 border-zinc-700/90'
                : 'bg-[#FAF8F4] text-zinc-900 border-slate-300/95'
            }`}
          >
            {/* Windows 11 Browser Title + Tab Bar */}
            <div
              className={`h-8 pl-2.5 pr-1 flex items-center justify-between gap-2 border-b shrink-0 ${
                isDark ? 'bg-[#171C27] border-zinc-800' : 'bg-[#EAE5DC] border-zinc-300'
              }`}
            >
              <div className="flex items-end gap-1 flex-1 min-w-0 pt-1">
                {navTabs.map((tab) => {
                  const Icon = tab.icon;
                  const active = tab.id === activeSection;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => onSelectSection(tab.id)}
                      className={`flex-1 max-w-[175px] px-2.5 py-1 rounded-t-md text-[11px] font-medium flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap truncate ${
                        active
                          ? isDark
                            ? 'bg-[#0F131B] text-zinc-100 border-x border-t border-zinc-800 -mb-px'
                            : 'bg-[#FAF8F4] text-zinc-900 border-x border-t border-zinc-300 -mb-px'
                          : isDark
                            ? 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/60'
                            : 'text-zinc-600 hover:text-zinc-900 hover:bg-black/5'
                      }`}
                    >
                      <Icon className="w-3 h-3 shrink-0" />
                      <span className="truncate">
                        {tab.id === 'about'
                          ? `${personal.shortName} — About`
                          : tab.label}
                      </span>
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <a
                  href={personal.website}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[10px] font-medium opacity-75 hover:opacity-100 flex items-center gap-1 mr-1"
                >
                  {personal.websiteHost}
                  <ExternalLink className="w-2.5 h-2.5" />
                </a>

                {/* Windows 11 Caption Controls: Minimize / Maximize / Close */}
                <div className="flex items-center">
                  <button
                    type="button"
                    onClick={() => setWindowState('minimized')}
                    aria-label="Minimize browser window"
                    className={`w-7 h-7 flex items-center justify-center rounded-sm cursor-pointer ${
                      isDark ? 'hover:bg-zinc-700/80' : 'hover:bg-black/10'
                    }`}
                  >
                    <Minus className="w-3 h-3" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setWindowState((s) =>
                        s === 'maximized' ? 'restored' : 'maximized',
                      )
                    }
                    aria-label="Toggle maximize browser window"
                    className={`w-7 h-7 flex items-center justify-center rounded-sm cursor-pointer ${
                      isDark ? 'hover:bg-zinc-700/80' : 'hover:bg-black/10'
                    }`}
                  >
                    <Square className="w-2.5 h-2.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setWindowState('minimized')}
                    aria-label="Close browser window to desktop"
                    className="w-7 h-7 flex items-center justify-center rounded-sm cursor-pointer hover:bg-red-600 hover:text-white"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </div>
              </div>
            </div>

            {/* Browser Address & Navigation Toolbar */}
            <div
              className={`h-9 px-3.5 flex items-center justify-between gap-3 border-b shrink-0 ${
                isDark ? 'bg-[#131822] border-zinc-800' : 'bg-[#F3EFE8] border-zinc-200'
              }`}
            >
              <div
                className={`flex items-center gap-2 px-3 py-1 rounded-full border text-[11px] flex-1 max-w-[380px] ${
                  isDark
                    ? 'bg-[#0B0E14] border-zinc-800 text-zinc-300'
                    : 'bg-white border-zinc-300 text-zinc-700'
                }`}
              >
                <Lock className="w-3 h-3 text-emerald-500 shrink-0" />
                <span className="font-mono-code truncate">
                  {personal.browserBaseUrl}/{currentTab.path}
                </span>
                <RotateCw className="w-3 h-3 opacity-45 ml-auto shrink-0" />
              </div>

              <nav
                className="flex items-center gap-1 shrink-0"
                aria-label="Monitor profile sections"
              >
                {navTabs.map((tab) => {
                  const Icon = tab.icon;
                  const active = tab.id === activeSection;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => onSelectSection(tab.id)}
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-medium flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap ${
                        active
                          ? isDark
                            ? 'bg-zinc-100 text-zinc-900'
                            : 'bg-zinc-900 text-white'
                          : isDark
                            ? 'text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800'
                            : 'text-zinc-600 hover:text-zinc-900 hover:bg-zinc-200/70'
                      }`}
                    >
                      <Icon className="w-3 h-3" />
                      {tab.label}
                    </button>
                  );
                })}
              </nav>
            </div>

            {/* Scrollable Browser Page Viewport */}
            <div className="flex-1 px-5 py-3.5 overflow-y-auto device-scroll">
              {activeSection === 'about' && (
                <div className="space-y-3.5">
                  <div className="flex items-start justify-between gap-5">
                    <div>
                      <div className="text-[11px] font-semibold text-amber-600 dark:text-amber-400">
                        {personal.title}
                      </div>
                      <h2 className="font-display text-2xl font-bold tracking-tight mt-0.5">
                        {personal.name}
                      </h2>
                      <div className="flex items-center gap-2.5 text-[11px] opacity-75 mt-1">
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="w-3 h-3" />
                          {personal.location}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>
                          {education[0].shortInstitution} (CGPA {education[0].cgpa})
                        </span>
                      </div>
                    </div>
                    <div
                      className={`px-3 py-2 rounded-xl border text-right shrink-0 ${
                        isDark ? 'bg-[#151B27] border-zinc-800' : 'bg-white border-zinc-200'
                      }`}
                    >
                      <div className="text-[10px] opacity-60">Primary Focus</div>
                      <div className="text-xs font-semibold mt-0.5">
                        {personal.primaryFocus}
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-12 gap-3.5">
                    <div className="col-span-7 space-y-3">
                      <div
                        className={`p-3.5 rounded-xl border ${
                          isDark ? 'bg-[#151B27] border-zinc-800' : 'bg-white border-zinc-200'
                        }`}
                      >
                        <h3 className="text-[11px] font-semibold opacity-60 mb-1.5">
                          Developer Biography
                        </h3>
                        <p className="text-xs leading-relaxed opacity-90">{personal.summary}</p>
                        <p className="text-xs leading-relaxed opacity-80 mt-2">{about.story}</p>
                      </div>

                      <div
                        className={`p-3.5 rounded-xl border ${
                          isDark ? 'bg-[#151B27] border-zinc-800' : 'bg-white border-zinc-200'
                        }`}
                      >
                        <h3 className="text-[11px] font-semibold opacity-60 mb-1.5 flex items-center gap-1.5">
                          <Cpu className="w-3.5 h-3.5" />
                          Engineering Philosophy
                        </h3>
                        <p className="text-xs leading-relaxed opacity-90">{about.philosophy}</p>
                        <p className="text-[11px] italic opacity-75 mt-2">“{about.mindset}”</p>
                      </div>
                    </div>

                    <div className="col-span-5 space-y-3">
                      <div
                        className={`p-3.5 rounded-xl border ${
                          isDark ? 'bg-[#151B27] border-zinc-800' : 'bg-white border-zinc-200'
                        }`}
                      >
                        <h3 className="text-[11px] font-semibold opacity-60 mb-2">
                          What I Enjoy Building
                        </h3>
                        <ul className="space-y-1.5 text-xs">
                          {about.enjoysBuilding.map((item) => (
                            <li key={item} className="flex items-start gap-2 opacity-90">
                              <span className="text-amber-600 dark:text-amber-400">•</span>
                              <span>{item}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      <div
                        className={`p-3.5 rounded-xl border ${
                          isDark ? 'bg-[#151B27] border-zinc-800' : 'bg-white border-zinc-200'
                        }`}
                      >
                        <h3 className="text-[11px] font-semibold opacity-60 mb-2">
                          Technical Interests
                        </h3>
                        <ul className="grid grid-cols-2 gap-1.5 text-xs">
                          {about.interests.map((item) => (
                            <li key={item} className="flex items-center gap-1.5 opacity-90">
                              <span className="opacity-50">→</span>
                              <span>{item}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {activeSection === 'experience' && (
                <div className="space-y-3.5">
                  <div>
                    <h2 className="font-display text-xl font-bold tracking-tight">
                      Industry & Engineering Experience
                    </h2>
                    <p className="text-xs opacity-70 mt-0.5">
                      Building production APIs, full-stack platforms, and grounded AI systems.
                    </p>
                  </div>

                  {experience.map((exp) => (
                    <div
                      key={exp.company}
                      className={`p-4 rounded-xl border space-y-2.5 ${
                        isDark ? 'bg-[#151B27] border-zinc-800' : 'bg-white border-zinc-200'
                      }`}
                    >
                      <div className="flex items-baseline justify-between gap-4">
                        <div>
                          <h3 className="font-display text-base font-bold">{exp.company}</h3>
                          <div className="text-xs font-medium text-amber-700 dark:text-amber-400">
                            {exp.role}
                          </div>
                        </div>
                        <span className="font-mono-code text-[11px] opacity-65 tabular-nums">
                          {exp.duration}
                        </span>
                      </div>
                      <p className="text-xs leading-relaxed opacity-90">{exp.description}</p>
                      <ul className="grid grid-cols-2 gap-x-4 gap-y-1.5 text-xs">
                        {exp.highlights.map((h) => (
                          <li key={h} className="flex items-start gap-2 opacity-85">
                            <span className="opacity-50">→</span>
                            <span>{h}</span>
                          </li>
                        ))}
                      </ul>
                      <div
                        className={`pt-2 border-t font-mono-code text-[11px] opacity-75 ${
                          isDark ? 'border-zinc-800' : 'border-zinc-200'
                        }`}
                      >
                        {exp.tech.join(' · ')}
                      </div>
                    </div>
                  ))}

                  <div
                    className={`p-3.5 rounded-xl border ${
                      isDark ? 'bg-[#151B27] border-zinc-800' : 'bg-white border-zinc-200'
                    }`}
                  >
                    <h3 className="text-[11px] font-semibold opacity-60 mb-1.5">
                      Workspace Product Highlights
                    </h3>
                    <p className="text-xs leading-relaxed opacity-85">
                      {about.experienceSummaryNote}
                    </p>
                  </div>
                </div>
              )}

              {activeSection === 'education' && (
                <div className="space-y-3.5">
                  <h2 className="font-display text-xl font-bold tracking-tight">
                    Academic Background & Credentials
                  </h2>

                  {education.map((edu) => (
                    <div
                      key={edu.institution}
                      className={`p-4 rounded-xl border space-y-2 ${
                        isDark ? 'bg-[#151B27] border-zinc-800' : 'bg-white border-zinc-200'
                      }`}
                    >
                      <div className="flex items-baseline justify-between gap-4">
                        <div>
                          <h3 className="font-display text-base font-bold">
                            {edu.degree} — {edu.specialization}
                          </h3>
                          <div className="text-xs opacity-80 mt-0.5">{edu.institution}</div>
                        </div>
                        <div className="text-right shrink-0">
                          <div className="font-mono-code text-xs font-bold text-amber-700 dark:text-amber-400">
                            CGPA {edu.cgpa}
                          </div>
                          <div className="text-[11px] opacity-65 tabular-nums">{edu.duration}</div>
                        </div>
                      </div>
                      <p className="text-xs leading-relaxed opacity-80 pt-1">
                        {about.courseworkSummary}
                      </p>
                    </div>
                  ))}

                  <div className="grid grid-cols-2 gap-3">
                    {achievements.slice(0, 4).map((item) => (
                      <div
                        key={item.id}
                        className={`p-3 rounded-xl border ${
                          isDark ? 'bg-[#151B27] border-zinc-800' : 'bg-white border-zinc-200'
                        }`}
                      >
                        <div className="flex items-center justify-between text-[10px] font-mono-code opacity-60">
                          <span>{item.category}</span>
                          <span>{item.year}</span>
                        </div>
                        <div className="font-display font-semibold text-xs mt-1">
                          {item.title}
                        </div>
                        <div className="text-[11px] opacity-75 mt-0.5">{item.subtitle}</div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {activeSection === 'journey' && (
                <div className="space-y-3.5">
                  <div>
                    <h2 className="font-display text-xl font-bold tracking-tight">
                      Developer Journey & Milestones
                    </h2>
                    <p className="text-xs opacity-70 mt-0.5">
                      Key steps from computer science foundations to AI systems & shipped products.
                    </p>
                  </div>

                  <div className="relative pl-5 space-y-3 before:absolute before:left-1.5 before:top-1.5 before:bottom-1.5 before:w-px before:bg-zinc-300 dark:before:bg-zinc-700">
                    {about.journeyTimeline.map((step) => (
                      <div
                        key={step.period + step.title}
                        className={`relative p-3.5 rounded-xl border ${
                          isDark ? 'bg-[#151B27] border-zinc-800' : 'bg-white border-zinc-200'
                        }`}
                      >
                        <span
                          aria-hidden="true"
                          className="absolute -left-[19px] top-4 w-2.5 h-2.5 rounded-full bg-amber-600 dark:bg-amber-400 border-2 border-white dark:border-[#0F131B]"
                        />
                        <div className="flex items-baseline justify-between gap-3">
                          <div className="font-display font-semibold text-xs">{step.title}</div>
                          <span className="font-mono-code text-[10px] opacity-65 shrink-0 tabular-nums">
                            {step.period}
                          </span>
                        </div>
                        <div className="text-[11px] font-medium opacity-70 mt-0.5">
                          {step.place}
                        </div>
                        <p className="text-xs leading-relaxed opacity-85 mt-1">{step.detail}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Windows 11 Start Popover */}
        {startMenuOpen && (
          <div
            className={`absolute bottom-2 left-1/2 -translate-x-1/2 w-[310px] rounded-xl border shadow-2xl p-3.5 z-20 ${
              isDark
                ? 'bg-[#141A26]/95 border-zinc-700 text-zinc-100'
                : 'bg-white/95 border-slate-300 text-zinc-900'
            }`}
          >
            <div className="text-[10.5px] font-semibold opacity-65 mb-2">
              Pinned Sections — {personal.shortName}
            </div>
            <div className="grid grid-cols-2 gap-1.5">
              {navTabs.map((tab) => {
                const Icon = tab.icon;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => openSectionInBrowser(tab.id)}
                    className={`p-2 rounded-lg text-left text-xs font-medium flex items-center gap-2 cursor-pointer ${
                      isDark ? 'hover:bg-zinc-800' : 'hover:bg-slate-100'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5 text-sky-500" />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Windows 11 Centered Taskbar */}
      <div
        className={`h-9 px-3 border-t flex items-center justify-between shrink-0 z-20 backdrop-blur-md ${
          isDark
            ? 'bg-[#101622]/92 border-white/10 text-zinc-100'
            : 'bg-[#EEF3FA]/92 border-black/10 text-slate-800'
        }`}
      >
        {/* Left Weather / Status Pill */}
        <div className="w-40 text-[10px] font-medium opacity-80 truncate">
          {personal.shortName} · Windows 11
        </div>

        {/* Center Windows 11 Taskbar Icons */}
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setStartMenuOpen((o) => !o)}
            aria-label="Windows Start"
            title="Start"
            className={`w-7 h-7 rounded-md flex items-center justify-center cursor-pointer transition-colors ${
              startMenuOpen
                ? 'bg-sky-500/20 text-sky-500'
                : isDark
                  ? 'hover:bg-white/10'
                  : 'hover:bg-black/5'
            }`}
          >
            <LayoutGrid className="w-3.5 h-3.5 text-sky-500" />
          </button>

          <button
            type="button"
            onClick={() => setWindowState('restored')}
            className={`h-6 px-2.5 rounded-full border text-[10px] flex items-center gap-1.5 cursor-pointer ${
              isDark
                ? 'bg-[#1B2434] border-zinc-700 text-zinc-300'
                : 'bg-white border-slate-300 text-slate-600'
            }`}
          >
            <Search className="w-2.5 h-2.5" />
            <span>Search</span>
          </button>

          <button
            type="button"
            onClick={() =>
              setWindowState((s) => (s === 'minimized' ? 'restored' : s))
            }
            aria-label="Open Portfolio Browser"
            title="Portfolio Browser"
            className={`relative w-7 h-7 rounded-md flex items-center justify-center cursor-pointer ${
              windowState !== 'minimized'
                ? isDark
                  ? 'bg-white/15'
                  : 'bg-white shadow-2xs'
                : isDark
                  ? 'hover:bg-white/10'
                  : 'hover:bg-black/5'
            }`}
          >
            <Globe className="w-3.5 h-3.5 text-sky-500" />
            {windowState !== 'minimized' && (
              <span className="absolute bottom-0.5 w-2.5 h-0.5 rounded-full bg-sky-500" />
            )}
          </button>

          <button
            type="button"
            onClick={() => openSectionInBrowser('experience')}
            aria-label="Open Experience Folder"
            title="Experience"
            className={`w-7 h-7 rounded-md flex items-center justify-center cursor-pointer ${
              isDark ? 'hover:bg-white/10' : 'hover:bg-black/5'
            }`}
          >
            <Folder className="w-3.5 h-3.5 text-amber-500" />
          </button>

          <button
            type="button"
            onClick={() => openSectionInBrowser('journey')}
            aria-label="Developer Journey"
            title="Journey"
            className={`w-7 h-7 rounded-md flex items-center justify-center cursor-pointer ${
              isDark ? 'hover:bg-white/10' : 'hover:bg-black/5'
            }`}
          >
            <Terminal className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Right Windows System Tray & Live Clock */}
        <div className="w-40 flex items-center justify-end gap-2.5 text-[10px]">
          <Wifi className="w-3 h-3 opacity-75" />
          <Volume2 className="w-3 h-3 opacity-75" />
          <div className="text-right leading-tight tabular-nums font-medium">
            <div>{clockTime}</div>
            <div className="text-[9px] opacity-70">{clockDate}</div>
          </div>
        </div>
      </div>
    </div>
  );
};
