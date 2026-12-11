import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { PORTFOLIO_DATA } from '../../data/portfolio';
import {
  createBinFloorMessageTexture,
  createBoucleFabricTextures,
  createContactShadowTexture,
  createFeltMatTextures,
  createHerringboneLinenTextures,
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

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = THREE.MathUtils.clamp((x - edge0) / (edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
}

/**
 * Builds a plump, natural sculpted pillow mesh with pinched perimeter seam,
 * softly rounded corners, and cushioned crown loft (no boxy edges).
 */
function createPlumpPillowGeometry(
  width: number,
  height: number,
  depth: number,
): THREE.BufferGeometry {
  const geo = new THREE.BoxGeometry(width, height, depth, 14, 3, 10);
  const pos = geo.attributes.position;
  const hw = width / 2;
  const hh = height / 2;
  const hd = depth / 2;

  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);

    const nx = x / hw;
    const ny = y / hh;
    const nz = z / hd;

    // Soft pillow envelope fading toward perimeter seam
    const edgeX = Math.max(0, 1 - nx * nx);
    const edgeZ = Math.max(0, 1 - nz * nz);
    const dome = Math.pow(edgeX * edgeZ, 0.55);

    // Subtle organic center crease/dimple like soft down fill
    const seamPinch = 0.14 + 0.86 * dome;
    const cornerPull = 1 - 0.08 * (nx * nx) * (nz * nz);
    const crownRipple =
      Math.sin(nx * Math.PI * 1.5) * Math.cos(nz * Math.PI) * 0.24 * dome;

    pos.setX(i, x * cornerPull);
    pos.setZ(i, z * (1 - 0.06 * (nx * nx) * (nz * nz)));
    pos.setY(i, y * seamPinch + (ny > 0 ? crownRipple : -crownRipple * 0.35));
  }
  geo.computeVertexNormals();
  return geo;
}

/**
 * Generates a smooth C2-continuous draped duvet blanket that rests flush over
 * the mattress deck and cascades softly down both sides and the foot corners
 * with organic linen folds and zero torn geometry.
 */
