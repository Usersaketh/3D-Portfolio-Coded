import React from 'react';
import { ArrowUpRight, Download, Github, Linkedin, Mail } from 'lucide-react';
import { PORTFOLIO_DATA } from '../../data/portfolio';

export interface ClassicHeroProps {
  isClassicOnly: boolean;
  onNavigateSection: (href: string) => void;
  onSwitchTo3D: () => void;
  onPrefetch3D: () => void;
}

export const ClassicHero: React.FC<ClassicHeroProps> = ({
  isClassicOnly,
  onNavigateSection,
  onSwitchTo3D,
  onPrefetch3D,
}) => {
  const edu = PORTFOLIO_DATA.education[0];

  const profileFacts = [
    { label: 'Focus', value: PORTFOLIO_DATA.personal.primaryFocus },
    { label: 'Education', value: `B.Tech AI & ML · ${edu.cgpa} CGPA` },
    { label: 'Location', value: PORTFOLIO_DATA.personal.location },
    { label: 'Availability', value: PORTFOLIO_DATA.header.availability },
  ];

  const mobileFacts = [
    { label: 'Focus', value: 'Full-Stack · AI Systems' },
    { label: 'Education', value: `B.Tech AI & ML · ${edu.cgpa}` },
    { label: 'Location', value: 'Khammam, Telangana' },
    { label: 'Status', value: 'Open to SWE & AI Roles' },
  ];

  return (
    <section
      id="top"
      data-testid="classic-hero-section"
      className="max-w-[1360px] mx-auto px-5 sm:px-8 lg:px-10 min-h-[calc(100dvh-57px)] py-6 sm:py-9 lg:pt-10 lg:pb-24 xl:pt-14 xl:pb-24 flex flex-col justify-center"
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 md:gap-8 lg:gap-12 items-center">
        {/* Primary Typographic Column */}
        <div className="min-w-0 lg:col-span-7 lg:pr-10 xl:pr-12 lg:border-r lg:border-[#DCDAD1] dark:lg:border-[#1E1E24]">
          <h1 className="font-display text-[clamp(2.3rem,10vw,3.15rem)] md:text-[clamp(3.25rem,7.2vw,4.35rem)] lg:text-[clamp(3.2rem,5.4vw,5.3rem)] font-extrabold tracking-[-0.038em] leading-[0.98] text-[#0A0A0A] dark:text-[#FAFAFA]">
            <span className="block">Hey, I&rsquo;m</span>
            <span className="block whitespace-nowrap mt-1">
              {PORTFOLIO_DATA.personal.shortName}
            </span>
          </h1>

          <p className="font-display text-[clamp(1.15rem,4.5vw,1.4rem)] md:text-[clamp(1.35rem,2.4vw,1.65rem)] font-bold tracking-[-0.02em] text-[#52524E] dark:text-[#A1A1AA] mt-3.5 sm:mt-4 md:mt-5">
            {PORTFOLIO_DATA.personal.title}
          </p>

          <p className="text-[14.5px] sm:text-[15.5px] md:text-[16.5px] leading-[1.6] text-[#40403C] dark:text-[#B4B4BC] max-w-[48ch] mt-3">
            {PORTFOLIO_DATA.personal.tagline}
          </p>

          {/* Clean Action Bar */}
          <div className="mt-6 sm:mt-7 lg:mt-8 flex flex-wrap items-center gap-2.5 sm:gap-3">
            <a
              href="#projects"
              onClick={(e) => {
                e.preventDefault();
                onNavigateSection('#projects');
              }}
              className="inline-flex items-center justify-center gap-2 min-h-[44px] rounded-lg bg-[#0A0A0A] dark:bg-[#FAFAFA] hover:bg-[#2563EB] dark:hover:bg-[#3B82F6] dark:hover:text-white active:scale-[0.985] px-4 sm:px-5 py-2.5 text-[13.5px] font-semibold text-[#FAFAFA] dark:text-[#0A0A0A] transition-[background-color,color,transform] duration-150 whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB]"
            >
              <span>View projects</span>
              <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
            </a>

            <a
              href={PORTFOLIO_DATA.workspaceMeta.resumePdfPath}
              download={PORTFOLIO_DATA.workspaceMeta.resumePdfName}
              className="inline-flex items-center justify-center gap-2 min-h-[44px] rounded-lg border border-[#D4D2C8] dark:border-[#242429] bg-white dark:bg-[#0E0E11] hover:border-[#0A0A0A] dark:hover:border-zinc-500 active:scale-[0.985] px-4 py-2.5 text-[13.5px] font-semibold text-[#0A0A0A] dark:text-[#FAFAFA] transition-[border-color,transform] duration-150 whitespace-nowrap"
            >
              <Download className="w-4 h-4 opacity-75" aria-hidden="true" />
              <span>Resume</span>
            </a>

            <div className="flex items-center gap-2">
              <a
                href={PORTFOLIO_DATA.personal.github}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="GitHub profile"
                className="inline-flex w-[44px] h-[44px] items-center justify-center rounded-lg border border-[#D4D2C8] dark:border-[#242429] bg-white dark:bg-[#0E0E11] hover:border-[#0A0A0A] dark:hover:border-zinc-500 active:scale-[0.97] text-[#40403C] dark:text-[#C8C8D0] transition-[border-color,transform] duration-150 shrink-0"
              >
                <Github className="w-4 h-4" aria-hidden="true" />
              </a>

              <a
                href={PORTFOLIO_DATA.personal.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="LinkedIn profile"
                className="inline-flex w-[44px] h-[44px] items-center justify-center rounded-lg border border-[#D4D2C8] dark:border-[#242429] bg-white dark:bg-[#0E0E11] hover:border-[#0A0A0A] dark:hover:border-zinc-500 active:scale-[0.97] text-[#40403C] dark:text-[#C8C8D0] transition-[border-color,transform] duration-150 shrink-0"
              >
                <Linkedin className="w-4 h-4" aria-hidden="true" />
              </a>

              <a
                href={`mailto:${PORTFOLIO_DATA.personal.email}`}
                aria-label="Email Pranay Saketh"
                className="inline-flex w-[44px] h-[44px] items-center justify-center rounded-lg border border-[#D4D2C8] dark:border-[#242429] bg-white dark:bg-[#0E0E11] hover:border-[#0A0A0A] dark:hover:border-zinc-500 active:scale-[0.97] text-[#40403C] dark:text-[#C8C8D0] transition-[border-color,transform] duration-150 shrink-0"
              >
                <Mail className="w-4 h-4" aria-hidden="true" />
              </a>
            </div>
          </div>

          {/* Mobile-only compact editorial summary strip so full-viewport Home feels composed without vertical bloat */}
          <dl className="md:hidden mt-6 pt-5 border-t border-[#DCDAD1] dark:border-[#1E1E24] grid grid-cols-2 gap-x-4 gap-y-3">
            {mobileFacts.map((fact) => (
              <div key={fact.label} className="min-w-0">
                <dt className="font-mono-code text-[10.5px] uppercase tracking-[0.08em] text-[#646460] dark:text-[#8E8E98]">
                  {fact.label}
                </dt>
                <dd className="text-[12.5px] font-medium leading-snug text-[#181816] dark:text-[#E4E4E7] mt-0.5">
                  {fact.value}
                </dd>
              </div>
            ))}
          </dl>
        </div>

        {/* Tablet (stacked 2-col band) & Desktop (right column) Complementary Focus Index */}
        <div
          data-testid="hero-complementary-index"
          className="hidden md:grid md:grid-cols-12 md:gap-8 md:pt-7 md:border-t md:border-[#DCDAD1] dark:md:border-[#1E1E24] lg:flex lg:col-span-5 lg:flex-col lg:justify-center lg:pt-0 lg:border-t-0 lg:gap-0 min-w-0"
        >
          <div className="md:col-span-5 lg:col-span-12">
            <p className="text-[12px] font-mono-code font-semibold uppercase tracking-[0.14em] text-[#1D4ED8] dark:text-[#3B82F6]">
              Current Focus
            </p>

            <h2 className="font-display text-[clamp(1.35rem,2.4vw,1.95rem)] font-extrabold tracking-[-0.025em] leading-[1.15] text-[#0A0A0A] dark:text-[#FAFAFA] mt-2.5 text-balance">
              Intelligent systems, clean APIs, refined product interfaces.
            </h2>
          </div>

          <dl className="md:col-span-7 lg:col-span-12 md:mt-0 lg:mt-6 divide-y divide-[#DCDAD1] dark:divide-[#1E1E24] border-t border-b border-[#DCDAD1] dark:border-[#1E1E24]">
            {profileFacts.map((fact) => (
              <div
                key={fact.label}
                className="py-2.5 lg:py-3 flex items-baseline justify-between gap-4 text-[13.5px] lg:text-[14px]"
              >
                <dt className="font-mono-code text-[11.5px] lg:text-[12px] uppercase tracking-[0.06em] text-[#646460] dark:text-[#8E8E98] shrink-0">
                  {fact.label}
                </dt>
                <dd className="font-medium text-right text-[#181816] dark:text-[#E4E4E7]">
                  {fact.value}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </div>

      {/* Desktop-Only Intentional Long-Form Experience Switcher (never rendered on mobile/tablet) */}
      {!isClassicOnly && (
        <div className="hidden lg:block mt-7 xl:mt-10 pt-4 border-t border-[#DCDAD1] dark:border-[#1E1E24]">
          <button
            type="button"
            data-testid="classic-to-3d-switcher"
            onClick={onSwitchTo3D}
            onMouseEnter={onPrefetch3D}
            onFocus={onPrefetch3D}
            className="group w-full flex items-center justify-between gap-6 rounded-xl border border-[#DBD9D0] dark:border-[#222227] bg-white/85 dark:bg-[#0E0E11] hover:border-[#0A0A0A] dark:hover:border-zinc-400 px-5 py-3.5 text-left transition-colors duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB]"
          >
            <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1 min-w-0">
              <span className="font-mono-code text-[11.5px] font-semibold uppercase tracking-[0.12em] text-[#1D4ED8] dark:text-[#3B82F6] shrink-0">
                Getting bored with the usual?
              </span>
              <span className="text-[14.5px] text-[#40403C] dark:text-[#B4B4BC]">
                There&rsquo;s another side of my workspace.
              </span>
            </div>

            <span className="inline-flex items-center gap-1.5 rounded-lg bg-[#0A0A0A] dark:bg-[#FAFAFA] group-hover:bg-[#1D4ED8] dark:group-hover:bg-[#3B82F6] dark:group-hover:text-white px-4 py-2 text-[13px] font-semibold text-[#FAFAFA] dark:text-[#0A0A0A] transition-colors whitespace-nowrap shrink-0">
              <span>Explore my 3D world</span>
              <span
                aria-hidden="true"
                className="transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
              >
                ↗
              </span>
            </span>
          </button>
        </div>
      )}
    </section>
  );
};
