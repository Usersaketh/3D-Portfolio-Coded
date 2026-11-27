import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import type { ObjectBoundsInfo } from '../cameraMath';
import {
  createContactShadowTexture,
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

  // Calibrated PBR metals, matte elastomer & glass
  const silverAlumMat = new THREE.MeshPhysicalMaterial({
    color: 0xd4d8e0,
    roughness: 0.22,
    metalness: 0.88,
    clearcoat: 0.18,
  });
  const spaceGrayAlumMat = new THREE.MeshStandardMaterial({
    color: 0x3b404c,
    roughness: 0.28,
    metalness: 0.84,
  });
  const spaceBlackMat = new THREE.MeshPhysicalMaterial({
    color: 0x20232b,
    roughness: 0.3,
    metalness: 0.84,
    clearcoat: 0.12,
  });
  const darkAnodizedMat = new THREE.MeshStandardMaterial({
    color: 0x1a1d24,
    roughness: 0.4,
    metalness: 0.72,
  });
  const elastomerMat = new THREE.MeshStandardMaterial({
    color: 0x1e222a,
    roughness: 0.64,
    metalness: 0.06,
  });
  const bezelGlassMat = new THREE.MeshPhysicalMaterial({
    color: 0x07090d,
    roughness: 0.06,
    metalness: 0.12,
    clearcoat: 1.0,
    clearcoatRoughness: 0.04,
  });
  const brassMat = new THREE.MeshStandardMaterial({
    color: 0xc89b4b,
    roughness: 0.24,
    metalness: 0.92,
  });

  // =========================================================================
  // 1. CURVED CENTERPIECE MONITOR - "About Me" (x=-2, y=0, z=-25)
  //    Pronounced ergonomic curvature (R = 240 cm), ultra-slim bezels,
  //    edge-to-edge browser fill (61.2 x 27.88 cm)
  // =========================================================================
  const monitorGroup = new THREE.Group();
  monitorGroup.position.set(-2, 0, -25);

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
    new RoundedBoxGeometry(5.4, 23.0, 1.8, 3, 0.4),
    silverAlumMat,
  );
  monNeck.position.set(0, 12.2, -3.5);
  monNeck.rotation.x = -0.08;
  monNeck.castShadow = true;
  monitorGroup.add(monNeck);

  const monSpineAccent = new THREE.Mesh(
    new RoundedBoxGeometry(1.3, 18.0, 0.4, 2, 0.12),
    darkAnodizedMat,
  );
  monSpineAccent.position.set(0, 11.4, -4.42);
  monSpineAccent.rotation.x = -0.08;
  monitorGroup.add(monSpineAccent);

  const monVesa = new THREE.Mesh(
    new RoundedBoxGeometry(10.6, 9.4, 1.4, 3, 0.35),
    darkAnodizedMat,
  );
  monVesa.position.set(0, 22.8, -1.8);
  monitorGroup.add(monVesa);

  // Refined subtle ergonomic monitor panel curvature (R = 460 cm -> sleek curved silhouette + crisp edge alignment)
  const monPanelGroup = new THREE.Group();
  monPanelGroup.position.set(0, 24.5, 0);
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
    roughness: 0.08,
    metalness: 0.1,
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
    new THREE.BoxGeometry(64, 38, 18),
    new THREE.MeshBasicMaterial({ visible: false }),
  );
  monitorProxy.position.set(0, 21, 0);
  monitorGroup.add(monitorProxy);

  group.add(monitorGroup);
  interactives.push({
    id: 'monitor',
    kind: 'monitor',
    label: 'Monitor · Windows Desktop',
    sublabel: 'About Me, Experience, Education & Journey',
    group: monitorGroup,
    hitProxies: [monitorProxy],
    getFocusInfo: () =>
      getAnchorFocusInfo(monitorScreenAnchor, 61.2, 27.88, 0.78, 0.01, -0.25),
  });

  // =========================================================================
  // 2. MACBOOK PRO 14-STYLE LAPTOP - "Projects"
  //    Moved clearly left away from monitor: x=-51, y=0.34, z=-3, rotY=+0.44
  //    Includes slim bezels, top camera notch, front thumb scoop, & side CNC I/O ports
  // =========================================================================
  const laptopGroup = new THREE.Group();
  laptopGroup.position.set(-51, 0.34, -3);
  laptopGroup.rotation.y = 0.44;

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

  // Left side CNC ports: MagSafe 3 + 2x Thunderbolt USB-C + 3.5mm jack
  const portMat = new THREE.MeshStandardMaterial({ color: 0x111318, roughness: 0.55 });
  const magSafePort = new THREE.Mesh(new RoundedBoxGeometry(0.16, 0.26, 1.25, 1, 0.05), portMat);
  magSafePort.position.set(-16.72, 0.56, -7.8);
  laptopGroup.add(magSafePort);
  [-5.2, -3.2].forEach((pz) => {
    const usbC = new THREE.Mesh(new RoundedBoxGeometry(0.16, 0.22, 0.88, 1, 0.06), portMat);
    usbC.position.set(-16.72, 0.56, pz);
    laptopGroup.add(usbC);
  });
  // Right side CNC ports: HDMI + USB-C + SDXC slot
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
    new RoundedBoxGeometry(28.0, 0.14, 10.8, 2, 0.05),
    darkAnodizedMat,
  );
  lapKeyWell.position.set(0, 1.04, -2.5);
  laptopGroup.add(lapKeyWell);

  const lapKeyGeo = new RoundedBoxGeometry(1.64, 0.16, 1.56, 1, 0.04);
  const lapKeyMat = new THREE.MeshStandardMaterial({
    color: 0x181b22,
    roughness: 0.62,
    metalness: 0.08,
  });
  const lapKeyInst = new THREE.InstancedMesh(lapKeyGeo, lapKeyMat, 70);
  const kDummy = new THREE.Object3D();
  let kIdx = 0;
  for (let r = 0; r < 5; r++) {
    for (let c = 0; c < 14; c++) {
      kDummy.position.set(-12.4 + c * 1.9, 1.14, -6.5 + r * 1.95);
      kDummy.rotation.set(0, 0, 0);
      kDummy.updateMatrix();
      lapKeyInst.setMatrixAt(kIdx++, kDummy.matrix);
    }
  }
  lapKeyInst.instanceMatrix.needsUpdate = true;
  lapKeyInst.computeBoundingSphere();
  laptopGroup.add(lapKeyInst);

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

  // Expansive MacBook Force Touch glass trackpad
  const lapTrackpad = new THREE.Mesh(
    new RoundedBoxGeometry(13.2, 0.08, 8.0, 2, 0.04),
    new THREE.MeshPhysicalMaterial({
      color: 0xc2c7d0,
      roughness: 0.15,
      metalness: 0.68,
      clearcoat: 0.75,
    }),
  );
  lapTrackpad.position.set(0, 1.08, 6.4);
  laptopGroup.add(lapTrackpad);

  const lapHinge = new THREE.Mesh(
    new THREE.CylinderGeometry(0.45, 0.45, 25.2, 16),
    darkAnodizedMat,
  );
  lapHinge.rotation.z = Math.PI / 2;
  lapHinge.position.set(0, 1.13, -11.05);
  laptopGroup.add(lapHinge);

  // MacBook Pro ultra-thin aluminum display lid + ultra-slim black glass bezel + centered notch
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
    roughness: 0.1,
    metalness: 0.12,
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
  // 3. EXACT REFERENCE FULL-SIZE SLIM WIRELESS ALUMINUM KEYBOARD (x=-5.2, y=0.34, z=11.5)
  //    Space-gray metallic tapered wedge + rolled cylindrical rear spine +
  //    low-profile black chiclet island keys with crisp legends & 3 status LEDs
  // =========================================================================
  const kbGroup = new THREE.Group();
  kbGroup.position.set(-5.2, 0.34, 11.5);
  addContactShadow(kbGroup, contactTex, 42, 15, 0.02, 0.34);

  const kbMetalMat = new THREE.MeshPhysicalMaterial({
    color: 0x565c66,
    roughness: 0.28,
    metalness: 0.82,
    clearcoat: 0.22,
  });

  // Extruded side cross-section profile matching exact tapered wedge + front lip
  const kbWedgeProfile = new THREE.Shape();
  kbWedgeProfile.moveTo(-6.2, 0.02); // Rear bottom
  kbWedgeProfile.lineTo(6.2, 0.02); // Front bottom
  kbWedgeProfile.lineTo(6.2, 0.36); // Razor-slim front edge
  kbWedgeProfile.lineTo(-5.4, 1.38); // Sloped top deck rising cleanly toward rear
  kbWedgeProfile.quadraticCurveTo(-6.25, 1.46, -6.25, 0.72); // Smooth back transition
  kbWedgeProfile.closePath();

  const kbBodyGeo = new THREE.ExtrudeGeometry(kbWedgeProfile, {
    depth: 39.0,
    bevelEnabled: true,
    bevelThickness: 0.14,
    bevelSize: 0.12,
    bevelSegments: 3,
  });
  kbBodyGeo.rotateY(Math.PI / 2);
  kbBodyGeo.translate(-19.5, 0, 0);
  const kbChassis = new THREE.Mesh(kbBodyGeo, kbMetalMat);
  kbChassis.castShadow = true;
  kbChassis.receiveShadow = true;
  kbGroup.add(kbChassis);

  // Signature cylindrical rear battery/tilt spine bar running full keyboard width
  const kbRearCylinder = new THREE.Mesh(
    new THREE.CylinderGeometry(0.76, 0.76, 39.2, 24),
    kbMetalMat,
  );
  kbRearCylinder.rotation.z = Math.PI / 2;
  kbRearCylinder.position.set(0, 0.94, -5.62);
  kbRearCylinder.castShadow = true;
  kbGroup.add(kbRearCylinder);

  // 3 tiny status indicator LEDs on top-right metallic strip above numpad
  const kbLedMat = new THREE.MeshStandardMaterial({
    color: 0x94a3b8,
    emissive: new THREE.Color(0x64748b),
    emissiveIntensity: 0.35,
    roughness: 0.25,
  });
  [12.2, 14.3, 16.4].forEach((lx) => {
    const ledDot = new THREE.Mesh(
      new THREE.CylinderGeometry(0.08, 0.08, 0.06, 10),
      kbLedMat,
    );
    ledDot.position.set(lx, 1.38, -4.75);
    kbGroup.add(ledDot);
  });

  // Recessed black scissor-switch tray angled flush with sloped deck (atan2(1.02, 11.6) ≈ 0.088 rad)
  const kbDeckAngle = 0.088;
  const kbDeckPivot = new THREE.Group();
  kbDeckPivot.position.set(0, 0.96, 0.55);
  kbDeckPivot.rotation.x = kbDeckAngle;

  const kbWell = new THREE.Mesh(
    new RoundedBoxGeometry(36.8, 0.14, 10.1, 2, 0.06),
    new THREE.MeshStandardMaterial({ color: 0x0d0f13, roughness: 0.72 }),
  );
  kbWell.position.set(0, -0.02, 0.12);
  kbDeckPivot.add(kbWell);

  // Low-profile matte-black chiclet island keys (InstancedMesh for crisp physical depth)
  const unitW = 1.56;
  const rowStep = 1.56;
  const keyBaseGeo = new RoundedBoxGeometry(1.42, 0.24, 1.42, 2, 0.08);
  const keyBlackMat = new THREE.MeshStandardMaterial({
    color: 0x16181d,
    roughness: 0.52,
    metalness: 0.06,
  });
  const kbKeyInst = new THREE.InstancedMesh(keyBaseGeo, keyBlackMat, 115);
  const kbDummy = new THREE.Object3D();
  let kbIdx = 0;

  // Build uniform 6-row grid keys across QWERTY + Nav + Numpad zones
  const startX = -17.55;
  const startZ = -3.72;
  for (let r = 0; r < 6; r++) {
    for (let c = 0; c < 22; c++) {
      // Skip gaps between main block (0..13), nav (15..17), and numpad (18..21)
      if (c === 14) continue;
      if (r === 4 && (c === 15 || c === 17)) continue;
      if (r === 5 && c >= 5 && c <= 9) continue; // Wide Spacebar slot
      if (r === 5 && c === 19) continue; // Wide 0 slot
      if ((r === 3 || r === 5) && c === 21) continue; // Tall + and Enter slots
      if (kbIdx >= 115) break;

      const xPos = startX + c * unitW + (c >= 15 ? 0.32 : 0) + (c >= 18 ? 0.28 : 0);
      kbDummy.position.set(xPos, 0.14, startZ + r * rowStep);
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

  // Full 6.25u matte black low-profile spacebar + tall Numpad Enter/+ + wide Numpad 0
  const kbSpace = new THREE.Mesh(
    new RoundedBoxGeometry(9.0, 0.24, 1.42, 2, 0.08),
    keyBlackMat,
  );
  kbSpace.position.set(-5.8, 0.14, startZ + 5 * rowStep);
  kbDeckPivot.add(kbSpace);

  const kbNum0 = new THREE.Mesh(
    new RoundedBoxGeometry(3.0, 0.24, 1.42, 2, 0.08),
    keyBlackMat,
  );
  kbNum0.position.set(startX + 18.5 * unitW + 0.6, 0.14, startZ + 5 * rowStep);
  kbDeckPivot.add(kbNum0);

  // Crisp printed legends overlay matching exact reference keyboard legends
  const legendTex = createKeyboardLegendTexture(anisotropy);
  const legendPlane = new THREE.Mesh(
    new THREE.PlaneGeometry(37.2, 11.4),
    new THREE.MeshBasicMaterial({
      map: legendTex,
      transparent: true,
      alphaTest: 0.08,
      depthWrite: false,
    }),
  );
  legendPlane.rotation.x = -Math.PI / 2;
  legendPlane.position.set(-0.2, 0.275, -0.55);
  kbDeckPivot.add(legendPlane);

  kbGroup.add(kbDeckPivot);
  group.add(kbGroup);

  // =========================================================================
  // 4. EXACT REFERENCE ERGONOMIC WIRELESS MOUSE + USB DONGLE (x=20.2, y=0.34, z=12)
  //    Smooth metallic gunmetal top shell + gloss-black skirt + textured
  //    rubber side grips + left thumb buttons + chrome-trimmed scroll wheel + DPI pill
  // =========================================================================
  const mouseGroup = new THREE.Group();
  mouseGroup.position.set(20.2, 0.34, 12.0);
  mouseGroup.rotation.y = -0.06;
  addContactShadow(mouseGroup, contactTex, 9.5, 14.5, 0.02, 0.35);

  const mouseTopShellMat = new THREE.MeshPhysicalMaterial({
    color: 0x5c626e,
    roughness: 0.23,
    metalness: 0.78,
    clearcoat: 0.34,
    clearcoatRoughness: 0.14,
  });
  const mouseGlossBlackMat = new THREE.MeshPhysicalMaterial({
    color: 0x0e1014,
    roughness: 0.12,
    metalness: 0.18,
    clearcoat: 0.85,
  });
  const gripTex = createMouseGripTextures(anisotropy);
  const mouseGripMat = new THREE.MeshStandardMaterial({
    map: gripTex.map,
    bumpMap: gripTex.bumpMap,
    bumpScale: 0.12,
    roughness: 0.86,
    metalness: 0.04,
  });

  // Seamless continuous ergonomic side profile (arch rises cleanly at mid-back, nose slopes low)
  const mouseSideProfile = new THREE.Shape();
  mouseSideProfile.moveTo(-5.4, 0.42);
  mouseSideProfile.lineTo(5.3, 0.42);
  mouseSideProfile.bezierCurveTo(5.8, 1.4, 5.2, 2.75, 3.2, 3.45);
  mouseSideProfile.bezierCurveTo(1.2, 4.1, -0.6, 4.05, -2.2, 3.3);
  mouseSideProfile.bezierCurveTo(-3.9, 2.5, -5.0, 1.55, -5.4, 0.78);
  mouseSideProfile.closePath();

  const mouseBodyGeo = new THREE.ExtrudeGeometry(mouseSideProfile, {
    depth: 3.85,
    bevelEnabled: true,
    bevelThickness: 0.95,
    bevelSize: 0.68,
    bevelSegments: 6,
    curveSegments: 24,
  });
  mouseBodyGeo.rotateY(Math.PI / 2);
  mouseBodyGeo.translate(-1.925, 0, 0);

  const mouseBody = new THREE.Mesh(mouseBodyGeo, mouseTopShellMat);
  mouseBody.castShadow = true;
  mouseBody.receiveShadow = true;
  mouseGroup.add(mouseBody);

  // Gloss-black lower base rim skirt hugging desk
  const mouseBaseSkirt = new THREE.Mesh(
    new RoundedBoxGeometry(5.6, 0.48, 11.2, 4, 0.24),
    mouseGlossBlackMat,
  );
  mouseBaseSkirt.position.set(0, 0.24, 0);
  mouseBaseSkirt.castShadow = true;
  mouseGroup.add(mouseBaseSkirt);

  // Textured black rubberized side grip panels on left & right flanks
  [-1, 1].forEach((side) => {
    const gripPanel = new THREE.Mesh(
      new RoundedBoxGeometry(0.45, 1.72, 7.6, 3, 0.2),
      mouseGripMat,
    );
    gripPanel.position.set(side * 2.75, 1.38, 0.35);
    gripPanel.rotation.y = side * -0.05;
    gripPanel.rotation.z = side * -0.14;
    mouseGroup.add(gripPanel);
  });

  // Two sleek curved matte-black thumb buttons nestled in left flank grip
  [-0.95, 0.9].forEach((bz) => {
    const sideBtn = new THREE.Mesh(
      new RoundedBoxGeometry(0.28, 0.48, 1.55, 2, 0.1),
      mouseGlossBlackMat,
    );
    sideBtn.position.set(-2.96, 1.98, bz);
    mouseGroup.add(sideBtn);
  });

  // Gloss-black center valley strip around scroll wheel & DPI switch
  const centerValley = new THREE.Mesh(
    new RoundedBoxGeometry(1.12, 0.4, 4.4, 3, 0.18),
    mouseGlossBlackMat,
  );
  centerValley.position.set(0, 2.86, -2.75);
  centerValley.rotation.x = 0.42;
  mouseGroup.add(centerValley);

  // Chrome-ringed black ribbed scroll wheel inside center valley
  const scrollWheelTire = new THREE.Mesh(
    new THREE.CylinderGeometry(0.72, 0.72, 0.56, 22),
    elastomerMat,
  );
  scrollWheelTire.rotation.z = Math.PI / 2;
  scrollWheelTire.position.set(0, 2.88, -3.32);
  mouseGroup.add(scrollWheelTire);

  [-0.31, 0.31].forEach((rx) => {
    const chromeRing = new THREE.Mesh(
      new THREE.CylinderGeometry(0.75, 0.75, 0.08, 22),
      silverAlumMat,
    );
    chromeRing.rotation.z = Math.PI / 2;
    chromeRing.position.set(rx, 2.88, -3.32);
    mouseGroup.add(chromeRing);
  });

  // Elongated oval matte-black DPI toggle pill directly behind scroll wheel
  const dpiBtn = new THREE.Mesh(
    new RoundedBoxGeometry(0.56, 0.24, 1.05, 2, 0.1),
    mouseGlossBlackMat,
  );
  dpiBtn.position.set(0, 3.66, -1.65);
  dpiBtn.rotation.x = 0.28;
  mouseGroup.add(dpiBtn);

  // Tiny nano USB receiver dongle resting beside mouse (as shown in reference)
  const dongleGroup = new THREE.Group();
  dongleGroup.position.set(-5.2, 0.0, -3.4);
  dongleGroup.rotation.y = 0.25;
  const dongleCap = new THREE.Mesh(
    new RoundedBoxGeometry(1.35, 0.55, 0.72, 2, 0.08),
    mouseGlossBlackMat,
  );
  dongleCap.position.set(0, 0.28, 0.36);
  dongleGroup.add(dongleCap);
  const dongleMetal = new THREE.Mesh(
    new RoundedBoxGeometry(1.15, 0.42, 1.05, 1, 0.03),
    silverAlumMat,
  );
  dongleMetal.position.set(0, 0.24, -0.45);
  dongleGroup.add(dongleMetal);
  mouseGroup.add(dongleGroup);

  group.add(mouseGroup);

  // =========================================================================
  // 5. INCLINED LANDSCAPE TABLET WITH REAR STAND - "Resume & Documents"
  //    x=37.5, y=0.34, z=3.5, rotY=-0.22 (Tilted comfortably at ~44 deg!)
  // =========================================================================
  const tabletGroup = new THREE.Group();
  tabletGroup.position.set(37.5, 0.34, 3.5);
  tabletGroup.rotation.y = -0.22;

  addContactShadow(tabletGroup, contactTex, 27, 17, 0.02, 0.4);

  // Non-slip rubberized base contact strip under bottom bezel edge
  const tabletRubberPad = new THREE.Mesh(
    new RoundedBoxGeometry(20.5, 0.24, 1.4, 2, 0.08),
    elastomerMat,
  );
  tabletRubberPad.position.set(0, 0.12, 4.9);
  tabletGroup.add(tabletRubberPad);

  // Hinged brushed-aluminum rear folding kickstand arm resting firmly on desk
  const standHingeBar = new THREE.Mesh(
    new THREE.CylinderGeometry(0.32, 0.32, 14.5, 16),
    silverAlumMat,
  );
  standHingeBar.rotation.z = Math.PI / 2;
  standHingeBar.position.set(0, 4.9, -0.55);
  tabletGroup.add(standHingeBar);

  const backStandPlate = new THREE.Mesh(
    new RoundedBoxGeometry(13.6, 7.6, 0.38, 2, 0.08),
    spaceGrayAlumMat,
  );
  backStandPlate.position.set(0, 2.55, -2.85);
  backStandPlate.rotation.x = 0.62;
  backStandPlate.castShadow = true;
  tabletGroup.add(backStandPlate);

  const standFootPad = new THREE.Mesh(
    new RoundedBoxGeometry(13.6, 0.26, 0.9, 2, 0.08),
    elastomerMat,
  );
  standFootPad.position.set(0, 0.13, -5.05);
  tabletGroup.add(standFootPad);

  // Tablet body inclined upward at ~43.5 degrees
  const tabletTiltPivot = new THREE.Group();
  tabletTiltPivot.position.set(0, 5.45, 0.15);
  tabletTiltPivot.rotation.x = -Math.PI / 2 + 0.81;

  const tabletChassis = new THREE.Mesh(
    new RoundedBoxGeometry(24.4, 15.4, 0.62, 4, 0.42),
    spaceGrayAlumMat,
  );
  tabletChassis.castShadow = true;
  tabletChassis.receiveShadow = true;
  tabletTiltPivot.add(tabletChassis);

  // Ultra-slim bezel wrapping cleanly around 23.68 x 14.8 display
  const tabletBezel = new THREE.Mesh(
    new RoundedBoxGeometry(24.05, 15.1, 0.14, 3, 0.3),
    bezelGlassMat,
  );
  tabletBezel.position.z = 0.28;
  tabletTiltPivot.add(tabletBezel);

  const tabletDisplayMat = new THREE.MeshStandardMaterial({
    color: 0x0f172a,
    emissive: new THREE.Color(0x1e293b),
    emissiveIntensity: 0.45,
    roughness: 0.1,
    metalness: 0.1,
  });
  const tabletScreenPlane = new THREE.Mesh(
    new THREE.PlaneGeometry(23.68, 14.8),
    tabletDisplayMat,
  );
  tabletScreenPlane.position.z = 0.37;
  tabletTiltPivot.add(tabletScreenPlane);

  const stylus = new THREE.Mesh(
    new THREE.CylinderGeometry(0.32, 0.32, 13.8, 14),
    new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.28, metalness: 0.22 }),
  );
  stylus.rotation.z = Math.PI / 2;
  stylus.position.set(0, 8.05, 0.02);
  tabletTiltPivot.add(stylus);

  const stylusTip = new THREE.Mesh(
    new THREE.ConeGeometry(0.32, 0.95, 14),
    darkAnodizedMat,
  );
  stylusTip.rotation.z = -Math.PI / 2;
  stylusTip.position.set(7.35, 8.05, 0.02);
  tabletTiltPivot.add(stylusTip);

  // CSS3D anchor for 640x400 File Manager & Resume Viewer (scale 0.037 -> 23.68 x 14.8 cm)
  const tabletScreenAnchor = new THREE.Object3D();
  tabletScreenAnchor.position.set(0, 0, 0.42);
  tabletTiltPivot.add(tabletScreenAnchor);

  tabletGroup.add(tabletTiltPivot);

  const tabletProxy = new THREE.Mesh(
    new THREE.BoxGeometry(26.5, 13.0, 16.0),
    new THREE.MeshBasicMaterial({ visible: false }),
  );
  tabletProxy.position.set(0, 5.6, 0);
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
  // 6. SMARTPHONE ON COMPACT DOCK - "Contact"
  //    Softened corner radius (0.94) + ultra-slim bezels (7.05 x 14.72 cm)
  // =========================================================================
  const phoneGroup = new THREE.Group();
  phoneGroup.position.set(55, 0.34, 21);
  phoneGroup.rotation.y = -0.34;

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
    roughness: 0.08,
    metalness: 0.1,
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
  // 7. MODERN ARCHITECTURAL SHOWCASE PC TOWER (x=73, y=0, z=-14, rotY=-0.28)
  //    Clean smoked tempered glass + stealth monochrome internals (zero blue/orange!)
  //    + crisp warm-white diffused architectural LED strip inside the chamber
  // =========================================================================
  const cpuGroup = new THREE.Group();
  cpuGroup.position.set(73, 0, -14);
  cpuGroup.rotation.y = -0.28;

  addContactShadow(cpuGroup, contactTex, 29, 46, 0.03, 0.44);

  // Machined aluminum chamber feet
  [-8.8, 8.8].forEach((fx) => {
    const rail = new THREE.Mesh(
      new RoundedBoxGeometry(2.6, 1.2, 37.0, 2, 0.35),
      silverAlumMat,
    );
    rail.position.set(fx, 0.6, 0);
    rail.castShadow = true;
    cpuGroup.add(rail);
  });

  // Bottom satin anodized floor deck + Top radiator shroud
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

  // Top perforated mesh ventilation insert
  const topMeshGrille = new THREE.Mesh(
    new RoundedBoxGeometry(14.5, 0.25, 31.0, 2, 0.08),
    darkAnodizedMat,
  );
  topMeshGrille.position.set(-1.5, 42.22, -1.0);
  cpuGroup.add(topMeshGrille);

  // Right-side dual-chamber PSU & cable management spine
  const rightChamber = new THREE.Mesh(
    new RoundedBoxGeometry(7.2, 37.0, 38.6, 3, 0.35),
    spaceBlackMat,
  );
  rightChamber.position.set(6.8, 21.6, 0);
  rightChamber.castShadow = true;
  rightChamber.receiveShadow = true;
  cpuGroup.add(rightChamber);

  // Rear exhaust frame column
  const rearSpine = new THREE.Mesh(
    new RoundedBoxGeometry(13.6, 37.0, 2.2, 2, 0.25),
    darkAnodizedMat,
  );
  rearSpine.position.set(-3.5, 21.6, -18.2);
  cpuGroup.add(rearSpine);

  // Sleek anodized front-left glass corner seam strip (replaces old blue/orange screen)
  const cornerSeamPillar = new THREE.Mesh(
    new RoundedBoxGeometry(0.95, 36.6, 0.95, 2, 0.15),
    spaceGrayAlumMat,
  );
  cornerSeamPillar.position.set(-9.95, 21.6, 18.85);
  cpuGroup.add(cornerSeamPillar);

  // Motherboard matte stealth PCB inside main showcase chamber
  const mobo = new THREE.Mesh(
    new RoundedBoxGeometry(1.2, 27.5, 22.0, 2, 0.15),
    new THREE.MeshStandardMaterial({ color: 0x161a22, roughness: 0.45, metalness: 0.3 }),
  );
  mobo.position.set(2.4, 22.8, -3.5);
  cpuGroup.add(mobo);

  // Clean monochrome vertical & top perimeter diffused studio LED strip behind smoked glass
  const pcLedStripMat = new THREE.MeshStandardMaterial({
    color: 0xfff8eb,
    emissive: new THREE.Color(0xffe9cc),
    emissiveIntensity: 1.05,
    roughness: 0.18,
  });

  const ledVerticalBar = new THREE.Mesh(
    new RoundedBoxGeometry(0.32, 35.0, 0.38, 2, 0.1),
    pcLedStripMat,
  );
  ledVerticalBar.position.set(-9.25, 21.6, 18.1);
  cpuGroup.add(ledVerticalBar);

  const ledTopBar = new THREE.Mesh(
    new RoundedBoxGeometry(0.36, 0.32, 35.0, 2, 0.1),
    pcLedStripMat,
  );
  ledTopBar.position.set(-9.25, 39.2, 0.6);
  cpuGroup.add(ledTopBar);

  const ledFrontTopBar = new THREE.Mesh(
    new RoundedBoxGeometry(11.8, 0.32, 0.36, 2, 0.1),
    pcLedStripMat,
  );
  ledFrontTopBar.position.set(-3.3, 39.2, 18.1);
  cpuGroup.add(ledFrontTopBar);

  // Pillarless continuous smoked tempered glass (Left side + Front panel)
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0x0c131d,
    roughness: 0.06,
    metalness: 0.15,
    transparent: true,
    opacity: 0.34,
    clearcoat: 1.0,
    depthWrite: false,
  });

  const leftGlass = new THREE.Mesh(new THREE.BoxGeometry(0.28, 36.2, 36.0), glassMat);
  leftGlass.position.set(-10.1, 21.6, 0.8);
  leftGlass.renderOrder = 2;
  cpuGroup.add(leftGlass);

  const frontGlass = new THREE.Mesh(new THREE.BoxGeometry(13.2, 36.2, 0.28), glassMat);
  frontGlass.position.set(-3.2, 21.6, 19.0);
  frontGlass.renderOrder = 2;
  cpuGroup.add(frontGlass);

  // Stealth monochrome anodized 120mm case fans (zero blue/orange rings!)
  const createStealthCaseFan = (radius: number) => {
    const fGroup = new THREE.Group();
    const housing = new THREE.Mesh(
      new THREE.CylinderGeometry(radius, radius, 1.1, 24),
      elastomerMat,
    );
    housing.rotation.z = Math.PI / 2;
    fGroup.add(housing);

    const trimRing = new THREE.Mesh(
      new THREE.TorusGeometry(radius * 0.86, 0.16, 10, 28),
      spaceGrayAlumMat,
    );
    trimRing.rotation.y = Math.PI / 2;
    trimRing.position.x = -0.58;
    fGroup.add(trimRing);

    const hub = new THREE.Mesh(
      new THREE.CylinderGeometry(radius * 0.34, radius * 0.34, 1.2, 16),
      silverAlumMat,
    );
    hub.rotation.z = Math.PI / 2;
    fGroup.add(hub);
    return fGroup;
  };

  // 2x Vertical Side Intake Fans mounted next to motherboard
  [13.5, 25.5].forEach((fy) => {
    const fan = createStealthCaseFan(4.8);
    fan.position.set(2.4, fy, 11.2);
    fan.rotation.y = -0.35;
    cpuGroup.add(fan);
  });

  // 1x Rear Exhaust Fan
  const rearFan = createStealthCaseFan(4.4);
  rearFan.rotation.y = Math.PI / 2;
  rearFan.position.set(-3.2, 28.5, -16.8);
  cpuGroup.add(rearFan);

  // Top-mounted 360mm AIO Liquid Radiator
  const topRad = new THREE.Mesh(
    new RoundedBoxGeometry(9.6, 2.2, 29.0, 2, 0.2),
    darkAnodizedMat,
  );
  topRad.position.set(-3.2, 38.6, -1.5);
  cpuGroup.add(topRad);

  // Stealth AIO CPU Pump Block with brushed silver collar
  const aioPump = new THREE.Mesh(
    new THREE.CylinderGeometry(3.0, 3.2, 2.6, 28),
    spaceGrayAlumMat,
  );
  aioPump.rotation.z = Math.PI / 2;
  aioPump.position.set(0.6, 27.2, -3.5);
  cpuGroup.add(aioPump);

  const aioRing = new THREE.Mesh(
    new THREE.TorusGeometry(2.35, 0.18, 10, 28),
    silverAlumMat,
  );
  aioRing.rotation.y = Math.PI / 2;
  aioRing.position.set(-0.75, 27.2, -3.5);
  cpuGroup.add(aioRing);

  // Two braided curved AIO liquid cooling hoses arcing gracefully from pump to top radiator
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

  // Monochrome Titanium Triple-Fan GPU with brushed aluminum trim bar
  const gpuShroud = new THREE.Mesh(
    new RoundedBoxGeometry(6.4, 4.4, 24.5, 3, 0.35),
    spaceGrayAlumMat,
  );
  gpuShroud.position.set(-2.2, 16.5, -1.5);
  cpuGroup.add(gpuShroud);

  const gpuTrimBar = new THREE.Mesh(
    new RoundedBoxGeometry(0.45, 0.5, 19.5, 2, 0.08),
    silverAlumMat,
  );
  gpuTrimBar.position.set(-5.55, 17.2, -1.5);
  cpuGroup.add(gpuTrimBar);

  // Brass top power button & USB-C front I/O
  const powerBtn = new THREE.Mesh(
    new THREE.CylinderGeometry(0.65, 0.65, 0.3, 18),
    brassMat,
  );
  powerBtn.position.set(-6.0, 42.26, 16.5);
  cpuGroup.add(powerBtn);

  group.add(cpuGroup);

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
  };
}
