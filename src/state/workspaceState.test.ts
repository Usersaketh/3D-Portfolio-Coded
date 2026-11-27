import test from 'node:test';
import assert from 'node:assert/strict';
import {
  INITIAL_WORKSPACE_STATE,
  focusWorkspaceTarget,
  exitToDeskOverview,
  resetWorkspaceCamera,
  setMonitorSection,
  openLaptopProject,
  returnToLaptopDesktop,
  cycleLaptopProject,
  openTabletDocument,
  setTabletResumePage,
  adjustTabletResumeZoom,
  setPhoneApp,
  toggleDeskLamp,
  toggleAudioPlayback,
  setAudioVolume,
  triggerCompanionGreeting,
  triggerBinEasterEgg,
  dismissBinEasterEgg,
} from './workspaceState';
import { PORTFOLIO_DATA } from '../data/portfolio';

test('monitor and laptop internal navigation remain scoped to active focused target', () => {
  let state = focusWorkspaceTarget(INITIAL_WORKSPACE_STATE, 'monitor');
  assert.equal(state.focusedTarget, 'monitor');
  state = setMonitorSection(state, 'journey');
  assert.equal(state.focusedTarget, 'monitor');
  assert.equal(state.monitorSection, 'journey');

  state = focusWorkspaceTarget(state, 'laptop');
  assert.equal(state.focusedTarget, 'laptop');

  state = openLaptopProject(state, 'resumegpt');
  assert.equal(state.activeProjectId, 'resumegpt');
  assert.equal(state.focusedTarget, 'laptop');

  state = cycleLaptopProject(state, 1);
  assert.equal(state.activeProjectId, 'worknix');
  assert.equal(state.focusedTarget, 'laptop');

  state = returnToLaptopDesktop(state);
  assert.equal(state.activeProjectId, null);
  assert.equal(state.focusedTarget, 'laptop');

  state = exitToDeskOverview(state);
  assert.equal(state.focusedTarget, 'overview');
});

test('tablet document viewer page, zoom, and back-to-files stay inside tablet focus', () => {
  let state = focusWorkspaceTarget(INITIAL_WORKSPACE_STATE, 'tablet');
  state = openTabletDocument(state, 'resume-pdf');
  assert.equal(state.focusedTarget, 'tablet');
  assert.equal(state.tabletActiveDocId, 'resume-pdf');
  assert.equal(state.tabletResumePage, 1);

  state = setTabletResumePage(state, 2);
  assert.equal(state.tabletResumePage, 2);
  state = setTabletResumePage(state, 99);
  assert.equal(state.tabletResumePage, 2);

  state = adjustTabletResumeZoom(state, 1.25);
  assert.equal(state.tabletResumeZoom, 1.25);
  state = adjustTabletResumeZoom(state, 5.0);
  assert.equal(state.tabletResumeZoom, 1.5);

  state = openTabletDocument(state, null);
  assert.equal(state.tabletActiveDocId, null);
  assert.equal(state.focusedTarget, 'tablet');
});

test('phone internal navigation and camera reset work cleanly', () => {
  let state = focusWorkspaceTarget(INITIAL_WORKSPACE_STATE, 'phone');
  state = setPhoneApp(state, 'github');
  assert.equal(state.focusedTarget, 'phone');
  assert.equal(state.phoneApp, 'github');

  state = setPhoneApp(state, null);
  assert.equal(state.focusedTarget, 'phone');
  assert.equal(state.phoneApp, null);

  const prevNonce = state.cameraResetNonce;
  state = resetWorkspaceCamera(state);
  assert.equal(state.focusedTarget, 'overview');
  assert.equal(state.selectedNoteId, null);
  assert.equal(state.cameraResetNonce, prevNonce + 1);
});

test('desk lamp and ambient audio toggle cleanly with clamped volume', () => {
  assert.equal(INITIAL_WORKSPACE_STATE.isLampOn, true);
  assert.equal(INITIAL_WORKSPACE_STATE.audioPlaying, false);

  const dark = toggleDeskLamp(INITIAL_WORKSPACE_STATE);
  assert.equal(dark.isLampOn, false);

  let audio = toggleAudioPlayback(dark);
  assert.equal(audio.audioPlaying, true);
  audio = setAudioVolume(audio, 1.8);
  assert.equal(audio.audioVolume, 1);
  audio = setAudioVolume(audio, -0.5);
  assert.equal(audio.audioVolume, 0);
});

test('companion cycles through varied greetings and fun facts', () => {
  let state = INITIAL_WORKSPACE_STATE;
  const total = PORTFOLIO_DATA.companionMessages.length;
  for (let i = 1; i <= total + 1; i++) {
    state = triggerCompanionGreeting(state);
    assert.equal(state.companionVisible, true);
    assert.equal(state.companionIndex, i % total);
  }
});

test('project cycling wraps smoothly across all verified projects', () => {
  let state = openLaptopProject(INITIAL_WORKSPACE_STATE, PORTFOLIO_DATA.projects[0].id);
  state = cycleLaptopProject(state, -1);
  assert.equal(
    state.activeProjectId,
    PORTFOLIO_DATA.projects[PORTFOLIO_DATA.projects.length - 1].id,
  );
});

test('recycle bin opens and cycles through easter eggs cleanly', () => {
  let state = triggerBinEasterEgg(INITIAL_WORKSPACE_STATE);
  assert.equal(state.binEasterEggOpen, true);
  assert.equal(state.binEasterEggIndex, 0);

  state = triggerBinEasterEgg(state);
  assert.equal(state.binEasterEggOpen, true);
  assert.equal(state.binEasterEggIndex, 1);

  state = dismissBinEasterEgg(state);
  assert.equal(state.binEasterEggOpen, false);
});
