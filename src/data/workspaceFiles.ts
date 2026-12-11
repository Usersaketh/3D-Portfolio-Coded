import { WORKSPACE_DISK_FILES, type WorkspaceDiskEntry } from 'virtual:workspace-files';
import { PORTFOLIO_DATA, type DocumentItem } from './portfolio';

export type { WorkspaceDiskEntry };

export interface TerminalCommandEntry {
  cmd: string;
  desc: string;
}

export const MONITOR_TERMINAL_COMMANDS: TerminalCommandEntry[] = [
  { cmd: 'help', desc: 'Show this command reference' },
  { cmd: 'dir / ls', desc: 'List files & folders in current directory' },
  { cmd: 'cd <folder|..|\\>', desc: 'Change current directory' },
  { cmd: 'pwd', desc: 'Print working directory path' },
  { cmd: 'cat / type <file>', desc: 'Display file contents or PDF metadata' },
  { cmd: 'whoami', desc: 'Show active developer identity' },
  { cmd: 'about', desc: 'Show bio, education & engineering focus' },
  { cmd: 'projects', desc: `List all ${PORTFOLIO_DATA.projects.length} portfolio projects` },
  { cmd: 'skills', desc: 'Display categorized technical stack' },
  { cmd: 'awards', desc: 'List achievements, research & certifications' },
  { cmd: 'contact', desc: 'Show email, phone, GitHub & LinkedIn' },
  { cmd: 'search <query>', desc: 'Search all portfolio data & PDFs' },
  { cmd: 'open <target>', desc: 'Launch chrome, explorer, or a URL' },
  { cmd: 'date / time', desc: 'Display current IST date & time' },
  { cmd: 'systeminfo / ver', desc: 'Show Windows Studio PC hardware specs' },
  { cmd: 'echo <text>', desc: 'Print text to terminal' },
  { cmd: 'cls / clear', desc: 'Clear terminal buffer' },
  { cmd: 'exit', desc: 'Close Command Prompt' },
];

export function resolveDocumentFileMeta(
  doc: Pick<DocumentItem, 'id' | 'title' | 'size'>,
  fallbackUrl: string,
): { url: string; size: string; sizeBytes?: number } {
  const diskFiles = flattenDiskFiles();
  const targetName = doc.title.toLowerCase();
  const matched =
    diskFiles.find((f) => f.name.toLowerCase() === targetName) ??
    diskFiles.find((f) => f.url && f.url.toLowerCase() === fallbackUrl.toLowerCase());
  return {
    url: matched?.url ?? fallbackUrl,
    size: matched?.sizeBytes ? formatBytes(matched.sizeBytes) : doc.size,
    sizeBytes: matched?.sizeBytes,
  };
}

export interface SearchResultItem {
  id: string;
  category:
    | 'Apps'
    | 'Files & PDFs'
    | 'Projects'
    | 'Skills'
    | 'Experience & Education'
    | 'Achievements'
    | 'Contact';
  title: string;
  subtitle: string;
  keywords: string;
  action:
    | { type: 'app'; app: 'chrome' | 'explorer' | 'cmd' }
    | { type: 'section'; section: 'about' | 'experience' | 'education' | 'journey' }
    | { type: 'file'; entry: WorkspaceDiskEntry }
    | { type: 'project'; projectId: string }
    | { type: 'url'; url: string };
}

export function formatBytes(bytes?: number): string {
  if (!bytes || bytes < 1024) return `${bytes ?? 0} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${Math.round(kb)} KB`;
  return `${(kb / 1024).toFixed(1)} MB`;
}

export function getDiskRootTree(): WorkspaceDiskEntry[] {
  return WORKSPACE_DISK_FILES;
}

export function flattenDiskFiles(entries: WorkspaceDiskEntry[] = WORKSPACE_DISK_FILES): WorkspaceDiskEntry[] {
  const out: WorkspaceDiskEntry[] = [];
  for (const item of entries) {
    if (item.type === 'file') {
      out.push(item);
    } else if (item.children) {
      out.push(...flattenDiskFiles(item.children));
    }
  }
  return out;
}

export function findFolderByPath(
  pathSegments: string[],
  nodes: WorkspaceDiskEntry[] = WORKSPACE_DISK_FILES,
): WorkspaceDiskEntry | null {
  if (pathSegments.length === 0) return null;
  const [head, ...rest] = pathSegments;
  const match = nodes.find(
    (n) => n.name.toLowerCase() === head.toLowerCase() && n.type === 'folder',
  );
  if (!match) return null;
  if (rest.length === 0) return match;
  return findFolderByPath(rest, match.children ?? []);
}

