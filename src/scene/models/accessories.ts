import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { PORTFOLIO_DATA } from '../../data/portfolio';
import type { ObjectBoundsInfo } from '../cameraMath';
import {
  createContactShadowTexture,
  createCorkBoardTextures,
  createMugMonogramTexture,
  createNotebookPagesTexture,
  createStickyNoteTexture,
} from '../textures';
import type { InteractiveRegistration } from '../types';

export interface AccessoriesBuildResult {
  group: THREE.Group;
  interactives: InteractiveRegistration[];
  lampSpotLight: THREE.SpotLight;
  lampBounceLight: THREE.PointLight;
  lampBulbMat: THREE.MeshStandardMaterial;
  lampSwitchCap: THREE.Mesh;
  companionRightArmPivot: THREE.Group;
  companionHeadPivot: THREE.Group;
  companionEyeLeft: THREE.Mesh;
  companionEyeRight: THREE.Mesh;
  companionEyeMat: THREE.MeshStandardMaterial;
  companionAnchor: THREE.Object3D;
  cactusBodyGroup: THREE.Group;
  cactusAnchor: THREE.Object3D;
  selectNoteVisual: (noteId: string | null) => void;
  setNotebookHighlight: (spread: 'all' | 'left' | 'right') => void;
  setHeadphoneAudioVisual: (playing: boolean) => void;
  setCoffeeFillLevel: (level: number) => void;
  setCoffeeMugPose: (liftY: number, tiltX: number, tiltZ: number) => void;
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
): AccessoriesBuildResult {
  const group = new THREE.Group();
  group.name = 'WorkspaceAccessories';

  const interactives: InteractiveRegistration[] = [];
  const contactTex = createContactShadowTexture();

  const matteBlackMat = new THREE.MeshStandardMaterial({
    color: 0x1b1e24,
    roughness: 0.44,
    metalness: 0.65,
  });
  const brushedAlumMat = new THREE.MeshStandardMaterial({
    color: 0xc9ced6,
    roughness: 0.25,
    metalness: 0.86,
  });
  const brassMat = new THREE.MeshStandardMaterial({
    color: 0xc99c4a,
    roughness: 0.24,
    metalness: 0.92,
  });

  // =========================================================================
  // 1. UPGRADED TALL ARCHITECTURAL STUDIO DESK LAMP - Theme Controller
  //    Balanced position beside MacBook (-64.5, 0.34, 3.0), facing Notebook!
  //    Taller articulated twin-rod stem + ventilated bell shade (height ~39cm)
  // =========================================================================
  const lampGroup = new THREE.Group();
  lampGroup.position.set(-61.5, 0.34, 1.5);
  addContactShadow(lampGroup, contactTex, 14.5, 14.5, 0.03, 0.42);

  // Two-stepped heavy chamfered base + dual brass collar accents
  const lampBaseLower = new THREE.Mesh(
    new THREE.CylinderGeometry(5.3, 5.7, 1.05, 36),
    matteBlackMat,
  );
  lampBaseLower.position.y = 0.52;
  lampBaseLower.castShadow = true;
  lampBaseLower.receiveShadow = true;
  lampGroup.add(lampBaseLower);

  const lampBaseUpper = new THREE.Mesh(
    new THREE.CylinderGeometry(4.1, 4.7, 0.65, 36),
    matteBlackMat,
  );
  lampBaseUpper.position.y = 1.35;
  lampBaseUpper.castShadow = true;
  lampGroup.add(lampBaseUpper);

  const lampBaseTrim = new THREE.Mesh(
    new THREE.TorusGeometry(4.65, 0.14, 10, 36),
    brassMat,
  );
  lampBaseTrim.rotation.x = Math.PI / 2;
  lampBaseTrim.position.y = 1.08;
  lampGroup.add(lampBaseTrim);

  const lampStemCollar = new THREE.Mesh(
    new THREE.CylinderGeometry(1.4, 1.65, 1.1, 24),
    brassMat,
  );
  lampStemCollar.position.set(-1.1, 2.05, -0.8);
  lampGroup.add(lampStemCollar);

  const lampSwitchRing = new THREE.Mesh(
    new THREE.CylinderGeometry(0.92, 0.98, 0.42, 20),
    brassMat,
  );
  lampSwitchRing.position.set(2.2, 1.82, 2.3);
  lampGroup.add(lampSwitchRing);

  const lampSwitchCap = new THREE.Mesh(
    new THREE.CylinderGeometry(0.64, 0.64, 0.48, 20),
    new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.28, metalness: 0.45 }),
  );
  lampSwitchCap.position.set(2.2, 2.18, 2.3);
  lampGroup.add(lampSwitchCap);

  // Taller precision twin-rod lower architectural stem + dual clamps (~25.5cm height)
  [-0.6, 0.6].forEach((rx) => {
    const rod = new THREE.Mesh(
      new THREE.CylinderGeometry(0.34, 0.4, 25.8, 14),
      brushedAlumMat,
    );
    rod.position.set(-1.3 + rx, 14.3, -1.0);
    rod.rotation.z = 0.09;
    rod.rotation.x = 0.06;
    rod.castShadow = true;
    lampGroup.add(rod);
  });

  [9.5, 18.8].forEach((cy, idx) => {
    const clamp = new THREE.Mesh(
      new RoundedBoxGeometry(2.2, 0.95, 1.15, 2, 0.2),
      idx === 0 ? matteBlackMat : brassMat,
    );
    clamp.position.set(-1.2 - idx * 0.4, cy, -1.0);
    lampGroup.add(clamp);
  });

  // Machined brass mid-knuckle with side tension lock knobs
  const knuckle = new THREE.Mesh(
    new THREE.CylinderGeometry(1.05, 1.05, 2.3, 22),
    brassMat,
  );
  knuckle.rotation.x = Math.PI / 2;
  knuckle.position.set(-2.5, 26.8, -0.3);
  lampGroup.add(knuckle);

  const knuckleKnob = new THREE.Mesh(
    new THREE.CylinderGeometry(0.65, 0.65, 2.9, 16),
    matteBlackMat,
  );
  knuckleKnob.rotation.x = Math.PI / 2;
  knuckleKnob.position.set(-2.5, 26.8, -0.3);
  lampGroup.add(knuckleKnob);

  // Extended articulated cantilever boom arm rising up to y=36.4 with brass counterweight
  const upperArmStart = new THREE.Vector3(-5.0, 24.5, -2.0);
  const upperArmEnd = new THREE.Vector3(6.6, 36.2, 6.2);
  const upperArmDir = upperArmEnd.clone().sub(upperArmStart);
  const upperArmLen = upperArmDir.length();
  const upperArm = new THREE.Mesh(
    new THREE.CylinderGeometry(0.46, 0.52, upperArmLen, 16),
    matteBlackMat,
  );
  upperArm.position.copy(upperArmStart).addScaledVector(upperArmDir, 0.5);
  upperArm.quaternion.setFromUnitVectors(
    new THREE.Vector3(0, 1, 0),
    upperArmDir.clone().normalize(),
  );
  upperArm.castShadow = true;
  lampGroup.add(upperArm);

  const counterweight = new THREE.Mesh(
    new THREE.CylinderGeometry(1.02, 0.92, 2.4, 22),
    brassMat,
  );
  counterweight.position.copy(upperArmStart);
  counterweight.quaternion.copy(upperArm.quaternion);
  lampGroup.add(counterweight);

  // Double-tiered ventilated architectural bell shade aimed smoothly at Notebook (-45.5, 0.34, 22.5)
  const shadeGroup = new THREE.Group();
  shadeGroup.position.set(6.9, 35.8, 6.4);
  shadeGroup.rotation.set(0.38, 0.14, 0.44);

  const shadeFinial = new THREE.Mesh(
    new THREE.CylinderGeometry(0.75, 1.5, 2.5, 24),
    brassMat,
  );
  shadeFinial.position.y = 3.0;
  shadeGroup.add(shadeFinial);

  const shadeCrownCap = new THREE.Mesh(
    new THREE.CylinderGeometry(1.65, 2.55, 1.35, 28),
    matteBlackMat,
  );
  shadeCrownCap.position.y = 2.05;
  shadeGroup.add(shadeCrownCap);

  const shadeVentCollar = new THREE.Mesh(
    new THREE.CylinderGeometry(2.65, 2.7, 0.36, 28),
    brassMat,
  );
  shadeVentCollar.position.y = 1.35;
  shadeGroup.add(shadeVentCollar);

  const shadeProfile = [
    new THREE.Vector2(2.45, 1.5),
    new THREE.Vector2(4.4, 0.45),
    new THREE.Vector2(6.5, -2.55),
    new THREE.Vector2(6.1, -2.55),
    new THREE.Vector2(4.05, 0.25),
    new THREE.Vector2(2.2, 1.25),
  ];
  const shadeMesh = new THREE.Mesh(
    new THREE.LatheGeometry(shadeProfile, 36),
    matteBlackMat,
  );
  shadeMesh.castShadow = true;
  shadeGroup.add(shadeMesh);

  // Warm spun-brass inner lip ring visible inside shade bell
  const innerRim = new THREE.Mesh(
    new THREE.TorusGeometry(6.28, 0.13, 10, 36),
    brassMat,
  );
  innerRim.rotation.x = Math.PI / 2;
  innerRim.position.y = -2.48;
  shadeGroup.add(innerRim);

  const lampBulbMat = new THREE.MeshStandardMaterial({
    color: 0xfff3d1,
    emissive: new THREE.Color(0xffc76b),
    emissiveIntensity: 2.2,
    roughness: 0.2,
  });
  const bulbMesh = new THREE.Mesh(
    new THREE.SphereGeometry(1.9, 20, 16),
    lampBulbMat,
  );
  bulbMesh.position.y = -0.35;
  shadeGroup.add(bulbMesh);

  lampGroup.add(shadeGroup);

  // Primary warm SpotLight inside taller shade aimed cleanly at Notebook & center desk
  const lampSpotLight = new THREE.SpotLight(
    0xffdca0,
    920,
    270,
    Math.PI / 2.1,
    0.84,
    1.65,
  );
  lampSpotLight.position.set(-54.6, 35.0, 7.9);
  lampSpotLight.target.position.set(-40, 0.5, 22);
  if (enableShadows) {
    lampSpotLight.castShadow = true;
    lampSpotLight.shadow.mapSize.width = 1024;
    lampSpotLight.shadow.mapSize.height = 1024;
    lampSpotLight.shadow.camera.near = 6;
    lampSpotLight.shadow.camera.far = 185;
    lampSpotLight.shadow.bias = -0.0005;
  }

  // Warm ambient bounce light casting natural physical falloff onto back wall & room in Dark Mode
  const lampBounceLight = new THREE.PointLight(0xffcb7e, 60, 290, 1.35);
  lampBounceLight.position.set(-38, 40, -16);

  const lampProxy = new THREE.Mesh(
    new THREE.BoxGeometry(11.5, 39, 11.5),
    new THREE.MeshBasicMaterial({ visible: false }),
  );
  lampProxy.position.set(0.5, 19.5, 1.0);
  lampGroup.add(lampProxy);

  group.add(lampGroup);
  interactives.push({
    id: 'lamp',
    kind: 'lamp',
    label: 'Desk Lamp · Theme Switch',
    sublabel: 'Click to toggle Light / Dark room lighting',
    group: lampGroup,
    hitProxies: [lampProxy],
  });

  // =========================================================================
  // 2. OPEN PHYSICAL NOTEBOOK & BRASS PEN - "Skills" (x=-45.5, y=0.34, z=22.5)
  // =========================================================================
  const notebookGroup = new THREE.Group();
  notebookGroup.position.set(-45.5, 0.34, 22.5);
  notebookGroup.rotation.y = 0.09;
  addContactShadow(notebookGroup, contactTex, 36, 24, 0.02, 0.38);

  const coverMat = new THREE.MeshStandardMaterial({
    color: 0x263342,
    roughness: 0.78,
    metalness: 0.05,
  });
  const coverMesh = new THREE.Mesh(
    new RoundedBoxGeometry(33.2, 0.55, 22.8, 2, 0.16),
    coverMat,
  );
  coverMesh.position.y = 0.28;
  coverMesh.castShadow = true;
  coverMesh.receiveShadow = true;
  notebookGroup.add(coverMesh);

  const paperEdgeMat = new THREE.MeshStandardMaterial({
    color: 0xebe3d3,
    roughness: 0.85,
    metalness: 0.0,
  });
  const leftBlock = new THREE.Mesh(
    new RoundedBoxGeometry(15.6, 0.75, 21.6, 2, 0.08),
    paperEdgeMat,
  );
  leftBlock.position.set(-8.0, 0.86, 0);
  leftBlock.rotation.z = -0.015;
  leftBlock.receiveShadow = true;
  notebookGroup.add(leftBlock);

  const rightBlock = new THREE.Mesh(
    new RoundedBoxGeometry(15.6, 0.75, 21.6, 2, 0.08),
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
    new THREE.PlaneGeometry(31.2, 21.4, 24, 1),
    pagesMat,
  );
  const posAttr = spreadPlane.geometry.attributes.position;
  for (let i = 0; i < posAttr.count; i++) {
    const px = posAttr.getX(i);
    const normX = Math.abs(px) / 15.6;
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
    new THREE.MeshStandardMaterial({ color: 0xb91c1c, roughness: 0.65 }),
  );
  ribbon.position.set(0.5, 0.58, 12.2);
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
    label: 'Notebook · Skills',
    sublabel: 'Handwritten technical notes',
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
        surfaceWidth: 31.0,
        surfaceHeight: 21.6,
        fillRatio: 0.88,
      };
    },
  });

  // =========================================================================
  // 3. WALL-MOUNTED STICKY-NOTE ACHIEVEMENT BOARD (Compact scale + per-note zoom)
  //    Mounted directly on back wall at x=42.5, y=39.0, z=-47.2
  // =========================================================================
  const boardGroup = new THREE.Group();
  boardGroup.position.set(42.5, 39.0, -47.2);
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
    color: 0x825b3a,
    roughness: 0.58,
    metalness: 0.04,
  });
  const boardFrame = new THREE.Mesh(
    new RoundedBoxGeometry(26.0, 18.0, 1.1, 3, 0.24),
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
      label: note.title,
      sublabel: `${note.year} · Click to zoom in`,
      group: nGroup,
      hitProxies: [noteMesh],
      getFocusInfo: (): ObjectBoundsInfo => {
        noteAnchor.updateWorldMatrix(true, false);
        noteAnchor.getWorldPosition(_pos);
        noteAnchor.getWorldQuaternion(_quat);
        _norm.set(0, 0, 1).applyQuaternion(_quat).normalize();
        return {
          center: { x: _pos.x, y: _pos.y, z: _pos.z },
          size: { x: 6.2, y: 6.2, z: 1.5 },
          faceNormal: { x: _norm.x, y: _norm.y, z: _norm.z },
          surfaceWidth: 6.8,
          surfaceHeight: 6.8,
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
    label: 'Wall Board · Achievements',
    sublabel: 'Click board, then pick any sticky note',
    group: boardGroup,
    hitProxies: [boardProxy],
    getFocusInfo: (): ObjectBoundsInfo => {
      boardAnchor.updateWorldMatrix(true, false);
      boardAnchor.getWorldPosition(_pos);
      boardAnchor.getWorldQuaternion(_quat);
      _norm.set(0, 0, 1).applyQuaternion(_quat).normalize();
      return {
        center: { x: _pos.x, y: _pos.y, z: _pos.z },
        size: { x: 26, y: 18, z: 2.5 },
        faceNormal: { x: _norm.x, y: _norm.y, z: _norm.z },
        surfaceWidth: 26.5,
        surfaceHeight: 18.5,
        fillRatio: 0.76,
      };
    },
  });

  // =========================================================================
  // 4. CHIBI IRON MAN ON COLLECTIBLE DISPLAY STAND (x=-70.5, y=0.34, z=21.5, rotY=0.46)
  //    Beveled collector plinth with brass nameplate trim & subtle cyan arc rim
  // =========================================================================
  const companionGroup = new THREE.Group();
  companionGroup.position.set(-70.5, 0.34, 22.0);
  companionGroup.rotation.y = 0.46;
  addContactShadow(companionGroup, contactTex, 11.5, 11.5, 0.03, 0.36);

  const ironRedMat = new THREE.MeshPhysicalMaterial({
    color: 0xb91c1c,
    roughness: 0.24,
    metalness: 0.38,
    clearcoat: 0.65,
  });
  const ironGoldMat = new THREE.MeshStandardMaterial({
    color: 0xeab308,
    roughness: 0.22,
    metalness: 0.72,
  });
  const ironJointMat = new THREE.MeshStandardMaterial({
    color: 0x1f242d,
    roughness: 0.46,
    metalness: 0.35,
  });
  const arcReactorMat = new THREE.MeshStandardMaterial({
    color: 0x67e8f9,
    emissive: new THREE.Color(0x22d3ee),
    emissiveIntensity: 1.9,
    roughness: 0.15,
  });
  const companionEyeMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    emissive: new THREE.Color(0xe0f2fe),
    emissiveIntensity: 1.85,
    roughness: 0.16,
  });

  // Collector Display Plinth / Pedestal Stand (total deck height = 1.05 cm)
  const standLowerBase = new THREE.Mesh(
    new THREE.CylinderGeometry(4.4, 4.95, 0.68, 32),
    ironJointMat,
  );
  standLowerBase.position.y = 0.34;
  standLowerBase.castShadow = true;
  standLowerBase.receiveShadow = true;
  companionGroup.add(standLowerBase);

  const standBrassRing = new THREE.Mesh(
    new THREE.CylinderGeometry(4.2, 4.35, 0.22, 32),
    brassMat,
  );
  standBrassRing.position.y = 0.79;
  companionGroup.add(standBrassRing);

  const standDeck = new THREE.Mesh(
    new THREE.CylinderGeometry(3.95, 4.08, 0.24, 32),
    matteBlackMat,
  );
  standDeck.position.y = 0.96;
  standDeck.receiveShadow = true;
  companionGroup.add(standDeck);

  const standArcRim = new THREE.Mesh(
    new THREE.TorusGeometry(4.0, 0.08, 10, 32),
    arcReactorMat,
  );
  standArcRim.rotation.x = Math.PI / 2;
  standArcRim.position.y = 1.05;
  companionGroup.add(standArcRim);

  // Front angled brass collectible nameplate
  const standPlaque = new THREE.Mesh(
    new RoundedBoxGeometry(3.1, 0.45, 0.24, 2, 0.06),
    brassMat,
  );
  standPlaque.position.set(0, 0.42, 4.72);
  standPlaque.rotation.x = -0.35;
  companionGroup.add(standPlaque);

  const ironManFigureGroup = new THREE.Group();
  ironManFigureGroup.position.y = 1.06;

  // Sculpted armored legs & wide chibi crimson boots
  [-1.35, 1.35].forEach((lx) => {
    const bootBase = new THREE.Mesh(
      new RoundedBoxGeometry(2.25, 1.35, 3.15, 3, 0.52),
      ironRedMat,
    );
    bootBase.position.set(lx, 0.68, 0.35);
    bootBase.castShadow = true;
    ironManFigureGroup.add(bootBase);

    const shinArmor = new THREE.Mesh(
      new THREE.CylinderGeometry(0.95, 1.18, 2.2, 16),
      ironRedMat,
    );
    shinArmor.position.set(lx, 1.85, 0);
    shinArmor.castShadow = true;
    ironManFigureGroup.add(shinArmor);

    const thighArmor = new THREE.Mesh(
      new THREE.CylinderGeometry(0.86, 0.9, 1.6, 16),
      ironGoldMat,
    );
    thighArmor.position.set(lx, 3.35, 0);
    ironManFigureGroup.add(thighArmor);
  });

  // Crimson waist armor + metallic gold segmented abs + crimson chest plate
  const pelvisArmor = new THREE.Mesh(
    new RoundedBoxGeometry(4.4, 1.35, 3.3, 3, 0.48),
    ironRedMat,
  );
  pelvisArmor.position.y = 4.25;
  pelvisArmor.castShadow = true;
  ironManFigureGroup.add(pelvisArmor);

  const absArmor = new THREE.Mesh(
    new RoundedBoxGeometry(3.85, 1.3, 2.95, 2, 0.24),
    ironGoldMat,
  );
  absArmor.position.y = 5.3;
  ironManFigureGroup.add(absArmor);

  const chestArmor = new THREE.Mesh(
    new RoundedBoxGeometry(5.1, 2.5, 3.65, 4, 0.72),
    ironRedMat,
  );
  chestArmor.position.y = 6.7;
  chestArmor.castShadow = true;
  ironManFigureGroup.add(chestArmor);

  // Glowing Cyan Circular Arc Reactor inset in center chest
  const arcBezel = new THREE.Mesh(
    new THREE.CylinderGeometry(0.95, 1.0, 0.25, 24),
    ironJointMat,
  );
  arcBezel.rotation.x = Math.PI / 2;
  arcBezel.position.set(0, 6.8, 1.78);
  ironManFigureGroup.add(arcBezel);

  const arcCore = new THREE.Mesh(
    new THREE.CylinderGeometry(0.72, 0.72, 0.3, 24),
    arcReactorMat,
  );
  arcCore.rotation.x = Math.PI / 2;
  arcCore.position.set(0, 6.8, 1.82);
  ironManFigureGroup.add(arcCore);

  const compCollar = new THREE.Mesh(
    new THREE.CylinderGeometry(1.35, 1.65, 0.68, 20),
    ironRedMat,
  );
  compCollar.position.y = 8.1;
  ironManFigureGroup.add(compCollar);

  // Helper for Iron Man sculpted shoulder pauldron + gold bicep + crimson gauntlet + repulsor
  const buildIronManArm = (side: -1 | 1) => {
    const armPivot = new THREE.Group();
    const pauldron = new THREE.Mesh(
      new RoundedBoxGeometry(1.75, 1.55, 1.95, 3, 0.55),
      ironRedMat,
    );
    pauldron.position.set(side * 0.32, -0.1, 0);
    pauldron.rotation.z = side * -0.25;
    pauldron.castShadow = true;
    armPivot.add(pauldron);

    const bicep = new THREE.Mesh(
      new THREE.CylinderGeometry(0.62, 0.58, 1.35, 14),
      ironGoldMat,
    );
    bicep.position.set(side * 0.45, -1.15, 0);
    bicep.rotation.z = side * -0.14;
    armPivot.add(bicep);

    const gauntlet = new THREE.Mesh(
      new RoundedBoxGeometry(1.35, 2.0, 1.48, 3, 0.42),
      ironRedMat,
    );
    gauntlet.position.set(side * 0.62, -2.55, 0.12);
    gauntlet.rotation.z = side * -0.1;
    gauntlet.castShadow = true;
    armPivot.add(gauntlet);

    const repulsor = new THREE.Mesh(
      new THREE.CylinderGeometry(0.32, 0.32, 0.16, 16),
      arcReactorMat,
    );
    repulsor.rotation.z = Math.PI / 2;
    repulsor.position.set(side * 1.26, -2.65, 0.25);
    armPivot.add(repulsor);

    return armPivot;
  };

  const leftArmPivot = buildIronManArm(-1);
  leftArmPivot.position.set(-2.75, 7.25, 0);
  ironManFigureGroup.add(leftArmPivot);

  const companionRightArmPivot = buildIronManArm(1);
  companionRightArmPivot.position.set(2.75, 7.25, 0);
  ironManFigureGroup.add(companionRightArmPivot);

  // Chibi Iron Man Helmet Head with Gold Faceplate & Glowing White Eye Slits
  const companionHeadPivot = new THREE.Group();
  companionHeadPivot.position.y = 11.2;

  const helmetShell = new THREE.Mesh(
    new RoundedBoxGeometry(5.8, 5.7, 5.2, 5, 1.75),
    ironRedMat,
  );
  helmetShell.castShadow = true;
  companionHeadPivot.add(helmetShell);

  const goldFaceplate = new THREE.Mesh(
    new RoundedBoxGeometry(4.35, 4.45, 0.68, 3, 0.72),
    ironGoldMat,
  );
  goldFaceplate.position.set(0, -0.18, 2.38);
  companionHeadPivot.add(goldFaceplate);

  // Signature crimson forehead crest notch cutting into top of gold faceplate
  const foreheadNotch = new THREE.Mesh(
    new RoundedBoxGeometry(1.45, 1.25, 0.75, 2, 0.22),
    ironRedMat,
  );
  foreheadNotch.position.set(0, 1.88, 2.42);
  companionHeadPivot.add(foreheadNotch);

  // Chin jaw guard detail
  const chinGuard = new THREE.Mesh(
    new RoundedBoxGeometry(2.3, 0.65, 0.74, 2, 0.2),
    ironRedMat,
  );
  chinGuard.position.set(0, -2.28, 2.4);
  companionHeadPivot.add(chinGuard);

  // Side helmet ear pods
  [-1, 1].forEach((side) => {
    const earPod = new THREE.Mesh(
      new THREE.CylinderGeometry(0.95, 0.95, 0.55, 18),
      ironGoldMat,
    );
    earPod.rotation.z = Math.PI / 2;
    earPod.position.set(side * 2.95, -0.2, 0);
    companionHeadPivot.add(earPod);
  });

  // Glowing angular eye slits matching chibi reference
  const eyeGeo = new RoundedBoxGeometry(1.12, 0.44, 0.22, 2, 0.12);
  const companionEyeLeft = new THREE.Mesh(eyeGeo, companionEyeMat);
  companionEyeLeft.position.set(-1.05, 0.36, 2.68);
  companionEyeLeft.rotation.z = -0.09;
  companionHeadPivot.add(companionEyeLeft);

  const companionEyeRight = new THREE.Mesh(eyeGeo, companionEyeMat);
  companionEyeRight.position.set(1.05, 0.36, 2.68);
  companionEyeRight.rotation.z = 0.09;
  companionHeadPivot.add(companionEyeRight);

  ironManFigureGroup.add(companionHeadPivot);

  const companionAnchor = new THREE.Object3D();
  companionAnchor.position.set(0, 15.6, 0);
  ironManFigureGroup.add(companionAnchor);

  companionGroup.add(ironManFigureGroup);

  const companionProxy = new THREE.Mesh(
    new THREE.BoxGeometry(9.8, 16.5, 9.2),
    new THREE.MeshBasicMaterial({ visible: false }),
  );
  companionProxy.position.y = 8.2;
  companionGroup.add(companionProxy);

  group.add(companionGroup);
  interactives.push({
    id: 'companion',
    kind: 'companion',
    label: 'Iron Man · Collectible Figure',
    sublabel: 'Click for a wave & fun fact',
    group: companionGroup,
    hitProxies: [companionProxy],
  });

  // =========================================================================
  // 5. POTTED DESERT CACTUS - Low-Maintenance Personality Easter Egg
  //    x=-74.0, y=0.34, z=-5.0 (Clean open desk spot between Iron Man & Lamp)
  // =========================================================================
  const cactusGroup = new THREE.Group();
  cactusGroup.position.set(-74.0, 0.34, -5.0);
  cactusGroup.rotation.y = 0.28;
  addContactShadow(cactusGroup, contactTex, 11.5, 11.5, 0.03, 0.34);

  const potTerracottaMat = new THREE.MeshStandardMaterial({
    color: 0xc26946,
    roughness: 0.72,
    metalness: 0.02,
  });
  const potRimTerracottaMat = new THREE.MeshStandardMaterial({
    color: 0xb05a39,
    roughness: 0.68,
    metalness: 0.02,
  });
  const desertSandMat = new THREE.MeshStandardMaterial({
    color: 0xd6ba93,
    roughness: 0.94,
    metalness: 0.0,
  });

  const cactusSaucer = new THREE.Mesh(
    new THREE.CylinderGeometry(4.1, 3.7, 0.68, 28),
    potRimTerracottaMat,
  );
  cactusSaucer.position.y = 0.34;
  cactusSaucer.castShadow = true;
  cactusSaucer.receiveShadow = true;
  cactusGroup.add(cactusSaucer);

  const cactusPotBody = new THREE.Mesh(
    new THREE.CylinderGeometry(3.85, 2.9, 4.9, 28),
    potTerracottaMat,
  );
  cactusPotBody.position.y = 3.05;
  cactusPotBody.castShadow = true;
  cactusPotBody.receiveShadow = true;
  cactusGroup.add(cactusPotBody);

  const cactusPotCollar = new THREE.Mesh(
    new THREE.CylinderGeometry(4.2, 4.05, 1.15, 28),
    potRimTerracottaMat,
  );
  cactusPotCollar.position.y = 5.45;
  cactusPotCollar.castShadow = true;
  cactusGroup.add(cactusPotCollar);

  const cactusSandBed = new THREE.Mesh(
    new THREE.CylinderGeometry(3.65, 3.65, 0.35, 24),
    desertSandMat,
  );
  cactusSandBed.position.y = 5.65;
  cactusGroup.add(cactusSandBed);

  // Small desert pebbles nestled around cactus base
  const pebbleMat = new THREE.MeshStandardMaterial({ color: 0x8b8175, roughness: 0.8 });
  [
    [-2.0, 1.3, 0.42],
    [2.1, 1.1, 0.36],
    [1.4, -1.9, 0.44],
    [-1.6, -1.7, 0.35],
  ].forEach(([px, pz, pr]) => {
    const pebble = new THREE.Mesh(new THREE.SphereGeometry(pr, 8, 6), pebbleMat);
    pebble.scale.set(1.2, 0.65, 1.0);
    pebble.position.set(px, 5.88, pz);
    cactusGroup.add(pebble);
  });

  // Animated bounce pivot for the ribbed saguaro cactus body
  const cactusBodyGroup = new THREE.Group();
  cactusBodyGroup.position.set(0, 5.6, 0);
  cactusGroup.add(cactusBodyGroup);

  const cactusMainMat = new THREE.MeshStandardMaterial({
    color: 0x3b7a47,
    roughness: 0.62,
    metalness: 0.04,
  });
  const cactusRibMat = new THREE.MeshStandardMaterial({
    color: 0x4b8f55,
    roughness: 0.58,
    metalness: 0.04,
  });
  const spineMat = new THREE.MeshStandardMaterial({
    color: 0xf4ecd8,
    roughness: 0.5,
  });

  // Main ribbed trunk
  const mainTrunk = new THREE.Mesh(
    new THREE.CapsuleGeometry(1.75, 5.4, 10, 20),
    cactusMainMat,
  );
  mainTrunk.position.y = 4.2;
  mainTrunk.castShadow = true;
  cactusBodyGroup.add(mainTrunk);

  // 8 vertical fluted ribs + delicate spine clusters along main trunk
  const spineGeo = new THREE.ConeGeometry(0.055, 0.42, 5);
  for (let r = 0; r < 8; r++) {
    const ang = (r / 8) * Math.PI * 2;
    const rib = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.42, 4.9, 6, 10),
      cactusRibMat,
    );
    rib.position.set(Math.cos(ang) * 1.48, 4.15, Math.sin(ang) * 1.48);
    rib.castShadow = true;
    cactusBodyGroup.add(rib);

    for (let h = 0; h < 4; h++) {
      const sy = 1.9 + h * 1.55;
      const spine = new THREE.Mesh(spineGeo, spineMat);
      spine.position.set(Math.cos(ang) * 1.92, sy, Math.sin(ang) * 1.92);
      spine.rotation.z = -Math.PI / 2;
      spine.rotation.y = -ang;
      cactusBodyGroup.add(spine);
    }
  }

  // Left classic Saguaro arm curving outward & upward
  const leftArmCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-1.3, 3.3, 0.1),
    new THREE.Vector3(-2.9, 3.6, 0.15),
    new THREE.Vector3(-3.3, 5.2, 0.15),
    new THREE.Vector3(-3.2, 6.7, 0.1),
  ]);
  const leftArmMesh = new THREE.Mesh(
    new THREE.TubeGeometry(leftArmCurve, 14, 0.88, 12, false),
    cactusRibMat,
  );
  leftArmMesh.castShadow = true;
  cactusBodyGroup.add(leftArmMesh);

  const leftArmCap = new THREE.Mesh(new THREE.SphereGeometry(0.88, 12, 10), cactusRibMat);
  leftArmCap.position.set(-3.2, 6.7, 0.1);
  cactusBodyGroup.add(leftArmCap);

  // Right shorter Saguaro arm for organic charm
  const rightArmCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(1.3, 2.5, -0.1),
    new THREE.Vector3(2.6, 2.8, -0.1),
    new THREE.Vector3(2.9, 4.1, -0.1),
    new THREE.Vector3(2.85, 5.1, -0.05),
  ]);
  const rightArmMesh = new THREE.Mesh(
    new THREE.TubeGeometry(rightArmCurve, 14, 0.76, 12, false),
    cactusRibMat,
  );
  rightArmMesh.castShadow = true;
  cactusBodyGroup.add(rightArmMesh);

  const rightArmCap = new THREE.Mesh(new THREE.SphereGeometry(0.76, 12, 10), cactusRibMat);
  rightArmCap.position.set(2.85, 5.1, -0.05);
  cactusBodyGroup.add(rightArmCap);

  // Tiny coral desert blossom perched cleanly at crown
  const blossomMat = new THREE.MeshStandardMaterial({
    color: 0xfb7185,
    roughness: 0.45,
  });
  for (let p = 0; p < 5; p++) {
    const pAng = (p / 5) * Math.PI * 2;
    const petal = new THREE.Mesh(new THREE.SphereGeometry(0.32, 8, 8), blossomMat);
    petal.scale.set(1.1, 0.75, 0.8);
    petal.position.set(Math.cos(pAng) * 0.34, 8.78, Math.sin(pAng) * 0.34);
    cactusBodyGroup.add(petal);
  }
  const flowerCenter = new THREE.Mesh(
    new THREE.SphereGeometry(0.24, 10, 8),
    new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.4 }),
  );
  flowerCenter.position.set(0, 8.88, 0);
  cactusBodyGroup.add(flowerCenter);

  const cactusAnchor = new THREE.Object3D();
  cactusAnchor.position.set(0, 15.6, 0);
  cactusGroup.add(cactusAnchor);

  const cactusProxy = new THREE.Mesh(
    new THREE.CylinderGeometry(4.6, 4.2, 15.5, 16),
    new THREE.MeshBasicMaterial({ visible: false }),
  );
  cactusProxy.position.y = 7.6;
  cactusGroup.add(cactusProxy);

  group.add(cactusGroup);
  interactives.push({
    id: 'cactus',
    kind: 'cactus',
    label: 'Desk Cactus · Personality',
    sublabel: 'Click for my low-maintenance motto',
    group: cactusGroup,
    hitProxies: [cactusProxy, cactusPotBody, mainTrunk],
  });

  // =========================================================================
  // 6. SONY / JBL-INSPIRED WIRELESS OVER-EAR HEADPHONES - "Audio"
  //    x=74.5, y=0.34, z=21.5, rotY=-0.52 (Interactive click toggles ambient sound)
  // =========================================================================
  const hpGroup = new THREE.Group();
  hpGroup.position.set(74.5, 0.34, 21.5);
  hpGroup.rotation.y = -0.52;
  addContactShadow(hpGroup, contactTex, 15, 15, 0.03, 0.36);

  // Low-profile brushed-metal & matte studio cradle stand
  const hpBase = new THREE.Mesh(
    new THREE.CylinderGeometry(5.0, 5.4, 0.65, 28),
    matteBlackMat,
  );
  hpBase.position.y = 0.32;
  hpBase.castShadow = true;
  hpGroup.add(hpBase);

  const hpStandStem = new THREE.Mesh(
    new THREE.CylinderGeometry(0.42, 0.52, 20.8, 16),
    brushedAlumMat,
  );
  hpStandStem.position.set(0, 10.9, -0.4);
  hpStandStem.castShadow = true;
  hpGroup.add(hpStandStem);

  const hpCradle = new THREE.Mesh(
    new RoundedBoxGeometry(2.8, 0.9, 4.6, 3, 0.35),
    matteBlackMat,
  );
  hpCradle.position.set(0, 21.4, -0.2);
  hpGroup.add(hpCradle);

  // Sleek Sony WH-1000XM5 / JBL Tour One inspired headphone shell
  const hpShellMat = new THREE.MeshPhysicalMaterial({
    color: 0x262a33,
    roughness: 0.38,
    metalness: 0.12,
    clearcoat: 0.25,
  });
  const hpLeatherMat = new THREE.MeshStandardMaterial({
    color: 0x1e2128,
    roughness: 0.78,
    metalness: 0.04,
  });
  const hpAccentRingMat = new THREE.MeshStandardMaterial({
    color: 0xb89668, // Subtle champagne-gold Sony/JBL acoustic trim ring
    roughness: 0.28,
    metalness: 0.85,
  });

  // Sculpted smooth headband arch
  const bandCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-4.9, 13.8, 0),
    new THREE.Vector3(-4.8, 19.6, 0),
    new THREE.Vector3(0, 22.8, 0),
    new THREE.Vector3(4.8, 19.6, 0),
    new THREE.Vector3(4.9, 13.8, 0),
  ]);
  const bandMesh = new THREE.Mesh(
    new THREE.TubeGeometry(bandCurve, 36, 0.68, 12, false),
    hpShellMat,
  );
  bandMesh.scale.set(1, 1, 1.85);
  bandMesh.castShadow = true;
  hpGroup.add(bandMesh);

  // Underside soft headband cushion
  const padCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-3.6, 20.5, 0),
    new THREE.Vector3(0, 22.15, 0),
    new THREE.Vector3(3.6, 20.5, 0),
  ]);
  const headPad = new THREE.Mesh(
    new THREE.TubeGeometry(padCurve, 20, 0.45, 10, false),
    hpLeatherMat,
  );
  headPad.scale.set(1, 1, 1.5);
  hpGroup.add(headPad);

  // Brushed slider arms & sculpted oval earcups
  [-1, 1].forEach((side) => {
    const xSign = side;
    const yoke = new THREE.Mesh(
      new THREE.CylinderGeometry(0.24, 0.24, 3.6, 10),
      brushedAlumMat,
    );
    yoke.position.set(xSign * 4.95, 13.0, 0);
    hpGroup.add(yoke);

    const earCupGroup = new THREE.Group();
    earCupGroup.position.set(xSign * 4.75, 10.6, 0);
    earCupGroup.rotation.z = xSign * -0.06;

    // Smooth oval outer acoustic shell
    const cupShell = new THREE.Mesh(
      new THREE.SphereGeometry(3.2, 24, 18),
      hpShellMat,
    );
    cupShell.scale.set(0.54, 1.24, 0.96);
    cupShell.castShadow = true;
    earCupGroup.add(cupShell);

    // Subtle champagne-brass acoustic ring accent
    const trimRing = new THREE.Mesh(
      new THREE.TorusGeometry(2.55, 0.14, 10, 28),
      hpAccentRingMat,
    );
    trimRing.rotation.y = Math.PI / 2;
    trimRing.scale.set(0.95, 1.22, 1);
    trimRing.position.x = xSign * 0.95;
    earCupGroup.add(trimRing);

    // Plush oval memory-foam cushion
    const cushion = new THREE.Mesh(
      new THREE.TorusGeometry(2.6, 0.72, 14, 28),
      hpLeatherMat,
    );
    cushion.rotation.y = Math.PI / 2;
    cushion.scale.set(0.96, 1.22, 1);
    cushion.position.x = -xSign * 1.15;
    earCupGroup.add(cushion);

    hpGroup.add(earCupGroup);
  });

  // Active status LED on right earcup
  const hpStatusMat = new THREE.MeshStandardMaterial({
    color: 0x64748b,
    emissive: new THREE.Color(0x000000),
    emissiveIntensity: 0,
    roughness: 0.2,
  });
  const hpLed = new THREE.Mesh(new THREE.SphereGeometry(0.22, 10, 10), hpStatusMat);
  hpLed.position.set(5.95, 9.2, 1.35);
  hpGroup.add(hpLed);

  const hpProxy = new THREE.Mesh(
    new THREE.BoxGeometry(14, 25, 12),
    new THREE.MeshBasicMaterial({ visible: false }),
  );
  hpProxy.position.y = 12.2;
  hpGroup.add(hpProxy);

  group.add(hpGroup);
  interactives.push({
    id: 'headphones',
    kind: 'headphones',
    label: 'Studio Headphones · Audio',
    sublabel: 'Click to toggle ambient studio audio',
    group: hpGroup,
    hitProxies: [hpProxy],
  });

  // =========================================================================
  // 7. BLACK COFFEE "S" MONOGRAM MUG ON CORK COASTER (x=-15.5, y=0.34, z=26.5)
  //    Interactive click animates lifting & tilting for a sip + auto-refill when empty
  // =========================================================================
  const mugGroup = new THREE.Group();
  mugGroup.position.set(-15.5, 0.34, 26.5);
  mugGroup.rotation.y = -0.22;
  addContactShadow(mugGroup, contactTex, 10, 10, 0.02, 0.3);

  const coaster = new THREE.Mesh(
    new THREE.CylinderGeometry(4.4, 4.5, 0.35, 24),
    new THREE.MeshStandardMaterial({ color: 0x9c7b56, roughness: 0.92 }),
  );
  coaster.position.y = 0.18;
  coaster.receiveShadow = true;
  mugGroup.add(coaster);

  // Lift & sip pivot keeps coaster grounded on mat while lifting/tilting cup
  const mugLiftPivot = new THREE.Group();
  mugGroup.add(mugLiftPivot);

  const mugProfile = [
    new THREE.Vector2(0, 0.35),
    new THREE.Vector2(3.1, 0.35),
    new THREE.Vector2(3.3, 6.8),
    new THREE.Vector2(2.9, 6.8),
    new THREE.Vector2(2.7, 1.0),
    new THREE.Vector2(0, 1.0),
  ];
  const mugMat = new THREE.MeshPhysicalMaterial({
    color: 0xf1ede4,
    roughness: 0.22,
    clearcoat: 0.75,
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

  // Deep glossy black coffee surface inside cup
  const coffeeSurface = new THREE.Mesh(
    new THREE.CircleGeometry(2.85, 28),
    new THREE.MeshPhysicalMaterial({
      color: 0x0b0604,
      roughness: 0.08,
      metalness: 0.04,
      clearcoat: 0.85,
    }),
  );
  coffeeSurface.rotation.x = -Math.PI / 2;
  coffeeSurface.position.y = 6.1;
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
    label: 'Black Coffee · "S" Mug',
    sublabel: 'Click to lift & take a sip',
    group: mugGroup,
    hitProxies: [mugProxy, mugMesh, coffeeSurface],
  });

  const selectNoteVisual = (noteId: string | null) => {
    noteUpdaters.forEach((entry, id) => {
      const selected = id === noteId;
      entry.redraw(selected);
      entry.group.position.z = selected ? 1.08 : 0.72;
    });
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
    lampSpotLight,
    lampBounceLight,
    lampBulbMat,
    lampSwitchCap,
    companionRightArmPivot,
    companionHeadPivot,
    companionEyeLeft,
    companionEyeRight,
    companionEyeMat,
    companionAnchor,
    cactusBodyGroup,
    cactusAnchor,
    selectNoteVisual,
    setNotebookHighlight: notebookTexHandle.refresh,
    setHeadphoneAudioVisual,
    setCoffeeFillLevel,
    setCoffeeMugPose,
  };
}
