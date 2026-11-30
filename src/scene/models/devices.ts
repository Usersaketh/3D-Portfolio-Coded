import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import type { ObjectBoundsInfo } from '../cameraMath';
import {
  createContactShadowTexture,
  createCpuFrontBottomSpecsTexture,
  createCpuRgbStripTexture,
  createKeyboardLegendTexture,
  createMouseGripTextures,
} from '../textures';
import type { InteractiveRegistration } from '../types';

export interface DevicesBuildResult {
  group: THREE.Group;
  interactives: InteractiveRegistration[];
  monitorScreenAnchor: THREE.Object3D;
  laptopScreenAnchor: THREE.Object3D;
  tabletScreenAnchor: THREE.Object3D;
  phoneScreenAnchor: THREE.Object3D;
  monitorDisplayMat: THREE.MeshStandardMaterial;
  laptopDisplayMat: THREE.MeshStandardMaterial;
  tabletDisplayMat: THREE.MeshStandardMaterial;
  phoneDisplayMat: THREE.MeshStandardMaterial;
  pcLedStripMat: THREE.MeshStandardMaterial;
  pcRgbMaterials: THREE.MeshStandardMaterial[];
  pcChamberLight: THREE.PointLight;
}

const _pos = new THREE.Vector3();
const _quat = new THREE.Quaternion();
const _norm = new THREE.Vector3();

function getAnchorFocusInfo(
  anchor: THREE.Object3D,
  surfaceWidth: number,
  surfaceHeight: number,
  fillRatio: number,
  elevationOffsetRad = 0,
  centerYOffset = 0,
): ObjectBoundsInfo {
  anchor.updateWorldMatrix(true, false);
  anchor.getWorldPosition(_pos);
  anchor.getWorldQuaternion(_quat);
  _norm.set(0, 0, 1).applyQuaternion(_quat).normalize();

  return {
    center: { x: _pos.x, y: _pos.y + centerYOffset, z: _pos.z },
    size: { x: surfaceWidth, y: surfaceHeight, z: 4 },
    faceNormal: { x: _norm.x, y: _norm.y, z: _norm.z },
    surfaceWidth,
    surfaceHeight,
    fillRatio,
    elevationOffsetRad,
  };
}

function addContactShadow(
  parent: THREE.Group,
  shadowTex: THREE.CanvasTexture,
  w: number,
  d: number,
  y = 0.02,
  opacity = 0.38,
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

/**
 * Curves any horizontal box/plane geometry gently around the vertical Y axis
 * with radius R (edges curve smoothly forward toward +Z).
 */
function curveGeometryHorizontally(
  geo: THREE.BufferGeometry,
  radius: number,
): THREE.BufferGeometry {
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const z = pos.getZ(i);
    const theta = x / radius;
    const curvedX = radius * Math.sin(theta);
    const sagitta = radius * (1 - Math.cos(theta));
    pos.setX(i, curvedX);
    pos.setZ(i, z + sagitta);
  }
  geo.computeVertexNormals();
  return geo;
}

