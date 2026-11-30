import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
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
import type { InteractiveRegistration } from '../types';

export interface StudioEnvironmentResult {
  group: THREE.Group;
  interactives: InteractiveRegistration[];
  wallMaterial: THREE.MeshStandardMaterial;
  floorMaterial: THREE.MeshStandardMaterial;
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
  const duvetTex = createLinenFabricTextures(anisotropy, '#38485C');
  const sheetTex = createLinenFabricTextures(anisotropy, '#5C756D');
  const contactTex = createContactShadowTexture();

  // 1. Warm Walnut Tabletop (176cm W x 88cm D x 4.2cm H), top face at y = 0
  const deskMat = new THREE.MeshStandardMaterial({
    map: walnut.map,
    bumpMap: walnut.bumpMap,
    bumpScale: 0.04,
    roughness: 0.56,
    metalness: 0.03,
  });
  const tabletop = new THREE.Mesh(
    new RoundedBoxGeometry(176, 4.2, 88, 4, 0.9),
    deskMat,
  );
  tabletop.position.set(0, -2.1, 0);
  tabletop.castShadow = true;
  tabletop.receiveShadow = true;
  group.add(tabletop);

  // Matte charcoal powder-coated steel trestle frame & tapered legs
  const legMetalMat = new THREE.MeshStandardMaterial({
    color: 0x252932,
    roughness: 0.44,
    metalness: 0.58,
  });
  const apron = new THREE.Mesh(new RoundedBoxGeometry(148, 3.0, 62, 2, 0.4), legMetalMat);
  apron.position.set(0, -5.6, -2);
  apron.castShadow = true;
  group.add(apron);

  const legGeo = new THREE.CylinderGeometry(2.1, 1.4, 68, 16);
  const footGeo = new THREE.CylinderGeometry(1.7, 1.8, 0.8, 16);
  const footMat = new THREE.MeshStandardMaterial({
    color: 0x1a1d24,
    roughness: 0.6,
    metalness: 0.45,
  });

  (
    [
      [-72, -32],
      [72, -32],
      [-72, 28],
      [72, 28],
    ] as [number, number][]
  ).forEach(([lx, lz]) => {
    const leg = new THREE.Mesh(legGeo, legMetalMat);
    leg.position.set(lx, -39.5, lz);
    leg.castShadow = true;
    leg.receiveShadow = true;
    group.add(leg);

    const footPad = new THREE.Mesh(footGeo, footMat);
    footPad.position.set(lx, -73.6, lz);
    group.add(footPad);
  });

  // 2. Centered Tailored Architectural Studio Desk Pad (160 x 76 x 0.34 cm)
  const deskMatMaterial = new THREE.MeshStandardMaterial({
    map: felt.map,
    bumpMap: felt.bumpMap,
    bumpScale: 0.03,
    roughness: 0.88,
    metalness: 0.02,
  });
  const matMesh = new THREE.Mesh(
    new RoundedBoxGeometry(160, 0.34, 76, 3, 0.16),
    deskMatMaterial,
  );
  matMesh.position.set(0, 0.17, 0);
  matMesh.receiveShadow = true;
  group.add(matMesh);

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

  // Subtle architectural baseboard trim separating wall from floor cleanly
  const baseboardMat = new THREE.MeshStandardMaterial({
    color: 0xd9cfbe,
    roughness: 0.78,
    metalness: 0.03,
  });
  const baseboard = new THREE.Mesh(new THREE.BoxGeometry(620, 6.0, 1.6), baseboardMat);
  baseboard.position.set(-10, -71.0, -47.2);
  baseboard.receiveShadow = true;
  group.add(baseboard);

  const leftBaseboard = new THREE.Mesh(new THREE.BoxGeometry(1.6, 6.0, 400), baseboardMat);
  leftBaseboard.position.set(-217.2, -71.0, 40);
  leftBaseboard.receiveShadow = true;
  group.add(leftBaseboard);

