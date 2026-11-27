import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { PORTFOLIO_DATA } from '../../data/portfolio';
import type { ObjectBoundsInfo } from '../cameraMath';
import {
  createContactShadowTexture,
  createCorkBoardTextures,
  createNotebookPagesTexture,
  createStickyNoteTexture,
} from '../textures';
import type { InteractiveRegistration } from '../types';

export interface AccessoriesBuildResult {
  group: THREE.Group;
  interactives: InteractiveRegistration[];
  lampSpotLight: THREE.SpotLight;
  lampBulbMat: THREE.MeshStandardMaterial;
  lampSwitchCap: THREE.Mesh;
  companionRightArmPivot: THREE.Group;
  companionHeadPivot: THREE.Group;
  companionEyeLeft: THREE.Mesh;
  companionEyeRight: THREE.Mesh;
  companionEyeMat: THREE.MeshStandardMaterial;
  companionAnchor: THREE.Object3D;
  selectNoteVisual: (noteId: string | null) => void;
  setNotebookHighlight: (spread: 'all' | 'left' | 'right') => void;
  setHeadphoneAudioVisual: (playing: boolean) => void;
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
  // 1. ARCHITECTURAL DESK LAMP - Theme Controller (x=-66, y=0, z=-25)
  // =========================================================================
  const lampGroup = new THREE.Group();
  lampGroup.position.set(-71, 0, -27);
  addContactShadow(lampGroup, contactTex, 16, 16, 0.03, 0.42);

  const lampBase = new THREE.Mesh(
    new THREE.CylinderGeometry(6.2, 6.8, 1.8, 32),
    matteBlackMat,
  );
  lampBase.position.y = 0.9;
  lampBase.castShadow = true;
  lampBase.receiveShadow = true;
  lampGroup.add(lampBase);

  const lampSwitchRing = new THREE.Mesh(
    new THREE.CylinderGeometry(1.1, 1.15, 0.5, 20),
    brassMat,
  );
  lampSwitchRing.position.set(2.8, 1.9, 3.0);
  lampGroup.add(lampSwitchRing);

