import React from 'react';
import { PORTFOLIO_DATA } from '../../data/portfolio';
import { useSectionReveal } from './useSectionReveal';

export const ClassicAbout: React.FC = () => {
  const edu = PORTFOLIO_DATA.education[0];
  const { ref: sectionRef, revealed } = useSectionReveal<HTMLElement>();

  return (
    <section
      ref={sectionRef}
      id="about"
      data-revealed={revealed ? 'true' : 'false'}
      className="reveal-group border-t border-[#DCDAD1] dark:border-[#1E1E24] max-w-[1360px] mx-auto px-5 sm:px-8 lg:px-10 py-14 sm:py-20"
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12">
        <div className="lg:col-span-4 reveal-item">
          <p className="text-[12px] font-mono-code font-semibold uppercase tracking-[0.14em] text-[#1D4ED8] dark:text-[#3B82F6]">
            About
          </p>
          <h2 className="font-display text-[clamp(1.8rem,2.8vw,2.4rem)] font-extrabold tracking-[-0.03em] leading-[1.08] text-[#0A0A0A] dark:text-[#FAFAFA] mt-2.5">
            Philosophy &amp; Foundations
          </h2>
          <p className="text-[15px] sm:text-base leading-[1.65] text-[#52524E] dark:text-[#A1A1AA] mt-3 max-w-[36ch]">
            Grounded backend engineering, practical AI workflows, and thoughtful user interfaces.
          </p>

          <div className="mt-7 border-t border-b border-[#DCDAD1] dark:border-[#1E1E24] py-5">
            <p className="font-display text-[17.5px] font-semibold leading-snug text-[#0A0A0A] dark:text-[#FAFAFA]">
              {PORTFOLIO_DATA.about.mindset}
            </p>
          </div>
        </div>

        <div className="lg:col-span-8 space-y-9 reveal-item reveal-delay-1">
          {/* Primary Lead Element: Education */}
          <div
            data-testid="about-education-lead"
            className="rounded-xl border border-[#DBD9D0] dark:border-[#222227] bg-white dark:bg-[#0E0E11] p-5 sm:p-7 transition-colors duration-200"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 text-[12px] font-mono-code tabular-nums text-[#646460] dark:text-[#96969F]">
              <span className="font-semibold uppercase tracking-[0.1em] text-[#1D4ED8] dark:text-[#3B82F6]">
                Education · {edu.duration}
              </span>
              <span className="font-semibold text-[#0A0A0A] dark:text-[#FAFAFA]">
                CGPA {edu.cgpa}
              </span>
            </div>

            <h3 className="font-display text-lg sm:text-xl font-bold tracking-[-0.02em] text-[#0A0A0A] dark:text-[#FAFAFA] mt-2.5">
              {edu.degree} — {edu.specialization}
            </h3>

            <p className="text-[15px] font-medium text-[#40403C] dark:text-[#C4C4CC] mt-1">
              {edu.institution}
            </p>

            <p className="text-[14.5px] sm:text-[15px] leading-[1.65] text-[#52524E] dark:text-[#A1A1AA] mt-4 pt-3.5 border-t border-[#E6E4DC] dark:border-[#1E1E24]">
              {PORTFOLIO_DATA.about.courseworkSummary}
            </p>
          </div>

          {/* Background & Engineering Approach */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div>
              <h3 className="font-display text-base sm:text-lg font-bold text-[#0A0A0A] dark:text-[#FAFAFA]">
                Background
              </h3>
              <p className="text-[15px] sm:text-base leading-[1.7] text-[#52524E] dark:text-[#A1A1AA] mt-2.5">
                {PORTFOLIO_DATA.about.story}
              </p>
            </div>
            <div>
              <h3 className="font-display text-base sm:text-lg font-bold text-[#0A0A0A] dark:text-[#FAFAFA]">
                Engineering Approach
              </h3>
              <p className="text-[15px] sm:text-base leading-[1.7] text-[#52524E] dark:text-[#A1A1AA] mt-2.5">
                {PORTFOLIO_DATA.about.philosophy}
              </p>
            </div>
          </div>

          {/* Focus Strip (Unboxed Hairline List) */}
          <div className="border-t border-[#DCDAD1] dark:border-[#1E1E24] pt-7">
            <h3 className="font-display text-base sm:text-lg font-bold text-[#0A0A0A] dark:text-[#FAFAFA]">
              What I Enjoy Building
            </h3>
            <ul className="mt-3 divide-y divide-[#DCDAD1] dark:divide-[#1E1E24] border-b border-[#DCDAD1] dark:border-[#1E1E24] text-[15px] text-[#2A2A27] dark:text-[#D4D4D8]">
              {PORTFOLIO_DATA.about.enjoysBuilding.map((item) => (
                <li key={item} className="py-3">
                  {item}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
};

export const ClassicSkills: React.FC = () => {
  const leftSkills = PORTFOLIO_DATA.skills.filter((g) => g.page === 'left');
  const rightSkills = PORTFOLIO_DATA.skills.filter((g) => g.page === 'right');
  const { ref: sectionRef, revealed } = useSectionReveal<HTMLElement>();

  return (
    <section
      ref={sectionRef}
      id="skills"
      data-revealed={revealed ? 'true' : 'false'}
      className="reveal-group border-t border-[#DCDAD1] dark:border-[#1E1E24] bg-[#ECEBE5]/60 dark:bg-[#0A0A0D] transition-colors duration-200"
    >
      <div className="max-w-[1360px] mx-auto px-5 sm:px-8 lg:px-10 py-14 sm:py-20">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-9 sm:mb-10 reveal-item">
          <div>
            <p className="text-[12px] font-mono-code font-semibold uppercase tracking-[0.14em] text-[#1D4ED8] dark:text-[#3B82F6]">
              Capabilities
            </p>
            <h2 className="font-display text-[clamp(1.8rem,2.8vw,2.4rem)] font-extrabold tracking-[-0.03em] leading-[1.08] text-[#0A0A0A] dark:text-[#FAFAFA] mt-2.5">
              Technical Stack &amp; Foundations
            </h2>
            <p className="text-[15px] sm:text-base text-[#52524E] dark:text-[#A1A1AA] mt-2">
              Core languages, production frameworks, AI orchestration, and computer science fundamentals.
            </p>
          </div>
          <p className="text-[12.5px] font-mono-code text-[#646460] dark:text-[#96969F]">
            {PORTFOLIO_DATA.about.interests.join(' · ')}
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 sm:gap-8 reveal-item reveal-delay-1">
          {[
            {
              heading: PORTFOLIO_DATA.workspaceMeta.notebookLeftHeader,
              groups: leftSkills,
            },
            {
              heading: PORTFOLIO_DATA.workspaceMeta.notebookRightHeader,
              groups: rightSkills,
            },
          ].map((col) => (
            <div
              key={col.heading}
              className="rounded-xl border border-[#DBD9D0] dark:border-[#222227] bg-white dark:bg-[#0E0E11] p-5 sm:p-7 transition-colors duration-200"
            >
              <h3 className="font-display text-[17px] font-bold text-[#0A0A0A] dark:text-[#FAFAFA] pb-4 border-b border-[#E6E4DC] dark:border-[#1E1E24]">
                {col.heading}
              </h3>
              <div className="divide-y divide-[#E6E4DC] dark:divide-[#1E1E24]">
                {col.groups.map((group) => (
                  <div
                    key={group.id}
                    className="py-4 first:pt-5 last:pb-1 grid grid-cols-1 sm:grid-cols-12 gap-1.5 sm:gap-4 items-baseline"
                  >
                    <div className="sm:col-span-5 text-[14.5px] font-semibold text-[#0A0A0A] dark:text-[#FAFAFA]">
                      {group.title}
                    </div>
                    <div className="sm:col-span-7 text-[14.5px] leading-relaxed text-[#52524E] dark:text-[#A1A1AA]">
                      {group.items.join(' · ')}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export const ClassicAboutSkills: React.FC = () => (
  <>
    <ClassicAbout />
    <ClassicSkills />
  </>
);
