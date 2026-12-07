import React, { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { AmbientAudioController } from './audio/ambientAudio';
import { LoadingScreen } from './components/LoadingScreen';
import { MonitorScreen } from './components/screens/MonitorScreen';
import { LaptopScreen } from './components/screens/LaptopScreen';
import { PhoneScreen } from './components/screens/PhoneScreen';
import { TabletScreen } from './components/screens/TabletScreen';
import { ShareModal } from './components/ShareModal';
import { WorkspaceHUD } from './components/WorkspaceHUD';
import {
  WorkspaceEngine,
  type CompanionScreenPos,
  type HoverPayload,
  type SelectObjectMeta,
} from './scene/WorkspaceEngine';
import type { InteractiveKind } from './scene/types';
import { PORTFOLIO_DATA } from './data/portfolio';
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
  toggleDeskLamp,
  togglePosterLike,
  triggerCactusNote,
  triggerCompanionGreeting,
  type FocusTarget,
  type MonitorSection,
  type PhoneAppId,
  type WorkspaceState,
} from './state/workspaceState';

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

function shouldSkipLoadingScreen(): boolean {
  if (typeof window === 'undefined') return false;
  return new URLSearchParams(window.location.search).get('autostart') === '1';
}

export default function App() {
  const skipBoot = shouldSkipLoadingScreen();
  const [loadingDone, setLoadingDone] = useState<boolean>(skipBoot);
  const [introReady, setIntroReady] = useState<boolean>(skipBoot);
  const [state, setState] = useState<WorkspaceState>(createInitialWorkspaceState);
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
  const [screensReady, setScreensReady] = useState(false);

  const webglMountRef = useRef<HTMLDivElement | null>(null);
  const cssMountRef = useRef<HTMLDivElement | null>(null);
  const engineRef = useRef<WorkspaceEngine | null>(null);
  const audioRef = useRef<AmbientAudioController | null>(null);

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

  useEffect(() => {
    const root = document.documentElement;
    if (state.isLampOn) {
      root.classList.remove('dark');
    } else {
      root.classList.add('dark');
    }
    document.body.dataset.theme = state.isLampOn ? 'light' : 'dark';
    document.body.dataset.focus = state.focusedTarget;
  }, [state.isLampOn, state.focusedTarget]);

  useEffect(() => {
    const ctrl = new AmbientAudioController();
    audioRef.current = ctrl;
    return () => {
      ctrl.dispose();
      audioRef.current = null;
    };
  }, []);

  useEffect(() => {
    engineRef.current?.setAudioPlaying(state.audioPlaying);
    void audioRef.current?.setPlaying(state.audioPlaying, state.audioVolume);
  }, [state.audioPlaying, state.audioVolume]);

  const handleSelect3DObject = useCallback(
    (kind: InteractiveKind, meta?: SelectObjectMeta) => {
      if (kind === 'lamp') {
        setState((prev) => toggleDeskLamp(prev));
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
      },
      {
        skipIntro: skipBoot,
        initialPosterLikes: initialPosterLikesRef.current,
      },
    );
    engineRef.current = engine;
    setScreensReady(true);

    return () => {
      engine.dispose();
      engineRef.current = null;
    };
  }, [skipBoot]);

  useEffect(() => {
    if (screensReady) {
      engineRef.current?.requestRender();
    }
  }, [screensReady]);

  const handleLoadingBeginTransition = useCallback(() => {
    engineRef.current?.startIntroReveal();
    window.setTimeout(() => {
      setIntroReady(true);
    }, 160);
  }, []);

  const handleLoadingComplete = useCallback(() => {
    setLoadingDone(true);
  }, []);

  useEffect(() => {
    engineRef.current?.focusTarget(
      state.focusedTarget,
      state.selectedNoteId,
      state.selectedPosterId,
    );
  }, [state.focusedTarget, state.selectedNoteId, state.selectedPosterId]);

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
    if (state.cameraResetNonce > 0) {
      engineRef.current?.resetCamera();
    }
  }, [state.cameraResetNonce]);

  useEffect(() => {
    engineRef.current?.setLampOn(state.isLampOn);
  }, [state.isLampOn]);

  useEffect(() => {
    engineRef.current?.setSelectedNote(state.selectedNoteId);
  }, [state.selectedNoteId]);

  useEffect(() => {
    engineRef.current?.setNotebookSpread(state.notebookSpread);
  }, [state.notebookSpread]);

  useEffect(() => {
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
  }, [state.focusedTarget]);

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
    setState((prev) => toggleDeskLamp(prev));
  }, []);

  const handleToggleAudio = useCallback(() => {
    setState((prev) => toggleAudioPlayback(prev));
  }, []);

  const handleChangeAudioVolume = useCallback((volume: number) => {
    setState((prev) => setAudioVolume(prev, volume));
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

  const isDark = !state.isLampOn;

  return (
    <main
      className={`relative w-screen h-screen overflow-hidden ${
        isDark ? 'bg-[#20282B]' : 'bg-[#F2ECE2]'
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
            onSelectSection={(sec: MonitorSection) =>
              setState((prev) => setMonitorSection(prev, sec))
            }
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
            onOpenProject={(id) =>
              setState((prev) => openLaptopProject(prev, id))
            }
            onReturnDesktop={() =>
              setState((prev) => returnToLaptopDesktop(prev))
            }
            onCycleProject={(dir) =>
              setState((prev) => cycleLaptopProject(prev, dir))
            }
            onFocusWorkspace={handleFocusTarget}
            onTriggerCompanion={() => {
              setState((prev) => triggerCompanionGreeting(prev));
              engineRef.current?.triggerCompanionWave();
            }}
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
            onOpenDoc={(docId) =>
              setState((prev) => openTabletDocument(prev, docId))
            }
            onSetResumePage={(page) =>
              setState((prev) => setTabletResumePage(prev, page))
            }
            onAdjustZoom={(nextZoom) =>
              setState((prev) => adjustTabletResumeZoom(prev, nextZoom))
            }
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
            onSelectApp={(app: PhoneAppId) =>
              setState((prev) => setPhoneApp(prev, app))
            }
          />,
          screenElsRef.current.phoneEl,
        )}

      <WorkspaceHUD
        state={state}
        introReady={introReady}
        hover={hover}
        companionPos={companionPos}
        cactusPos={cactusPos}
        onFocusTarget={handleFocusTarget}
        onExitFocus={handleExitFocus}
        onResetCamera={handleResetCamera}
        onToggleLamp={handleToggleLamp}
        onToggleAudio={handleToggleAudio}
        onChangeAudioVolume={handleChangeAudioVolume}
        onOpenShareModal={() => setState((prev) => setShareModalOpen(prev, true))}
        onToggleHud={handleToggleHud}
        onSelectNote={handleSelectNote}
        onCycleNote={handleCycleNote}
        onSelectPoster={handleSelectPoster}
        onCyclePoster={handleCyclePoster}
        onTogglePosterLike={handleTogglePosterLike}
        onDismissCompanion={handleDismissCompanion}
        onDismissCactus={handleDismissCactus}
      />

      <ShareModal
        open={state.shareModalOpen}
        isDark={isDark}
        onClose={() => setState((prev) => setShareModalOpen(prev, false))}
      />

      {!loadingDone && (
        <LoadingScreen
          onBeginTransition={handleLoadingBeginTransition}
          onComplete={handleLoadingComplete}
        />
      )}
    </main>
  );
}
