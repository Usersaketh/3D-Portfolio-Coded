import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { PORTFOLIO_DATA } from '../../data/portfolio';
import {
  createBinBottomTextTexture,
  createContactShadowTexture,
  createFeltMatTextures,
  createLinenFabricTextures,
  createMeshBinTextures,
  createStudioFloorTextures,
  createWallPlasterTextures,
  createWalnutTextures,
} from '../textures';
import { DESK_DIMENSIONS, DESK_MAT_BOUNDS } from '../workspaceLayout';
import type { InteractiveRegistration } from '../types';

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

function createSculptedDeskShape(width: number, depth: number, radius: number): THREE.Shape {
  const hw = width / 2;
  const hh = depth / 2;
  const r = Math.min(radius, hw - 1, hh - 1);
  const s = new THREE.Shape();
  // Back edge (-hh in local XY before rotateX(PI/2), wait: rotateX(+PI/2) maps local +Y -> world +Z)
  // So local -hh is back edge (-Z) and local +hh is front edge (+Z)!
  s.moveTo(-hw + r, -hh);
  s.lineTo(hw - r, -hh);
  s.quadraticCurveTo(hw, -hh, hw, -hh + r);
  s.lineTo(hw, hh - r);
  s.quadraticCurveTo(hw, hh, hw - r, hh);
  // Subtle ergonomic studio curve along front edge (+hh) bowing inward ~1.3cm at center
  s.bezierCurveTo(hw * 0.42, hh, hw * 0.25, hh - 1.35, 0, hh - 1.35);
  s.bezierCurveTo(-hw * 0.25, hh - 1.35, -hw * 0.42, hh, -hw + r, hh);
  s.quadraticCurveTo(-hw, hh, -hw, hh - r);
  s.lineTo(-hw, -hh + r);
  s.quadraticCurveTo(-hw, -hh, -hw + r, -hh);
  return s;
}

function createSculptedMatShape(width: number, depth: number): THREE.Shape {
  const hw = width / 2;
  const hh = depth / 2;
  // Asymmetric sculpted desk mat matching stitched border in createFeltMatTextures:
  // generous sweeping curve on right mouse wing, clean architectural curve on left
  const s = new THREE.Shape();
  s.moveTo(-hw + 3.2, -hh);
  s.lineTo(hw - 4.6, -hh);
  s.quadraticCurveTo(hw, -hh, hw, -hh + 4.6);
  s.lineTo(hw, hh - 5.6);
  s.quadraticCurveTo(hw, hh, hw - 5.6, hh);
  s.lineTo(-hw + 3.8, hh);
  s.quadraticCurveTo(-hw, hh, -hw, hh - 3.8);
  s.lineTo(-hw, -hh + 3.2);
  s.quadraticCurveTo(-hw, -hh, -hw + 3.2, -hh);
  return s;
}

function normalizeHorizontalPlanarUVs(
  geo: THREE.BufferGeometry,
  width: number,
  depth: number,
) {
  const pos = geo.attributes.position;
  const uv = geo.attributes.uv;
  if (!uv) return;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const z = pos.getZ(i);
    uv.setXY(i, (x + width / 2) / width, 1 - (z + depth / 2) / depth);
  }
  uv.needsUpdate = true;
}

export interface StudioEnvironmentResult {
  group: THREE.Group;
  deskStructureGroup: THREE.Group;
  bedGroup: THREE.Group;
  interactives: InteractiveRegistration[];
  wallMaterial: THREE.MeshStandardMaterial;
  floorMaterial: THREE.MeshStandardMaterial;
  baseboardMaterial: THREE.MeshStandardMaterial;
  baseboardCapMaterial: THREE.MeshStandardMaterial;
  deskMatMaterial: THREE.MeshStandardMaterial;
  beddingMaterial: THREE.MeshStandardMaterial;
  pillowMaterial: THREE.MeshStandardMaterial;
  binGroup: THREE.Group;
}