function createSmoothDrapedDuvetGeometry(params: {
  mattressHalfW: number;
  mattressBackZ: number;
  mattressFrontZ: number;
  sideDrop: number;
  footDrop: number;
  thickness: number;
}): THREE.BufferGeometry {
  const {
    mattressHalfW,
    mattressBackZ,
    mattressFrontZ,
    sideDrop,
    footDrop,
    thickness,
  } = params;

  const totalFlatW = (mattressHalfW + sideDrop) * 2;
  const totalFlatD = mattressFrontZ - mattressBackZ + footDrop;
  const segX = 24;
  const segY = 1;
  const segZ = 28;

  const geo = new THREE.BoxGeometry(totalFlatW, thickness, totalFlatD, segX, segY, segZ);
  const pos = geo.attributes.position;

  const bendStartSide = mattressHalfW - 3.6;
  const bendRadiusSide = 5.2;
  const bendStartFoot = mattressFrontZ - 4.2;
  const bendRadiusFoot = 5.6;

  for (let i = 0; i < pos.count; i++) {
    const fx = pos.getX(i);
    const fy = pos.getY(i);
    const fz = pos.getZ(i) + (mattressBackZ + totalFlatD / 2);

    const signX = fx >= 0 ? 1 : -1;
    const absX = Math.abs(fx);

    let outX = fx;
    let outY = fy;
    let outZ = fz;

    // Smooth quarter-circle drape over left & right mattress edges
    let sideFall = 0;
    if (absX > bendStartSide) {
      const s = absX - bendStartSide;
      const arcLen = bendRadiusSide * (Math.PI / 2);
      if (s <= arcLen) {
        const ang = s / bendRadiusSide;
        outX = signX * (bendStartSide + bendRadiusSide * Math.sin(ang));
        sideFall = bendRadiusSide * (1 - Math.cos(ang));
      } else {
        const extra = s - arcLen;
        outX = signX * (bendStartSide + bendRadiusSide + extra * 0.14);
        sideFall = bendRadiusSide + extra * 0.99;
      }
    }

    // Smooth quarter-circle drape over foot of mattress
    let footFall = 0;
    if (fz > bendStartFoot) {
      const s = fz - bendStartFoot;
      const arcLen = bendRadiusFoot * (Math.PI / 2);
      if (s <= arcLen) {
        const ang = s / bendRadiusFoot;
        outZ = bendStartFoot + bendRadiusFoot * Math.sin(ang);
        footFall = bendRadiusFoot * (1 - Math.cos(ang));
      } else {
        const extra = s - arcLen;
        outZ = bendStartFoot + bendRadiusFoot + extra * 0.16;
        footFall = bendRadiusFoot + extra * 0.99;
      }
    }

    // Blend smooth corner overhang drop without pinching
    const dropWeightSide = smoothstep(bendStartSide, bendStartSide + 7, absX);
    const dropWeightFoot = smoothstep(bendStartFoot, bendStartFoot + 7, fz);
    const combinedFall = Math.max(sideFall, footFall) + Math.min(sideFall, footFall) * 0.24;

    // Gentle low-frequency soft cloth surface ripples across bed top
    const topBlend = 1 - Math.max(dropWeightSide, dropWeightFoot) * 0.65;
    const softWave =
      (Math.sin(fx * 0.075 + fz * 0.045) * 0.42 +
        Math.cos(fx * 0.12 - fz * 0.08) * 0.26) *
      topBlend;

    // Natural hanging corner fold flare at the front-left / front-right corners
    const cornerFlare =
      dropWeightSide *
      dropWeightFoot *
      (Math.sin(fz * 0.25 + signX) * 1.15 - 1.6);

    // Subtle soft folded cuff at top edge near pillows
    const cuffMask = smoothstep(mattressBackZ + 10, mattressBackZ, fz);
    const cuffLoft = cuffMask * 1.35 * (fy > 0 ? 1 : 0.35);

    outX += signX * cornerFlare * 0.45;
    outY = fy - combinedFall + softWave + cuffLoft;

    pos.setXYZ(i, outX, outY, outZ);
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
  const duvetTex = createHerringboneLinenTextures(anisotropy, '#B5AA9A', 5, 6);
  const throwTex = createHerringboneLinenTextures(anisotropy, '#B46949', 4, 4);
  const sheetTex = createLinenFabricTextures(anisotropy, '#F4F1EA');
  const boucleTex = createBoucleFabricTextures(anisotropy, '#383F4B');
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
  // 4. ARCHITECTURAL CHANNEL-TUFTED BED TOUCHING LEFT & BACK WALLS
  //    x=-166, y=-74, z=28 — Walnut surround & brass reveal trim, 7-channel
  //    bouclé headboard, pillow-top mattress, crisp white sheet cuff, sculpted
  //    herringbone-linen duvet, folded terracotta foot throw & 4+1 pillows.
  // =========================================================================
  const bedGroup = new THREE.Group();
  bedGroup.position.set(-166, -74, 28);

  const bedWalnutMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: walnut.map,
    bumpMap: walnut.bumpMap,
    bumpScale: 0.032,
    roughness: 0.48,
    metalness: 0.04,
  });

  // Sculpted herringbone-linen duvet material
  const beddingMaterial = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: duvetTex.map,
    bumpMap: duvetTex.bumpMap,
    bumpScale: 0.052,
    roughness: 0.9,
    metalness: 0.0,
    envMapIntensity: 0.55,
  });

  // Crisp natural off-white percale cotton sheets & pillows
  const pillowMaterial = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: sheetTex.map,
    bumpMap: sheetTex.bumpMap,
    bumpScale: 0.028,
    roughness: 0.88,
    metalness: 0.0,
    envMapIntensity: 0.5,
  });

  // Deep charcoal-slate bouclé upholstery
  const headboardFabricMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: boucleTex.map,
    bumpMap: boucleTex.bumpMap,
    bumpScale: 0.06,
    roughness: 0.92,
    metalness: 0.02,
    envMapIntensity: 0.48,
  });

  // Warm terracotta-ochre woven foot throw & lumbar cushion textile
  const throwFabricMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: throwTex.map,
    bumpMap: throwTex.bumpMap,
    bumpScale: 0.055,
    roughness: 0.9,
    metalness: 0.0,
    envMapIntensity: 0.52,
  });

  // Contact shadow under bed on floor
  const bedShadow = new THREE.Mesh(
    new THREE.PlaneGeometry(122, 178),
    new THREE.MeshBasicMaterial({
      map: contactTex,
      transparent: true,
      opacity: 0.48,
      depthWrite: false,
    }),
  );
  bedShadow.rotation.x = -Math.PI / 2;
  bedShadow.position.y = 0.05;
  bedGroup.add(bedShadow);

  // 4 tapered turned walnut cylinder legs with champagne-brass ferrules
  const bedLegGeo = new THREE.CylinderGeometry(2.55, 1.75, 7.6, 20);
  const bedFerruleGeo = new THREE.CylinderGeometry(1.85, 1.65, 1.8, 20);
  (
    [
      [-45, -67],
      [45, -67],
      [-45, 67],
      [45, 67],
    ] as [number, number][]
  ).forEach(([bx, bz]) => {
    const leg = new THREE.Mesh(bedLegGeo, bedWalnutMat);
    leg.position.set(bx, 4.6, bz);
    leg.castShadow = true;
    bedGroup.add(leg);

    const ferrule = new THREE.Mesh(bedFerruleGeo, brassInlayMat);
    ferrule.position.set(bx, 0.9, bz);
    ferrule.castShadow = true;
    bedGroup.add(ferrule);
  });

  // Tailored charcoal-slate bouclé upholstered box-frame base + piping collar
  const bedFrame = new THREE.Mesh(
    new RoundedBoxGeometry(102, 20.5, 148, 4, 2.2),
    headboardFabricMat,
  );
  bedFrame.position.set(0, 18.2, 0);
  bedFrame.castShadow = true;
  bedFrame.receiveShadow = true;
  bedGroup.add(bedFrame);

  const framePipingTrim = new THREE.Mesh(
    new RoundedBoxGeometry(102.8, 1.15, 148.8, 3, 0.5),
    headboardFabricMat,
  );
  framePipingTrim.position.set(0, 28.0, 0);
  bedGroup.add(framePipingTrim);

  // Architectural walnut outer headboard surround + champagne-brass reveal trim
  const headboardWalnutSurround = new THREE.Mesh(
    new RoundedBoxGeometry(108.0, 86.0, 6.2, 4, 2.0),
    bedWalnutMat,
  );
  headboardWalnutSurround.position.set(0, 51.0, -72.8);
  headboardWalnutSurround.castShadow = true;
  headboardWalnutSurround.receiveShadow = true;
  bedGroup.add(headboardWalnutSurround);

  const headboardBrassReveal = new THREE.Mesh(
    new RoundedBoxGeometry(99.6, 76.6, 1.4, 3, 0.5),
    brassInlayMat,
  );
  headboardBrassReveal.position.set(0, 51.6, -69.9);
  bedGroup.add(headboardBrassReveal);

  // 7 plush vertical channel-tufted bouclé headboard cushions creating tailored depth
  const channelGeo = new RoundedBoxGeometry(13.15, 69.0, 5.4, 4, 2.35);
  for (let c = 0; c < 7; c++) {
    const cx = -40.5 + c * 13.5;
    const channel = new THREE.Mesh(channelGeo, headboardFabricMat);
    channel.position.set(cx, 54.0, -67.6);
    channel.castShadow = true;
    channel.receiveShadow = true;
    bedGroup.add(channel);
  }

  // Crisp off-white plush mattress + quilted pillow-top deck (top deck y = 47.4)
  const mattress = new THREE.Mesh(
    new RoundedBoxGeometry(96, 19.2, 140, 4, 2.8),
    pillowMaterial,
  );
  mattress.position.set(0, 36.8, 1);
  mattress.castShadow = true;
  mattress.receiveShadow = true;
  bedGroup.add(mattress);

  const pillowTopDeck = new THREE.Mesh(
    new RoundedBoxGeometry(96.6, 4.2, 140.6, 4, 1.8),
    pillowMaterial,
  );
  pillowTopDeck.position.set(0, 45.8, 1);
  pillowTopDeck.castShadow = true;
  pillowTopDeck.receiveShadow = true;
  bedGroup.add(pillowTopDeck);

  // Crisp white percale top sheet layer + tailored folded cuff roll near pillows
  const topSheetFold = new THREE.Mesh(
    new RoundedBoxGeometry(98.0, 2.0, 24.0, 3, 0.9),
    pillowMaterial,
  );
  topSheetFold.position.set(0, 47.4, -29.0);
  topSheetFold.receiveShadow = true;
  bedGroup.add(topSheetFold);

  const sheetCuffRoll = new THREE.Mesh(
    new RoundedBoxGeometry(99.2, 2.8, 7.6, 4, 1.35),
    pillowMaterial,
  );
  sheetCuffRoll.position.set(0, 48.2, -19.5);
  sheetCuffRoll.castShadow = true;
  sheetCuffRoll.receiveShadow = true;
  bedGroup.add(sheetCuffRoll);

  // Thick sculpted herringbone-linen duvet draped smoothly over mattress sides & foot
  const smoothDuvetGeo = createSmoothDrapedDuvetGeometry({
    mattressHalfW: 48.6,
    mattressBackZ: -20.5,
    mattressFrontZ: 70.5,
    sideDrop: 18.0,
    footDrop: 17.5,
    thickness: 3.5,
  });
  const duvet = new THREE.Mesh(smoothDuvetGeo, beddingMaterial);
  duvet.position.set(0, 48.35, 0);
  duvet.castShadow = true;
  duvet.receiveShadow = true;
  bedGroup.add(duvet);

  // Folded warm terracotta-ochre woven throw blanket draped cleanly across foot of bed
  const footThrowGeo = createSmoothDrapedDuvetGeometry({
    mattressHalfW: 49.4,
    mattressBackZ: 34.0,
    mattressFrontZ: 63.5,
    sideDrop: 19.8,
    footDrop: 0.0,
    thickness: 2.1,
  });
  const footThrow = new THREE.Mesh(footThrowGeo, throwFabricMat);
  footThrow.position.set(0, 49.8, 0);
  footThrow.castShadow = true;
  footThrow.receiveShadow = true;
  bedGroup.add(footThrow);

  // Stratified 4+1 pillow ensemble: 2 Euro shams, 2 sleeping pillows, 1 lumbar cushion
  const euroShamGeo = createPlumpPillowGeometry(42, 14.5, 30);
  [-1, 1].forEach((side) => {
    const sham = new THREE.Mesh(euroShamGeo, beddingMaterial);
    sham.position.set(side * 23.5, 59.5, -58.5);
    sham.rotation.set(1.18, side * -0.04, side * -0.02);
    sham.castShadow = true;
    sham.receiveShadow = true;
    bedGroup.add(sham);
  });

  const sleepingPillowGeo = createPlumpPillowGeometry(40.5, 13.0, 24);
  const leftPillow = new THREE.Mesh(sleepingPillowGeo, pillowMaterial);
  leftPillow.position.set(-22.5, 55.2, -47.5);
  leftPillow.rotation.set(0.46, 0.05, 0.02);
  leftPillow.castShadow = true;
  leftPillow.receiveShadow = true;
  bedGroup.add(leftPillow);

  const rightPillow = new THREE.Mesh(sleepingPillowGeo, pillowMaterial);
  rightPillow.position.set(22.5, 55.2, -47.0);
  rightPillow.rotation.set(0.44, -0.06, -0.02);
  rightPillow.castShadow = true;
  rightPillow.receiveShadow = true;
  bedGroup.add(rightPillow);

  const lumbarCushion = new THREE.Mesh(
    createPlumpPillowGeometry(36, 9.6, 16),
    throwFabricMat,
  );
  lumbarCushion.position.set(-1.0, 53.5, -36.5);
  lumbarCushion.rotation.set(0.62, -0.04, 0.015);
  lumbarCushion.castShadow = true;
  lumbarCushion.receiveShadow = true;
  bedGroup.add(lumbarCushion);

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

  // Solid bottom collar + floor pan + recessed engraved bottom plaque
  const binBasePan = new THREE.Mesh(
    new THREE.CylinderGeometry(8.9, 8.6, 2.0, 32),
    binSolidSteelMat,
  );
  binBasePan.position.y = 1.0;
  binBasePan.castShadow = true;
  binBasePan.receiveShadow = true;
  binGroup.add(binBasePan);

  const binFloorPlaque = new THREE.Mesh(
    new THREE.CircleGeometry(8.1, 32),
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: createBinFloorMessageTexture(anisotropy),
      roughness: 0.86,
      metalness: 0.08,
      envMapIntensity: 0.14,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    }),
  );
  binFloorPlaque.rotation.x = -Math.PI / 2;
  binFloorPlaque.position.y = 2.04;
  binFloorPlaque.receiveShadow = true;
  binGroup.add(binFloorPlaque);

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
      binFloorPlaque,
      binUpperBand,
      binRim,
    ],
    hoverLiftCm: 0.45,
    getFocusInfo: () => ({
      center: { x: 12, y: -60, z: 58 },
      size: { x: 22, y: 28, z: 22 },
      faceNormal: { x: 0.0, y: 0.985, z: 0.17 },
      surfaceWidth: 20,
      surfaceHeight: 20,
      fillRatio: 0.5,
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