  const floorMaterial = new THREE.MeshStandardMaterial({
    color: 0xbda98f,
    map: floorTex.map,
    bumpMap: floorTex.bumpMap,
    bumpScale: 0.04,
    roughness: 0.86,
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
    color: 0x7b5638,
    roughness: 0.58,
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
    color: 0x9e9487,
    roughness: 0.9,
    metalness: 0.01,
  });

  // Calm minimalist pillows & throw materials contrasting warmly against studio wall
  const pillowSageMat = new THREE.MeshStandardMaterial({
    color: 0xd8c7af,
    bumpMap: sheetTex.bumpMap,
    bumpScale: 0.03,
    roughness: 0.9,
  });
  const pillowTerracottaMat = new THREE.MeshStandardMaterial({
    color: 0xb85d43,
    bumpMap: sheetTex.bumpMap,
    bumpScale: 0.03,
    roughness: 0.9,
  });
  const pillowOchreMat = new THREE.MeshStandardMaterial({
    color: 0xd9a441,
    bumpMap: sheetTex.bumpMap,
    bumpScale: 0.03,
    roughness: 0.88,
  });
  const throwBlanketMat = new THREE.MeshStandardMaterial({
    color: 0xc47254,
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
  // 5. INTEGRATED BUILT-IN 3-DRAWER DESK CABINET (Joined flush to desk underside!)
  //    x=51, y=-74, z=-2 -> total height 69.8cm joins directly into tabletop y=-4.2
  // =========================================================================
  const drawerGroup = new THREE.Group();
  drawerGroup.position.set(51, -74, -2);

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
    color: 0x22262e,
    roughness: 0.56,
    metalness: 0.2,
  });
  const handleBrassMat = new THREE.MeshStandardMaterial({
    color: 0xc89b4b,
    roughness: 0.3,
    metalness: 0.8,
  });

  // Recessed built-in plinth base on the floor (height 3.5cm -> no rolling casters)
  const pedPlinth = new THREE.Mesh(
    new RoundedBoxGeometry(34.5, 3.5, 52.0, 2, 0.3),
    legMetalMat,
  );
  pedPlinth.position.set(0, 1.75, 0);
  pedPlinth.castShadow = true;
  drawerGroup.add(pedPlinth);

  // Full-height built-in cabinet carcass (38W x 66.3H x 56D -> top sits flush at 69.8 -> y=-4.2!)
  const pedCarcass = new THREE.Mesh(
    new RoundedBoxGeometry(38.0, 66.3, 56.0, 3, 0.4),
    cabinetBodyMat,
  );
  pedCarcass.position.set(0, 36.65, 0);
  pedCarcass.castShadow = true;
  pedCarcass.receiveShadow = true;
  drawerGroup.add(pedCarcass);

  // Subtle joiner rail connecting cabinet carcass cleanly into desk underside
  const deskJoinerTrim = new THREE.Mesh(
    new THREE.BoxGeometry(38.4, 1.4, 56.4),
    deskMat,
  );
  deskJoinerTrim.position.set(0, 69.1, 0);
  drawerGroup.add(deskJoinerTrim);

  // 3 integrated full-height natural oak drawer fronts with clean pulls
  const drawerYs = [14.8, 36.2, 57.6];
  drawerYs.forEach((dy) => {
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

  group.add(drawerGroup);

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

  group.add(binGroup);

  interactives.push({
    id: 'bin',
    kind: 'bin',
    label: 'Trash Can · Empty',
    sublabel: 'Click anywhere on bin to slide out',
    group: binGroup,
    hitProxies: [
      binProxy,
      binMeshWall,
      binBasePan,
      binBottomMessage,
      binUpperBand,
      binRim,
    ],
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
    interactives,
    wallMaterial,
    floorMaterial,
    deskMatMaterial,
    beddingMaterial,
    pillowMaterial,
    binGroup,
  };
}
