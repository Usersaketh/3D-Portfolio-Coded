import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Award,
  ChevronRight,
  Cpu,
  Download,
  ExternalLink,
  FileCode2,
  FileImage,
  FileText,
  Folder,
  FolderOpen,
  Github,
  Globe,
  HardDrive,
  Home,
  LayoutGrid,
  Linkedin,
  Lock,
  MapPin,
  Minus,
  Plus,
  RotateCw,
  Search,
  Square,
  Star,
  Terminal,
  Trash2,
  User,
  Volume2,
  Wifi,
  X,
} from 'lucide-react';
import { PORTFOLIO_DATA } from '../../data/portfolio';
import {
  findFolderByPath,
  flattenDiskFiles,
  formatBytes,
  getDiskRootTree,
  searchAllWorkspaceData,
  type SearchResultItem,
  type WorkspaceDiskEntry,
} from '../../data/workspaceFiles';
import type { FocusTarget, MonitorSection } from '../../state/workspaceState';

interface MonitorScreenProps {
  activeSection: MonitorSection;
  isDark: boolean;
  onSelectSection: (section: MonitorSection) => void;
  onFocusWorkspace?: (target: FocusTarget, projectId?: string) => void;
}

type WindowId = 'chrome' | 'explorer' | 'cmd';

interface WindowMeta {
  open: boolean;
  minimized: boolean;
  maximized: boolean;
  z: number;
}

interface ChromeTab {
  id: string;
  title: string;
  url: string;
  kind: 'portfolio' | 'newtab' | 'external' | 'file';
  section?: MonitorSection;
  fileEntry?: WorkspaceDiskEntry;
}

interface CmdLine {
  id: string;
  type: 'input' | 'output' | 'error' | 'accent';
  text: string;
}

const PORTFOLIO_URLS: Record<MonitorSection, string> = {
  about: 'https://saketh.dev/about',
  experience: 'https://saketh.dev/about',
  education: 'https://saketh.dev/about',
  journey: 'https://saketh.dev/about',
};

function createChromeSvgIcon(size = 16) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      aria-hidden="true"
      className="shrink-0"
    >
      <circle cx="12" cy="12" r="10.5" fill="#FBBF24" />
      <path d="M12 1.5A10.5 10.5 0 0 1 21.1 6.75H12Z" fill="#EF4444" />
      <path d="M2.9 6.75A10.5 10.5 0 0 1 12 1.5v5.25H2.9Z" fill="#EF4444" />
      <path d="M2.9 6.75 7.45 14.6A5.25 5.25 0 0 0 12 17.25l-4.55 4.2A10.5 10.5 0 0 1 2.9 6.75Z" fill="#22C55E" />
      <circle cx="12" cy="12" r="5" fill="#FFFFFF" />
      <circle cx="12" cy="12" r="3.7" fill="#2563EB" />
    </svg>
  );
}

