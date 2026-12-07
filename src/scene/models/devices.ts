import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { PORTFOLIO_DATA } from '../../data/portfolio';
import type { ObjectBoundsInfo } from '../cameraMath';
import {
  createContactShadowTexture,
  createCpuBrandPlateTexture,
  createCpuFrontBottomSpecsTexture,
  createCpuRgbStripTexture,
  createKeyboardLegendTexture,
  createMouseGripTextures,
  createPcVentMeshTextures,
} from '../textures';
import { DESK_MAT_BOUNDS, SCREEN_SPECS } from '../workspaceLayout';
import type { InteractiveRegistration } from '../types';

export interface DevicesBuildResult {
  group: THREE.Group;
  interactives: InteractiveRegistration[];
  monitorGroup: THREE.Group;
  laptopGroup: THREE.Group;
  tabletGroup: THREE.Group;
  phoneGroup: THREE.Group;
  kbGroup: THREE.Group;
  mouseGroup: THREE.Group;
  cpuGroup: THREE.Group;
  cablingGroup: THREE.Group;
  monitorScreenAnchor: THREE.Object3D;
  laptopScreenAnchor: THREE.Object3D;
  tabletScreenAnchor: THREE.Object3D;
  phoneScreenAnchor: THREE.Object3D;
  pcLedStripMat: THREE.MeshStandardMaterial;
  pcAccentMaterials: THREE.MeshStandardMaterial[];
  pcChamberLight: THREE.PointLight;
  monBiasGlowMat: THREE.MeshStandardMaterial;
  monBiasLight: THREE.PointLight;
  kbUnderGlowMat: THREE.MeshStandardMaterial;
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

function createRoundedRectShape(width: number, height: number, radius: number): THREE.Shape {
  const hw = width / 2;
  const hh = height / 2;
  const r = Math.min(radius, hw - 0.01, hh - 0.01);
  const s = new THREE.Shape();
  s.moveTo(-hw + r, -hh);
  s.lineTo(hw - r, -hh);
  s.quadraticCurveTo(hw, -hh, hw, -hh + r);
  s.lineTo(hw, hh - r);
  s.quadraticCurveTo(hw, hh, hw - r, hh);
  s.lineTo(-hw + r, hh);
  s.quadraticCurveTo(-hw, hh, -hw, hh - r);
  s.lineTo(-hw, -hh + r);
  s.quadraticCurveTo(-hw, -hh, -hw + r, -hh);
  return s;
}

function createRoundedRectPath(width: number, height: number, radius: number): THREE.Path {
  const hw = width / 2;
  const hh = height / 2;
  const r = Math.min(radius, hw - 0.01, hh - 0.01);
  const p = new THREE.Path();
  // Clockwise inner cutout winding opposite to Shape outer perimeter
  p.moveTo(-hw + r, -hh);
  p.quadraticCurveTo(-hw, -hh, -hw, -hh + r);
  p.lineTo(-hw, hh - r);
  p.quadraticCurveTo(-hw, hh, -hw + r, hh);
  p.lineTo(hw - r, hh);
  p.quadraticCurveTo(hw, hh, hw, hh - r);
  p.lineTo(hw, -hh + r);
  p.quadraticCurveTo(hw, -hh, hw - r, -hh);
  p.lineTo(-hw + r, -hh);
  return p;
}

function createBezelWithCutout(params: {
  outerW: number;
  outerH: number;
  outerR: number;
  innerW: number;
  innerH: number;
  innerR: number;
  depth: number;
  bevel?: number;
}): THREE.ExtrudeGeometry {
  const { outerW, outerH, outerR, innerW, innerH, innerR, depth, bevel = 0.03 } = params;
  const shape = createRoundedRectShape(outerW, outerH, outerR);
  shape.holes.push(createRoundedRectPath(innerW, innerH, innerR));
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: bevel > 0,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelSegments: 2,
    curveSegments: 16,
  });
  return geo;
}

