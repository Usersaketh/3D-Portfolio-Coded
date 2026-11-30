import { PORTFOLIO_DATA } from '../data/portfolio';

export type FocusTarget =
  | 'overview'
  | 'monitor'
  | 'laptop'
  | 'tablet'
  | 'phone'
  | 'notebook'
  | 'board'
  | 'cpu'
  | 'bin';

export type MonitorSection = 'about' | 'experience' | 'education' | 'journey';
export type PhoneAppId = 'email' | 'linkedin' | 'github' | 'portfolio' | null;
export type NotebookSpread = 'all' | 'left' | 'right';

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

export function focusWorkspaceTarget(
  state: WorkspaceState,
  target: FocusTarget,
  options?: { noteId?: string | null },
): WorkspaceState {
  if (target !== 'board') {
    return {
      ...state,
      focusedTarget: target,
      selectedNoteId: null,
      notebookSpread: target === 'notebook' ? state.notebookSpread : 'all',
    };
  }

  return {
    ...state,
    focusedTarget: 'board',
    selectedNoteId: options?.noteId !== undefined ? options.noteId : state.selectedNoteId,
    notebookSpread: 'all',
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
    notebookSpread: 'all',
  };
}

export function exitToDeskOverview(state: WorkspaceState): WorkspaceState {
  return {
    ...state,
    focusedTarget: 'overview',
    selectedNoteId: null,
    notebookSpread: 'all',
    cameraResetNonce: state.cameraResetNonce + 1,
  };
}

export function resetWorkspaceCamera(state: WorkspaceState): WorkspaceState {
  return {
    ...state,
    focusedTarget: 'overview',
    selectedNoteId: null,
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