export function searchAllWorkspaceData(query: string): SearchResultItem[] {
  const q = query.trim().toLowerCase();
  const { personal, about, education, experience, projects, skills, achievements, socials } =
    PORTFOLIO_DATA;

  const index: SearchResultItem[] = [
    {
      id: 'app-chrome',
      category: 'Apps',
      title: 'Google Chrome',
      subtitle: 'Web browser · Portfolio & real-time sites',
      keywords: 'chrome browser internet web surf url',
      action: { type: 'app', app: 'chrome' },
    },
    {
      id: 'app-explorer',
      category: 'Apps',
      title: 'File Explorer',
      subtitle: 'Browse Documents, Certifications & PDFs',
      keywords: 'file explorer files folders documents pdf certifications resume',
      action: { type: 'app', app: 'explorer' },
    },
    {
      id: 'app-cmd',
      category: 'Apps',
      title: 'Command Prompt (cmd.exe)',
      subtitle: `Windows terminal · ${MONITOR_TERMINAL_COMMANDS.length} interactive commands`,
      keywords: 'cmd terminal console shell command prompt cli',
      action: { type: 'app', app: 'cmd' },
    },
    {
      id: 'sec-about',
      category: 'Experience & Education',
      title: `${personal.name} — About Me`,
      subtitle: `${personal.title} · ${personal.location}`,
      keywords: `${personal.name} ${personal.title} ${personal.summary} ${about.story} ${about.philosophy} ${about.interests.join(' ')}`,
      action: { type: 'section', section: 'about' },
    },
    ...experience.map((exp) => ({
      id: `exp-${exp.company}`,
      category: 'Experience & Education' as const,
      title: `${exp.company} — ${exp.role}`,
      subtitle: `${exp.duration} · ${exp.tech.join(', ')}`,
      keywords: `${exp.company} ${exp.role} ${exp.description} ${exp.highlights.join(' ')} ${exp.tech.join(' ')}`,
      action: { type: 'section' as const, section: 'about' as const },
    })),
    ...education.map((edu) => ({
      id: `edu-${edu.shortInstitution}`,
      category: 'Experience & Education' as const,
      title: `${edu.degree} — ${edu.specialization}`,
      subtitle: `${edu.institution} · CGPA ${edu.cgpa}`,
      keywords: `${edu.degree} ${edu.specialization} ${edu.institution} ${edu.cgpa} ${about.courseworkSummary}`,
      action: { type: 'section' as const, section: 'about' as const },
    })),
    ...about.journeyTimeline.map((step, i) => ({
      id: `journey-${i}`,
      category: 'Experience & Education' as const,
      title: step.title,
      subtitle: `${step.period} · ${step.place}`,
      keywords: `${step.period} ${step.title} ${step.place} ${step.detail}`,
      action: { type: 'section' as const, section: 'about' as const },
    })),
    ...projects.map((p) => ({
      id: `proj-${p.id}`,
      category: 'Projects' as const,
      title: p.name,
      subtitle: `${p.tagline} · ${p.tech.slice(0, 4).join(', ')}`,
      keywords: `${p.name} ${p.tagline} ${p.category} ${p.description} ${p.problem} ${p.features.join(' ')} ${p.highlights.join(' ')} ${p.tech.join(' ')}`,
      action: { type: 'project' as const, projectId: p.id },
    })),
    ...skills.map((sg) => ({
      id: `skill-${sg.id}`,
      category: 'Skills' as const,
      title: sg.title,
      subtitle: sg.items.join(' · '),
      keywords: `${sg.title} ${sg.items.join(' ')}`,
      action: { type: 'section' as const, section: 'about' as const },
    })),
    ...achievements.map((a) => ({
      id: `ach-${a.id}`,
      category: 'Achievements' as const,
      title: `${a.title} (${a.year})`,
      subtitle: `${a.subtitle} · ${a.category}`,
      keywords: `${a.title} ${a.subtitle} ${a.category} ${a.year} ${a.description}`,
      action: { type: 'section' as const, section: 'about' as const },
    })),
    ...flattenDiskFiles().map((file) => ({
      id: `file-${file.path}`,
      category: 'Files & PDFs' as const,
      title: file.name,
      subtitle: `${file.path} · ${formatBytes(file.sizeBytes)}`,
      keywords: `${file.name} ${file.path} ${file.ext ?? ''} pdf certification document`,
      action: { type: 'file' as const, entry: file },
    })),
    ...socials.map((s) => ({
      id: `social-${s.id}`,
      category: 'Contact' as const,
      title: `${s.name} — ${s.handle}`,
      subtitle: s.detail,
      keywords: `${s.name} ${s.handle} ${s.detail} ${personal.email} ${personal.phone}`,
      action: { type: 'url' as const, url: s.url },
    })),
  ];

  if (!q) {
    return index.slice(0, 12);
  }

  const terms = q.split(/\s+/).filter(Boolean);
  return index
    .filter((item) => {
      const hay = `${item.title} ${item.subtitle} ${item.keywords}`.toLowerCase();
      return terms.every((t) => hay.includes(t));
    })
    .slice(0, 24);
}
