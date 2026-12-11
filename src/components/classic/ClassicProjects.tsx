import React, { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, ChevronDown, ChevronUp, Code2, Lock, X } from 'lucide-react';
import { PORTFOLIO_DATA, type ProjectItem } from '../../data/portfolio';
import {
  PROJECT_FILTERS,
  selectVisibleClassicProjects,
  type ProjectCategoryFilter,
} from './classicUtils';
import { useSectionReveal } from './useSectionReveal';

const THUMBNAIL_OBJECT_POSITION: Record<string, string> = {
  'grit-interview-hub': 'object-center',
  resumegpt: 'object-center',
  worknix: 'object-center',
  mas: 'object-center',
  friday: 'object-center',
  stockpulse: 'object-center',
  odyssey: 'object-center',
  'fake-news-detection': 'object-center',
};

const ProjectVisualFrame: React.FC<{
  project: ProjectItem;
}> = ({ project }) => {
  const [imgError, setImgError] = useState(false);
  const positionClass = THUMBNAIL_OBJECT_POSITION[project.id] ?? 'object-center';

  return (
    <div
      data-testid={`project-thumbnail-frame-${project.id}`}
      className="relative w-full aspect-video overflow-hidden rounded-lg border border-[#E5E3DA] dark:border-[#1E1E24] bg-[#EAE9E3] dark:bg-[#141418]"
    >
      {!imgError && project.thumbnail ? (
        <img
          src={project.thumbnail}
          alt={`${project.name} architecture preview`}
          referrerPolicy="no-referrer"
          loading="lazy"
          onError={() => setImgError(true)}
          className={`block w-full h-full object-cover ${positionClass} transition-transform duration-200 ease-out group-hover:scale-[1.03]`}
        />
      ) : (
        <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center bg-[#EAE9E3] dark:bg-[#141418]">
          <Code2
            className="w-7 h-7 text-[#646460] dark:text-[#96969F] mb-2"
            aria-hidden="true"
          />
          <span className="font-display text-base font-semibold text-[#0A0A0A] dark:text-[#FAFAFA]">
            {project.name}
          </span>
          <span className="text-xs text-[#646460] dark:text-[#96969F] mt-1">
            {project.tagline}
          </span>
        </div>
      )}
    </div>
  );
};

export const ClassicProjects: React.FC = () => {
  const [activeFilter, setActiveFilter] = useState<ProjectCategoryFilter>('All');
  const [showAllProjects, setShowAllProjects] = useState(false);
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(
    null,
  );
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);
  const { ref: sectionRef, revealed } = useSectionReveal<HTMLElement>();

  const {
    projects: visibleProjects,
    totalMatching,
    hiddenCount,
    canExpand,
  } = selectVisibleClassicProjects(
    PORTFOLIO_DATA.projects,
    activeFilter,
    showAllProjects,
  );

  // Lock background scrolling on the Classic scroll container while modal is open
  useEffect(() => {
    if (!selectedProject) return;

    previousFocusRef.current = document.activeElement as HTMLElement | null;

    const scrollRoot = document.querySelector<HTMLElement>(
      '[data-classic-scroll-root="true"]',
    );
    const prevRootOverflow = scrollRoot?.style.overflowY ?? '';
    if (scrollRoot) {
      scrollRoot.style.overflowY = 'hidden';
    }

    const focusTimer = window.setTimeout(() => {
      closeBtnRef.current?.focus();
    }, 10);

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        setSelectedProject(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      window.clearTimeout(focusTimer);
      window.removeEventListener('keydown', onKeyDown);
      if (scrollRoot) {
        scrollRoot.style.overflowY = prevRootOverflow;
      }
      previousFocusRef.current?.focus?.();
    };
  }, [selectedProject]);

  const handleSelectCategory = (category: ProjectCategoryFilter) => {
    setActiveFilter(category);
    setShowAllProjects(false);
  };

  return (
    <section
      ref={sectionRef}
      id="projects"
      data-revealed={revealed ? 'true' : 'false'}
      className="reveal-group border-t border-[#DCDAD1] dark:border-[#1E1E24] max-w-[1360px] mx-auto px-5 sm:px-8 lg:px-10 py-14 sm:py-20"
    >
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-5 sm:gap-6 mb-9 sm:mb-10 reveal-item">
        <div>
          <p className="text-[12px] font-mono-code font-semibold uppercase tracking-[0.14em] text-[#1D4ED8] dark:text-[#3B82F6]">
            Selected Work
          </p>
          <h2 className="font-display text-[clamp(1.8rem,2.8vw,2.4rem)] font-extrabold tracking-[-0.03em] leading-[1.08] text-[#0A0A0A] dark:text-[#FAFAFA] mt-2.5">
            Featured Engineering Builds
          </h2>
          <p className="text-[15px] sm:text-base text-[#52524E] dark:text-[#A1A1AA] mt-2 max-w-[52ch]">
            Production AI systems, full-stack platforms, and data engineering pipelines built end to end.
          </p>
        </div>

        {/* Category Filter Tabs */}
        <div
          role="tablist"
          aria-label="Filter projects by domain"
          className="inline-flex flex-wrap items-center gap-1 p-1 rounded-xl bg-[#EAE9E3] dark:bg-[#0E0E11] border border-[#DBD9D0] dark:border-[#222227] self-start md:self-auto max-w-full"
        >
          {PROJECT_FILTERS.map((category) => {
            const active = activeFilter === category;
            return (
              <button
                key={category}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => handleSelectCategory(category)}
                className={`px-3 sm:px-3.5 py-2 md:py-1.5 rounded-lg text-[12.5px] font-medium transition-colors duration-150 cursor-pointer whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-white dark:bg-[#FAFAFA] text-[#0A0A0A]'
                    : 'text-[#52524E] dark:text-[#9C9CA5] hover:text-[#0A0A0A] dark:hover:text-[#FAFAFA]'
                }`}
              >
                {category}
              </button>
            );
          })}
        </div>
      </div>

      {/* Responsive Project Grid (1 col mobile, 2 cols tablet, 3 cols desktop) */}
      <div
        data-testid="projects-grid"
        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 reveal-item reveal-delay-1"
      >
        {visibleProjects.map((project) => (
          <article
            key={project.id}
            data-testid={`project-card-${project.id}`}
            className="group relative rounded-xl border border-[#DBD9D0] dark:border-[#222227] bg-white dark:bg-[#0E0E11] p-4 sm:p-5 flex flex-col justify-between transition-colors duration-150 hover:border-[#0A0A0A]/45 dark:hover:border-zinc-500"
          >
            <div>
              <ProjectVisualFrame project={project} />

              <div className="mt-4 flex items-center justify-between gap-2 text-[12px] font-mono-code tabular-nums text-[#646460] dark:text-[#96969F]">
                <span>{project.category}</span>
                <span>{project.duration}</span>
              </div>

              <h3 className="font-display text-lg sm:text-xl font-bold tracking-[-0.02em] text-[#0A0A0A] dark:text-[#FAFAFA] mt-1.5">
                <button
                  type="button"
                  onClick={() => setSelectedProject(project)}
                  aria-label={`Inspect ${project.name} details`}
                  className="text-left group-hover:text-[#1D4ED8] dark:group-hover:text-[#3B82F6] transition-colors cursor-pointer after:absolute after:inset-0 after:rounded-xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#2563EB]"
                >
                  {project.name}
                </button>
              </h3>

              <p className="text-[14px] font-medium text-[#3A3A36] dark:text-[#D4D4D8] mt-0.5">
                {project.tagline}
              </p>

              <p className="text-[14.5px] leading-relaxed text-[#52524E] dark:text-[#A1A1AA] mt-2.5 line-clamp-3">
                {project.description}
              </p>
            </div>

            <div className="mt-5 pt-3.5 border-t border-[#E6E4DC] dark:border-[#1E1E24] flex items-center justify-between gap-3">
              <p className="text-[12px] font-mono-code text-[#646460] dark:text-[#96969F] truncate">
                {project.tech.slice(0, 4).join(' · ')}
              </p>

              {project.visibility === 'public' && project.github ? (
                <a
                  href={project.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`${project.name} GitHub repository`}
                  className="relative z-10 inline-flex items-center gap-1 min-h-[36px] px-2 -mr-2 rounded-md text-[12.5px] font-medium text-[#52524E] dark:text-[#D4D4D8] hover:text-[#1D4ED8] dark:hover:text-[#3B82F6] transition-colors whitespace-nowrap shrink-0"
                >
                  <span>Code</span>
                  <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                </a>
              ) : (
                <span
                  data-testid={`project-private-badge-${project.id}`}
                  className="relative z-10 inline-flex items-center gap-1 min-h-[36px] px-2 -mr-1 text-[12px] font-mono-code font-medium text-[#646460] dark:text-[#96969F] whitespace-nowrap shrink-0"
                >
                  <Lock className="w-3 h-3" aria-hidden="true" />
                  <span>Private</span>
                </span>
              )}
            </div>
          </article>
        ))}
      </div>

      {/* Expand / Collapse Remaining Projects */}
      {canExpand && (
        <div className="mt-9 flex justify-center">
          <button
            type="button"
            data-testid="toggle-all-projects-btn"
            aria-expanded={showAllProjects}
            onClick={() => setShowAllProjects((v) => !v)}
            className="inline-flex items-center justify-center gap-2 min-h-[44px] rounded-lg border border-[#D4D2C8] dark:border-[#242429] bg-white dark:bg-[#0E0E11] hover:border-[#0A0A0A] dark:hover:border-zinc-400 px-6 py-2.5 text-[13.5px] font-semibold text-[#0A0A0A] dark:text-[#FAFAFA] transition-colors cursor-pointer"
          >
            {showAllProjects ? (
              <>
                <span>Show Featured Projects</span>
                <ChevronUp className="w-4 h-4" aria-hidden="true" />
              </>
            ) : (
              <>
                <span>
                  View All Projects ({totalMatching} · +{hiddenCount} more)
                </span>
                <ChevronDown className="w-4 h-4" aria-hidden="true" />
              </>
            )}
          </button>
        </div>
      )}

      {/* Scroll-Locked Project Detail Modal */}
      {selectedProject && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="project-modal-title"
          data-testid="project-detail-modal"
          className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/75 backdrop-blur-sm overscroll-none animate-modal-backdrop"
          onClick={() => setSelectedProject(null)}
        >
          <div
            data-testid="project-modal-panel"
            className="w-full max-w-2xl max-h-[90dvh] overflow-y-auto overscroll-contain rounded-xl border border-[#DBD9D0] dark:border-[#242429] bg-[#F4F3EF] dark:bg-[#0D0D10] p-5 sm:p-8 shadow-2xl text-[#0A0A0A] dark:text-[#FAFAFA] animate-modal-panel"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div className="min-w-0">
                <div className="text-[12px] font-mono-code tabular-nums text-[#1D4ED8] dark:text-[#3B82F6]">
                  {selectedProject.category} · {selectedProject.duration}
                </div>
                <h3
                  id="project-modal-title"
                  className="font-display text-2xl sm:text-3xl font-extrabold tracking-[-0.025em] text-[#0A0A0A] dark:text-[#FAFAFA] mt-1"
                >
                  {selectedProject.name}
                </h3>
                <p className="text-[15px] font-medium text-[#52524E] dark:text-[#A1A1AA] mt-1">
                  {selectedProject.tagline}
                </p>
              </div>
              <button
                ref={closeBtnRef}
                type="button"
                onClick={() => setSelectedProject(null)}
                data-testid="close-project-modal-btn"
                aria-label="Close project details"
                className="w-11 h-11 rounded-lg border border-[#D4D2C8] dark:border-[#242429] bg-white dark:bg-[#141418] hover:border-[#0A0A0A] dark:hover:border-zinc-500 flex items-center justify-center text-[#0A0A0A] dark:text-[#FAFAFA] transition-colors cursor-pointer shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB]"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            <div className="mt-5">
              <ProjectVisualFrame project={selectedProject} />
            </div>

            <div className="mt-6 space-y-5 text-[15px] leading-relaxed text-[#3F3F3B] dark:text-[#C4C4CC]">
              <div>
                <h4 className="font-display text-sm font-bold text-[#0A0A0A] dark:text-[#FAFAFA]">
                  Overview
                </h4>
                <p className="mt-1.5">{selectedProject.description}</p>
              </div>

              <div>
                <h4 className="font-display text-sm font-bold text-[#0A0A0A] dark:text-[#FAFAFA]">
                  Problem Solved
                </h4>
                <p className="mt-1.5">{selectedProject.problem}</p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 pt-4 border-t border-[#DCDAD1] dark:border-[#1E1E24]">
                <div>
                  <h4 className="font-display text-sm font-bold text-[#0A0A0A] dark:text-[#FAFAFA]">
                    Key Features
                  </h4>
                  <ul className="mt-2 space-y-1.5 text-[14px]">
                    {selectedProject.features.map((feat) => (
                      <li key={feat} className="flex items-start gap-2">
                        <span
                          aria-hidden="true"
                          className="text-[#1D4ED8] dark:text-[#3B82F6]"
                        >
                          ·
                        </span>
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div>
                  <h4 className="font-display text-sm font-bold text-[#0A0A0A] dark:text-[#FAFAFA]">
                    Engineering Highlights
                  </h4>
                  <ul className="mt-2 space-y-1.5 text-[14px]">
                    {selectedProject.highlights.map((hl) => (
                      <li key={hl} className="flex items-start gap-2">
                        <span
                          aria-hidden="true"
                          className="text-[#1D4ED8] dark:text-[#3B82F6]"
                        >
                          –
                        </span>
                        <span>{hl}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="pt-4 border-t border-[#DCDAD1] dark:border-[#1E1E24] flex flex-wrap items-center justify-between gap-4">
                <p className="text-[12.5px] font-mono-code text-[#646460] dark:text-[#96969F]">
                  Stack: {selectedProject.tech.join(' · ')}
                </p>

                {selectedProject.visibility === 'public' && selectedProject.github ? (
                  <a
                    href={selectedProject.github}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 min-h-[40px] rounded-lg bg-[#0A0A0A] dark:bg-[#FAFAFA] hover:bg-[#1D4ED8] dark:hover:bg-[#3B82F6] dark:hover:text-white px-4 py-2 text-[13px] font-semibold text-[#FAFAFA] dark:text-[#0A0A0A] transition-colors whitespace-nowrap"
                  >
                    <span>View on GitHub</span>
                    <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </a>
                ) : (
                  <span
                    data-testid={`modal-private-badge-${selectedProject.id}`}
                    className="inline-flex items-center gap-1.5 min-h-[40px] rounded-lg border border-[#D4D2C8] dark:border-[#242429] bg-[#EAE9E3] dark:bg-[#141418] px-4 py-2 text-[13px] font-mono-code font-medium text-[#52524E] dark:text-[#96969F] whitespace-nowrap"
                  >
                    <Lock className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Private Repository</span>
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
