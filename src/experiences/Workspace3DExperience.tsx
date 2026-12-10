import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { AmbientAudioController } from '../audio/ambientAudio';
import type { ClassicTheme } from '../components/classic/classicUtils';
import { MonitorScreen } from '../components/screens/MonitorScreen';
import { LaptopScreen } from '../components/screens/LaptopScreen';
import { PhoneScreen } from '../components/screens/PhoneScreen';
import { TabletScreen } from '../components/screens/TabletScreen';
import { ShareModal } from '../components/ShareModal';
import { WorkspaceHUD } from '../components/WorkspaceHUD';
import {
  WorkspaceEngine,
  type CompanionScreenPos,
  type HoverPayload,
  type SelectObjectMeta,
} from '../scene/WorkspaceEngine';
import type { InteractiveKind } from '../scene/types';
import { PORTFOLIO_DATA } from '../data/portfolio';
import {
  adjustTabletResumeZoom,
  createInitialWorkspaceState,
  cycleBoardNote,
  cycleLaptopProject,
  cycleWallPoster,
  exitToDeskOverview,
  focusWorkspaceTarget,
  openLaptopProject,
  openTabletDocument,
  resetWorkspaceCamera,
  returnToLaptopDesktop,
  setAudioVolume,
  setMonitorSection,
  setPhoneApp,
  setShareModalOpen,
  setTabletResumePage,
  toggleAudioPlayback,
  togglePosterLike,
  triggerCactusNote,
  triggerCompanionGreeting,
  type FocusTarget,
  type MonitorSection,
  type PhoneAppId,
  type WorkspaceState,
} from '../state/workspaceState';

function createScreenElement(
  width: number,
  height: number,
  borderRadius = '8px',
): HTMLDivElement {
  const el = document.createElement('div');
  el.style.width = `${width}px`;
  el.style.height = `${height}px`;
  el.style.overflow = 'hidden';
  el.style.backfaceVisibility = 'hidden';
  el.style.borderRadius = borderRadius;
  return el;
}

export interface Workspace3DExperienceProps {
  theme: ClassicTheme;
  onToggleTheme: () => void;
  isActive?: boolean;
  isVisualActive?: boolean;
  introReady?: boolean;
  skipLoadingOverlay?: boolean;
  onReady?: () => void;
  onSwitchToClassic: () => void;
}