/**
 * Generates an organically wrinkled/messy sheet or duvet slab by displacing top vertices
 * with layered low-frequency cloth waves and subtle corner overhang droop.
 */
function createMessyDuvetGeometry(
  width: number,
  height: number,
  depth: number,
  phaseOffset: number,
  amplitude = 1.65,
): THREE.BufferGeometry {
  const geo = new THREE.BoxGeometry(width, height, depth, 24, 2, 28);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);

    const nx = x / (width / 2);
    const nz = z / (depth / 2);
    const topMask = y > 0 ? 1.0 : 0.25;

    // Layered diagonal cloth folds & casual rumpling
    const wave1 = Math.sin(x * 0.085 + z * 0.055 + phaseOffset) * amplitude;
    const wave2 = Math.cos(x * 0.14 - z * 0.09 + phaseOffset * 1.7) * (amplitude * 0.55);
    const wave3 = Math.sin(z * 0.18 + phaseOffset * 0.6) * (amplitude * 0.32);

    // Gentle overhang drape on side edges & foot of mattress
    const edgeDrop = Math.max(0, Math.abs(nx) - 0.78) * 7.5;
    const footDrop = Math.max(0, nz - 0.82) * 5.2;

    pos.setY(i, y + (wave1 + wave2 + wave3) * topMask - edgeDrop - footDrop);
    // Slightly irregular messy outline
    pos.setX(i, x + Math.sin(z * 0.07 + phaseOffset) * 1.1 * Math.abs(nx));
  }
  geo.computeVertexNormals();
  return geo;
}

/**
 * Builds the architectural room environment:
 * - Walnut desk (176x88x4.2, surface y=0) + steel trestle frame & tapered legs
 * - Wool-felt desk mat (wireless setup)
 * - Warm beige architectural back & left walls + floor
 * - Large cozy modern bed touching the left & back walls with colorful layered pillows & messy sheets
 * - 3-drawer walnut-and-charcoal desk pedestal shorter than desk underside
 * - Decorative under-desk perforated steel-mesh recycle bin
 */