  const lampSwitchCap = new THREE.Mesh(
    new THREE.CylinderGeometry(0.75, 0.75, 0.65, 20),
    new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.3, metalness: 0.4 }),
  );
  lampSwitchCap.position.set(2.8, 2.25, 3.0);
  lampGroup.add(lampSwitchCap);

  const lowerArm = new THREE.Mesh(
    new THREE.CylinderGeometry(0.65, 0.75, 24, 14),
    matteBlackMat,
  );
  lowerArm.position.set(2.0, 12.2, 1.5);
  lowerArm.rotation.z = -0.22;
  lowerArm.rotation.x = 0.14;
  lowerArm.castShadow = true;
  lampGroup.add(lowerArm);

  const knuckle = new THREE.Mesh(
    new THREE.SphereGeometry(1.25, 18, 18),
    brassMat,
  );
  knuckle.position.set(4.5, 23.4, 3.1);
  lampGroup.add(knuckle);

  const upperArm = new THREE.Mesh(
    new THREE.CylinderGeometry(0.55, 0.62, 24, 14),
    matteBlackMat,
  );
  upperArm.position.set(14.0, 29.8, 10.4);
  upperArm.rotation.z = -1.05;
  upperArm.rotation.y = -0.58;
  upperArm.castShadow = true;
  lampGroup.add(upperArm);

  const shadeGroup = new THREE.Group();
  shadeGroup.position.set(24.0, 34.5, 17.5);
  shadeGroup.rotation.z = 0.18;
  shadeGroup.rotation.x = 0.12;

  const shadeNeck = new THREE.Mesh(
    new THREE.CylinderGeometry(1.4, 1.8, 2.4, 20),
    brassMat,
  );
  shadeNeck.position.y = 2.6;
  shadeGroup.add(shadeNeck);

  const shadeProfile = [
    new THREE.Vector2(1.7, 2.2),
    new THREE.Vector2(4.2, 0.6),
    new THREE.Vector2(6.4, -2.6),
    new THREE.Vector2(6.0, -2.6),
    new THREE.Vector2(3.8, 0.4),
    new THREE.Vector2(1.5, 1.9),
  ];
  const shadeMesh = new THREE.Mesh(
    new THREE.LatheGeometry(shadeProfile, 32),
    matteBlackMat,
  );
  shadeMesh.castShadow = true;
  shadeGroup.add(shadeMesh);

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
  bulbMesh.position.y = -0.3;
  shadeGroup.add(bulbMesh);

  lampGroup.add(shadeGroup);

  // Primary warm SpotLight inside shade illuminating desk & nearby devices in Dark Mode
  const lampSpotLight = new THREE.SpotLight(
    0xffdca0,
    900,
    240,
    Math.PI / 2.25,
    0.8,
    1.85,
  );
  lampSpotLight.position.set(-47, 33.5, -9.5);
  lampSpotLight.target.position.set(-14, 0, 10);
  if (enableShadows) {
    lampSpotLight.castShadow = true;
    lampSpotLight.shadow.mapSize.width = 1024;
    lampSpotLight.shadow.mapSize.height = 1024;
    lampSpotLight.shadow.camera.near = 6;
    lampSpotLight.shadow.camera.far = 160;
    lampSpotLight.shadow.bias = -0.0005;
  }

  const lampProxy = new THREE.Mesh(
    new THREE.BoxGeometry(34, 38, 28),
    new THREE.MeshBasicMaterial({ visible: false }),
  );
  lampProxy.position.set(12, 18, 8);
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
  // 2. OPEN PHYSICAL NOTEBOOK & BRASS PEN - "Skills" (x=-45, y=0.34, z=24.5)
  // =========================================================================
  const notebookGroup = new THREE.Group();
  notebookGroup.position.set(-45, 0.34, 25.5);
  notebookGroup.rotation.y = 0.14;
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
        center: { x: _pos.x, y: _pos.y, z: _pos.z + 1.4 },
        size: { x: 32, y: 22, z: 2 },
        faceNormal: { x: _norm.x, y: _norm.y + 0.65, z: _norm.z + 0.42 },
        surfaceWidth: 33.0,
        surfaceHeight: 24.0,
        fillRatio: 0.78,
      };
    },
  });

  // =========================================================================
  // 3. WALL-MOUNTED STICKY-NOTE ACHIEVEMENT BOARD (Stand removed!)
  //    Mounted directly on back wall at x=48, y=40, z=-47.2
  // =========================================================================
  const boardGroup = new THREE.Group();
  boardGroup.position.set(48, 40, -47.2);
  boardGroup.rotation.y = 0;

  // Subtle wall-mount drop shadow plane against plaster wall
  const wallShadow = new THREE.Mesh(
    new THREE.PlaneGeometry(42, 30),
    new THREE.MeshBasicMaterial({
      map: contactTex,
      transparent: true,
      opacity: 0.34,
      depthWrite: false,
    }),
  );
  wallShadow.position.set(0, -0.6, -0.72);
  boardGroup.add(wallShadow);

  const boardPanelPivot = new THREE.Group();

  // Warm walnut & matte charcoal wall-mounted frame (36cm W x 25cm H)
  const boardFrame = new THREE.Mesh(
    new RoundedBoxGeometry(36.0, 25.0, 1.3, 3, 0.26),
    matteBlackMat,
  );
  boardFrame.castShadow = true;
  boardFrame.receiveShadow = true;
  boardPanelPivot.add(boardFrame);

  const corkTextures = createCorkBoardTextures(anisotropy);
  const corkMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(33.8, 22.8),
    new THREE.MeshStandardMaterial({
      map: corkTextures.map,
      bumpMap: corkTextures.bumpMap,
      bumpScale: 0.2,
      roughness: 0.9,
      metalness: 0.02,
    }),
  );
  corkMesh.position.z = 0.68;
  corkMesh.receiveShadow = true;
  boardPanelPivot.add(corkMesh);

  const boardProxy = new THREE.Mesh(
    new THREE.BoxGeometry(36.5, 25.5, 2.5),
    new THREE.MeshBasicMaterial({ visible: false }),
  );
  boardProxy.position.z = 0.4;
  boardPanelPivot.add(boardProxy);

  const boardAnchor = new THREE.Object3D();
  boardAnchor.position.set(0, 0, 1.0);
  boardPanelPivot.add(boardAnchor);

  const noteCoords: [number, number][] = [
    [-10.6, 5.4],
    [0.0, 5.6],
    [10.6, 5.2],
    [-5.6, -5.4],
    [5.8, -5.6],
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
    nGroup.position.set(nx, ny, 0.88);
    nGroup.rotation.z = THREE.MathUtils.degToRad(note.tiltDeg);

    const noteTexHandle = createStickyNoteTexture(note, anisotropy);
    const noteGeo = new THREE.PlaneGeometry(8.8, 8.8, 1, 8);
    const nPos = noteGeo.attributes.position;
    for (let i = 0; i < nPos.count; i++) {
      const py = nPos.getY(i);
      const lift = Math.max(0, (4.4 - py) / 8.8);
      nPos.setZ(i, lift * lift * 0.48);
    }
    noteGeo.computeVertexNormals();

    const noteMesh = new THREE.Mesh(
      noteGeo,
      new THREE.MeshStandardMaterial({
        map: noteTexHandle.texture,
        roughness: 0.82,
        metalness: 0.0,
        side: THREE.DoubleSide,
      }),
    );
    noteMesh.castShadow = true;
    nGroup.add(noteMesh);

    const pin = new THREE.Mesh(
      new THREE.CylinderGeometry(0.42, 0.32, 0.55, 14),
      brassMat,
    );
    pin.rotation.x = Math.PI / 2;
    pin.position.set(0, 3.65, 0.3);
    nGroup.add(pin);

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
      sublabel: `${note.year} · ${note.subtitle}`,
      group: nGroup,
      hitProxies: [noteMesh],
      getFocusInfo: (): ObjectBoundsInfo => {
        boardAnchor.updateWorldMatrix(true, false);
        boardAnchor.getWorldPosition(_pos);
        boardAnchor.getWorldQuaternion(_quat);
        _norm.set(0, 0, 1).applyQuaternion(_quat).normalize();
        return {
          center: { x: _pos.x, y: _pos.y, z: _pos.z },
          size: { x: 36, y: 25, z: 3 },
          faceNormal: { x: _norm.x, y: _norm.y, z: _norm.z },
          surfaceWidth: 35.0,
          surfaceHeight: 24.0,
          fillRatio: 0.78,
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
    sublabel: 'Hackathons, research & certifications',
    group: boardGroup,
    hitProxies: [boardProxy],
    getFocusInfo: (): ObjectBoundsInfo => {
      boardAnchor.updateWorldMatrix(true, false);
      boardAnchor.getWorldPosition(_pos);
      boardAnchor.getWorldQuaternion(_quat);
      _norm.set(0, 0, 1).applyQuaternion(_quat).normalize();
      return {
        center: { x: _pos.x, y: _pos.y, z: _pos.z },
        size: { x: 36, y: 25, z: 3 },
        faceNormal: { x: _norm.x, y: _norm.y, z: _norm.z },
        surfaceWidth: 35.0,
        surfaceHeight: 24.0,
        fillRatio: 0.78,
      };
    },
  });

  // =========================================================================
  // 4. COMPANION AUTOMATON "BIT-8" (x=-72, y=0, z=21, rotY=0.52)
  // =========================================================================
  const companionGroup = new THREE.Group();
  companionGroup.position.set(-72, 0, 21);
  companionGroup.rotation.y = 0.52;
  addContactShadow(companionGroup, contactTex, 10, 10, 0.03, 0.38);

  const ceramicMat = new THREE.MeshPhysicalMaterial({
    color: 0xeae6de,
    roughness: 0.34,
    metalness: 0.05,
    clearcoat: 0.45,
  });

  const compFoot = new THREE.Mesh(
    new THREE.CylinderGeometry(2.6, 3.1, 0.9, 24),
    matteBlackMat,
  );
  compFoot.position.y = 0.45;
  compFoot.castShadow = true;
  companionGroup.add(compFoot);

  const compTorso = new THREE.Mesh(
    new THREE.CylinderGeometry(2.3, 2.75, 4.6, 24),
    ceramicMat,
  );
  compTorso.position.y = 3.2;
  compTorso.castShadow = true;
  companionGroup.add(compTorso);

  const compChestBadge = new THREE.Mesh(
    new RoundedBoxGeometry(2.1, 1.2, 0.3, 2, 0.1),
    brassMat,
  );
  compChestBadge.position.set(0, 3.6, 2.45);
  companionGroup.add(compChestBadge);

  const compCollar = new THREE.Mesh(
    new THREE.CylinderGeometry(1.75, 2.0, 0.7, 20),
    brassMat,
  );
  compCollar.position.y = 5.75;
  companionGroup.add(compCollar);

  const leftArm = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.55, 2.6, 6, 12),
    ceramicMat,
  );
  leftArm.position.set(-3.1, 3.6, 0);
  leftArm.rotation.z = 0.22;
  leftArm.castShadow = true;
  companionGroup.add(leftArm);

  const companionRightArmPivot = new THREE.Group();
  companionRightArmPivot.position.set(2.8, 4.8, 0);
  const rightArm = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.55, 2.6, 6, 12),
    ceramicMat,
  );
  rightArm.position.set(0.4, -1.2, 0);
  rightArm.rotation.z = -0.18;
  rightArm.castShadow = true;
  companionRightArmPivot.add(rightArm);
  companionGroup.add(companionRightArmPivot);

  const companionHeadPivot = new THREE.Group();
  companionHeadPivot.position.y = 7.9;

  const headShell = new THREE.Mesh(
    new RoundedBoxGeometry(5.6, 4.4, 4.8, 4, 1.35),
    ceramicMat,
  );
  headShell.castShadow = true;
  companionHeadPivot.add(headShell);

  const visor = new THREE.Mesh(
    new RoundedBoxGeometry(4.4, 2.5, 0.6, 3, 0.55),
    new THREE.MeshPhysicalMaterial({
      color: 0x0b111b,
      roughness: 0.08,
      metalness: 0.2,
      clearcoat: 1.0,
    }),
  );
  visor.position.set(0, 0.05, 2.22);
  companionHeadPivot.add(visor);

  const companionEyeMat = new THREE.MeshStandardMaterial({
    color: 0x38bdf8,
    emissive: new THREE.Color(0x38bdf8),
    emissiveIntensity: 1.6,
    roughness: 0.1,
  });
  const eyeGeo = new THREE.CapsuleGeometry(0.28, 0.42, 4, 10);
  const companionEyeLeft = new THREE.Mesh(eyeGeo, companionEyeMat);
  companionEyeLeft.position.set(-1.0, 0.1, 2.52);
  companionHeadPivot.add(companionEyeLeft);

  const companionEyeRight = new THREE.Mesh(eyeGeo, companionEyeMat);
  companionEyeRight.position.set(1.0, 0.1, 2.52);
  companionHeadPivot.add(companionEyeRight);

  [-1.6, 1.6].forEach((ax) => {
    const rod = new THREE.Mesh(
      new THREE.CylinderGeometry(0.14, 0.18, 1.8, 10),
      brassMat,
    );
    rod.position.set(ax, 2.8, -0.3);
    companionHeadPivot.add(rod);

    const tip = new THREE.Mesh(
      new THREE.SphereGeometry(0.32, 12, 12),
      brassMat,
    );
    tip.position.set(ax, 3.7, -0.3);
    companionHeadPivot.add(tip);
  });

  companionGroup.add(companionHeadPivot);

  const companionAnchor = new THREE.Object3D();
  companionAnchor.position.set(0, 12.6, 0);
  companionGroup.add(companionAnchor);

  const companionProxy = new THREE.Mesh(
    new THREE.BoxGeometry(8.5, 12.5, 7.5),
    new THREE.MeshBasicMaterial({ visible: false }),
  );
  companionProxy.position.y = 6.0;
  companionGroup.add(companionProxy);

  group.add(companionGroup);
  interactives.push({
    id: 'companion',
    kind: 'companion',
    label: 'Bit-8 · Studio Companion',
    sublabel: 'Click for a wave & fun fact',
    group: companionGroup,
    hitProxies: [companionProxy],
  });

  // =========================================================================
  // 5. NATURAL BOTANICAL DESK PLANT (x=-74, y=0, z=-4) - Decorative
  // =========================================================================
  const plantGroup = new THREE.Group();
  plantGroup.position.set(-77, 0, 1);
  addContactShadow(plantGroup, contactTex, 15, 15, 0.03, 0.4);

  const potProfile = [
    new THREE.Vector2(0, 0),
    new THREE.Vector2(4.4, 0),
    new THREE.Vector2(5.4, 8.8),
    new THREE.Vector2(5.6, 9.8),
    new THREE.Vector2(4.9, 9.8),
    new THREE.Vector2(4.6, 8.2),
    new THREE.Vector2(0, 8.2),
  ];
  const potMat = new THREE.MeshStandardMaterial({
    color: 0xc26d4b,
    roughness: 0.78,
    metalness: 0.02,
  });
  const potMesh = new THREE.Mesh(new THREE.LatheGeometry(potProfile, 28), potMat);
  potMesh.castShadow = true;
  potMesh.receiveShadow = true;
  plantGroup.add(potMesh);

  const soil = new THREE.Mesh(
    new THREE.CylinderGeometry(4.75, 4.75, 0.6, 20),
    new THREE.MeshStandardMaterial({ color: 0x2b211a, roughness: 0.96 }),
  );
  soil.position.y = 8.4;
  plantGroup.add(soil);

  const leafShape = new THREE.Shape();
  leafShape.moveTo(0, 0);
  leafShape.bezierCurveTo(1.6, 1.8, 1.9, 5.2, 0, 8.2);
  leafShape.bezierCurveTo(-1.9, 5.2, -1.6, 1.8, 0, 0);
  const leafGeo = new THREE.ExtrudeGeometry(leafShape, {
    depth: 0.08,
    bevelEnabled: true,
    bevelThickness: 0.04,
    bevelSize: 0.04,
    bevelSegments: 1,
    curveSegments: 10,
  });

  const leafColors = [0x2d6a4f, 0x40916c, 0x1b4332, 0x52b788];
  const stemMat = new THREE.MeshStandardMaterial({ color: 0x2b5a3c, roughness: 0.7 });
  for (let i = 0; i < 13; i++) {
    const angle = i * 2.39996;
    const radius = 0.6 + (i / 13) * 2.4;
    const tilt = 0.25 + (i / 13) * 0.68;
    const scale = 0.68 + ((i % 4) * 0.14);

    const stemPivot = new THREE.Group();
    stemPivot.position.set(Math.cos(angle) * radius, 8.5, Math.sin(angle) * radius);
    stemPivot.rotation.y = -angle + Math.PI / 2;
    stemPivot.rotation.x = tilt;

    const stem = new THREE.Mesh(
      new THREE.CylinderGeometry(0.12, 0.18, 5.5 * scale, 6),
      stemMat,
    );
    stem.position.y = 2.6 * scale;
    stemPivot.add(stem);

    const leafMat = new THREE.MeshStandardMaterial({
      color: leafColors[i % leafColors.length],
      roughness: 0.44,
      metalness: 0.02,
    });
    const leaf = new THREE.Mesh(leafGeo, leafMat);
    leaf.position.set(0, 4.8 * scale, 0);
    leaf.rotation.x = 0.55;
    leaf.scale.setScalar(scale * 0.85);
    leaf.castShadow = true;
    stemPivot.add(leaf);

    plantGroup.add(stemPivot);
  }
  group.add(plantGroup);

  // =========================================================================
  // 6. SONY / JBL-INSPIRED WIRELESS OVER-EAR HEADPHONES - "Audio"
  //    x=70, y=0, z=24, rotY=-0.48 (Interactive click toggles ambient sound)
  // =========================================================================
  const hpGroup = new THREE.Group();
  hpGroup.position.set(70, 0, 24);
  hpGroup.rotation.y = -0.48;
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
  // 7. CERAMIC ESPRESSO MUG ON CORK COASTER (Front of desk: x=-14, y=0.34, z=33.5)
  //    Cleanly separated from laptop, notebook, and wireless keyboard
  // =========================================================================
  const mugGroup = new THREE.Group();
  mugGroup.position.set(-14, 0.34, 33.5);
  mugGroup.rotation.y = -0.35;
  addContactShadow(mugGroup, contactTex, 10, 10, 0.02, 0.3);

  const coaster = new THREE.Mesh(
    new THREE.CylinderGeometry(4.4, 4.5, 0.35, 24),
    new THREE.MeshStandardMaterial({ color: 0x9c7b56, roughness: 0.92 }),
  );
  coaster.position.y = 0.18;
  coaster.receiveShadow = true;
  mugGroup.add(coaster);

  const mugProfile = [
    new THREE.Vector2(0, 0.35),
    new THREE.Vector2(3.1, 0.35),
    new THREE.Vector2(3.3, 6.8),
    new THREE.Vector2(2.9, 6.8),
    new THREE.Vector2(2.7, 1.0),
    new THREE.Vector2(0, 1.0),
  ];
  const mugMat = new THREE.MeshPhysicalMaterial({
    color: 0xeeeae1,
    roughness: 0.25,
    clearcoat: 0.7,
  });
  const mugMesh = new THREE.Mesh(new THREE.LatheGeometry(mugProfile, 28), mugMat);
  mugMesh.castShadow = true;
  mugGroup.add(mugMesh);

  const coffeeSurface = new THREE.Mesh(
    new THREE.CircleGeometry(2.85, 24),
    new THREE.MeshStandardMaterial({ color: 0x2b170e, roughness: 0.15 }),
  );
  coffeeSurface.rotation.x = -Math.PI / 2;
  coffeeSurface.position.y = 6.1;
  mugGroup.add(coffeeSurface);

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
  mugGroup.add(mugHandle);

  group.add(mugGroup);

  const selectNoteVisual = (noteId: string | null) => {
    noteUpdaters.forEach((entry, id) => {
      const selected = id === noteId;
      entry.redraw(selected);
      entry.group.position.z = selected ? 1.45 : 0.88;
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

  return {
    group,
    interactives,
    lampSpotLight,
    lampBulbMat,
    lampSwitchCap,
    companionRightArmPivot,
    companionHeadPivot,
    companionEyeLeft,
    companionEyeRight,
    companionEyeMat,
    companionAnchor,
    selectNoteVisual,
    setNotebookHighlight: notebookTexHandle.refresh,
    setHeadphoneAudioVisual,
  };
}