export default function Workspace3DExperience({
  theme,
  onToggleTheme,
  isActive = true,
  isVisualActive = isActive,
  introReady = true,
  skipLoadingOverlay = false,
  onReady,
  onSwitchToClassic,
}: Workspace3DExperienceProps) {
  const [state, setState] = useState<WorkspaceState>(() => ({
    ...createInitialWorkspaceState(),
    isLampOn: theme === 'light',
  }));
  const initialPosterLikesRef = useRef({
    likes: state.posterLikes,
    liked: state.likedPosterIds,
  });
  const [hover, setHover] = useState<HoverPayload | null>(null);
  const [companionPos, setCompanionPos] = useState<CompanionScreenPos>({
    x: 0,
    y: 0,
    visible: false,
  });
  const [cactusPos, setCactusPos] = useState<CompanionScreenPos>({
    x: 0,
    y: 0,
    visible: false,
  });
  const [binPos, setBinPos] = useState<CompanionScreenPos>({
    x: 0,
    y: 0,
    visible: false,
  });
  const [screensReady, setScreensReady] = useState(false);

  const webglMountRef = useRef<HTMLDivElement | null>(null);
  const cssMountRef = useRef<HTMLDivElement | null>(null);
  const engineRef = useRef<WorkspaceEngine | null>(null);
  const audioRef = useRef<AmbientAudioController | null>(null);
  const sceneReadyFiredRef = useRef(false);
  const appliedFocusRef = useRef<{
    target: FocusTarget;
    noteId: string | null;
    posterId: string | null;
  }>({
    target: state.focusedTarget,
    noteId: state.selectedNoteId,
    posterId: state.selectedPosterId,
  });

  const onReadyRef = useRef(onReady);
  onReadyRef.current = onReady;
  const onToggleThemeRef = useRef(onToggleTheme);
  onToggleThemeRef.current = onToggleTheme;
  const isVisualActiveRef = useRef(isVisualActive);
  isVisualActiveRef.current = isVisualActive;
  const initialThemeRef = useRef(theme);

  const screenElsRef = useRef<{
    monitorEl: HTMLDivElement;
    laptopEl: HTMLDivElement;
    tabletEl: HTMLDivElement;
    phoneEl: HTMLDivElement;
  } | null>(null);

  if (!screenElsRef.current && typeof document !== 'undefined') {
    screenElsRef.current = {
      monitorEl: createScreenElement(1800, 820, '8px'),
      laptopEl: createScreenElement(1272, 792, '24px'),
      tabletEl: createScreenElement(1280, 800, '24px'),
      phoneEl: createScreenElement(560, 1168, '56px'),
    };
  }

  // Keep workspace focus attribute updated when 3D view is active (theme `.dark` is owned by App.tsx)
  useEffect(() => {
    if (!isActive) return;
    document.body.dataset.focus = state.focusedTarget;
  }, [isActive, state.focusedTarget]);

  // Bidirectional sync: unified theme prop drives 3D desk lamp & screen light/dark state
  useEffect(() => {
    const nextLampOn = theme === 'light';
    setState((prev) =>
      prev.isLampOn === nextLampOn ? prev : { ...prev, isLampOn: nextLampOn },
    );
    engineRef.current?.setLampOn(nextLampOn);
  }, [theme]);

  useEffect(() => {
    const ctrl = new AmbientAudioController();
    audioRef.current = ctrl;
    return () => {
      ctrl.dispose();
      audioRef.current = null;
    };
  }, []);

  // Keep WebGL running during transitions (`isVisualActive`) and pause cleanly once Classic settles
  useEffect(() => {
    const engine = engineRef.current;
    if (!engine) return;
    if (isVisualActive) {
      engine.setPaused(false);
    } else {
      if (sceneReadyFiredRef.current) {
        engine.setPaused(true);
      }
      setHover(null);
    }
  }, [isVisualActive]);

  useEffect(() => {
    engineRef.current?.setAudioPlaying(isActive && state.audioPlaying);
    void audioRef.current?.setPlaying(
      isActive && state.audioPlaying,
      state.audioVolume,
    );
  }, [isActive, state.audioPlaying, state.audioVolume]);

  const handleSelect3DObject = useCallback(
    (kind: InteractiveKind, meta?: SelectObjectMeta) => {
      if (kind === 'lamp') {
        onToggleThemeRef.current();
        return;
      }
      if (kind === 'headphones') {
        setState((prev) => toggleAudioPlayback(prev));
        return;
      }
      if (kind === 'companion') {
        setState((prev) => triggerCompanionGreeting(prev));
        engineRef.current?.triggerCompanionWave();
        return;
      }
      if (kind === 'cactus') {
        setState((prev) => triggerCactusNote(prev));
        engineRef.current?.triggerCactusBounce();
        return;
      }
      if (kind === 'mug') {
        engineRef.current?.triggerCoffeeSip();
        return;
      }
      if (kind === 'note') {
        setState((prev) =>
          focusWorkspaceTarget(prev, 'board', { noteId: meta?.noteId ?? null }),
        );
        return;
      }
      if (kind === 'poster') {
        setState((prev) => {
          const targetId = meta?.posterId ?? null;
          if (!targetId) {
            return focusWorkspaceTarget(prev, 'poster', { posterId: null });
          }
          if (
            prev.focusedTarget === 'poster' &&
            prev.selectedPosterId === targetId
          ) {
            return togglePosterLike(prev, targetId);
          }
          return focusWorkspaceTarget(prev, 'poster', { posterId: targetId });
        });
        return;
      }
      if (kind === 'photoFrame') {
        setState((prev) => focusWorkspaceTarget(prev, 'photoFrame'));
        return;
      }
      setState((prev) => focusWorkspaceTarget(prev, kind));
    },
    [],
  );

  const selectCallbackRef = useRef(handleSelect3DObject);
  selectCallbackRef.current = handleSelect3DObject;
  const initialSkipBootRef = useRef(skipLoadingOverlay || introReady);

  useEffect(() => {
    const webglEl = webglMountRef.current;
    const cssEl = cssMountRef.current;
    const screenEls = screenElsRef.current;
    if (!webglEl || !cssEl || !screenEls) return;

    const engine = new WorkspaceEngine(
      webglEl,
      cssEl,
      screenEls,
      {
        onSelectObject: (kind, meta) => selectCallbackRef.current(kind, meta),
        onHoverChange: (payload) => setHover(payload),
        onCompanionScreenPos: (pos) => setCompanionPos(pos),
        onCactusScreenPos: (pos) => setCactusPos(pos),
        onBinScreenPos: (pos) => setBinPos(pos),
        onSceneReady: () => {
          sceneReadyFiredRef.current = true;
          if (!isVisualActiveRef.current) {
            engine.setPaused(true);
          }
          onReadyRef.current?.();
        },
      },
      {
        skipIntro: initialSkipBootRef.current,
        initialTheme: initialThemeRef.current,
        initialPosterLikes: initialPosterLikesRef.current,
      },
    );
    engineRef.current = engine;
    setScreensReady(true);

    return () => {
      engine.dispose();
      engineRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (screensReady && isVisualActive) {
      engineRef.current?.requestRender();
    }
  }, [screensReady, isVisualActive]);

  useEffect(() => {
    if (introReady) {
      engineRef.current?.startIntroReveal();
    }
  }, [introReady]);

  useEffect(() => {
    engineRef.current?.setBubbleTracking(state.companionVisible, state.cactusVisible);
  }, [state.companionVisible, state.cactusVisible]);

  // Only invoke focusTarget when target selection actually changes — never reset camera on Classic -> 3D return
  useEffect(() => {
    if (!isActive) return;
    const prev = appliedFocusRef.current;
    if (
      prev.target === state.focusedTarget &&
      prev.noteId === state.selectedNoteId &&
      prev.posterId === state.selectedPosterId
    ) {
      return;
    }
    appliedFocusRef.current = {
      target: state.focusedTarget,
      noteId: state.selectedNoteId,
      posterId: state.selectedPosterId,
    };
    engineRef.current?.focusTarget(
      state.focusedTarget,
      state.selectedNoteId,
      state.selectedPosterId,
    );
  }, [isActive, state.focusedTarget, state.selectedNoteId, state.selectedPosterId]);

  useEffect(() => {
    const engine = engineRef.current;
    if (!engine) return;
    PORTFOLIO_DATA.wallPosters.forEach((poster) => {
      const likes = state.posterLikes[poster.id] ?? poster.defaultLikes;
      const liked = Boolean(state.likedPosterIds[poster.id]);
      engine.updatePosterVisual(poster.id, likes, liked);
    });
  }, [state.posterLikes, state.likedPosterIds]);

  useEffect(() => {
    if (state.cameraResetNonce > 0 && isActive) {
      engineRef.current?.resetCamera();
    }
  }, [state.cameraResetNonce, isActive]);

  useEffect(() => {
    engineRef.current?.setSelectedNote(state.selectedNoteId);
  }, [state.selectedNoteId]);

  useEffect(() => {
    engineRef.current?.setNotebookSpread(state.notebookSpread);
  }, [state.notebookSpread]);

  useEffect(() => {
    if (!isActive) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setState((prev) => {
          if (prev.shareModalOpen) return setShareModalOpen(prev, false);
          return exitToDeskOverview(prev);
        });
      } else if (
        (e.key === 'ArrowLeft' || e.key === 'ArrowRight') &&
        state.focusedTarget === 'board' &&
        !(
          e.target instanceof HTMLInputElement ||
          e.target instanceof HTMLTextAreaElement
        )
      ) {
        e.preventDefault();
        setState((prev) => cycleBoardNote(prev, e.key === 'ArrowRight' ? 1 : -1));
      } else if (
        (e.key === 'ArrowLeft' || e.key === 'ArrowRight') &&
        state.focusedTarget === 'poster' &&
        !(
          e.target instanceof HTMLInputElement ||
          e.target instanceof HTMLTextAreaElement
        )
      ) {
        e.preventDefault();
        setState((prev) => cycleWallPoster(prev, e.key === 'ArrowRight' ? 1 : -1));
      } else if (
        e.key.toLowerCase() === 'h' &&
        !(
          e.target instanceof HTMLInputElement ||
          e.target instanceof HTMLTextAreaElement
        )
      ) {
        setState((prev) => ({ ...prev, hudCollapsed: !prev.hudCollapsed }));
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isActive, state.focusedTarget]);

  const handleFocusTarget = useCallback((target: FocusTarget, projectId?: string) => {
    setHover(null);
    setState((prev) => {
      const next = focusWorkspaceTarget(prev, target);
      if (target === 'laptop' && projectId) {
        return openLaptopProject(next, projectId);
      }
      return next;
    });
  }, []);

  const handleExitFocus = useCallback(() => {
    setHover(null);
    setState((prev) => exitToDeskOverview(prev));
  }, []);

  const handleResetCamera = useCallback(() => {
    setHover(null);
    setState((prev) => resetWorkspaceCamera(prev));
  }, []);

  const handleToggleLamp = useCallback(() => {
    onToggleThemeRef.current();
  }, []);

  const handleToggleAudio = useCallback(() => {
    setState((prev) => toggleAudioPlayback(prev));
  }, []);

  const handleChangeAudioVolume = useCallback((volume: number) => {
    setState((prev) => setAudioVolume(prev, volume));
  }, []);

  const handleOpenShareModal = useCallback(() => {
    setState((prev) => setShareModalOpen(prev, true));
  }, []);

  const handleCloseShareModal = useCallback(() => {
    setState((prev) => setShareModalOpen(prev, false));
  }, []);

  const handleToggleHud = useCallback(() => {
    setState((prev) => ({ ...prev, hudCollapsed: !prev.hudCollapsed }));
  }, []);

  const handleSelectNote = useCallback((noteId: string | null) => {
    setState((prev) => ({ ...prev, selectedNoteId: noteId }));
  }, []);

  const handleCycleNote = useCallback((direction: 1 | -1) => {
    setState((prev) => cycleBoardNote(prev, direction));
  }, []);

  const handleSelectPoster = useCallback((posterId: string | null) => {
    setState((prev) => focusWorkspaceTarget(prev, 'poster', { posterId }));
  }, []);

  const handleCyclePoster = useCallback((direction: 1 | -1) => {
    setState((prev) => cycleWallPoster(prev, direction));
  }, []);

  const handleTogglePosterLike = useCallback((posterId: string) => {
    setState((prev) => togglePosterLike(prev, posterId));
  }, []);

  const handleDismissCompanion = useCallback(() => {
    setState((prev) => ({ ...prev, companionVisible: false }));
  }, []);

  const handleDismissCactus = useCallback(() => {
    setState((prev) => ({ ...prev, cactusVisible: false }));
  }, []);

  const handleSelectMonitorSection = useCallback((sec: MonitorSection) => {
    setState((prev) => setMonitorSection(prev, sec));
  }, []);

  const handleOpenProject = useCallback((id: string) => {
    setState((prev) => openLaptopProject(prev, id));
  }, []);

  const handleReturnDesktop = useCallback(() => {
    setState((prev) => returnToLaptopDesktop(prev));
  }, []);

  const handleCycleProject = useCallback((dir: 1 | -1) => {
    setState((prev) => cycleLaptopProject(prev, dir));
  }, []);

  const handleTriggerCompanion = useCallback(() => {
    setState((prev) => triggerCompanionGreeting(prev));
    engineRef.current?.triggerCompanionWave();
  }, []);

  const handleOpenTabletDoc = useCallback((docId: string | null) => {
    setState((prev) => openTabletDocument(prev, docId));
  }, []);

  const handleSetResumePage = useCallback((page: number) => {
    setState((prev) => setTabletResumePage(prev, page));
  }, []);

  const handleAdjustZoom = useCallback((nextZoom: number) => {
    setState((prev) => adjustTabletResumeZoom(prev, nextZoom));
  }, []);

  const handleSelectPhoneApp = useCallback((app: PhoneAppId) => {
    setState((prev) => setPhoneApp(prev, app));
  }, []);

  const hudState = useMemo(
    () => ({
      ...state,
      isLampOn: theme === 'light',
    }),
    [state, theme],
  );

  const isDark = theme === 'dark';

  return (
    <main
      aria-hidden={!isActive}
      className={`relative w-screen h-screen overflow-hidden ${
        isDark ? 'bg-[#10151E]' : 'bg-[#F2ECE2]'
      }`}
    >
      <div
        ref={cssMountRef}
        data-testid="workspace-css3d"
        className="absolute inset-0 z-0 w-full h-full pointer-events-none"
      />

      <div
        ref={webglMountRef}
        data-testid="workspace-webgl"
        className="absolute inset-0 z-10 w-full h-full"
      />

      {screensReady &&
        screenElsRef.current &&
        createPortal(
          <MonitorScreen
            activeSection={state.monitorSection}
            isDark={isDark}
            onSelectSection={handleSelectMonitorSection}
            onFocusWorkspace={handleFocusTarget}
          />,
          screenElsRef.current.monitorEl,
        )}

      {screensReady &&
        screenElsRef.current &&
        createPortal(
          <LaptopScreen
            activeProjectId={state.activeProjectId}
            isDark={isDark}
            audioPlaying={state.audioPlaying}
            audioVolume={state.audioVolume}
            onOpenProject={handleOpenProject}
            onReturnDesktop={handleReturnDesktop}
            onCycleProject={handleCycleProject}
            onFocusWorkspace={handleFocusTarget}
            onTriggerCompanion={handleTriggerCompanion}
            onToggleLamp={handleToggleLamp}
            onToggleAudio={handleToggleAudio}
            onChangeAudioVolume={handleChangeAudioVolume}
          />,
          screenElsRef.current.laptopEl,
        )}

      {screensReady &&
        screenElsRef.current &&
        createPortal(
          <TabletScreen
            activeDocId={state.tabletActiveDocId}
            resumePage={state.tabletResumePage}
            resumeZoom={state.tabletResumeZoom}
            isDark={isDark}
            onOpenDoc={handleOpenTabletDoc}
            onSetResumePage={handleSetResumePage}
            onAdjustZoom={handleAdjustZoom}
            onFocusWorkspace={handleFocusTarget}
          />,
          screenElsRef.current.tabletEl,
        )}

      {screensReady &&
        screenElsRef.current &&
        createPortal(
          <PhoneScreen
            activeApp={state.phoneApp}
            isDark={isDark}
            onSelectApp={handleSelectPhoneApp}
          />,
          screenElsRef.current.phoneEl,
        )}

      <WorkspaceHUD
        state={hudState}
        introReady={introReady}
        hover={hover}
        companionPos={companionPos}
        cactusPos={cactusPos}
        binPos={binPos}
        onFocusTarget={handleFocusTarget}
        onExitFocus={handleExitFocus}
        onResetCamera={handleResetCamera}
        onToggleLamp={handleToggleLamp}
        onToggleAudio={handleToggleAudio}
        onChangeAudioVolume={handleChangeAudioVolume}
        onOpenShareModal={handleOpenShareModal}
        onToggleHud={handleToggleHud}
        onSelectNote={handleSelectNote}
        onCycleNote={handleCycleNote}
        onSelectPoster={handleSelectPoster}
        onCyclePoster={handleCyclePoster}
        onTogglePosterLike={handleTogglePosterLike}
        onDismissCompanion={handleDismissCompanion}
        onDismissCactus={handleDismissCactus}
        onSwitchToClassic={onSwitchToClassic}
      />

      <ShareModal
        open={state.shareModalOpen}
        isDark={isDark}
        onClose={handleCloseShareModal}
      />
    </main>
  );
}
