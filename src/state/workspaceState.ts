import { PORTFOLIO_DATA } from '../data/portfolio';

export type FocusTarget =
  | 'overview'
  | 'monitor'
  | 'laptop'
  | 'tablet'
  | 'phone'
  | 'notebook'
  | 'board'
  | 'poster'
  | 'shelf'
  | 'photoFrame'
  | 'cpu'
  | 'bin';

export type MonitorSection = 'about' | 'experience' | 'education' | 'journey';
export type PhoneAppId = 'email' | 'linkedin' | 'github' | 'portfolio' | null;
export type NotebookSpread = 'all' | 'left' | 'right';

export const POSTER_LIKES_STORAGE_KEY = 'saketh_workspace_poster_likes_v1';

export interface PersistedPosterLikes {
  likes: Record<string, number>;
  liked: Record<string, boolean>;
}

export function buildDefaultPosterLikes(): PersistedPosterLikes {
  const likes: Record<string, number> = {};
  const liked: Record<string, boolean> = {};
  for (const poster of PORTFOLIO_DATA.wallPosters) {
    likes[poster.id] = poster.defaultLikes;
    liked[poster.id] = false;
  }
  return { likes, liked };
}

export function loadPersistedPosterLikes(): PersistedPosterLikes {
  const fallback = buildDefaultPosterLikes();
  if (typeof window === 'undefined' || !window.localStorage) {
    return fallback;
  }
  try {
    const raw = window.localStorage.getItem(POSTER_LIKES_STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<PersistedPosterLikes>;
    for (const poster of PORTFOLIO_DATA.wallPosters) {
      const savedCount = parsed.likes?.[poster.id];
      const savedLiked = parsed.liked?.[poster.id];
      if (typeof savedCount === 'number' && Number.isFinite(savedCount) && savedCount >= 0) {
        fallback.likes[poster.id] = Math.round(savedCount);
      }
      if (typeof savedLiked === 'boolean') {
        fallback.liked[poster.id] = savedLiked;
      }
    }
    return fallback;
  } catch {
    return fallback;
  }
}

export function savePersistedPosterLikes(data: PersistedPosterLikes): void {
  if (typeof window === 'undefined' || !window.localStorage) return;
  try {
    window.localStorage.setItem(POSTER_LIKES_STORAGE_KEY, JSON.stringify(data));
  } catch {
    // Ignore quota/private mode errors
  }
}

export interface WorkspaceState {
  focusedTarget: FocusTarget;
  isLampOn: boolean;
  monitorSection: MonitorSection;
  activeProjectId: string | null;
  tabletActiveDocId: string | null;
  tabletResumePage: number;
  tabletResumeZoom: number;
  phoneApp: PhoneAppId;
  notebookSpread: NotebookSpread;
  selectedNoteId: string | null;
  selectedPosterId: string | null;
  posterLikes: Record<string, number>;
  likedPosterIds: Record<string, boolean>;
  companionIndex: number;
  companionVisible: boolean;
  cactusIndex: number;
  cactusVisible: boolean;
  audioPlaying: boolean;
  audioVolume: number;
  shareModalOpen: boolean;
  hudCollapsed: boolean;
  cameraResetNonce: number;
}

const _initialPosterLikes = buildDefaultPosterLikes();

export const INITIAL_WORKSPACE_STATE: WorkspaceState = {
  focusedTarget: 'overview',
  isLampOn: true,
  monitorSection: 'about',
  activeProjectId: null,
  tabletActiveDocId: null,
  tabletResumePage: 1,
  tabletResumeZoom: 1,
  phoneApp: null,
  notebookSpread: 'all',
  selectedNoteId: null,
  selectedPosterId: null,
  posterLikes: _initialPosterLikes.likes,
  likedPosterIds: _initialPosterLikes.liked,
  companionIndex: 0,
  companionVisible: false,
  cactusIndex: 0,
  cactusVisible: false,
  audioPlaying: false,
  audioVolume: 0.45,
  shareModalOpen: false,
  hudCollapsed: true,
  cameraResetNonce: 0,
};

export function createInitialWorkspaceState(): WorkspaceState {
  const hydrated = loadPersistedPosterLikes();
  return {
    ...INITIAL_WORKSPACE_STATE,
    posterLikes: hydrated.likes,
    likedPosterIds: hydrated.liked,
  };
}

export function focusWorkspaceTarget(
  state: WorkspaceState,
  target: FocusTarget,
  options?: { noteId?: string | null; posterId?: string | null },
): WorkspaceState {
  if (target === 'board') {
    return {
      ...state,
      focusedTarget: 'board',
      selectedNoteId: options?.noteId !== undefined ? options.noteId : state.selectedNoteId,
      selectedPosterId: null,
      notebookSpread: 'all',
    };
  }

  if (target === 'poster') {
    return {
      ...state,
      focusedTarget: 'poster',
      selectedNoteId: null,
      selectedPosterId:
        options?.posterId !== undefined
          ? options.posterId
          : state.selectedPosterId,
      notebookSpread: 'all',
    };
  }

  return {
    ...state,
    focusedTarget: target,
    selectedNoteId: null,
    selectedPosterId: null,
    notebookSpread: target === 'notebook' ? state.notebookSpread : 'all',
  };
}

export function cycleBoardNote(
  state: WorkspaceState,
  direction: 1 | -1,
): WorkspaceState {
  const notes = PORTFOLIO_DATA.achievements;
  if (notes.length === 0) return state;
  const currentIdx = notes.findIndex((n) => n.id === state.selectedNoteId);
  const nextIdx =
    currentIdx === -1
      ? direction === 1
        ? 0
        : notes.length - 1
      : (currentIdx + direction + notes.length) % notes.length;
  return {
    ...state,
    focusedTarget: 'board',
    selectedNoteId: notes[nextIdx].id,
    selectedPosterId: null,
    notebookSpread: 'all',
  };
}

export function cycleWallPoster(
  state: WorkspaceState,
  direction: 1 | -1,
): WorkspaceState {
  const posters = PORTFOLIO_DATA.wallPosters;
  if (posters.length === 0) return state;
  const currentIdx = posters.findIndex((p) => p.id === state.selectedPosterId);
  const nextIdx =
    currentIdx === -1
      ? direction === 1
        ? 0
        : posters.length - 1
      : (currentIdx + direction + posters.length) % posters.length;
  return {
    ...state,
    focusedTarget: 'poster',
    selectedPosterId: posters[nextIdx].id,
    selectedNoteId: null,
    notebookSpread: 'all',
  };
}

export function togglePosterLike(
  state: WorkspaceState,
  posterId: string,
): WorkspaceState {
  const poster = PORTFOLIO_DATA.wallPosters.find((p) => p.id === posterId);
  if (!poster) return state;
  const wasLiked = Boolean(state.likedPosterIds[posterId]);
  const curCount = state.posterLikes[posterId] ?? poster.defaultLikes;
  const nextLiked = !wasLiked;
  const nextCount = nextLiked ? curCount + 1 : Math.max(0, curCount - 1);

  const nextLikes = { ...state.posterLikes, [posterId]: nextCount };
  const nextLikedMap = { ...state.likedPosterIds, [posterId]: nextLiked };
  savePersistedPosterLikes({ likes: nextLikes, liked: nextLikedMap });

  return {
    ...state,
    posterLikes: nextLikes,
    likedPosterIds: nextLikedMap,
  };
}

export function exitToDeskOverview(state: WorkspaceState): WorkspaceState {
  return {
    ...state,
    focusedTarget: 'overview',
    selectedNoteId: null,
    selectedPosterId: null,
    notebookSpread: 'all',
    cameraResetNonce: state.cameraResetNonce + 1,
  };
}

export function resetWorkspaceCamera(state: WorkspaceState): WorkspaceState {
  return {
    ...state,
    focusedTarget: 'overview',
    selectedNoteId: null,
    selectedPosterId: null,
    notebookSpread: 'all',
    cameraResetNonce: state.cameraResetNonce + 1,
  };
}

export function setMonitorSection(
  state: WorkspaceState,
  section: MonitorSection,
): WorkspaceState {
  return {
    ...state,
    monitorSection: section,
  };
}

export function openLaptopProject(
  state: WorkspaceState,
  projectId: string,
): WorkspaceState {
  return {
    ...state,
    activeProjectId: projectId,
  };
}

export function returnToLaptopDesktop(state: WorkspaceState): WorkspaceState {
  return {
    ...state,
    activeProjectId: null,
  };
}

export function cycleLaptopProject(
  state: WorkspaceState,
  direction: 1 | -1,
): WorkspaceState {
  const projects = PORTFOLIO_DATA.projects;
  if (projects.length === 0) return state;
  const currentIdx = projects.findIndex((p) => p.id === state.activeProjectId);
  const baseIdx = currentIdx === -1 ? 0 : currentIdx;
  const nextIdx = (baseIdx + direction + projects.length) % projects.length;
  return {
    ...state,
    activeProjectId: projects[nextIdx].id,
  };
}

export function openTabletDocument(
  state: WorkspaceState,
  docId: string | null,
): WorkspaceState {
  return {
    ...state,
    tabletActiveDocId: docId,
    tabletResumePage: 1,
    tabletResumeZoom: 1,
  };
}

export function setTabletResumePage(
  state: WorkspaceState,
  page: number,
): WorkspaceState {
  const maxPage = 1;
  return {
    ...state,
    tabletResumePage: Math.max(1, Math.min(maxPage, page)),
  };
}

export function adjustTabletResumeZoom(
  state: WorkspaceState,
  nextZoom: number,
): WorkspaceState {
  const clamped = Math.round(Math.max(0.75, Math.min(1.5, nextZoom)) * 100) / 100;
  return {
    ...state,
    tabletResumeZoom: clamped,
  };
}

export function setPhoneApp(
  state: WorkspaceState,
  app: PhoneAppId,
): WorkspaceState {
  return {
    ...state,
    phoneApp: app,
  };
}

export function toggleDeskLamp(state: WorkspaceState): WorkspaceState {
  return {
    ...state,
    isLampOn: !state.isLampOn,
  };
}

export function toggleAudioPlayback(state: WorkspaceState): WorkspaceState {
  return {
    ...state,
    audioPlaying: !state.audioPlaying,
  };
}

export function setAudioVolume(
  state: WorkspaceState,
  volume: number,
): WorkspaceState {
  return {
    ...state,
    audioVolume: Math.max(0, Math.min(1, volume)),
  };
}

export function setShareModalOpen(
  state: WorkspaceState,
  open: boolean,
): WorkspaceState {
  return {
    ...state,
    shareModalOpen: open,
  };
}

export function triggerCompanionGreeting(state: WorkspaceState): WorkspaceState {
  const total = PORTFOLIO_DATA.companionMessages.length;
  return {
    ...state,
    companionVisible: true,
    cactusVisible: false,
    companionIndex: (state.companionIndex + 1) % total,
  };
}

export function triggerCactusNote(state: WorkspaceState): WorkspaceState {
  const total = PORTFOLIO_DATA.cactusMessages.length;
  return {
    ...state,
    cactusVisible: true,
    companionVisible: false,
    cactusIndex: state.cactusVisible ? (state.cactusIndex + 1) % total : 0,
  };
}