export function buildWorkspaceDevices(anisotropy: number): DevicesBuildResult {
  const group = new THREE.Group();
  group.name = 'WorkspaceDevices';

  const interactives: InteractiveRegistration[] = [];
  const contactTex = createContactShadowTexture();

  // Calibrated smooth PBR metals, matte elastomer & matte bezels (reference aesthetic)
  const silverAlumMat = new THREE.MeshStandardMaterial({
    color: 0xd8dce3,
    roughness: 0.34,
    metalness: 0.72,
  });
  const spaceGrayAlumMat = new THREE.MeshStandardMaterial({
    color: 0x4b515e,
    roughness: 0.38,
    metalness: 0.68,
  });
  const spaceBlackMat = new THREE.MeshStandardMaterial({
    color: 0x262a33,
    roughness: 0.42,
    metalness: 0.62,
  });
  const darkAnodizedMat = new THREE.MeshStandardMaterial({
    color: 0x1e222a,
    roughness: 0.48,
    metalness: 0.52,
  });
  const elastomerMat = new THREE.MeshStandardMaterial({
    color: 0x22262e,
    roughness: 0.7,
    metalness: 0.04,
  });
  const bezelGlassMat = new THREE.MeshStandardMaterial({
    color: 0x14171c,
    roughness: 0.88,
    metalness: 0.04,
  });
  const brassMat = new THREE.MeshStandardMaterial({
    color: 0xc89b4b,
    roughness: 0.32,
    metalness: 0.78,
  });

  // =========================================================================
  // 1. CURVED CENTERPIECE MONITOR - "About Me" (x=-1.5, y=0.34, z=-22.5)
  //    Pronounced ergonomic curvature (R = 460 cm), ultra-slim bezels,
  //    edge-to-edge browser fill (61.2 x 27.88 cm)
  // =========================================================================
  const monitorGroup = new THREE.Group();
  monitorGroup.position.set(-1.5, 0.34, -22.5);

  addContactShadow(monitorGroup, contactTex, 36, 22, 0.03, 0.38);

  const monFoot = new THREE.Mesh(
    new RoundedBoxGeometry(25, 0.7, 15.5, 4, 0.32),
    silverAlumMat,
  );
  monFoot.position.set(0, 0.4, 1.5);
  monFoot.castShadow = true;
  monFoot.receiveShadow = true;
  monitorGroup.add(monFoot);

  const monFootPad = new THREE.Mesh(
    new RoundedBoxGeometry(24.2, 0.14, 14.8, 2, 0.06),
    darkAnodizedMat,
  );
  monFootPad.position.set(0, 0.07, 1.5);
  monitorGroup.add(monFootPad);

  const monNeck = new THREE.Mesh(
    new RoundedBoxGeometry(5.4, 19.2, 1.8, 3, 0.4),
    silverAlumMat,
  );
  monNeck.position.set(0, 10.2, -3.5);
  monNeck.rotation.x = -0.08;
  monNeck.castShadow = true;
  monitorGroup.add(monNeck);

  const monSpineAccent = new THREE.Mesh(
    new RoundedBoxGeometry(1.3, 14.5, 0.4, 2, 0.12),
    darkAnodizedMat,
  );
  monSpineAccent.position.set(0, 9.5, -4.42);
  monSpineAccent.rotation.x = -0.08;
  monitorGroup.add(monSpineAccent);

  const monVesa = new THREE.Mesh(
    new RoundedBoxGeometry(10.6, 9.4, 1.4, 3, 0.35),
    darkAnodizedMat,
  );
  monVesa.position.set(0, 19.2, -1.8);
  monitorGroup.add(monVesa);

  // Refined subtle ergonomic monitor panel curvature (R = 460 cm -> sleek curved silhouette + crisp edge alignment)
  const monPanelGroup = new THREE.Group();
  monPanelGroup.position.set(0, 20.8, 0);
  monPanelGroup.rotation.x = -0.03;

  const curveRadius = 460;
  const edgeSagitta = curveRadius * (1 - Math.cos(30.9 / curveRadius));

  const curvedChassisGeo = curveGeometryHorizontally(
    new THREE.BoxGeometry(62.4, 29.0, 0.9, 32, 1, 1),
    curveRadius,
  );
  const monChassis = new THREE.Mesh(curvedChassisGeo, silverAlumMat);
  monChassis.position.z = -0.95;
  monChassis.castShadow = true;
  monChassis.receiveShadow = true;
  monPanelGroup.add(monChassis);

  // Ultra-slim curved top & bottom bezels framing the 61.2 x 27.88 cm display
  const topBezelGeo = curveGeometryHorizontally(
    new THREE.BoxGeometry(62.4, 0.52, 0.85, 32, 1, 1),
    curveRadius,
  );
  const topBezel = new THREE.Mesh(topBezelGeo, bezelGlassMat);
  topBezel.position.set(0, 14.24, 0.92);
  monPanelGroup.add(topBezel);

  const bottomBezelGeo = curveGeometryHorizontally(
    new THREE.BoxGeometry(62.4, 0.62, 0.85, 32, 1, 1),
    curveRadius,
  );
  const bottomBezel = new THREE.Mesh(bottomBezelGeo, bezelGlassMat);
  bottomBezel.position.set(0, -14.25, 0.92);
  monPanelGroup.add(bottomBezel);

  [-30.92, 30.92].forEach((bx) => {
    const sideBezel = new THREE.Mesh(
      new RoundedBoxGeometry(0.56, 29.0, 1.05, 2, 0.1),
      bezelGlassMat,
    );
    sideBezel.position.set(bx, 0, 0.82 + edgeSagitta);
    sideBezel.rotation.y = bx < 0 ? 0.068 : -0.068;
    monPanelGroup.add(sideBezel);
  });

  // Tiny center webcam lens on slim top bezel
  const camDot = new THREE.Mesh(
    new THREE.CylinderGeometry(0.16, 0.16, 0.08, 12),
    spaceGrayAlumMat,
  );
  camDot.rotation.x = Math.PI / 2;
  camDot.position.set(0, 14.24, 1.36);
  monPanelGroup.add(camDot);

  // Display backing plane curved cleanly along R = 460 behind CSS3D screen
  const monitorDisplayMat = new THREE.MeshStandardMaterial({
    color: 0x0f172a,
    emissive: new THREE.Color(0x1e293b),
    emissiveIntensity: 0.42,
    roughness: 0.65,
    metalness: 0.02,
  });
  const curvedScreenBackingGeo = curveGeometryHorizontally(
    new THREE.PlaneGeometry(61.5, 28.0, 28, 1),
    curveRadius,
  );
  const monScreenPlane = new THREE.Mesh(curvedScreenBackingGeo, monitorDisplayMat);
  monScreenPlane.position.z = 0.88;
  monPanelGroup.add(monScreenPlane);

  // CSS3D anchor for 900x410 Windows UI + integrated browser (scale 0.068 -> 61.2 x 27.88 cm)
  const monitorScreenAnchor = new THREE.Object3D();
  monitorScreenAnchor.position.set(0, 0, 1.38);
  monPanelGroup.add(monitorScreenAnchor);

  monitorGroup.add(monPanelGroup);

  const monitorProxy = new THREE.Mesh(
    new THREE.BoxGeometry(64, 34, 18),
    new THREE.MeshBasicMaterial({ visible: false }),
  );
  monitorProxy.position.set(0, 18.0, 0);
  monitorGroup.add(monitorProxy);

  group.add(monitorGroup);
  interactives.push({
    id: 'monitor',
    kind: 'monitor',
    label: 'Monitor · Windows Desktop',
    sublabel: 'About Me, CMD, File Explorer & Chrome',
    group: monitorGroup,
    hitProxies: [monitorProxy],
    getFocusInfo: () =>
      getAnchorFocusInfo(monitorScreenAnchor, 61.2, 27.88, 0.81, 0.01, -0.55),
  });

  // =========================================================================
  // 2. MACBOOK PRO 14-STYLE LAPTOP - "Projects"
  //    x=-41.5, y=0.34, z=-4.5, rotY=+0.32 (Balanced ergonomic desk zone)
  //    Includes authentic staggered ANSI MacBook Pro keypad + Touch ID + inverted-T arrows
  // =========================================================================
  const laptopGroup = new THREE.Group();
  laptopGroup.position.set(-41.5, 0.34, -4.5);
  laptopGroup.rotation.y = 0.32;

  addContactShadow(laptopGroup, contactTex, 39, 28, 0.02, 0.44);

  // CNC unibody flat-edge Space Gray MacBook Pro base
  const lapBase = new THREE.Mesh(
    new RoundedBoxGeometry(33.4, 1.02, 23.0, 5, 0.42),
    silverAlumMat,
  );
  lapBase.position.set(0, 0.56, 0);
  lapBase.castShadow = true;
  lapBase.receiveShadow = true;
  laptopGroup.add(lapBase);

  // Subtle front edge thumb-scoop cutout recess (signature MacBook detail)
  const thumbScoop = new THREE.Mesh(
    new RoundedBoxGeometry(7.2, 0.28, 1.1, 2, 0.1),
    spaceGrayAlumMat,
  );
  thumbScoop.position.set(0, 0.98, 11.12);
  laptopGroup.add(thumbScoop);

  // Left side CNC ports: MagSafe 3 + 2x Thunderbolt USB-C
  const portMat = new THREE.MeshStandardMaterial({ color: 0x111318, roughness: 0.55 });
  const magSafePort = new THREE.Mesh(new RoundedBoxGeometry(0.16, 0.26, 1.25, 1, 0.05), portMat);
  magSafePort.position.set(-16.72, 0.56, -7.8);
  laptopGroup.add(magSafePort);
  [-5.2, -3.2].forEach((pz) => {
    const usbC = new THREE.Mesh(new RoundedBoxGeometry(0.16, 0.22, 0.88, 1, 0.06), portMat);
    usbC.position.set(-16.72, 0.56, pz);
    laptopGroup.add(usbC);
  });
  // Right side CNC ports: HDMI + SDXC slot
  const hdmiPort = new THREE.Mesh(new RoundedBoxGeometry(0.16, 0.28, 1.4, 1, 0.04), portMat);
  hdmiPort.position.set(16.72, 0.56, -7.4);
  laptopGroup.add(hdmiPort);
  const sdSlot = new THREE.Mesh(new RoundedBoxGeometry(0.16, 0.16, 2.2, 1, 0.03), portMat);
  sdSlot.position.set(16.72, 0.56, -3.2);
  laptopGroup.add(sdSlot);

  const footGeo = new THREE.CylinderGeometry(0.95, 0.95, 0.14, 14);
  [
    [-13.8, -9.2],
    [13.8, -9.2],
    [-13.8, 9.2],
    [13.8, 9.2],
  ].forEach(([fx, fz]) => {
    const f = new THREE.Mesh(footGeo, darkAnodizedMat);
    f.position.set(fx, 0.07, fz);
    laptopGroup.add(f);
  });

  // Double-anodized recessed black MacBook keyboard well
  const lapKeyWell = new THREE.Mesh(
    new RoundedBoxGeometry(27.8, 0.14, 10.6, 2, 0.05),
    darkAnodizedMat,
  );
  lapKeyWell.position.set(0, 1.04, -2.5);
  laptopGroup.add(lapKeyWell);

  // Realistic staggered ANSI MacBook Pro keypad (14.5u = 26.8cm across well [-13.4 .. +13.4])
  const lapKeyMat = new THREE.MeshStandardMaterial({
    color: 0x171a21,
    roughness: 0.6,
    metalness: 0.08,
  });
  const lapKeyUnitGeo = new RoundedBoxGeometry(1.0, 0.17, 1.0, 1, 0.04);
  const lapKeys: { cx: number; cz: number; w: number; d: number }[] = [];

  const u = 1.82;
  const originX = -13.195; // 14.5 * 1.82 = 26.39 cm -> [-13.195 .. +13.195]
  const pushRow = (zCenter: number, rowDepth: number, widths: number[]) => {
    let cursor = 0;
    for (const wu of widths) {
      const w = wu * u - 0.18;
      const cx = originX + (cursor + wu * 0.5) * u;
      lapKeys.push({ cx, cz: zCenter, w, d: rowDepth });
      cursor += wu;
    }
  };

  // Row 0: Full-height-style slim Function row (Esc + F1..F12, Touch ID placed separately as cylinder)
  pushRow(-6.74, 1.02, [
    1.5,
    1.0,
    1.0,
    1.0,
    1.0,
    1.0,
    1.0,
    1.0,
    1.0,
    1.0,
    1.0,
    1.0,
    1.0,
  ]);
  // Row 1: Number row + wide Delete
  pushRow(-5.18, 1.48, [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1.5]);
  // Row 2: Tab + QWERTY + backslash
  pushRow(-3.48, 1.48, [1.5, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1.0]);
  // Row 3: Caps + ASDF + Return
  pushRow(-1.78, 1.48, [1.8, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1.7]);
  // Row 4: Shift + ZXCV + Shift
  pushRow(-0.08, 1.48, [2.3, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 2.2]);
  // Row 5: Fn, Ctrl, Opt, Cmd, Spacebar (5.0u), Cmd, Opt
  pushRow(1.62, 1.48, [1.0, 1.0, 1.0, 1.25, 5.0, 1.25, 1.0]);

  // Inverted-T half-height arrow keys occupying remaining 3.0u on Row 5 (cursor 11.5..14.5)
  const arrowLeftX = originX + 12.0 * u;
  const arrowMidX = originX + 13.0 * u;
  const arrowRightX = originX + 14.0 * u;
  const arrowHalfW = u - 0.18;
  lapKeys.push({ cx: arrowLeftX, cz: 1.98, w: arrowHalfW, d: 0.7 });
  lapKeys.push({ cx: arrowMidX, cz: 1.24, w: arrowHalfW, d: 0.68 });
  lapKeys.push({ cx: arrowMidX, cz: 1.98, w: arrowHalfW, d: 0.7 });
  lapKeys.push({ cx: arrowRightX, cz: 1.98, w: arrowHalfW, d: 0.7 });

  const lapKeyInst = new THREE.InstancedMesh(
    lapKeyUnitGeo,
    lapKeyMat,
    lapKeys.length,
  );
  const kDummy = new THREE.Object3D();
  lapKeys.forEach((k, idx) => {
    kDummy.position.set(k.cx, 1.14, k.cz);
    kDummy.rotation.set(0, 0, 0);
    kDummy.scale.set(k.w, 1, k.d);
    kDummy.updateMatrix();
    lapKeyInst.setMatrixAt(idx, kDummy.matrix);
  });
  lapKeyInst.instanceMatrix.needsUpdate = true;
  lapKeyInst.computeBoundingSphere();
  laptopGroup.add(lapKeyInst);

  // Circular Touch ID button at top-right of Function row
  const touchIdKey = new THREE.Mesh(
    new THREE.CylinderGeometry(0.56, 0.56, 0.17, 18),
    lapKeyMat,
  );
  touchIdKey.position.set(originX + 14.0 * u, 1.14, -6.74);
  laptopGroup.add(touchIdKey);

  const touchIdRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.42, 0.04, 8, 20),
    spaceGrayAlumMat,
  );
  touchIdRing.rotation.x = Math.PI / 2;
  touchIdRing.position.set(originX + 14.0 * u, 1.23, -6.74);
  laptopGroup.add(touchIdRing);

  // Subtle side speaker grilles flanking keyboard
  [-15.1, 15.1].forEach((sx) => {
    const grille = new THREE.Mesh(
      new THREE.PlaneGeometry(1.5, 9.8),
      new THREE.MeshStandardMaterial({ color: 0x2c303a, roughness: 0.78 }),
    );
    grille.rotation.x = -Math.PI / 2;
    grille.position.set(sx, 1.09, -2.5);
    laptopGroup.add(grille);
  });

  // Compact MacBook Force Touch glass trackpad
  const lapTrackpad = new THREE.Mesh(
    new RoundedBoxGeometry(10.6, 0.08, 6.2, 2, 0.04),
    new THREE.MeshStandardMaterial({
      color: 0xc2c7d0,
      roughness: 0.42,
      metalness: 0.38,
    }),
  );
  lapTrackpad.position.set(0, 1.08, 6.1);
  laptopGroup.add(lapTrackpad);

  const lapHinge = new THREE.Mesh(
    new THREE.CylinderGeometry(0.45, 0.45, 25.2, 16),
    darkAnodizedMat,
  );
  lapHinge.rotation.z = Math.PI / 2;
  lapHinge.position.set(0, 1.13, -11.05);
  laptopGroup.add(lapHinge);

  // MacBook Pro ultra-thin aluminum display lid + matte black bezel + centered notch
  const lapLidPivot = new THREE.Group();
  lapLidPivot.position.set(0, 1.13, -11.05);
  lapLidPivot.rotation.x = -0.34;

  const lapLidShell = new THREE.Mesh(
    new RoundedBoxGeometry(33.1, 21.1, 0.56, 4, 0.32),
    silverAlumMat,
  );
  lapLidShell.position.set(0, 10.65, 0);
  lapLidShell.castShadow = true;
  lapLidPivot.add(lapLidShell);

  const lapBezel = new THREE.Mesh(
    new RoundedBoxGeometry(32.5, 20.5, 0.18, 3, 0.24),
    bezelGlassMat,
  );
  lapBezel.position.set(0, 10.65, 0.24);
  lapLidPivot.add(lapBezel);

  const laptopDisplayMat = new THREE.MeshStandardMaterial({
    color: 0x0f172a,
    emissive: new THREE.Color(0x1e293b),
    emissiveIntensity: 0.55,
    roughness: 0.65,
    metalness: 0.02,
  });
  const lapScreenPlane = new THREE.Mesh(
    new THREE.PlaneGeometry(31.8, 19.8),
    laptopDisplayMat,
  );
  lapScreenPlane.position.set(0, 10.65, 0.35);
  lapLidPivot.add(lapScreenPlane);

  // Signature centered MacBook Pro camera notch + 1080p sapphire lens dot
  const lapNotch = new THREE.Mesh(
    new RoundedBoxGeometry(3.5, 0.85, 0.12, 2, 0.18),
    bezelGlassMat,
  );
  lapNotch.position.set(0, 20.22, 0.43);
  lapLidPivot.add(lapNotch);

  const lapCamLens = new THREE.Mesh(
    new THREE.CylinderGeometry(0.14, 0.14, 0.06, 12),
    spaceGrayAlumMat,
  );
  lapCamLens.rotation.x = Math.PI / 2;
  lapCamLens.position.set(0, 20.2, 0.49);
  lapLidPivot.add(lapCamLens);

  // CSS3D anchor for 636x396 macOS desktop (scale 0.05 -> 31.8 x 19.8 cm)
  const laptopScreenAnchor = new THREE.Object3D();
  laptopScreenAnchor.position.set(0, 10.65, 0.40);
  lapLidPivot.add(laptopScreenAnchor);

  laptopGroup.add(lapLidPivot);

  const laptopProxy = new THREE.Mesh(
    new THREE.BoxGeometry(35, 22, 26),
    new THREE.MeshBasicMaterial({ visible: false }),
  );
  laptopProxy.position.set(0, 10.5, -1);
  laptopGroup.add(laptopProxy);

  group.add(laptopGroup);
  interactives.push({
    id: 'laptop',
    kind: 'laptop',
    label: 'MacBook Pro · Projects',
    sublabel: 'Open macOS interactive project showcase',
    group: laptopGroup,
    hitProxies: [laptopProxy],
    getFocusInfo: () =>
      getAnchorFocusInfo(laptopScreenAnchor, 31.8, 19.8, 0.78, 0.02, -0.3),
  });

  // =========================================================================
  // 3. MATTE-BLACK MECHANICAL KEYBOARD (x=-5.5, y=0.34, z=9.5)
  //    Full 6-row layout with Spacebar + modifiers + arrows sitting cleanly on deck
  // =========================================================================
  const kbGroup = new THREE.Group();
  kbGroup.position.set(-5.5, 0.34, 9.5);
  addContactShadow(kbGroup, contactTex, 43, 17, 0.02, 0.3);

  const kbMetalMat = new THREE.MeshStandardMaterial({
    color: 0x111318,
    roughness: 0.44,
    metalness: 0.46,
  });
  const kbChamferTrimMat = new THREE.MeshStandardMaterial({
    color: 0x242830,
    roughness: 0.34,
    metalness: 0.68,
  });

  // Extruded CNC wedge profile with raised front deck so row 6 never clips
  const kbWedgeProfile = new THREE.Shape();
  kbWedgeProfile.moveTo(-6.55, 0.02);
  kbWedgeProfile.lineTo(6.55, 0.02);
  kbWedgeProfile.lineTo(6.55, 0.68);
  kbWedgeProfile.lineTo(-5.6, 1.68);
  kbWedgeProfile.quadraticCurveTo(-6.58, 1.76, -6.58, 0.88);
  kbWedgeProfile.closePath();

  const kbBodyGeo = new THREE.ExtrudeGeometry(kbWedgeProfile, {
    depth: 39.8,
    bevelEnabled: true,
    bevelThickness: 0.16,
    bevelSize: 0.14,
    bevelSegments: 3,
  });
  kbBodyGeo.rotateY(Math.PI / 2);
  kbBodyGeo.translate(-19.9, 0, 0);
  const kbChassis = new THREE.Mesh(kbBodyGeo, kbMetalMat);
  kbChassis.castShadow = true;
  kbChassis.receiveShadow = true;
  kbGroup.add(kbChassis);

  // Machined metallic rear cylinder + front chamfer trim bar
  const kbRearCylinder = new THREE.Mesh(
    new THREE.CylinderGeometry(0.84, 0.84, 40.0, 24),
    kbMetalMat,
  );
  kbRearCylinder.rotation.z = Math.PI / 2;
  kbRearCylinder.position.set(0, 1.08, -5.92);
  kbRearCylinder.castShadow = true;
  kbGroup.add(kbRearCylinder);

  const kbFrontTrim = new THREE.Mesh(
    new RoundedBoxGeometry(39.4, 0.1, 0.22, 2, 0.04),
    kbChamferTrimMat,
  );
  kbFrontTrim.position.set(0, 0.7, 6.45);
  kbGroup.add(kbFrontTrim);

  // Tactile knurled rotary media knob on top-right corner
  const kbKnobBase = new THREE.Mesh(
    new THREE.CylinderGeometry(0.62, 0.66, 0.24, 20),
    darkAnodizedMat,
  );
  kbKnobBase.position.set(17.9, 1.6, -5.0);
  kbGroup.add(kbKnobBase);
  const kbKnob = new THREE.Mesh(
    new THREE.CylinderGeometry(0.52, 0.52, 0.42, 22),
    kbChamferTrimMat,
  );
  kbKnob.position.set(17.9, 1.8, -5.0);
  kbGroup.add(kbKnob);

  // 3 crisp status LEDs (Caps / Num / Wireless)
  const kbLedMat = new THREE.MeshStandardMaterial({
    color: 0x38bdf8,
    emissive: new THREE.Color(0x0ea5e9),
    emissiveIntensity: 0.9,
    roughness: 0.2,
  });
  [12.2, 13.9, 15.6].forEach((lx) => {
    const ledDot = new THREE.Mesh(
      new THREE.CylinderGeometry(0.08, 0.08, 0.06, 10),
      kbLedMat,
    );
    ledDot.position.set(lx, 1.58, -5.0);
    kbGroup.add(ledDot);
  });

  // Recessed anodized key well with subtle backlit plate bed
  const kbDeckAngle = 0.072;
  const kbDeckPivot = new THREE.Group();
  kbDeckPivot.position.set(0, 1.22, 0.48);
  kbDeckPivot.rotation.x = kbDeckAngle;

  const kbBacklightPlate = new THREE.Mesh(
    new RoundedBoxGeometry(37.6, 0.14, 10.7, 2, 0.06),
    new THREE.MeshStandardMaterial({
      color: 0x161b24,
      emissive: new THREE.Color(0x1e3a5f),
      emissiveIntensity: 0.45,
      roughness: 0.45,
    }),
  );
  kbBacklightPlate.position.set(0, -0.02, 0.0);
  kbDeckPivot.add(kbBacklightPlate);

  // Sculpted beveled PBT mechanical keycaps across all 6 rows
  const unitW = 1.56;
  const rowStep = 1.56;
  const keyBaseGeo = new RoundedBoxGeometry(1.4, 0.34, 1.4, 2, 0.14);
  const keyCharcoalMat = new THREE.MeshStandardMaterial({
    color: 0x0d0f14,
    roughness: 0.54,
    metalness: 0.04,
  });
  const kbKeyInst = new THREE.InstancedMesh(keyBaseGeo, keyCharcoalMat, 128);
  const kbDummy = new THREE.Object3D();
  let kbIdx = 0;

  const startX = -17.35;
  const startZ = -3.9;
  for (let r = 0; r < 6; r++) {
    for (let c = 0; c < 22; c++) {
      if (c === 14) continue;
      if (r === 4 && (c === 15 || c === 17)) continue;
      if (r === 5 && c >= 5 && c <= 9) continue; // Spacebar slot
      if (r === 5 && (c === 18 || c === 19)) continue; // Wide Numpad 0 slot
      if ((r === 2 || r === 3 || r === 4 || r === 5) && c === 21) continue; // Tall + and Enter slots
      if (kbIdx >= 128) break;

      const xPos = startX + c * unitW + (c >= 15 ? 0.32 : 0) + (c >= 18 ? 0.28 : 0);
      kbDummy.position.set(xPos, 0.19, startZ + r * rowStep);
      kbDummy.rotation.set(0, 0, 0);
      kbDummy.scale.set(1, 1, 1);
      kbDummy.updateMatrix();
      kbKeyInst.setMatrixAt(kbIdx++, kbDummy.matrix);
    }
  }
  kbKeyInst.count = kbIdx;
  kbKeyInst.instanceMatrix.needsUpdate = true;
  kbKeyInst.computeBoundingSphere();
  kbKeyInst.castShadow = true;
  kbDeckPivot.add(kbKeyInst);

  // Subtle dark slate Esc keycap matching full matte-black mechanical board
  const kbEscAccent = new THREE.Mesh(
    new RoundedBoxGeometry(1.42, 0.36, 1.42, 2, 0.14),
    new THREE.MeshStandardMaterial({ color: 0x1a1e26, roughness: 0.48 }),
  );
  kbEscAccent.position.set(startX, 0.2, startZ);
  kbDeckPivot.add(kbEscAccent);

  // Sculpted Spacebar, Numpad 0, +, and Enter
  const kbSpace = new THREE.Mesh(
    new RoundedBoxGeometry(7.65, 0.34, 1.4, 2, 0.14),
    keyCharcoalMat,
  );
  kbSpace.position.set(startX + 7 * unitW, 0.19, startZ + 5 * rowStep);
  kbDeckPivot.add(kbSpace);

  const kbNum0 = new THREE.Mesh(
    new RoundedBoxGeometry(2.98, 0.34, 1.4, 2, 0.14),
    keyCharcoalMat,
  );
  kbNum0.position.set(startX + 18.5 * unitW + 0.6, 0.19, startZ + 5 * rowStep);
  kbDeckPivot.add(kbNum0);

  const kbNumPlus = new THREE.Mesh(
    new RoundedBoxGeometry(1.4, 0.34, 2.98, 2, 0.14),
    keyCharcoalMat,
  );
  kbNumPlus.position.set(startX + 21 * unitW + 0.6, 0.19, startZ + 2.5 * rowStep);
  kbDeckPivot.add(kbNumPlus);

  const kbNumEnter = new THREE.Mesh(
    new RoundedBoxGeometry(1.4, 0.34, 2.98, 2, 0.14),
    keyCharcoalMat,
  );
  kbNumEnter.position.set(startX + 21 * unitW + 0.6, 0.19, startZ + 4.5 * rowStep);
  kbDeckPivot.add(kbNumEnter);

  // Crisp printed legends overlay aligned 1:1 over all 6 keycap rows including Spacebar & Arrows
  const legendTex = createKeyboardLegendTexture(anisotropy);
  const legendPlane = new THREE.Mesh(
    new THREE.PlaneGeometry(35.2, 9.36),
    new THREE.MeshBasicMaterial({
      map: legendTex,
      transparent: true,
      alphaTest: 0.08,
      depthWrite: false,
    }),
  );
  legendPlane.rotation.x = -Math.PI / 2;
  legendPlane.position.set(-0.67, 0.378, 0.0);
  kbDeckPivot.add(legendPlane);

  kbGroup.add(kbDeckPivot);
  group.add(kbGroup);

  // =========================================================================
  // 4. SMOOTH AERODYNAMIC MATTE-BLACK RGB MOUSE (x=20.0, y=0.34, z=9.5)
  //    Continuous smooth sculpted matte top surface (no faceted bump),
  //    flush split click paddles, recessed RGB channel, notched wheel & cord
  // =========================================================================
  const mouseGroup = new THREE.Group();
  mouseGroup.position.set(20.0, 0.34, 9.5);
  mouseGroup.rotation.y = -0.05;
  addContactShadow(mouseGroup, contactTex, 9.5, 14.5, 0.02, 0.34);

  const gamingShellMat = new THREE.MeshStandardMaterial({
    color: 0x15181e,
    roughness: 0.44,
    metalness: 0.14,
  });
  const gamingTrimMat = new THREE.MeshStandardMaterial({
    color: 0x1e222b,
    roughness: 0.38,
    metalness: 0.26,
  });
  const gripTextures = createMouseGripTextures(anisotropy);
  const rubberGripMat = new THREE.MeshStandardMaterial({
    map: gripTextures.map,
    bumpMap: gripTextures.bumpMap,
    bumpScale: 0.03,
    roughness: 0.85,
    metalness: 0.05,
  });
  const rgbSpectrumMouseTex = createCpuRgbStripTexture(anisotropy);
  const mouseRgbMat = new THREE.MeshStandardMaterial({
    map: rgbSpectrumMouseTex,
    emissiveMap: rgbSpectrumMouseTex,
    emissive: new THREE.Color(0xffffff),
    emissiveIntensity: 1.45,
    roughness: 0.22,
  });

  // Smooth aerodynamic lower base skirt
  const mBase = new THREE.Mesh(
    new THREE.CylinderGeometry(2.55, 2.95, 0.88, 32),
    gamingTrimMat,
  );
  mBase.scale.set(1.04, 1, 1.92);
  mBase.position.set(0, 0.46, 0.2);
  mBase.castShadow = true;
  mBase.receiveShadow = true;
  mouseGroup.add(mBase);

  // High-segment continuous contoured top shell (smooth flowing back-to-front profile)
  const palmShellGeo = new THREE.SphereGeometry(1, 36, 24);
  const pmPos = palmShellGeo.attributes.position;
  for (let i = 0; i < pmPos.count; i++) {
    const px = pmPos.getX(i);
    let py = pmPos.getY(i);
    const pz = pmPos.getZ(i);
    if (py < 0) {
      py = 0.04;
    } else {
      // Smooth continuous arch peaking gently at mid-rear (pz=0.15) and sloping sleekly to nose (pz=-1)
      const zNorm = THREE.MathUtils.clamp((pz + 1) / 2, 0, 1);
      const archEnvelope = Math.sin(Math.pow(zNorm, 0.78) * Math.PI * 0.92);
      const smoothPy = Math.pow(Math.max(0, py), 0.72);
      py = smoothPy * (0.42 + 0.58 * archEnvelope);
    }
    const waistScale = pz > 0.45 ? 1 - (pz - 0.45) * 0.22 : pz < -0.55 ? 1 - (-0.55 - pz) * 0.14 : 1.0;
    pmPos.setXYZ(i, px * 2.82 * waistScale, py * 2.38, pz * 4.85);
  }
  palmShellGeo.computeVertexNormals();
  const palmShell = new THREE.Mesh(palmShellGeo, gamingShellMat);
  palmShell.position.set(0, 0.68, 0.35);
  palmShell.castShadow = true;
  palmShell.receiveShadow = true;
  mouseGroup.add(palmShell);

  // Flush split click seams & smooth side RGB edge contours
  [-1, 1].forEach((side) => {
    const sideCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(side * 2.38, 0.96, -4.1),
      new THREE.Vector3(side * 2.8, 1.04, -1.2),
      new THREE.Vector3(side * 2.84, 0.88, 2.2),
      new THREE.Vector3(side * 2.15, 0.62, 4.65),
    ]);
    const sideRgb = new THREE.Mesh(
      new THREE.TubeGeometry(sideCurve, 28, 0.1, 10, false),
      mouseRgbMat,
    );
    mouseGroup.add(sideRgb);

    const sideSkirt = new THREE.Mesh(
      new RoundedBoxGeometry(0.36, 0.88, 6.2, 3, 0.12),
      rubberGripMat,
    );
    sideSkirt.position.set(side * 2.66, 0.78, 0.3);
    sideSkirt.rotation.z = side * -0.18;
    mouseGroup.add(sideSkirt);
  });

  // Subtle recessed center button separator seam + illuminated scroll collar (flush, no protruding block)
  const scrollWell = new THREE.Mesh(
    new RoundedBoxGeometry(0.86, 0.22, 2.2, 2, 0.08),
    mouseRgbMat,
  );
  scrollWell.position.set(0, 2.02, -3.1);
  scrollWell.rotation.x = 0.26;
  mouseGroup.add(scrollWell);

  const centerSeamRgb = new THREE.Mesh(
    new RoundedBoxGeometry(0.28, 0.14, 2.8, 2, 0.05),
    mouseRgbMat,
  );
  centerSeamRgb.position.set(0, 2.52, -1.25);
  centerSeamRgb.rotation.x = 0.21;
  mouseGroup.add(centerSeamRgb);

  // Treaded matte-black scroll wheel
  const gamingWheel = new THREE.Mesh(
    new THREE.CylinderGeometry(0.54, 0.54, 0.5, 20),
    gamingShellMat,
  );
  gamingWheel.rotation.z = Math.PI / 2;
  gamingWheel.position.set(0, 2.22, -3.15);
  mouseGroup.add(gamingWheel);

  // Side circular thumb button flush on left grip
  const sideThumbCircle = new THREE.Mesh(
    new THREE.CylinderGeometry(0.36, 0.36, 0.18, 16),
    gamingTrimMat,
  );
  sideThumbCircle.rotation.z = Math.PI / 2;
  sideThumbCircle.position.set(-2.85, 1.08, -0.3);
  mouseGroup.add(sideThumbCircle);

  // Braided matte-black front USB cable stub angling smoothly forward
  const cordCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 1.05, -4.55),
    new THREE.Vector3(-0.35, 0.58, -6.25),
    new THREE.Vector3(-0.85, 0.18, -8.15),
  ]);
  const mouseCord = new THREE.Mesh(
    new THREE.TubeGeometry(cordCurve, 14, 0.15, 8, false),
    gamingTrimMat,
  );
  mouseGroup.add(mouseCord);

  group.add(mouseGroup);

  // =========================================================================
  // 5. LANDSCAPE TABLET ON ADJUSTABLE ROTATING METAL STAND (Reference image)
  //    x=33.5, y=0.34, z=0.5, rotY=-0.18 (Matte black openwork stand + swivel disc
  //    + dual hex-bolt hinge arms + grey silicone pads + dual front support hooks)
  // =========================================================================
  const tabletGroup = new THREE.Group();
  tabletGroup.position.set(33.5, 0.34, 0.5);
  tabletGroup.rotation.y = -0.18;

  addContactShadow(tabletGroup, contactTex, 26, 17, 0.02, 0.42);

  const standMetalMat = new THREE.MeshStandardMaterial({
    color: 0x1b1d22,
    roughness: 0.42,
    metalness: 0.78,
  });
  const standSwivelDiscMat = new THREE.MeshStandardMaterial({
    color: 0x121418,
    roughness: 0.32,
    metalness: 0.88,
  });
  const standPadMat = new THREE.MeshStandardMaterial({
    color: 0x767c85,
    roughness: 0.86,
    metalness: 0.04,
  });
  const standHexBoltMat = new THREE.MeshStandardMaterial({
    color: 0xd8dee6,
    roughness: 0.22,
    metalness: 0.94,
  });

  // Chamfered octagonal-notched black anodized aluminum base plate (matching reference)
  const standBaseShape = new THREE.Shape();
  standBaseShape.moveTo(-6.2, -5.0);
  standBaseShape.lineTo(-2.6, -5.0);
  standBaseShape.lineTo(-2.0, -4.3);
  standBaseShape.lineTo(2.0, -4.3);
  standBaseShape.lineTo(2.6, -5.0);
  standBaseShape.lineTo(6.2, -5.0);
  standBaseShape.lineTo(7.4, -3.5);
  standBaseShape.lineTo(7.0, 3.8);
  standBaseShape.lineTo(6.0, 5.2);
  standBaseShape.lineTo(2.4, 5.2);
  standBaseShape.lineTo(1.7, 4.4);
  standBaseShape.lineTo(-1.7, 4.4);
  standBaseShape.lineTo(-2.4, 5.2);
  standBaseShape.lineTo(-6.0, 5.2);
  standBaseShape.lineTo(-7.0, 3.8);
  standBaseShape.lineTo(-7.4, -3.5);
  standBaseShape.closePath();

  const standBaseGeo = new THREE.ExtrudeGeometry(standBaseShape, {
    depth: 0.34,
    bevelEnabled: true,
    bevelThickness: 0.06,
    bevelSize: 0.08,
    bevelSegments: 2,
  });
  standBaseGeo.rotateX(-Math.PI / 2);
  const standBasePlate = new THREE.Mesh(standBaseGeo, standMetalMat);
  standBasePlate.position.set(0, 0.08, 0.4);
  standBasePlate.castShadow = true;
  standBasePlate.receiveShadow = true;
  tabletGroup.add(standBasePlate);

  // Circular 360-degree rotating swivel turntable ring + radial center disc
  const swivelRing = new THREE.Mesh(
    new THREE.CylinderGeometry(4.0, 4.2, 0.32, 36),
    standMetalMat,
  );
  swivelRing.position.set(0, 0.56, 0.25);
  tabletGroup.add(swivelRing);

  const swivelCenterDisc = new THREE.Mesh(
    new THREE.CylinderGeometry(3.25, 3.3, 0.4, 36),
    standSwivelDiscMat,
  );
  swivelCenterDisc.position.set(0, 0.62, 0.25);
  tabletGroup.add(swivelCenterDisc);

  // Lower hinge axle & dual side chrome hex pivot bolts
  const lowerHingeBarrel = new THREE.Mesh(
    new THREE.CylinderGeometry(0.46, 0.46, 6.2, 18),
    standMetalMat,
  );
  lowerHingeBarrel.rotation.z = Math.PI / 2;
  lowerHingeBarrel.position.set(0, 1.05, -2.55);
  tabletGroup.add(lowerHingeBarrel);

  [-3.25, 3.25].forEach((bx) => {
    const bolt = new THREE.Mesh(
      new THREE.CylinderGeometry(0.36, 0.36, 0.42, 6),
      standHexBoltMat,
    );
    bolt.rotation.z = Math.PI / 2;
    bolt.position.set(bx, 1.05, -2.55);
    tabletGroup.add(bolt);
  });

  // Articulated angled aluminum strut arm rising cleanly from rear swivel hinge up to cradle hinge
  const armStrutStart = new THREE.Vector3(0, 1.05, -2.55);
  const armStrutEnd = new THREE.Vector3(0, 7.3, 0.75);
  const armDir = armStrutEnd.clone().sub(armStrutStart);
  const armLen = armDir.length();
  [-2.15, 2.15].forEach((ax) => {
    const armBar = new THREE.Mesh(
      new RoundedBoxGeometry(0.75, armLen, 0.52, 2, 0.12),
      standMetalMat,
    );
    armBar.position.set(
      ax,
      (armStrutStart.y + armStrutEnd.y) / 2,
      (armStrutStart.z + armStrutEnd.z) / 2,
    );
    armBar.quaternion.setFromUnitVectors(
      new THREE.Vector3(0, 1, 0),
      armDir.clone().normalize(),
    );
    armBar.castShadow = true;
    tabletGroup.add(armBar);
  });

  // Upper hinge barrel + silver hex bolts connecting strut arm to back cradle
  const upperHingeBarrel = new THREE.Mesh(
    new THREE.CylinderGeometry(0.46, 0.46, 6.0, 18),
    standMetalMat,
  );
  upperHingeBarrel.rotation.z = Math.PI / 2;
  upperHingeBarrel.position.set(0, 7.3, 0.75);
  tabletGroup.add(upperHingeBarrel);

  [-3.15, 3.15].forEach((bx) => {
    const bolt = new THREE.Mesh(
      new THREE.CylinderGeometry(0.34, 0.34, 0.38, 6),
      standHexBoltMat,
    );
    bolt.rotation.z = Math.PI / 2;
    bolt.position.set(bx, 7.3, 0.75);
    tabletGroup.add(bolt);
  });

  // Tilted openwork black metal cradle backplate with central octagonal hollow cutout
  // + grey silicone anti-slip pads + 2 curved lower front lip hooks (matching reference)
  const cradleTiltPivot = new THREE.Group();
  cradleTiltPivot.position.set(0, 8.3, 1.35);
  cradleTiltPivot.rotation.x = -Math.PI / 2 + 0.88;

  const backplateShape = new THREE.Shape();
  backplateShape.moveTo(-7.0, -5.4);
  backplateShape.lineTo(7.0, -5.4);
  backplateShape.lineTo(8.3, -2.5);
  backplateShape.lineTo(8.3, 4.4);
  backplateShape.lineTo(5.8, 6.6);
  backplateShape.lineTo(-5.8, 6.6);
  backplateShape.lineTo(-8.3, 4.4);
  backplateShape.lineTo(-8.3, -2.5);
  backplateShape.closePath();

  const backplateHole = new THREE.Path();
  backplateHole.moveTo(-4.1, -0.5);
  backplateHole.lineTo(4.1, -0.5);
  backplateHole.lineTo(5.1, 0.9);
  backplateHole.lineTo(5.1, 3.8);
  backplateHole.lineTo(3.8, 4.9);
  backplateHole.lineTo(-3.8, 4.9);
  backplateHole.lineTo(-5.1, 3.8);
  backplateHole.lineTo(-5.1, 0.9);
  backplateHole.closePath();
  backplateShape.holes.push(backplateHole);

  const cradleBackGeo = new THREE.ExtrudeGeometry(backplateShape, {
    depth: 0.36,
    bevelEnabled: true,
    bevelThickness: 0.05,
    bevelSize: 0.06,
    bevelSegments: 2,
  });
  cradleBackGeo.translate(0, 0, -0.18);
  const cradleBackplate = new THREE.Mesh(cradleBackGeo, standMetalMat);
  cradleBackplate.castShadow = true;
  cradleTiltPivot.add(cradleBackplate);

  // 4 light-grey silicone anti-slip pads matching reference image
  const topPad = new THREE.Mesh(new RoundedBoxGeometry(5.6, 0.9, 0.14, 2, 0.04), standPadMat);
  topPad.position.set(0, 5.7, 0.22);
  cradleTiltPivot.add(topPad);

  [-6.7, 6.7].forEach((px) => {
    const sidePad = new THREE.Mesh(new RoundedBoxGeometry(1.15, 4.4, 0.14, 2, 0.04), standPadMat);
    sidePad.position.set(px, 1.8, 0.22);
    cradleTiltPivot.add(sidePad);
  });

  const bottomCenterPad = new THREE.Mesh(
    new RoundedBoxGeometry(4.4, 2.1, 0.14, 2, 0.04),
    standPadMat,
  );
  bottomCenterPad.position.set(0, -2.55, 0.22);
  cradleTiltPivot.add(bottomCenterPad);

  // Dual curved lower front support hooks cradling the tablet bottom edge
  [-4.3, 4.3].forEach((hx) => {
    const hookShelf = new THREE.Mesh(
      new RoundedBoxGeometry(2.6, 0.36, 1.35, 2, 0.1),
      standMetalMat,
    );
    hookShelf.position.set(hx, -5.3, 0.78);
    cradleTiltPivot.add(hookShelf);

    const hookFrontLip = new THREE.Mesh(
      new RoundedBoxGeometry(2.6, 1.0, 0.32, 2, 0.1),
      standMetalMat,
    );
    hookFrontLip.position.set(hx, -4.9, 1.36);
    cradleTiltPivot.add(hookFrontLip);

    const hookPad = new THREE.Mesh(
      new RoundedBoxGeometry(2.2, 0.14, 0.95, 1, 0.04),
      standPadMat,
    );
    hookPad.position.set(hx, -5.08, 0.82);
    cradleTiltPivot.add(hookPad);
  });

  tabletGroup.add(cradleTiltPivot);

  // Tablet body resting firmly atop the two front cradle hooks against silicone pads
  const tabletTiltPivot = new THREE.Group();
  tabletTiltPivot.position.set(0, 10.05, 1.82);
  tabletTiltPivot.rotation.x = -Math.PI / 2 + 0.88;

  const tabletChassis = new THREE.Mesh(
    new RoundedBoxGeometry(25.6, 16.7, 0.64, 4, 0.52),
    spaceGrayAlumMat,
  );
  tabletChassis.castShadow = true;
  tabletChassis.receiveShadow = true;
  tabletTiltPivot.add(tabletChassis);

  // Small matte bezel framing the 23.68 x 14.8 cm Android tablet display
  const tabletBezel = new THREE.Mesh(
    new RoundedBoxGeometry(25.15, 16.25, 0.16, 3, 0.42),
    bezelGlassMat,
  );
  tabletBezel.position.z = 0.28;
  tabletTiltPivot.add(tabletBezel);

  // Centered front camera lens inside top tablet bezel
  const tabletCam = new THREE.Mesh(
    new THREE.CylinderGeometry(0.14, 0.14, 0.06, 12),
    spaceGrayAlumMat,
  );
  tabletCam.rotation.x = Math.PI / 2;
  tabletCam.position.set(0, 7.74, 0.37);
  tabletTiltPivot.add(tabletCam);

  const tabletDisplayMat = new THREE.MeshStandardMaterial({
    color: 0x0f172a,
    emissive: new THREE.Color(0x1e293b),
    emissiveIntensity: 0.45,
    roughness: 0.65,
    metalness: 0.02,
  });
  const tabletScreenPlane = new THREE.Mesh(
    new THREE.PlaneGeometry(23.68, 14.8),
    tabletDisplayMat,
  );
  tabletScreenPlane.position.z = 0.37;
  tabletTiltPivot.add(tabletScreenPlane);

  const stylus = new THREE.Mesh(
    new THREE.CylinderGeometry(0.32, 0.32, 13.8, 14),
    new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.38, metalness: 0.18 }),
  );
  stylus.rotation.z = Math.PI / 2;
  stylus.position.set(0, 8.72, 0.02);
  tabletTiltPivot.add(stylus);

  const stylusTip = new THREE.Mesh(
    new THREE.ConeGeometry(0.32, 0.95, 14),
    darkAnodizedMat,
  );
  stylusTip.rotation.z = -Math.PI / 2;
  stylusTip.position.set(7.35, 8.72, 0.02);
  tabletTiltPivot.add(stylusTip);

  // CSS3D anchor for 640x400 Android Tablet UI (scale 0.037 -> 23.68 x 14.8 cm)
  const tabletScreenAnchor = new THREE.Object3D();
  tabletScreenAnchor.position.set(0, 0, 0.42);
  tabletTiltPivot.add(tabletScreenAnchor);

  tabletGroup.add(tabletTiltPivot);

  const tabletProxy = new THREE.Mesh(
    new THREE.BoxGeometry(27.5, 14.0, 14.5),
    new THREE.MeshBasicMaterial({ visible: false }),
  );
  tabletProxy.position.set(0, 5.8, 0);
  tabletGroup.add(tabletProxy);

  group.add(tabletGroup);
  interactives.push({
    id: 'tablet',
    kind: 'tablet',
    label: 'Tablet · Resume & Docs',
    sublabel: 'Resume PDF & verified credentials',
    group: tabletGroup,
    hitProxies: [tabletProxy],
    getFocusInfo: () =>
      getAnchorFocusInfo(tabletScreenAnchor, 23.68, 14.8, 0.75, 0, -0.55),
  });

  // =========================================================================
  // 6. SMARTPHONE ON COMPACT DOCK - "Contact" (x=41.5, y=0.34, z=22.0)
  // =========================================================================
  const phoneGroup = new THREE.Group();
  phoneGroup.position.set(41.5, 0.34, 22.0);
  phoneGroup.rotation.y = -0.26;

  addContactShadow(phoneGroup, contactTex, 10, 10, 0.02, 0.35);

  const dockBase = new THREE.Mesh(
    new THREE.CylinderGeometry(3.8, 4.1, 0.7, 28),
    spaceGrayAlumMat,
  );
  dockBase.position.y = 0.35;
  dockBase.castShadow = true;
  phoneGroup.add(dockBase);

  const dockNeck = new THREE.Mesh(
    new RoundedBoxGeometry(1.4, 6.4, 0.8, 2, 0.2),
    silverAlumMat,
  );
  dockNeck.position.set(0, 3.2, -1.6);
  dockNeck.rotation.x = -0.35;
  phoneGroup.add(dockNeck);

  const phoneTiltPivot = new THREE.Group();
  phoneTiltPivot.position.set(0, 8.4, 0.1);
  phoneTiltPivot.rotation.x = -0.42;

  const createRoundedPlateShape = (w: number, h: number, r: number) => {
    const hw = w / 2;
    const hh = h / 2;
    const rad = Math.min(r, hw - 0.01, hh - 0.01);
    const s = new THREE.Shape();
    s.moveTo(-hw + rad, -hh);
    s.lineTo(hw - rad, -hh);
    s.quadraticCurveTo(hw, -hh, hw, -hh + rad);
    s.lineTo(hw, hh - rad);
    s.quadraticCurveTo(hw, hh, hw - rad, hh);
    s.lineTo(-hw + rad, hh);
    s.quadraticCurveTo(-hw, hh, -hw, hh - rad);
    s.lineTo(-hw, -hh + rad);
    s.quadraticCurveTo(-hw, -hh, -hw + rad, -hh);
    return s;
  };

  // Genuinely soft XY rounded smartphone outer corners (radius ~0.95cm)
  const phoneFrameGeo = new THREE.ExtrudeGeometry(
    createRoundedPlateShape(7.42, 15.08, 0.88),
    {
      depth: 0.56,
      bevelEnabled: true,
      bevelThickness: 0.1,
      bevelSize: 0.09,
      bevelSegments: 4,
      curveSegments: 16,
    },
  );
  phoneFrameGeo.translate(0, 0, -0.28);
  const phoneFrame = new THREE.Mesh(
    phoneFrameGeo,
    new THREE.MeshStandardMaterial({ color: 0x767c86, roughness: 0.24, metalness: 0.88 }),
  );
  phoneFrame.castShadow = true;
  phoneTiltPivot.add(phoneFrame);

  // Ultra-slim black edge glass bezel with matching soft XY corners
  const phoneBezelGeo = new THREE.ExtrudeGeometry(
    createRoundedPlateShape(7.3, 14.96, 0.84),
    {
      depth: 0.12,
      bevelEnabled: true,
      bevelThickness: 0.02,
      bevelSize: 0.03,
      bevelSegments: 2,
      curveSegments: 16,
    },
  );
  phoneBezelGeo.translate(0, 0, -0.06);
  const phoneBezel = new THREE.Mesh(phoneBezelGeo, bezelGlassMat);
  phoneBezel.position.z = 0.34;
  phoneTiltPivot.add(phoneBezel);

  const phoneDisplayMat = new THREE.MeshStandardMaterial({
    color: 0x0f172a,
    emissive: new THREE.Color(0x1e293b),
    emissiveIntensity: 0.45,
    roughness: 0.65,
    metalness: 0.02,
  });
  const phoneScreenPlane = new THREE.Mesh(
    new THREE.ShapeGeometry(createRoundedPlateShape(7.05, 14.72, 0.72), 16),
    phoneDisplayMat,
  );
  phoneScreenPlane.position.z = 0.45;
  phoneTiltPivot.add(phoneScreenPlane);

  // Subtle Dynamic Island pill at top of phone glass
  const phoneIsland = new THREE.Mesh(
    new RoundedBoxGeometry(1.55, 0.36, 0.08, 2, 0.14),
    bezelGlassMat,
  );
  phoneIsland.position.set(0, 6.95, 0.48);
  phoneTiltPivot.add(phoneIsland);

  const phoneScreenAnchor = new THREE.Object3D();
  phoneScreenAnchor.position.set(0, 0, 0.51);
  phoneTiltPivot.add(phoneScreenAnchor);

  phoneGroup.add(phoneTiltPivot);

  const phoneProxy = new THREE.Mesh(
    new THREE.BoxGeometry(10.5, 17.5, 9),
    new THREE.MeshBasicMaterial({ visible: false }),
  );
  phoneProxy.position.set(0, 8.6, 0);
  phoneGroup.add(phoneProxy);

  group.add(phoneGroup);
  interactives.push({
    id: 'phone',
    kind: 'phone',
    label: 'Phone · Contact',
    sublabel: 'Email, LinkedIn, GitHub & Web',
    group: phoneGroup,
    hitProxies: [phoneProxy],
    getFocusInfo: () =>
      getAnchorFocusInfo(phoneScreenAnchor, 7.05, 14.72, 0.73, 0.01, -0.35),
  });

  // =========================================================================
  // 7. MODERN ARCHITECTURAL SHOWCASE PC TOWER (x=66.5, y=0.34, z=-12.5, rotY=-0.26)
  //    Clean smoked glass showcasing RGB hardware + matte-black front-bottom fascia
  //    with physical Power Button, USB Pendrive slots, and simple 4-line hardware specs
  // =========================================================================
  const cpuGroup = new THREE.Group();
  cpuGroup.position.set(66.5, 0.34, -12.5);
  cpuGroup.rotation.y = -0.26;

  addContactShadow(cpuGroup, contactTex, 29, 46, 0.03, 0.44);

  [-8.8, 8.8].forEach((fx) => {
    const rail = new THREE.Mesh(
      new RoundedBoxGeometry(2.6, 1.2, 37.0, 2, 0.35),
      silverAlumMat,
    );
    rail.position.set(fx, 0.6, 0);
    rail.castShadow = true;
    cpuGroup.add(rail);
  });

  const bottomDeck = new THREE.Mesh(
    new RoundedBoxGeometry(21.0, 2.4, 39.0, 3, 0.35),
    spaceBlackMat,
  );
  bottomDeck.position.set(0, 2.3, 0);
  bottomDeck.castShadow = true;
  bottomDeck.receiveShadow = true;
  cpuGroup.add(bottomDeck);

  const topDeck = new THREE.Mesh(
    new RoundedBoxGeometry(21.0, 2.4, 39.0, 3, 0.35),
    spaceBlackMat,
  );
  topDeck.position.set(0, 41.0, 0);
  topDeck.castShadow = true;
  cpuGroup.add(topDeck);

  const topMeshGrille = new THREE.Mesh(
    new RoundedBoxGeometry(14.5, 0.25, 31.0, 2, 0.08),
    darkAnodizedMat,
  );
  topMeshGrille.position.set(-1.5, 42.22, -1.0);
  cpuGroup.add(topMeshGrille);

  const rightChamber = new THREE.Mesh(
    new RoundedBoxGeometry(7.2, 37.0, 38.6, 3, 0.35),
    spaceBlackMat,
  );
  rightChamber.position.set(6.8, 21.6, 0);
  rightChamber.castShadow = true;
  rightChamber.receiveShadow = true;
  cpuGroup.add(rightChamber);

  const rearSpine = new THREE.Mesh(
    new RoundedBoxGeometry(13.6, 37.0, 2.2, 2, 0.25),
    darkAnodizedMat,
  );
  rearSpine.position.set(-3.5, 21.6, -18.2);
  cpuGroup.add(rearSpine);

  const cornerSeamPillar = new THREE.Mesh(
    new RoundedBoxGeometry(0.95, 36.6, 0.95, 2, 0.15),
    spaceGrayAlumMat,
  );
  cornerSeamPillar.position.set(-9.95, 21.6, 18.85);
  cpuGroup.add(cornerSeamPillar);

  const mobo = new THREE.Mesh(
    new RoundedBoxGeometry(1.2, 27.5, 22.0, 2, 0.15),
    new THREE.MeshStandardMaterial({ color: 0x161a22, roughness: 0.45, metalness: 0.3 }),
  );
  mobo.position.set(2.4, 22.8, -3.5);
  cpuGroup.add(mobo);

  // Multi-zone Addressable RGB Materials
  const rgbSpectrumTex = createCpuRgbStripTexture(anisotropy);
  const pcLedStripMat = new THREE.MeshStandardMaterial({
    map: rgbSpectrumTex,
    emissiveMap: rgbSpectrumTex,
    emissive: new THREE.Color(0xffffff),
    emissiveIntensity: 1.55,
    roughness: 0.18,
  });
  const pcRgbFanRingMat = new THREE.MeshStandardMaterial({
    map: rgbSpectrumTex,
    emissiveMap: rgbSpectrumTex,
    emissive: new THREE.Color(0xffffff),
    emissiveIntensity: 1.75,
    roughness: 0.2,
  });
  const pcRgbRamMat = new THREE.MeshStandardMaterial({
    map: rgbSpectrumTex,
    emissiveMap: rgbSpectrumTex,
    emissive: new THREE.Color(0xffffff),
    emissiveIntensity: 1.85,
    roughness: 0.16,
  });
  const pcRgbGpuMat = new THREE.MeshStandardMaterial({
    map: rgbSpectrumTex,
    emissiveMap: rgbSpectrumTex,
    emissive: new THREE.Color(0xffffff),
    emissiveIntensity: 1.7,
    roughness: 0.18,
  });
  const pcRgbAioMat = new THREE.MeshStandardMaterial({
    color: 0x38bdf8,
    emissive: new THREE.Color(0x8b5cf6),
    emissiveIntensity: 1.9,
    roughness: 0.18,
  });

  const pcRgbMaterials = [
    pcLedStripMat,
    pcRgbFanRingMat,
    pcRgbRamMat,
    pcRgbGpuMat,
    pcRgbAioMat,
    mouseRgbMat,
  ];

  // Perimeter RGB chamber light strips (vertical, top, front-top, bottom deck)
  const ledVerticalBar = new THREE.Mesh(
    new RoundedBoxGeometry(0.38, 35.0, 0.42, 2, 0.1),
    pcLedStripMat,
  );
  ledVerticalBar.position.set(-9.25, 21.6, 18.1);
  cpuGroup.add(ledVerticalBar);

  const ledTopBar = new THREE.Mesh(
    new RoundedBoxGeometry(0.4, 0.36, 35.0, 2, 0.1),
    pcLedStripMat,
  );
  ledTopBar.position.set(-9.25, 39.2, 0.6);
  cpuGroup.add(ledTopBar);

  const ledBottomBar = new THREE.Mesh(
    new RoundedBoxGeometry(0.4, 0.36, 35.0, 2, 0.1),
    pcLedStripMat,
  );
  ledBottomBar.position.set(-9.25, 3.8, 0.6);
  cpuGroup.add(ledBottomBar);

  const ledFrontTopBar = new THREE.Mesh(
    new RoundedBoxGeometry(11.8, 0.36, 0.4, 2, 0.1),
    pcLedStripMat,
  );
  ledFrontTopBar.position.set(-3.3, 39.2, 18.1);
  cpuGroup.add(ledFrontTopBar);

  // Subtle internal RGB ambient chamber PointLight illuminating hardware inside the glass case
  const pcChamberLight = new THREE.PointLight(0x7c3aed, 42, 34, 1.8);
  pcChamberLight.position.set(-4.5, 22.0, 2.0);
  cpuGroup.add(pcChamberLight);

  // 3x Addressable RGB 120mm Case Fans (2 side intake + 1 rear exhaust)
  const createRgbCaseFan = (radius: number) => {
    const fGroup = new THREE.Group();
    const housing = new THREE.Mesh(
      new THREE.CylinderGeometry(radius, radius, 1.1, 24),
      elastomerMat,
    );
    housing.rotation.z = Math.PI / 2;
    fGroup.add(housing);

    // Outer vivid RGB halo diffuser ring
    const rgbOuterRing = new THREE.Mesh(
      new THREE.TorusGeometry(radius * 0.88, 0.28, 12, 32),
      pcRgbFanRingMat,
    );
    rgbOuterRing.rotation.y = Math.PI / 2;
    rgbOuterRing.position.x = -0.58;
    fGroup.add(rgbOuterRing);

    // Translucent illuminated blade disc
    const fanBladeDisc = new THREE.Mesh(
      new THREE.CylinderGeometry(radius * 0.78, radius * 0.78, 0.35, 24),
      new THREE.MeshStandardMaterial({
        color: 0x38bdf8,
        emissive: new THREE.Color(0x0ea5e9),
        emissiveIntensity: 0.75,
        roughness: 0.32,
        transparent: true,
        opacity: 0.78,
      }),
    );
    fanBladeDisc.rotation.z = Math.PI / 2;
    fanBladeDisc.position.x = -0.22;
    fGroup.add(fanBladeDisc);

    // Inner RGB hub ring
    const hub = new THREE.Mesh(
      new THREE.CylinderGeometry(radius * 0.32, radius * 0.32, 1.25, 16),
      silverAlumMat,
    );
    hub.rotation.z = Math.PI / 2;
    fGroup.add(hub);
    return fGroup;
  };

  [13.5, 25.5].forEach((fy) => {
    const fan = createRgbCaseFan(4.8);
    fan.position.set(2.4, fy, 11.2);
    fan.rotation.y = -0.35;
    cpuGroup.add(fan);
  });

  const rearFan = createRgbCaseFan(4.4);
  rearFan.rotation.y = Math.PI / 2;
  rearFan.position.set(-3.2, 28.5, -16.8);
  cpuGroup.add(rearFan);

  // Top-mounted 360mm AIO Liquid Radiator + RGB bottom edge accent
  const topRad = new THREE.Mesh(
    new RoundedBoxGeometry(9.6, 2.2, 29.0, 2, 0.2),
    darkAnodizedMat,
  );
  topRad.position.set(-3.2, 38.6, -1.5);
  cpuGroup.add(topRad);

  // 4x RGB DDR5 RAM Sticks on Motherboard beside AIO Pump
  [-7.2, -8.3, -9.4, -10.5].forEach((rz) => {
    const ramModule = new THREE.Mesh(
      new RoundedBoxGeometry(1.6, 8.2, 0.52, 2, 0.08),
      darkAnodizedMat,
    );
    ramModule.position.set(1.2, 26.8, rz);
    cpuGroup.add(ramModule);

    const ramRgbBar = new THREE.Mesh(
      new RoundedBoxGeometry(0.45, 7.8, 0.36, 2, 0.06),
      pcRgbRamMat,
    );
    ramRgbBar.position.set(0.35, 26.8, rz);
    cpuGroup.add(ramRgbBar);
  });

  // RGB Infinity-Ring AIO CPU Pump Block
  const aioPump = new THREE.Mesh(
    new THREE.CylinderGeometry(3.0, 3.2, 2.6, 28),
    spaceGrayAlumMat,
  );
  aioPump.rotation.z = Math.PI / 2;
  aioPump.position.set(0.6, 27.2, -3.5);
  cpuGroup.add(aioPump);

  const aioRing = new THREE.Mesh(
    new THREE.TorusGeometry(2.38, 0.28, 12, 32),
    pcRgbAioMat,
  );
  aioRing.rotation.y = Math.PI / 2;
  aioRing.position.set(-0.75, 27.2, -3.5);
  cpuGroup.add(aioRing);

  const aioCoreDot = new THREE.Mesh(
    new THREE.CylinderGeometry(0.9, 0.9, 0.2, 20),
    pcRgbFanRingMat,
  );
  aioCoreDot.rotation.z = Math.PI / 2;
  aioCoreDot.position.set(-0.72, 27.2, -3.5);
  cpuGroup.add(aioCoreDot);

  // Two braided curved AIO liquid cooling hoses arcing to top radiator
  const hoseMat = new THREE.MeshStandardMaterial({ color: 0x1e222b, roughness: 0.72 });
  [0, 1].forEach((hIdx) => {
    const zOff = hIdx === 0 ? 1.0 : -1.0;
    const hoseCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.4, 28.4, -2.0 + zOff),
      new THREE.Vector3(-2.4, 31.2, 3.0 + zOff * 1.4),
      new THREE.Vector3(-3.0, 35.6, 7.6 + zOff),
      new THREE.Vector3(-3.0, 37.8, 9.8 + zOff * 0.6),
    ]);
    const hose = new THREE.Mesh(new THREE.TubeGeometry(hoseCurve, 22, 0.42, 10, false), hoseMat);
    cpuGroup.add(hose);
  });

  // Titanium Triple-Fan GPU with RGB Side Light Bar
  const gpuShroud = new THREE.Mesh(
    new RoundedBoxGeometry(6.4, 4.4, 24.5, 3, 0.35),
    spaceGrayAlumMat,
  );
  gpuShroud.position.set(-2.2, 16.5, -1.5);
  cpuGroup.add(gpuShroud);

  const gpuRgbBar = new THREE.Mesh(
    new RoundedBoxGeometry(0.48, 0.62, 21.0, 2, 0.1),
    pcRgbGpuMat,
  );
  gpuRgbBar.position.set(-5.55, 17.2, -1.5);
  cpuGroup.add(gpuRgbBar);

  // Brass top power button
  const powerBtn = new THREE.Mesh(
    new THREE.CylinderGeometry(0.65, 0.65, 0.3, 18),
    brassMat,
  );
  powerBtn.position.set(-6.0, 42.26, 16.5);
  cpuGroup.add(powerBtn);

  // Pillarless smoked tempered glass (Left side + Clean upper Front panel above matte fascia)
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0x0c131d,
    roughness: 0.08,
    metalness: 0.14,
    transparent: true,
    opacity: 0.28,
    clearcoat: 0.9,
    depthWrite: false,
  });

  const leftGlass = new THREE.Mesh(new THREE.BoxGeometry(0.28, 36.2, 36.0), glassMat);
  leftGlass.position.set(-10.1, 21.6, 0.8);
  leftGlass.renderOrder = 2;
  cpuGroup.add(leftGlass);

  const frontGlass = new THREE.Mesh(new THREE.BoxGeometry(13.2, 26.8, 0.28), glassMat);
  frontGlass.position.set(-3.2, 26.2, 19.0);
  frontGlass.renderOrder = 2;
  cpuGroup.add(frontGlass);

  // Matte-black front-bottom fascia panel housing I/O (power button + pendrive USB slots) & 4-line specs
  const cpuMatteFrontFasciaMat = new THREE.MeshStandardMaterial({
    color: 0x16181f,
    roughness: 0.68,
    metalness: 0.18,
  });
  const frontBottomFascia = new THREE.Mesh(
    new RoundedBoxGeometry(13.4, 10.6, 0.6, 2, 0.14),
    cpuMatteFrontFasciaMat,
  );
  frontBottomFascia.position.set(-3.2, 7.5, 19.0);
  frontBottomFascia.castShadow = true;
  frontBottomFascia.receiveShadow = true;
  cpuGroup.add(frontBottomFascia);

  // Physical tactile Power Button on front-bottom fascia top-left
  const frontPowerBezel = new THREE.Mesh(
    new THREE.CylinderGeometry(0.76, 0.82, 0.26, 20),
    silverAlumMat,
  );
  frontPowerBezel.rotation.x = Math.PI / 2;
  frontPowerBezel.position.set(-7.6, 11.35, 19.34);
  cpuGroup.add(frontPowerBezel);

  const frontPowerBtnCap = new THREE.Mesh(
    new THREE.CylinderGeometry(0.58, 0.58, 0.34, 20),
    darkAnodizedMat,
  );
  frontPowerBtnCap.rotation.x = Math.PI / 2;
  frontPowerBtnCap.position.set(-7.6, 11.35, 19.38);
  cpuGroup.add(frontPowerBtnCap);

  const frontPowerLed = new THREE.Mesh(
    new THREE.TorusGeometry(0.32, 0.055, 8, 20),
    new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      emissive: new THREE.Color(0x0ea5e9),
      emissiveIntensity: 1.6,
      roughness: 0.2,
    }),
  );
  frontPowerLed.position.set(-7.6, 11.35, 19.57);
  cpuGroup.add(frontPowerLed);

  // Two Front USB-A Pendrive Slots + subtle brushed-metal Pendrive inserted in slot 1
  const usbSleeveMat = new THREE.MeshStandardMaterial({
    color: 0xcbd5e1,
    roughness: 0.28,
    metalness: 0.88,
  });
  const usbInsideMat = new THREE.MeshStandardMaterial({
    color: 0x090b0f,
    roughness: 0.75,
  });
  const usbTongueMat = new THREE.MeshStandardMaterial({
    color: 0x2563eb,
    roughness: 0.45,
  });

  [-3.8, -1.5].forEach((ux) => {
    const slotFrame = new THREE.Mesh(
      new THREE.BoxGeometry(1.45, 0.62, 0.22),
      usbSleeveMat,
    );
    slotFrame.position.set(ux, 11.35, 19.32);
    cpuGroup.add(slotFrame);

    const slotVoid = new THREE.Mesh(
      new THREE.BoxGeometry(1.24, 0.44, 0.26),
      usbInsideMat,
    );
    slotVoid.position.set(ux, 11.35, 19.34);
    cpuGroup.add(slotVoid);

    const slotTongue = new THREE.Mesh(
      new THREE.BoxGeometry(1.05, 0.14, 0.22),
      usbTongueMat,
    );
    slotTongue.position.set(ux, 11.42, 19.35);
    cpuGroup.add(slotTongue);
  });

  // Compact aluminum USB Pendrive plugged cleanly into slot 1
  const pendriveBody = new THREE.Mesh(
    new RoundedBoxGeometry(1.16, 0.56, 1.9, 2, 0.12),
    silverAlumMat,
  );
  pendriveBody.position.set(-3.8, 11.35, 20.3);
  cpuGroup.add(pendriveBody);

  const pendriveCapRing = new THREE.Mesh(
    new THREE.BoxGeometry(1.18, 0.58, 0.22),
    brassMat,
  );
  pendriveCapRing.position.set(-3.8, 11.35, 21.1);
  cpuGroup.add(pendriveCapRing);

  // Subtle 3.5mm audio/mic combo jack beside USB ports
  const audioJackRim = new THREE.Mesh(
    new THREE.CylinderGeometry(0.28, 0.28, 0.18, 14),
    usbSleeveMat,
  );
  audioJackRim.rotation.x = Math.PI / 2;
  audioJackRim.position.set(0.8, 11.35, 19.34);
  cpuGroup.add(audioJackRim);

  const audioJackHole = new THREE.Mesh(
    new THREE.CylinderGeometry(0.16, 0.16, 0.22, 12),
    usbInsideMat,
  );
  audioJackHole.rotation.x = Math.PI / 2;
  audioJackHole.position.set(0.8, 11.35, 19.35);
  cpuGroup.add(audioJackHole);

  // Clean 4-line specs printed directly onto the matte-black front bottom fascia (not on glass)
  const cpuBottomSpecsTex = createCpuFrontBottomSpecsTexture(anisotropy);
  const cpuBottomSpecsMat = new THREE.MeshStandardMaterial({
    map: cpuBottomSpecsTex,
    roughness: 0.72,
    metalness: 0.06,
  });
  const cpuSpecsPrintPlane = new THREE.Mesh(
    new THREE.PlaneGeometry(11.8, 7.1),
    cpuBottomSpecsMat,
  );
  cpuSpecsPrintPlane.position.set(-3.2, 6.4, 19.32);
  cpuGroup.add(cpuSpecsPrintPlane);

  const cpuProxy = new THREE.Mesh(
    new THREE.BoxGeometry(24, 44, 42),
    new THREE.MeshBasicMaterial({ visible: false }),
  );
  cpuProxy.position.set(0, 21.5, 0);
  cpuGroup.add(cpuProxy);

  const cpuFocusAnchor = new THREE.Object3D();
  cpuFocusAnchor.position.set(-2.2, 20.5, 19.2);
  cpuFocusAnchor.rotation.y = 0.0;
  cpuGroup.add(cpuFocusAnchor);

  group.add(cpuGroup);

  interactives.push({
    id: 'cpu',
    kind: 'cpu',
    label: 'PC Tower · Studio Rig',
    sublabel: 'Ryzen 7 · 16GB RAM · 512GB · RTX 2050',
    group: cpuGroup,
    hitProxies: [cpuProxy],
    getFocusInfo: () =>
      getAnchorFocusInfo(cpuFocusAnchor, 21.0, 39.5, 0.78, 0.08, -0.5),
  });

  return {
    group,
    interactives,
    monitorScreenAnchor,
    laptopScreenAnchor,
    tabletScreenAnchor,
    phoneScreenAnchor,
    monitorDisplayMat,
    laptopDisplayMat,
    tabletDisplayMat,
    phoneDisplayMat,
    pcLedStripMat,
    pcRgbMaterials,
    pcChamberLight,
  };
}
