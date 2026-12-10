import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { PORTFOLIO_DATA } from '../../data/portfolio';
import type { PersistedPosterLikes } from '../../state/workspaceState';
import {
  CALENDAR_MONTHS,
  CALENDAR_ONES,
  CALENDAR_TENS,
  CALENDAR_WEEKDAYS,
  getCalendarDrumRotationX,
  getPerpetualCalendarState,
} from '../calendarMath';
import type { ObjectBoundsInfo } from '../cameraMath';
import {
  createBookSpineAndCoverTextures,
  createCactusSandTextures,
  createCactusSkinTexture,
  createCalendarDrumTexture,
  createCoffeeFoamTextures,
  createContactShadowTexture,
  createCorkBoardTextures,
  createLampBeamTexture,
  createMugMonogramTexture,
  createNaturalOakTextures,
  createNotebookPagesTexture,
  createPebbledLeatherTextures,
  createPhotoFrameTexture,
  createStickyNoteTexture,
  createWallPosterTexture,
  createWalnutTextures,
} from '../textures';
import type { InteractiveRegistration } from '../types';

export interface AccessoriesBuildOptions {
  initialPosterLikes?: PersistedPosterLikes;
  onTextureLoaded?: () => void;
}

export interface AccessoriesBuildResult {
  group: THREE.Group;
  interactives: InteractiveRegistration[];
  lampGroup: THREE.Group;
  notebookGroup: THREE.Group;
  boardGroup: THREE.Group;
  companionGroup: THREE.Group;
  photoFrameGroup: THREE.Group;
  postersGroup: THREE.Group;
  shelfGroup: THREE.Group;
  cactusGroup: THREE.Group;
  hpGroup: THREE.Group;
  mugGroup: THREE.Group;
  lampSpotLight: THREE.SpotLight;
  lampBounceLight: THREE.PointLight;
  lampBulbMat: THREE.MeshStandardMaterial;
  lampBeamMat: THREE.MeshBasicMaterial;
  lampLightConeMesh: THREE.Mesh;
  lampSwitchCap: THREE.Mesh;
  shelfSpotLights: THREE.SpotLight[];
  shelfPuckLedMats: THREE.MeshStandardMaterial[];
  companionAnchor: THREE.Object3D;
  cactusBodyGroup: THREE.Group;
  cactusAnchor: THREE.Object3D;
  selectNoteVisual: (noteId: string | null) => void;
  updatePosterLikeVisual: (posterId: string, likes: number, liked: boolean) => void;
  setNotebookHighlight: (spread: 'all' | 'left' | 'right') => void;
  setHeadphoneAudioVisual: (playing: boolean) => void;
  setCoffeeFillLevel: (level: number) => void;
  setCoffeeMugPose: (liftY: number, tiltX: number, tiltZ: number) => void;
  setCompanionGreetingPhase: (phase01: number | null) => void;
  refreshCalendarDate: (now?: Date) => void;
}

const _pos = new THREE.Vector3();
const _quat = new THREE.Quaternion();
const _norm = new THREE.Vector3();

function addContactShadow(
  parent: THREE.Group,
  shadowTex: THREE.CanvasTexture,
  w: number,
  d: number,
  y = 0.02,
  opacity = 0.36,
) {
  const mesh = new THREE.Mesh(
    new THREE.PlaneGeometry(w, d),
    new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      opacity,
      depthWrite: false,
    }),
  );
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.y = y;
  parent.add(mesh);
}

