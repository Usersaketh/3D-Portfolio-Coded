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
  cycleBoardNote,
  cycleWallPoster,
  toggleDeskLamp,
  toggleAudioPlayback,
  setAudioVolume,
  triggerCompanionGreeting,
  triggerCactusNote,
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
  assert.equal(state.tabletResumePage, 1);
  state = setTabletResumePage(state, 99);
  assert.equal(state.tabletResumePage, 1);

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

test('cpu, bin, and board sticky note focus targets preserve clean state', () => {
  let state = focusWorkspaceTarget(INITIAL_WORKSPACE_STATE, 'cpu');
  assert.equal(state.focusedTarget, 'cpu');
  assert.equal(state.selectedNoteId, null);

  state = focusWorkspaceTarget(state, 'bin');
  assert.equal(state.focusedTarget, 'bin');

  state = focusWorkspaceTarget(state, 'board', { noteId: PORTFOLIO_DATA.achievements[0].id });
  assert.equal(state.focusedTarget, 'board');
  assert.equal(state.selectedNoteId, PORTFOLIO_DATA.achievements[0].id);

  state = exitToDeskOverview(state);
  assert.equal(state.focusedTarget, 'overview');
  assert.equal(state.selectedNoteId, null);
});

test('board sticky note traversal wraps cleanly forward and backward across all notes', () => {
  const total = PORTFOLIO_DATA.achievements.length;
  let state = focusWorkspaceTarget(INITIAL_WORKSPACE_STATE, 'board');
  assert.equal(state.selectedNoteId, null);

  state = cycleBoardNote(state, 1);
  assert.equal(state.selectedNoteId, PORTFOLIO_DATA.achievements[0].id);

  state = cycleBoardNote(state, -1);
  assert.equal(state.selectedNoteId, PORTFOLIO_DATA.achievements[total - 1].id);

  state = cycleBoardNote(state, 1);
  assert.equal(state.selectedNoteId, PORTFOLIO_DATA.achievements[0].id);
});

test('cactus cycles through laid-back personality notes', () => {
  let state = triggerCompanionGreeting(INITIAL_WORKSPACE_STATE);
  assert.equal(state.companionVisible, true);

  state = triggerCactusNote(state);
  assert.equal(state.cactusVisible, true);
  assert.equal(state.companionVisible, false);
  assert.equal(state.cactusIndex, 0);

  state = triggerCactusNote(state);
  assert.equal(state.cactusIndex, 1);
});

test('wall poster gallery-first focus, independent poster selection, cycling, and photoFrame focus behave cleanly', () => {
  const posters = PORTFOLIO_DATA.wallPosters;
  assert.equal(posters.length, 6);
  for (const poster of posters) {
    assert.ok(
      /^\/assets\/images\/poster-\d+\.(jpg|jpeg)$/i.test(poster.imageUrl),
      `Expected updated poster asset for ${poster.id}, got ${poster.imageUrl}`,
    );
  }

  let state = focusWorkspaceTarget(INITIAL_WORKSPACE_STATE, 'photoFrame');
  assert.equal(state.focusedTarget, 'photoFrame');
  assert.equal(state.selectedPosterId, null);

  // Clicking the wall poster gallery from overview frames all 6 posters first (selectedPosterId === null)
  state = focusWorkspaceTarget(state, 'poster');
  assert.equal(state.focusedTarget, 'poster');
  assert.equal(state.selectedPosterId, null);

  // Clicking an individual poster zooms onto that independent poster
  state = focusWorkspaceTarget(state, 'poster', { posterId: posters[0].id });
  assert.equal(state.focusedTarget, 'poster');
  assert.equal(state.selectedPosterId, posters[0].id);

  state = cycleWallPoster(state, -1);
  assert.equal(state.focusedTarget, 'poster');
  assert.equal(state.selectedPosterId, posters[posters.length - 1].id);

  state = cycleWallPoster(state, 1);
  assert.equal(state.selectedPosterId, posters[0].id);

  state = focusWorkspaceTarget(state, 'poster', { posterId: null });
  assert.equal(state.selectedPosterId, null);

  state = exitToDeskOverview(state);
  assert.equal(state.focusedTarget, 'overview');
  assert.equal(state.selectedPosterId, null);
});

test('project visibility and Nanogram external achievement URL follow portfolio constraints', () => {
  const friday = PORTFOLIO_DATA.projects.find((p) => p.id === 'friday');
  assert.ok(friday, 'F.R.I.D.A.Y project must exist');
  assert.equal(friday.visibility, 'private');
  assert.equal(friday.github, '');

  const publicProjects = PORTFOLIO_DATA.projects.filter((p) => p.id !== 'friday');
  assert.equal(publicProjects.length, 7);
  for (const project of publicProjects) {
    assert.equal(project.visibility, 'public');
    assert.ok(project.github.startsWith('https://github.com/'), `Expected GitHub URL for ${project.id}`);
  }

  const nanogram = PORTFOLIO_DATA.achievements.find((a) => a.id === 'nanogram-game');
  assert.ok(nanogram, 'Nanogram achievement must exist');
  assert.equal(
    nanogram.url,
    'https://nanogram.app/game/9ae73a1b-8d13-495f-a5d7-f8fd7ef30daa?via=ALU6SY',
  );
});

test('interactive shelf focus target and curated 7-book library configuration behave cleanly', () => {
  let state = focusWorkspaceTarget(INITIAL_WORKSPACE_STATE, 'shelf');
  assert.equal(state.focusedTarget, 'shelf');

  assert.equal(PORTFOLIO_DATA.collectibles.deskModelUrl, '/models/baby_yoda_grogu.glb');
  assert.equal(PORTFOLIO_DATA.shelfBooks.length, 7);
  const bookIds = PORTFOLIO_DATA.shelfBooks.map((b) => b.id);
  assert.deepEqual(bookIds, [
    'harry-potter',
    'death-note',
    'encyclopedia',
    'subconscious-mind',
    'art-of-manipulation',
    'atomic-habits',
    'solo-leveling',
  ]);
  for (const book of PORTFOLIO_DATA.shelfBooks) {
    assert.ok(
      book.coverImageUrl.startsWith('/assets/books/'),
      `Expected local cover image for ${book.id}, got ${book.coverImageUrl}`,
    );
  }
  assert.equal(PORTFOLIO_DATA.hoverLabels.posterGallery, 'Wall Posters — My Favourites');
  assert.equal(PORTFOLIO_DATA.hud.binLabel, 'I usually make no mistakes');
  assert.equal(PORTFOLIO_DATA.loadingScreen.headline, 'DUSSA PRANAY SAKETH');

  state = exitToDeskOverview(state);
  assert.equal(state.focusedTarget, 'overview');
});