export function buildStudioEnvironment(anisotropy: number): StudioEnvironmentResult {
  const group = new THREE.Group();
  group.name = 'StudioEnvironment';
  const interactives: InteractiveRegistration[] = [];

  const walnut = createWalnutTextures(anisotropy);
  const felt = createFeltMatTextures(anisotropy);
  const wallTex = createWallPlasterTextures(anisotropy);
  const floorTex = createStudioFloorTextures(anisotropy);
  const duvetTex = createLinenFabricTextures(anisotropy, '#3A3F48');
  const sheetTex = createLinenFabricTextures(anisotropy, '#D5C7B3');
  const contactTex = createContactShadowTexture();

  // 1. Sculpted Rich Walnut Tabletop (186cm W x 92cm D x 4.4cm H), smooth curved front edge & chamfered bevel
  const deskMat = new THREE.MeshStandardMaterial({
    map: walnut.map,
    bumpMap: walnut.bumpMap,
    bumpScale: 0.038,
    roughness: 0.5,
    metalness: 0.02,
  });
  const tabletopShape = createSculptedDeskShape(
    DESK_DIMENSIONS.width - 0.72,
    DESK_DIMENSIONS.depth - 0.72,
    DESK_DIMENSIONS.cornerRadius,
  );
  const tabletopGeo = new THREE.ExtrudeGeometry(tabletopShape, {
    depth: DESK_DIMENSIONS.thickness - 0.64,
    bevelEnabled: true,
    bevelThickness: 0.32,
    bevelSize: 0.36,
    bevelSegments: 5,
    curveSegments: 20,
  });
  tabletopGeo.rotateX(Math.PI / 2);
  tabletopGeo.translate(0, -0.32, 0);
  normalizeHorizontalPlanarUVs(tabletopGeo, DESK_DIMENSIONS.width, DESK_DIMENSIONS.depth);

  const deskStructureGroup = new THREE.Group();
  deskStructureGroup.name = 'DeskStructure';
  group.add(deskStructureGroup);

  const tabletop = new THREE.Mesh(tabletopGeo, deskMat);
  tabletop.castShadow = true;
  tabletop.receiveShadow = true;
  deskStructureGroup.add(tabletop);

  // Subtle recessed champagne-brass reveal inlay rim beneath walnut slab
  const brassInlayMat = new THREE.MeshStandardMaterial({
    color: 0xc6a15b,
    roughness: 0.3,
    metalness: 0.82,
  });
  const revealTrim = new THREE.Mesh(
    new RoundedBoxGeometry(162, 0.45, 70, 3, 0.2),
    brassInlayMat,
  );
  revealTrim.position.set(0, -4.45, -2);
  deskStructureGroup.add(revealTrim);

  // Deep Graphite (#303B3B) powder-coated steel trestle frame & tapered architectural legs
  const legMetalMat = new THREE.MeshStandardMaterial({
    color: 0x303b3b,
    roughness: 0.46,
    metalness: 0.45,
  });
  const apron = new THREE.Mesh(new RoundedBoxGeometry(156, 2.7, 64, 3, 0.5), legMetalMat);
  apron.position.set(0, -5.85, -2);
  apron.castShadow = true;
  deskStructureGroup.add(apron);

  const legGeo = new THREE.CylinderGeometry(2.15, 1.42, 62, 22);
  const ferruleGeo = new THREE.CylinderGeometry(1.48, 1.38, 5.2, 22);
  const footGeo = new THREE.CylinderGeometry(1.65, 1.85, 0.8, 22);
  const footMat = new THREE.MeshStandardMaterial({
    color: 0x202b2b,
    roughness: 0.62,
    metalness: 0.36,
  });

  (
    [
      [-78, -32],
      [78, -32],
      [-78, 30],
      [78, 30],
    ] as [number, number][]
  ).forEach(([lx, lz]) => {
    const leg = new THREE.Mesh(legGeo, legMetalMat);
    leg.position.set(lx, -37.2, lz);
    leg.castShadow = true;
    leg.receiveShadow = true;
    deskStructureGroup.add(leg);

    const brassFerrule = new THREE.Mesh(ferruleGeo, brassInlayMat);
    brassFerrule.position.set(lx, -70.6, lz);
    brassFerrule.castShadow = true;
    deskStructureGroup.add(brassFerrule);

    const footPad = new THREE.Mesh(footGeo, footMat);
    footPad.position.set(lx, -73.6, lz);
    deskStructureGroup.add(footPad);
  });

  // 2. Sculpted Asymmetric Charcoal-Slate Felt Desk Mat with Topographic Contours (62 x 34 x 0.36 cm)
  const deskMatMaterial = new THREE.MeshStandardMaterial({
    map: felt.map,
    bumpMap: felt.bumpMap,
    bumpScale: 0.025,
    roughness: 0.88,
    metalness: 0.02,
  });
  const matShape = createSculptedMatShape(
    DESK_MAT_BOUNDS.width - 0.18,
    DESK_MAT_BOUNDS.depth - 0.18,
  );
  const matGeo = new THREE.ExtrudeGeometry(matShape, {
    depth: DESK_MAT_BOUNDS.thickness - 0.16,
    bevelEnabled: true,
    bevelThickness: 0.08,
    bevelSize: 0.09,
    bevelSegments: 4,
    curveSegments: 18,
  });
  matGeo.rotateX(Math.PI / 2);
  matGeo.translate(0, DESK_MAT_BOUNDS.thickness - 0.08, 0);
  normalizeHorizontalPlanarUVs(matGeo, DESK_MAT_BOUNDS.width, DESK_MAT_BOUNDS.depth);

  const matMesh = new THREE.Mesh(matGeo, deskMatMaterial);
  matMesh.position.set(DESK_MAT_BOUNDS.x, 0, DESK_MAT_BOUNDS.z);
  matMesh.receiveShadow = true;
  deskStructureGroup.add(matMesh);

  // 3. Textured Architectural Studio Wall & Wide-Plank Floor (distinct contrast in Light & Dark Mode)
  const wallMaterial = new THREE.MeshStandardMaterial({
    color: 0xf1ece2,
    map: wallTex.map,
    bumpMap: wallTex.bumpMap,
    bumpScale: 0.025,
    roughness: 0.92,
    metalness: 0.0,
  });
  const backWall = new THREE.Mesh(new THREE.PlaneGeometry(720, 320), wallMaterial);
  backWall.position.set(-10, 72, -48);
  backWall.receiveShadow = true;
  group.add(backWall);

  // Left bedroom wall shifted outward so bed sits with a clean 26cm walkway left of the desk
  const leftWall = new THREE.Mesh(new THREE.PlaneGeometry(420, 320), wallMaterial);
  leftWall.rotation.y = Math.PI / 2;
  leftWall.position.set(-218, 72, 40);
  leftWall.receiveShadow = true;
  group.add(leftWall);

  // Thickened architectural baseboard border & stepped lip separating wall from floor cleanly
  const baseboardMat = new THREE.MeshStandardMaterial({
    color: 0xd9cfbe,
    roughness: 0.72,
    metalness: 0.04,
  });
  const baseboardCapMat = new THREE.MeshStandardMaterial({
    color: 0xe7dfd1,
    roughness: 0.65,
    metalness: 0.05,
  });

  const baseboard = new THREE.Mesh(new THREE.BoxGeometry(620, 9.6, 2.8), baseboardMat);
  baseboard.position.set(-10, -69.2, -46.6);
  baseboard.castShadow = true;
  baseboard.receiveShadow = true;
  group.add(baseboard);

  const baseboardCap = new THREE.Mesh(new THREE.BoxGeometry(620, 1.8, 3.4), baseboardCapMat);
  baseboardCap.position.set(-10, -64.1, -46.3);
  baseboardCap.castShadow = true;
  baseboardCap.receiveShadow = true;
  group.add(baseboardCap);

  const leftBaseboard = new THREE.Mesh(new THREE.BoxGeometry(2.8, 9.6, 400), baseboardMat);
  leftBaseboard.position.set(-216.6, -69.2, 40);
  leftBaseboard.castShadow = true;
  leftBaseboard.receiveShadow = true;
  group.add(leftBaseboard);

  const leftBaseboardCap = new THREE.Mesh(new THREE.BoxGeometry(3.4, 1.8, 400), baseboardCapMat);
  leftBaseboardCap.position.set(-216.3, -64.1, 40);
  leftBaseboardCap.castShadow = true;
  leftBaseboardCap.receiveShadow = true;
  group.add(leftBaseboardCap);

  const floorMaterial = new THREE.MeshStandardMaterial({
    color: 0xbda98f,
    map: floorTex.map,
    bumpMap: floorTex.bumpMap,
    bumpScale: 0.095,
    roughness: 0.84,
    metalness: 0.02,
  });
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(720, 480), floorMaterial);
  floor.rotation.x = -Math.PI / 2;
  floor.position.set(-10, -74, 40);
  floor.receiveShadow = true;
  group.add(floor);

  // =========================================================================
  // 4. COZY WARM BED TOUCHING LEFT & BACK WALLS
  //    x=-166, y=-74, z=28 (width 104 -> spans x=[-218..-114], clean gap from desk -88)
  // =========================================================================
  const bedGroup = new THREE.Group();
  bedGroup.position.set(-166, -74, 28);

  const oakFrameMat = new THREE.MeshStandardMaterial({
    color: 0x9b704c,
    roughness: 0.52,
    metalness: 0.03,
  });
  const beddingMaterial = new THREE.MeshStandardMaterial({
    map: duvetTex.map,
    bumpMap: duvetTex.bumpMap,
    bumpScale: 0.04,
    roughness: 0.94,
    metalness: 0.0,
  });
  const pillowMaterial = new THREE.MeshStandardMaterial({
    map: sheetTex.map,
    bumpMap: sheetTex.bumpMap,
    bumpScale: 0.03,
    roughness: 0.92,
    metalness: 0.0,
  });
  const headboardFabricMat = new THREE.MeshStandardMaterial({
    color: 0x7b756b,
    roughness: 0.9,
    metalness: 0.01,
  });

  // Cohesive pillows & throw materials matching Warm Ivory (#E9D9BF), Terracotta (#C96F4D) & Golden Ochre (#D49B4B)
  const pillowSageMat = new THREE.MeshStandardMaterial({
    color: 0xe9d9bf,
    bumpMap: sheetTex.bumpMap,
    bumpScale: 0.03,
    roughness: 0.9,
  });
  const pillowTerracottaMat = new THREE.MeshStandardMaterial({
    color: 0xc96f4d,
    bumpMap: sheetTex.bumpMap,
    bumpScale: 0.03,
    roughness: 0.9,
  });
  const pillowOchreMat = new THREE.MeshStandardMaterial({
    color: 0xd49b4b,
    bumpMap: sheetTex.bumpMap,
    bumpScale: 0.03,
    roughness: 0.88,
  });
  const throwBlanketMat = new THREE.MeshStandardMaterial({
    color: 0xc96f4d,
    bumpMap: duvetTex.bumpMap,
    bumpScale: 0.04,
    roughness: 0.94,
  });

  // Contact shadow under bed on floor
  const bedShadow = new THREE.Mesh(
    new THREE.PlaneGeometry(118, 174),
    new THREE.MeshBasicMaterial({
      map: contactTex,
      transparent: true,
      opacity: 0.45,
      depthWrite: false,
    }),
  );
  bedShadow.rotation.x = -Math.PI / 2;
  bedShadow.position.y = 0.05;
  bedGroup.add(bedShadow);

  // 4 taller solid oak legs raising the cot noticeably off the floor
  const bedLegGeo = new THREE.CylinderGeometry(2.6, 1.9, 26, 14);
  (
    [
      [-46, -68],
      [46, -68],
      [-46, 68],
      [46, 68],
    ] as [number, number][]
  ).forEach(([bx, bz]) => {
    const leg = new THREE.Mesh(bedLegGeo, oakFrameMat);
    leg.position.set(bx, 13.0, bz);
    leg.castShadow = true;
    bedGroup.add(leg);
  });

  // Raised oak platform base (104 x 11.5 x 150) — left edge touches x=-194 wall
  const bedFrame = new THREE.Mesh(
    new RoundedBoxGeometry(104, 11.5, 150, 3, 1.5),
    oakFrameMat,
  );
  bedFrame.position.set(0, 29.5, 0);
  bedFrame.castShadow = true;
  bedFrame.receiveShadow = true;
  bedGroup.add(bedFrame);

  // Taller upholstered headboard flush against back wall
  const headboard = new THREE.Mesh(
    new RoundedBoxGeometry(104, 80, 7.5, 4, 1.8),
    headboardFabricMat,
  );
  headboard.position.set(0, 58, -72);
  headboard.castShadow = true;
  headboard.receiveShadow = true;
  bedGroup.add(headboard);

  // Thick raised plush mattress (99 x 23 x 142 -> top deck at y = 55.5)
  const mattress = new THREE.Mesh(
    new RoundedBoxGeometry(99, 23, 142, 5, 3.6),
    pillowMaterial,
  );
  mattress.position.set(0, 44.0, 1);
  mattress.castShadow = true;
  mattress.receiveShadow = true;
  bedGroup.add(mattress);

  // Readjusted messy wrinkled bottom/top bedsheet layer hugging raised mattress
  const messySheetGeo = createMessyDuvetGeometry(102, 4.8, 122, 0.7, 1.55);
  const messySheet = new THREE.Mesh(messySheetGeo, pillowMaterial);
  messySheet.position.set(0.8, 55.8, 8);
  messySheet.rotation.y = -0.032;
  messySheet.castShadow = true;
  messySheet.receiveShadow = true;
  bedGroup.add(messySheet);

  // Readjusted unmade rumpled comforter/duvet draped diagonally over the raised cot
  const messyDuvetGeo = createMessyDuvetGeometry(105, 10.0, 96, 2.25, 2.55);
  const duvet = new THREE.Mesh(messyDuvetGeo, beddingMaterial);
  duvet.position.set(1.8, 57.6, 22);
  duvet.rotation.y = 0.068;
  duvet.castShadow = true;
  duvet.receiveShadow = true;
  bedGroup.add(duvet);

  // Messy folded-back diagonal corner flap exposing sheet underneath
  const cornerFlapGeo = createMessyDuvetGeometry(48, 4.2, 24, 3.4, 1.55);
  const cornerFlap = new THREE.Mesh(cornerFlapGeo, pillowMaterial);
  cornerFlap.position.set(20, 61.2, -18);
  cornerFlap.rotation.set(0.08, -0.38, -0.06);
  cornerFlap.castShadow = true;
  bedGroup.add(cornerFlap);

  // Rumpled slate-blue throw blanket bunched naturally near the foot of the raised bed
  const messyThrowGeo = createMessyDuvetGeometry(90, 5.4, 34, 4.5, 2.15);
  const throwFold = new THREE.Mesh(messyThrowGeo, throwBlanketMat);
  throwFold.position.set(2.2, 61.4, 49);
  throwFold.rotation.y = -0.11;
  throwFold.castShadow = true;
  bedGroup.add(throwFold);

  // Colored layered pillows raised cleanly atop the taller mattress
  const leftPillow = new THREE.Mesh(
    new RoundedBoxGeometry(39, 13, 25, 5, 4.6),
    pillowSageMat,
  );
  leftPillow.position.set(-23, 61.5, -52);
  leftPillow.rotation.set(0.28, 0.08, 0.03);
  leftPillow.castShadow = true;
  bedGroup.add(leftPillow);

  const rightPillow = new THREE.Mesh(
    new RoundedBoxGeometry(39, 13, 25, 5, 4.6),
    pillowTerracottaMat,
  );
  rightPillow.position.set(23, 61.5, -51);
  rightPillow.rotation.set(0.25, -0.09, -0.02);
  rightPillow.castShadow = true;
  bedGroup.add(rightPillow);

  const frontAccentPillow = new THREE.Mesh(
    new RoundedBoxGeometry(28, 11, 17, 5, 4.0),
    pillowOchreMat,
  );
  frontAccentPillow.position.set(4, 63.2, -37);
  frontAccentPillow.rotation.set(0.46, -0.14, 0.06);
  frontAccentPillow.castShadow = true;
  bedGroup.add(frontAccentPillow);

  group.add(bedGroup);

  // =========================================================================
  // 5. INTEGRATED BUILT-IN 3-DRAWER DESK CABINET (Static Closed Architectural Pedestal)
  //    x=53, y=-74, z=10
  // =========================================================================
  const drawerGroup = new THREE.Group();
  drawerGroup.position.set(53, -74, 10);

  const pedShadow = new THREE.Mesh(
    new THREE.PlaneGeometry(46, 62),
    new THREE.MeshBasicMaterial({
      map: contactTex,
      transparent: true,
      opacity: 0.44,
      depthWrite: false,
    }),
  );
  pedShadow.rotation.x = -Math.PI / 2;
  pedShadow.position.y = 0.05;
  drawerGroup.add(pedShadow);

  const cabinetBodyMat = new THREE.MeshStandardMaterial({
    color: 0x303b3b,
    roughness: 0.52,
    metalness: 0.24,
  });
  const handleBrassMat = new THREE.MeshStandardMaterial({
    color: 0xc6a15b,
    roughness: 0.28,
    metalness: 0.82,
  });

  // Recessed built-in plinth base on the floor (height 3.5cm)
  const pedPlinth = new THREE.Mesh(
    new RoundedBoxGeometry(34.5, 3.5, 52.0, 2, 0.3),
    legMetalMat,
  );
  pedPlinth.position.set(0, 1.75, 0);
  pedPlinth.castShadow = true;
  drawerGroup.add(pedPlinth);

  // Solid architectural cabinet carcass (38 x 66.3 x 56 cm) joining desk underside
  const cabinetBody = new THREE.Mesh(
    new RoundedBoxGeometry(38.0, 66.3, 56.0, 3, 0.45),
    cabinetBodyMat,
  );
  cabinetBody.position.set(0, 36.65, 0);
  cabinetBody.castShadow = true;
  cabinetBody.receiveShadow = true;
  drawerGroup.add(cabinetBody);

  // Subtle joiner rail connecting cabinet carcass cleanly into desk underside
  const deskJoinerTrim = new THREE.Mesh(
    new THREE.BoxGeometry(38.4, 1.4, 56.4),
    deskMat,
  );
  deskJoinerTrim.position.set(0, 69.3, 0);
  drawerGroup.add(deskJoinerTrim);

  // 3 static closed oak drawer fronts + brass pulls
  [57.6, 36.2, 14.8].forEach((dy) => {
    const dFront = new THREE.Mesh(
      new RoundedBoxGeometry(35.4, 19.6, 1.5, 3, 0.28),
      deskMat,
    );
    dFront.position.set(0, dy, 28.1);
    dFront.castShadow = true;
    dFront.receiveShadow = true;
    drawerGroup.add(dFront);

    const pull = new THREE.Mesh(
      new RoundedBoxGeometry(11.5, 0.68, 1.15, 2, 0.16),
      handleBrassMat,
    );
    pull.position.set(0, dy + 4.4, 29.2);
    drawerGroup.add(pull);
  });

  deskStructureGroup.add(drawerGroup);

  // =========================================================================
  // 6. EMPTY PERFORATED STEEL-MESH TRASH BIN (Slides out on click!)
  //    Home position pushed back cleanly under table: x=15, y=-74, z=6
  //    Maintains a clear ~5.6 cm gap from drawer cabinet left edge (x=32)
  // =========================================================================
  const binGroup = new THREE.Group();
  binGroup.position.set(15, -74, 6);

  const binShadow = new THREE.Mesh(
    new THREE.PlaneGeometry(30, 30),
    new THREE.MeshBasicMaterial({
      map: contactTex,
      transparent: true,
      opacity: 0.36,
      depthWrite: false,
    }),
  );
  binShadow.rotation.x = -Math.PI / 2;
  binShadow.position.y = 0.05;
  binGroup.add(binShadow);

  const meshBinTex = createMeshBinTextures(anisotropy);
  const meshBinMat = new THREE.MeshStandardMaterial({
    map: meshBinTex.map,
    alphaMap: meshBinTex.alphaMap,
    bumpMap: meshBinTex.bumpMap,
    bumpScale: 0.06,
    alphaTest: 0.45,
    roughness: 0.56,
    metalness: 0.45,
    side: THREE.DoubleSide,
  });
  const binSolidSteelMat = new THREE.MeshStandardMaterial({
    color: 0x2d333d,
    roughness: 0.46,
    metalness: 0.52,
  });
  const binRimSteelMat = new THREE.MeshStandardMaterial({
    color: 0x9aa3b0,
    roughness: 0.34,
    metalness: 0.65,
  });

  // Tapered perforated steel mesh wall (height reduced ~18%, completely empty inside)
  const binMeshWall = new THREE.Mesh(
    new THREE.CylinderGeometry(10.6, 8.7, 25.8, 32, 1, true),
    meshBinMat,
  );
  binMeshWall.position.y = 14.5;
  binMeshWall.castShadow = true;
  binMeshWall.receiveShadow = true;
  binGroup.add(binMeshWall);

  // Solid bottom collar + floor pan
  const binBasePan = new THREE.Mesh(
    new THREE.CylinderGeometry(8.9, 8.6, 2.0, 32),
    binSolidSteelMat,
  );
  binBasePan.position.y = 1.0;
  binBasePan.castShadow = true;
  binBasePan.receiveShadow = true;
  binGroup.add(binBasePan);

  // Printed bottom interior message: "I never make mistakes"
  const binBottomTex = createBinBottomTextTexture(anisotropy);
  const binBottomMessage = new THREE.Mesh(
    new THREE.CircleGeometry(8.45, 32),
    new THREE.MeshStandardMaterial({
      map: binBottomTex,
      emissiveMap: binBottomTex,
      emissive: new THREE.Color(0xffffff),
      emissiveIntensity: 0.7,
      roughness: 0.68,
      metalness: 0.05,
    }),
  );
  binBottomMessage.rotation.x = -Math.PI / 2;
  binBottomMessage.position.y = 2.45;
  binGroup.add(binBottomMessage);

  // Rolled brushed-steel top rim collar + upper structural band
  const binUpperBand = new THREE.Mesh(
    new THREE.CylinderGeometry(10.8, 10.55, 1.3, 32, 1, true),
    binSolidSteelMat,
  );
  binUpperBand.position.y = 27.1;
  binGroup.add(binUpperBand);

  const binRim = new THREE.Mesh(
    new THREE.TorusGeometry(10.75, 0.42, 12, 36),
    binRimSteelMat,
  );
  binRim.rotation.x = Math.PI / 2;
  binRim.position.y = 27.8;
  binGroup.add(binRim);

  for (let r = 0; r < 4; r++) {
    const ang = (r * Math.PI) / 2 + Math.PI / 4;
    const rib = new THREE.Mesh(
      new THREE.CylinderGeometry(0.24, 0.24, 26.0, 8),
      binSolidSteelMat,
    );
    rib.position.set(Math.cos(ang) * 9.68, 14.5, Math.sin(ang) * 9.68);
    rib.rotation.z = Math.cos(ang) * -0.072;
    rib.rotation.x = Math.sin(ang) * 0.072;
    binGroup.add(rib);
  }

  // Full-volume DoubleSide proxy + every visible bin part so the entire trash bin is clickable
  const binProxy = new THREE.Mesh(
    new THREE.CylinderGeometry(12.8, 10.6, 30.2, 24),
    new THREE.MeshBasicMaterial({ visible: false, side: THREE.DoubleSide }),
  );
  binProxy.position.y = 15.0;
  binGroup.add(binProxy);

  deskStructureGroup.add(binGroup);

  interactives.push({
    id: 'bin',
    kind: 'bin',
    label: PORTFOLIO_DATA.hoverLabels.bin,
    group: binGroup,
    hitProxies: [
      binProxy,
      binMeshWall,
      binBasePan,
      binBottomMessage,
      binUpperBand,
      binRim,
    ],
    hoverLiftCm: 1.1,
    getFocusInfo: () => ({
      center: { x: 12, y: -70, z: 58 },
      size: { x: 22, y: 28, z: 22 },
      faceNormal: { x: 0.0, y: 0.985, z: 0.17 },
      surfaceWidth: 20,
      surfaceHeight: 20,
      fillRatio: 0.66,
    }),
  });

  return {
    group,
    deskStructureGroup,
    bedGroup,
    interactives,
    wallMaterial,
    floorMaterial,
    baseboardMaterial: baseboardMat,
    baseboardCapMaterial: baseboardCapMat,
    deskMatMaterial,
    beddingMaterial,
    pillowMaterial,
    binGroup,
  };
}