export const MonitorScreen: React.FC<MonitorScreenProps> = React.memo(({
  activeSection,
  isDark,
  onSelectSection,
  onFocusWorkspace,
}) => {
  const { personal, about, education, experience, achievements, projects, skills, workspaceMeta } =
    PORTFOLIO_DATA;
  const diskTree = useMemo(() => getDiskRootTree(), []);
  const allDiskFiles = useMemo(() => flattenDiskFiles(diskTree), [diskTree]);

  const [now, setNow] = useState(() => new Date());
  const [startMenuOpen, setStartMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const searchInputRef = useRef<HTMLInputElement | null>(null);

  // Multi-window manager state (Chrome About Me open by default)
  const [windows, setWindows] = useState<Record<WindowId, WindowMeta>>({
    chrome: { open: true, minimized: false, maximized: false, z: 3 },
    explorer: { open: false, minimized: false, maximized: false, z: 2 },
    cmd: { open: false, minimized: false, maximized: false, z: 1 },
  });
  const [topZ, setTopZ] = useState(4);

  // Chrome state
  const [tabs, setTabs] = useState<ChromeTab[]>([
    {
      id: 'tab-portfolio',
      title: `${personal.shortName} — About Me`,
      url: PORTFOLIO_URLS[activeSection],
      kind: 'portfolio',
      section: activeSection,
    },
  ]);
  const [activeTabId, setActiveTabId] = useState('tab-portfolio');
  const [omniboxValue, setOmniboxValue] = useState(PORTFOLIO_URLS[activeSection]);
  const [chromeHistory, setChromeHistory] = useState<string[]>([PORTFOLIO_URLS[activeSection]]);
  const [chromeHistIdx, setChromeHistIdx] = useState(0);
  const [iframeKey, setIframeKey] = useState(0);

  // File Explorer state
  const [explorerPath, setExplorerPath] = useState<string[]>(['Documents']);
  const [explorerFilter, setExplorerFilter] = useState('');
  const [previewFile, setPreviewFile] = useState<WorkspaceDiskEntry | null>(null);
  const [viewingRecycleBin, setViewingRecycleBin] = useState(false);

  // CMD state
  const [cmdPath, setCmdPath] = useState<string[]>([]);
  const [cmdInput, setCmdInput] = useState('');
  const [cmdHist, setCmdHist] = useState<string[]>([]);
  const [cmdHistPtr, setCmdHistPtr] = useState(-1);
  const [cmdLines, setCmdLines] = useState<CmdLine[]>([
    {
      id: 'init-1',
      type: 'accent',
      text: `Microsoft Windows [Version 10.0.22631] — ${personal.shortName} Studio PC`,
    },
    {
      id: 'init-2',
      type: 'output',
      text: 'Type "help" to list 16+ working commands (dir, cd, cat, projects, skills, open, search...).',
    },
  ]);
  const cmdScrollRef = useRef<HTMLDivElement | null>(null);
  const cmdInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 15000);
    return () => window.clearInterval(timer);
  }, []);

  // Sync external monitorSection changes into active portfolio tab
  useEffect(() => {
    setTabs((prev) =>
      prev.map((t) =>
        t.id === 'tab-portfolio'
          ? {
              ...t,
              section: 'about',
              url: PORTFOLIO_URLS.about,
              title: `${personal.shortName} — About Me`,
            }
          : t,
      ),
    );
    const active = tabs.find((t) => t.id === activeTabId);
    if (!active || active.id === 'tab-portfolio') {
      setOmniboxValue(PORTFOLIO_URLS.about);
    }
  }, [activeSection, personal.shortName]);

  useEffect(() => {
    if (searchOpen) {
      window.setTimeout(() => searchInputRef.current?.focus(), 30);
    }
  }, [searchOpen]);

  useEffect(() => {
    if (cmdScrollRef.current) {
      cmdScrollRef.current.scrollTop = cmdScrollRef.current.scrollHeight;
    }
  }, [cmdLines]);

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

  const widgetDayDate = new Intl.DateTimeFormat('en-IN', {
    weekday: 'long',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: workspaceMeta.clockTimeZone,
  }).format(now);

  const focusWindow = (id: WindowId) => {
    const nextZ = topZ + 1;
    setTopZ(nextZ);
    setWindows((prev) => ({
      ...prev,
      [id]: { ...prev[id], open: true, minimized: false, z: nextZ },
    }));
    setStartMenuOpen(false);
    setSearchOpen(false);
  };

  const minimizeWindow = (id: WindowId) => {
    setWindows((prev) => ({
      ...prev,
      [id]: { ...prev[id], minimized: true },
    }));
  };

  const toggleMaximizeWindow = (id: WindowId) => {
    const nextZ = topZ + 1;
    setTopZ(nextZ);
    setWindows((prev) => ({
      ...prev,
      [id]: { ...prev[id], maximized: !prev[id].maximized, z: nextZ },
    }));
  };

  const closeWindow = (id: WindowId) => {
    setWindows((prev) => ({
      ...prev,
      [id]: { ...prev[id], open: false, minimized: false, maximized: false },
    }));
  };

  const toggleTaskbarApp = (id: WindowId) => {
    const win = windows[id];
    const highestZ = Math.max(windows.chrome.z, windows.explorer.z, windows.cmd.z);
    if (!win.open || win.minimized || win.z < highestZ) {
      focusWindow(id);
    } else {
      minimizeWindow(id);
    }
  };

  // Chrome helpers
  const activeTab = tabs.find((t) => t.id === activeTabId) ?? tabs[0];

  const navigateChrome = (rawInput: string, targetTabId?: string) => {
    const trimmed = rawInput.trim();
    if (!trimmed) return;
    const tid = targetTabId ?? activeTabId;

    // Check internal portfolio routes
    const lower = trimmed.toLowerCase();
    if (lower.startsWith('https://saketh.dev/') || lower.startsWith('saketh.dev/')) {
      const seg = lower.split('saketh.dev/')[1]?.split('/')[0] as MonitorSection | undefined;
      if (seg && (['about', 'experience', 'education', 'journey'] as string[]).includes(seg)) {
        onSelectSection(seg);
        setTabs((prev) =>
          prev.map((t) =>
            t.id === tid
              ? {
                  ...t,
                  kind: 'portfolio',
                  section: seg,
                  url: PORTFOLIO_URLS[seg],
                  title: `${seg.charAt(0).toUpperCase() + seg.slice(1)} — ${personal.shortName}`,
                }
              : t,
          ),
        );
        setOmniboxValue(PORTFOLIO_URLS[seg]);
        focusWindow('chrome');
        return;
      }
    }

    if (lower === 'chrome://newtab') {
      setTabs((prev) =>
        prev.map((t) =>
          t.id === tid ? { ...t, kind: 'newtab', url: 'chrome://newtab', title: 'New Tab' } : t,
        ),
      );
      setOmniboxValue('');
      focusWindow('chrome');
      return;
    }

    // Check if it looks like a URL or domain
    const looksLikeUrl =
      /^https?:\/\//i.test(trimmed) ||
      trimmed.startsWith('/') ||
      /^[a-z0-9-]+(\.[a-z]{2,})(\/.*)?$/i.test(trimmed);

    const resolvedUrl = looksLikeUrl
      ? trimmed.startsWith('/') || /^https?:\/\//i.test(trimmed)
        ? trimmed
        : `https://${trimmed}`
      : `https://lite.duckduckgo.com/lite/?q=${encodeURIComponent(trimmed)}`;

    let hostTitle = resolvedUrl;
    try {
      if (resolvedUrl.startsWith('/')) {
        hostTitle = resolvedUrl.split('/').pop() || 'Document';
      } else {
        hostTitle = new URL(resolvedUrl).hostname.replace(/^www\./, '');
      }
    } catch {
      hostTitle = trimmed;
    }

    setTabs((prev) =>
      prev.map((t) =>
        t.id === tid
          ? { ...t, kind: 'external', url: resolvedUrl, title: hostTitle }
          : t,
      ),
    );
    setOmniboxValue(resolvedUrl);
    setChromeHistory((prev) => [...prev.slice(0, chromeHistIdx + 1), resolvedUrl]);
    setChromeHistIdx((i) => i + 1);
    setIframeKey((k) => k + 1);
    focusWindow('chrome');
  };

  const openNewChromeTab = (preset?: Partial<ChromeTab>) => {
    const id = `tab-${Date.now()}`;
    const newTab: ChromeTab = {
      id,
      title: preset?.title ?? 'New Tab',
      url: preset?.url ?? 'chrome://newtab',
      kind: preset?.kind ?? 'newtab',
      section: preset?.section,
      fileEntry: preset?.fileEntry,
    };
    setTabs((prev) => [...prev, newTab]);
    setActiveTabId(id);
    setOmniboxValue(newTab.url === 'chrome://newtab' ? '' : newTab.url);
    focusWindow('chrome');
  };

  const closeChromeTab = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (tabs.length <= 1) {
      minimizeWindow('chrome');
      return;
    }
    const idx = tabs.findIndex((t) => t.id === id);
    const nextTabs = tabs.filter((t) => t.id !== id);
    setTabs(nextTabs);
    if (activeTabId === id) {
      const fallback = nextTabs[Math.max(0, idx - 1)];
      setActiveTabId(fallback.id);
      setOmniboxValue(fallback.url === 'chrome://newtab' ? '' : fallback.url);
    }
  };

  const openSectionInChrome = (section: MonitorSection) => {
    onSelectSection(section);
    setTabs((prev) =>
      prev.map((t) =>
        t.id === 'tab-portfolio'
          ? {
              ...t,
              kind: 'portfolio',
              section,
              url: PORTFOLIO_URLS[section],
              title: `${section.charAt(0).toUpperCase() + section.slice(1)} — ${personal.shortName}`,
            }
          : t,
      ),
    );
    setActiveTabId('tab-portfolio');
    setOmniboxValue(PORTFOLIO_URLS[section]);
    focusWindow('chrome');
  };

  const openFilePreview = (entry: WorkspaceDiskEntry) => {
    setPreviewFile(entry);
    focusWindow('explorer');
  };

  // File Explorer entries at current path
  const currentExplorerEntries = useMemo(() => {
    if (viewingRecycleBin) return [];
    let list: WorkspaceDiskEntry[] = [];
    if (explorerPath.length === 0) {
      list = [
        ...diskTree,
        {
          name: 'Projects',
          path: 'Projects',
          url: '#projects',
          type: 'folder',
          children: projects.map((p) => ({
            name: `${p.name}.link`,
            path: `Projects/${p.id}`,
            url: p.github || personal.website,
            type: 'file' as const,
            ext: 'link',
            sizeBytes: 2048,
          })),
        },
      ];
    } else if (explorerPath[0] === 'Projects') {
      list = projects.map((p) => ({
        name: `${p.name}.url`,
        path: `Projects/${p.id}`,
        url: p.github || personal.website,
        type: 'file',
        ext: 'url',
        sizeBytes: 1024,
      }));
    } else {
      const folder = findFolderByPath(explorerPath, diskTree);
      list = folder?.children ?? [];
    }

    const q = explorerFilter.trim().toLowerCase();
    if (!q) return list;
    return list.filter((item) => item.name.toLowerCase().includes(q));
  }, [diskTree, explorerPath, explorerFilter, viewingRecycleBin, projects, personal.website]);

  // Windows Search results
  const searchResults = useMemo(
    () => searchAllWorkspaceData(searchQuery),
    [searchQuery],
  );

  const groupedSearch = useMemo(() => {
    const groups = new Map<SearchResultItem['category'], SearchResultItem[]>();
    for (const item of searchResults) {
      const arr = groups.get(item.category) ?? [];
      arr.push(item);
      groups.set(item.category, arr);
    }
    return Array.from(groups.entries());
  }, [searchResults]);

  const handleSearchResultClick = (item: SearchResultItem) => {
    setSearchOpen(false);
    setStartMenuOpen(false);
    const act = item.action;
    if (act.type === 'app') {
      focusWindow(act.app);
    } else if (act.type === 'section') {
      openSectionInChrome(act.section);
    } else if (act.type === 'file') {
      const parts = act.entry.path.split('/');
      parts.pop();
      setViewingRecycleBin(false);
      setExplorerPath(parts);
      openFilePreview(act.entry);
    } else if (act.type === 'project') {
      if (onFocusWorkspace) {
        onFocusWorkspace('laptop', act.projectId);
      } else {
        openSectionInChrome('experience');
      }
    } else if (act.type === 'url') {
      openNewChromeTab({ title: item.title, url: act.url, kind: 'external' });
    }
  };

  // CMD command runner (16+ real commands)
  const getCmdDirectoryEntries = (pathArr: string[]): WorkspaceDiskEntry[] => {
    if (pathArr.length === 0) {
      return [
        ...diskTree,
        { name: 'Projects', path: 'Projects', url: '#projects', type: 'folder' },
        { name: 'about.txt', path: 'about.txt', url: '', type: 'file', ext: 'txt', sizeBytes: 1240 },
        { name: 'skills.txt', path: 'skills.txt', url: '', type: 'file', ext: 'txt', sizeBytes: 980 },
      ];
    }
    if (pathArr[0] === 'Projects') {
      return projects.map((p) => ({
        name: `${p.id}.md`,
        path: `Projects/${p.id}.md`,
        url: p.github,
        type: 'file',
        ext: 'md',
        sizeBytes: 2048,
      }));
    }
    const found = findFolderByPath(pathArr, diskTree);
    return found?.children ?? [];
  };

  const runCmd = (raw: string) => {
    const trimmed = raw.trim();
    const promptPrefix = `C:\\Users\\Saketh${cmdPath.length ? '\\' + cmdPath.join('\\') : ''}>`;
    if (!trimmed) {
      setCmdLines((prev) => [
        ...prev,
        { id: `in-${Date.now()}`, type: 'input', text: promptPrefix },
      ]);
      return;
    }

    const parts = trimmed.split(/\s+/);
    const cmd = parts[0].toLowerCase();
    const arg = parts.slice(1).join(' ');
    const out: CmdLine[] = [
      { id: `in-${Date.now()}-${Math.random()}`, type: 'input', text: `${promptPrefix} ${trimmed}` },
    ];
    const push = (text: string, type: CmdLine['type'] = 'output') => {
      out.push({ id: `out-${Date.now()}-${Math.random()}`, type, text });
    };

    switch (cmd) {
      case 'help':
      case '?':
        push('Available commands (18):', 'accent');
        push('  help              Show this command reference');
        push('  dir / ls          List files & folders in current directory');
        push('  cd <folder|..|\\>  Change current directory');
        push('  pwd               Print working directory path');
        push('  cat / type <file> Display file contents or PDF metadata');
        push('  whoami            Show active developer identity');
        push('  about             Show bio, education & engineering focus');
        push('  projects          List all 8 portfolio projects');
        push('  skills            Display categorized technical stack');
        push('  awards            List achievements, research & certifications');
        push('  contact           Show email, phone, GitHub & LinkedIn');
        push('  search <query>    Search all portfolio data & PDFs');
        push('  open <target>     Launch chrome, explorer, or a URL');
        push('  date / time       Display current IST date & time');
        push('  systeminfo / ver  Show Windows Studio PC hardware specs');
        push('  echo <text>       Print text to terminal');
        push('  cls / clear       Clear terminal buffer');
        push('  exit              Close Command Prompt');
        break;

      case 'cls':
      case 'clear':
        setCmdLines([]);
        return;

      case 'exit':
        closeWindow('cmd');
        return;

      case 'pwd':
        push(`C:\\Users\\Saketh${cmdPath.length ? '\\' + cmdPath.join('\\') : ''}`);
        break;

      case 'whoami':
        push(`desktop-saketh\\${personal.name.toLowerCase().replace(/\s+/g, '_')} — ${personal.title}`);
        break;

      case 'dir':
      case 'ls': {
        const entries = getCmdDirectoryEntries(cmdPath);
        push(` Directory of C:\\Users\\Saketh${cmdPath.length ? '\\' + cmdPath.join('\\') : ''}`, 'accent');
        entries.forEach((e) => {
          if (e.type === 'folder') {
            push(`  <DIR>          ${e.name}`);
          } else {
            push(`  ${formatBytes(e.sizeBytes).padEnd(14)} ${e.name}`);
          }
        });
        break;
      }

      case 'cd': {
        if (!arg || arg === '.') {
          push(`C:\\Users\\Saketh${cmdPath.length ? '\\' + cmdPath.join('\\') : ''}`);
        } else if (arg === '\\' || arg === '/' || arg === '~') {
          setCmdPath([]);
        } else if (arg === '..') {
          setCmdPath((p) => p.slice(0, -1));
        } else {
          const clean = arg.replace(/^[/\\]+|[/\\]+$/g, '');
          const segs = clean.split(/[/\\]+/).filter(Boolean);
          let next = [...cmdPath];
          let ok = true;
          for (const s of segs) {
            if (s === '..') {
              next = next.slice(0, -1);
            } else {
              const entries = getCmdDirectoryEntries(next);
              const match = entries.find(
                (e) => e.type === 'folder' && e.name.toLowerCase() === s.toLowerCase(),
              );
              if (!match) {
                ok = false;
                break;
              }
              next.push(match.name);
            }
          }
          if (ok) {
            setCmdPath(next);
          } else {
            push(`The system cannot find the path specified: ${arg}`, 'error');
          }
        }
        break;
      }

      case 'cat':
      case 'type': {
        if (!arg) {
          push('Usage: cat <filename>', 'error');
          break;
        }
        const entries = getCmdDirectoryEntries(cmdPath);
        const match = entries.find((e) => e.name.toLowerCase() === arg.toLowerCase());
        if (arg.toLowerCase() === 'about.txt') {
          push(`${personal.name} — ${personal.title}`, 'accent');
          push(personal.summary);
          push(`Philosophy: ${about.mindset}`);
        } else if (arg.toLowerCase() === 'skills.txt') {
          skills.forEach((sg) => push(`${sg.title}: ${sg.items.join(', ')}`));
        } else if (match && match.type === 'file') {
          push(`File: ${match.name} (${formatBytes(match.sizeBytes)})`, 'accent');
          push(`Path: ${match.path} | URL: ${match.url || 'local'}`);
          if (match.ext === 'pdf') {
            push('Tip: Run "open explorer" or click in File Explorer to preview/download this PDF.');
          } else if (cmdPath[0] === 'Projects') {
            const proj = projects.find((p) => `${p.id}.md` === match.name);
            if (proj) {
              push(`${proj.name} — ${proj.tagline}`);
              push(proj.description);
              push(`Tech: ${proj.tech.join(', ')}`);
            }
          }
        } else {
          push(`File not found: ${arg}`, 'error');
        }
        break;
      }

      case 'about':
        push(`${personal.name} — ${personal.title}`, 'accent');
        push(`Location: ${personal.location}`);
        push(`Education: ${education[0].degree} (${education[0].specialization}) · CGPA ${education[0].cgpa}`);
        push(personal.summary);
        break;

      case 'projects':
        push(`Portfolio Systems (${projects.length} builds):`, 'accent');
        projects.forEach((p, idx) => {
          push(`  ${idx + 1}. ${p.name} [${p.category}] — ${p.tagline}`);
          push(`     Stack: ${p.tech.join(', ')}`);
        });
        break;

      case 'skills':
        push('Technical Stack:', 'accent');
        skills.forEach((sg) => {
          push(`  ${sg.title}: ${sg.items.join(' · ')}`);
        });
        break;

      case 'awards':
        push('Verified Achievements & Credentials:', 'accent');
        achievements.forEach((a) => {
          push(`  • ${a.title} (${a.year}) — ${a.subtitle}`);
        });
        break;

      case 'contact':
        push('Direct Contact:', 'accent');
        push(`  Email:    ${personal.email}`);
        push(`  Phone:    ${personal.phone}`);
        push(`  Website:  ${personal.website}`);
        push(`  GitHub:   ${personal.github}`);
        push(`  LinkedIn: ${personal.linkedin}`);
        break;

      case 'search': {
        if (!arg) {
          push('Usage: search <keyword>', 'error');
          break;
        }
        const hits = searchAllWorkspaceData(arg);
        push(`Found ${hits.length} match(es) for "${arg}":`, 'accent');
        hits.slice(0, 8).forEach((h) => {
          push(`  [${h.category}] ${h.title} — ${h.subtitle}`);
        });
        break;
      }

      case 'open': {
        const target = arg.toLowerCase();
        if (!target) {
          push('Usage: open <chrome|explorer|resume|https://...>', 'error');
        } else if (target === 'chrome' || target === 'browser') {
          focusWindow('chrome');
          push('Launched Google Chrome.');
        } else if (target === 'explorer' || target === 'files') {
          focusWindow('explorer');
          push('Launched File Explorer.');
        } else if (target === 'resume') {
          const res = allDiskFiles.find((f) => f.name.toLowerCase().includes('resume'));
          if (res) openFilePreview(res);
          push('Opened Resume PDF in File Explorer.');
        } else if (target.startsWith('http') || target.includes('.')) {
          openNewChromeTab({ title: arg, url: arg, kind: 'external' });
          navigateChrome(arg);
          push(`Navigating Chrome to ${arg}...`);
        } else {
          push(`Unknown open target: ${arg}`, 'error');
        }
        break;
      }

      case 'date':
      case 'time':
        push(`Current IST: ${widgetDayDate} · ${clockTime}`);
        break;

      case 'ver':
      case 'systeminfo':
        push('OS:          Windows 11 Studio Edition (Portfolio Build 22631)', 'accent');
        push(`Owner:       ${personal.name}`);
        push('Chassis:     Dual-Chamber Smoked Glass Tower · 360mm AIO');
        push('Display:     Curved Ultrawide Studio Monitor (900x410 CSS3D)');
        push(`Files:       ${allDiskFiles.length} indexed workspace files in public/`);
        break;

      case 'echo':
        push(arg);
        break;

      default:
        push(`'${cmd}' is not recognized as an internal or external command. Type "help".`, 'error');
    }

    setCmdLines((prev) => [...prev, ...out]);
  };

  const navTabs: {
    id: MonitorSection;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
  }[] = [
    { id: 'about', label: 'About Me', icon: User },
  ];

  const desktopShortcuts = [
    {
      id: 'this-pc',
      label: 'This PC',
      onClick: () => {
        setViewingRecycleBin(false);
        setExplorerPath([]);
        setPreviewFile(null);
        focusWindow('explorer');
      },
      icon: (
        <div className="w-7 h-7 rounded-md bg-sky-600/90 text-white flex items-center justify-center shadow-sm">
          <HardDrive className="w-4 h-4" />
        </div>
      ),
    },
    {
      id: 'chrome',
      label: 'Google Chrome',
      onClick: () => focusWindow('chrome'),
      icon: (
        <div className="w-7 h-7 rounded-full bg-white flex items-center justify-center shadow-sm">
          {createChromeSvgIcon(20)}
        </div>
      ),
    },
    {
      id: 'cmd',
      label: 'Command Prompt',
      onClick: () => {
        focusWindow('cmd');
        window.setTimeout(() => cmdInputRef.current?.focus(), 40);
      },
      icon: (
        <div className="w-7 h-7 rounded-md bg-[#0C0C0C] border border-zinc-600 text-zinc-100 flex items-center justify-center shadow-sm font-mono-code text-[10px] font-bold">
          C:\_
        </div>
      ),
    },
    {
      id: 'certs',
      label: 'Certifications',
      onClick: () => {
        setViewingRecycleBin(false);
        setExplorerPath(['Documents', 'Certifications']);
        setPreviewFile(null);
        focusWindow('explorer');
      },
      icon: (
        <div className="w-7 h-7 rounded-md bg-amber-500/90 text-white flex items-center justify-center shadow-sm">
          <Folder className="w-4 h-4 fill-white/30" />
        </div>
      ),
    },
    {
      id: 'resume',
      label: 'Resume.pdf',
      onClick: () => {
        const res = allDiskFiles.find((f) => f.name.toLowerCase().includes('resume'));
        setViewingRecycleBin(false);
        setExplorerPath(['Documents', 'Resume']);
        setPreviewFile(res ?? null);
        focusWindow('explorer');
      },
      icon: (
        <div className="w-7 h-7 rounded-md bg-rose-600 text-white flex items-center justify-center shadow-sm">
          <FileText className="w-4 h-4" />
        </div>
      ),
    },
    {
      id: 'recycle',
      label: 'Recycle Bin',
      onClick: () => {
        setViewingRecycleBin(true);
        setPreviewFile(null);
        focusWindow('explorer');
      },
      icon: (
        <div className="w-7 h-7 rounded-md bg-slate-600/85 text-white flex items-center justify-center shadow-sm">
          <Trash2 className="w-4 h-4" />
        </div>
      ),
    },
  ];

  const getWindowClass = (id: WindowId) => {
    const win = windows[id];
    if (win.maximized) {
      return 'inset-0 rounded-none';
    }
    if (id === 'chrome') return 'top-2 bottom-2 left-[84px] right-2.5 rounded-lg';
    if (id === 'explorer') return 'top-4 bottom-3 left-[102px] right-8 rounded-lg';
    return 'top-7 bottom-4 left-[128px] right-14 rounded-lg';
  };

  const renderBuiltInPdfPreview = (fileName: string, fileUrl: string, sizeBytes?: number) => {
    const matchedDoc =
      PORTFOLIO_DATA.documents.find(
        (d) => d.title.toLowerCase() === fileName.toLowerCase(),
      ) ?? null;
    const isResume =
      fileName.toLowerCase().includes('resume') || matchedDoc?.id === 'resume-pdf';

    return (
      <div className="w-full h-full overflow-y-auto device-scroll p-3">
        <div
          className={`max-w-[660px] mx-auto rounded-xl border p-4 shadow-sm ${
            isDark
              ? 'bg-[#171B24] border-zinc-700 text-zinc-100'
              : 'bg-white border-slate-200 text-slate-900'
          }`}
        >
          <div className="flex items-start justify-between gap-3 pb-3 border-b border-zinc-200 dark:border-zinc-700">
            <div className="min-w-0">
              <div className="text-[10px] font-mono-code uppercase tracking-wider text-rose-600 dark:text-rose-400">
                {matchedDoc ? `${matchedDoc.kind} · ${matchedDoc.pages}p` : 'PDF Document'}
                {sizeBytes ? ` · ${formatBytes(sizeBytes)}` : ''}
              </div>
              <h3 className="font-display text-sm font-bold truncate mt-0.5">
                {matchedDoc ? matchedDoc.label : fileName}
              </h3>
              <div className="font-mono-code text-[10px] opacity-60 truncate">
                {fileUrl}
              </div>
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              <a
                href={fileUrl}
                download={fileName}
                className="px-2.5 py-1 rounded-lg bg-sky-600 text-white text-[10.5px] font-semibold flex items-center gap-1 hover:bg-sky-700"
              >
                <Download className="w-3 h-3" />
                Download PDF
              </a>
              <a
                href={fileUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={`px-2 py-1 rounded-lg border text-[10.5px] font-medium flex items-center gap-1 ${
                  isDark
                    ? 'border-zinc-700 hover:bg-white/5'
                    : 'border-slate-300 hover:bg-slate-50'
                }`}
              >
                <ExternalLink className="w-3 h-3" />
                Browser Tab
              </a>
            </div>
          </div>

          {isResume ? (
            <div className="mt-3 space-y-2.5 text-[11px] leading-relaxed">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <div>
                  <div className="font-display text-base font-bold">{personal.name}</div>
                  <div className="text-[11px] opacity-75">
                    {personal.title} · {personal.location}
                  </div>
                </div>
                <div className="font-mono-code text-[10px] opacity-75">
                  {personal.email} · {personal.phone}
                </div>
              </div>
              <p className="opacity-85">{personal.summary}</p>
              <div className="grid grid-cols-2 gap-2.5 pt-1">
                <div
                  className={`p-2.5 rounded-lg border ${
                    isDark ? 'bg-[#11151D] border-zinc-800' : 'bg-slate-50 border-slate-200'
                  }`}
                >
                  <div className="text-[10px] font-bold uppercase tracking-wider opacity-60">
                    Education
                  </div>
                  <div className="font-semibold mt-0.5">{education[0].degree}</div>
                  <div className="text-[10px] opacity-75">
                    {education[0].shortInstitution} · CGPA {education[0].cgpa}
                  </div>
                </div>
                <div
                  className={`p-2.5 rounded-lg border ${
                    isDark ? 'bg-[#11151D] border-zinc-800' : 'bg-slate-50 border-slate-200'
                  }`}
                >
                  <div className="text-[10px] font-bold uppercase tracking-wider opacity-60">
                    Recent Experience
                  </div>
                  <div className="font-semibold mt-0.5">
                    {experience[0].company} — {experience[0].role}
                  </div>
                  <div className="text-[10px] opacity-75">{experience[0].duration}</div>
                </div>
              </div>
            </div>
          ) : (
            <div className="mt-3 space-y-2 text-xs">
              <p className="opacity-85 leading-relaxed">
                {matchedDoc?.summary ||
                  `Verified PDF stored in public${fileUrl}. Use Download PDF or Browser Tab above to export or view the full binary document.`}
              </p>
              <div
                className={`p-2.5 rounded-lg border text-[11px] grid grid-cols-2 gap-2 ${
                  isDark ? 'bg-[#11151D] border-zinc-800' : 'bg-slate-50 border-slate-200'
                }`}
              >
                <div>
                  <span className="opacity-60">Owner: </span>
                  <span className="font-medium">{personal.name}</span>
                </div>
                <div>
                  <span className="opacity-60">Year: </span>
                  <span className="font-medium">{matchedDoc?.updated || '2026'}</span>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="w-[1800px] h-[820px] overflow-hidden">
      <div
        data-testid="monitor-screen"
        className="w-[900px] h-[410px] select-none overflow-hidden flex flex-col relative"
        style={{
          zoom: 2,
          background: isDark
            ? 'linear-gradient(135deg, #070B14 0%, #0F1C36 45%, #162447 72%, #0B1120 100%)'
            : 'linear-gradient(135deg, #CFE4FF 0%, #8EC5FC 42%, #B8D4FF 72%, #E2ECFF 100%)',
        }}
      >
      {/* Windows 11 Studio Bloom Wallpaper */}
      <svg
        aria-hidden="true"
        viewBox="0 0 900 374"
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-0 w-full h-[374px]"
      >
        <defs>
          <radialGradient id="winBloomA" cx="62%" cy="42%" r="48%">
            <stop offset="0%" stopColor={isDark ? '#2563EB' : '#FFFFFF'} stopOpacity={isDark ? '0.42' : '0.68'} />
            <stop offset="60%" stopColor={isDark ? '#38BDF8' : '#3B82F6'} stopOpacity={isDark ? '0.18' : '0.25'} />
            <stop offset="100%" stopColor="#000000" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="winBloomB" cx="72%" cy="62%" r="44%">
            <stop offset="0%" stopColor={isDark ? '#6366F1' : '#60A5FA'} stopOpacity="0.34" />
            <stop offset="100%" stopColor="#000000" stopOpacity="0" />
          </radialGradient>
        </defs>
        <rect width="900" height="374" fill="url(#winBloomA)" />
        <rect width="900" height="374" fill="url(#winBloomB)" />
        <path
          d="M 420 374 C 455 210, 560 95, 760 72 C 685 165, 675 265, 745 374 Z"
          fill={isDark ? 'rgba(56,189,248,0.14)' : 'rgba(255,255,255,0.34)'}
        />
        <path
          d="M 520 374 C 540 245, 645 140, 845 130 C 785 215, 790 295, 850 374 Z"
          fill={isDark ? 'rgba(37,99,235,0.18)' : 'rgba(59,130,246,0.2)'}
        />
      </svg>

      {/* Windows 11 Desktop Area */}
      <div className="flex-1 min-h-0 relative">
        {/* Desktop Date & Time Widget (visible on Wallpaper) */}
        <div
          className={`absolute top-4 right-5 px-4 py-3 rounded-xl border shadow-sm text-right z-0 ${
            isDark
              ? 'bg-[#0E1525]/88 border-white/12 text-zinc-100'
              : 'bg-white/82 border-white/90 text-slate-900'
          }`}
        >
          <div className="font-display text-3xl font-bold tracking-tight tabular-nums leading-none">
            {clockTime}
          </div>
          <div className="text-[11px] font-medium opacity-80 mt-1">{widgetDayDate}</div>
          <div className="text-[10px] opacity-65 mt-0.5">
            {personal.location} · {workspaceMeta.clockZoneLabel}
          </div>
        </div>

        {/* Left Windows Desktop Icons Grid */}
        <div className="absolute top-2.5 left-2 bottom-2 w-[74px] flex flex-col gap-1.5 z-0">
          {desktopShortcuts.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={item.onClick}
              className={`group flex flex-col items-center gap-0.5 p-1 rounded-md cursor-pointer text-center transition-colors ${
                isDark ? 'hover:bg-white/12' : 'hover:bg-white/45'
              }`}
            >
              {item.icon}
              <span
                className={`text-[9px] font-medium leading-tight drop-shadow-xs line-clamp-1 ${
                  isDark ? 'text-zinc-100' : 'text-slate-900'
                }`}
              >
                {item.label}
              </span>
            </button>
          ))}
        </div>

        {/* ==================== 1. GOOGLE CHROME WINDOW ==================== */}
        {windows.chrome.open && !windows.chrome.minimized && (
          <div
            onMouseDown={() => focusWindow('chrome')}
            style={{ zIndex: windows.chrome.z }}
            className={`absolute flex flex-col overflow-hidden shadow-2xl border ${getWindowClass('chrome')} ${
              isDark ? 'bg-[#202124] border-zinc-700 text-zinc-100' : 'bg-white border-slate-300 text-slate-900'
            }`}
          >
            {/* Chrome Tab Strip */}
            <div
              className={`h-8 pl-2 pr-0 flex items-end justify-between shrink-0 ${
                isDark ? 'bg-[#202124]' : 'bg-[#DEE1E6]'
              }`}
            >
              <div className="flex items-end gap-0.5 flex-1 min-w-0 pr-2">
                {tabs.map((tab) => {
                  const isActive = tab.id === activeTab.id;
                  return (
                    <div
                      key={tab.id}
                      onClick={() => {
                        setActiveTabId(tab.id);
                        setOmniboxValue(tab.url === 'chrome://newtab' ? '' : tab.url);
                      }}
                      className={`group flex items-center gap-1.5 px-2.5 h-[27px] max-w-[175px] min-w-[90px] flex-1 rounded-t-lg text-[10.5px] cursor-pointer transition-colors ${
                        isActive
                          ? isDark
                            ? 'bg-[#35363A] text-zinc-100 font-medium'
                            : 'bg-white text-slate-900 font-medium'
                          : isDark
                            ? 'text-zinc-400 hover:bg-[#292A2D]'
                            : 'text-slate-700 hover:bg-white/50'
                      }`}
                    >
                      {createChromeSvgIcon(12)}
                      <span className="truncate flex-1">{tab.title}</span>
                      <button
                        type="button"
                        onClick={(e) => closeChromeTab(tab.id, e)}
                        aria-label={`Close ${tab.title}`}
                        className={`w-4 h-4 rounded-full flex items-center justify-center opacity-60 hover:opacity-100 ${
                          isDark ? 'hover:bg-white/15' : 'hover:bg-black/10'
                        }`}
                      >
                        <X className="w-2.5 h-2.5" />
                      </button>
                    </div>
                  );
                })}
                <button
                  type="button"
                  onClick={() => openNewChromeTab()}
                  title="New Tab"
                  aria-label="New Chrome tab"
                  className={`w-6 h-6 mb-0.5 rounded-full flex items-center justify-center cursor-pointer shrink-0 ${
                    isDark ? 'text-zinc-300 hover:bg-white/10' : 'text-slate-700 hover:bg-black/10'
                  }`}
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>

              {/* Windows Caption Buttons */}
              <div className="flex items-center self-start shrink-0">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    minimizeWindow('chrome');
                  }}
                  aria-label="Minimize Chrome"
                  className={`w-8 h-7 flex items-center justify-center cursor-pointer ${
                    isDark ? 'hover:bg-white/10' : 'hover:bg-black/10'
                  }`}
                >
                  <Minus className="w-3 h-3" />
                </button>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    toggleMaximizeWindow('chrome');
                  }}
                  aria-label="Maximize Chrome"
                  className={`w-8 h-7 flex items-center justify-center cursor-pointer ${
                    isDark ? 'hover:bg-white/10' : 'hover:bg-black/10'
                  }`}
                >
                  <Square className="w-2.5 h-2.5" />
                </button>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    closeWindow('chrome');
                  }}
                  aria-label="Close Chrome"
                  className="w-8 h-7 flex items-center justify-center cursor-pointer hover:bg-red-600 hover:text-white"
                >
                  <X className="w-3 h-3" />
                </button>
              </div>
            </div>

            {/* Chrome Toolbar + Omnibox */}
            <div
              className={`h-8 px-2 flex items-center gap-1.5 border-b shrink-0 ${
                isDark ? 'bg-[#35363A] border-zinc-700' : 'bg-white border-slate-200'
              }`}
            >
              <button
                type="button"
                onClick={() => {
                  if (chromeHistIdx > 0) {
                    const prevUrl = chromeHistory[chromeHistIdx - 1];
                    setChromeHistIdx(chromeHistIdx - 1);
                    navigateChrome(prevUrl);
                  }
                }}
                disabled={chromeHistIdx <= 0}
                aria-label="Back"
                className="p-1 rounded-full disabled:opacity-30 hover:bg-black/5 dark:hover:bg-white/10 cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => {
                  if (chromeHistIdx < chromeHistory.length - 1) {
                    const nextUrl = chromeHistory[chromeHistIdx + 1];
                    setChromeHistIdx(chromeHistIdx + 1);
                    navigateChrome(nextUrl);
                  }
                }}
                disabled={chromeHistIdx >= chromeHistory.length - 1}
                aria-label="Forward"
                className="p-1 rounded-full disabled:opacity-30 hover:bg-black/5 dark:hover:bg-white/10 cursor-pointer"
              >
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setIframeKey((k) => k + 1)}
                aria-label="Reload"
                className="p-1 rounded-full hover:bg-black/5 dark:hover:bg-white/10 cursor-pointer"
              >
                <RotateCw className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => openSectionInChrome('about')}
                aria-label="Home"
                className="p-1 rounded-full hover:bg-black/5 dark:hover:bg-white/10 cursor-pointer"
              >
                <Home className="w-3.5 h-3.5" />
              </button>

              {/* Chrome Omnibox */}
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  navigateChrome(omniboxValue);
                }}
                className={`flex-1 flex items-center gap-1.5 h-6 px-2.5 rounded-full text-[11px] border ${
                  isDark
                    ? 'bg-[#202124] border-zinc-700 text-zinc-100'
                    : 'bg-[#F1F3F4] border-transparent focus-within:border-blue-500 focus-within:bg-white text-slate-800'
                }`}
              >
                <Lock className="w-3 h-3 text-emerald-600 dark:text-emerald-400 shrink-0" />
                <input
                  type="text"
                  value={omniboxValue}
                  onChange={(e) => setOmniboxValue(e.target.value)}
                  placeholder="Search or enter website URL (e.g. wikipedia.org, sakethdev.vercel.app)"
                  className="flex-1 bg-transparent outline-none font-mono-code text-[10.5px] min-w-0"
                />
                <Star className="w-3 h-3 opacity-55 shrink-0" />
              </form>

              {activeTab.kind === 'external' && (
                <a
                  href={activeTab.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  title="Open in host browser tab"
                  className="px-2 py-0.5 rounded-full text-[10px] font-medium bg-blue-600 text-white hover:bg-blue-700 flex items-center gap-1 shrink-0"
                >
                  Open
                  <ExternalLink className="w-2.5 h-2.5" />
                </a>
              )}

              <div
                className="w-5 h-5 rounded-full bg-blue-600 text-white text-[9.5px] font-bold flex items-center justify-center shrink-0"
                title={personal.name}
              >
                S
              </div>
            </div>

            {/* Chrome Content Viewport */}
            <div className="flex-1 min-h-0 flex flex-col overflow-hidden">
              {activeTab.kind === 'newtab' ? (
                <div
                  className={`flex-1 flex flex-col items-center justify-center p-5 ${
                    isDark ? 'bg-[#202124]' : 'bg-white'
                  }`}
                >
                  <div className="font-display text-2xl font-bold tracking-tight mb-3">
                    <span className="text-[#4285F4]">G</span>
                    <span className="text-[#EA4335]">o</span>
                    <span className="text-[#FBBC05]">o</span>
                    <span className="text-[#4285F4]">g</span>
                    <span className="text-[#34A853]">l</span>
                    <span className="text-[#EA4335]">e</span>
                  </div>
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      navigateChrome(omniboxValue);
                    }}
                    className={`w-full max-w-[410px] flex items-center gap-2 px-3.5 py-1.5 rounded-full border shadow-sm ${
                      isDark
                        ? 'bg-[#303134] border-zinc-700 text-zinc-100'
                        : 'bg-white border-slate-300 text-slate-900'
                    }`}
                  >
                    <Search className="w-3.5 h-3.5 opacity-60" />
                    <input
                      type="text"
                      value={omniboxValue}
                      onChange={(e) => setOmniboxValue(e.target.value)}
                      placeholder="Enter any URL (wikipedia.org, example.com) or search..."
                      className="flex-1 bg-transparent outline-none text-xs"
                    />
                  </form>
                  <div className="grid grid-cols-3 gap-2.5 mt-4 w-full max-w-[360px]">
                    <button
                      type="button"
                      onClick={() => openSectionInChrome('about')}
                      className={`p-2 rounded-lg border text-center cursor-pointer transition-colors ${
                        isDark
                          ? 'bg-[#292A2D] border-zinc-700 hover:bg-zinc-700'
                          : 'bg-slate-50 border-slate-200 hover:bg-slate-100'
                      }`}
                    >
                      <User className="w-4 h-4 mx-auto text-blue-500 mb-1" />
                      <div className="text-[10px] font-medium truncate">About Me</div>
                    </button>
                    <button
                      type="button"
                      onClick={() => navigateChrome(personal.github)}
                      className={`p-2 rounded-lg border text-center cursor-pointer transition-colors ${
                        isDark
                          ? 'bg-[#292A2D] border-zinc-700 hover:bg-zinc-700'
                          : 'bg-slate-50 border-slate-200 hover:bg-slate-100'
                      }`}
                    >
                      <Globe className="w-4 h-4 mx-auto text-blue-500 mb-1" />
                      <div className="text-[10px] font-medium truncate">GitHub</div>
                    </button>
                    <button
                      type="button"
                      onClick={() => navigateChrome(personal.linkedin)}
                      className={`p-2 rounded-lg border text-center cursor-pointer transition-colors ${
                        isDark
                          ? 'bg-[#292A2D] border-zinc-700 hover:bg-zinc-700'
                          : 'bg-slate-50 border-slate-200 hover:bg-slate-100'
                      }`}
                    >
                      <Globe className="w-4 h-4 mx-auto text-blue-500 mb-1" />
                      <div className="text-[10px] font-medium truncate">LinkedIn</div>
                    </button>
                  </div>
                </div>
              ) : activeTab.kind === 'external' ? (
                <div className="flex-1 flex flex-col min-h-0 relative bg-white">
                  <div
                    className={`px-3 py-1 text-[10px] flex items-center justify-between border-b shrink-0 ${
                      isDark
                        ? 'bg-[#292A2D] border-zinc-700 text-zinc-300'
                        : 'bg-slate-50 border-slate-200 text-slate-600'
                    }`}
                  >
                    <span className="truncate font-mono-code">
                      Live Web: {activeTab.url}
                    </span>
                    <a
                      href={activeTab.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-blue-600 dark:text-blue-400 font-medium hover:underline flex items-center gap-1 shrink-0 ml-2"
                    >
                      Open in external tab
                      <ExternalLink className="w-2.5 h-2.5" />
                    </a>
                  </div>
                  {activeTab.url.toLowerCase().endsWith('.pdf') ? (
                    renderBuiltInPdfPreview(
                      activeTab.title,
                      activeTab.url,
                    )
                  ) : (
                    <iframe
                      key={`${activeTab.url}-${iframeKey}`}
                      src={
                        activeTab.url.startsWith('/')
                          ? activeTab.url
                          : `/api/browse?url=${encodeURIComponent(activeTab.url)}`
                      }
                      title={activeTab.title}
                      className="w-full flex-1 border-0 bg-white"
                      sandbox="allow-same-origin allow-scripts allow-forms allow-popups"
                    />
                  )}
                </div>
              ) : (
                /* Unified About Me Page inside Chrome */
                <div
                  className={`flex-1 px-7 py-5 overflow-y-auto device-scroll ${
                    isDark ? 'bg-[#14171F] text-zinc-100' : 'bg-[#FFFFFF] text-slate-900'
                  }`}
                >
                  <div className="max-w-[750px] mx-auto space-y-6 pb-4">
                    {/* Header with Name, Role & Direct GitHub / LinkedIn */}
                    <div className="flex items-end justify-between gap-6 pb-4 border-b border-slate-200 dark:border-zinc-800">
                      <div>
                        <div className="text-[10.5px] font-mono-code uppercase tracking-widest text-teal-700 dark:text-teal-400">
                          {personal.title}
                        </div>
                        <h2 className="font-display text-[26px] font-bold tracking-tight leading-tight mt-0.5">
                          {personal.name}
                        </h2>
                        <div className="flex flex-wrap items-center gap-2.5 text-[11px] opacity-75 mt-1">
                          <span className="inline-flex items-center gap-1">
                            <MapPin className="w-3 h-3" />
                            {personal.location}
                          </span>
                          <span>·</span>
                          <span>{education[0].shortInstitution}</span>
                          <span>·</span>
                          <span className="font-mono-code font-semibold">
                            CGPA {education[0].cgpa}
                          </span>
                        </div>
                      </div>
                      <div className="flex flex-col items-end gap-2 shrink-0">
                        <div className="flex items-center gap-2">
                          <a
                            href={personal.github}
                            target="_blank"
                            rel="noopener noreferrer"
                            className={`px-2.5 py-1 rounded-lg border text-[11px] font-semibold inline-flex items-center gap-1.5 transition-colors ${
                              isDark
                                ? 'bg-[#1D2330] border-zinc-700 text-zinc-100 hover:bg-zinc-800'
                                : 'bg-slate-50 border-slate-300 text-slate-900 hover:bg-slate-100'
                            }`}
                          >
                            <Github className="w-3.5 h-3.5" />
                            GitHub
                          </a>
                          <a
                            href={personal.linkedin}
                            target="_blank"
                            rel="noopener noreferrer"
                            className={`px-2.5 py-1 rounded-lg border text-[11px] font-semibold inline-flex items-center gap-1.5 transition-colors ${
                              isDark
                                ? 'bg-sky-950/60 border-sky-700/60 text-sky-300 hover:bg-sky-900/60'
                                : 'bg-sky-50 border-sky-200 text-sky-800 hover:bg-sky-100'
                            }`}
                          >
                            <Linkedin className="w-3.5 h-3.5" />
                            LinkedIn
                          </a>
                        </div>
                        <div className="text-[10px] font-mono-code opacity-60">
                          {personal.primaryFocus}
                        </div>
                      </div>
                    </div>

                    {/* Section 1: About Me & Engineering Approach */}
                    <div className="grid grid-cols-12 gap-5">
                      <div className="col-span-7 space-y-3.5">
                        <div>
                          <h3 className="text-[10px] font-mono-code uppercase tracking-wider opacity-55 mb-1.5">
                            About Me
                          </h3>
                          <p className="text-[12.5px] leading-relaxed opacity-90">
                            {personal.summary}
                          </p>
                          <p className="text-[12px] leading-relaxed opacity-75 mt-2">
                            {about.story}
                          </p>
                        </div>

                        <div className="pt-3 border-t border-slate-200 dark:border-zinc-800">
                          <h3 className="text-[10px] font-mono-code uppercase tracking-wider opacity-55 mb-1.5 flex items-center gap-1.5">
                            <Cpu className="w-3 h-3" />
                            Engineering Approach
                          </h3>
                          <p className="text-[12px] leading-relaxed opacity-85">
                            {about.philosophy}
                          </p>
                        </div>
                      </div>

                      <div
                        className={`col-span-5 p-4 rounded-xl border space-y-3.5 ${
                          isDark
                            ? 'bg-[#191E29] border-zinc-800'
                            : 'bg-[#F8FAFC] border-slate-200/90'
                        }`}
                      >
                        <div>
                          <h3 className="text-[10px] font-mono-code uppercase tracking-wider opacity-55 mb-1.5">
                            What I Build
                          </h3>
                          <ul className="space-y-1.5 text-[11.5px]">
                            {about.enjoysBuilding.map((item) => (
                              <li key={item} className="flex items-start gap-2 opacity-90">
                                <span className="text-teal-600 dark:text-teal-400 font-bold">
                                  —
                                </span>
                                <span>{item}</span>
                              </li>
                            ))}
                          </ul>
                        </div>

                        <div className="pt-3 border-t border-slate-200 dark:border-zinc-700/70">
                          <h3 className="text-[10px] font-mono-code uppercase tracking-wider opacity-55 mb-1.5">
                            Core Interests
                          </h3>
                          <div className="flex flex-wrap gap-1.5">
                            {about.interests.map((item) => (
                              <span
                                key={item}
                                className={`px-2 py-0.5 rounded-md text-[10.5px] font-medium ${
                                  isDark
                                    ? 'bg-zinc-800 text-zinc-200'
                                    : 'bg-white border border-slate-200 text-slate-700'
                                }`}
                              >
                                {item}
                              </span>
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Section 2: Experience */}
                    <div className="pt-4 border-t border-slate-200 dark:border-zinc-800 space-y-2.5">
                      <h3 className="text-[10px] font-mono-code uppercase tracking-wider opacity-55">
                        Experience
                      </h3>
                      {experience.map((exp) => (
                        <div
                          key={exp.company}
                          className={`p-3.5 rounded-xl border space-y-2 ${
                            isDark
                              ? 'bg-[#181D27] border-zinc-800'
                              : 'bg-[#F8FAFC] border-slate-200/90'
                          }`}
                        >
                          <div className="flex items-baseline justify-between gap-3">
                            <div>
                              <h4 className="font-display text-sm font-bold">{exp.company}</h4>
                              <div className="text-xs font-medium text-teal-700 dark:text-teal-400">
                                {exp.role}
                              </div>
                            </div>
                            <span className="font-mono-code text-[10.5px] opacity-65 tabular-nums">
                              {exp.duration}
                            </span>
                          </div>
                          <p className="text-[11.5px] leading-relaxed opacity-90">
                            {exp.description}
                          </p>
                          <ul className="grid grid-cols-2 gap-1.5 text-[11px]">
                            {exp.highlights.map((h) => (
                              <li key={h} className="opacity-85">
                                → {h}
                              </li>
                            ))}
                          </ul>
                          <div className="pt-1.5 border-t border-slate-200 dark:border-zinc-800 font-mono-code text-[10.5px] opacity-70">
                            {exp.tech.join(' · ')}
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* Section 3: Education & Credentials */}
                    <div className="pt-4 border-t border-slate-200 dark:border-zinc-800 space-y-2.5">
                      <h3 className="text-[10px] font-mono-code uppercase tracking-wider opacity-55">
                        Education & Credentials
                      </h3>
                      {education.map((edu) => (
                        <div
                          key={edu.institution}
                          className={`p-3.5 rounded-xl border space-y-1.5 ${
                            isDark
                              ? 'bg-[#181D27] border-zinc-800'
                              : 'bg-[#F8FAFC] border-slate-200/90'
                          }`}
                        >
                          <div className="flex items-baseline justify-between gap-3">
                            <div>
                              <h4 className="font-display text-sm font-bold">
                                {edu.degree} — {edu.specialization}
                              </h4>
                              <div className="text-[11.5px] opacity-80">{edu.institution}</div>
                            </div>
                            <div className="text-right shrink-0">
                              <div className="font-mono-code text-xs font-bold text-teal-700 dark:text-teal-400">
                                CGPA {edu.cgpa}
                              </div>
                              <div className="text-[10.5px] opacity-65 tabular-nums">
                                {edu.duration}
                              </div>
                            </div>
                          </div>
                          <p className="text-[11px] leading-relaxed opacity-80">
                            {about.courseworkSummary}
                          </p>
                        </div>
                      ))}
                      <div className="grid grid-cols-2 gap-2.5">
                        {achievements.slice(0, 4).map((item) => (
                          <div
                            key={item.id}
                            className={`p-3 rounded-xl border ${
                              isDark ? 'bg-[#181D27] border-zinc-800' : 'bg-white border-slate-200'
                            }`}
                          >
                            <div className="flex justify-between text-[10px] font-mono-code opacity-60">
                              <span>{item.category}</span>
                              <span>{item.year}</span>
                            </div>
                            <div className="font-display font-semibold text-xs mt-0.5">
                              {item.title}
                            </div>
                            <div className="text-[11px] opacity-75">{item.subtitle}</div>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Section 4: Journey Timeline */}
                    <div className="pt-4 border-t border-slate-200 dark:border-zinc-800 space-y-2.5">
                      <h3 className="text-[10px] font-mono-code uppercase tracking-wider opacity-55">
                        Journey
                      </h3>
                      <div className="relative pl-5 space-y-2.5 before:absolute before:left-1.5 before:top-1.5 before:bottom-1.5 before:w-px before:bg-slate-300 dark:before:bg-zinc-700">
                        {about.journeyTimeline.map((step) => (
                          <div
                            key={step.period + step.title}
                            className={`relative p-3 rounded-xl border ${
                              isDark ? 'bg-[#181D27] border-zinc-800' : 'bg-white border-slate-200'
                            }`}
                          >
                            <span className="absolute -left-[19px] top-3.5 w-2.5 h-2.5 rounded-full bg-teal-600 dark:bg-teal-400 border-2 border-white dark:border-[#14171F]" />
                            <div className="flex justify-between gap-2">
                              <div className="font-display font-semibold text-xs">{step.title}</div>
                              <span className="font-mono-code text-[10px] opacity-65 tabular-nums shrink-0">
                                {step.period}
                              </span>
                            </div>
                            <div className="text-[11px] opacity-70">{step.place}</div>
                            <p className="text-[11.5px] leading-relaxed opacity-85 mt-0.5">
                              {step.detail}
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* ==================== 2. WINDOWS 11 FILE EXPLORER ==================== */}
        {windows.explorer.open && !windows.explorer.minimized && (
          <div
            onMouseDown={() => focusWindow('explorer')}
            style={{ zIndex: windows.explorer.z }}
            className={`absolute flex flex-col overflow-hidden shadow-2xl border ${getWindowClass('explorer')} ${
              isDark
                ? 'bg-[#191919] border-zinc-700 text-zinc-100'
                : 'bg-[#FFFFFF] border-slate-300 text-slate-900'
            }`}
          >
            {/* Title Bar */}
            <div
              className={`h-8 pl-3 pr-0 flex items-center justify-between border-b shrink-0 ${
                isDark ? 'bg-[#202020] border-zinc-800' : 'bg-[#F3F3F3] border-slate-200'
              }`}
            >
              <div className="flex items-center gap-2 text-xs font-medium">
                <Folder className="w-3.5 h-3.5 text-amber-500 fill-amber-400/50" />
                <span>
                  {viewingRecycleBin
                    ? 'Recycle Bin'
                    : previewFile
                      ? `${previewFile.name} — File Explorer`
                      : `File Explorer — ${explorerPath.join(' \\ ') || 'This PC'}`}
                </span>
              </div>
              <div className="flex items-center shrink-0">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    minimizeWindow('explorer');
                  }}
                  aria-label="Minimize Explorer"
                  className={`w-8 h-7 flex items-center justify-center cursor-pointer ${
                    isDark ? 'hover:bg-white/10' : 'hover:bg-black/10'
                  }`}
                >
                  <Minus className="w-3 h-3" />
                </button>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    toggleMaximizeWindow('explorer');
                  }}
                  aria-label="Maximize Explorer"
                  className={`w-8 h-7 flex items-center justify-center cursor-pointer ${
                    isDark ? 'hover:bg-white/10' : 'hover:bg-black/10'
                  }`}
                >
                  <Square className="w-2.5 h-2.5" />
                </button>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    closeWindow('explorer');
                  }}
                  aria-label="Close Explorer"
                  className="w-8 h-7 flex items-center justify-center cursor-pointer hover:bg-red-600 hover:text-white"
                >
                  <X className="w-3 h-3" />
                </button>
              </div>
            </div>

            {/* Explorer Address & Search Bar */}
            <div
              className={`h-8 px-2.5 flex items-center gap-2 border-b shrink-0 ${
                isDark ? 'bg-[#252526] border-zinc-800' : 'bg-[#FAFAFA] border-slate-200'
              }`}
            >
              <button
                type="button"
                onClick={() => {
                  if (previewFile) {
                    setPreviewFile(null);
                  } else if (explorerPath.length > 0) {
                    setExplorerPath((p) => p.slice(0, -1));
                  }
                  setViewingRecycleBin(false);
                }}
                disabled={!previewFile && explorerPath.length === 0 && !viewingRecycleBin}
                title="Up one level"
                className="p-1 rounded disabled:opacity-30 hover:bg-black/5 dark:hover:bg-white/10 cursor-pointer"
              >
                <ArrowUp className="w-3.5 h-3.5" />
              </button>

              {/* Breadcrumbs */}
              <div
                className={`flex-1 flex items-center gap-1 px-2.5 py-0.5 rounded border text-[11px] overflow-x-auto ${
                  isDark ? 'bg-[#191919] border-zinc-700' : 'bg-white border-slate-300'
                }`}
              >
                <button
                  type="button"
                  onClick={() => {
                    setViewingRecycleBin(false);
                    setPreviewFile(null);
                    setExplorerPath([]);
                  }}
                  className="hover:underline cursor-pointer shrink-0 font-medium"
                >
                  This PC
                </button>
                {explorerPath.map((seg, i) => (
                  <React.Fragment key={seg + i}>
                    <ChevronRight className="w-3 h-3 opacity-45 shrink-0" />
                    <button
                      type="button"
                      onClick={() => {
                        setViewingRecycleBin(false);
                        setPreviewFile(null);
                        setExplorerPath(explorerPath.slice(0, i + 1));
                      }}
                      className="hover:underline cursor-pointer shrink-0"
                    >
                      {seg}
                    </button>
                  </React.Fragment>
                ))}
              </div>

              <div
                className={`w-40 flex items-center gap-1.5 px-2 py-0.5 rounded border text-[11px] ${
                  isDark ? 'bg-[#191919] border-zinc-700' : 'bg-white border-slate-300'
                }`}
              >
                <Search className="w-3 h-3 opacity-55 shrink-0" />
                <input
                  type="text"
                  value={explorerFilter}
                  onChange={(e) => setExplorerFilter(e.target.value)}
                  placeholder="Filter folder..."
                  className="w-full bg-transparent outline-none text-[10.5px]"
                />
              </div>
            </div>

            {/* Explorer Split Body: Left Tree + Main Pane */}
            <div className="flex-1 min-h-0 flex">
              {/* Left Sidebar */}
              <div
                className={`w-44 p-2 border-r overflow-y-auto device-scroll shrink-0 text-[11px] space-y-1 ${
                  isDark ? 'bg-[#1E1E1E] border-zinc-800' : 'bg-[#F8F9FA] border-slate-200'
                }`}
              >
                <div className="text-[10px] font-semibold opacity-55 px-1.5 py-0.5">
                  Codebase Folders
                </div>
                {[
                  { label: 'This PC', path: [] as string[], icon: HardDrive },
                  { label: 'Documents', path: ['Documents'], icon: FolderOpen },
                  { label: 'Resume', path: ['Documents', 'Resume'], icon: FileText },
                  { label: 'Certifications', path: ['Documents', 'Certifications'], icon: Award },
                  { label: 'Publications', path: ['Documents', 'Publications'], icon: FileCode2 },
                  { label: 'Awards', path: ['Documents', 'Awards'], icon: Award },
                  { label: 'Assets', path: ['Assets'], icon: FileImage },
                  { label: 'Projects', path: ['Projects'], icon: Folder },
                ].map((nav) => {
                  const Icon = nav.icon;
                  const active =
                    !viewingRecycleBin &&
                    explorerPath.join('/') === nav.path.join('/');
                  return (
                    <button
                      key={nav.label}
                      type="button"
                      onClick={() => {
                        setViewingRecycleBin(false);
                        setPreviewFile(null);
                        setExplorerPath(nav.path);
                      }}
                      className={`w-full px-2 py-1 rounded flex items-center gap-2 text-left cursor-pointer ${
                        active
                          ? isDark
                            ? 'bg-sky-500/20 text-sky-300 font-medium'
                            : 'bg-sky-100 text-sky-900 font-medium'
                          : isDark
                            ? 'hover:bg-white/5'
                            : 'hover:bg-black/5'
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                      <span className="truncate">{nav.label}</span>
                    </button>
                  );
                })}
              </div>

              {/* Right Content / Preview Pane */}
              <div className="flex-1 min-w-0 flex flex-col overflow-hidden">
                {previewFile ? (
                  <div className="flex-1 flex flex-col min-h-0">
                    <div
                      className={`px-3 py-1.5 border-b flex items-center justify-between gap-2 text-xs shrink-0 ${
                        isDark ? 'bg-[#222] border-zinc-800' : 'bg-slate-50 border-slate-200'
                      }`}
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <button
                          type="button"
                          onClick={() => setPreviewFile(null)}
                          className="px-2 py-0.5 rounded border border-zinc-300 dark:border-zinc-700 text-[11px] flex items-center gap-1 cursor-pointer hover:bg-black/5 dark:hover:bg-white/10"
                        >
                          <ArrowLeft className="w-3 h-3" />
                          Back
                        </button>
                        <span className="font-mono-code text-[11px] truncate">
                          {previewFile.name}
                        </span>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() =>
                            openNewChromeTab({
                              title: previewFile.name,
                              url: previewFile.url,
                              kind: 'external',
                            })
                          }
                          className="px-2 py-0.5 rounded text-[10.5px] border border-zinc-300 dark:border-zinc-700 cursor-pointer hover:bg-black/5 dark:hover:bg-white/10"
                        >
                          Open in Chrome
                        </button>
                        <a
                          href={previewFile.url}
                          download={previewFile.name}
                          className="px-2 py-0.5 rounded text-[10.5px] font-medium bg-sky-600 text-white hover:bg-sky-700 flex items-center gap-1"
                        >
                          <Download className="w-3 h-3" />
                          Download
                        </a>
                      </div>
                    </div>

                    <div className="flex-1 min-h-0 bg-zinc-900/5 overflow-auto flex items-center justify-center p-2">
                      {previewFile.ext === 'pdf' ? (
                        renderBuiltInPdfPreview(
                          previewFile.name,
                          previewFile.url,
                          previewFile.sizeBytes,
                        )
                      ) : previewFile.ext === 'png' ||
                        previewFile.ext === 'jpg' ||
                        previewFile.ext === 'jpeg' ? (
                        <img
                          src={previewFile.url}
                          alt={previewFile.name}
                          className="max-w-full max-h-full object-contain rounded shadow"
                        />
                      ) : (
                        <div className="p-4 text-xs font-mono-code opacity-80 max-w-md text-center">
                          <FileText className="w-8 h-8 mx-auto mb-2 opacity-60" />
                          <div>{previewFile.name}</div>
                          <div className="text-[11px] opacity-65 mt-1">
                            Path: public{previewFile.url} ({formatBytes(previewFile.sizeBytes)})
                          </div>
                          <a
                            href={previewFile.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-block mt-3 text-sky-600 underline"
                          >
                            Open raw file
                          </a>
                        </div>
                      )}
                    </div>
                  </div>
                ) : viewingRecycleBin ? (
                  <div className="flex-1 flex flex-col items-center justify-center text-xs opacity-65 p-6">
                    <Trash2 className="w-8 h-8 mb-2 opacity-50" />
                    <div className="font-medium">Recycle Bin is empty</div>
                  </div>
                ) : (
                  <div className="flex-1 p-3 overflow-y-auto device-scroll">
                    {currentExplorerEntries.length === 0 ? (
                      <div className="text-xs opacity-60 p-4 text-center">
                        This folder is empty. Place PDFs or images in{' '}
                        <span className="font-mono-code">
                          public/{explorerPath.join('/').toLowerCase()}
                        </span>{' '}
                        to see them here.
                      </div>
                    ) : (
                      <div className="grid grid-cols-3 gap-2">
                        {currentExplorerEntries.map((entry) => (
                          <button
                            key={entry.path}
                            type="button"
                            onClick={() => {
                              if (entry.type === 'folder') {
                                setExplorerPath(entry.path.split('/'));
                              } else if (entry.ext === 'url' || entry.ext === 'link') {
                                const pid = entry.path.split('/').pop();
                                if (pid && onFocusWorkspace) {
                                  onFocusWorkspace('laptop', pid);
                                } else {
                                  navigateChrome(entry.url);
                                }
                              } else {
                                setPreviewFile(entry);
                              }
                            }}
                            className={`p-2 rounded-lg border text-left flex items-start gap-2 cursor-pointer transition-colors ${
                              isDark
                                ? 'bg-[#202020] border-zinc-800 hover:border-sky-500/60 hover:bg-[#27272A]'
                                : 'bg-white border-slate-200 hover:border-sky-400 hover:bg-sky-50/40'
                            }`}
                          >
                            {entry.type === 'folder' ? (
                              <Folder className="w-6 h-6 text-amber-500 fill-amber-400/40 shrink-0 mt-0.5" />
                            ) : entry.ext === 'pdf' ? (
                              <FileText className="w-6 h-6 text-rose-500 shrink-0 mt-0.5" />
                            ) : entry.ext === 'png' || entry.ext === 'jpg' ? (
                              <FileImage className="w-6 h-6 text-emerald-500 shrink-0 mt-0.5" />
                            ) : (
                              <FileCode2 className="w-6 h-6 text-sky-500 shrink-0 mt-0.5" />
                            )}
                            <div className="min-w-0 flex-1">
                              <div className="text-[11px] font-medium truncate">{entry.name}</div>
                              <div className="text-[9.5px] opacity-60 font-mono-code mt-0.5">
                                {entry.type === 'folder'
                                  ? `${entry.children?.length ?? 0} items`
                                  : `${(entry.ext || 'file').toUpperCase()} · ${formatBytes(entry.sizeBytes)}`}
                              </div>
                            </div>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* ==================== 3. WINDOWS COMMAND PROMPT (CMD) ==================== */}
        {windows.cmd.open && !windows.cmd.minimized && (
          <div
            onMouseDown={() => {
              focusWindow('cmd');
              cmdInputRef.current?.focus();
            }}
            style={{ zIndex: windows.cmd.z }}
            className={`absolute flex flex-col overflow-hidden shadow-2xl border ${getWindowClass('cmd')} bg-[#0C0C0C] border-zinc-700 text-zinc-100`}
          >
            {/* CMD Title Bar */}
            <div className="h-7 pl-2.5 pr-0 bg-[#1F1F1F] border-b border-zinc-800 flex items-center justify-between shrink-0">
              <div className="flex items-center gap-2 text-[11px] text-zinc-200">
                <Terminal className="w-3.5 h-3.5 text-zinc-300" />
                <span>Command Prompt — cmd.exe</span>
              </div>
              <div className="flex items-center">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    minimizeWindow('cmd');
                  }}
                  aria-label="Minimize Command Prompt"
                  className="w-8 h-7 flex items-center justify-center hover:bg-white/10 cursor-pointer"
                >
                  <Minus className="w-3 h-3" />
                </button>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    toggleMaximizeWindow('cmd');
                  }}
                  aria-label="Maximize Command Prompt"
                  className="w-8 h-7 flex items-center justify-center hover:bg-white/10 cursor-pointer"
                >
                  <Square className="w-2.5 h-2.5" />
                </button>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    closeWindow('cmd');
                  }}
                  aria-label="Close Command Prompt"
                  className="w-8 h-7 flex items-center justify-center hover:bg-red-600 cursor-pointer"
                >
                  <X className="w-3 h-3" />
                </button>
              </div>
            </div>

            {/* Quick Command Chips */}
            <div className="px-2.5 py-1 bg-[#141414] border-b border-zinc-800 flex items-center gap-1.5 overflow-x-auto shrink-0">
              {['help', 'dir', 'whoami', 'about', 'projects', 'skills', 'awards', 'systeminfo', 'cls'].map(
                (qcmd) => (
                  <button
                    key={qcmd}
                    type="button"
                    onClick={() => runCmd(qcmd)}
                    className="px-1.5 py-0.5 rounded bg-zinc-800 hover:bg-zinc-700 text-zinc-200 font-mono-code text-[9.5px] cursor-pointer shrink-0"
                  >
                    {qcmd}
                  </button>
                ),
              )}
            </div>

            {/* Terminal Output + Input */}
            <div
              ref={cmdScrollRef}
              onClick={() => cmdInputRef.current?.focus()}
              className="flex-1 p-2.5 overflow-y-auto device-scroll font-mono-code text-[10.5px] leading-relaxed cursor-text"
            >
              {cmdLines.map((line) => (
                <div
                  key={line.id}
                  className={`whitespace-pre-wrap break-words ${
                    line.type === 'error'
                      ? 'text-red-400'
                      : line.type === 'accent'
                        ? 'text-sky-400 font-semibold'
                        : line.type === 'input'
                          ? 'text-amber-300'
                          : 'text-zinc-200'
                  }`}
                >
                  {line.text}
                </div>
              ))}

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const val = cmdInput;
                  if (val.trim()) {
                    setCmdHist((h) => [val, ...h].slice(0, 30));
                  }
                  setCmdHistPtr(-1);
                  setCmdInput('');
                  runCmd(val);
                }}
                className="flex items-center gap-1.5 mt-1"
              >
                <span className="text-emerald-400 shrink-0">
                  C:\Users\Saketh{cmdPath.length ? `\\${cmdPath.join('\\')}` : ''}&gt;
                </span>
                <input
                  ref={cmdInputRef}
                  type="text"
                  value={cmdInput}
                  onChange={(e) => setCmdInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'ArrowUp') {
                      e.preventDefault();
                      const next = Math.min(cmdHist.length - 1, cmdHistPtr + 1);
                      if (cmdHist[next] !== undefined) {
                        setCmdHistPtr(next);
                        setCmdInput(cmdHist[next]);
                      }
                    } else if (e.key === 'ArrowDown') {
                      e.preventDefault();
                      const next = cmdHistPtr - 1;
                      if (next < 0) {
                        setCmdHistPtr(-1);
                        setCmdInput('');
                      } else if (cmdHist[next] !== undefined) {
                        setCmdHistPtr(next);
                        setCmdInput(cmdHist[next]);
                      }
                    }
                  }}
                  placeholder="type a command..."
                  className="flex-1 bg-transparent outline-none text-zinc-100 caret-white min-w-0"
                />
              </form>
            </div>
          </div>
        )}

        {/* ==================== WINDOWS 11 SEARCH FLYOUT ==================== */}
        {searchOpen && (
          <div
            className={`absolute bottom-1.5 left-1/2 -translate-x-1/2 w-[500px] h-[330px] rounded-xl border shadow-2xl flex flex-col overflow-hidden z-40 ${
              isDark
                ? 'bg-[#171D29]/98 border-zinc-700 text-zinc-100'
                : 'bg-white/98 border-slate-300 text-slate-900'
            }`}
          >
            <div className="p-2.5 border-b border-zinc-200 dark:border-zinc-800 flex items-center gap-2 shrink-0">
              <Search className="w-4 h-4 text-sky-500 shrink-0" />
              <input
                ref={searchInputRef}
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search projects, skills, PDFs, certifications, experience, apps..."
                className="flex-1 bg-transparent outline-none text-xs"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="text-[10px] opacity-60 hover:opacity-100 cursor-pointer"
                >
                  Clear
                </button>
              )}
              <button
                type="button"
                onClick={() => setSearchOpen(false)}
                aria-label="Close Windows Search"
                className="p-1 rounded hover:bg-black/5 dark:hover:bg-white/10 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto device-scroll p-2.5 space-y-2.5">
              {groupedSearch.length === 0 ? (
                <div className="text-xs opacity-65 text-center py-8">
                  No matching portfolio records or files found for “{searchQuery}”.
                </div>
              ) : (
                groupedSearch.map(([category, items]) => (
                  <div key={category}>
                    <div className="text-[10px] font-semibold opacity-55 px-1.5 mb-1">
                      {category} ({items.length})
                    </div>
                    <div className="space-y-1">
                      {items.map((item) => (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => handleSearchResultClick(item)}
                          className={`w-full px-2.5 py-1.5 rounded-lg text-left flex items-center justify-between gap-2 cursor-pointer ${
                            isDark ? 'hover:bg-white/10' : 'hover:bg-slate-100'
                          }`}
                        >
                          <div className="min-w-0">
                            <div className="text-xs font-medium truncate">{item.title}</div>
                            <div className="text-[10px] opacity-65 truncate">{item.subtitle}</div>
                          </div>
                          <ChevronRight className="w-3.5 h-3.5 opacity-45 shrink-0" />
                        </button>
                      ))}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* ==================== WINDOWS 11 START MENU ==================== */}
        {startMenuOpen && (
          <div
            className={`absolute bottom-1.5 left-1/2 -translate-x-1/2 w-[360px] rounded-xl border shadow-2xl p-3.5 z-40 ${
              isDark
                ? 'bg-[#171D29]/98 border-zinc-700 text-zinc-100'
                : 'bg-white/98 border-slate-300 text-slate-900'
            }`}
          >
            <button
              type="button"
              onClick={() => {
                setStartMenuOpen(false);
                setSearchOpen(true);
              }}
              className={`w-full px-3 py-1.5 rounded-full border text-left text-[11px] flex items-center gap-2 mb-3 cursor-pointer ${
                isDark
                  ? 'bg-[#0F141F] border-zinc-700 text-zinc-400'
                  : 'bg-slate-50 border-slate-300 text-slate-500'
              }`}
            >
              <Search className="w-3.5 h-3.5" />
              Search apps, PDFs, skills & projects...
            </button>

            <div className="text-[10.5px] font-semibold opacity-65 mb-2">Pinned</div>
            <div className="grid grid-cols-3 gap-1.5">
              <button
                type="button"
                onClick={() => focusWindow('chrome')}
                className="p-2 rounded-lg text-center hover:bg-black/5 dark:hover:bg-white/10 cursor-pointer flex flex-col items-center gap-1"
              >
                {createChromeSvgIcon(20)}
                <span className="text-[10px]">Chrome</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setViewingRecycleBin(false);
                  setExplorerPath(['Documents']);
                  focusWindow('explorer');
                }}
                className="p-2 rounded-lg text-center hover:bg-black/5 dark:hover:bg-white/10 cursor-pointer flex flex-col items-center gap-1"
              >
                <Folder className="w-5 h-5 text-amber-500 fill-amber-400/40" />
                <span className="text-[10px]">File Explorer</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  focusWindow('cmd');
                  window.setTimeout(() => cmdInputRef.current?.focus(), 40);
                }}
                className="p-2 rounded-lg text-center hover:bg-black/5 dark:hover:bg-white/10 cursor-pointer flex flex-col items-center gap-1"
              >
                <Terminal className="w-5 h-5 text-sky-400" />
                <span className="text-[10px]">CMD</span>
              </button>
              {navTabs.map((tab) => {
                const Icon = tab.icon;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => openSectionInChrome(tab.id)}
                    className="p-2 rounded-lg text-center hover:bg-black/5 dark:hover:bg-white/10 cursor-pointer flex flex-col items-center gap-1"
                  >
                    <Icon className="w-4 h-4 text-sky-500" />
                    <span className="text-[10px]">{tab.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Windows 11 Centered Taskbar */}
      <div
        className={`h-9 px-3 border-t flex items-center justify-between shrink-0 z-30 ${
          isDark
            ? 'bg-[#101622]/96 border-white/10 text-zinc-100'
            : 'bg-[#EEF3FA]/96 border-black/10 text-slate-800'
        }`}
      >
        <div className="w-44 text-[10px] font-medium opacity-80 truncate">
          {personal.shortName} · Windows 11
        </div>

        <div className="flex items-center gap-1.5">
          {/* Start */}
          <button
            type="button"
            onClick={() => {
              setSearchOpen(false);
              setStartMenuOpen((o) => !o);
            }}
            aria-label="Start"
            title="Start"
            className={`w-7 h-7 rounded-md flex items-center justify-center cursor-pointer ${
              startMenuOpen ? 'bg-sky-500/20' : 'hover:bg-black/5 dark:hover:bg-white/10'
            }`}
          >
            <LayoutGrid className="w-3.5 h-3.5 text-sky-500" />
          </button>

          {/* Real Windows Search Trigger */}
          <button
            type="button"
            onClick={() => {
              setStartMenuOpen(false);
              setSearchOpen((o) => !o);
            }}
            className={`h-6 w-36 px-2.5 rounded-full border text-[10px] flex items-center gap-1.5 cursor-pointer ${
              searchOpen
                ? 'border-sky-500 ring-1 ring-sky-500/30'
                : isDark
                  ? 'bg-[#1B2434] border-zinc-700 text-zinc-300'
                  : 'bg-white border-slate-300 text-slate-600'
            }`}
          >
            <Search className="w-3 h-3 shrink-0" />
            <span className="truncate">Search</span>
          </button>

          {/* Chrome Taskbar Icon */}
          <button
            type="button"
            onClick={() => toggleTaskbarApp('chrome')}
            title="Google Chrome"
            aria-label="Google Chrome"
            className={`relative w-7 h-7 rounded-md flex items-center justify-center cursor-pointer ${
              windows.chrome.open && !windows.chrome.minimized
                ? isDark
                  ? 'bg-white/15'
                  : 'bg-white shadow-2xs'
                : 'hover:bg-black/5 dark:hover:bg-white/10'
            }`}
          >
            {createChromeSvgIcon(15)}
            {windows.chrome.open && (
              <span
                className={`absolute bottom-0.5 h-0.5 rounded-full bg-sky-500 ${
                  windows.chrome.minimized ? 'w-1.5 opacity-60' : 'w-3'
                }`}
              />
            )}
          </button>

          {/* File Explorer Taskbar Icon */}
          <button
            type="button"
            onClick={() => toggleTaskbarApp('explorer')}
            title="File Explorer"
            aria-label="File Explorer"
            className={`relative w-7 h-7 rounded-md flex items-center justify-center cursor-pointer ${
              windows.explorer.open && !windows.explorer.minimized
                ? isDark
                  ? 'bg-white/15'
                  : 'bg-white shadow-2xs'
                : 'hover:bg-black/5 dark:hover:bg-white/10'
            }`}
          >
            <Folder className="w-3.5 h-3.5 text-amber-500 fill-amber-400/40" />
            {windows.explorer.open && (
              <span
                className={`absolute bottom-0.5 h-0.5 rounded-full bg-sky-500 ${
                  windows.explorer.minimized ? 'w-1.5 opacity-60' : 'w-3'
                }`}
              />
            )}
          </button>

          {/* CMD Taskbar Icon */}
          <button
            type="button"
            onClick={() => {
              toggleTaskbarApp('cmd');
              window.setTimeout(() => cmdInputRef.current?.focus(), 40);
            }}
            title="Command Prompt"
            aria-label="Command Prompt"
            className={`relative w-7 h-7 rounded-md flex items-center justify-center cursor-pointer ${
              windows.cmd.open && !windows.cmd.minimized
                ? isDark
                  ? 'bg-white/15'
                  : 'bg-white shadow-2xs'
                : 'hover:bg-black/5 dark:hover:bg-white/10'
            }`}
          >
            <Terminal className="w-3.5 h-3.5" />
            {windows.cmd.open && (
              <span
                className={`absolute bottom-0.5 h-0.5 rounded-full bg-sky-500 ${
                  windows.cmd.minimized ? 'w-1.5 opacity-60' : 'w-3'
                }`}
              />
            )}
          </button>
        </div>

        {/* System Tray */}
        <div className="w-44 flex items-center justify-end gap-2.5 text-[10px]">
          <Wifi className="w-3 h-3 opacity-75" />
          <Volume2 className="w-3 h-3 opacity-75" />
          <div className="text-right leading-tight tabular-nums font-medium">
            <div>{clockTime}</div>
            <div className="text-[9px] opacity-70">{clockDate}</div>
          </div>
        </div>
      </div>
      </div>
    </div>
  );
});
