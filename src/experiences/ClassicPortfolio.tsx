import React, { useState } from 'react';
import { ClassicAbout, ClassicSkills } from '../components/classic/ClassicAboutSkills';
import { ClassicContactFooter } from '../components/classic/ClassicContactFooter';
import {
  ClassicAchievements,
  ClassicExperience,
} from '../components/classic/ClassicExperienceAchievements';
import {
  ClassicDarkModePrompt,
  MobileDesktop3DOverlay,
} from '../components/classic/ClassicExperiencePrompts';
import { ClassicHeader } from '../components/classic/ClassicHeader';
import { ClassicHero } from '../components/classic/ClassicHero';
import { ClassicProjects } from '../components/classic/ClassicProjects';
import {
  DARK_MODE_PROMPT_DISMISSED_KEY,
  MOBILE_3D_NOTICE_DISMISSED_KEY,
  persistStorageFlag,
  readStorageFlag,
  shouldShowDarkModePrompt,
  shouldShowDesktop3DOverlay,
  type ClassicSectionId,
  type ClassicTheme,
} from '../components/classic/classicUtils';

export interface ClassicPortfolioProps {
  theme: ClassicTheme;
  activeSection: ClassicSectionId;
  isClassicOnly: boolean;
  isClassicActive: boolean;
  loadingDone: boolean;
  onToggleTheme: () => void;
  onEnableDarkMode: () => void;
  onSwitchTo3D: () => void;
  onPrefetch3D: () => void;
  onNavigateSection: (href: string) => void;
}

export const ClassicPortfolio: React.FC<ClassicPortfolioProps> = ({
  theme,
  activeSection,
  isClassicOnly,
  isClassicActive,
  loadingDone,
  onToggleTheme,
  onEnableDarkMode,
  onSwitchTo3D,
  onPrefetch3D,
  onNavigateSection,
}) => {
  const [darkPromptDismissed, setDarkPromptDismissed] = useState<boolean>(() =>
    readStorageFlag(DARK_MODE_PROMPT_DISMISSED_KEY),
  );
  const [mobileOverlayDismissed, setMobileOverlayDismissed] = useState<boolean>(
    () => readStorageFlag(MOBILE_3D_NOTICE_DISMISSED_KEY),
  );

  const handleDismissDarkPrompt = () => {
    setDarkPromptDismissed(true);
    persistStorageFlag(DARK_MODE_PROMPT_DISMISSED_KEY);
  };

  const handleAcceptDarkMode = () => {
    setDarkPromptDismissed(true);
    persistStorageFlag(DARK_MODE_PROMPT_DISMISSED_KEY);
    onEnableDarkMode();
  };

  const handleDismissMobileOverlay = () => {
    setMobileOverlayDismissed(true);
    persistStorageFlag(MOBILE_3D_NOTICE_DISMISSED_KEY);
  };

  const showDarkPrompt = shouldShowDarkModePrompt({
    isClassicOnly,
    isClassicActive,
    theme,
    dismissed: darkPromptDismissed,
  });

  const showMobile3DOverlay = shouldShowDesktop3DOverlay({
    isClassicOnly,
    isClassicActive,
    loadingDone,
    dismissed: mobileOverlayDismissed,
  });

  return (
    <div
      data-testid="classic-portfolio"
      className="min-h-full bg-[#F4F3EF] dark:bg-[#060608] text-[#0A0A0A] dark:text-[#FAFAFA] selection:bg-[#2563EB] selection:text-white transition-colors duration-200"
    >
      <ClassicHeader
        theme={theme}
        activeSection={activeSection}
        onToggleTheme={onToggleTheme}
        onNavigateSection={onNavigateSection}
      />

      {/* Canonical Section Order: Home -> About -> Experience -> Skills -> Projects -> Achievements -> Contact */}
      <main>
        <ClassicHero
          isClassicOnly={isClassicOnly}
          onNavigateSection={onNavigateSection}
          onSwitchTo3D={onSwitchTo3D}
          onPrefetch3D={onPrefetch3D}
        />
        <ClassicAbout />
        <ClassicExperience />
        <ClassicSkills />
        <ClassicProjects />
        <ClassicAchievements />
        <ClassicContactFooter
          isClassicOnly={isClassicOnly}
          onNavigateSection={onNavigateSection}
          onSwitchTo3D={onSwitchTo3D}
          onPrefetch3D={onPrefetch3D}
        />
      </main>

      <ClassicDarkModePrompt
        open={showDarkPrompt}
        onEnableDarkMode={handleAcceptDarkMode}
        onDismiss={handleDismissDarkPrompt}
      />

      <MobileDesktop3DOverlay
        open={showMobile3DOverlay}
        onDismiss={handleDismissMobileOverlay}
      />
    </div>
  );
};
