import React, { useState } from 'react';
import { ArrowUpRight, ChevronDown, ExternalLink, FileText } from 'lucide-react';
import { PORTFOLIO_DATA } from '../../data/portfolio';
import { resolveDocumentFileMeta } from '../../data/workspaceFiles';
import { DOCUMENT_PDF_URLS } from './classicUtils';
import { useSectionReveal } from './useSectionReveal';

const INITIAL_MOBILE_MILESTONES = 2;

export const ClassicExperience: React.FC = () => {
  const exp = PORTFOLIO_DATA.experience[0];
  const [showAllMilestones, setShowAllMilestones] = useState(false);
  const { ref: sectionRef, revealed } = useSectionReveal<HTMLElement>();

  const milestones = PORTFOLIO_DATA.about.journeyTimeline;
  const primaryMilestones = milestones.slice(0, INITIAL_MOBILE_MILESTONES);
  const extraMilestones = milestones.slice(INITIAL_MOBILE_MILESTONES);
  const hasExtraMilestones = extraMilestones.length > 0;

  return (
    <section
      ref={sectionRef}
      id="experience"
      data-revealed={revealed ? 'true' : 'false'}
      className="reveal-group border-t border-[#DCDAD1] dark:border-[#1E1E24] max-w-[1360px] mx-auto px-5 sm:px-8 lg:px-10 py-14 sm:py-20"
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12">
        <div className="lg:col-span-5 reveal-item">
          <p className="text-[12px] font-mono-code font-semibold uppercase tracking-[0.14em] text-[#1D4ED8] dark:text-[#3B82F6]">
            Experience
          </p>
          <h2 className="font-display text-[clamp(1.8rem,2.8vw,2.4rem)] font-extrabold tracking-[-0.03em] leading-[1.08] text-[#0A0A0A] dark:text-[#FAFAFA] mt-2.5">
            Delivery &amp; Journey
          </h2>
          <p className="text-[15px] sm:text-base text-[#52524E] dark:text-[#A1A1AA] mt-2.5 max-w-[38ch]">
            Startup MVP execution paired with continuous independent product and AI systems builds.
          </p>

          {/* Primary Startup Experience */}
          <article className="mt-7 rounded-xl border border-[#DBD9D0] dark:border-[#222227] bg-white dark:bg-[#0E0E11] p-5 sm:p-6 transition-colors duration-200">
            <div className="text-[12px] font-mono-code tabular-nums text-[#646460] dark:text-[#96969F]">
              {exp.duration}
            </div>
            <h3 className="font-display text-xl font-bold text-[#0A0A0A] dark:text-[#FAFAFA] mt-1">
              {exp.company}
            </h3>
            <p className="text-[14px] font-semibold text-[#1D4ED8] dark:text-[#3B82F6] mt-0.5">
              {exp.role}
            </p>
            <p className="text-[14.5px] sm:text-[15px] leading-relaxed text-[#52524E] dark:text-[#A1A1AA] mt-3">
              {exp.description}
            </p>
            <ul className="mt-4 space-y-2 text-[14px] text-[#3F3F3B] dark:text-[#C4C4CC]">
              {exp.highlights.map((item) => (
                <li key={item} className="flex items-start gap-2">
                  <span
                    aria-hidden="true"
                    className="text-[#1D4ED8] dark:text-[#3B82F6]"
                  >
                    –
                  </span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
            <p className="mt-4 pt-3 border-t border-[#E6E4DC] dark:border-[#1E1E24] text-[12px] font-mono-code text-[#646460] dark:text-[#96969F]">
              {exp.tech.join(' · ')}
            </p>
          </article>
        </div>

        <div className="lg:col-span-7 reveal-item reveal-delay-1">
          <h3 className="font-display text-base sm:text-lg font-bold text-[#0A0A0A] dark:text-[#FAFAFA] pb-3 border-b border-[#DCDAD1] dark:border-[#1E1E24]">
            Engineering Milestones
          </h3>

          <div
            data-testid="engineering-milestones-list"
            className="divide-y divide-[#DCDAD1] dark:divide-[#1E1E24]"
          >
            {primaryMilestones.map((milestone) => (
              <div
                key={`${milestone.period}-${milestone.title}`}
                data-testid="milestone-item"
                className="py-5 grid grid-cols-1 sm:grid-cols-12 gap-2 sm:gap-5 items-baseline"
              >
                <div className="sm:col-span-4 text-[12.5px] font-mono-code tabular-nums text-[#646460] dark:text-[#96969F]">
                  {milestone.period}
                </div>
                <div className="sm:col-span-8">
                  <h4 className="font-display text-[17px] font-bold text-[#0A0A0A] dark:text-[#FAFAFA]">
                    {milestone.title}
                  </h4>
                  <div className="text-[13.5px] font-medium text-[#646460] dark:text-[#96969F] mt-0.5">
                    {milestone.place}
                  </div>
                  <p className="text-[14.5px] sm:text-[15px] leading-relaxed text-[#52524E] dark:text-[#A1A1AA] mt-2">
                    {milestone.detail}
                  </p>
                </div>
              </div>
            ))}
          </div>

          {hasExtraMilestones && (
            <>
              <div
                id="engineering-milestones-extra"
                data-testid="engineering-milestones-extra"
                data-expanded={showAllMilestones ? 'true' : 'false'}
                className={`grid transition-[grid-template-rows,opacity] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] md:grid-rows-[1fr] md:opacity-100 ${
                  showAllMilestones
                    ? 'grid-rows-[1fr] opacity-100'
                    : 'grid-rows-[0fr] opacity-0 pointer-events-none md:pointer-events-auto'
                }`}
              >
                <div className="overflow-hidden">
                  <div className="divide-y divide-[#DCDAD1] dark:divide-[#1E1E24] border-t border-[#DCDAD1] dark:border-[#1E1E24]">
                    {extraMilestones.map((milestone) => (
                      <div
                        key={`${milestone.period}-${milestone.title}`}
                        data-testid="milestone-item"
                        className="py-5 grid grid-cols-1 sm:grid-cols-12 gap-2 sm:gap-5 items-baseline"
                      >
                        <div className="sm:col-span-4 text-[12.5px] font-mono-code tabular-nums text-[#646460] dark:text-[#96969F]">
                          {milestone.period}
                        </div>
                        <div className="sm:col-span-8">
                          <h4 className="font-display text-[17px] font-bold text-[#0A0A0A] dark:text-[#FAFAFA]">
                            {milestone.title}
                          </h4>
                          <div className="text-[13.5px] font-medium text-[#646460] dark:text-[#96969F] mt-0.5">
                            {milestone.place}
                          </div>
                          <p className="text-[14.5px] sm:text-[15px] leading-relaxed text-[#52524E] dark:text-[#A1A1AA] mt-2">
                            {milestone.detail}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="md:hidden mt-1 pt-3 border-t border-[#DCDAD1] dark:border-[#1E1E24]">
                <button
                  type="button"
                  data-testid="toggle-milestones-btn"
                  aria-expanded={showAllMilestones}
                  aria-controls="engineering-milestones-extra"
                  onClick={() => setShowAllMilestones((v) => !v)}
                  className="inline-flex items-center gap-2 min-h-[40px] py-1 text-[13.5px] font-semibold text-[#1D4ED8] dark:text-[#3B82F6] hover:text-[#0A0A0A] dark:hover:text-[#FAFAFA] active:scale-[0.985] transition-[color,transform] duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#2563EB]"
                >
                  <span>{showAllMilestones ? 'Show less' : 'Show all milestones'}</span>
                  <ChevronDown
                    className={`w-4 h-4 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                      showAllMilestones ? 'rotate-180' : 'rotate-0'
                    }`}
                    aria-hidden="true"
                  />
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </section>
  );
};

export const ClassicAchievements: React.FC = () => {
  const proofDocs = PORTFOLIO_DATA.documents.filter((d) => d.id !== 'resume-pdf');
  const { ref: sectionRef, revealed } = useSectionReveal<HTMLElement>();

  return (
    <section
      ref={sectionRef}
      id="achievements"
      data-revealed={revealed ? 'true' : 'false'}
      className="reveal-group border-t border-[#DCDAD1] dark:border-[#1E1E24] bg-[#ECEBE5]/60 dark:bg-[#0A0A0D] transition-colors duration-200"
    >
      <div className="max-w-[1360px] mx-auto px-5 sm:px-8 lg:px-10 py-14 sm:py-20">
        <div className="mb-9 sm:mb-10 reveal-item">
          <p className="text-[12px] font-mono-code font-semibold uppercase tracking-[0.14em] text-[#1D4ED8] dark:text-[#3B82F6]">
            Achievements
          </p>
          <h2 className="font-display text-[clamp(1.8rem,2.8vw,2.4rem)] font-extrabold tracking-[-0.03em] leading-[1.08] text-[#0A0A0A] dark:text-[#FAFAFA] mt-2.5">
            Recognition &amp; Credentials
          </h2>
          <p className="text-[15px] sm:text-base text-[#52524E] dark:text-[#A1A1AA] mt-2">
            Competitive wins, security recognition, peer-reviewed research, and shipped consumer products.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 reveal-item reveal-delay-1">
          {PORTFOLIO_DATA.achievements.map((item) => (
            <article
              key={item.id}
              className="rounded-xl border border-[#DBD9D0] dark:border-[#222227] bg-white dark:bg-[#0E0E11] p-5 sm:p-6 flex flex-col justify-between transition-[border-color,transform] duration-200 hover:border-[#0A0A0A]/35 dark:hover:border-zinc-500/70"
            >
              <div>
                <div className="flex items-center justify-between gap-2 text-[12px] font-mono-code tabular-nums text-[#646460] dark:text-[#96969F]">
                  <span>
                    {item.category} · {item.year}
                  </span>
                  {item.url && (
                    <a
                      href={item.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`Open ${item.title} in new tab`}
                      title={`Open ${item.title}`}
                      data-testid={`achievement-external-link-${item.id}`}
                      className="inline-flex items-center justify-center w-7 h-7 -mr-1.5 -my-1 rounded-md text-[#646460] dark:text-[#96969F] hover:text-[#1D4ED8] dark:hover:text-[#3B82F6] hover:bg-[#F4F3EF] dark:hover:bg-[#1A1A20] transition-colors shrink-0"
                    >
                      <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                    </a>
                  )}
                </div>
                <h3 className="font-display text-lg font-bold text-[#0A0A0A] dark:text-[#FAFAFA] mt-1.5">
                  {item.title}
                </h3>
                <p className="text-[14px] font-semibold text-[#1D4ED8] dark:text-[#3B82F6] mt-0.5">
                  {item.subtitle}
                </p>
                <p className="text-[14.5px] leading-relaxed text-[#52524E] dark:text-[#A1A1AA] mt-3">
                  {item.description}
                </p>
              </div>
            </article>
          ))}
        </div>

        {/* Flat Verified Documents Row (No nested box-in-box) */}
        <div className="mt-12 pt-8 border-t border-[#DCDAD1] dark:border-[#1E1E24] reveal-item reveal-delay-2">
          <h3 className="font-display text-base sm:text-lg font-bold text-[#0A0A0A] dark:text-[#FAFAFA] mb-5">
            Supporting Certificates &amp; Research Documents
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {proofDocs.map((doc) => {
              const docMeta = resolveDocumentFileMeta(
                doc,
                DOCUMENT_PDF_URLS[doc.id] ||
                  PORTFOLIO_DATA.workspaceMeta.resumePdfPath,
              );
              return (
                <a
                  key={doc.id}
                  href={docMeta.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group rounded-xl border border-[#DBD9D0] dark:border-[#222227] bg-white dark:bg-[#0E0E11] hover:border-[#0A0A0A] dark:hover:border-zinc-500 active:scale-[0.99] p-4 sm:p-5 transition-[border-color,transform] duration-150 flex flex-col justify-between min-h-[118px]"
                >
                  <div>
                    <div className="flex items-center justify-between text-[11.5px] font-mono-code tabular-nums text-[#646460] dark:text-[#96969F]">
                      <span>
                        {doc.kind} · {doc.updated}
                      </span>
                      <FileText
                        className="w-3.5 h-3.5 opacity-75 shrink-0"
                        aria-hidden="true"
                      />
                    </div>
                    <div className="font-display text-[15px] font-bold text-[#0A0A0A] dark:text-[#FAFAFA] mt-2 group-hover:text-[#1D4ED8] dark:group-hover:text-[#3B82F6] transition-colors">
                      {doc.label}
                    </div>
                  </div>
                  <div className="mt-3 inline-flex items-center gap-1 text-[12.5px] font-semibold text-[#1D4ED8] dark:text-[#3B82F6]">
                    <span>Open PDF ({docMeta.size})</span>
                    <ArrowUpRight
                      className="w-3.5 h-3.5 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                      aria-hidden="true"
                    />
                  </div>
                </a>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};

export const ClassicExperienceAchievements: React.FC = () => (
  <>
    <ClassicExperience />
    <ClassicAchievements />
  </>
);
