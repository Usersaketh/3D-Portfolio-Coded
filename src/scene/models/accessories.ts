import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { PORTFOLIO_DATA } from '../../data/portfolio';
import type { ObjectBoundsInfo } from '../cameraMath';
import {
  createCactusSandTextures,
  createCactusSkinTexture,
  createContactShadowTexture,
  createCorkBoardTextures,
  createLampBeamTexture,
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
  lampBeamMat: THREE.MeshBasicMaterial;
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
  // 1. ARCHITECTURAL SPRING-BALANCED SWING-ARM DESK LAMP - Theme Controller
  //    x=-81, y=0, z=-6 (Head positioned ABOVE monitor height, aimed toward keyboard & notebook)
  // =========================================================================
  const lampGroup = new THREE.Group();
  lampGroup.position.set(-81, 0, -6);
  addContactShadow(lampGroup, contactTex, 14.5, 14.5, 0.03, 0.42);

  const lampBlackMat = new THREE.MeshStandardMaterial({
    color: 0x24292c,
    roughness: 0.42,
    metalness: 0.28,
  });
  const lampChromeMat = new THREE.MeshStandardMaterial({
    color: 0xdce1e7,
    roughness: 0.22,
    metalness: 0.88,
  });
  const lampCordMat = new THREE.MeshStandardMaterial({
    color: 0x181b1e,
    roughness: 0.68,
    metalness: 0.08,
  });

  // Heavy smooth flat-topped circular matte charcoal base (r=5.4, h=1.85)
  const baseProfile = [
    new THREE.Vector2(0, 0),
    new THREE.Vector2(5.45, 0),
    new THREE.Vector2(5.45, 1.55),
    new THREE.Vector2(5.22, 1.85),
    new THREE.Vector2(0, 1.85),
  ];
  const lampBaseMesh = new THREE.Mesh(
    new THREE.LatheGeometry(baseProfile, 44),
    lampBlackMat,
  );
  lampBaseMesh.castShadow = true;
  lampBaseMesh.receiveShadow = true;
  lampGroup.add(lampBaseMesh);

  // Polished chrome tapered stem mounted toward rear-left of circular base + thumb-screw knob
  const stemBasePos = new THREE.Vector3(-2.1, 1.82, -1.2);
  const lampChromeStem = new THREE.Mesh(
    new THREE.CylinderGeometry(0.76, 1.18, 2.75, 24),
    lampChromeMat,
  );
  lampChromeStem.position.set(stemBasePos.x, stemBasePos.y + 1.35, stemBasePos.z);
  lampChromeStem.castShadow = true;
  lampGroup.add(lampChromeStem);

  const thumbScrewPost = new THREE.Mesh(
    new THREE.CylinderGeometry(0.22, 0.22, 0.9, 14),
    lampChromeMat,
  );
  thumbScrewPost.rotation.z = Math.PI / 2;
  thumbScrewPost.position.set(stemBasePos.x + 1.05, stemBasePos.y + 1.75, stemBasePos.z);
  lampGroup.add(thumbScrewPost);

  const thumbScrewKnob = new THREE.Mesh(
    new THREE.CylinderGeometry(0.46, 0.46, 0.44, 18),
    lampBlackMat,
  );
  thumbScrewKnob.rotation.z = Math.PI / 2;
  thumbScrewKnob.position.set(stemBasePos.x + 1.55, stemBasePos.y + 1.75, stemBasePos.z);
  lampGroup.add(thumbScrewKnob);

  // Tactile base power button on front-right of base
  const lampSwitchRing = new THREE.Mesh(
    new THREE.CylinderGeometry(0.68, 0.76, 0.22, 22),
    lampChromeMat,
  );
  lampSwitchRing.position.set(2.1, 1.9, 2.0);
  lampGroup.add(lampSwitchRing);

  const lampSwitchCap = new THREE.Mesh(
    new THREE.CylinderGeometry(0.48, 0.48, 0.34, 22),
    new THREE.MeshStandardMaterial({ color: 0xc96f4d, roughness: 0.32, metalness: 0.16 }),
  );
  lampSwitchCap.position.set(2.1, 2.2, 2.0);
  lampGroup.add(lampSwitchCap);

  // Helper to orient a cylindrical rod cleanly between two local 3D points
  const addArticulatedStrut = (
    p1: THREE.Vector3,
    p2: THREE.Vector3,
    radius: number,
    mat: THREE.Material,
  ) => {
    const dir = new THREE.Vector3().subVectors(p2, p1);
    const len = dir.length();
    const mid = new THREE.Vector3().addVectors(p1, p2).multiplyScalar(0.5);
    const mesh = new THREE.Mesh(
      new THREE.CylinderGeometry(radius, radius, len, 14),
      mat,
    );
    mesh.position.copy(mid);
    mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
    mesh.castShadow = true;
    lampGroup.add(mesh);
    return mesh;
  };

  // Helper to build realistic helical coil tension springs along the articulated arms
  const addHelicalSpring = (
    pStart: THREE.Vector3,
    pEnd: THREE.Vector3,
    coilRadius: number,
    turns: number,
  ) => {
    const dir = new THREE.Vector3().subVectors(pEnd, pStart);
    const len = dir.length();
    const springStart = pStart.clone().addScaledVector(dir, 0.22);
    const springEnd = pStart.clone().addScaledVector(dir, 0.78);
    const coilLen = springStart.distanceTo(springEnd);

    // End hook wires
    addArticulatedStrut(pStart, springStart, 0.08, lampChromeMat);
    addArticulatedStrut(springEnd, pEnd, 0.08, lampChromeMat);

    // Helical coil barrel
    const axis = new THREE.Vector3().subVectors(springEnd, springStart).normalize();
    const refPerp = new THREE.Vector3(0, 0, 1);
    const uVec = new THREE.Vector3().crossVectors(axis, refPerp).normalize();
    if (uVec.lengthSq() < 0.01) uVec.set(1, 0, 0);
    const vVec = new THREE.Vector3().crossVectors(axis, uVec).normalize();

    const pts: THREE.Vector3[] = [];
    const steps = turns * 10;
    for (let i = 0; i <= steps; i++) {
      const f = i / steps;
      const a = f * turns * Math.PI * 2;
      const pt = springStart
        .clone()
        .addScaledVector(axis, f * coilLen)
        .addScaledVector(uVec, Math.cos(a) * coilRadius)
        .addScaledVector(vVec, Math.sin(a) * coilRadius);
      pts.push(pt);
    }
    const springGeo = new THREE.TubeGeometry(
      new THREE.CatmullRomCurve3(pts),
      steps,
      0.09,
      6,
      false,
    );
    const springMesh = new THREE.Mesh(springGeo, lampBlackMat);
    springMesh.castShadow = true;
    lampGroup.add(springMesh);
    void len;
  };

  // Smooth rounded triangular pivot bracket with brushed-silver rivet pins
  const addPivotBracket = (
    pos: THREE.Vector3,
    width: number,
    height: number,
    rotZ: number,
    rotY = 0.24,
  ) => {
    const bGroup = new THREE.Group();
    bGroup.position.copy(pos);
    bGroup.rotation.set(0, rotY, rotZ);

    const cheekShape = new THREE.Shape();
    cheekShape.moveTo(-width * 0.45, -height * 0.42);
    cheekShape.quadraticCurveTo(0, -height * 0.62, width * 0.45, -height * 0.35);
    cheekShape.quadraticCurveTo(width * 0.56, 0.2, 0.2, height * 0.55);
    cheekShape.quadraticCurveTo(-width * 0.52, height * 0.42, -width * 0.45, -height * 0.42);

    const cheekGeo = new THREE.ExtrudeGeometry(cheekShape, {
      depth: 0.26,
      bevelEnabled: true,
      bevelThickness: 0.08,
      bevelSize: 0.08,
      bevelSegments: 3,
      curveSegments: 14,
    });
    cheekGeo.rotateY(Math.PI / 2);

    [-0.68, 0.44].forEach((ox) => {
      const cheek = new THREE.Mesh(cheekGeo, lampBlackMat);
      cheek.position.x = ox;
      cheek.castShadow = true;
      bGroup.add(cheek);
    });

    // Chrome pivot pins
    [
      [0, 0],
      [0.32 * width, -0.22 * height],
      [-0.25 * width, 0.26 * height],
    ].forEach(([pz, py]) => {
      const pin = new THREE.Mesh(
        new THREE.CylinderGeometry(0.22, 0.22, 1.56, 14),
        lampChromeMat,
      );
      pin.rotation.z = Math.PI / 2;
      pin.position.set(0, py, pz);
      bGroup.add(pin);
    });

    lampGroup.add(bGroup);
  };

  // Articulated arm coordinates: head rises ABOVE monitor height (y_monitor_top ~ 36.7 cm)
  const anklePos = new THREE.Vector3(-2.1, 4.95, -1.2);
  const elbowPos = new THREE.Vector3(-5.8, 26.6, -4.4);
  const wristPos = new THREE.Vector3(10.6, 44.8, 4.4);

  addPivotBracket(anklePos, 2.2, 2.5, 0.16, 0.32);

  // Twin parallel lower arm rods + parallel helical spring
  const armSep = new THREE.Vector3(0.44, 0, -0.32);
  addArticulatedStrut(
    anklePos.clone().add(armSep),
    elbowPos.clone().add(armSep),
    0.26,
    lampBlackMat,
  );
  addArticulatedStrut(
    anklePos.clone().sub(armSep),
    elbowPos.clone().sub(armSep),
    0.26,
    lampBlackMat,
  );
  addHelicalSpring(
    anklePos.clone().add(new THREE.Vector3(0.85, 0.75, 0.45)),
    elbowPos.clone().add(new THREE.Vector3(0.7, -0.5, 0.45)),
    0.34,
    14,
  );

  // Rounded triangular middle elbow bracket + looped cord at elbow
  addPivotBracket(elbowPos, 2.8, 3.0, -0.45, 0.32);
  const elbowCordCurve = new THREE.CatmullRomCurve3([
    elbowPos.clone().add(new THREE.Vector3(0.5, -1.5, 0.3)),
    elbowPos.clone().add(new THREE.Vector3(-1.8, -0.4, -1.2)),
    elbowPos.clone().add(new THREE.Vector3(-1.9, 1.4, -1.3)),
    elbowPos.clone().add(new THREE.Vector3(0.4, 1.7, 0.4)),
  ]);
  lampGroup.add(
    new THREE.Mesh(new THREE.TubeGeometry(elbowCordCurve, 18, 0.14, 8, false), lampCordMat),
  );

  // Twin parallel upper arm rods reaching up above monitor + helical spring
  const upperSep = new THREE.Vector3(-0.36, 0.32, 0.22);
  addArticulatedStrut(
    elbowPos.clone().add(upperSep),
    wristPos.clone().add(upperSep),
    0.26,
    lampBlackMat,
  );
  addArticulatedStrut(
    elbowPos.clone().sub(upperSep),
    wristPos.clone().sub(upperSep),
    0.26,
    lampBlackMat,
  );
  addHelicalSpring(
    elbowPos.clone().add(new THREE.Vector3(0.8, 0.9, 0.4)),
    wristPos.clone().add(new THREE.Vector3(-0.75, 0.85, -0.35)),
    0.34,
    14,
  );

  // Desk power cord trailing neatly from lower joint behind base
  const tailCordCurve = new THREE.CatmullRomCurve3([
    anklePos.clone().add(new THREE.Vector3(-0.4, 0.4, -0.4)),
    new THREE.Vector3(-4.2, 1.4, -4.6),
    new THREE.Vector3(-6.8, 0.2, -7.2),
    new THREE.Vector3(-8.2, 0.16, -12.5),
  ]);
  lampGroup.add(
    new THREE.Mesh(new THREE.TubeGeometry(tailCordCurve, 20, 0.14, 8, false), lampCordMat),
  );

  // Wrist pivot bracket + short polished silver swivel neck joining two-stage flared lamp hood
  addPivotBracket(wristPos, 2.0, 2.1, 0.35, 0.32);

  // Local target in lampGroup coords corresponding to midpoint between notebook (-51,0,26) and keyboard (-4,0,10)
  // World target = (-27.5, 0.5, 18.0); lampGroup is at (-81, 0, -6) -> local target = (53.5, 0.5, 24.0)
  const localAimTarget = new THREE.Vector3(53.5, 0.5, 24.0);
  const headCenterLocal = new THREE.Vector3(13.0, 42.6, 5.2);
  const aimDir = new THREE.Vector3().subVectors(localAimTarget, headCenterLocal).normalize();

  addArticulatedStrut(
    wristPos,
    headCenterLocal.clone().add(new THREE.Vector3(-0.9, 0.8, -0.4)),
    0.36,
    lampChromeMat,
  );

  // Soft two-stage cylindrical-to-conical flared matte shade matching image_1f3417d9.png
  const shadeGroup = new THREE.Group();
  shadeGroup.position.copy(headCenterLocal);
  shadeGroup.quaternion.setFromUnitVectors(new THREE.Vector3(0, -1, 0), aimDir);

  const shadeProfile = [
    new THREE.Vector2(0.0, 5.6),
    new THREE.Vector2(2.05, 5.6),
    new THREE.Vector2(2.22, 5.35),
    new THREE.Vector2(2.22, 2.25),
    new THREE.Vector2(2.45, 1.75),
    new THREE.Vector2(4.95, -2.55),
    new THREE.Vector2(5.1, -2.95),
    new THREE.Vector2(4.85, -3.08),
    new THREE.Vector2(4.65, -2.85),
    new THREE.Vector2(2.2, 1.5),
    new THREE.Vector2(1.9, 2.1),
    new THREE.Vector2(0.0, 2.1),
  ];
  const shadeMesh = new THREE.Mesh(
    new THREE.LatheGeometry(shadeProfile, 44),
    lampBlackMat,
  );
  shadeMesh.castShadow = true;
  shadeMesh.receiveShadow = true;
  shadeGroup.add(shadeMesh);

  // Soft matte cream inner reflector
  const reflectorMat = new THREE.MeshStandardMaterial({
    color: 0xf9f1df,
    roughness: 0.45,
    metalness: 0.05,
    side: THREE.DoubleSide,
  });
  const innerReflector = new THREE.Mesh(
    new THREE.CylinderGeometry(2.05, 4.72, 4.3, 36, 1, true),
    reflectorMat,
  );
  innerReflector.position.y = -0.65;
  shadeGroup.add(innerReflector);

  // Frosted warm LED bulb disc visible inside the hood mouth
  const lampBulbMat = new THREE.MeshStandardMaterial({
    color: 0xfff5dc,
    emissive: new THREE.Color(0xffcc73),
    emissiveIntensity: 2.1,
    roughness: 0.22,
  });
  const bulbDisc = new THREE.Mesh(
    new THREE.CylinderGeometry(2.2, 2.55, 0.65, 32),
    lampBulbMat,
  );
  bulbDisc.position.y = 0.25;
  shadeGroup.add(bulbDisc);

  // Subtle volumetric warm light-ray cone projecting from the shade toward keyboard & notebook
  const lampBeamMat = new THREE.MeshBasicMaterial({
    map: createLampBeamTexture(),
    color: 0xffd794,
    transparent: true,
    opacity: 0.05,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
  });
  const lightConeMesh = new THREE.Mesh(
    new THREE.CylinderGeometry(4.45, 21.0, 44.0, 36, 1, true),
    lampBeamMat,
  );
  lightConeMesh.position.y = -24.4;
  shadeGroup.add(lightConeMesh);

  // Looped power cord exiting rear barrel of shade into wrist bracket
  const headCordCurve = new THREE.CatmullRomCurve3([
    headCenterLocal.clone().add(new THREE.Vector3(-1.4, 3.2, -0.7)),
    headCenterLocal.clone().add(new THREE.Vector3(-3.2, 4.6, -1.4)),
    wristPos.clone().add(new THREE.Vector3(-1.8, 1.5, -0.7)),
    wristPos.clone().add(new THREE.Vector3(0.2, -0.4, 0.2)),
  ]);
  lampGroup.add(
    new THREE.Mesh(new THREE.TubeGeometry(headCordCurve, 18, 0.14, 8, false), lampCordMat),
  );

  lampGroup.add(shadeGroup);

  // Warm 2700K-3000K SpotLight placed at lamp shade and aimed directly toward keyboard & notebook
  const lampSpotLight = new THREE.SpotLight(
    0xffd592,
    980,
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
  lampSpotLight.target.position.set(-27.5, 0.5, 18.0);
  if (enableShadows) {
    lampSpotLight.castShadow = true;
    lampSpotLight.shadow.mapSize.width = 1024;
    lampSpotLight.shadow.mapSize.height = 1024;
    lampSpotLight.shadow.camera.near = 6;
    lampSpotLight.shadow.camera.far = 210;
    lampSpotLight.shadow.bias = -0.0005;
  }

  // Warm architectural bounce light preserving walnut, ivory & terracotta warmth in Dark Mode
  const lampBounceLight = new THREE.PointLight(0xffcb80, 62, 340, 1.35);
  lampBounceLight.position.set(-34, 48, 2);

  const lampProxy = new THREE.Mesh(
    new THREE.BoxGeometry(20.0, 49.0, 16.0),
    new THREE.MeshBasicMaterial({ visible: false }),
  );
  lampProxy.position.set(4.5, 24.5, 1.0);
  lampGroup.add(lampProxy);

  group.add(lampGroup);
  interactives.push({
    id: 'lamp',
    kind: 'lamp',
    label: 'Architect Lamp · Theme Switch',
    sublabel: 'Click to toggle Light / Dark room lighting',
    group: lampGroup,
    hitProxies: [lampProxy],
  });

  // =========================================================================
  // 2. OPEN PHYSICAL NOTEBOOK & PEN - "Skills" (x=-51, y=0, z=26, rotY=0.16)
  // =========================================================================
  const notebookGroup = new THREE.Group();
  notebookGroup.position.set(-51, 0, 26);
  notebookGroup.rotation.y = 0.16;
  addContactShadow(notebookGroup, contactTex, 36, 24, 0.02, 0.36);

  const coverMat = new THREE.MeshStandardMaterial({
    color: 0xc96f4d,
    roughness: 0.72,
    metalness: 0.04,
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
    new THREE.MeshStandardMaterial({ color: 0xb91c1c, roughness: 0.62 }),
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
  // 3. WALL-MOUNTED STICKY-NOTE ACHIEVEMENT BOARD (Walnut-framed studio pinboard)
  //    Mounted directly on back wall at x=46, y=42.5, z=-47.2
  // =========================================================================
  const boardGroup = new THREE.Group();
  boardGroup.position.set(46, 42.5, -47.2);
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
  // 4. CHIBI IRON MAN ON COLLECTIBLE DISPLAY STAND (Front-left: x=-80, y=0, z=32, rotY=0.42)
  // =========================================================================
  const companionGroup = new THREE.Group();
  companionGroup.position.set(-80, 0, 32);
  companionGroup.rotation.y = 0.42;
  addContactShadow(companionGroup, contactTex, 11.2, 11.2, 0.03, 0.36);

  const ironRedMat = new THREE.MeshPhysicalMaterial({
    color: 0xb91c1c,
    roughness: 0.24,
    metalness: 0.36,
    clearcoat: 0.62,
  });
  const ironGoldMat = new THREE.MeshStandardMaterial({
    color: 0xeab308,
    roughness: 0.24,
    metalness: 0.68,
  });
  const ironJointMat = new THREE.MeshStandardMaterial({
    color: 0x303b3b,
    roughness: 0.46,
    metalness: 0.32,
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
  // 5. REALISTIC RIBBED DESERT CACTUS IN MATTE WHITE CERAMIC POT
  //    x=-81, y=0, z=12.5 (Mid-left zone in front of lamp, dark speckled sand & spines)
  // =========================================================================
  const cactusGroup = new THREE.Group();
  cactusGroup.position.set(-81, 0, 12.5);
  cactusGroup.rotation.y = 0.28;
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
    label: 'Desk Cactus · Personality',
    sublabel: 'Click for my low-maintenance motto',
    group: cactusGroup,
    hitProxies: [cactusProxy, cactusPotBody, mainTrunk],
  });

  // =========================================================================
  // 6. WIRELESS OVER-EAR HEADPHONES ON ARCHED STAND - "Audio"
  //    x=76, y=0, z=23, rotY=-0.48 (Interactive click toggles ambient sound)
  // =========================================================================
  const hpGroup = new THREE.Group();
  hpGroup.position.set(76, 0, 23);
  hpGroup.rotation.y = -0.48;
  addContactShadow(hpGroup, contactTex, 14.5, 14.5, 0.03, 0.36);

  const hpBase = new THREE.Mesh(
    new THREE.CylinderGeometry(4.8, 5.1, 0.65, 32),
    matteBlackMat,
  );
  hpBase.position.y = 0.32;
  hpBase.castShadow = true;
  hpGroup.add(hpBase);

  const hpStandCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0.6, -0.8),
    new THREE.Vector3(0, 10.5, -1.6),
    new THREE.Vector3(0, 20.8, -0.3),
  ]);
  const hpStandStem = new THREE.Mesh(
    new THREE.TubeGeometry(hpStandCurve, 20, 0.44, 14, false),
    brushedAlumMat,
  );
  hpStandStem.castShadow = true;
  hpGroup.add(hpStandStem);

  const hpCradle = new THREE.Mesh(
    new RoundedBoxGeometry(2.6, 0.85, 4.4, 3, 0.36),
    matteBlackMat,
  );
  hpCradle.position.set(0, 21.1, -0.2);
  hpGroup.add(hpCradle);

  const hpShellMat = new THREE.MeshPhysicalMaterial({
    color: 0x303b3b,
    roughness: 0.4,
    metalness: 0.14,
    clearcoat: 0.25,
  });
  const hpLeatherMat = new THREE.MeshStandardMaterial({
    color: 0x202b2b,
    roughness: 0.78,
    metalness: 0.04,
  });
  const hpAccentRingMat = new THREE.MeshStandardMaterial({
    color: 0xc6a15b,
    roughness: 0.28,
    metalness: 0.82,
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
    lampBeamMat,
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
