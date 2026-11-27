import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import {
  createContactShadowTexture,
  createFeltMatTextures,
  createLinenFabricTextures,
  createMeshBinTextures,
  createPaperScrapTexture,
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
  binPaperGroup: THREE.Group;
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
 * - Interactive under-desk recycle bin (Easter egg trigger!)
 */
export function buildStudioEnvironment(anisotropy: number): StudioEnvironmentResult {
  const group = new THREE.Group();
  group.name = 'StudioEnvironment';
  const interactives: InteractiveRegistration[] = [];

  const walnut = createWalnutTextures(anisotropy);
  const felt = createFeltMatTextures(anisotropy);
  const duvetTex = createLinenFabricTextures(anisotropy, '#CFC6B8');
  const sheetTex = createLinenFabricTextures(anisotropy, '#EDE9E1');
  const contactTex = createContactShadowTexture();

  // 1. Walnut Tabletop (176cm W x 88cm D x 4.2cm H), top face at y = 0
  const deskMat = new THREE.MeshStandardMaterial({
    map: walnut.map,
    bumpMap: walnut.bumpMap,
    bumpScale: 0.14,
    roughness: 0.42,
    metalness: 0.04,
  });
  const tabletop = new THREE.Mesh(
    new RoundedBoxGeometry(176, 4.2, 88, 4, 0.9),
    deskMat,
  );
  tabletop.position.set(0, -2.1, 0);
  tabletop.castShadow = true;
  tabletop.receiveShadow = true;
  group.add(tabletop);

  // Under-desk chamfered steel apron & tapered legs down to floor y = -74
  const legMetalMat = new THREE.MeshStandardMaterial({
    color: 0x1d2026,
    roughness: 0.45,
    metalness: 0.72,
  });
  const apron = new THREE.Mesh(new RoundedBoxGeometry(148, 3.0, 62, 2, 0.4), legMetalMat);
  apron.position.set(0, -5.6, -2);
  apron.castShadow = true;
  group.add(apron);

  const legGeo = new THREE.CylinderGeometry(2.1, 1.4, 68, 16);
  const footGeo = new THREE.CylinderGeometry(1.7, 1.8, 0.8, 16);
  const footMat = new THREE.MeshStandardMaterial({
    color: 0x2c3038,
    roughness: 0.75,
    metalness: 0.2,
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

  // 2. Woven Wool-Felt Desk Mat (88 x 40 x 0.34 cm) for wireless input zone
  const deskMatMaterial = new THREE.MeshStandardMaterial({
    map: felt.map,
    bumpMap: felt.bumpMap,
    bumpScale: 0.16,
    roughness: 0.92,
    metalness: 0.02,
  });
  const matMesh = new THREE.Mesh(
    new RoundedBoxGeometry(88, 0.34, 40, 3, 0.14),
    deskMatMaterial,
  );
  matMesh.position.set(-2, 0.17, 10.5);
  matMesh.receiveShadow = true;
  group.add(matMesh);

  // 3. Architectural Warm Beige Wall (z = -48, left wall x = -194) & Floor (y = -74)
  const wallMaterial = new THREE.MeshStandardMaterial({
    color: 0xece4d6,
    roughness: 0.9,
    metalness: 0.01,
  });
  const backWall = new THREE.Mesh(new THREE.PlaneGeometry(620, 280), wallMaterial);
  backWall.position.set(0, 62, -48);
  backWall.receiveShadow = true;
  group.add(backWall);

  // Left bedroom wall positioned flush against the bed's left side (x = -194)
  const leftWall = new THREE.Mesh(new THREE.PlaneGeometry(380, 280), wallMaterial);
  leftWall.rotation.y = Math.PI / 2;
  leftWall.position.set(-194, 62, 40);
  leftWall.receiveShadow = true;
  group.add(leftWall);

  // Architectural floor baseboard trim along back and left walls
  const baseboardMat = new THREE.MeshStandardMaterial({
    color: 0xd8cfc0,
    roughness: 0.72,
    metalness: 0.04,
  });
  const baseboard = new THREE.Mesh(new THREE.BoxGeometry(520, 5.5, 1.4), baseboardMat);
  baseboard.position.set(0, -71.2, -47.3);
  baseboard.receiveShadow = true;
  group.add(baseboard);

  const leftBaseboard = new THREE.Mesh(new THREE.BoxGeometry(1.4, 5.5, 360), baseboardMat);
  leftBaseboard.position.set(-193.3, -71.2, 40);
  leftBaseboard.receiveShadow = true;
  group.add(leftBaseboard);

  const floorMaterial = new THREE.MeshStandardMaterial({
    color: 0xd9d1c5,
    roughness: 0.86,
    metalness: 0.03,
  });
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(620, 440), floorMaterial);
  floor.rotation.x = -Math.PI / 2;
  floor.position.set(0, -74, 40);
  floor.receiveShadow = true;
  group.add(floor);

  // =========================================================================
  // 4. BIGGER COZY BED TOUCHING LEFT & BACK WALLS
  //    x=-142, y=-74, z=28 (width 104 -> left edge touches x=-194 wall!)
  // =========================================================================
  const bedGroup = new THREE.Group();
  bedGroup.position.set(-142, -74, 28);

  const oakFrameMat = new THREE.MeshStandardMaterial({
    color: 0x7a573d,
    roughness: 0.56,
    metalness: 0.04,
  });
  const beddingMaterial = new THREE.MeshStandardMaterial({
    map: duvetTex.map,
    bumpMap: duvetTex.bumpMap,
    bumpScale: 0.22,
    roughness: 0.92,
    metalness: 0.0,
  });
  const pillowMaterial = new THREE.MeshStandardMaterial({
    map: sheetTex.map,
    bumpMap: sheetTex.bumpMap,
    bumpScale: 0.14,
    roughness: 0.9,
    metalness: 0.0,
  });
  const headboardFabricMat = new THREE.MeshStandardMaterial({
    color: 0xb7ae9f,
    roughness: 0.88,
    metalness: 0.02,
  });

  // Colored pillows & messy throw materials
  const pillowSageMat = new THREE.MeshStandardMaterial({
    color: 0x768f82,
    bumpMap: sheetTex.bumpMap,
    bumpScale: 0.12,
    roughness: 0.88,
  });
  const pillowTerracottaMat = new THREE.MeshStandardMaterial({
    color: 0xb66c50,
    bumpMap: sheetTex.bumpMap,
    bumpScale: 0.12,
    roughness: 0.88,
  });
  const pillowOchreMat = new THREE.MeshStandardMaterial({
    color: 0xd4a253,
    bumpMap: sheetTex.bumpMap,
    bumpScale: 0.1,
    roughness: 0.86,
  });
  const throwBlanketMat = new THREE.MeshStandardMaterial({
    color: 0x4f6173, // Deep muted slate-indigo messy throw
    bumpMap: duvetTex.bumpMap,
    bumpScale: 0.2,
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
    color: 0x20242c,
    roughness: 0.46,
    metalness: 0.35,
  });
  const handleBrassMat = new THREE.MeshStandardMaterial({
    color: 0xb7904a,
    roughness: 0.28,
    metalness: 0.88,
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

  // Subtle walnut joiner rail connecting cabinet carcass cleanly into desk underside
  const deskJoinerTrim = new THREE.Mesh(
    new THREE.BoxGeometry(38.4, 1.4, 56.4),
    deskMat,
  );
  deskJoinerTrim.position.set(0, 69.1, 0);
  drawerGroup.add(deskJoinerTrim);

  // 3 integrated full-height walnut drawer fronts with recessed shadow reveals & brass pulls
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

    // Subtle slim edge handle pull
    const pull = new THREE.Mesh(
      new RoundedBoxGeometry(11.5, 0.68, 1.15, 2, 0.16),
      handleBrassMat,
    );
    pull.position.set(0, dy + 4.4, 29.2);
    drawerGroup.add(pull);
  });

  group.add(drawerGroup);

  // =========================================================================
  // 6. REALISTIC PERFORATED STEEL-MESH RECYCLE BIN - Easter Eggs!
  //    x=20, y=-74, z=2 (Clearly beside the joined desk cabinet & above dock)
  // =========================================================================
  const binGroup = new THREE.Group();
  binGroup.position.set(20, -74, 2);

  const binShadow = new THREE.Mesh(
    new THREE.PlaneGeometry(30, 30),
    new THREE.MeshBasicMaterial({
      map: contactTex,
      transparent: true,
      opacity: 0.44,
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
    bumpScale: 0.16,
    alphaTest: 0.45,
    roughness: 0.48,
    metalness: 0.68,
    side: THREE.DoubleSide,
  });
  const binSolidSteelMat = new THREE.MeshStandardMaterial({
    color: 0x20242c,
    roughness: 0.38,
    metalness: 0.78,
  });
  const binRimSteelMat = new THREE.MeshStandardMaterial({
    color: 0x9aa3b0,
    roughness: 0.26,
    metalness: 0.86,
  });

  // Tapered perforated steel mesh wall (open ended so perforations reveal interior)
  const binMeshWall = new THREE.Mesh(
    new THREE.CylinderGeometry(10.8, 8.7, 31.8, 32, 1, true),
    meshBinMat,
  );
  binMeshWall.position.y = 17.5;
  binMeshWall.castShadow = true;
  binMeshWall.receiveShadow = true;
  binGroup.add(binMeshWall);

  // Weighted solid steel bottom collar + floor pan
  const binBasePan = new THREE.Mesh(
    new THREE.CylinderGeometry(8.9, 8.6, 2.2, 32),
    binSolidSteelMat,
  );
  binBasePan.position.y = 1.1;
  binBasePan.castShadow = true;
  binBasePan.receiveShadow = true;
  binGroup.add(binBasePan);

  // Rolled brushed-steel top rim collar + upper structural band
  const binUpperBand = new THREE.Mesh(
    new THREE.CylinderGeometry(11.0, 10.75, 1.4, 32, 1, true),
    binSolidSteelMat,
  );
  binUpperBand.position.y = 33.1;
  binGroup.add(binUpperBand);

  const binRim = new THREE.Mesh(
    new THREE.TorusGeometry(10.95, 0.44, 12, 36),
    binRimSteelMat,
  );
  binRim.rotation.x = Math.PI / 2;
  binRim.position.y = 33.8;
  binGroup.add(binRim);

  // 4 vertical steel structural ribs hugging the tapered basket silhouette
  for (let r = 0; r < 4; r++) {
    const ang = (r * Math.PI) / 2 + Math.PI / 4;
    const rib = new THREE.Mesh(
      new THREE.CylinderGeometry(0.24, 0.24, 32.0, 8),
      binSolidSteelMat,
    );
    rib.position.set(Math.cos(ang) * 9.78, 17.4, Math.sin(ang) * 9.78);
    rib.rotation.z = Math.cos(ang) * -0.065;
    rib.rotation.x = Math.sin(ang) * 0.065;
    binGroup.add(rib);
  }

  // Varied crumpled paper wads + ruled notebook scrap + pastel sticky scrap + golden flash drive
  const binPaperGroup = new THREE.Group();
  const paperScrapTex = createPaperScrapTexture(anisotropy);
  const paperMat = new THREE.MeshStandardMaterial({
    color: 0xf4efe4,
    roughness: 0.92,
    metalness: 0.0,
    flatShading: true,
  });
  const ruledScrapMat = new THREE.MeshStandardMaterial({
    map: paperScrapTex,
    roughness: 0.9,
    flatShading: true,
  });
  [
    [-2.5, 27.0, 1.8, 3.0, true],
    [2.6, 28.4, -1.6, 3.2, false],
    [-0.6, 30.8, -2.2, 2.7, false],
    [1.9, 31.2, 2.5, 2.5, true],
    [0.0, 22.0, 0.4, 3.4, false],
  ].forEach(([px, py, pz, r, isRuled], i) => {
    const ball = new THREE.Mesh(
      new THREE.IcosahedronGeometry(r as number, 1),
      isRuled ? ruledScrapMat : paperMat,
    );
    ball.position.set(px as number, py as number, pz as number);
    ball.rotation.set(i * 1.1, i * 1.6, i * 0.7);
    ball.scale.set(1.12, 0.82, 0.96);
    binPaperGroup.add(ball);
  });

  // Crumpled yellow sticky-note scrap peeking at the rim
  const stickyScrap = new THREE.Mesh(
    new THREE.IcosahedronGeometry(2.1, 1),
    new THREE.MeshStandardMaterial({ color: 0xfef08a, roughness: 0.88, flatShading: true }),
  );
  stickyScrap.position.set(3.4, 31.8, 0.2);
  stickyScrap.scale.set(1.15, 0.72, 0.9);
  binPaperGroup.add(stickyScrap);

  // Peeking golden USB/floppy easter egg artifact
  const eggDrive = new THREE.Mesh(
    new RoundedBoxGeometry(3.8, 5.2, 0.9, 2, 0.15),
    new THREE.MeshStandardMaterial({
      color: 0xeab308,
      roughness: 0.25,
      metalness: 0.85,
    }),
  );
  eggDrive.position.set(-2.9, 32.4, 3.2);
  eggDrive.rotation.set(-0.28, 0.4, 0.35);
  binPaperGroup.add(eggDrive);

  binGroup.add(binPaperGroup);

  const binProxy = new THREE.Mesh(
    new THREE.CylinderGeometry(13, 11, 38, 16),
    new THREE.MeshBasicMaterial({ visible: false }),
  );
  binProxy.position.y = 18;
  binGroup.add(binProxy);

  group.add(binGroup);
  interactives.push({
    id: 'bin',
    kind: 'bin',
    label: 'Recycle Bin · Easter Eggs',
    sublabel: 'Click to dig out archived studio secrets',
    group: binGroup,
    hitProxies: [binProxy],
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
    binPaperGroup,
  };
}