export function buildWorkspaceAccessories(
  anisotropy: number,
  enableShadows: boolean,
  options?: AccessoriesBuildOptions,
): AccessoriesBuildResult {
  const group = new THREE.Group();
  group.name = 'WorkspaceAccessories';

  const interactives: InteractiveRegistration[] = [];
  const contactTex = createContactShadowTexture();

  const matteBlackMat = new THREE.MeshStandardMaterial({
    color: 0x303b3b,
    roughness: 0.46,
    metalness: 0.34,
  });
  const brushedAlumMat = new THREE.MeshStandardMaterial({
    color: 0xd6dadf,
    roughness: 0.3,
    metalness: 0.76,
  });
  const brassMat = new THREE.MeshStandardMaterial({
    color: 0xc6a15b,
    roughness: 0.28,
    metalness: 0.82,
  });

  // =========================================================================
  // 1. SOFT SCULPTED ARCHITECTURAL CURVED DESK LAMP - Theme Controller
  //    x=-75.2, y=0, z=-15.5 (Positioned closer to laptop with soft curves & bell dome)
  // =========================================================================
  const lampGroup = new THREE.Group();
  lampGroup.position.set(-75.2, 0, -15.5);
  addContactShadow(lampGroup, contactTex, 14.0, 14.0, 0.03, 0.42);

  const lampBlackMat = new THREE.MeshStandardMaterial({
    color: 0x262b30,
    roughness: 0.46,
    metalness: 0.22,
  });
  const lampChromeMat = new THREE.MeshStandardMaterial({
    color: 0xdce1e7,
    roughness: 0.24,
    metalness: 0.84,
  });
  const lampCordMat = new THREE.MeshStandardMaterial({
    color: 0x181b1e,
    roughness: 0.68,
    metalness: 0.08,
  });

  // Softly domed circular weighted base (smooth organic curve, zero sharp corners)
  const baseProfile = [
    new THREE.Vector2(0, 0),
    new THREE.Vector2(5.2, 0),
    new THREE.Vector2(5.25, 0.65),
    new THREE.Vector2(4.95, 1.35),
    new THREE.Vector2(4.05, 1.92),
    new THREE.Vector2(2.4, 2.25),
    new THREE.Vector2(0, 2.32),
  ];
  const lampBaseMesh = new THREE.Mesh(
    new THREE.LatheGeometry(baseProfile, 48),
    lampBlackMat,
  );
  lampBaseMesh.castShadow = true;
  lampBaseMesh.receiveShadow = true;
  lampGroup.add(lampBaseMesh);

  // Warm brass base accent ring
  const baseAccentRing = new THREE.Mesh(
    new THREE.TorusGeometry(4.92, 0.11, 12, 42),
    brassMat,
  );
  baseAccentRing.rotation.x = Math.PI / 2;
  baseAccentRing.position.y = 1.36;
  lampGroup.add(baseAccentRing);

  // Tactile rounded base power button on front-right slope
  const lampSwitchRing = new THREE.Mesh(
    new THREE.CylinderGeometry(0.66, 0.76, 0.22, 24),
    lampChromeMat,
  );
  lampSwitchRing.position.set(1.9, 2.02, 2.1);
  lampGroup.add(lampSwitchRing);

  const lampSwitchCap = new THREE.Mesh(
    new THREE.CylinderGeometry(0.48, 0.48, 0.34, 24),
    new THREE.MeshStandardMaterial({ color: 0xc96f4d, roughness: 0.36, metalness: 0.14 }),
  );
  lampSwitchCap.position.set(1.9, 2.2, 2.1);
  lampGroup.add(lampSwitchCap);

  // Smooth continuous curved cantilever neck arching gently over laptop toward keyboard/notebook
  const stemStart = new THREE.Vector3(-1.4, 2.15, -1.2);
  const elbowSoftPos = new THREE.Vector3(-3.6, 25.5, -3.4);
  const headCenterLocal = new THREE.Vector3(11.6, 40.8, 5.4);

  const archCurve = new THREE.CatmullRomCurve3([
    stemStart,
    new THREE.Vector3(-2.8, 12.5, -2.5),
    elbowSoftPos,
    new THREE.Vector3(2.8, 36.8, 0.2),
    new THREE.Vector3(9.8, 42.4, 4.2),
    headCenterLocal.clone().add(new THREE.Vector3(-0.9, 2.4, -0.5)),
  ]);
  const archMesh = new THREE.Mesh(
    new THREE.TubeGeometry(archCurve, 56, 0.44, 18, false),
    lampBlackMat,
  );
  archMesh.castShadow = true;
  lampGroup.add(archMesh);

  // Secondary slender curved parallel balance tube for refined studio detail
  const innerArchCurve = new THREE.CatmullRomCurve3([
    stemStart.clone().add(new THREE.Vector3(1.0, 0, 0.5)),
    new THREE.Vector3(-1.6, 13.0, -1.7),
    elbowSoftPos.clone().add(new THREE.Vector3(1.15, -0.8, 0.65)),
    new THREE.Vector3(3.6, 35.6, 0.9),
    new THREE.Vector3(10.0, 41.2, 4.5),
  ]);
  const innerArchMesh = new THREE.Mesh(
    new THREE.TubeGeometry(innerArchCurve, 48, 0.22, 14, false),
    lampChromeMat,
  );
  innerArchMesh.castShadow = true;
  lampGroup.add(innerArchMesh);

  // Soft rounded brass collar sleeves at base & mid-curve (zero sharp edges)
  const baseCollar = new THREE.Mesh(
    new THREE.SphereGeometry(0.86, 20, 16),
    brassMat,
  );
  baseCollar.scale.set(1.0, 1.35, 1.0);
  baseCollar.position.copy(stemStart).add(new THREE.Vector3(0, 0.45, 0));
  lampGroup.add(baseCollar);

  const elbowSleeve = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.68, 1.4, 10, 18),
    brassMat,
  );
  elbowSleeve.position.copy(elbowSoftPos).add(new THREE.Vector3(0.4, -0.2, 0.2));
  elbowSleeve.rotation.set(0.18, 0.2, -0.34);
  lampGroup.add(elbowSleeve);

  // Soft curved power cord routed neatly from lamp base rear into rear desk channel
  const tailCordCurve = new THREE.CatmullRomCurve3([
    stemStart.clone().add(new THREE.Vector3(-0.3, 0.2, -0.5)),
    new THREE.Vector3(-3.8, 1.0, -4.6),
    new THREE.Vector3(-5.8, 0.18, -9.2),
    new THREE.Vector3(-6.4, 0.16, -21.5),
  ]);
  lampGroup.add(
    new THREE.Mesh(new THREE.TubeGeometry(tailCordCurve, 22, 0.14, 8, false), lampCordMat),
  );

  // Target world midpoint (-24.0, 0.5, 16.0) relative to lampGroup (-75.2, 0, -15.5) -> (51.2, 0.5, 31.5)
  const localAimTarget = new THREE.Vector3(51.2, 0.5, 31.5);
  const aimDir = new THREE.Vector3().subVectors(localAimTarget, headCenterLocal).normalize();

  // Soft organic curved bell-dome shade (smooth rounded top & gentle flared brim)
  const shadeGroup = new THREE.Group();
  shadeGroup.position.copy(headCenterLocal);
  shadeGroup.quaternion.setFromUnitVectors(new THREE.Vector3(0, -1, 0), aimDir);

  const shadeProfile = [
    new THREE.Vector2(0.0, 5.2),
    new THREE.Vector2(1.4, 5.1),
    new THREE.Vector2(2.35, 4.35),
    new THREE.Vector2(2.95, 2.75),
    new THREE.Vector2(3.75, 0.65),
    new THREE.Vector2(4.95, -1.75),
    new THREE.Vector2(5.2, -2.55),
    new THREE.Vector2(4.95, -2.85),
    new THREE.Vector2(4.62, -2.65),
    new THREE.Vector2(3.45, 0.45),
    new THREE.Vector2(2.3, 2.2),
    new THREE.Vector2(0.0, 2.5),
  ];
  const shadeMesh = new THREE.Mesh(
    new THREE.LatheGeometry(shadeProfile, 48),
    lampBlackMat,
  );
  shadeMesh.castShadow = true;
  shadeMesh.receiveShadow = true;
  shadeGroup.add(shadeMesh);

  // Soft matte cream inner reflector
  const reflectorMat = new THREE.MeshStandardMaterial({
    color: 0xf9f1df,
    roughness: 0.48,
    metalness: 0.04,
    side: THREE.DoubleSide,
  });
  const innerReflector = new THREE.Mesh(
    new THREE.CylinderGeometry(2.35, 4.72, 4.0, 36, 1, true),
    reflectorMat,
  );
  innerReflector.position.y = -0.45;
  shadeGroup.add(innerReflector);

  // Frosted warm LED bulb dome inside hood mouth (starts off in Light Mode via WorkspaceEngine)
  const lampBulbMat = new THREE.MeshStandardMaterial({
    color: 0xf5f0e6,
    emissive: new THREE.Color(0xffcc73),
    emissiveIntensity: 0,
    roughness: 0.32,
  });
  const bulbDisc = new THREE.Mesh(
    new THREE.SphereGeometry(2.25, 28, 16, 0, Math.PI * 2, 0, Math.PI * 0.55),
    lampBulbMat,
  );
  bulbDisc.rotation.x = Math.PI;
  bulbDisc.position.y = 0.75;
  shadeGroup.add(bulbDisc);

  // Volumetric warm light-ray cone (hidden in Light Mode, glowing softly in Dark Mode)
  const lampBeamMat = new THREE.MeshBasicMaterial({
    map: createLampBeamTexture(),
    color: 0xffd794,
    transparent: true,
    opacity: 0,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
  });
  const lightConeMesh = new THREE.Mesh(
    new THREE.CylinderGeometry(4.45, 21.0, 44.0, 36, 1, true),
    lampBeamMat,
  );
  lightConeMesh.position.y = -24.0;
  lightConeMesh.visible = false;
  shadeGroup.add(lightConeMesh);

  lampGroup.add(shadeGroup);

  // Warm 2700K-3000K SpotLight (intensity synced to 0 in Light Mode, warm pool in Dark Mode)
  const lampSpotLight = new THREE.SpotLight(
    0xffd592,
    0,
    330,
    Math.PI / 2.2,
    0.88,
    1.38,
  );
  lampSpotLight.position.set(
    lampGroup.position.x + headCenterLocal.x,
    headCenterLocal.y,
    lampGroup.position.z + headCenterLocal.z,
  );
  lampSpotLight.target.position.set(-24.0, 0.5, 16.0);
  lampSpotLight.visible = false;
  if (enableShadows) {
    lampSpotLight.castShadow = true;
    lampSpotLight.shadow.mapSize.width = 1024;
    lampSpotLight.shadow.mapSize.height = 1024;
    lampSpotLight.shadow.camera.near = 6;
    lampSpotLight.shadow.camera.far = 210;
    lampSpotLight.shadow.bias = -0.0005;
  }

  // Warm architectural bounce light for Dark Mode (intensity 0 in Light Mode)
  const lampBounceLight = new THREE.PointLight(0xffcb80, 0, 340, 1.35);
  lampBounceLight.position.set(-34, 48, 2);
  lampBounceLight.visible = false;

  const lampProxy = new THREE.Mesh(
    new THREE.BoxGeometry(20.0, 48.0, 16.0),
    new THREE.MeshBasicMaterial({ visible: false }),
  );
  lampProxy.position.set(4.5, 24.0, 1.0);
  lampGroup.add(lampProxy);

  group.add(lampGroup);
  interactives.push({
    id: 'lamp',
    kind: 'lamp',
    label: PORTFOLIO_DATA.hoverLabels.lamp,
    group: lampGroup,
    hitProxies: [lampProxy],
  });

  // =========================================================================
  // 2. OPEN MATTE BLACK NOTEBOOK & PEN - "Skills" (x=-51, y=0, z=26, rotY=0.16)
  // =========================================================================
  const notebookGroup = new THREE.Group();
  notebookGroup.position.set(-51, 0, 26);
  notebookGroup.rotation.y = 0.16;
  addContactShadow(notebookGroup, contactTex, 36, 24, 0.02, 0.36);

  const coverMat = new THREE.MeshStandardMaterial({
    color: 0x18191d,
    roughness: 0.72,
    metalness: 0.05,
  });
  const coverMesh = new THREE.Mesh(
    new RoundedBoxGeometry(33.0, 0.55, 22.6, 3, 0.24),
    coverMat,
  );
  coverMesh.position.y = 0.28;
  coverMesh.castShadow = true;
  coverMesh.receiveShadow = true;
  notebookGroup.add(coverMesh);

  const paperEdgeMat = new THREE.MeshStandardMaterial({
    color: 0xe9d9bf,
    roughness: 0.84,
    metalness: 0.0,
  });
  const leftBlock = new THREE.Mesh(
    new RoundedBoxGeometry(15.5, 0.75, 21.4, 2, 0.1),
    paperEdgeMat,
  );
  leftBlock.position.set(-8.0, 0.86, 0);
  leftBlock.rotation.z = -0.015;
  leftBlock.receiveShadow = true;
  notebookGroup.add(leftBlock);

  const rightBlock = new THREE.Mesh(
    new RoundedBoxGeometry(15.5, 0.75, 21.4, 2, 0.1),
    paperEdgeMat,
  );
  rightBlock.position.set(8.0, 0.86, 0);
  rightBlock.rotation.z = 0.015;
  rightBlock.receiveShadow = true;
  notebookGroup.add(rightBlock);

  const notebookTexHandle = createNotebookPagesTexture(anisotropy);
  const pagesMat = new THREE.MeshStandardMaterial({
    map: notebookTexHandle.texture,
    roughness: 0.86,
    metalness: 0.0,
  });
  const spreadPlane = new THREE.Mesh(
    new THREE.PlaneGeometry(31.0, 21.2, 24, 1),
    pagesMat,
  );
  const posAttr = spreadPlane.geometry.attributes.position;
  for (let i = 0; i < posAttr.count; i++) {
    const px = posAttr.getX(i);
    const normX = Math.abs(px) / 15.5;
    const arch = Math.sin(normX * Math.PI) * 0.28;
    posAttr.setZ(i, arch);
  }
  spreadPlane.geometry.computeVertexNormals();
  spreadPlane.rotation.x = -Math.PI / 2;
  spreadPlane.position.y = 1.28;
  spreadPlane.receiveShadow = true;
  notebookGroup.add(spreadPlane);

  const ribbon = new THREE.Mesh(
    new THREE.BoxGeometry(0.65, 0.06, 5.2),
    new THREE.MeshStandardMaterial({ color: 0xd49b4b, roughness: 0.56 }),
  );
  ribbon.position.set(0.5, 0.58, 12.1);
  ribbon.rotation.y = 0.12;
  notebookGroup.add(ribbon);

  // Brass & matte rollerball pen tucked cleanly beside notebook
  const penGroup = new THREE.Group();
  penGroup.position.set(17.9, 0.62, -1.2);
  penGroup.rotation.y = -0.18;
  const penBody = new THREE.Mesh(
    new THREE.CylinderGeometry(0.45, 0.45, 13.4, 14),
    matteBlackMat,
  );
  penBody.rotation.x = Math.PI / 2;
  penBody.castShadow = true;
  penGroup.add(penBody);

  const penGrip = new THREE.Mesh(
    new THREE.CylinderGeometry(0.42, 0.34, 2.2, 14),
    brassMat,
  );
  penGrip.rotation.x = Math.PI / 2;
  penGrip.position.z = 7.6;
  penGroup.add(penGrip);

  const penTip = new THREE.Mesh(
    new THREE.ConeGeometry(0.24, 1.1, 12),
    brushedAlumMat,
  );
  penTip.rotation.x = Math.PI / 2;
  penTip.position.z = 9.1;
  penGroup.add(penTip);

  const penClip = new THREE.Mesh(
    new THREE.BoxGeometry(0.22, 0.2, 4.2),
    brassMat,
  );
  penClip.position.set(0, 0.5, -3.5);
  penGroup.add(penClip);
  notebookGroup.add(penGroup);

  const notebookAnchor = new THREE.Object3D();
  notebookAnchor.position.set(0, 1.3, 0);
  notebookAnchor.rotation.x = -Math.PI / 2;
  notebookGroup.add(notebookAnchor);

  const notebookProxy = new THREE.Mesh(
    new THREE.BoxGeometry(36, 3.2, 24),
    new THREE.MeshBasicMaterial({ visible: false }),
  );
  notebookProxy.position.y = 1.4;
  notebookGroup.add(notebookProxy);

  group.add(notebookGroup);
  interactives.push({
    id: 'notebook',
    kind: 'notebook',
    label: PORTFOLIO_DATA.hoverLabels.notebook,
    group: notebookGroup,
    hitProxies: [notebookProxy],
    getFocusInfo: (): ObjectBoundsInfo => {
      notebookAnchor.updateWorldMatrix(true, false);
      notebookAnchor.getWorldPosition(_pos);
      notebookAnchor.getWorldQuaternion(_quat);
      _norm.set(0, 0, 1).applyQuaternion(_quat).normalize();
      return {
        center: { x: _pos.x, y: _pos.y + 0.2, z: _pos.z + 0.5 },
        size: { x: 31, y: 21.5, z: 2 },
        faceNormal: { x: 0.04, y: 1.45, z: 0.56 },
        surfaceWidth: 32.0,
        surfaceHeight: 22.4,
        fillRatio: 0.84,
      };
    },
  });

  // =========================================================================
  // 3. WALL-MOUNTED STICKY-NOTE ACHIEVEMENT BOARD (Walnut-framed studio pinboard)
  //    Lowered to x=45.8, y=32.5, z=-47.2 for spacious upper wall & poster balance
  // =========================================================================
  const boardGroup = new THREE.Group();
  boardGroup.position.set(45.8, 32.5, -47.2);
  boardGroup.rotation.y = 0;

  const wallShadow = new THREE.Mesh(
    new THREE.PlaneGeometry(30, 21),
    new THREE.MeshBasicMaterial({
      map: contactTex,
      transparent: true,
      opacity: 0.28,
      depthWrite: false,
    }),
  );
  wallShadow.position.set(0, -0.4, -0.72);
  boardGroup.add(wallShadow);

  const boardPanelPivot = new THREE.Group();

  const boardFrameMat = new THREE.MeshStandardMaterial({
    color: 0x9b704c,
    roughness: 0.52,
    metalness: 0.03,
  });
  const boardFrame = new THREE.Mesh(
    new RoundedBoxGeometry(26.0, 18.0, 1.1, 3, 0.42),
    boardFrameMat,
  );
  boardFrame.castShadow = true;
  boardFrame.receiveShadow = true;
  boardPanelPivot.add(boardFrame);

  const corkTextures = createCorkBoardTextures(anisotropy);
  const corkMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(24.2, 16.2),
    new THREE.MeshStandardMaterial({
      map: corkTextures.map,
      bumpMap: corkTextures.bumpMap,
      bumpScale: 0.05,
      roughness: 0.9,
      metalness: 0.02,
    }),
  );
  corkMesh.position.z = 0.58;
  corkMesh.receiveShadow = true;
  boardPanelPivot.add(corkMesh);

  const boardProxy = new THREE.Mesh(
    new THREE.BoxGeometry(26.5, 18.5, 1.0),
    new THREE.MeshBasicMaterial({ visible: false }),
  );
  boardProxy.position.z = 0.0;
  boardPanelPivot.add(boardProxy);

  const boardAnchor = new THREE.Object3D();
  boardAnchor.position.set(0, 0, 0.85);
  boardPanelPivot.add(boardAnchor);

  const noteCoords: [number, number][] = [
    [-7.3, 3.8],
    [0.0, 4.0],
    [7.3, 3.6],
    [-3.9, -3.7],
    [4.0, -3.8],
  ];
  const noteUpdaters: Map<
    string,
    {
      mesh: THREE.Mesh;
      group: THREE.Group;
      redraw: (sel: boolean) => void;
    }
  > = new Map();

  PORTFOLIO_DATA.achievements.forEach((note, idx) => {
    const [nx, ny] = noteCoords[idx];
    const nGroup = new THREE.Group();
    nGroup.position.set(nx, ny, 0.72);
    nGroup.rotation.z = THREE.MathUtils.degToRad(note.tiltDeg);

    const noteTexHandle = createStickyNoteTexture(note, anisotropy);
    const noteGeo = new THREE.PlaneGeometry(5.5, 5.5, 1, 8);
    const nPos = noteGeo.attributes.position;
    for (let i = 0; i < nPos.count; i++) {
      const py = nPos.getY(i);
      const lift = Math.max(0, (2.75 - py) / 5.5);
      nPos.setZ(i, lift * lift * 0.26);
    }
    noteGeo.computeVertexNormals();

    const noteMesh = new THREE.Mesh(
      noteGeo,
      new THREE.MeshStandardMaterial({
        map: noteTexHandle.texture,
        roughness: 0.84,
        metalness: 0.0,
        side: THREE.DoubleSide,
      }),
    );
    noteMesh.castShadow = true;
    nGroup.add(noteMesh);

    const pin = new THREE.Mesh(
      new THREE.CylinderGeometry(0.28, 0.22, 0.4, 14),
      brassMat,
    );
    pin.rotation.x = Math.PI / 2;
    pin.position.set(0, 2.25, 0.22);
    nGroup.add(pin);

    const noteAnchor = new THREE.Object3D();
    noteAnchor.position.set(0, 0, 0.25);
    nGroup.add(noteAnchor);

    boardPanelPivot.add(nGroup);
    noteUpdaters.set(note.id, {
      mesh: noteMesh,
      group: nGroup,
      redraw: noteTexHandle.redraw,
    });

    interactives.push({
      id: `note-${note.id}`,
      kind: 'note',
      noteId: note.id,
      label: `${note.title} — ${note.year}`,
      group: nGroup,
      hitProxies: [noteMesh],
      hoverLiftCm: 0.28,
      getFocusInfo: (): ObjectBoundsInfo => {
        noteAnchor.updateWorldMatrix(true, false);
        noteAnchor.getWorldPosition(_pos);
        noteAnchor.getWorldQuaternion(_quat);
        _norm.set(0, 0, 1).applyQuaternion(_quat).normalize();
        return {
          center: { x: _pos.x, y: _pos.y, z: _pos.z },
          size: { x: 6.2, y: 6.2, z: 1.5 },
          faceNormal: { x: _norm.x, y: _norm.y, z: _norm.z },
          surfaceWidth: 7.0,
          surfaceHeight: 7.0,
          fillRatio: 0.72,
        };
      },
    });
  });

  boardGroup.add(boardPanelPivot);
  group.add(boardGroup);
  interactives.push({
    id: 'board',
    kind: 'board',
    label: PORTFOLIO_DATA.hoverLabels.board,
    group: boardGroup,
    hitProxies: [boardProxy],
    hoverLiftCm: 0.35,
    getFocusInfo: (): ObjectBoundsInfo => {
      boardAnchor.updateWorldMatrix(true, false);
      boardAnchor.getWorldPosition(_pos);
      boardAnchor.getWorldQuaternion(_quat);
      _norm.set(0, 0, 1).applyQuaternion(_quat).normalize();
      return {
        center: { x: _pos.x, y: _pos.y, z: _pos.z },
        size: { x: 26, y: 18, z: 2.5 },
        faceNormal: { x: _norm.x, y: _norm.y, z: _norm.z },
        surfaceWidth: 26.8,
        surfaceHeight: 18.8,
        fillRatio: 0.8,
      };
    },
  });

  // =========================================================================
  // 4. DESK COLLECTIBLE: GROGU (BABY YODA) GLB MODEL
  //    x=-80.5, y=0, z=22.5, rotY=0.56 — Grounded flush on desk & angled toward viewer
  // =========================================================================
  const gltfLoader = new GLTFLoader();
  const _glbVert = new THREE.Vector3();
  const STUDIO_HELPER_REGEX = /^(concrete|floor|ground|backdrop|plane|camera|lamp|light|sphere)/i;

  const _meshBox = new THREE.Box3();
  const computeVisibleVertexBounds = (root: THREE.Object3D): THREE.Box3 => {
    root.updateMatrixWorld(true);
    const box = new THREE.Box3();
    let hasPoint = false;

    root.traverse((child) => {
      if (!child.visible) return;
      if (child instanceof THREE.SkinnedMesh && child.geometry) {
        child.skeleton?.update();
        const posAttr = child.geometry.attributes.position;
        if (!posAttr || posAttr.count === 0) return;
        const step = posAttr.count > 4000 ? Math.ceil(posAttr.count / 4000) : 1;
        for (let i = 0; i < posAttr.count; i += step) {
          child.getVertexPosition(i, _glbVert);
          _glbVert.applyMatrix4(child.matrixWorld);
          if (
            Number.isFinite(_glbVert.x) &&
            Number.isFinite(_glbVert.y) &&
            Number.isFinite(_glbVert.z)
          ) {
            box.expandByPoint(_glbVert);
            hasPoint = true;
          }
        }
      } else if (child instanceof THREE.Mesh && child.geometry) {
        if (!child.geometry.boundingBox) {
          child.geometry.computeBoundingBox();
        }
        if (child.geometry.boundingBox && !child.geometry.boundingBox.isEmpty()) {
          _meshBox.copy(child.geometry.boundingBox).applyMatrix4(child.matrixWorld);
          box.union(_meshBox);
          hasPoint = true;
        }
      }
    });

    if (!hasPoint) {
      box.setFromObject(root);
    }
    return box;
  };

  const normalizeLoadedGlb = (
    root: THREE.Object3D,
    targetHeightCm: number,
  ) => {
    // Hide any stray studio backdrop/floor/light helper nodes shipped inside rigged GLBs (e.g. iron_man_rig.glb)
    root.traverse((child) => {
      if (
        child instanceof THREE.Camera ||
        child instanceof THREE.Light ||
        (child instanceof THREE.Mesh && STUDIO_HELPER_REGEX.test(child.name))
      ) {
        child.visible = false;
      }
    });

    const box = computeVisibleVertexBounds(root);
    const size = new THREE.Vector3();
    box.getSize(size);
    const maxDim = Math.max(size.x, size.y, size.z, 0.001);
    const scale =
      size.y > 0.001
        ? targetHeightCm / size.y
        : targetHeightCm / maxDim;
    root.scale.multiplyScalar(scale);

    // Compute scaled center and bottom directly without traversing all vertices a second time
    const center = new THREE.Vector3();
    box.getCenter(center);
    root.position.x -= center.x * scale;
    root.position.z -= center.z * scale;
    root.position.y -= box.min.y * scale;
    root.updateMatrixWorld(true);

    root.traverse((child) => {
      if (child instanceof THREE.Mesh && child.visible) {
        child.castShadow = true;
        child.receiveShadow = true;
        child.frustumCulled = false;
        const mats = Array.isArray(child.material)
          ? child.material
          : [child.material];
        mats.forEach((m) => {
          if (!m) return;
          if ('side' in m) {
            m.side = THREE.DoubleSide;
          }
          if ('map' in m && m.map) {
            m.map.colorSpace = THREE.SRGBColorSpace;
            m.map.anisotropy = anisotropy;
            m.map.needsUpdate = true;
          }
          if ('emissiveMap' in m && m.emissiveMap) {
            m.emissiveMap.colorSpace = THREE.SRGBColorSpace;
            m.emissiveMap.anisotropy = anisotropy;
            m.emissiveMap.needsUpdate = true;
          }
          if (m instanceof THREE.MeshStandardMaterial) {
            if (m.metalness > 0.7 && m.roughness < 0.24) {
              m.roughness = 0.24;
            }
            m.envMapIntensity = m.metalness >= 0.45 ? Math.max(m.envMapIntensity ?? 1, 1.15) : 0.62;
            m.needsUpdate = true;
          }
        });
      }
    });
  };

  const companionGroup = new THREE.Group();
  companionGroup.position.set(-80.5, 0, 22.5);
  companionGroup.rotation.y = 0.56;
  addContactShadow(companionGroup, contactTex, 12.2, 12.2, 0.03, 0.42);

  const companionModelPivot = new THREE.Group();
  companionGroup.add(companionModelPivot);

  gltfLoader.load(
    PORTFOLIO_DATA.collectibles.deskModelUrl,
    (gltf) => {
      const model = gltf.scene;
      normalizeLoadedGlb(model, 12.2);
      companionModelPivot.add(model);
      options?.onTextureLoaded?.();
    },
    undefined,
    () => {
      // No-op if asset unavailable
    },
  );

  const companionAnchor = new THREE.Object3D();
  companionAnchor.position.set(0, 14.0, 0);
  companionGroup.add(companionAnchor);

  const companionProxy = new THREE.Mesh(
    new THREE.BoxGeometry(11.6, 13.0, 11.2),
    new THREE.MeshBasicMaterial({ visible: false }),
  );
  companionProxy.position.y = 6.5;
  companionGroup.add(companionProxy);

  group.add(companionGroup);
  interactives.push({
    id: 'companion',
    kind: 'companion',
    label: PORTFOLIO_DATA.hoverLabels.companion,
    group: companionGroup,
    hitProxies: [companionProxy],
    hoverLiftCm: 0.42,
  });

  const setCompanionGreetingPhase = (phase01: number | null) => {
    if (phase01 === null) {
      companionModelPivot.position.set(0, 0, 0);
      companionModelPivot.rotation.set(0, 0, 0);
      return;
    }
    const s = Math.sin(phase01 * Math.PI);
    const env = s * s * (3 - 2 * s);
    companionModelPivot.position.y = Math.abs(Math.sin(phase01 * Math.PI * 2)) * 1.15 * env;
    companionModelPivot.rotation.x = -0.14 * env;
    companionModelPivot.rotation.y = Math.sin(phase01 * Math.PI * 2) * 0.24 * env;
    companionModelPivot.rotation.z = Math.sin(phase01 * Math.PI * 3) * 0.1 * env;
  };

  // =========================================================================
  // 5. REALISTIC RIBBED DESERT CACTUS IN MATTE WHITE CERAMIC POT
  //    x=60.5, y=0, z=34.5 (Unobstructed foreground right spot clear of Tablet & Phone)
  // =========================================================================
  const cactusGroup = new THREE.Group();
  cactusGroup.position.set(60.5, 0, 34.5);
  cactusGroup.rotation.y = -0.22;
  addContactShadow(cactusGroup, contactTex, 9.6, 9.6, 0.03, 0.34);

  // Matte off-white minimalist ceramic planter pot matching image_fdbd83e8.png
  const ceramicPotMat = new THREE.MeshStandardMaterial({
    color: 0xf1efe9,
    roughness: 0.62,
    metalness: 0.02,
  });
  const potProfile = [
    new THREE.Vector2(0, 0),
    new THREE.Vector2(2.65, 0),
    new THREE.Vector2(2.72, 0.14),
    new THREE.Vector2(3.52, 5.15),
    new THREE.Vector2(3.56, 5.38),
    new THREE.Vector2(3.42, 5.45),
    new THREE.Vector2(3.26, 5.35),
    new THREE.Vector2(3.2, 4.95),
    new THREE.Vector2(0, 4.95),
  ];
  const cactusPotBody = new THREE.Mesh(
    new THREE.LatheGeometry(potProfile, 40),
    ceramicPotMat,
  );
  cactusPotBody.castShadow = true;
  cactusPotBody.receiveShadow = true;
  cactusGroup.add(cactusPotBody);

  // Dark grey speckled mineral sand / gravel substrate
  const sandTextures = createCactusSandTextures(anisotropy);
  const cactusSandMat = new THREE.MeshStandardMaterial({
    map: sandTextures.map,
    bumpMap: sandTextures.bumpMap,
    bumpScale: 0.09,
    roughness: 0.92,
    metalness: 0.04,
  });
  const cactusSandBed = new THREE.Mesh(
    new THREE.CylinderGeometry(3.26, 3.22, 0.32, 32),
    cactusSandMat,
  );
  cactusSandBed.position.y = 4.95;
  cactusSandBed.receiveShadow = true;
  cactusGroup.add(cactusSandBed);

  // Scattered fine dark basalt mineral gravel grains atop the sand bed
  const gravelMat = new THREE.MeshStandardMaterial({ color: 0x3b4147, roughness: 0.85 });
  const gravelInst = new THREE.InstancedMesh(
    new THREE.DodecahedronGeometry(0.14, 0),
    gravelMat,
    22,
  );
  const gDummy = new THREE.Object3D();
  for (let i = 0; i < 22; i++) {
    const a = i * 2.39996;
    const rad = 1.2 + ((i * 7) % 10) * 0.18;
    gDummy.position.set(Math.cos(a) * rad, 5.13, Math.sin(a) * rad);
    gDummy.scale.set(1.1 + (i % 3) * 0.25, 0.55, 0.9 + (i % 2) * 0.3);
    gDummy.rotation.set(i * 0.5, i * 1.1, 0);
    gDummy.updateMatrix();
    gravelInst.setMatrixAt(i, gDummy.matrix);
  }
  gravelInst.instanceMatrix.needsUpdate = true;
  cactusGroup.add(gravelInst);

  // Animated bounce pivot for ribbed Euphorbia/Saguaro desert cactus
  const cactusBodyGroup = new THREE.Group();
  cactusBodyGroup.position.set(0, 5.0, 0);
  cactusGroup.add(cactusBodyGroup);

  const cactusSkinTex = createCactusSkinTexture(anisotropy, 7);
  const cactusSkinMat = new THREE.MeshStandardMaterial({
    map: cactusSkinTex,
    roughness: 0.64,
    metalness: 0.02,
  });

  // Collect spine cluster transforms while building ribbed stems & arms
  const spineTransforms: { pos: THREE.Vector3; dir: THREE.Vector3; len: number }[] = [];
  const areoleTransforms: THREE.Vector3[] = [];

  // Procedural ribbed swept tube builder for realistic fluted cactus trunk & arms
  const createRibbedCactusBranch = (
    curve: THREE.Curve<THREE.Vector3>,
    baseRadius: number,
    tipRadius: number,
    ribs: number,
    ribAmp: number,
    radialSegs: number,
    heightSegs: number,
    spineRowStep: number,
  ) => {
    const frames = curve.computeFrenetFrames(heightSegs, false);
    const positions: number[] = [];
    const uvs: number[] = [];
    const indices: number[] = [];

    for (let vIdx = 0; vIdx <= heightSegs; vIdx++) {
      const t = vIdx / heightSegs;
      const center = curve.getPointAt(t);
      const normal = frames.normals[vIdx];
      const binormal = frames.binormals[vIdx];

      // Natural botanical profile: slightly narrower base, plump body, smooth dome at tip
      const baseTaper = t < 0.14 ? 0.72 + (t / 0.14) * 0.28 : 1.0;
      const tipDome = t > 0.88 ? Math.cos(((t - 0.88) / 0.12) * (Math.PI / 2)) : 1.0;
      const rSection =
        THREE.MathUtils.lerp(baseRadius, tipRadius, Math.min(1, t * 1.08)) *
        baseTaper *
        Math.max(0.06, tipDome);

      for (let uIdx = 0; uIdx <= radialSegs; uIdx++) {
        const u = uIdx / radialSegs;
        const theta = u * Math.PI * 2;
        const ridgeWeight = Math.pow(Math.abs(Math.cos((ribs * theta) / 2)), 2.2);
        const r = rSection * (1 - ribAmp * 0.35 + ribAmp * ridgeWeight);

        const cosT = Math.cos(theta);
        const sinT = Math.sin(theta);
        const px = center.x + (normal.x * cosT + binormal.x * sinT) * r;
        const py = center.y + (normal.y * cosT + binormal.y * sinT) * r;
        const pz = center.z + (normal.z * cosT + binormal.z * sinT) * r;

        positions.push(px, py, pz);
        uvs.push(u, t);
      }

      // Place crisp spine clusters along rib crests
      if (vIdx >= 2 && vIdx <= heightSegs - 1 && vIdx % spineRowStep === 0) {
        for (let rIdx = 0; rIdx < ribs; rIdx++) {
          const theta = (rIdx / ribs) * Math.PI * 2;
          const ridgeR = rSection * (1 + ribAmp * 0.65);
          const cosT = Math.cos(theta);
          const sinT = Math.sin(theta);
          const dir = new THREE.Vector3(
            normal.x * cosT + binormal.x * sinT,
            normal.y * cosT + binormal.y * sinT,
            normal.z * cosT + binormal.z * sinT,
          ).normalize();
          const basePt = center.clone().addScaledVector(dir, ridgeR);
          areoleTransforms.push(basePt);

          // V-pair + central thorn radiating naturally upward/outward
          const tangent = frames.tangents[vIdx];
          const sideVec = new THREE.Vector3().crossVectors(dir, tangent).normalize();
          const upTilted = dir.clone().addScaledVector(tangent, 0.38).normalize();
          const sLen = 0.24 + (1 - Math.abs(t - 0.6)) * 0.1;

          spineTransforms.push({
            pos: basePt,
            dir: upTilted.clone().addScaledVector(sideVec, 0.32).normalize(),
            len: sLen,
          });
          spineTransforms.push({
            pos: basePt,
            dir: upTilted.clone().addScaledVector(sideVec, -0.32).normalize(),
            len: sLen,
          });
          spineTransforms.push({
            pos: basePt,
            dir: dir.clone().addScaledVector(tangent, 0.68).normalize(),
            len: sLen * 0.9,
          });
        }
      }
    }

    for (let vIdx = 0; vIdx < heightSegs; vIdx++) {
      for (let uIdx = 0; uIdx < radialSegs; uIdx++) {
        const a = vIdx * (radialSegs + 1) + uIdx;
        const b = a + radialSegs + 1;
        const c = b + 1;
        const d = a + 1;
        indices.push(a, b, d);
        indices.push(b, c, d);
      }
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    geo.setIndex(indices);
    geo.computeVertexNormals();

    const mesh = new THREE.Mesh(geo, cactusSkinMat);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    return mesh;
  };

  // Main tall 7-ribbed central cactus column
  const mainTrunkCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(0.05, 2.8, 0.02),
    new THREE.Vector3(-0.04, 5.8, 0),
    new THREE.Vector3(0, 8.6, 0),
  ]);
  const mainTrunk = createRibbedCactusBranch(mainTrunkCurve, 1.32, 1.44, 7, 0.28, 35, 24, 2);
  cactusBodyGroup.add(mainTrunk);

  // Left curved 6-ribbed arm
  const leftArmCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.95, 2.45, 0.1),
    new THREE.Vector3(-2.35, 2.75, 0.18),
    new THREE.Vector3(-2.95, 3.85, 0.14),
    new THREE.Vector3(-2.9, 5.05, 0.08),
  ]);
  cactusBodyGroup.add(
    createRibbedCactusBranch(leftArmCurve, 0.72, 0.9, 6, 0.26, 28, 16, 2),
  );

  // Right curved 6-ribbed arm
  const rightArmCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.92, 2.0, -0.1),
    new THREE.Vector3(2.15, 2.28, -0.05),
    new THREE.Vector3(2.65, 3.35, -0.02),
    new THREE.Vector3(2.62, 4.35, 0.04),
  ]);
  cactusBodyGroup.add(
    createRibbedCactusBranch(rightArmCurve, 0.68, 0.84, 6, 0.26, 28, 16, 2),
  );

  // Shorter front-right organic offset arm matching reference silhouette
  const frontArmCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.38, 2.65, 0.85),
    new THREE.Vector3(0.75, 3.25, 1.48),
    new THREE.Vector3(0.8, 4.15, 1.56),
  ]);
  cactusBodyGroup.add(
    createRibbedCactusBranch(frontArmCurve, 0.56, 0.68, 6, 0.24, 24, 12, 2),
  );

  // Instanced pale-tan areole nodes & crisp realistic cactus thorns
  const areoleInst = new THREE.InstancedMesh(
    new THREE.SphereGeometry(0.055, 6, 6),
    new THREE.MeshStandardMaterial({ color: 0xd8cdb8, roughness: 0.85 }),
    areoleTransforms.length,
  );
  const aDummy = new THREE.Object3D();
  areoleTransforms.forEach((pt, idx) => {
    aDummy.position.copy(pt);
    aDummy.scale.set(1, 1, 1);
    aDummy.updateMatrix();
    areoleInst.setMatrixAt(idx, aDummy.matrix);
  });
  areoleInst.instanceMatrix.needsUpdate = true;
  cactusBodyGroup.add(areoleInst);

  const spineGeo = new THREE.ConeGeometry(0.03, 1.0, 5);
  spineGeo.translate(0, 0.5, 0);
  const spineInst = new THREE.InstancedMesh(
    spineGeo,
    new THREE.MeshStandardMaterial({ color: 0xe6dbc4, roughness: 0.52 }),
    spineTransforms.length,
  );
  const sDummy = new THREE.Object3D();
  const upAxis = new THREE.Vector3(0, 1, 0);
  spineTransforms.forEach((sp, idx) => {
    sDummy.position.copy(sp.pos);
    sDummy.quaternion.setFromUnitVectors(upAxis, sp.dir);
    sDummy.scale.set(1, sp.len, 1);
    sDummy.updateMatrix();
    spineInst.setMatrixAt(idx, sDummy.matrix);
  });
  spineInst.instanceMatrix.needsUpdate = true;
  cactusBodyGroup.add(spineInst);

  const cactusAnchor = new THREE.Object3D();
  cactusAnchor.position.set(0, 14.8, 0);
  cactusGroup.add(cactusAnchor);

  const cactusProxy = new THREE.Mesh(
    new THREE.CylinderGeometry(4.4, 3.8, 15.0, 16),
    new THREE.MeshBasicMaterial({ visible: false }),
  );
  cactusProxy.position.y = 7.5;
  cactusGroup.add(cactusProxy);

  group.add(cactusGroup);
  interactives.push({
    id: 'cactus',
    kind: 'cactus',
    label: PORTFOLIO_DATA.hoverLabels.cactus,
    group: cactusGroup,
    hitProxies: [cactusProxy, cactusPotBody, mainTrunk],
  });

  // =========================================================================
  // 6. NATURAL OAK HEADPHONE STAND, MATTE-BLACK OVER-EAR HEADPHONES
  //    & PEBBLED-LEATHER EARBUDS CASE (Matches attached reference photo)
  //    x=79.0, y=0, z=24.5, rotY=-0.52
  // =========================================================================
  const hpGroup = new THREE.Group();
  hpGroup.position.set(79.0, 0, 24.5);
  hpGroup.rotation.y = -0.52;
  addContactShadow(hpGroup, contactTex, 15.6, 17.6, 0.02, 0.38);

  const oakTex = createNaturalOakTextures(anisotropy);
  const oakStandMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: oakTex.map,
    bumpMap: oakTex.bumpMap,
    bumpScale: 0.032,
    roughness: 0.56,
    metalness: 0.02,
  });

  const hpMatteBlackMat = new THREE.MeshPhysicalMaterial({
    color: 0x1a1c20,
    roughness: 0.42,
    metalness: 0.14,
    clearcoat: 0.12,
    clearcoatRoughness: 0.38,
  });

  const hpAccentMetalMat = new THREE.MeshStandardMaterial({
    color: 0x8f8a82,
    roughness: 0.34,
    metalness: 0.72,
  });

  const padLeatherTex = createPebbledLeatherTextures(anisotropy, 3, 3);
  const hpLeatherMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: padLeatherTex.map,
    bumpMap: padLeatherTex.bumpMap,
    bumpScale: 0.048,
    roughness: 0.74,
    metalness: 0.04,
  });

  const caseLeatherTex = createPebbledLeatherTextures(anisotropy, 2, 2);
  const caseLeatherMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: caseLeatherTex.map,
    bumpMap: caseLeatherTex.bumpMap,
    bumpScale: 0.055,
    roughness: 0.7,
    metalness: 0.05,
  });

  // 1) Chamfered solid honey-oak stand base, tall vertical spine & rounded top rest block
  const oakBase = new THREE.Mesh(
    new RoundedBoxGeometry(12.2, 1.85, 14.2, 4, 0.48),
    oakStandMat,
  );
  oakBase.position.set(0, 0.925, 0);
  oakBase.castShadow = true;
  oakBase.receiveShadow = true;
  hpGroup.add(oakBase);

  const oakPost = new THREE.Mesh(
    new RoundedBoxGeometry(2.55, 21.2, 2.35, 3, 0.24),
    oakStandMat,
  );
  oakPost.position.set(0, 12.0, -3.8);
  oakPost.castShadow = true;
  oakPost.receiveShadow = true;
  hpGroup.add(oakPost);

  const oakRestArm = new THREE.Mesh(
    new RoundedBoxGeometry(2.68, 2.15, 8.0, 4, 0.5),
    oakStandMat,
  );
  oakRestArm.position.set(0, 22.6, -0.8);
  oakRestArm.castShadow = true;
  oakRestArm.receiveShadow = true;
  hpGroup.add(oakRestArm);

  // 2) Matte-black over-ear headphones resting smoothly on the oak arm (vertical-oval sculpted shells + flush cushions)
  const headsetAssembly = new THREE.Group();
  headsetAssembly.position.set(0, 0, -0.35);
  hpGroup.add(headsetAssembly);

  const hpBandCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-4.72, 15.8, 0),
    new THREE.Vector3(-4.42, 20.85, 0),
    new THREE.Vector3(0, 24.42, 0),
    new THREE.Vector3(4.42, 20.85, 0),
    new THREE.Vector3(4.72, 15.8, 0),
  ]);
  const hpBandMesh = new THREE.Mesh(
    new THREE.TubeGeometry(hpBandCurve, 44, 0.56, 14, false),
    hpMatteBlackMat,
  );
  hpBandMesh.scale.set(1, 1, 1.9);
  hpBandMesh.castShadow = true;
  hpBandMesh.receiveShadow = true;
  headsetAssembly.add(hpBandMesh);

  // Inner soft black headband cushion resting cleanly on top of oak block
  const hpBandPadCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-3.65, 21.6, 0),
    new THREE.Vector3(0, 23.82, 0),
    new THREE.Vector3(3.65, 21.6, 0),
  ]);
  const hpBandPad = new THREE.Mesh(
    new THREE.TubeGeometry(hpBandPadCurve, 24, 0.36, 10, false),
    hpLeatherMat,
  );
  hpBandPad.scale.set(1, 1, 1.82);
  headsetAssembly.add(hpBandPad);

  const hpStatusMat = new THREE.MeshStandardMaterial({
    color: 0x64748b,
    emissive: new THREE.Color(0x000000),
    emissiveIntensity: 0,
    roughness: 0.2,
  });

  // Closed manifold contoured outer earcup dome (flush rim at y=-0.16 meets earpad cleanly with zero step or gap)
  const cupOuterProfile = [
    new THREE.Vector2(0, 2.08),
    new THREE.Vector2(1.18, 2.02),
    new THREE.Vector2(2.05, 1.62),
    new THREE.Vector2(2.62, 0.94),
    new THREE.Vector2(2.86, 0.22),
    new THREE.Vector2(2.88, -0.16),
    new THREE.Vector2(2.74, -0.26),
    new THREE.Vector2(0, -0.26),
  ];
  const cupOuterGeo = new THREE.LatheGeometry(cupOuterProfile, 44);
  const cupDriverMat = new THREE.MeshStandardMaterial({
    color: 0x0b0c10,
    roughness: 0.96,
    metalness: 0.02,
  });

  // Vertical-oval aspect ratio in cupGroup local space (local X -> world vertical Y, local Z -> front-back Z)
  const cupScaleV = 1.26; // ~7.25 cm tall vertically
  const cupScaleD = 0.96; // ~5.53 cm deep front-to-back

  [-1, 1].forEach((side) => {
    const xSign = side;

    const hingeCollar = new THREE.Mesh(
      new RoundedBoxGeometry(0.84, 1.2, 2.02, 2, 0.14),
      hpAccentMetalMat,
    );
    hingeCollar.position.set(xSign * 4.74, 15.7, 0);
    hingeCollar.rotation.z = xSign * -0.05;
    hingeCollar.castShadow = true;
    headsetAssembly.add(hingeCollar);

    // Sculpted outer yoke arm hugging closely along the outer earcup dome (zero side gap)
    const armCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(xSign * 4.75, 15.1, 0),
      new THREE.Vector3(xSign * 4.98, 13.0, 0),
      new THREE.Vector3(xSign * 5.22, 10.65, 0),
      new THREE.Vector3(xSign * 4.96, 8.65, 0),
    ]);
    const armMesh = new THREE.Mesh(
      new THREE.TubeGeometry(armCurve, 26, 0.43, 14, false),
      hpMatteBlackMat,
    );
    armMesh.scale.set(0.76, 1, 2.32);
    armMesh.castShadow = true;
    armMesh.receiveShadow = true;
    headsetAssembly.add(armMesh);

    const cupGroup = new THREE.Group();
    cupGroup.position.set(xSign * 3.85, 10.1, 0);
    cupGroup.rotation.z = xSign * -Math.PI / 2 + xSign * 0.16;
    cupGroup.rotation.y = xSign * 0.07;
    headsetAssembly.add(cupGroup);

    // Sculpted outer yoke spine fairing blending smoothly into the outer shell crown
    const outerShieldCap = new THREE.Mesh(
      new THREE.SphereGeometry(1.68, 24, 20),
      hpMatteBlackMat,
    );
    outerShieldCap.scale.set(1.28, 0.36, 0.68);
    outerShieldCap.position.set(-0.28, 1.65, 0);
    outerShieldCap.castShadow = true;
    cupGroup.add(outerShieldCap);

    // Recessed acoustic driver cloth core inside the plush leather cushion
    const driverCore = new THREE.Mesh(
      new THREE.CylinderGeometry(1.88, 2.1, 0.56, 36),
      cupDriverMat,
    );
    driverCore.scale.set(cupScaleV, 1.0, cupScaleD);
    driverCore.position.y = -0.58;
    cupGroup.add(driverCore);

    // Plush pebbled-leather vertical-oval earpad meeting outer dome seamlessly
    const earpad = new THREE.Mesh(
      new THREE.TorusGeometry(2.04, 0.84, 24, 48),
      hpLeatherMat,
    );
    earpad.rotation.x = Math.PI / 2;
    earpad.scale.set(cupScaleV, cupScaleD, 1.04);
    earpad.position.y = -0.78;
    earpad.castShadow = true;
    earpad.receiveShadow = true;
    cupGroup.add(earpad);

    // Hairline metallic accent seam where earpad meets sculpted matte-black shell
    const trimRing = new THREE.Mesh(
      new THREE.TorusGeometry(2.86, 0.055, 10, 48),
      hpAccentMetalMat,
    );
    trimRing.rotation.x = Math.PI / 2;
    trimRing.scale.set(cupScaleV, cupScaleD, 1.0);
    trimRing.position.y = -0.16;
    cupGroup.add(trimRing);

    // Smooth closed contoured matte-black outer shell
    const outerShell = new THREE.Mesh(cupOuterGeo, hpMatteBlackMat);
    outerShell.scale.set(cupScaleV, 1.0, cupScaleD);
    outerShell.position.y = 0.0;
    outerShell.castShadow = true;
    outerShell.receiveShadow = true;
    cupGroup.add(outerShell);

    if (side === 1) {
      const powerBtn = new THREE.Mesh(
        new THREE.CylinderGeometry(0.2, 0.2, 0.22, 12),
        hpMatteBlackMat,
      );
      powerBtn.rotation.x = Math.PI / 2;
      powerBtn.position.set(1.75, 0.52, 2.22);
      cupGroup.add(powerBtn);

      const volRocker = new THREE.Mesh(
        new RoundedBoxGeometry(0.32, 0.2, 1.05, 2, 0.08),
        hpMatteBlackMat,
      );
      volRocker.rotation.y = 0.42;
      volRocker.position.set(2.35, 0.42, 1.55);
      cupGroup.add(volRocker);

      const ledDot = new THREE.Mesh(
        new THREE.SphereGeometry(0.11, 10, 10),
        hpStatusMat,
      );
      ledDot.position.set(1.32, 0.48, 2.42);
      cupGroup.add(ledDot);
    }
  });

  // 3) Black Pebbled-Leather Earbuds Charging Case resting centered on oak base front
  const earbudsGroup = new THREE.Group();
  earbudsGroup.position.set(0, 1.85, 2.8);
  earbudsGroup.rotation.y = -0.22;
  hpGroup.add(earbudsGroup);

  addContactShadow(earbudsGroup, contactTex, 5.4, 4.2, 0.02, 0.34);

  const earbudsBody = new THREE.Mesh(
    new RoundedBoxGeometry(4.45, 2.35, 3.25, 4, 0.92),
    caseLeatherMat,
  );
  earbudsBody.position.y = 1.175;
  earbudsBody.castShadow = true;
  earbudsBody.receiveShadow = true;
  earbudsGroup.add(earbudsBody);

  // Subtle horizontal lid parting groove around upper third
  const lidSeam = new THREE.Mesh(
    new RoundedBoxGeometry(4.49, 0.1, 3.29, 2, 0.04),
    new THREE.MeshStandardMaterial({ color: 0x0a0b0d, roughness: 0.9 }),
  );
  lidSeam.position.y = 1.62;
  earbudsGroup.add(lidSeam);

  // Side lanyard / carabiner loop nub matching photo
  const sideLoop = new THREE.Mesh(
    new THREE.TorusGeometry(0.3, 0.11, 10, 18),
    hpMatteBlackMat,
  );
  sideLoop.rotation.x = Math.PI / 2;
  sideLoop.position.set(2.26, 1.56, -0.35);
  earbudsGroup.add(sideLoop);

  // Silver-rimmed oval USB-C charging port facing front of earbuds case
  const usbcOuterRim = new THREE.Mesh(
    new RoundedBoxGeometry(1.18, 0.56, 0.18, 3, 0.24),
    brushedAlumMat,
  );
  usbcOuterRim.position.set(0, 0.95, 1.59);
  earbudsGroup.add(usbcOuterRim);

  const usbcRecess = new THREE.Mesh(
    new RoundedBoxGeometry(0.86, 0.3, 0.2, 2, 0.13),
    new THREE.MeshStandardMaterial({ color: 0x090a0d, roughness: 0.85 }),
  );
  usbcRecess.position.set(0, 0.95, 1.61);
  earbudsGroup.add(usbcRecess);

  const usbcPinBar = new THREE.Mesh(
    new THREE.BoxGeometry(0.54, 0.08, 0.22),
    brushedAlumMat,
  );
  usbcPinBar.position.set(0, 0.95, 1.61);
  earbudsGroup.add(usbcPinBar);

  const hpProxy = new THREE.Mesh(
    new THREE.BoxGeometry(13.6, 26.2, 15.2),
    new THREE.MeshBasicMaterial({ visible: false }),
  );
  hpProxy.position.set(0, 13.1, 0);
  hpGroup.add(hpProxy);

  group.add(hpGroup);
  interactives.push({
    id: 'headphones',
    kind: 'headphones',
    label: PORTFOLIO_DATA.hoverLabels.headphones,
    group: hpGroup,
    hitProxies: [hpProxy, oakBase, oakPost, oakRestArm, earbudsBody],
  });

  // =========================================================================
  // 7. WARM IVORY COFFEE "S" MONOGRAM MUG ON WALNUT COASTER (x=41, y=0, z=29.5)
  //    Interactive click animates lifting & tilting for a sip + auto-refill when empty
  // =========================================================================
  const mugGroup = new THREE.Group();
  mugGroup.position.set(41, 0, 29.5);
  mugGroup.rotation.y = -0.24;
  addContactShadow(mugGroup, contactTex, 9.8, 9.8, 0.02, 0.3);

  const coaster = new THREE.Mesh(
    new THREE.CylinderGeometry(4.2, 4.3, 0.35, 28),
    new THREE.MeshStandardMaterial({ color: 0x9b704c, roughness: 0.84 }),
  );
  coaster.position.y = 0.18;
  coaster.receiveShadow = true;
  mugGroup.add(coaster);

  // Lift & sip pivot keeps coaster grounded while lifting/tilting cup
  const mugLiftPivot = new THREE.Group();
  mugGroup.add(mugLiftPivot);

  const mugProfile = [
    new THREE.Vector2(0, 0.35),
    new THREE.Vector2(3.0, 0.35),
    new THREE.Vector2(3.25, 6.7),
    new THREE.Vector2(3.05, 6.85),
    new THREE.Vector2(2.85, 6.7),
    new THREE.Vector2(2.65, 1.0),
    new THREE.Vector2(0, 1.0),
  ];
  const mugMat = new THREE.MeshPhysicalMaterial({
    color: 0xe9d9bf,
    roughness: 0.24,
    clearcoat: 0.72,
  });
  const mugMesh = new THREE.Mesh(new THREE.LatheGeometry(mugProfile, 32), mugMat);
  mugMesh.castShadow = true;
  mugLiftPivot.add(mugMesh);

  // Curved front-facing "S" monogram crest decal wrapping cleanly on +Z exterior
  const monogramTex = createMugMonogramTexture(anisotropy);
  const mugLogoPatch = new THREE.Mesh(
    new THREE.CylinderGeometry(3.26, 3.16, 4.4, 24, 1, true, -0.58, 1.16),
    new THREE.MeshStandardMaterial({
      map: monogramTex,
      transparent: true,
      roughness: 0.28,
      metalness: 0.02,
      depthWrite: false,
    }),
  );
  mugLogoPatch.position.y = 3.7;
  mugLiftPivot.add(mugLogoPatch);

  // Textured light-brown bubbled coffee crema/foam surface (matte, zero white glare)
  const coffeeFoamTex = createCoffeeFoamTextures(anisotropy);
  const coffeeSurface = new THREE.Mesh(
    new THREE.CircleGeometry(2.86, 36),
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: coffeeFoamTex.map,
      bumpMap: coffeeFoamTex.bumpMap,
      bumpScale: 0.048,
      roughness: 0.94,
      metalness: 0.0,
      envMapIntensity: 0.05,
    }),
  );
  coffeeSurface.rotation.x = -Math.PI / 2;
  coffeeSurface.position.y = 6.12;
  mugLiftPivot.add(coffeeSurface);

  const handleCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(3.15, 5.4, 0),
    new THREE.Vector3(4.8, 4.8, 0),
    new THREE.Vector3(4.7, 2.4, 0),
    new THREE.Vector3(3.15, 1.8, 0),
  ]);
  const mugHandle = new THREE.Mesh(
    new THREE.TubeGeometry(handleCurve, 18, 0.38, 10, false),
    mugMat,
  );
  mugHandle.castShadow = true;
  mugLiftPivot.add(mugHandle);

  const mugProxy = new THREE.Mesh(
    new THREE.CylinderGeometry(4.4, 4.4, 7.6, 18),
    new THREE.MeshBasicMaterial({ visible: false }),
  );
  mugProxy.position.y = 3.6;
  mugGroup.add(mugProxy);

  group.add(mugGroup);
  interactives.push({
    id: 'mug',
    kind: 'mug',
    label: PORTFOLIO_DATA.hoverLabels.mug,
    group: mugGroup,
    hitProxies: [mugProxy, mugMesh, coffeeSurface],
  });

  // =========================================================================
  // 8. ENLARGED TABLETOP PHOTO FRAME WITH MATTE BLACK BORDERS & REALISTIC EASEL STAND
  //    x=-77.5, y=0, z=3.5, rotY=0.48 — Image customizable via PORTFOLIO_DATA.photoFrame.imageUrl
  // =========================================================================
  const photoFrameGroup = new THREE.Group();
  photoFrameGroup.position.set(-77.5, 0, 3.5);
  photoFrameGroup.rotation.y = 0.48;
  addContactShadow(photoFrameGroup, contactTex, 11.4, 8.4, 0.02, 0.36);

  const frameTilt = -0.24;
  const framePivot = new THREE.Group();
  framePivot.position.set(0, 0.11, 0.35);
  framePivot.rotation.x = frameTilt;

  const blackFrameMat = new THREE.MeshStandardMaterial({
    color: 0x14161a,
    roughness: 0.58,
    metalness: 0.08,
  });
  const blackFrameInnerMat = new THREE.MeshStandardMaterial({
    color: 0x1e2228,
    roughness: 0.52,
    metalness: 0.12,
  });
  const backingVelvetMat = new THREE.MeshStandardMaterial({
    color: 0x1b1d22,
    roughness: 0.9,
    metalness: 0.02,
  });

  const frameOuter = new THREE.Mesh(
    new RoundedBoxGeometry(9.6, 11.8, 0.84, 3, 0.15),
    blackFrameMat,
  );
  frameOuter.position.y = 5.9;
  frameOuter.castShadow = true;
  frameOuter.receiveShadow = true;
  framePivot.add(frameOuter);

  const frameInnerTrim = new THREE.Mesh(
    new RoundedBoxGeometry(8.85, 11.05, 0.88, 2, 0.06),
    blackFrameInnerMat,
  );
  frameInnerTrim.position.y = 5.9;
  framePivot.add(frameInnerTrim);

  // Recessed dark velvet backing plate + 4 brass corner swivel clips on rear
  const rearBacking = new THREE.Mesh(
    new THREE.BoxGeometry(8.7, 10.9, 0.14),
    backingVelvetMat,
  );
  rearBacking.position.set(0, 5.9, -0.44);
  framePivot.add(rearBacking);

  [
    [-3.7, 10.6],
    [3.7, 10.6],
    [-3.7, 1.2],
    [3.7, 1.2],
  ].forEach(([cx, cy]) => {
    const clip = new THREE.Mesh(
      new THREE.BoxGeometry(0.45, 0.2, 0.08),
      brassMat,
    );
    clip.position.set(cx, cy, -0.52);
    clip.rotation.z = Math.sign(cx) * 0.45;
    framePivot.add(clip);
  });

  // Brass hinge plate attached to upper-center rear backing
  const hingePlateYLocal = 7.4;
  const hingePlateZLocal = -0.52;
  const rearHingePlate = new THREE.Mesh(
    new RoundedBoxGeometry(2.6, 0.9, 0.18, 2, 0.04),
    brassMat,
  );
  rearHingePlate.position.set(0, hingePlateYLocal, hingePlateZLocal);
  framePivot.add(rearHingePlate);

  const photoTex = createPhotoFrameTexture(anisotropy, options?.onTextureLoaded);
  const photoArtMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(8.55, 10.75),
    new THREE.MeshStandardMaterial({
      map: photoTex,
      roughness: 0.64,
      metalness: 0.02,
      envMapIntensity: 0.25,
    }),
  );
  photoArtMesh.position.set(0, 5.9, 0.455);
  framePivot.add(photoArtMesh);

  // Compute exact world/group coordinate of rear hinge & mid-back anchor for flush desk-resting easel stand
  const toGroupSpace = (ly: number, lz: number) =>
    new THREE.Vector3(
      0,
      framePivot.position.y + ly * Math.cos(frameTilt) - lz * Math.sin(frameTilt),
      framePivot.position.z + ly * Math.sin(frameTilt) + lz * Math.cos(frameTilt),
    );

  const hingePt = toGroupSpace(hingePlateYLocal, hingePlateZLocal);
  const footPt = new THREE.Vector3(0, 0.12, -5.2);
  const legVec = new THREE.Vector3().subVectors(footPt, hingePt);
  const legLen = legVec.length();

  // Tapered easel leg extending cleanly from brass hinge to rubber foot flush on desk (y = 0)
  const easelLegGeo = new THREE.BoxGeometry(1.75, legLen, 0.34);
  const easelPosAttr = easelLegGeo.attributes.position;
  for (let i = 0; i < easelPosAttr.count; i++) {
    const py = easelPosAttr.getY(i);
    const tTop = (py + legLen / 2) / legLen; // 0 = bottom foot, 1 = top hinge
    const taper = THREE.MathUtils.lerp(0.76, 1.18, tTop);
    easelPosAttr.setX(i, easelPosAttr.getX(i) * taper);
  }
  easelLegGeo.computeVertexNormals();

  const easelLeg = new THREE.Mesh(easelLegGeo, backingVelvetMat);
  easelLeg.position.copy(hingePt).addScaledVector(legVec, 0.5);
  easelLeg.quaternion.setFromUnitVectors(
    new THREE.Vector3(0, 1, 0),
    hingePt.clone().sub(footPt).normalize(),
  );
  easelLeg.castShadow = true;
  photoFrameGroup.add(easelLeg);

  // Brass hinge barrel pin + anti-slip rubber foot pad + folding brass stay arm
  const hingePin = new THREE.Mesh(
    new THREE.CylinderGeometry(0.18, 0.18, 2.2, 12),
    brassMat,
  );
  hingePin.rotation.z = Math.PI / 2;
  hingePin.position.copy(hingePt);
  photoFrameGroup.add(hingePin);

  const rubberFootPad = new THREE.Mesh(
    new RoundedBoxGeometry(1.45, 0.22, 0.85, 2, 0.05),
    blackFrameMat,
  );
  rubberFootPad.position.set(0, 0.11, footPt.z);
  rubberFootPad.castShadow = true;
  photoFrameGroup.add(rubberFootPad);

  const midBackPt = toGroupSpace(3.4, -0.52);
  const legStayPt = new THREE.Vector3().lerpVectors(hingePt, footPt, 0.54);
  const stayVec = new THREE.Vector3().subVectors(legStayPt, midBackPt);
  const stayArm = new THREE.Mesh(
    new THREE.CylinderGeometry(0.09, 0.09, stayVec.length(), 8),
    brassMat,
  );
  stayArm.position.copy(midBackPt).addScaledVector(stayVec, 0.5);
  stayArm.quaternion.setFromUnitVectors(
    new THREE.Vector3(0, 1, 0),
    stayVec.clone().normalize(),
  );
  photoFrameGroup.add(stayArm);

  const photoAnchor = new THREE.Object3D();
  photoAnchor.position.set(0, 5.9, 0.55);
  framePivot.add(photoAnchor);

  const photoProxy = new THREE.Mesh(
    new THREE.BoxGeometry(10.6, 12.6, 6.2),
    new THREE.MeshBasicMaterial({ visible: false }),
  );
  photoProxy.position.set(0, 6.0, -1.6);
  photoFrameGroup.add(photoProxy);
  photoFrameGroup.add(framePivot);

  group.add(photoFrameGroup);
  interactives.push({
    id: 'photoFrame',
    kind: 'photoFrame',
    label: PORTFOLIO_DATA.hoverLabels.photoFrame,
    group: photoFrameGroup,
    hitProxies: [photoProxy, frameOuter, photoArtMesh, easelLeg],
    hoverLiftCm: 0.42,
    getFocusInfo: (): ObjectBoundsInfo => {
      photoAnchor.updateWorldMatrix(true, false);
      photoAnchor.getWorldPosition(_pos);
      photoAnchor.getWorldQuaternion(_quat);
      _norm.set(0, 0, 1).applyQuaternion(_quat).normalize();
      return {
        center: { x: _pos.x, y: _pos.y, z: _pos.z },
        size: { x: 10.2, y: 12.4, z: 3.5 },
        faceNormal: { x: _norm.x, y: _norm.y, z: _norm.z },
        surfaceWidth: 10.8,
        surfaceHeight: 13.0,
        fillRatio: 0.74,
      };
    },
  });

  // =========================================================================
  // 9. SIX FRAMELESS ARTISTIC WALL POSTERS (1.6x LARGER, +25% HIGHER, +50% FARTHER FROM CPU)
  //    Centered at (166.0, 44.0, -47.3) — CPU right edge ~89.2 -> ~27.6 cm gap
  // =========================================================================
  const postersCenter = { x: 166.0, y: 44.0, z: -47.3 };
  const postersGroup = new THREE.Group();
  postersGroup.name = 'WallPosters';
  postersGroup.position.set(postersCenter.x, postersCenter.y, postersCenter.z);

  const posterSlots: { x: number; y: number; w: number; h: number }[] = [
    { x: 131.8, y: 67.5, w: 30.0, h: 23.6 }, // Col 1 Top: Landscape
    { x: 131.8, y: 30.1, w: 30.0, h: 42.8 }, // Col 1 Bottom: Portrait
    { x: 166.0, y: 57.9, w: 30.0, h: 42.8 }, // Col 2 Top: Portrait
    { x: 166.0, y: 20.5, w: 30.0, h: 23.6 }, // Col 2 Bottom: Landscape
    { x: 200.2, y: 67.5, w: 30.0, h: 23.6 }, // Col 3 Top: Landscape
    { x: 200.2, y: 30.1, w: 30.0, h: 42.8 }, // Col 3 Bottom: Portrait
  ];

  const posterStockEdgeMat = new THREE.MeshStandardMaterial({
    color: 0xd8cebc,
    roughness: 0.88,
    metalness: 0.0,
  });
  const posterTapeMat = new THREE.MeshStandardMaterial({
    color: 0xd5be98,
    transparent: true,
    opacity: 0.88,
    roughness: 0.84,
  });

  const posterUpdaters = new Map<string, (likes: number, liked: boolean) => void>();

  PORTFOLIO_DATA.wallPosters.slice(0, 6).forEach((poster, idx) => {
    const slot = posterSlots[idx] ?? posterSlots[0];
    const pGroup = new THREE.Group();
    pGroup.position.set(slot.x - postersCenter.x, slot.y - postersCenter.y, 0);

    // Soft wall contact shadow behind heavyweight archival paper sheet
    const pShadow = new THREE.Mesh(
      new THREE.PlaneGeometry(slot.w + 3.0, slot.h + 3.0),
      new THREE.MeshBasicMaterial({
        map: contactTex,
        transparent: true,
        opacity: 0.36,
        depthWrite: false,
      }),
    );
    pShadow.position.set(0.22, -0.4, -0.14);
    pGroup.add(pShadow);

    // Heavyweight archival paper sheet (0.24 cm)
    const pSheet = new THREE.Mesh(
      new THREE.BoxGeometry(slot.w, slot.h, 0.24),
      posterStockEdgeMat,
    );
    pSheet.castShadow = true;
    pSheet.receiveShadow = true;
    pGroup.add(pSheet);

    const initialLikes = options?.initialPosterLikes?.likes[poster.id] ?? poster.defaultLikes;
    const initialLiked = Boolean(options?.initialPosterLikes?.liked[poster.id]);
    const posterTexHandle = createWallPosterTexture(
      poster,
      initialLikes,
      initialLiked,
      anisotropy,
      options?.onTextureLoaded,
    );
    posterUpdaters.set(poster.id, posterTexHandle.redraw);

    const posterPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(slot.w, slot.h),
      new THREE.MeshStandardMaterial({
        map: posterTexHandle.texture,
        roughness: 0.9,
        metalness: 0.0,
        envMapIntensity: 0.08,
      }),
    );
    posterPlane.position.z = 0.132;
    pGroup.add(posterPlane);

    // Corner masking-tape tabs scaled proportionally with larger poster format
    [-1, 1].forEach((corner) => {
      const tape = new THREE.Mesh(
        new THREE.PlaneGeometry(3.1, 0.92),
        posterTapeMat,
      );
      tape.position.set(
        corner * (slot.w * 0.5 - 1.05),
        slot.h * 0.5 - 0.22,
        0.15,
      );
      tape.rotation.z = corner * -0.58;
      pGroup.add(tape);
    });

    const posterAnchor = new THREE.Object3D();
    posterAnchor.position.set(0, 0, 0.35);
    pGroup.add(posterAnchor);

    const posterProxy = new THREE.Mesh(
      new THREE.BoxGeometry(slot.w + 1.0, slot.h + 1.0, 0.7),
      new THREE.MeshBasicMaterial({ visible: false }),
    );
    pGroup.add(posterProxy);

    postersGroup.add(pGroup);
    interactives.push({
      id: `poster-${poster.id}`,
      kind: 'poster',
      posterId: poster.id,
      label: `Poster — ${poster.title} · ♥ ${initialLikes}`,
      group: pGroup,
      hitProxies: [posterProxy, posterPlane],
      hoverLiftCm: 0,
      hoverZCm: 0.48,
      getFocusInfo: (): ObjectBoundsInfo => {
        posterAnchor.updateWorldMatrix(true, false);
        posterAnchor.getWorldPosition(_pos);
        posterAnchor.getWorldQuaternion(_quat);
        _norm.set(0, 0, 1).applyQuaternion(_quat).normalize();
        return {
          center: { x: _pos.x, y: _pos.y, z: _pos.z },
          size: { x: slot.w + 1.6, y: slot.h + 1.6, z: 1.5 },
          faceNormal: { x: _norm.x, y: _norm.y, z: _norm.z },
          surfaceWidth: slot.w + 3.2,
          surfaceHeight: slot.h + 3.2,
          fillRatio: 0.78,
        };
      },
    });
  });

  const galleryAnchor = new THREE.Object3D();
  galleryAnchor.position.set(0, 0, 0.4);
  postersGroup.add(galleryAnchor);

  const galleryProxy = new THREE.Mesh(
    new THREE.BoxGeometry(100.4, 72.6, 1.0),
    new THREE.MeshBasicMaterial({ visible: false }),
  );
  postersGroup.add(galleryProxy);

  group.add(postersGroup);

  interactives.push({
    id: 'poster-gallery',
    kind: 'poster',
    label: PORTFOLIO_DATA.hoverLabels.posterGallery,
    group: postersGroup,
    hitProxies: [galleryProxy],
    hoverLiftCm: 0,
    hoverZCm: 0.42,
    getFocusInfo: (): ObjectBoundsInfo => {
      galleryAnchor.updateWorldMatrix(true, false);
      galleryAnchor.getWorldPosition(_pos);
      galleryAnchor.getWorldQuaternion(_quat);
      _norm.set(0, 0, 1).applyQuaternion(_quat).normalize();
      return {
        center: { x: _pos.x, y: _pos.y, z: _pos.z },
        size: { x: 100.4, y: 72.6, z: 2.0 },
        faceNormal: { x: _norm.x, y: _norm.y, z: _norm.z },
        surfaceWidth: 104.0,
        surfaceHeight: 75.0,
        fillRatio: 0.78,
      };
    },
  });

  // =========================================================================
  // 10. CENTERED SINGLE-ROW WALNUT SHELF ABOVE BED (~80% OF 108cm HEADBOARD)
  //     + ENLARGED LABEL-FREE PERPETUAL CALENDAR
  //     + CURATED ILLUSTRATED BOOKS (COMICS, EXPERIMENTAL, SCIENCE, FICTION)
  //     + RECESSED UNDER-SHELF SPOTLIGHTS
  // =========================================================================
  const shelfGroup = new THREE.Group();
  shelfGroup.name = 'BedWallShelf';
  // Headboard center x=-166, width=108 -> 80% = 86.4cm, top surface at y=45.5 (25.5cm above headboard)
  shelfGroup.position.set(-166.0, 45.5, -47.9);
  group.add(shelfGroup);

  const shelfWalnutTex = createWalnutTextures(anisotropy);
  const shelfWoodMat = new THREE.MeshStandardMaterial({
    color: 0xc2a182,
    map: shelfWalnutTex.map,
    bumpMap: shelfWalnutTex.bumpMap,
    bumpScale: 0.032,
    roughness: 0.46,
    metalness: 0.04,
  });

  const calFrameBlackMat = new THREE.MeshStandardMaterial({
    color: 0x17191d,
    roughness: 0.42,
    metalness: 0.56,
  });

  // Single-row walnut floating shelf plank (86.4 cm wide = 80% of 108 cm headboard)
  const singleShelfPlank = new THREE.Mesh(
    new RoundedBoxGeometry(86.4, 2.8, 18.6, 3, 0.26),
    shelfWoodMat,
  );
  singleShelfPlank.position.set(0, -1.4, 9.3);
  singleShelfPlank.castShadow = true;
  singleShelfPlank.receiveShadow = true;
  shelfGroup.add(singleShelfPlank);

  // Subtle chamfered brass front accent trim inlay along the floating shelf rail
  const shelfBrassInlay = new THREE.Mesh(
    new RoundedBoxGeometry(85.2, 0.34, 0.28, 2, 0.06),
    brassMat,
  );
  shelfBrassInlay.position.set(0, -1.4, 18.58);
  shelfGroup.add(shelfBrassInlay);

  // Enlarged Automatic 4-Drum Perpetual Calendar on left end of shelf (no nameplate plaque)
  const calGroup = new THREE.Group();
  calGroup.position.set(-32.2, 0, 8.6);
  calGroup.rotation.y = 0.14;
  calGroup.scale.setScalar(1.42);
  shelfGroup.add(calGroup);

  addContactShadow(calGroup, contactTex, 13.0, 9.5, 0.02, 0.34);

  const calWoodBaseMat = new THREE.MeshStandardMaterial({
    color: 0x3b1f14,
    roughness: 0.38,
    metalness: 0.06,
  });

  const calPlinth = new THREE.Mesh(
    new RoundedBoxGeometry(11.8, 2.15, 8.2, 3, 0.16),
    calWoodBaseMat,
  );
  calPlinth.position.y = 1.075;
  calPlinth.castShadow = true;
  calPlinth.receiveShadow = true;
  calGroup.add(calPlinth);

  const calTray = new THREE.Mesh(
    new RoundedBoxGeometry(10.0, 0.45, 5.8, 2, 0.08),
    calFrameBlackMat,
  );
  calTray.position.y = 2.35;
  calGroup.add(calTray);

  const sidePlateGeo = new RoundedBoxGeometry(0.28, 3.8, 4.4, 2, 0.06);
  [-4.72, 4.72].forEach((sx) => {
    const bracket = new THREE.Mesh(sidePlateGeo, calFrameBlackMat);
    bracket.position.set(sx, 4.15, 0);
    calGroup.add(bracket);
  });

  const calAxle = new THREE.Mesh(
    new THREE.CylinderGeometry(0.18, 0.18, 10.6, 12),
    brushedAlumMat,
  );
  calAxle.rotation.z = Math.PI / 2;
  calAxle.position.set(0.25, 5.15, 0);
  calGroup.add(calAxle);

  const calBrassKnob = new THREE.Mesh(
    new THREE.CylinderGeometry(0.46, 0.46, 0.85, 18),
    brassMat,
  );
  calBrassKnob.rotation.z = Math.PI / 2;
  calBrassKnob.position.set(5.32, 5.15, 0);
  calGroup.add(calBrassKnob);

  const calPinDot = new THREE.Mesh(
    new THREE.SphereGeometry(0.16, 10, 10),
    brassMat,
  );
  calPinDot.position.set(0, 2.55, 2.86);
  calGroup.add(calPinDot);

  // 4 rotating cardstock drums (Month | Tens | Ones | Weekday) with enlarged high-contrast typography
  const drumRadius = 2.65;
  const drumWindowPitch = 0.24;
  const drumConfigs: {
    key: 'month' | 'tens' | 'ones' | 'weekday';
    items: readonly string[];
    x: number;
    width: number;
    fontPx: number;
  }[] = [
    { key: 'month', items: CALENDAR_MONTHS, x: -2.95, width: 2.75, fontPx: 82 },
    { key: 'tens', items: CALENDAR_TENS, x: -0.78, width: 1.48, fontPx: 98 },
    { key: 'ones', items: CALENDAR_ONES, x: 0.78, width: 1.48, fontPx: 98 },
    { key: 'weekday', items: CALENDAR_WEEKDAYS, x: 2.95, width: 2.75, fontPx: 82 },
  ];

  const drumPivots: Record<'month' | 'tens' | 'ones' | 'weekday', THREE.Group> = {
    month: new THREE.Group(),
    tens: new THREE.Group(),
    ones: new THREE.Group(),
    weekday: new THREE.Group(),
  };

  drumConfigs.forEach((cfg) => {
    const pivot = drumPivots[cfg.key];
    pivot.position.set(cfg.x, 5.15, 0);
    calGroup.add(pivot);

    const drumTex = createCalendarDrumTexture(cfg.items, anisotropy, cfg.fontPx);
    const drumSideMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: drumTex,
      roughness: 0.84,
      metalness: 0.02,
    });
    const drumEndMat = new THREE.MeshStandardMaterial({
      color: 0xe6e0d4,
      roughness: 0.84,
      metalness: 0.02,
    });

    const drumMesh = new THREE.Mesh(
      new THREE.CylinderGeometry(drumRadius, drumRadius, cfg.width, 40),
      [drumSideMat, drumEndMat, drumEndMat],
    );
    drumMesh.rotation.z = Math.PI / 2;
    drumMesh.castShadow = true;
    pivot.add(drumMesh);
  });

  const bezelFrame = new THREE.Group();
  bezelFrame.position.set(0, 5.15, 0);
  bezelFrame.rotation.x = -drumWindowPitch;

  const bezelZ = drumRadius + 0.14;
  const bezelW = 9.5;
  const bezelH = 2.34;
  const topBar = new THREE.Mesh(
    new THREE.BoxGeometry(bezelW, 0.15, 0.22),
    calFrameBlackMat,
  );
  topBar.position.set(0, bezelH / 2, bezelZ);
  bezelFrame.add(topBar);

  const bottomBar = new THREE.Mesh(
    new THREE.BoxGeometry(bezelW, 0.15, 0.22),
    calFrameBlackMat,
  );
  bottomBar.position.set(0, -bezelH / 2, bezelZ);
  bezelFrame.add(bottomBar);

  [-4.65, -1.56, 0.0, 1.56, 4.65].forEach((mx) => {
    const mullion = new THREE.Mesh(
      new THREE.BoxGeometry(0.15, bezelH + 0.12, 0.22),
      calFrameBlackMat,
    );
    mullion.position.set(mx, 0, bezelZ);
    bezelFrame.add(mullion);
  });

  [-4.68, 4.68].forEach((sx) => {
    const sideArm = new THREE.Mesh(
      new THREE.BoxGeometry(0.2, 0.36, bezelZ + 0.35),
      calFrameBlackMat,
    );
    sideArm.position.set(sx, 0, bezelZ / 2);
    bezelFrame.add(sideArm);
  });
  calGroup.add(bezelFrame);

  let lastCalendarKey = '';
  const refreshCalendarDate = (now: Date = new Date()) => {
    const state = getPerpetualCalendarState(
      now,
      PORTFOLIO_DATA.workspaceMeta.clockTimeZone,
    );
    if (state.dateKey === lastCalendarKey) return;
    lastCalendarKey = state.dateKey;
    drumPivots.month.rotation.x = getCalendarDrumRotationX(
      state.monthIndex,
      CALENDAR_MONTHS.length,
      drumWindowPitch,
    );
    drumPivots.tens.rotation.x = getCalendarDrumRotationX(
      state.tensSlotIndex,
      CALENDAR_TENS.length,
      drumWindowPitch,
    );
    drumPivots.ones.rotation.x = getCalendarDrumRotationX(
      state.onesSlotIndex,
      CALENDAR_ONES.length,
      drumWindowPitch,
    );
    drumPivots.weekday.rotation.x = getCalendarDrumRotationX(
      state.weekdayIndex,
      CALENDAR_WEEKDAYS.length,
      drumWindowPitch,
    );
  };
  refreshCalendarDate();

  // Sleek brass & matte-black bookends flanking the upright book collection
  const addShelfBookend = (bx: number, sideDir: 1 | -1) => {
    const beGroup = new THREE.Group();
    beGroup.position.set(bx, 0, 9.2);

    const uprightPlate = new THREE.Mesh(
      new RoundedBoxGeometry(0.55, 13.4, 9.6, 2, 0.12),
      calFrameBlackMat,
    );
    uprightPlate.position.y = 6.7;
    uprightPlate.castShadow = true;
    beGroup.add(uprightPlate);

    const footTongue = new THREE.Mesh(
      new RoundedBoxGeometry(4.2, 0.28, 9.6, 2, 0.06),
      brassMat,
    );
    footTongue.position.set(sideDir * 1.85, 0.14, 0);
    beGroup.add(footTongue);

    shelfGroup.add(beGroup);
  };

  addShelfBookend(-19.8, 1);

  // Build curated library books from PORTFOLIO_DATA.shelfBooks
  const uprightBooks = PORTFOLIO_DATA.shelfBooks.filter(
    (b) => b.displayMode === 'upright',
  );
  const showcaseBooks = PORTFOLIO_DATA.shelfBooks.filter(
    (b) => b.displayMode === 'showcase',
  );

  let cursorX = -19.2;
  uprightBooks.forEach((book) => {
    const { spineTex, coverTex, pagesTex } = createBookSpineAndCoverTextures(
      book,
      anisotropy,
      options?.onTextureLoaded,
    );
    const spineMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: spineTex,
      roughness: 0.72,
      metalness: 0.02,
      envMapIntensity: 0.14,
    });
    const coverMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: coverTex,
      roughness: 0.68,
      metalness: 0.02,
      envMapIntensity: 0.14,
    });
    const pagesMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: pagesTex,
      roughness: 0.88,
      metalness: 0.0,
    });

    const bookMesh = new THREE.Mesh(
      new THREE.BoxGeometry(book.thicknessCm, book.heightCm, book.depthCm),
      [coverMat, coverMat, pagesMat, pagesMat, spineMat, coverMat],
    );
    const centerX = cursorX + book.thicknessCm / 2;
    bookMesh.position.set(centerX, book.heightCm / 2, 9.2);
    bookMesh.castShadow = true;
    bookMesh.receiveShadow = true;
    shelfGroup.add(bookMesh);

    cursorX += book.thicknessCm + 0.18;
  });

  addShelfBookend(cursorX + 0.35, -1);

  // Angled front-facing showcase books showing full authentic cover artwork
  const showcaseSlots = [
    { x: 13.8, z: 9.6, rotY: -0.06, tiltX: -0.18 },
    { x: 30.8, z: 9.8, rotY: -0.22, tiltX: -0.18 },
  ];

  showcaseBooks.forEach((book, idx) => {
    const slot = showcaseSlots[idx] ?? {
      x: 13.8 + idx * 17.0,
      z: 9.6,
      rotY: -0.12,
      tiltX: -0.18,
    };
    const { spineTex, coverTex, pagesTex } = createBookSpineAndCoverTextures(
      book,
      anisotropy,
      options?.onTextureLoaded,
    );
    const spineMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: spineTex,
      roughness: 0.72,
      metalness: 0.02,
      envMapIntensity: 0.14,
    });
    const coverMat = new THREE.MeshStandardMaterial({
      color: 0xe6e3dc,
      map: coverTex,
      roughness: 0.78,
      metalness: 0.01,
      envMapIntensity: 0.08,
    });
    const pagesMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: pagesTex,
      roughness: 0.88,
      metalness: 0.0,
    });

    const easelHolder = new THREE.Group();
    easelHolder.position.set(slot.x, 0, slot.z);
    easelHolder.rotation.y = slot.rotY;
    shelfGroup.add(easelHolder);

    // Minimalist brass easel display stand lip
    const easelBase = new THREE.Mesh(
      new RoundedBoxGeometry(9.4, 0.32, 6.2, 2, 0.06),
      calFrameBlackMat,
    );
    easelBase.position.set(0, 0.16, 0.4);
    easelHolder.add(easelBase);

    const frontLip = new THREE.Mesh(
      new RoundedBoxGeometry(9.4, 0.95, 0.36, 2, 0.06),
      brassMat,
    );
    frontLip.position.set(0, 0.56, 3.3);
    easelHolder.add(frontLip);

    // Propped hardcover book facing forward (+Z = illustrated Front Cover, -X = Spine, +X = Pages)
    const displayBook = new THREE.Mesh(
      new THREE.BoxGeometry(book.depthCm, book.heightCm, book.thicknessCm),
      [pagesMat, spineMat, pagesMat, pagesMat, coverMat, coverMat],
    );
    displayBook.position.set(0, book.heightCm * 0.5 + 0.25, 0.8);
    displayBook.rotation.x = slot.tiltX;
    displayBook.castShadow = true;
    displayBook.receiveShadow = true;
    easelHolder.add(displayBook);
  });

  // Subtle miniature under-shelf recessed puck spotlights + gallery front accent light (castShadow = false)
  const shelfSpotLights: THREE.SpotLight[] = [];
  const shelfPuckLedMats: THREE.MeshStandardMaterial[] = [];

  const addUnderShelfPuckLight = (
    px: number,
    py: number,
    pz: number,
    aimX: number,
    aimY: number,
    aimZ: number,
    intensity: number,
  ) => {
    const housing = new THREE.Mesh(
      new THREE.CylinderGeometry(1.15, 1.3, 0.52, 22),
      calFrameBlackMat,
    );
    housing.position.set(px, py, pz);
    shelfGroup.add(housing);

    const diffuserMat = new THREE.MeshStandardMaterial({
      color: 0xfff3d6,
      emissive: new THREE.Color(0xffcc7a),
      emissiveIntensity: 1.5,
      roughness: 0.25,
    });
    shelfPuckLedMats.push(diffuserMat);

    const lens = new THREE.Mesh(
      new THREE.CircleGeometry(0.95, 20),
      diffuserMat,
    );
    lens.rotation.x = Math.PI / 2;
    lens.position.set(px, py - 0.27, pz);
    shelfGroup.add(lens);

    const spot = new THREE.SpotLight(0xffdfb0, intensity, 95, Math.PI / 2.6, 0.88, 1.4);
    spot.castShadow = false;
    spot.position.set(px, py - 0.5, pz);
    spot.target.position.set(aimX, aimY, aimZ);
    shelfGroup.add(spot);
    shelfGroup.add(spot.target);
    shelfSpotLights.push(spot);
  };

  addUnderShelfPuckLight(-29.0, -2.9, 9.3, -29.0, -32.0, 14.0, 220);
  addUnderShelfPuckLight(0.0, -2.9, 9.3, 0.0, -32.0, 14.0, 220);
  addUnderShelfPuckLight(29.0, -2.9, 9.3, 29.0, -32.0, 14.0, 220);

  // Subtle architectural upper accent spot lighting calendar & book titles/covers softly without washing out bright covers
  const upperShelfAccentSpot = new THREE.SpotLight(0xffe7c2, 90, 88, Math.PI / 2.3, 0.9, 1.3);
  upperShelfAccentSpot.castShadow = false;
  upperShelfAccentSpot.position.set(0.0, 34.0, 28.0);
  upperShelfAccentSpot.target.position.set(0.0, 10.0, 9.0);
  shelfGroup.add(upperShelfAccentSpot);
  shelfGroup.add(upperShelfAccentSpot.target);
  shelfSpotLights.push(upperShelfAccentSpot);

  // Interactive shelf registration for centered single-row camera showcase
  const shelfAnchor = new THREE.Object3D();
  shelfAnchor.position.set(0.0, 11.2, 9.4);
  shelfGroup.add(shelfAnchor);

  const shelfProxy = new THREE.Mesh(
    new THREE.BoxGeometry(88.0, 28.0, 20.0),
    new THREE.MeshBasicMaterial({ visible: false }),
  );
  shelfProxy.position.set(0.0, 11.2, 9.4);
  shelfGroup.add(shelfProxy);

  interactives.push({
    id: 'shelf',
    kind: 'shelf',
    label: PORTFOLIO_DATA.hoverLabels.shelf,
    group: shelfGroup,
    hitProxies: [shelfProxy, singleShelfPlank],
    hoverLiftCm: 0.25,
    getFocusInfo: (): ObjectBoundsInfo => {
      shelfAnchor.updateWorldMatrix(true, false);
      shelfAnchor.getWorldPosition(_pos);
      shelfAnchor.getWorldQuaternion(_quat);
      _norm.set(0, 0.08, 1).applyQuaternion(_quat).normalize();
      return {
        center: { x: _pos.x, y: _pos.y, z: _pos.z },
        size: { x: 88, y: 26, z: 20 },
        faceNormal: { x: _norm.x, y: _norm.y, z: _norm.z },
        surfaceWidth: 92,
        surfaceHeight: 30,
        fillRatio: 0.78,
      };
    },
  });

  const selectNoteVisual = (noteId: string | null) => {
    noteUpdaters.forEach((entry, id) => {
      const selected = id === noteId;
      entry.redraw(selected);
      entry.group.position.z = selected ? 1.08 : 0.72;
    });
  };

  const updatePosterLikeVisual = (posterId: string, likes: number, liked: boolean) => {
    posterUpdaters.get(posterId)?.(likes, liked);
  };

  const setHeadphoneAudioVisual = (playing: boolean) => {
    if (playing) {
      hpStatusMat.color.setHex(0x10b981);
      hpStatusMat.emissive.setHex(0x10b981);
      hpStatusMat.emissiveIntensity = 2.0;
    } else {
      hpStatusMat.color.setHex(0x64748b);
      hpStatusMat.emissive.setHex(0x000000);
      hpStatusMat.emissiveIntensity = 0;
    }
  };

  const setCoffeeFillLevel = (level: number) => {
    const clamped = THREE.MathUtils.clamp(level, 0, 1);
    coffeeSurface.visible = clamped > 0.02;
    coffeeSurface.position.y = 1.15 + clamped * 4.95;
    const radScale = (2.66 + clamped * 0.22) / 2.85;
    coffeeSurface.scale.set(radScale, radScale, 1);
  };

  const setCoffeeMugPose = (liftY: number, tiltX: number, tiltZ: number) => {
    mugLiftPivot.position.y = liftY;
    mugLiftPivot.rotation.set(tiltX, 0, tiltZ);
  };

  return {
    group,
    interactives,
    lampGroup,
    notebookGroup,
    boardGroup,
    companionGroup,
    photoFrameGroup,
    postersGroup,
    shelfGroup,
    cactusGroup,
    hpGroup,
    mugGroup,
    lampSpotLight,
    lampBounceLight,
    lampBulbMat,
    lampBeamMat,
    lampLightConeMesh: lightConeMesh,
    lampSwitchCap,
    shelfSpotLights,
    shelfPuckLedMats,
    companionAnchor,
    cactusBodyGroup,
    cactusAnchor,
    selectNoteVisual,
    updatePosterLikeVisual,
    setNotebookHighlight: notebookTexHandle.refresh,
    setHeadphoneAudioVisual,
    setCoffeeFillLevel,
    setCoffeeMugPose,
    setCompanionGreetingPhase,
    refreshCalendarDate,
  };
}
