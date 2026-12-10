import React, { useState } from 'react';
import { ArrowUpRight, Check, Copy } from 'lucide-react';
import { PORTFOLIO_DATA } from '../../data/portfolio';
import {
  buildContactMailtoUrl,
  validateContactDraft,
  type ContactDraftInput,
} from './classicUtils';
import { useSectionReveal } from './useSectionReveal';

export interface ClassicContactFooterProps {
  isClassicOnly: boolean;
  onNavigateSection: (href: string) => void;
  onSwitchTo3D: () => void;
  onPrefetch3D: () => void;
}

export const ClassicContactFooter: React.FC<ClassicContactFooterProps> = ({
  isClassicOnly,
  onNavigateSection,
  onSwitchTo3D,
  onPrefetch3D,
}) => {
  const [copiedField, setCopiedField] = useState<'email' | 'phone' | null>(null);
  const [formState, setFormState] = useState<ContactDraftInput>({
    name: '',
    email: '',
    message: '',
  });
  const [errors, setErrors] = useState<
    Partial<Record<keyof ContactDraftInput, string>>
  >({});
  const [submittedNotice, setSubmittedNotice] = useState(false);
  const { ref: sectionRef, revealed } = useSectionReveal<HTMLElement>();

  const handleCopy = async (field: 'email' | 'phone', value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedField(field);
      window.setTimeout(() => setCopiedField(null), 2200);
    } catch {
      // Ignore if clipboard API unavailable
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const check = validateContactDraft(formState);
    if (!check.valid) {
      setErrors(check.errors);
      setSubmittedNotice(false);
      return;
    }
    setErrors({});
    setSubmittedNotice(true);
    const mailto = buildContactMailtoUrl(
      PORTFOLIO_DATA.personal.email,
      formState,
    );
    window.location.href = mailto;
  };

  return (
    <>
      {/* Contact Section */}
      <section
        ref={sectionRef}
        id="contact"
        data-revealed={revealed ? 'true' : 'false'}
        className="reveal-group border-t border-[#DCDAD1] dark:border-[#1E1E24] max-w-[1360px] mx-auto px-5 sm:px-8 lg:px-10 py-14 sm:py-20"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12">
          <div className="lg:col-span-5 flex flex-col justify-between reveal-item">
            <div>
              <p className="text-[12px] font-mono-code font-semibold uppercase tracking-[0.14em] text-[#1D4ED8] dark:text-[#3B82F6]">
                Contact
              </p>
              <h2 className="font-display text-[clamp(1.8rem,2.8vw,2.4rem)] font-extrabold tracking-[-0.03em] leading-[1.08] text-[#0A0A0A] dark:text-[#FAFAFA] mt-2.5">
                Let&rsquo;s Connect
              </h2>
              <p className="text-[15px] sm:text-base leading-[1.65] text-[#52524E] dark:text-[#A1A1AA] mt-3 max-w-[40ch]">
                {PORTFOLIO_DATA.header.availability}. Reach out for software engineering roles, AI systems collaboration, or technical conversations.
              </p>

              <div className="mt-7 space-y-3 border-t border-[#DCDAD1] dark:border-[#1E1E24] pt-6">
                <div className="flex flex-wrap sm:flex-nowrap items-center justify-between gap-3 py-1">
                  <div className="min-w-0">
                    <div className="text-[12.5px] text-[#646460] dark:text-[#96969F]">
                      Direct Email
                    </div>
                    <a
                      href={`mailto:${PORTFOLIO_DATA.personal.email}`}
                      className="text-[15px] font-semibold text-[#0A0A0A] dark:text-[#FAFAFA] hover:text-[#1D4ED8] dark:hover:text-[#3B82F6] transition-colors break-all"
                    >
                      {PORTFOLIO_DATA.personal.email}
                    </a>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      handleCopy('email', PORTFOLIO_DATA.personal.email)
                    }
                    className="inline-flex items-center gap-1.5 min-h-[40px] rounded-lg border border-[#D4D2C8] dark:border-[#242429] bg-white dark:bg-[#0E0E11] hover:border-[#0A0A0A] dark:hover:border-zinc-400 px-3 py-1.5 text-[12.5px] font-medium text-[#0A0A0A] dark:text-[#FAFAFA] transition-colors cursor-pointer shrink-0"
                  >
                    {copiedField === 'email' ? (
                      <>
                        <Check
                          className="w-3.5 h-3.5 text-[#1D4ED8] dark:text-[#3B82F6]"
                          aria-hidden="true"
                        />
                        <span>Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Copy Email</span>
                      </>
                    )}
                  </button>
                </div>

                <div className="flex flex-wrap sm:flex-nowrap items-center justify-between gap-3 py-1 border-t border-[#E6E4DC] dark:border-[#1E1E24] pt-3">
                  <div className="min-w-0">
                    <div className="text-[12.5px] text-[#646460] dark:text-[#96969F]">
                      Phone
                    </div>
                    <span className="text-[15px] font-mono-code tabular-nums font-medium text-[#0A0A0A] dark:text-[#FAFAFA]">
                      {PORTFOLIO_DATA.personal.phone}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      handleCopy('phone', PORTFOLIO_DATA.personal.phone)
                    }
                    className="inline-flex items-center gap-1.5 min-h-[40px] rounded-lg border border-[#D4D2C8] dark:border-[#242429] bg-white dark:bg-[#0E0E11] hover:border-[#0A0A0A] dark:hover:border-zinc-400 px-3 py-1.5 text-[12.5px] font-medium text-[#0A0A0A] dark:text-[#FAFAFA] transition-colors cursor-pointer shrink-0"
                  >
                    {copiedField === 'phone' ? (
                      <>
                        <Check
                          className="w-3.5 h-3.5 text-[#1D4ED8] dark:text-[#3B82F6]"
                          aria-hidden="true"
                        />
                        <span>Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Copy Phone</span>
                      </>
                    )}
                  </button>
                </div>

                <div className="border-t border-[#E6E4DC] dark:border-[#1E1E24] pt-3">
                  <div className="text-[12.5px] text-[#646460] dark:text-[#96969F]">
                    Location
                  </div>
                  <div className="text-[15px] font-medium text-[#0A0A0A] dark:text-[#FAFAFA] mt-0.5">
                    {PORTFOLIO_DATA.personal.location}
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-2 text-[14px] font-medium text-[#52524E] dark:text-[#A1A1AA]">
              {PORTFOLIO_DATA.socials.map((soc) => (
                <a
                  key={soc.id}
                  href={soc.url}
                  target={soc.id === 'email' ? undefined : '_blank'}
                  rel={soc.id === 'email' ? undefined : 'noopener noreferrer'}
                  className="inline-flex items-center gap-1 py-1 hover:text-[#0A0A0A] dark:hover:text-[#FAFAFA] underline-offset-4 hover:underline transition-colors"
                >
                  <span>{soc.name}</span>
                  <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                </a>
              ))}
            </div>
          </div>

          <div className="lg:col-span-7 reveal-item reveal-delay-1">
            <form
              onSubmit={handleSubmit}
              noValidate
              className="rounded-xl border border-[#DBD9D0] dark:border-[#222227] bg-white dark:bg-[#0E0E11] p-5 sm:p-8 space-y-5 transition-colors duration-200"
            >
              <div>
                <h3 className="font-display text-lg font-bold text-[#0A0A0A] dark:text-[#FAFAFA]">
                  Send a Direct Message
                </h3>
                <p className="text-[14px] text-[#52524E] dark:text-[#A1A1AA] mt-1 break-words">
                  Validates your message and opens a pre-addressed email draft to {PORTFOLIO_DATA.personal.email}.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="contact-name"
                    className="block text-[13.5px] font-semibold text-[#0A0A0A] dark:text-[#FAFAFA] mb-1.5"
                  >
                    Your Name
                  </label>
                  <input
                    id="contact-name"
                    type="text"
                    value={formState.name}
                    onChange={(e) => {
                      setFormState((s) => ({ ...s, name: e.target.value }));
                      if (errors.name)
                        setErrors((err) => ({ ...err, name: undefined }));
                    }}
                    placeholder="Alex Rivera"
                    className="w-full min-h-[44px] rounded-lg border border-[#D4D2C8] dark:border-[#242429] bg-[#F4F3EF] dark:bg-[#09090C] px-3.5 py-2.5 text-[14.5px] text-[#0A0A0A] dark:text-[#FAFAFA] placeholder:text-[#8E8D86] dark:placeholder:text-zinc-500 focus:border-[#1D4ED8] dark:focus:border-[#3B82F6] focus:outline-none transition-colors"
                  />
                  {errors.name && (
                    <p
                      className="text-[12.5px] text-[#B91C1C] dark:text-rose-400 mt-1"
                      role="alert"
                    >
                      {errors.name}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="contact-email"
                    className="block text-[13.5px] font-semibold text-[#0A0A0A] dark:text-[#FAFAFA] mb-1.5"
                  >
                    Email Address
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    value={formState.email}
                    onChange={(e) => {
                      setFormState((s) => ({ ...s, email: e.target.value }));
                      if (errors.email)
                        setErrors((err) => ({ ...err, email: undefined }));
                    }}
                    placeholder="alex@company.com"
                    className="w-full min-h-[44px] rounded-lg border border-[#D4D2C8] dark:border-[#242429] bg-[#F4F3EF] dark:bg-[#09090C] px-3.5 py-2.5 text-[14.5px] text-[#0A0A0A] dark:text-[#FAFAFA] placeholder:text-[#8E8D86] dark:placeholder:text-zinc-500 focus:border-[#1D4ED8] dark:focus:border-[#3B82F6] focus:outline-none transition-colors"
                  />
                  {errors.email && (
                    <p
                      className="text-[12.5px] text-[#B91C1C] dark:text-rose-400 mt-1"
                      role="alert"
                    >
                      {errors.email}
                    </p>
                  )}
                </div>
              </div>

              <div>
                <label
                  htmlFor="contact-message"
                  className="block text-[13.5px] font-semibold text-[#0A0A0A] dark:text-[#FAFAFA] mb-1.5"
                >
                  Message
                </label>
                <textarea
                  id="contact-message"
                  rows={4}
                  value={formState.message}
                  onChange={(e) => {
                    setFormState((s) => ({ ...s, message: e.target.value }));
                    if (errors.message) {
                      setErrors((err) => ({ ...err, message: undefined }));
                    }
                  }}
                  placeholder="Tell me about the role, architecture challenge, or project you'd like to discuss."
                  className="w-full rounded-lg border border-[#D4D2C8] dark:border-[#242429] bg-[#F4F3EF] dark:bg-[#09090C] px-3.5 py-2.5 text-[14.5px] text-[#0A0A0A] dark:text-[#FAFAFA] placeholder:text-[#8E8D86] dark:placeholder:text-zinc-500 focus:border-[#1D4ED8] dark:focus:border-[#3B82F6] focus:outline-none resize-y transition-colors"
                />
                {errors.message && (
                  <p
                    className="text-[12.5px] text-[#B91C1C] dark:text-rose-400 mt-1"
                    role="alert"
                  >
                    {errors.message}
                  </p>
                )}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
                <button
                  type="submit"
                  className="inline-flex items-center justify-center min-h-[44px] rounded-lg bg-[#0A0A0A] dark:bg-[#FAFAFA] hover:bg-[#1D4ED8] dark:hover:bg-[#3B82F6] dark:hover:text-white px-6 py-2.5 text-[13.5px] font-semibold text-[#FAFAFA] dark:text-[#0A0A0A] transition-colors duration-150 cursor-pointer whitespace-nowrap"
                >
                  Open Email Draft
                </button>

                {submittedNotice && (
                  <p
                    className="text-[13px] font-medium text-[#1D4ED8] dark:text-[#3B82F6]"
                    role="status"
                  >
                    Email client opened with your message ready to send.
                  </p>
                )}
              </div>
            </form>
          </div>
        </div>
      </section>

      {/* Quiet Editorial Footer */}
      <footer className="border-t border-[#DCDAD1] dark:border-[#1E1E24] bg-[#ECEBE5]/60 dark:bg-[#0A0A0D] transition-colors duration-200">
        <div className="max-w-[1360px] mx-auto px-5 sm:px-8 lg:px-10 py-9 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-[13.5px] text-[#52524E] dark:text-[#A1A1AA]">
          <div>
            © {new Date().getFullYear()} {PORTFOLIO_DATA.personal.name}. Built with precision.
          </div>

          <div className="flex flex-wrap items-center gap-6">
            {!isClassicOnly && (
              <button
                type="button"
                onClick={onSwitchTo3D}
                onMouseEnter={onPrefetch3D}
                onFocus={onPrefetch3D}
                className="hidden md:inline-flex items-center gap-1 py-1 font-medium text-[#1D4ED8] dark:text-[#3B82F6] hover:underline underline-offset-4 transition-colors cursor-pointer"
              >
                <span>Explore my 3D world</span>
                <span aria-hidden="true">↗</span>
              </button>
            )}
            <a
              href={PORTFOLIO_DATA.workspaceMeta.resumePdfPath}
              download={PORTFOLIO_DATA.workspaceMeta.resumePdfName}
              className="py-1 hover:text-[#0A0A0A] dark:hover:text-[#FAFAFA] underline-offset-4 hover:underline transition-colors"
            >
              Download Resume
            </a>
            <a
              href="#top"
              onClick={(e) => {
                e.preventDefault();
                onNavigateSection('#top');
              }}
              className="py-1 hover:text-[#0A0A0A] dark:hover:text-[#FAFAFA] underline-offset-4 hover:underline transition-colors"
            >
              Back to Top ↑
            </a>
          </div>
        </div>
      </footer>
    </>
  );
};