export function buildWorkspaceDevices(anisotropy: number): DevicesBuildResult {
  const group = new THREE.Group();
  group.name = 'WorkspaceDevices';

  const interactives: InteractiveRegistration[] = [];
  const contactTex = createContactShadowTexture();
  const matY = DESK_MAT_BOUNDS.thickness; // 0.34 cm

  // Cohesive Creative Atelier Material Palette
  const satinAlumMat = new THREE.MeshStandardMaterial({
    color: 0xd6dadf,
    roughness: 0.3,
    metalness: 0.74,
  });
  const graphiteMat = new THREE.MeshStandardMaterial({
    color: 0x303b3b,
    roughness: 0.44,
    metalness: 0.32,
  });
  const deepGraphiteMat = new THREE.MeshStandardMaterial({
    color: 0x222b2b,
    roughness: 0.48,
    metalness: 0.36,
  });
  const bezelFrameMat = new THREE.MeshStandardMaterial({
    color: 0x16181c,
    roughness: 0.96,
    metalness: 0.0,
    envMapIntensity: 0.14,
  });
  const champagneBrassMat = new THREE.MeshStandardMaterial({
    color: 0xc6a15b,
    roughness: 0.28,
    metalness: 0.82,
  });
  const terracottaKeyMat = new THREE.MeshStandardMaterial({
    color: 0xc96f4d,
    roughness: 0.42,
    metalness: 0.08,
  });
  const tabletTitaniumMat = new THREE.MeshStandardMaterial({
    color: 0x4f5661,
    roughness: 0.34,
    metalness: 0.52,
  });
  const warmIvoryMat = new THREE.MeshStandardMaterial({
    color: 0xe9d9bf,
    roughness: 0.5,
    metalness: 0.04,
  });
  const elastomerMat = new THREE.MeshStandardMaterial({
    color: 0x202b2b,
    roughness: 0.78,
    metalness: 0.04,
  });
  const darkStealthAlphaKeyMat = new THREE.MeshStandardMaterial({
    color: 0x1e232c,
    roughness: 0.56,
    metalness: 0.08,
  });
  const darkStealthModKeyMat = new THREE.MeshStandardMaterial({
    color: 0x13161c,
    roughness: 0.58,
    metalness: 0.1,
  });
  const darkStealthAccentKeyMat = new THREE.MeshStandardMaterial({
    color: 0x3b2625,
    roughness: 0.48,
    metalness: 0.12,
  });
  const darkGunmetalMat = new THREE.MeshStandardMaterial({
    color: 0x323842,
    roughness: 0.36,
    metalness: 0.68,
  });

  // Depth-buffered WebGL cutout material: punches alpha=0 window through WebGL
  // to reveal CSS3D screen underneath while preserving normal Z-buffer occlusion.
  const screenCutoutMat = new THREE.MeshBasicMaterial({
    color: 0x000000,
    opacity: 0,
    transparent: false,
    blending: THREE.NoBlending,
    side: THREE.FrontSide,
    fog: false,
  });

  // =========================================================================
  // 1. ULTRA-WIDE HERO MONITOR WITH SCULPTED S-ARC STAND & REAR BIAS GLOW
  //    x=2.5, y=0, z=-27 (Hero centerpiece behind the topographic desk mat)
  // =========================================================================
  const monitorGroup = new THREE.Group();
  monitorGroup.position.set(2.5, 0, -27);
  addContactShadow(monitorGroup, contactTex, 32, 19, 0.03, 0.36);

  // Satin black-graphite anodized aluminium stand matching monitor enclosure
  const monStandMat = new THREE.MeshStandardMaterial({
    color: 0x242b2e,
    roughness: 0.34,
    metalness: 0.62,
  });

  // Sculpted teardrop weighted foot plate with chamfered satin dark-graphite finish
  const monFootGeo = new THREE.ExtrudeGeometry(createRoundedRectShape(24.6, 14.8, 4.4), {
    depth: 0.58,
    bevelEnabled: true,
    bevelThickness: 0.16,
    bevelSize: 0.18,
    bevelSegments: 4,
    curveSegments: 18,
  });
  monFootGeo.rotateX(Math.PI / 2);
  monFootGeo.translate(0, 0.74, 1.8);
  const monFoot = new THREE.Mesh(monFootGeo, monStandMat);
  monFoot.castShadow = true;
  monFoot.receiveShadow = true;
  monitorGroup.add(monFoot);

  const monFootPad = new THREE.Mesh(
    new RoundedBoxGeometry(22.8, 0.14, 13.0, 2, 0.06),
    elastomerMat,
  );
  monFootPad.position.set(0, 0.07, 1.8);
  monitorGroup.add(monFootPad);

  // Subtle brass stem plinth ring where cantilever arm rises from base
  const monBaseCollar = new THREE.Mesh(
    new THREE.CylinderGeometry(2.5, 2.9, 0.75, 28),
    champagneBrassMat,
  );
  monBaseCollar.position.set(0, 0.95, -1.6);
  monitorGroup.add(monBaseCollar);

  // Sculpted flowing S-arc dark anodized graphite cantilever spine
  const arcSpineCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0.95, -1.6),
    new THREE.Vector3(0, 5.4, -5.5),
    new THREE.Vector3(0, 11.8, -6.5),
    new THREE.Vector3(0, 17.8, -4.3),
    new THREE.Vector3(0, 21.4, -1.7),
  ]);
  const arcSpineGeo = new THREE.TubeGeometry(arcSpineCurve, 36, 1.48, 18, false);
  arcSpineGeo.scale(1.9, 1, 0.7);
  const monArcNeck = new THREE.Mesh(arcSpineGeo, monStandMat);
  monArcNeck.castShadow = true;
  monArcNeck.receiveShadow = true;
  monitorGroup.add(monArcNeck);

  // Brass VESA gimbal collar & graphite tilt hub
  const monGimbalRing = new THREE.Mesh(
    new THREE.CylinderGeometry(4.5, 4.8, 1.35, 32),
    champagneBrassMat,
  );
  monGimbalRing.rotation.x = Math.PI / 2;
  monGimbalRing.position.set(0, 21.4, -1.35);
  monitorGroup.add(monGimbalRing);

  const monVesaHub = new THREE.Mesh(
    new THREE.CylinderGeometry(3.75, 3.95, 1.55, 32),
    graphiteMat,
  );
  monVesaHub.rotation.x = Math.PI / 2;
  monVesaHub.position.set(0, 21.4, -1.1);
  monitorGroup.add(monVesaHub);

  // Subtle warm architectural bias-light bar & localized wall halo behind monitor
  const monBiasGlowMat = new THREE.MeshStandardMaterial({
    color: 0xffe2b5,
    emissive: new THREE.Color(0xffc97a),
    emissiveIntensity: 0.45,
    roughness: 0.3,
  });
  const monBiasBar = new THREE.Mesh(
    new RoundedBoxGeometry(36, 0.55, 0.32, 2, 0.14),
    monBiasGlowMat,
  );
  monBiasBar.position.set(0, 22.0, -0.98);
  monitorGroup.add(monBiasBar);

  const monBiasLight = new THREE.PointLight(0xffd08c, 35, 95, 1.7);
  monBiasLight.position.set(0, 22.0, -5.0);
  monitorGroup.add(monBiasLight);

  // Flat ergonomic panel assembly so cutout plane & CSS3D screen are 100% coplanar
  const monPanelGroup = new THREE.Group();
  monPanelGroup.position.set(0, 22.0, 0.25);
  monPanelGroup.rotation.x = -0.025;

  const monSpec = SCREEN_SPECS.monitor;
  const monOuterW = monSpec.worldWidthCm + 1.3; // 62.5 cm
  const monOuterH = monSpec.worldHeightCm + 1.45; // 29.33 cm

  // Graphite sculpted back chassis (z in [-1.15 .. -0.05])
  const monBackShellGeo = new THREE.ExtrudeGeometry(
    createRoundedRectShape(monOuterW - 0.4, monOuterH - 0.4, 0.9),
    {
      depth: 0.7,
      bevelEnabled: true,
      bevelThickness: 0.25,
      bevelSize: 0.28,
      bevelSegments: 4,
      curveSegments: 16,
    },
  );
  monBackShellGeo.translate(0, 0, -0.95);
  const monChassis = new THREE.Mesh(monBackShellGeo, graphiteMat);
  monChassis.castShadow = true;
  monChassis.receiveShadow = true;
  monPanelGroup.add(monChassis);

  // Subtle champagne-brass perimeter reveal band between rear graphite shell & front bezel
  const monBrassBandGeo = new THREE.ExtrudeGeometry(
    createRoundedRectShape(monOuterW + 0.06, monOuterH + 0.06, 0.94),
    {
      depth: 0.16,
      bevelEnabled: false,
      curveSegments: 16,
    },
  );
  monBrassBandGeo.translate(0, 0, -0.18);
  const monBrassBand = new THREE.Mesh(monBrassBandGeo, champagneBrassMat);
  monPanelGroup.add(monBrassBand);

  // Front bezel with real rectangular cutout hole surrounding recessed screen
  const monBezelGeo = createBezelWithCutout({
    outerW: monOuterW,
    outerH: monOuterH,
    outerR: 0.85,
    innerW: monSpec.worldWidthCm - 0.1,
    innerH: monSpec.worldHeightCm - 0.1,
    innerR: monSpec.cornerRadiusCm,
    depth: 0.22,
    bevel: 0.03,
  });
  monBezelGeo.translate(0, 0, -0.02);
  const monBezel = new THREE.Mesh(monBezelGeo, bezelFrameMat);
  monBezel.castShadow = true;
  monPanelGroup.add(monBezel);

  // Tiny center matte webcam lens on top bezel
  const camDot = new THREE.Mesh(
    new THREE.CylinderGeometry(0.16, 0.16, 0.08, 14),
    bezelFrameMat,
  );
  camDot.rotation.x = Math.PI / 2;
  camDot.position.set(0, monOuterH / 2 - 0.36, 0.21);
  monPanelGroup.add(camDot);

  // Coplanar WebGL cutout & CSS3D anchor inside bezel recess (bezel front face is z=+0.23)
  const monScreenPlane = new THREE.Mesh(
    new THREE.ShapeGeometry(
      createRoundedRectShape(monSpec.worldWidthCm, monSpec.worldHeightCm, monSpec.cornerRadiusCm),
      16,
    ),
    screenCutoutMat,
  );
  monScreenPlane.position.z = 0.02;
  monPanelGroup.add(monScreenPlane);

  const monitorScreenAnchor = new THREE.Object3D();
  monitorScreenAnchor.position.set(0, 0, 0.02);
  monPanelGroup.add(monitorScreenAnchor);

  monitorGroup.add(monPanelGroup);

  const monitorProxy = new THREE.Mesh(
    new THREE.BoxGeometry(64, 35, 16),
    new THREE.MeshBasicMaterial({ visible: false }),
  );
  monitorProxy.position.set(0, 18.5, 0);
  monitorGroup.add(monitorProxy);

  group.add(monitorGroup);
  interactives.push({
    id: 'monitor',
    kind: 'monitor',
    label: PORTFOLIO_DATA.hoverLabels.monitor,
    group: monitorGroup,
    hitProxies: [monitorProxy],
    getFocusInfo: () =>
      getAnchorFocusInfo(monitorScreenAnchor, monOuterW, monOuterH, 0.77, 0.015, -0.05),
  });

  // =========================================================================
  // 2. SATIN ALUMINIUM LAPTOP ON ELEVATED CANTILEVER STAND - "Projects"
  //    x=-49, y=0, z=-10, rotY=+0.38 (Asymmetric left-wing focus)
  // =========================================================================
  const laptopGroup = new THREE.Group();
  laptopGroup.position.set(-49.5, 0, -9.5);
  laptopGroup.rotation.y = 0.36;
  addContactShadow(laptopGroup, contactTex, 36, 26, 0.02, 0.4);

  // Flowing chamfered satin-aluminium base foot (grounded at y=0)
  const standBaseFootGeo = new THREE.ExtrudeGeometry(
    createRoundedRectShape(23.2, 17.4, 4.0),
    {
      depth: 0.46,
      bevelEnabled: true,
      bevelThickness: 0.12,
      bevelSize: 0.14,
      bevelSegments: 4,
      curveSegments: 16,
    },
  );
  standBaseFootGeo.rotateX(Math.PI / 2);
  standBaseFootGeo.translate(0, 0.58, -0.5);
  const lapStandBase = new THREE.Mesh(standBaseFootGeo, satinAlumMat);
  lapStandBase.castShadow = true;
  lapStandBase.receiveShadow = true;
  laptopGroup.add(lapStandBase);

  // Sculpted flowing cantilever S-curve arms staying strictly underneath laptop chassis
  // Note: laptop bottom surface follows y(z) = 6.30 - z * sin(0.24)
  [-9.2, 9.2].forEach((sx) => {
    const legCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(sx * 0.88, 0.56, 3.2),
      new THREE.Vector3(sx * 0.92, 1.8, -3.6),
      new THREE.Vector3(sx, 5.2, -6.8),
      new THREE.Vector3(sx, 5.45, -2.0),
      new THREE.Vector3(sx, 4.3, 3.2),
      new THREE.Vector3(sx, 3.55, 8.6),
    ]);
    const legGeo = new THREE.TubeGeometry(legCurve, 32, 0.58, 14, false);
    legGeo.scale(0.85, 1, 1);
    const legMesh = new THREE.Mesh(legGeo, satinAlumMat);
    legMesh.castShadow = true;
    legMesh.receiveShadow = true;
    laptopGroup.add(legMesh);

    // Elastomer anti-slip cradle strip along upper rail (touching underside of chassis cleanly)
    const railPad = new THREE.Mesh(
      new RoundedBoxGeometry(1.15, 0.2, 16.0, 2, 0.08),
      elastomerMat,
    );
    railPad.position.set(sx, 6.08, 0.2);
    railPad.rotation.x = 0.24;
    laptopGroup.add(railPad);

    // Soft rounded front retaining lip catching laptop bottom edge cleanly
    const frontHook = new THREE.Mesh(
      new RoundedBoxGeometry(1.3, 0.78, 0.72, 3, 0.24),
      elastomerMat,
    );
    frontHook.position.set(sx, 4.05, 9.8);
    frontHook.rotation.x = 0.24;
    laptopGroup.add(frontHook);
  });

  // Sculpted cross-brace + subtle champagne-brass spine pins tucked beneath rear spine
  const standBrace = new THREE.Mesh(
    new THREE.CylinderGeometry(0.58, 0.58, 18.4, 20),
    satinAlumMat,
  );
  standBrace.rotation.z = Math.PI / 2;
  standBrace.position.set(0, 5.15, -6.5);
  standBrace.castShadow = true;
  laptopGroup.add(standBrace);

  [-9.3, 9.3].forEach((bx) => {
    const pinCap = new THREE.Mesh(
      new THREE.CylinderGeometry(0.65, 0.65, 0.3, 18),
      champagneBrassMat,
    );
    pinCap.rotation.z = Math.PI / 2;
    pinCap.position.set(bx, 5.15, -6.5);
    laptopGroup.add(pinCap);
  });

  // Laptop body resting firmly on the inclined floating cradle
  const lapBodyPivot = new THREE.Group();
  lapBodyPivot.position.set(0, 6.3, 0);
  lapBodyPivot.rotation.x = 0.24;

  const lapBase = new THREE.Mesh(
    new RoundedBoxGeometry(33.2, 0.98, 22.8, 5, 0.42),
    satinAlumMat,
  );
  lapBase.position.set(0, 0.49, 0);
  lapBase.castShadow = true;
  lapBase.receiveShadow = true;
  lapBodyPivot.add(lapBase);

  const thumbScoop = new THREE.Mesh(
    new RoundedBoxGeometry(7.2, 0.26, 1.0, 2, 0.1),
    deepGraphiteMat,
  );
  thumbScoop.position.set(0, 0.88, 11.0);
  lapBodyPivot.add(thumbScoop);

  const lapKeyWell = new THREE.Mesh(
    new RoundedBoxGeometry(27.6, 0.14, 10.6, 2, 0.05),
    deepGraphiteMat,
  );
  lapKeyWell.position.set(0, 0.94, -2.5);
  lapBodyPivot.add(lapKeyWell);

  const lapKeyMat = new THREE.MeshStandardMaterial({
    color: 0x222728,
    roughness: 0.56,
    metalness: 0.08,
  });
  const lapKeyUnitGeo = new RoundedBoxGeometry(1.0, 0.16, 1.0, 2, 0.06);
  const lapKeys: { cx: number; cz: number; w: number; d: number }[] = [];

  const lu = 1.82;
  const lOriginX = -13.195;
  const pushLapRow = (zCenter: number, rowDepth: number, widths: number[]) => {
    let cursor = 0;
    for (const wu of widths) {
      const w = wu * lu - 0.18;
      const cx = lOriginX + (cursor + wu * 0.5) * lu;
      lapKeys.push({ cx, cz: zCenter, w, d: rowDepth });
      cursor += wu;
    }
  };
  pushLapRow(-6.74, 1.02, [1.5, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1]);
  pushLapRow(-5.18, 1.48, [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1.5]);
  pushLapRow(-3.48, 1.48, [1.5, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1.0]);
  pushLapRow(-1.78, 1.48, [1.8, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1.7]);
  pushLapRow(-0.08, 1.48, [2.3, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 2.2]);
  pushLapRow(1.62, 1.48, [1.0, 1.0, 1.0, 1.25, 5.0, 1.25, 1.0]);

  const aMidX = lOriginX + 13.0 * lu;
  const aHalfW = lu - 0.18;
  lapKeys.push({ cx: lOriginX + 12.0 * lu, cz: 1.98, w: aHalfW, d: 0.7 });
  lapKeys.push({ cx: aMidX, cz: 1.24, w: aHalfW, d: 0.68 });
  lapKeys.push({ cx: aMidX, cz: 1.98, w: aHalfW, d: 0.7 });
  lapKeys.push({ cx: lOriginX + 14.0 * lu, cz: 1.98, w: aHalfW, d: 0.7 });

  const lapKeyInst = new THREE.InstancedMesh(lapKeyUnitGeo, lapKeyMat, lapKeys.length);
  const kDummy = new THREE.Object3D();
  lapKeys.forEach((k, idx) => {
    kDummy.position.set(k.cx, 1.04, k.cz);
    kDummy.rotation.set(0, 0, 0);
    kDummy.scale.set(k.w, 1, k.d);
    kDummy.updateMatrix();
    lapKeyInst.setMatrixAt(idx, kDummy.matrix);
  });
  lapKeyInst.instanceMatrix.needsUpdate = true;
  lapKeyInst.computeBoundingSphere();
  lapBodyPivot.add(lapKeyInst);

  const lapTrackpad = new THREE.Mesh(
    new RoundedBoxGeometry(10.8, 0.08, 6.2, 2, 0.06),
    new THREE.MeshStandardMaterial({ color: 0xc2c8ce, roughness: 0.4, metalness: 0.4 }),
  );
  lapTrackpad.position.set(0, 0.99, 6.1);
  lapBodyPivot.add(lapTrackpad);

  const lapHinge = new THREE.Mesh(
    new THREE.CylinderGeometry(0.42, 0.42, 25.0, 16),
    deepGraphiteMat,
  );
  lapHinge.rotation.z = Math.PI / 2;
  lapHinge.position.set(0, 1.04, -10.95);
  lapBodyPivot.add(lapHinge);

  // Lid pivoted comfortably open relative to tilted deck
  const lapLidPivot = new THREE.Group();
  lapLidPivot.position.set(0, 1.04, -10.95);
  lapLidPivot.rotation.x = -0.48;

  const lapSpec = SCREEN_SPECS.laptop;
  const lapOuterW = lapSpec.worldWidthCm + 1.4; // 33.2 cm
  const lapOuterH = lapSpec.worldHeightCm + 1.4; // 21.2 cm

  const lapLidShellGeo = new THREE.ExtrudeGeometry(
    createRoundedRectShape(lapOuterW - 0.3, lapOuterH - 0.3, 0.95),
    {
      depth: 0.32,
      bevelEnabled: true,
      bevelThickness: 0.14,
      bevelSize: 0.15,
      bevelSegments: 4,
      curveSegments: 16,
    },
  );
  // Span z in [-0.48, +0.12], strictly behind screen plane (+0.18)
  lapLidShellGeo.translate(0, lapOuterH / 2 + 0.15, -0.34);
  const lapLidShell = new THREE.Mesh(lapLidShellGeo, satinAlumMat);
  lapLidShell.castShadow = true;
  lapLidPivot.add(lapLidShell);

  const lapBezelGeo = createBezelWithCutout({
    outerW: lapOuterW - 0.2,
    outerH: lapOuterH - 0.2,
    outerR: 0.88,
    innerW: lapSpec.worldWidthCm - 0.08,
    innerH: lapSpec.worldHeightCm - 0.08,
    innerR: lapSpec.cornerRadiusCm,
    depth: 0.14,
    bevel: 0.02,
  });
  // Span z in [+0.14, +0.32], cleanly framing recessed screen at +0.18
  lapBezelGeo.translate(0, lapOuterH / 2 + 0.15, 0.16);
  const lapBezel = new THREE.Mesh(lapBezelGeo, bezelFrameMat);
  lapLidPivot.add(lapBezel);

  // Recessed coplanar WebGL cutout + CSS3D anchor
  const lapScreenPlane = new THREE.Mesh(
    new THREE.ShapeGeometry(
      createRoundedRectShape(lapSpec.worldWidthCm, lapSpec.worldHeightCm, lapSpec.cornerRadiusCm),
      16,
    ),
    screenCutoutMat,
  );
  lapScreenPlane.position.set(0, lapOuterH / 2 + 0.15, 0.18);
  lapLidPivot.add(lapScreenPlane);

  const lapNotch = new THREE.Mesh(
    new RoundedBoxGeometry(3.2, 0.72, 0.1, 2, 0.16),
    bezelFrameMat,
  );
  lapNotch.position.set(0, lapOuterH / 2 + 0.15 + lapSpec.worldHeightCm / 2 - 0.34, 0.26);
  lapLidPivot.add(lapNotch);

  const laptopScreenAnchor = new THREE.Object3D();
  laptopScreenAnchor.position.set(0, lapOuterH / 2 + 0.15, 0.18);
  lapLidPivot.add(laptopScreenAnchor);

  lapBodyPivot.add(lapLidPivot);
  laptopGroup.add(lapBodyPivot);

  const laptopProxy = new THREE.Mesh(
    new THREE.BoxGeometry(35, 28, 25),
    new THREE.MeshBasicMaterial({ visible: false }),
  );
  laptopProxy.position.set(0, 14.0, -1);
  laptopGroup.add(laptopProxy);

  group.add(laptopGroup);
  interactives.push({
    id: 'laptop',
    kind: 'laptop',
    label: PORTFOLIO_DATA.hoverLabels.laptop,
    group: laptopGroup,
    hitProxies: [laptopProxy],
    getFocusInfo: () =>
      getAnchorFocusInfo(laptopScreenAnchor, lapOuterW, lapOuterH, 0.80, 0.0, -0.35),
  });

  // =========================================================================
  // 3. COMPACT 75% LOW-PROFILE KEYBOARD - Warm Ivory + Graphite + Terracotta Accents
  //    x=-4, y=matY, z=10, rotY=+0.03 (Ergonomic center-left anchor on topographic mat)
  // =========================================================================
  const kbGroup = new THREE.Group();
  kbGroup.position.set(-4, matY, 10);
  kbGroup.rotation.y = 0.03;
  addContactShadow(kbGroup, contactTex, 35, 16, 0.02, 0.32);

  // Low-profile softly rounded extruded deep-graphite chassis (32.0 x 13.2 cm)
  const kbCaseGeo = new THREE.ExtrudeGeometry(createRoundedRectShape(32.0, 13.2, 1.3), {
    depth: 1.02,
    bevelEnabled: true,
    bevelThickness: 0.2,
    bevelSize: 0.22,
    bevelSegments: 5,
    curveSegments: 18,
  });
  kbCaseGeo.rotateX(Math.PI / 2);
  kbCaseGeo.translate(0, 1.22, 0);
  const kbChassis = new THREE.Mesh(kbCaseGeo, darkStealthModKeyMat);
  kbChassis.castShadow = true;
  kbChassis.receiveShadow = true;
  kbGroup.add(kbChassis);

  // Subtle dark gunmetal side accent strip along front bevel
  const kbBrassStrip = new THREE.Mesh(
    new RoundedBoxGeometry(27.6, 0.12, 0.16, 2, 0.05),
    darkGunmetalMat,
  );
  kbBrassStrip.position.set(0, 0.78, 6.72);
  kbGroup.add(kbBrassStrip);

  const kbDeckPivot = new THREE.Group();
  kbDeckPivot.position.set(0, 1.28, 0.1);
  kbDeckPivot.rotation.x = 0.055;

  // Recessed stealth under-keyplate glow plate
  const kbUnderGlowMat = new THREE.MeshStandardMaterial({
    color: 0x1c2028,
    emissive: new THREE.Color(0x64748b),
    emissiveIntensity: 0.18,
    roughness: 0.5,
  });
  const kbGlowPlate = new THREE.Mesh(
    new RoundedBoxGeometry(30.7, 0.08, 11.7, 2, 0.12),
    kbUnderGlowMat,
  );
  kbGlowPlate.position.set(0, 0.03, 0);
  kbDeckPivot.add(kbGlowPlate);

  // Recessed keyplate bed
  const kbBed = new THREE.Mesh(
    new RoundedBoxGeometry(30.9, 0.12, 11.9, 2, 0.12),
    deepGraphiteMat,
  );
  kbBed.position.set(0, -0.02, 0);
  kbDeckPivot.add(kbBed);

  // 16u x 6-row 75% physical keycap geometry matching createKeyboardLegendTexture 1:1
  const kbU = 1.9; // 16 * 1.90 = 30.4 cm
  const kbRowStep = 1.9; // 6 * 1.90 = 11.4 cm
  const kbStartX = -15.2;
  const kbStartZ = -5.7;

  interface KbKeySpec {
    gx: number;
    row: number;
    w: number;
    variant: 'ivory' | 'graphite' | 'terracotta';
  }
  const kbSpecs: KbKeySpec[] = [];

  // Row 0: Esc (terracotta) + F1..F12 + Del + PgUp
  kbSpecs.push({ gx: 0, row: 0, w: 1, variant: 'terracotta' });
  for (let i = 1; i <= 12; i++) {
    kbSpecs.push({ gx: i, row: 0, w: 1, variant: i >= 5 && i <= 8 ? 'graphite' : 'ivory' });
  }
  kbSpecs.push({ gx: 13, row: 0, w: 1, variant: 'graphite' });
  kbSpecs.push({ gx: 14, row: 0, w: 1, variant: 'graphite' });

  // Row 1
  for (let i = 0; i < 13; i++) {
    kbSpecs.push({ gx: i, row: 1, w: 1, variant: i === 0 ? 'graphite' : 'ivory' });
  }
  kbSpecs.push({ gx: 13, row: 1, w: 2, variant: 'graphite' });
  kbSpecs.push({ gx: 15, row: 1, w: 1, variant: 'graphite' });

  // Row 2
  kbSpecs.push({ gx: 0, row: 2, w: 1.5, variant: 'graphite' });
  for (let i = 0; i < 12; i++) {
    kbSpecs.push({ gx: 1.5 + i, row: 2, w: 1, variant: 'ivory' });
  }
  kbSpecs.push({ gx: 13.5, row: 2, w: 1.5, variant: 'graphite' });
  kbSpecs.push({ gx: 15, row: 2, w: 1, variant: 'graphite' });

  // Row 3
  kbSpecs.push({ gx: 0, row: 3, w: 1.75, variant: 'graphite' });
  for (let i = 0; i < 11; i++) {
    kbSpecs.push({ gx: 1.75 + i, row: 3, w: 1, variant: 'ivory' });
  }
  kbSpecs.push({ gx: 12.75, row: 3, w: 2.25, variant: 'terracotta' });
  kbSpecs.push({ gx: 15, row: 3, w: 1, variant: 'graphite' });

  // Row 4
  kbSpecs.push({ gx: 0, row: 4, w: 2.25, variant: 'graphite' });
  for (let i = 0; i < 10; i++) {
    kbSpecs.push({ gx: 2.25 + i, row: 4, w: 1, variant: 'ivory' });
  }
  kbSpecs.push({ gx: 12.25, row: 4, w: 1.75, variant: 'graphite' });
  kbSpecs.push({ gx: 14, row: 4, w: 1, variant: 'ivory' });
  kbSpecs.push({ gx: 15, row: 4, w: 1, variant: 'graphite' });

  // Row 5
  kbSpecs.push({ gx: 0, row: 5, w: 1.25, variant: 'graphite' });
  kbSpecs.push({ gx: 1.25, row: 5, w: 1.25, variant: 'graphite' });
  kbSpecs.push({ gx: 2.5, row: 5, w: 1.25, variant: 'graphite' });
  kbSpecs.push({ gx: 3.75, row: 5, w: 6.25, variant: 'ivory' });
  kbSpecs.push({ gx: 10.0, row: 5, w: 1, variant: 'graphite' });
  kbSpecs.push({ gx: 11.0, row: 5, w: 1, variant: 'graphite' });
  kbSpecs.push({ gx: 12.0, row: 5, w: 1, variant: 'graphite' });
  kbSpecs.push({ gx: 13.0, row: 5, w: 1, variant: 'ivory' });
  kbSpecs.push({ gx: 14.0, row: 5, w: 1, variant: 'ivory' });
  kbSpecs.push({ gx: 15.0, row: 5, w: 1, variant: 'ivory' });

  const keyUnitGeo = new RoundedBoxGeometry(1.0, 0.42, 1.0, 3, 0.12);
  const ivoryKeys = kbSpecs.filter((k) => k.variant === 'ivory');
  const graphiteKeys = kbSpecs.filter((k) => k.variant === 'graphite');
  const terracottaKeys = kbSpecs.filter((k) => k.variant === 'terracotta');

  const buildKeyInst = (list: KbKeySpec[], mat: THREE.Material) => {
    const inst = new THREE.InstancedMesh(keyUnitGeo, mat, list.length);
    const d = new THREE.Object3D();
    list.forEach((k, idx) => {
      const cx = kbStartX + (k.gx + k.w * 0.5) * kbU;
      const cz = kbStartZ + (k.row + 0.5) * kbRowStep;
      const kw = k.w * kbU - 0.18;
      const kd = kbRowStep - 0.18;
      d.position.set(cx, 0.24, cz);
      d.rotation.set(0, 0, 0);
      d.scale.set(kw, 1, kd);
      d.updateMatrix();
      inst.setMatrixAt(idx, d.matrix);
    });
    inst.instanceMatrix.needsUpdate = true;
    inst.computeBoundingSphere();
    inst.castShadow = true;
    inst.receiveShadow = true;
    kbDeckPivot.add(inst);
  };

  buildKeyInst(ivoryKeys, darkStealthAlphaKeyMat);
  buildKeyInst(graphiteKeys, darkStealthModKeyMat);
  buildKeyInst(terracottaKeys, darkStealthAccentKeyMat);

  // Anodized dark-gunmetal rotary media dial in top-right slot (gx=15.5, row=0)
  const knobCollar = new THREE.Mesh(
    new THREE.CylinderGeometry(0.72, 0.76, 0.22, 24),
    darkStealthModKeyMat,
  );
  knobCollar.position.set(kbStartX + 15.5 * kbU, 0.16, kbStartZ + 0.5 * kbRowStep);
  kbDeckPivot.add(knobCollar);

  const kbKnob = new THREE.Mesh(
    new THREE.CylinderGeometry(0.62, 0.62, 0.46, 24),
    darkGunmetalMat,
  );
  kbKnob.position.set(kbStartX + 15.5 * kbU, 0.44, kbStartZ + 0.5 * kbRowStep);
  kbKnob.castShadow = true;
  kbDeckPivot.add(kbKnob);

  // Crisp 75% keycap legend overlay aligned 1:1 over physical keycaps
  const legendTex = createKeyboardLegendTexture(anisotropy);
  const legendPlane = new THREE.Mesh(
    new THREE.PlaneGeometry(30.4, 11.4),
    new THREE.MeshBasicMaterial({
      map: legendTex,
      transparent: true,
      alphaTest: 0.08,
      depthWrite: false,
    }),
  );
  legendPlane.rotation.x = -Math.PI / 2;
  legendPlane.position.set(0, 0.46, 0);
  kbDeckPivot.add(legendPlane);

  kbGroup.add(kbDeckPivot);
  group.add(kbGroup);

  // =========================================================================
  // 4. LOGITECH MX MASTER-INSPIRED ERGONOMIC WIRELESS MOUSE
  //    x=20.5, y=matY, z=11.5, rotY=-0.09 (Asymmetric thumb wing, distinct click paddles & MagSpeed wheel)
  // =========================================================================
  const mouseGroup = new THREE.Group();
  mouseGroup.position.set(20.5, matY, 11.5);
  mouseGroup.rotation.y = -0.09;
  addContactShadow(mouseGroup, contactTex, 9.8, 14.2, 0.02, 0.36);

  const mouseShellMat = new THREE.MeshStandardMaterial({
    color: 0x1a1e24,
    roughness: 0.52,
    metalness: 0.14,
  });
  const mouseButtonMat = new THREE.MeshStandardMaterial({
    color: 0x13161b,
    roughness: 0.42,
    metalness: 0.18,
  });
  const mouseChassisMat = new THREE.MeshStandardMaterial({
    color: 0x0d0f13,
    roughness: 0.58,
    metalness: 0.22,
  });
  const gripTextures = createMouseGripTextures(anisotropy);
  const mouseGripMat = new THREE.MeshStandardMaterial({
    map: gripTextures.map,
    bumpMap: gripTextures.bumpMap,
    bumpScale: 0.03,
    roughness: 0.84,
    metalness: 0.04,
  });

  // 1. Beveled asymmetric lower chassis with flared left thumb-rest shelf
  const chassisShape = new THREE.Shape();
  chassisShape.moveTo(-2.15, -5.45);
  chassisShape.quadraticCurveTo(0, -5.82, 2.25, -5.32);
  chassisShape.bezierCurveTo(3.12, -3.5, 3.05, 1.4, 2.35, 4.4);
  chassisShape.quadraticCurveTo(0.8, 5.85, -0.8, 5.75);
  chassisShape.bezierCurveTo(-2.65, 5.35, -3.35, 3.25, -3.72, 1.1);
  chassisShape.bezierCurveTo(-3.92, -0.35, -3.55, -2.55, -2.15, -5.45);

  const lowerChassisGeo = new THREE.ExtrudeGeometry(chassisShape, {
    depth: 0.52,
    bevelEnabled: true,
    bevelThickness: 0.14,
    bevelSize: 0.14,
    bevelSegments: 4,
    curveSegments: 24,
  });
  lowerChassisGeo.rotateX(Math.PI / 2);
  lowerChassisGeo.translate(0, 0.66, 0);
  const lowerChassis = new THREE.Mesh(lowerChassisGeo, mouseChassisMat);
  lowerChassis.castShadow = true;
  lowerChassis.receiveShadow = true;
  mouseGroup.add(lowerChassis);

  // 2. Sculpted asymmetrical upper palm dome (pronated ergonomic crest + concave front button cradle)
  const mShellGeo = new THREE.SphereGeometry(1, 44, 30);
  const pmPos = mShellGeo.attributes.position;
  for (let i = 0; i < pmPos.count; i++) {
    const px = pmPos.getX(i);
    let py = pmPos.getY(i);
    const pz = pmPos.getZ(i);

    if (py < 0) {
      py = 0.04;
    } else {
      const zNorm = THREE.MathUtils.clamp((pz + 1) / 2, 0, 1); // 0 = front tip, 1 = heel
      // High ergonomic hump peaking near zNorm ~ 0.62, sloping steeply into front paddles
      const arch = Math.sin(Math.pow(zNorm, 0.85) * Math.PI * 0.94);
      const smoothPy = Math.pow(Math.max(0, py), 0.7);
      // Natural right-handed pronation tilt (inner thumb ridge noticeably taller than right pinky edge)
      const pronation = 1.0 - px * 0.18;
      // Recess front top surface slightly so distinct L/R button paddles sit cleanly flush/proud
      const frontSaddle = pz < -0.22 ? Math.max(0.55, 1.0 - (-0.22 - pz) * 0.52) : 1.0;
      py = smoothPy * (0.3 + 0.7 * arch) * pronation * frontSaddle;
    }

    // Pronounced left thumb-rest flare curving cleanly into the lower shelf
    const thumbWing =
      px < -0.35 && py < 0.42 && pz > -0.65 && pz < 0.72
        ? 1.0 + (0.42 - py) * 0.62 * Math.sin(((pz + 0.65) / 1.37) * Math.PI)
        : 1.0;
    // Taper nose & heel organically
    const noseTaper = pz < -0.4 ? 1.0 - (-0.4 - pz) * 0.24 : 1.0;
    const heelTaper = pz > 0.5 ? 1.0 - (pz - 0.5) * 0.28 : 1.0;

    pmPos.setXYZ(
      i,
      px * 2.75 * noseTaper * heelTaper * thumbWing,
      py * 3.85,
      pz * 5.45,
    );
  }
  mShellGeo.computeVertexNormals();
  const palmShell = new THREE.Mesh(mShellGeo, mouseShellMat);
  palmShell.position.set(0, 0.46, 0.12);
  palmShell.castShadow = true;
  palmShell.receiveShadow = true;
  mouseGroup.add(palmShell);

  // 3. Textured elastomer thumb-rest wing & upper thumb saddle contour
  const thumbRestWing = new THREE.Mesh(
    new RoundedBoxGeometry(1.05, 0.48, 5.4, 4, 0.22),
    mouseGripMat,
  );
  thumbRestWing.position.set(-3.08, 0.62, 0.42);
  thumbRestWing.rotation.set(0.02, 0.08, -0.32);
  thumbRestWing.castShadow = true;
  mouseGroup.add(thumbRestWing);

  const thumbWallGrip = new THREE.Mesh(
    new RoundedBoxGeometry(0.45, 1.15, 5.1, 3, 0.2),
    mouseGripMat,
  );
  thumbWallGrip.position.set(-2.72, 1.24, 0.38);
  thumbWallGrip.rotation.set(0, 0.06, -0.22);
  mouseGroup.add(thumbWallGrip);

  // 4. Distinct separated Left & Right ergonomic mouse buttons with crisp finger grooves & center channel
  const buildClickPaddle = (side: -1 | 1) => {
    const paddleShape = new THREE.Shape();
    const w = 1.98;
    const l = 4.65;
    const r = 0.52;
    paddleShape.moveTo(-w / 2 + r, -l / 2);
    paddleShape.lineTo(w / 2 - r, -l / 2);
    paddleShape.quadraticCurveTo(w / 2, -l / 2, w / 2, -l / 2 + r);
    paddleShape.lineTo(w / 2, l / 2 - 0.35);
    paddleShape.quadraticCurveTo(w / 2, l / 2, w / 2 - 0.55, l / 2);
    paddleShape.lineTo(-w / 2 + 0.55, l / 2);
    paddleShape.quadraticCurveTo(-w / 2, l / 2, -w / 2, l / 2 - 0.35);
    paddleShape.lineTo(-w / 2, -l / 2 + r);
    paddleShape.quadraticCurveTo(-w / 2, -l / 2, -w / 2 + r, -l / 2);

    const pGeo = new THREE.ExtrudeGeometry(paddleShape, {
      depth: 0.34,
      bevelEnabled: true,
      bevelThickness: 0.12,
      bevelSize: 0.12,
      bevelSegments: 4,
      curveSegments: 16,
    });
    pGeo.rotateX(Math.PI / 2);
    // Subtle fingertip concavity down middle of paddle
    const pAttr = pGeo.attributes.position;
    for (let i = 0; i < pAttr.count; i++) {
      const px = pAttr.getX(i);
      const py = pAttr.getY(i);
      const pz = pAttr.getZ(i);
      if (py > -0.1) {
        const dish = Math.max(0, 1 - (px * px) / 0.85) * 0.12;
        const tipSlope = pz < 0 ? pz * 0.16 : -pz * 0.04;
        pAttr.setY(i, py - dish + tipSlope);
      }
    }
    pGeo.computeVertexNormals();

    const paddle = new THREE.Mesh(pGeo, mouseButtonMat);
    paddle.position.set(side * 1.24, side === -1 ? 2.86 : 2.68, -2.75);
    paddle.rotation.set(0.24, side * -0.03, side * -0.16);
    paddle.castShadow = true;
    paddle.receiveShadow = true;
    return paddle;
  };
  mouseGroup.add(buildClickPaddle(-1));
  mouseGroup.add(buildClickPaddle(1));

  // 5. Recessed center scroll well + machined satin-metal MagSpeed scroll wheel + SmartShift button
  const scrollWell = new THREE.Mesh(
    new RoundedBoxGeometry(0.84, 0.45, 2.55, 2, 0.12),
    mouseChassisMat,
  );
  scrollWell.position.set(0, 2.58, -2.65);
  mouseGroup.add(scrollWell);

  const magWheel = new THREE.Mesh(
    new THREE.CylinderGeometry(0.58, 0.58, 0.48, 28),
    darkGunmetalMat,
  );
  magWheel.rotation.z = Math.PI / 2;
  magWheel.position.set(0, 2.85, -2.92);
  magWheel.castShadow = true;
  mouseGroup.add(magWheel);

  [-0.14, 0, 0.14].forEach((wx) => {
    const wheelGroove = new THREE.Mesh(
      new THREE.TorusGeometry(0.59, 0.035, 8, 24),
      mouseChassisMat,
    );
    wheelGroove.rotation.y = Math.PI / 2;
    wheelGroove.position.set(wx, 2.85, -2.92);
    mouseGroup.add(wheelGroove);
  });

  const modeShiftBtn = new THREE.Mesh(
    new RoundedBoxGeometry(0.42, 0.2, 0.72, 2, 0.08),
    darkGunmetalMat,
  );
  modeShiftBtn.position.set(0, 3.24, -1.55);
  modeShiftBtn.rotation.x = 0.22;
  mouseGroup.add(modeShiftBtn);

  // 6. Signature MX Master horizontal dark-gunmetal thumb wheel & angled Back/Forward side buttons
  const thumbWheelMount = new THREE.Mesh(
    new RoundedBoxGeometry(0.45, 0.42, 1.35, 2, 0.1),
    mouseChassisMat,
  );
  thumbWheelMount.position.set(-2.46, 2.02, -0.82);
  thumbWheelMount.rotation.z = -0.3;
  mouseGroup.add(thumbWheelMount);

  const thumbWheel = new THREE.Mesh(
    new THREE.CylinderGeometry(0.56, 0.56, 0.34, 24),
    darkGunmetalMat,
  );
  thumbWheel.position.set(-2.58, 2.08, -0.82);
  thumbWheel.rotation.z = -0.32;
  thumbWheel.castShadow = true;
  mouseGroup.add(thumbWheel);

  [0.36, 1.48].forEach((bz) => {
    const thumbBtn = new THREE.Mesh(
      new RoundedBoxGeometry(0.28, 0.32, 0.96, 2, 0.1),
      mouseChassisMat,
    );
    thumbBtn.position.set(-2.74, 1.62, bz);
    thumbBtn.rotation.z = -0.26;
    mouseGroup.add(thumbBtn);

    const btnTrim = new THREE.Mesh(
      new RoundedBoxGeometry(0.3, 0.06, 0.76, 1, 0.02),
      darkGunmetalMat,
    );
    btnTrim.position.set(-2.78, 1.47, bz);
    btnTrim.rotation.z = -0.26;
    mouseGroup.add(btnTrim);
  });

  group.add(mouseGroup);

  // =========================================================================
  // 5. ANODIZED TITANIUM TABLET ON ARCHITECTURAL WISHBONE DOCK - "Resume & Docs"
  //    x=48.5, y=0, z=-14, rotY=-0.30 (Rotated inward toward developer)
  // =========================================================================
  const tabletGroup = new THREE.Group();
  tabletGroup.position.set(48.5, 0, -14);
  tabletGroup.rotation.y = -0.30;
  addContactShadow(tabletGroup, contactTex, 24, 16, 0.02, 0.38);

  const tabStandBaseGeo = new THREE.ExtrudeGeometry(
    createRoundedRectShape(12.8, 10.6, 3.2),
    {
      depth: 0.46,
      bevelEnabled: true,
      bevelThickness: 0.12,
      bevelSize: 0.14,
      bevelSegments: 4,
      curveSegments: 16,
    },
  );
  tabStandBaseGeo.rotateX(Math.PI / 2);
  tabStandBaseGeo.translate(0, 0.58, 0.3);
  const tabStandBase = new THREE.Mesh(tabStandBaseGeo, graphiteMat);
  tabStandBase.castShadow = true;
  tabStandBase.receiveShadow = true;
  tabletGroup.add(tabStandBase);

  // Sculptural twin wishbone brushed-aluminium struts rising into brass hinge
  [-1, 1].forEach((side) => {
    const strutCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(side * 3.4, 0.55, -2.5),
      new THREE.Vector3(side * 2.5, 4.1, -1.6),
      new THREE.Vector3(side * 1.9, 7.6, 0.45),
    ]);
    const strutGeo = new THREE.TubeGeometry(strutCurve, 22, 0.54, 14, false);
    const strutMesh = new THREE.Mesh(strutGeo, satinAlumMat);
    strutMesh.castShadow = true;
    tabletGroup.add(strutMesh);
  });

  // Champagne-brass hinge pin joining wishbone struts
  const tabHingePin = new THREE.Mesh(
    new THREE.CylinderGeometry(0.46, 0.46, 5.2, 22),
    champagneBrassMat,
  );
  tabHingePin.rotation.z = Math.PI / 2;
  tabHingePin.position.set(0, 7.6, 0.45);
  tabletGroup.add(tabHingePin);

  // Tablet cradle backplate & resting hooks
  const tabletTiltPivot = new THREE.Group();
  tabletTiltPivot.position.set(0, 9.5, 1.35);
  tabletTiltPivot.rotation.x = -Math.PI / 2 + 0.88;

  const cradlePad = new THREE.Mesh(
    new RoundedBoxGeometry(14.5, 9.2, 0.34, 3, 0.5),
    graphiteMat,
  );
  cradlePad.position.set(0, -1.0, -0.72);
  cradlePad.castShadow = true;
  tabletTiltPivot.add(cradlePad);

  [-4.2, 4.2].forEach((hx) => {
    const lipHook = new THREE.Mesh(
      new RoundedBoxGeometry(2.4, 0.85, 1.25, 2, 0.22),
      graphiteMat,
    );
    lipHook.position.set(hx, -8.35, -0.14);
    tabletTiltPivot.add(lipHook);
  });

  const tabSpec = SCREEN_SPECS.tablet;
  const tabOuterW = tabSpec.worldWidthCm + 1.8; // 25.48 cm (crisp slim matte bezel)
  const tabOuterH = tabSpec.worldHeightCm + 1.8; // 16.60 cm

  // Anodized Titanium (#4F5661) smoothly beveled tablet unibody (z in [-0.52, +0.14])
  const tabBodyGeo = new THREE.ExtrudeGeometry(
    createRoundedRectShape(tabOuterW - 0.2, tabOuterH - 0.2, 0.9),
    {
      depth: 0.42,
      bevelEnabled: true,
      bevelThickness: 0.12,
      bevelSize: 0.14,
      bevelSegments: 4,
      curveSegments: 16,
    },
  );
  tabBodyGeo.translate(0, 0, -0.4);
  const tabletChassis = new THREE.Mesh(tabBodyGeo, tabletTitaniumMat);
  tabletChassis.castShadow = true;
  tabletChassis.receiveShadow = true;
  tabletTiltPivot.add(tabletChassis);

  // Dark slim non-shiny matte bezel with cutout hole (z in [+0.14, +0.32])
  const tabBezelGeo = createBezelWithCutout({
    outerW: tabOuterW - 0.24,
    outerH: tabOuterH - 0.24,
    outerR: 0.84,
    innerW: tabSpec.worldWidthCm - 0.08,
    innerH: tabSpec.worldHeightCm - 0.08,
    innerR: tabSpec.cornerRadiusCm,
    depth: 0.14,
    bevel: 0.02,
  });
  tabBezelGeo.translate(0, 0, 0.16);
  const tabletBezel = new THREE.Mesh(tabBezelGeo, bezelFrameMat);
  tabletTiltPivot.add(tabletBezel);

  const tabletCam = new THREE.Mesh(
    new THREE.CylinderGeometry(0.14, 0.14, 0.06, 12),
    bezelFrameMat,
  );
  tabletCam.rotation.x = Math.PI / 2;
  tabletCam.position.set(0, tabOuterH / 2 - 0.48, 0.3);
  tabletTiltPivot.add(tabletCam);

  // Coplanar WebGL cutout + CSS3D anchor inside bezel recess (strictly ahead of +0.14 backplate)
  const tabletScreenPlane = new THREE.Mesh(
    new THREE.ShapeGeometry(
      createRoundedRectShape(tabSpec.worldWidthCm, tabSpec.worldHeightCm, tabSpec.cornerRadiusCm),
      16,
    ),
    screenCutoutMat,
  );
  tabletScreenPlane.position.z = 0.19;
  tabletTiltPivot.add(tabletScreenPlane);

  const tabletScreenAnchor = new THREE.Object3D();
  tabletScreenAnchor.position.set(0, 0, 0.19);
  tabletTiltPivot.add(tabletScreenAnchor);

  // Warm Ivory + Champagne Brass stylus magnetically resting on top rail
  const stylus = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.28, 12.6, 8, 14),
    warmIvoryMat,
  );
  stylus.rotation.z = Math.PI / 2;
  stylus.position.set(-0.3, tabOuterH / 2 + 0.34, 0.04);
  tabletTiltPivot.add(stylus);

  const stylusBand = new THREE.Mesh(
    new THREE.CylinderGeometry(0.295, 0.295, 0.45, 14),
    champagneBrassMat,
  );
  stylusBand.rotation.z = Math.PI / 2;
  stylusBand.position.set(5.4, tabOuterH / 2 + 0.34, 0.04);
  tabletTiltPivot.add(stylusBand);

  const stylusTip = new THREE.Mesh(
    new THREE.ConeGeometry(0.28, 0.85, 14),
    graphiteMat,
  );
  stylusTip.rotation.z = -Math.PI / 2;
  stylusTip.position.set(6.45, tabOuterH / 2 + 0.34, 0.04);
  tabletTiltPivot.add(stylusTip);

  tabletGroup.add(tabletTiltPivot);

  const tabletProxy = new THREE.Mesh(
    new THREE.BoxGeometry(26, 15, 14.5),
    new THREE.MeshBasicMaterial({ visible: false }),
  );
  tabletProxy.position.set(0, 7.2, 0);
  tabletGroup.add(tabletProxy);

  group.add(tabletGroup);
  interactives.push({
    id: 'tablet',
    kind: 'tablet',
    label: PORTFOLIO_DATA.hoverLabels.tablet,
    group: tabletGroup,
    hitProxies: [tabletProxy],
    getFocusInfo: () =>
      getAnchorFocusInfo(tabletScreenAnchor, tabOuterW, tabOuterH, 0.80, 0.0, -0.35),
  });

  // =========================================================================
  // 6. GRAPHITE SMARTPHONE ON SCULPTED CHAMPAGNE-BRASS CHARGING PEDESTAL - "Contact"
  //    x=51, y=0, z=14.5, rotY=-0.36
  // =========================================================================
  const phoneGroup = new THREE.Group();
  phoneGroup.position.set(58.5, 0, 15.5);
  phoneGroup.rotation.y = -0.34;
  addContactShadow(phoneGroup, contactTex, 10.8, 10.8, 0.02, 0.36);

  // Sculpted LatheGeometry stepped champagne-brass charging pedestal
  const pedProfile = [
    new THREE.Vector2(0, 0),
    new THREE.Vector2(3.95, 0),
    new THREE.Vector2(4.05, 0.22),
    new THREE.Vector2(3.75, 0.62),
    new THREE.Vector2(2.8, 0.85),
    new THREE.Vector2(2.2, 1.05),
    new THREE.Vector2(0, 1.05),
  ];
  const dockBase = new THREE.Mesh(
    new THREE.LatheGeometry(pedProfile, 36),
    champagneBrassMat,
  );
  dockBase.position.set(0, 0, 0.15);
  dockBase.castShadow = true;
  dockBase.receiveShadow = true;
  phoneGroup.add(dockBase);

  // Subtle graphite elastomer pad inset under pedestal
  const dockPad = new THREE.Mesh(
    new THREE.CylinderGeometry(3.8, 3.85, 0.1, 32),
    elastomerMat,
  );
  dockPad.position.set(0, 0.05, 0.15);
  phoneGroup.add(dockPad);

  // Warm Champagne-Amber charging indicator LED on front pedestal slope
  const chargeDot = new THREE.Mesh(
    new THREE.SphereGeometry(0.18, 12, 10),
    new THREE.MeshStandardMaterial({
      color: 0xf59e0b,
      emissive: new THREE.Color(0xd97706),
      emissiveIntensity: 1.5,
      roughness: 0.25,
    }),
  );
  chargeDot.position.set(0, 0.45, 3.92);
  phoneGroup.add(chargeDot);

  // Sweeping curved champagne-brass cantilevered pedestal neck
  const dockNeckCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0.95, -1.6),
    new THREE.Vector3(0, 3.9, -2.0),
    new THREE.Vector3(0, 7.6, -0.45),
  ]);
  const dockNeckGeo = new THREE.TubeGeometry(dockNeckCurve, 20, 0.7, 14, false);
  dockNeckGeo.scale(1.55, 1, 0.56);
  const dockNeck = new THREE.Mesh(dockNeckGeo, champagneBrassMat);
  dockNeck.castShadow = true;
  phoneGroup.add(dockNeck);

  const phoneTiltPivot = new THREE.Group();
  phoneTiltPivot.position.set(0, 8.6, 0.15);
  phoneTiltPivot.rotation.x = -0.4;

  // Front cradle lip supporting phone bottom edge
  const phoneRestLip = new THREE.Mesh(
    new RoundedBoxGeometry(4.2, 0.6, 1.0, 2, 0.2),
    champagneBrassMat,
  );
  phoneRestLip.position.set(0, -7.9, 0.08);
  phoneTiltPivot.add(phoneRestLip);

  const phoneSpec = SCREEN_SPECS.phone;
  const phoneOuterW = phoneSpec.worldWidthCm + 0.52; // 7.576 cm
  const phoneOuterH = phoneSpec.worldHeightCm + 0.52; // 15.2368 cm

  // Graphite slim rounded smartphone enclosure (z in [-0.50, +0.14])
  const phoneFrameGeo = new THREE.ExtrudeGeometry(
    createRoundedRectShape(phoneOuterW - 0.14, phoneOuterH - 0.14, 0.92),
    {
      depth: 0.44,
      bevelEnabled: true,
      bevelThickness: 0.1,
      bevelSize: 0.09,
      bevelSegments: 4,
      curveSegments: 16,
    },
  );
  phoneFrameGeo.translate(0, 0, -0.4);
  const phoneFrame = new THREE.Mesh(phoneFrameGeo, graphiteMat);
  phoneFrame.castShadow = true;
  phoneTiltPivot.add(phoneFrame);

  // Front glass bezel with cutout hole (z in [+0.14, +0.28])
  const phoneBezelGeo = createBezelWithCutout({
    outerW: phoneOuterW - 0.18,
    outerH: phoneOuterH - 0.18,
    outerR: 0.86,
    innerW: phoneSpec.worldWidthCm - 0.06,
    innerH: phoneSpec.worldHeightCm - 0.06,
    innerR: phoneSpec.cornerRadiusCm,
    depth: 0.1,
    bevel: 0.02,
  });
  phoneBezelGeo.translate(0, 0, 0.16);
  const phoneBezel = new THREE.Mesh(phoneBezelGeo, bezelFrameMat);
  phoneTiltPivot.add(phoneBezel);

  // Coplanar WebGL cutout + CSS3D anchor inside bezel recess (strictly ahead of +0.14 shell)
  const phoneScreenPlane = new THREE.Mesh(
    new THREE.ShapeGeometry(
      createRoundedRectShape(phoneSpec.worldWidthCm, phoneSpec.worldHeightCm, phoneSpec.cornerRadiusCm),
      16,
    ),
    screenCutoutMat,
  );
  phoneScreenPlane.position.z = 0.19;
  phoneTiltPivot.add(phoneScreenPlane);

  // Dynamic Island pill resting neatly over top cutout edge
  const phoneIsland = new THREE.Mesh(
    new RoundedBoxGeometry(1.48, 0.34, 0.06, 2, 0.14),
    bezelFrameMat,
  );
  phoneIsland.position.set(0, phoneSpec.worldHeightCm / 2 - 0.4, 0.27);
  phoneTiltPivot.add(phoneIsland);

  const phoneScreenAnchor = new THREE.Object3D();
  phoneScreenAnchor.position.set(0, 0, 0.19);
  phoneTiltPivot.add(phoneScreenAnchor);

  phoneGroup.add(phoneTiltPivot);

  const phoneProxy = new THREE.Mesh(
    new THREE.BoxGeometry(10.0, 17.5, 9.5),
    new THREE.MeshBasicMaterial({ visible: false }),
  );
  phoneProxy.position.set(0, 8.8, 0);
  phoneGroup.add(phoneProxy);

  group.add(phoneGroup);
  interactives.push({
    id: 'phone',
    kind: 'phone',
    label: PORTFOLIO_DATA.hoverLabels.phone,
    group: phoneGroup,
    hitProxies: [phoneProxy],
    getFocusInfo: () =>
      getAnchorFocusInfo(phoneScreenAnchor, phoneOuterW, phoneOuterH, 0.78, 0.0, -0.25),
  });

  // =========================================================================
  // 7. MATTE CHARCOAL ARCHITECTURAL WORKSTATION TOWER (Matches reference photo)
  //    x=77, y=0, z=-19, rotY=-0.18
  //    Soft chamfered matte-charcoal shell, glossy central front block,
  //    perforated lower intake revealing violet-to-amber glow, vertical front I/O,
  //    and raised beveled left side panel with square perforated grille & 4 screws.
  // =========================================================================
  const cpuGroup = new THREE.Group();
  cpuGroup.position.set(77, 0, -19);
  cpuGroup.rotation.y = -0.18;
  addContactShadow(cpuGroup, contactTex, 26, 42, 0.03, 0.44);

  const pcMatteBodyMat = new THREE.MeshStandardMaterial({
    color: 0x262a2e,
    roughness: 0.58,
    metalness: 0.2,
  });
  const pcBevelSatinMat = new THREE.MeshStandardMaterial({
    color: 0x2c3136,
    roughness: 0.48,
    metalness: 0.24,
  });
  const pcRecessDarkMat = new THREE.MeshStandardMaterial({
    color: 0x15181b,
    roughness: 0.74,
    metalness: 0.18,
  });
  const pcGlossyBlockMat = new THREE.MeshPhysicalMaterial({
    color: 0x181b20,
    roughness: 0.28,
    metalness: 0.12,
    clearcoat: 0.42,
    clearcoatRoughness: 0.22,
  });

  // Grounded low-profile rubberized chassis feet (h = 0.55 cm)
  (
    [
      [-7.2, -14.2],
      [7.2, -14.2],
      [-7.2, 14.2],
      [7.2, 14.2],
    ] as [number, number][]
  ).forEach(([fx, fz]) => {
    const foot = new THREE.Mesh(
      new THREE.CylinderGeometry(1.25, 1.1, 0.55, 18),
      elastomerMat,
    );
    foot.position.set(fx, 0.28, fz);
    foot.castShadow = true;
    cpuGroup.add(foot);
  });

  // Softly sculpted pebble-chamfered matte-charcoal enclosure shell (18.8 W x 39.2 H x 33.4 D)
  // Generous 1.85 cm rounded corners remove harsh straight boxy edges
  const mainBody = new THREE.Mesh(
    new RoundedBoxGeometry(18.8, 39.2, 33.4, 7, 1.85),
    pcMatteBodyMat,
  );
  mainBody.position.set(0, 20.15, -0.4);
  mainBody.castShadow = true;
  mainBody.receiveShadow = true;
  cpuGroup.add(mainBody);

  // Smooth rounded top recessed deck pad
  const topInsetPanel = new THREE.Mesh(
    new RoundedBoxGeometry(14.8, 0.26, 28.6, 4, 0.95),
    pcBevelSatinMat,
  );
  topInsetPanel.position.set(0, 39.68, -0.8);
  cpuGroup.add(topInsetPanel);

  // -------------------------------------------------------------------------
  // Left Side Panel: Softly pillowed expansion bulge + square vent grille + screws
  // -------------------------------------------------------------------------
  const bulgeShape = createRoundedRectShape(26.0, 30.2, 2.6);
  const bulgeGeo = new THREE.ExtrudeGeometry(bulgeShape, {
    depth: 0.42,
    bevelEnabled: true,
    bevelThickness: 0.72,
    bevelSize: 0.75,
    bevelSegments: 6,
    curveSegments: 20,
  });
  bulgeGeo.center();

  const sidePanelBulge = new THREE.Mesh(bulgeGeo, pcBevelSatinMat);
  sidePanelBulge.rotation.y = -Math.PI / 2;
  sidePanelBulge.position.set(-9.28, 20.2, -0.8);
  sidePanelBulge.castShadow = true;
  sidePanelBulge.receiveShadow = true;
  cpuGroup.add(sidePanelBulge);

  // Centered recessed dark cavity behind the square side vent grille (outer face of bulge is at x = -10.21)
  const sideVentBacking = new THREE.Mesh(
    new RoundedBoxGeometry(0.14, 13.6, 13.6, 3, 0.72),
    pcRecessDarkMat,
  );
  sideVentBacking.position.set(-10.18, 21.6, -0.2);
  cpuGroup.add(sideVentBacking);

  // Square perforated ventilation grille on the raised left panel
  const sideMeshTex = createPcVentMeshTextures(anisotropy, 3.6, 3.6);
  const sideMeshMat = new THREE.MeshStandardMaterial({
    map: sideMeshTex.map,
    alphaMap: sideMeshTex.alphaMap,
    bumpMap: sideMeshTex.bumpMap,
    bumpScale: 0.08,
    alphaTest: 0.35,
    roughness: 0.46,
    metalness: 0.45,
  });
  const sideVentMesh = new THREE.Mesh(new THREE.PlaneGeometry(13.0, 13.0), sideMeshMat);
  sideVentMesh.rotation.y = -Math.PI / 2;
  sideVentMesh.position.set(-10.28, 21.6, -0.2);
  cpuGroup.add(sideVentMesh);

  // 4 subtle machined corner mounting screws on the square ventilation grille
  (
    [
      [5.85, 5.85],
      [-5.85, 5.85],
      [5.85, -5.85],
      [-5.85, -5.85],
    ] as [number, number][]
  ).forEach(([dy, dz]) => {
    const screw = new THREE.Mesh(
      new THREE.CylinderGeometry(0.24, 0.24, 0.16, 12),
      satinAlumMat,
    );
    screw.rotation.z = Math.PI / 2;
    screw.position.set(-10.34, 21.6 + dy, -0.2 + dz);
    cpuGroup.add(screw);
  });

  // Clean subtle system specs plate integrated cleanly below the square grille on the raised panel
  const cpuBottomSpecsTex = createCpuFrontBottomSpecsTexture(anisotropy);
  const cpuBottomSpecsMat = new THREE.MeshStandardMaterial({
    map: cpuBottomSpecsTex,
    roughness: 0.65,
    metalness: 0.08,
  });
  const cpuSpecsPrintPlane = new THREE.Mesh(
    new THREE.PlaneGeometry(9.6, 5.2),
    cpuBottomSpecsMat,
  );
  cpuSpecsPrintPlane.rotation.y = -Math.PI / 2;
  cpuSpecsPrintPlane.position.set(-10.27, 10.6, 1.2);
  cpuGroup.add(cpuSpecsPrintPlane);

  // -------------------------------------------------------------------------
  // Front Fascia: Smooth curved wings framing central satin + glowing mesh channel
  // -------------------------------------------------------------------------
  // Back recessed channel core spanning the central front bay (x = -3.4 .. +2.2)
  const frontChannelBack = new THREE.Mesh(
    new RoundedBoxGeometry(6.8, 36.8, 1.4, 4, 0.45),
    pcRecessDarkMat,
  );
  frontChannelBack.position.set(-0.6, 20.2, 16.0);
  cpuGroup.add(frontChannelBack);

  // Smoothly curved left front wing
  const leftWingShape = new THREE.Shape();
  leftWingShape.moveTo(0.4, 0);
  leftWingShape.lineTo(5.2, 0);
  leftWingShape.quadraticCurveTo(6.1, 0.4, 6.25, 1.45);
  leftWingShape.quadraticCurveTo(6.0, 2.45, 4.9, 2.65);
  leftWingShape.lineTo(0.85, 2.5);
  leftWingShape.quadraticCurveTo(0.05, 2.35, 0.05, 1.4);
  leftWingShape.quadraticCurveTo(0.05, 0.2, 0.4, 0);

  const leftWingGeo = new THREE.ExtrudeGeometry(leftWingShape, {
    depth: 36.0,
    bevelEnabled: true,
    bevelThickness: 0.72,
    bevelSize: 0.62,
    bevelSegments: 6,
    curveSegments: 16,
  });
  leftWingGeo.rotateX(-Math.PI / 2);
  const leftFrontWing = new THREE.Mesh(leftWingGeo, pcMatteBodyMat);
  leftFrontWing.position.set(-9.05, 2.1, 15.6);
  leftFrontWing.castShadow = true;
  leftFrontWing.receiveShadow = true;
  cpuGroup.add(leftFrontWing);

  // Smoothly curved right front wing (housing tactile vertical front I/O column)
  const rightWingShape = new THREE.Shape();
  rightWingShape.moveTo(0.25, 0);
  rightWingShape.lineTo(5.9, 0);
  rightWingShape.quadraticCurveTo(6.5, 0.35, 6.5, 1.35);
  rightWingShape.quadraticCurveTo(6.45, 2.55, 5.65, 2.68);
  rightWingShape.lineTo(0.95, 2.68);
  rightWingShape.quadraticCurveTo(-0.15, 2.35, -0.25, 1.35);
  rightWingShape.quadraticCurveTo(-0.1, 0.25, 0.25, 0);

  const rightWingGeo = new THREE.ExtrudeGeometry(rightWingShape, {
    depth: 36.0,
    bevelEnabled: true,
    bevelThickness: 0.72,
    bevelSize: 0.62,
    bevelSegments: 6,
    curveSegments: 16,
  });
  rightWingGeo.rotateX(-Math.PI / 2);
  const rightFrontWing = new THREE.Mesh(rightWingGeo, pcMatteBodyMat);
  rightFrontWing.position.set(2.55, 2.1, 15.6);
  rightFrontWing.castShadow = true;
  rightFrontWing.receiveShadow = true;
  cpuGroup.add(rightFrontWing);

  // Soft curved bottom chin trim bridging front wings above feet
  const frontChin = new THREE.Mesh(
    new RoundedBoxGeometry(16.8, 1.4, 2.2, 5, 0.62),
    pcMatteBodyMat,
  );
  frontChin.position.set(0, 1.22, 16.75);
  frontChin.castShadow = true;
  cpuGroup.add(frontChin);

  // Upper central smoothly rounded satin block (y = 20.6 .. 37.8)
  const frontGlossyBlock = new THREE.Mesh(
    new RoundedBoxGeometry(5.1, 17.0, 2.45, 6, 1.05),
    pcGlossyBlockMat,
  );
  frontGlossyBlock.position.set(-0.55, 29.1, 17.25);
  frontGlossyBlock.castShadow = true;
  cpuGroup.add(frontGlossyBlock);

  // Brushed anodized CORSAIR hardware brand plate on front fascia & side panel
  const cpuBrandTex = createCpuBrandPlateTexture(anisotropy);
  const cpuBrandMat = new THREE.MeshStandardMaterial({
    map: cpuBrandTex,
    roughness: 0.34,
    metalness: 0.48,
  });
  const frontBrandPlate = new THREE.Mesh(new THREE.PlaneGeometry(4.1, 1.15), cpuBrandMat);
  frontBrandPlate.position.set(-0.55, 34.4, 18.49);
  cpuGroup.add(frontBrandPlate);

  const sideBrandPlate = new THREE.Mesh(new THREE.PlaneGeometry(6.8, 1.9), cpuBrandMat);
  sideBrandPlate.rotation.y = -Math.PI / 2;
  sideBrandPlate.position.set(-10.27, 30.8, -0.2);
  cpuGroup.add(sideBrandPlate);

  // Lower central recessed intake mesh (y = 2.6 .. 20.2) revealing violet-to-amber gradient glow
  const violetAmberTex = createCpuRgbStripTexture(anisotropy);
  const pcLedStripMat = new THREE.MeshStandardMaterial({
    map: violetAmberTex,
    emissiveMap: violetAmberTex,
    emissive: new THREE.Color(0xffffff),
    emissiveIntensity: 1.15,
    roughness: 0.3,
  });
  const pcAmberEdgeMat = new THREE.MeshStandardMaterial({
    color: 0xf59e0b,
    emissive: new THREE.Color(0xea580c),
    emissiveIntensity: 1.25,
    roughness: 0.25,
  });
  const pcAccentMaterials = [pcLedStripMat, pcAmberEdgeMat];

  // Recessed internal gradient glow plate positioned tightly behind the perforated intake mesh
  const frontGlowBacking = new THREE.Mesh(
    new THREE.PlaneGeometry(5.2, 17.5),
    pcLedStripMat,
  );
  frontGlowBacking.position.set(-0.55, 11.4, 16.84);
  cpuGroup.add(frontGlowBacking);

  // Subtle glowing amber/orange inner right cheek strip matching the reference highlight
  const frontRightInnerGlow = new THREE.Mesh(
    new THREE.PlaneGeometry(0.95, 17.5),
    pcAmberEdgeMat,
  );
  frontRightInnerGlow.rotation.y = -Math.PI / 2;
  frontRightInnerGlow.position.set(2.05, 11.4, 17.18);
  cpuGroup.add(frontRightInnerGlow);

  // Perforated dark steel intake mesh overlay
  const frontMeshTex = createPcVentMeshTextures(anisotropy, 3.0, 6.4);
  const frontMeshMat = new THREE.MeshStandardMaterial({
    map: frontMeshTex.map,
    alphaMap: frontMeshTex.alphaMap,
    bumpMap: frontMeshTex.bumpMap,
    bumpScale: 0.06,
    alphaTest: 0.35,
    roughness: 0.44,
    metalness: 0.38,
  });
  const frontIntakeMesh = new THREE.Mesh(new THREE.PlaneGeometry(5.25, 17.6), frontMeshMat);
  frontIntakeMesh.position.set(-0.55, 11.4, 17.12);
  cpuGroup.add(frontIntakeMesh);

  // Soft violet-amber internal PointLight illuminating the recessed front intake edges
  const pcChamberLight = new THREE.PointLight(0xc084fc, 38, 28, 1.7);
  pcChamberLight.position.set(-0.5, 11.8, 19.6);
  cpuGroup.add(pcChamberLight);

  // -------------------------------------------------------------------------
  // Right Front Bezel Vertical I/O Column (x = 5.95, z = 18.85)
  // -------------------------------------------------------------------------
  const ioX = 5.95;
  const ioZ = 18.88;

  // Tactile circular power button with recessed collar near top right
  const powerCollar = new THREE.Mesh(
    new THREE.CylinderGeometry(0.84, 0.88, 0.16, 24),
    pcBevelSatinMat,
  );
  powerCollar.rotation.x = Math.PI / 2;
  powerCollar.position.set(ioX, 34.8, ioZ - 0.02);
  cpuGroup.add(powerCollar);

  const powerBtn = new THREE.Mesh(
    new THREE.CylinderGeometry(0.68, 0.68, 0.22, 24),
    pcMatteBodyMat,
  );
  powerBtn.rotation.x = Math.PI / 2;
  powerBtn.position.set(ioX, 34.8, ioZ + 0.03);
  cpuGroup.add(powerBtn);

  // Small reset pinhole & subtle status LED dot below power button
  const resetDot = new THREE.Mesh(
    new THREE.CylinderGeometry(0.22, 0.22, 0.18, 14),
    pcRecessDarkMat,
  );
  resetDot.rotation.x = Math.PI / 2;
  resetDot.position.set(ioX, 32.8, ioZ + 0.01);
  cpuGroup.add(resetDot);

  const statusLed = new THREE.Mesh(
    new THREE.CylinderGeometry(0.11, 0.11, 0.18, 12),
    pcAmberEdgeMat,
  );
  statusLed.rotation.x = Math.PI / 2;
  statusLed.position.set(ioX - 0.65, 32.8, ioZ + 0.02);
  cpuGroup.add(statusLed);

  // Vertical USB ports & 3.5mm audio jacks down the right I/O bezel
  const usbSleeveMat = new THREE.MeshStandardMaterial({
    color: 0xd6dadf,
    roughness: 0.28,
    metalness: 0.85,
  });
  const usbInsideMat = new THREE.MeshStandardMaterial({ color: 0x0c1012, roughness: 0.75 });
  const usb3BlueMat = new THREE.MeshStandardMaterial({ color: 0x2563eb, roughness: 0.42 });

  // Vertical USB-A port 1 (with brushed-metal pendrive plugged in)
  const usbTopFrame = new THREE.Mesh(new THREE.BoxGeometry(0.56, 1.38, 0.16), usbSleeveMat);
  usbTopFrame.position.set(ioX, 30.2, ioZ);
  cpuGroup.add(usbTopFrame);

  const usbTopVoid = new THREE.Mesh(new THREE.BoxGeometry(0.38, 1.18, 0.19), usbInsideMat);
  usbTopVoid.position.set(ioX, 30.2, ioZ + 0.02);
  cpuGroup.add(usbTopVoid);

  const pendriveBody = new THREE.Mesh(
    new RoundedBoxGeometry(0.52, 1.14, 1.85, 2, 0.14),
    satinAlumMat,
  );
  pendriveBody.position.set(ioX, 30.2, ioZ + 0.92);
  pendriveBody.castShadow = true;
  cpuGroup.add(pendriveBody);

  const pendriveCapRing = new THREE.Mesh(
    new THREE.BoxGeometry(0.54, 1.16, 0.22),
    champagneBrassMat,
  );
  pendriveCapRing.position.set(ioX, 30.2, ioZ + 1.65);
  cpuGroup.add(pendriveCapRing);

  // Vertical Headphone & Mic 3.5mm jacks
  [27.9, 26.5].forEach((jy) => {
    const jackRim = new THREE.Mesh(
      new THREE.CylinderGeometry(0.24, 0.24, 0.16, 16),
      usbSleeveMat,
    );
    jackRim.rotation.x = Math.PI / 2;
    jackRim.position.set(ioX, jy, ioZ);
    cpuGroup.add(jackRim);

    const jackHole = new THREE.Mesh(
      new THREE.CylinderGeometry(0.14, 0.14, 0.2, 14),
      usbInsideMat,
    );
    jackHole.rotation.x = Math.PI / 2;
    jackHole.position.set(ioX, jy, ioZ + 0.02);
    cpuGroup.add(jackHole);
  });

  // Vertical USB 2.0 + blue USB 3.0 lower ports
  [
    { y: 24.4, isBlue: false },
    { y: 22.0, isBlue: true },
  ].forEach(({ y, isBlue }) => {
    const slotFrame = new THREE.Mesh(new THREE.BoxGeometry(0.56, 1.38, 0.16), usbSleeveMat);
    slotFrame.position.set(ioX, y, ioZ);
    cpuGroup.add(slotFrame);

    const slotVoid = new THREE.Mesh(new THREE.BoxGeometry(0.38, 1.18, 0.19), usbInsideMat);
    slotVoid.position.set(ioX, y, ioZ + 0.02);
    cpuGroup.add(slotVoid);

    const slotTongue = new THREE.Mesh(
      new THREE.BoxGeometry(0.13, 0.98, 0.16),
      isBlue ? usb3BlueMat : pcMatteBodyMat,
    );
    slotTongue.position.set(ioX + 0.06, y, ioZ + 0.03);
    cpuGroup.add(slotTongue);
  });

  const cpuProxy = new THREE.Mesh(
    new THREE.BoxGeometry(20.5, 41, 35.5),
    new THREE.MeshBasicMaterial({ visible: false }),
  );
  cpuProxy.position.set(0, 20.5, 0);
  cpuGroup.add(cpuProxy);

  const cpuFocusAnchor = new THREE.Object3D();
  cpuFocusAnchor.position.set(-1.2, 20.1, 3.8);
  cpuGroup.add(cpuFocusAnchor);

  group.add(cpuGroup);

  interactives.push({
    id: 'cpu',
    kind: 'cpu',
    label: PORTFOLIO_DATA.hoverLabels.cpu,
    group: cpuGroup,
    hitProxies: [cpuProxy],
    getFocusInfo: () => ({
      ...getAnchorFocusInfo(cpuFocusAnchor, 31.0, 44.0, 0.73, 0.14, -0.1),
      azimuthOffsetRad: -0.44,
    }),
  });

  // =========================================================================
  // 8. STRUCTURED POWER & DISPLAY CABLING (Keyboard & Mouse stay 100% wireless!)
  //    - Clean matte switchboard strip behind Monitor stand (x=2.5, z=-39.5)
  //    - Clean Laptop power adapter brick (x=-60.5, z=-32.5, rotY=0.25)
  //    - Tidy rear trunk cables connecting Laptop <-> Adapter <-> Switchboard,
  //      Monitor <-> Switchboard, Monitor <-> PC Tower, and PC Tower <-> Switchboard
  // =========================================================================
  const cablingGroup = new THREE.Group();
  const cableMat = new THREE.MeshStandardMaterial({
    color: 0x1a1e24,
    roughness: 0.72,
    metalness: 0.08,
  });
  const cableSleeveMat = new THREE.MeshStandardMaterial({
    color: 0x262c34,
    roughness: 0.64,
    metalness: 0.16,
  });
  const plugBodyMat = new THREE.MeshStandardMaterial({
    color: 0x2b313a,
    roughness: 0.56,
    metalness: 0.18,
  });

  const addTidyCable = (points: THREE.Vector3[], radius = 0.19, mat = cableMat) => {
    const curve = new THREE.CatmullRomCurve3(points, false, 'catmullrom', 0.25);
    const tube = new THREE.Mesh(
      new THREE.TubeGeometry(curve, Math.max(24, points.length * 8), radius, 10, false),
      mat,
    );
    tube.castShadow = true;
    tube.receiveShadow = true;
    cablingGroup.add(tube);
  };

  // 8a. Behind-Monitor Matte Surge-Protector Switchboard (x=2.5, z=-39.5)
  const switchboardGroup = new THREE.Group();
  switchboardGroup.position.set(2.5, 0, -39.5);
  addContactShadow(switchboardGroup, contactTex, 21.5, 7.2, 0.02, 0.34);

  const sbBody = new THREE.Mesh(
    new RoundedBoxGeometry(19.2, 2.2, 5.2, 4, 0.55),
    cableSleeveMat,
  );
  sbBody.position.y = 1.15;
  sbBody.castShadow = true;
  sbBody.receiveShadow = true;
  switchboardGroup.add(sbBody);

  // Subtle top recessed well + 4 AC outlet blocks + power rocker switch
  const sbWell = new THREE.Mesh(
    new RoundedBoxGeometry(15.2, 0.16, 3.2, 2, 0.18),
    pcRecessDarkMat,
  );
  sbWell.position.set(-1.1, 2.22, 0);
  switchboardGroup.add(sbWell);

  const outletXs = [-6.2, -2.5, 1.2, 4.9];
  outletXs.forEach((ox) => {
    const outletRecess = new THREE.Mesh(
      new RoundedBoxGeometry(2.3, 0.24, 2.3, 2, 0.16),
      plugBodyMat,
    );
    outletRecess.position.set(ox, 2.28, 0);
    switchboardGroup.add(outletRecess);

    const plugCap = new THREE.Mesh(
      new RoundedBoxGeometry(1.75, 0.95, 1.75, 2, 0.26),
      cableMat,
    );
    plugCap.position.set(ox, 2.75, 0);
    plugCap.castShadow = true;
    switchboardGroup.add(plugCap);
  });

  const sbSwitch = new THREE.Mesh(
    new RoundedBoxGeometry(1.5, 0.42, 1.8, 2, 0.16),
    terracottaKeyMat,
  );
  sbSwitch.position.set(7.8, 2.34, 0);
  sbSwitch.rotation.z = -0.14;
  switchboardGroup.add(sbSwitch);

  const sbLed = new THREE.Mesh(
    new THREE.SphereGeometry(0.18, 10, 10),
    new THREE.MeshStandardMaterial({
      color: 0x34d399,
      emissive: new THREE.Color(0x10b981),
      emissiveIntensity: 1.4,
      roughness: 0.3,
    }),
  );
  sbLed.position.set(7.8, 2.32, 1.5);
  switchboardGroup.add(sbLed);

  cablingGroup.add(switchboardGroup);

  // Switchboard main AC drop cord running cleanly off rear edge of desk
  addTidyCable([
    new THREE.Vector3(12.0, 1.15, -39.5),
    new THREE.Vector3(14.5, 0.45, -42.5),
    new THREE.Vector3(15.2, 0.22, -45.2),
    new THREE.Vector3(15.6, -12.0, -46.8),
  ], 0.23, cableMat);

  // 8b. Clean Laptop Power Adapter Brick (x=-60.5, z=-32.5, rotY=0.25)
  const adapterGroup = new THREE.Group();
  adapterGroup.position.set(-60.5, 0, -32.5);
  adapterGroup.rotation.y = 0.25;
  addContactShadow(adapterGroup, contactTex, 9.2, 5.8, 0.02, 0.34);

  const adapterBrick = new THREE.Mesh(
    new RoundedBoxGeometry(7.0, 2.0, 3.6, 5, 0.56),
    cableSleeveMat,
  );
  adapterBrick.position.y = 1.02;
  adapterBrick.castShadow = true;
  adapterBrick.receiveShadow = true;
  adapterGroup.add(adapterBrick);

  const adapterSeam = new THREE.Mesh(
    new RoundedBoxGeometry(7.04, 0.1, 3.64, 2, 0.04),
    pcRecessDarkMat,
  );
  adapterSeam.position.y = 1.02;
  adapterGroup.add(adapterSeam);

  const adapterLed = new THREE.Mesh(
    new THREE.SphereGeometry(0.14, 10, 10),
    new THREE.MeshStandardMaterial({
      color: 0xfbbf24,
      emissive: new THREE.Color(0xf59e0b),
      emissiveIntensity: 1.3,
      roughness: 0.3,
    }),
  );
  adapterLed.position.set(2.4, 2.03, 0.9);
  adapterGroup.add(adapterLed);

  // Strain-relief grommets on left & right ends of adapter
  [-3.65, 3.65].forEach((ax) => {
    const collar = new THREE.Mesh(
      new THREE.CylinderGeometry(0.3, 0.36, 0.85, 12),
      cableMat,
    );
    collar.rotation.z = Math.PI / 2;
    collar.position.set(ax, 1.0, 0);
    adapterGroup.add(collar);
  });
  cablingGroup.add(adapterGroup);

  // Compute exact world positions of laptop MagSafe port & PC Tower rear ports
  laptopGroup.updateMatrixWorld(true);
  lapBodyPivot.updateMatrixWorld(true);
  adapterGroup.updateMatrixWorld(true);
  cpuGroup.updateMatrixWorld(true);

  const laptopPortWorld = lapBodyPivot.localToWorld(new THREE.Vector3(-16.65, 0.52, -7.2));
  const adapterDcOutWorld = adapterGroup.localToWorld(new THREE.Vector3(-3.9, 0.95, 0));
  const adapterAcInWorld = adapterGroup.localToWorld(new THREE.Vector3(3.9, 0.95, 0));
  const cpuDisplayPortWorld = cpuGroup.localToWorld(new THREE.Vector3(-1.4, 11.2, -17.0));
  const cpuPsuPortWorld = cpuGroup.localToWorld(new THREE.Vector3(0.8, 5.2, -17.0));

  // Laptop MagSafe plug collar seated neatly in Laptop side charging port
  const laptopDcPlug = new THREE.Mesh(
    new RoundedBoxGeometry(0.85, 0.42, 0.95, 2, 0.14),
    satinAlumMat,
  );
  laptopDcPlug.position.copy(laptopPortWorld);
  laptopDcPlug.rotation.y = 0.36;
  cablingGroup.add(laptopDcPlug);

  // Cable 1: Laptop DC Port -> Power Adapter Brick
  addTidyCable([
    laptopPortWorld.clone(),
    laptopPortWorld.clone().add(new THREE.Vector3(-3.2, -0.4, -1.5)),
    new THREE.Vector3(-66.5, 0.25, -24.5),
    new THREE.Vector3(-66.2, 0.22, -29.8),
    adapterDcOutWorld.clone(),
  ], 0.16, cableMat);

  // Cable 2: Laptop Power Adapter Brick -> Switchboard Outlet 1 (via clean rear corridor)
  addTidyCable([
    adapterAcInWorld.clone(),
    new THREE.Vector3(-53.5, 0.24, -36.5),
    new THREE.Vector3(-38.0, 0.22, -39.2),
    new THREE.Vector3(-16.0, 0.22, -39.5),
    new THREE.Vector3(-3.7, 2.75, -39.5),
  ], 0.19, cableMat);

  // Cable 3: Monitor Power -> Switchboard Outlet 2
  addTidyCable([
    new THREE.Vector3(2.5, 2.6, -29.8),
    new THREE.Vector3(1.2, 0.3, -34.2),
    new THREE.Vector3(0.0, 0.35, -37.6),
    new THREE.Vector3(0.0, 2.85, -39.5),
  ], 0.19, cableMat);

  // Cable 4: Monitor <-> PC Tower DisplayPort Cable (cleanly clipped along rear channel)
  addTidyCable([
    new THREE.Vector3(4.2, 3.4, -29.6),
    new THREE.Vector3(6.8, 0.32, -35.8),
    new THREE.Vector3(18.0, 0.22, -37.2),
    new THREE.Vector3(36.0, 0.22, -37.2),
    new THREE.Vector3(54.0, 0.22, -37.2),
    new THREE.Vector3(67.5, 2.2, -36.4),
    cpuDisplayPortWorld.clone(),
  ], 0.2, cableSleeveMat);

  // Cable 5: PC Tower PSU Power -> Switchboard Outlet 4 (clean rear corridor)
  addTidyCable([
    cpuPsuPortWorld.clone(),
    new THREE.Vector3(68.5, 0.55, -38.8),
    new THREE.Vector3(54.0, 0.22, -40.2),
    new THREE.Vector3(32.0, 0.22, -40.2),
    new THREE.Vector3(13.0, 0.35, -40.0),
    new THREE.Vector3(7.4, 2.85, -39.5),
  ], 0.21, cableMat);

  // Minimalist matte desk cable-organizer clips pinning rear trunk cables cleanly
  [18.0, 36.0, 54.0].forEach((cx) => {
    const clip = new THREE.Mesh(
      new RoundedBoxGeometry(2.0, 0.56, 4.2, 2, 0.18),
      plugBodyMat,
    );
    clip.position.set(cx, 0.28, -38.7);
    clip.castShadow = true;
    cablingGroup.add(clip);
  });

  group.add(cablingGroup);

  return {
    group,
    interactives,
    monitorGroup,
    laptopGroup,
    tabletGroup,
    phoneGroup,
    kbGroup,
    mouseGroup,
    cpuGroup,
    cablingGroup,
    monitorScreenAnchor,
    laptopScreenAnchor,
    tabletScreenAnchor,
    phoneScreenAnchor,
    pcLedStripMat,
    pcAccentMaterials,
    pcChamberLight,
    monBiasGlowMat,
    monBiasLight,
    kbUnderGlowMat,
  };
}
