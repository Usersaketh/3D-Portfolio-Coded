import React from 'react';
import {
  ArrowLeft,
  Award,
  ChevronLeft,
  ChevronRight,
  Download,
  FileBadge2,
  FileCheck2,
  FileText,
  FolderOpen,
  Maximize2,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { PORTFOLIO_DATA } from '../../data/portfolio';
import { downloadVerifiedResumeHtml } from '../../utils/shareCard';

interface TabletScreenProps {
  activeDocId: string | null;
  resumePage: number;
  resumeZoom: number;
  isDark: boolean;
  onOpenDoc: (docId: string | null) => void;
  onSetResumePage: (page: number) => void;
  onAdjustZoom: (nextZoom: number) => void;
}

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

export const TabletScreen: React.FC<TabletScreenProps> = ({
  activeDocId,
  resumePage,
  resumeZoom,
  isDark,
  onOpenDoc,
  onSetResumePage,
  onAdjustZoom,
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
  const activeDoc = documents.find((d) => d.id === activeDocId) ?? null;

  return (
    <div
      data-testid="tablet-screen"
      className={`w-[640px] h-[400px] select-none overflow-hidden flex flex-col border ${
        isDark
          ? 'bg-[#10141D] text-zinc-100 border-zinc-800'
          : 'bg-[#F8F6F2] text-zinc-900 border-zinc-300'
      }`}
    >
      {/* Tablet Top Status & Navigation Bar */}
      <div
        className={`h-10 px-4 flex items-center justify-between border-b shrink-0 ${
          isDark ? 'bg-[#161C28] border-zinc-800' : 'bg-[#EFECE5] border-zinc-200'
        }`}
      >
        {!activeDoc ? (
          <>
            <div className="flex items-center gap-2">
              <FolderOpen className="w-4 h-4 text-amber-600 dark:text-amber-400" />
              <span className="font-display font-semibold text-xs tracking-tight">
                Files · Professional Documents
              </span>
            </div>
            <div className="flex items-center gap-3 text-[11px] opacity-70">
              <span>{documents.length} verified files</span>
              <button
                type="button"
                onClick={downloadVerifiedResumeHtml}
                className={`px-2.5 py-1 rounded-md text-[11px] font-medium flex items-center gap-1 cursor-pointer transition-colors ${
                  isDark
                    ? 'bg-zinc-100 text-zinc-900 hover:bg-white'
                    : 'bg-zinc-900 text-white hover:bg-zinc-800'
                }`}
              >
                <Download className="w-3 h-3" />
                Download Resume
              </button>
            </div>
          </>
        ) : (
          <>
            <div className="flex items-center gap-2 min-w-0">
              <button
                type="button"
                onClick={() => onOpenDoc(null)}
                className={`px-2 py-1 rounded-md text-[11px] font-medium flex items-center gap-1 cursor-pointer transition-colors shrink-0 ${
                  isDark
                    ? 'bg-zinc-800 text-zinc-100 hover:bg-zinc-700'
                    : 'bg-white text-zinc-900 border border-zinc-300 hover:bg-zinc-100'
                }`}
              >
                <ArrowLeft className="w-3 h-3" />
                Back to Files
              </button>
              <span className="font-mono-code text-[11px] truncate opacity-80">
                {activeDoc.title}
              </span>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              {activeDoc.id === 'resume-pdf' && (
                <>
                  <div
                    className={`flex items-center rounded-md border px-1 py-0.5 text-[11px] ${
                      isDark ? 'border-zinc-700 bg-[#0F131B]' : 'border-zinc-300 bg-white'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => onSetResumePage(resumePage - 1)}
                      disabled={resumePage <= 1}
                      aria-label="Previous page"
                      className="p-0.5 disabled:opacity-30 cursor-pointer"
                    >
                      <ChevronLeft className="w-3.5 h-3.5" />
                    </button>
                    <span className="px-1.5 font-mono-code tabular-nums">
                      Page {resumePage} / 2
                    </span>
                    <button
                      type="button"
                      onClick={() => onSetResumePage(resumePage + 1)}
                      disabled={resumePage >= 2}
                      aria-label="Next page"
                      className="p-0.5 disabled:opacity-30 cursor-pointer"
                    >
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <div
                    className={`flex items-center rounded-md border px-1 py-0.5 text-[11px] ${
                      isDark ? 'border-zinc-700 bg-[#0F131B]' : 'border-zinc-300 bg-white'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => onAdjustZoom(resumeZoom - 0.15)}
                      aria-label="Zoom out"
                      className="p-0.5 cursor-pointer hover:opacity-75"
                    >
                      <ZoomOut className="w-3.5 h-3.5" />
                    </button>
                    <span className="px-1 font-mono-code tabular-nums w-10 text-center">
                      {Math.round(resumeZoom * 100)}%
                    </span>
                    <button
                      type="button"
                      onClick={() => onAdjustZoom(resumeZoom + 0.15)}
                      aria-label="Zoom in"
                      className="p-0.5 cursor-pointer hover:opacity-75"
                    >
                      <ZoomIn className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onAdjustZoom(1)}
                      title="Fit to screen"
                      className="ml-0.5 px-1.5 py-0.5 rounded text-[10px] font-medium opacity-80 hover:opacity-100 cursor-pointer flex items-center gap-0.5"
                    >
                      <Maximize2 className="w-2.5 h-2.5" />
                      Fit
                    </button>
                  </div>
                </>
              )}

              <button
                type="button"
                onClick={downloadVerifiedResumeHtml}
                title="Download verified resume"
                className={`px-2 py-1 rounded-md text-[11px] font-medium flex items-center gap-1 cursor-pointer ${
                  isDark
                    ? 'bg-zinc-100 text-zinc-900 hover:bg-white'
                    : 'bg-zinc-900 text-white hover:bg-zinc-800'
                }`}
              >
                <Download className="w-3 h-3" />
                Download
              </button>
            </div>
          </>
        )}
      </div>

      {/* Main Tablet Workspace */}
      {!activeDoc ? (
        <div className="flex-1 p-5 overflow-y-auto device-scroll flex flex-col justify-between">
          <div>
            <div className="flex items-baseline justify-between mb-3">
              <div>
                <h2 className="font-display text-base font-bold tracking-tight">
                  Saketh · Credentials & Documents
                </h2>
                <p className="text-[11px] opacity-65">
                  Tap any file to open in the built-in document viewer
                </p>
              </div>
              <span className="font-mono-code text-[10px] opacity-60">
                {workspaceMeta.documentsFolderPath}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-3">
              {documents.map((doc) => {
                const Icon = getDocIcon(doc.kind);
                const isResume = doc.id === 'resume-pdf';
                return (
                  <button
                    key={doc.id}
                    type="button"
                    onClick={() => onOpenDoc(doc.id)}
                    className={`p-3 rounded-xl border text-left transition-transform duration-150 hover:-translate-y-0.5 cursor-pointer flex items-start gap-3 ${
                      isResume ? 'col-span-2' : ''
                    } ${
                      isDark
                        ? 'bg-[#161C28] border-zinc-800 hover:border-zinc-600'
                        : 'bg-white border-zinc-200 hover:border-zinc-400'
                    }`}
                  >
                    <div
                      className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${
                        isResume
                          ? 'bg-amber-600 text-white'
                          : isDark
                            ? 'bg-zinc-800 text-zinc-200'
                            : 'bg-zinc-100 text-zinc-700'
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-display font-semibold text-xs truncate">
                          {doc.label}
                        </span>
                        <span className="font-mono-code text-[10px] opacity-60 shrink-0">
                          {doc.pages}p · {doc.size}
                        </span>
                      </div>
                      <div className="font-mono-code text-[10px] opacity-55 truncate mt-0.5">
                        {doc.title}
                      </div>
                      <p className="text-[11px] opacity-80 mt-1 line-clamp-2">
                        {doc.summary}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <div
            className={`pt-2.5 mt-3 border-t flex items-center justify-between text-[11px] ${
              isDark ? 'border-zinc-800 text-zinc-400' : 'border-zinc-200 text-zinc-500'
            }`}
          >
            <span>Verified portfolio records · {personal.name}</span>
            <span className="font-mono-code">PDF Reader v2.4</span>
          </div>
        </div>
      ) : activeDoc.id === 'resume-pdf' ? (
        <div
          className={`flex-1 overflow-auto device-scroll p-4 flex justify-center ${
            isDark ? 'bg-[#0A0D13]' : 'bg-[#DDD8CE]'
          }`}
        >
          <div
            style={{
              transform: `scale(${resumeZoom})`,
              transformOrigin: 'top center',
            }}
            className="w-[552px] bg-white text-zinc-900 rounded-md shadow-md border border-zinc-300 p-6 mb-4"
          >
            {resumePage === 1 ? (
              <div className="space-y-3.5 text-[11px] leading-snug">
                {/* Resume Header */}
                <div className="border-b border-zinc-300 pb-2.5">
                  <div className="flex items-baseline justify-between">
                    <h2 className="font-display text-lg font-bold text-zinc-950">
                      {personal.name}
                    </h2>
                    <span className="text-[11px] font-semibold text-amber-800">
                      {personal.title}
                    </span>
                  </div>
                  <div className="text-[10px] text-zinc-600 mt-1 flex flex-wrap gap-x-2.5 gap-y-0.5">
                    <span>{personal.email}</span>
                    <span>·</span>
                    <span>{personal.phone}</span>
                    <span>·</span>
                    <span>{personal.location}</span>
                    <span>·</span>
                    <span>{personal.websiteHost}</span>
                  </div>
                </div>

                <div>
                  <h3 className="text-[10px] font-bold uppercase tracking-wider text-zinc-500 mb-1">
                    Summary
                  </h3>
                  <p className="text-[10.5px] text-zinc-800 leading-relaxed">
                    {personal.summary}
                  </p>
                </div>

                <div>
                  <h3 className="text-[10px] font-bold uppercase tracking-wider text-zinc-500 mb-1">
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
                  <h3 className="text-[10px] font-bold uppercase tracking-wider text-zinc-500 mb-1">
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
                      <ul className="mt-1 space-y-0.5 list-disc pl-4 text-zinc-800">
                        {exp.highlights.map((h) => (
                          <li key={h}>{h}</li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>

                <div>
                  <h3 className="text-[10px] font-bold uppercase tracking-wider text-zinc-500 mb-1">
                    Technical Skills
                  </h3>
                  <div className="grid grid-cols-2 gap-x-4 gap-y-1 text-[10px]">
                    {skills.slice(0, 6).map((group) => (
                      <div key={group.id}>
                        <span className="font-semibold text-zinc-900">{group.title}: </span>
                        <span className="text-zinc-700">{group.items.join(', ')}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              <div className="space-y-3 text-[10.5px] leading-snug">
                <div className="flex items-center justify-between border-b border-zinc-300 pb-1.5">
                  <span className="font-display font-bold text-xs">{personal.name}</span>
                  <span className="font-mono-code text-[10px] text-zinc-500">
                    Page 2 — Projects & Achievements
                  </span>
                </div>

                <div>
                  <h3 className="text-[10px] font-bold uppercase tracking-wider text-zinc-500 mb-1.5">
                    Selected Projects
                  </h3>
                  <div className="space-y-2">
                    {projects.slice(0, 6).map((proj) => (
                      <div key={proj.id}>
                        <div className="flex justify-between font-semibold text-zinc-900">
                          <span>
                            {proj.name} — {proj.tagline}
                          </span>
                          <span className="text-[10px] text-zinc-500 tabular-nums">
                            {proj.duration}
                          </span>
                        </div>
                        <p className="text-[10px] text-zinc-700 mt-0.5">
                          {proj.description}{' '}
                          <span className="font-mono-code text-zinc-500">
                            [{proj.tech.slice(0, 5).join(', ')}]
                          </span>
                        </p>
                      </div>
                    ))}
                  </div>
                </div>

                <div>
                  <h3 className="text-[10px] font-bold uppercase tracking-wider text-zinc-500 mb-1">
                    Achievements, Publications & Certifications
                  </h3>
                  <ul className="space-y-1 list-disc pl-4 text-[10px] text-zinc-800">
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
            )}
          </div>
        </div>
      ) : (
        <div
          className={`flex-1 overflow-auto device-scroll p-5 flex justify-center ${
            isDark ? 'bg-[#0A0D13]' : 'bg-[#DDD8CE]'
          }`}
        >
          <div className="w-[540px] bg-white text-zinc-900 rounded-md shadow-md border border-zinc-300 p-6 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between border-b border-zinc-200 pb-3">
                <span className="font-mono-code text-[10px] uppercase tracking-wider text-amber-800">
                  {activeDoc.kind} · Verified {activeDoc.updated}
                </span>
                <span className="font-mono-code text-[10px] text-zinc-500">
                  {activeDoc.title}
                </span>
              </div>
              <h2 className="font-display text-xl font-bold text-zinc-950 mt-4">
                {activeDoc.label}
              </h2>
              <p className="text-xs text-zinc-700 leading-relaxed mt-3">
                {activeDoc.summary}
              </p>
              <div className="mt-5 p-3.5 rounded-lg bg-zinc-50 border border-zinc-200 text-xs space-y-1">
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
      )}
    </div>
  );
};
