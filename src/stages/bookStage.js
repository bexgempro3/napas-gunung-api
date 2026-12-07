import * as THREE from "three";
import { PALETTE } from "../palette.js";
import { clamp, lerp, mulberry32, popHinge, seg, smoothstep } from "../math.js";
import {
  createHingedCardGroup,
  createPaperCard,
  createPaperMaterial,
  setFoldState,
  shapeFromPoints,
} from "../paperMesh.js";
import { createLinenCoverTexture, createPaperWashTexture } from "../textures.js";

export function buildBookStage({ ragMaps, edgeMat }) {
  const root = new THREE.Group();
  root.name = "bookStage";

  // 1. Openable Linen Geology Book Base at y = 0
  const bookGroup = new THREE.Group();
  root.add(bookGroup);

  const linenTex = createLinenCoverTexture(77);
  const linenMat = createPaperMaterial({ map: linenTex, ragMaps, roughness: 0.9 });
  const spineMat = createPaperMaterial({ color: "#6A3E27", ragMaps, roughness: 0.92 });
  const pageBlockMat = createPaperMaterial({ color: "#F3E9D5", ragMaps, roughness: 0.9 });
  const brassMat = new THREE.MeshStandardMaterial({
    color: PALETTE.brass,
    roughness: 0.34,
    metalness: 0.68,
  });

  // Spine cradle centered at (0, 0.02, 0)
  const spine = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.05, 3.35), spineMat);
  spine.position.set(0, 0.025, 0);
  spine.castShadow = true;
  spine.receiveShadow = true;
  bookGroup.add(spine);

  const leftWing = new THREE.Group();
  leftWing.position.set(-0.12, 0.03, 0);
  const leftCover = new THREE.Mesh(new THREE.BoxGeometry(2.35, 0.04, 3.3), linenMat);
  leftCover.position.set(-1.175, 0, 0);
  leftCover.castShadow = true;
  leftCover.receiveShadow = true;
  leftWing.add(leftCover);

  const leftPages = new THREE.Mesh(new THREE.BoxGeometry(2.22, 0.06, 3.12), pageBlockMat);
  leftPages.position.set(-1.12, 0.045, 0);
  leftPages.castShadow = true;
  leftPages.receiveShadow = true;
  leftWing.add(leftPages);
  bookGroup.add(leftWing);

  const rightWing = new THREE.Group();
  rightWing.position.set(0.12, 0.03, 0);
  const rightCover = new THREE.Mesh(new THREE.BoxGeometry(2.35, 0.04, 3.3), linenMat);
  rightCover.position.set(1.175, 0, 0);
  rightCover.castShadow = true;
  rightCover.receiveShadow = true;
  rightWing.add(rightCover);

  const rightPages = new THREE.Mesh(new THREE.BoxGeometry(2.22, 0.06, 3.12), pageBlockMat);
  rightPages.position.set(1.12, 0.045, 0);
  rightPages.castShadow = true;
  rightPages.receiveShadow = true;
  rightWing.add(rightPages);

  // Brass corner fasteners on right cover
  for (const zSign of [-1, 1]) {
    const corner = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.055, 0.18), brassMat);
    corner.position.set(2.27, 0.005, zSign * 1.56);
    corner.castShadow = true;
    rightWing.add(corner);
  }
  bookGroup.add(rightWing);

  // 2. Pop-up Archipelago Volcanoes (4 stepped Z-planes above book pages y = 0.09)
  const archGroup = new THREE.Group();
  archGroup.position.set(0, 0.09, 0);
  root.add(archGroup);

  const tabMat = createPaperMaterial({ color: "#DFD0B7", ragMaps, roughness: 0.92 });
  const backRidgeMat = createPaperMaterial({
    map: createPaperWashTexture("#6A7D8A", "#445463", { seed: 11, strata: true }),
    ragMaps,
  });
  const midConeMat = createPaperMaterial({
    map: createPaperWashTexture("#A96B45", "#6B412D", { seed: 12, strata: true }),
    ragMaps,
  });
  const heroConeMat = createPaperMaterial({
    map: createPaperWashTexture("#C78A58", "#8A4F34", { seed: 13, strata: true, strataCount: 8 }),
    ragMaps,
  });
  const foothillMat = createPaperMaterial({
    map: createPaperWashTexture("#5E864A", "#3B5932", { seed: 14, strata: false }),
    ragMaps,
  });

  // Volcano A (distant back-right cone, z = -1.05)
  const cardBack = createHingedCardGroup({ width: 2.8, y: 0, z: -1.05, tabMat });
  const backShape = shapeFromPoints([
    [-1.7, 0],
    [-1.1, 0.95],
    [-0.4, 0.55],
    [0.25, 1.85],
    [0.52, 1.82],
    [1.15, 0.72],
    [1.75, 0],
  ]);
  cardBack.add(createPaperCard(backShape, { depth: 0.05, frontMat: backRidgeMat, edgeMat }));
  archGroup.add(cardBack);

  // Volcano B (mid-left volcanic island, z = -0.52)
  const cardMidLeft = createHingedCardGroup({ width: 2.2, y: 0, z: -0.52, tabMat });
  const midLeftShape = shapeFromPoints([
    [-1.95, 0],
    [-1.25, 1.38],
    [-0.95, 1.35],
    [-0.2, 0.42],
    [0.35, 0],
  ]);
  cardMidLeft.add(createPaperCard(midLeftShape, { depth: 0.06, frontMat: midConeMat, edgeMat }));
  archGroup.add(cardMidLeft);

  // Volcano C (Hero Central Stratified Cone, z = -0.02)
  const cardHero = createHingedCardGroup({ width: 2.6, y: 0, z: -0.02, tabMat });
  const heroShape = shapeFromPoints([
    [-1.48, 0],
    [-1.08, 0.48],
    [-0.74, 0.92],
    [-0.36, 1.72],
    [-0.24, 1.98],
    [-0.12, 1.92],
    [0.0, 1.86],
    [0.12, 1.92],
    [0.24, 1.98],
    [0.38, 1.66],
    [0.78, 0.88],
    [1.16, 0.44],
    [1.50, 0],
  ]);
  const heroMesh = createPaperCard(heroShape, { depth: 0.06, frontMat: heroConeMat, edgeMat });
  cardHero.add(heroMesh);
  archGroup.add(cardHero);

  // Foothill green shoulder in front of hero volcano (z = +0.24)
  const cardFoothill = createHingedCardGroup({ width: 2.3, y: 0, z: 0.24, tabMat });
  const footShape = shapeFromPoints([
    [-1.38, 0],
    [-0.95, 0.56],
    [-0.45, 0.44],
    [-0.12, 0.34],
    [0.44, 0.68],
    [0.98, 0.36],
    [1.32, 0],
  ], true);
  cardFoothill.add(createPaperCard(footShape, { depth: 0.05, frontMat: foothillMat, edgeMat }));
  archGroup.add(cardFoothill);

  // 3. Layered Ocean Wave Strips (placed cleanly in front at z = +0.48..+1.10; lower height in S10-12)
  const waveMats = [
    createPaperMaterial({ map: createPaperWashTexture("#3B8EA5", "#246175", { seed: 21 }), ragMaps }),
    createPaperMaterial({ map: createPaperWashTexture("#2F7B91", "#1B4B5C", { seed: 22 }), ragMaps }),
    createPaperMaterial({ map: createPaperWashTexture("#225B70", "#163948", { seed: 23 }), ragMaps }),
  ];

  const waveCards = [];
  for (let i = 0; i < 3; i++) {
    const z = 0.48 + i * 0.24;
    const grp = createHingedCardGroup({ width: 3.4, y: 0, z, tabMat });
    const pts = [[-2.05, 0]];
    const steps = 16;
    for (let s = 0; s <= steps; s++) {
      const px = lerp(-2.05, 2.05, s / steps);
      const py = 0.16 + (2 - i) * 0.045 + Math.sin(s * 1.15 + i * 1.7) * 0.055;
      pts.push([px, py]);
    }
    pts.push([2.05, 0]);
    const wMesh = createPaperCard(shapeFromPoints(pts, true), {
      depth: 0.04,
      frontMat: waveMats[i],
      edgeMat,
    });
    grp.add(wMesh);
    archGroup.add(grp);
    waveCards.push({ grp, baseZ: z, idx: i });
  }

  // 4. Cut-paper Clouds & Gentle Crater Steam
  const cloudMat = createPaperMaterial({
    color: PALETTE.cloudPaper,
    emissive: "#FFF7EA",
    emissiveIntensity: 0.22,
    ragMaps,
    roughness: 0.9,
  });
  const clouds = [];
  const cloudDefs = [
    { x: -1.1, y: 2.35, z: -0.78, s: 0.85, speed: 0.08, seed: 1 },
    { x: 0.95, y: 2.65, z: -0.32, s: 0.95, speed: -0.06, seed: 2 },
    { x: -0.4, y: 2.95, z: 0.28, s: 0.72, speed: 0.05, seed: 3 },
  ];
  for (const cd of cloudDefs) {
    const cShape = new THREE.Shape();
    cShape.moveTo(-0.55, 0);
    cShape.quadraticCurveTo(-0.58, 0.28, -0.28, 0.28);
    cShape.quadraticCurveTo(-0.1, 0.52, 0.16, 0.34);
    cShape.quadraticCurveTo(0.45, 0.42, 0.52, 0.16);
    cShape.quadraticCurveTo(0.58, 0, 0.38, 0);
    cShape.closePath();
    const m = createPaperCard(cShape, { depth: 0.035, frontMat: cloudMat, edgeMat });
    m.scale.setScalar(cd.s);
    m.position.set(cd.x, cd.y, cd.z);
    archGroup.add(m);
    clouds.push({ mesh: m, ...cd });
  }

  // Crater steam puffs (6 looped deterministic paper puffs)
  const steamMat = createPaperMaterial({
    color: "#F6EFE2",
    ragMaps,
    transparent: true,
    opacity: 0.75,
  });
  const steamPuffs = [];
  const rng = mulberry32(404);
  for (let i = 0; i < 6; i++) {
    const r = 0.09 + rng() * 0.07;
    const s = new THREE.Shape();
    s.absarc(0, 0, r, 0, Math.PI * 2, false);
    const puff = createPaperCard(s, { depth: 0.025, frontMat: steamMat.clone(), edgeMat: null });
    archGroup.add(puff);
    steamPuffs.push({ mesh: puff, phase: i / 6, drift: (rng() - 0.5) * 0.24 });
  }

  // Subsurface fracture line glow under book base (lights up S2: 7.75s–13.4s)
  const crackMat = createPaperMaterial({
    color: PALETTE.magmaHot,
    emissive: PALETTE.magmaHot,
    emissiveIntensity: 0,
    roughness: 0.5,
  });
  const crackStrip = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.035, 0.12), crackMat);
  crackStrip.position.set(0, -0.02, 0.2);
  root.add(crackStrip);

  function update(t, state = {}) {
    // Book opens cleanly like a real pop-up folio from closed (rightWing folded onto leftWing)
    // to flat open spread (0.05s -> 0.85s) so the embossed cover is visible right in the 0-1s hook!
    const bookOpen = smoothstep(seg(t, 0.05, 0.85));
    leftWing.rotation.z = 0;
    rightWing.rotation.z = lerp(Math.PI * 0.94, 0, bookOpen);
    rightWing.position.y = 0.03 + 0.095 * (1 - bookOpen);

    // Book splits open permanently once the subterranean cross-section opens (t >= 13.0s)
    // so S12 full overview reveals both surface island and subterranean engine unobstructed.
    const splitOut = smoothstep(seg(t, 13.0, 14.6));
    leftWing.position.x = lerp(-0.12, -2.95, splitOut);
    rightWing.position.x = lerp(0.12, 2.95, splitOut);
    bookGroup.visible = splitOut < 0.99;

    // Pop-up archipelago cards fold up cleanly in S1 (0.70s .. 2.85s),
    // retract during deep underground shots (13.4 .. 86.0),
    // and re-open cleanly for S10-S12!
    const archVisibility = 1 - smoothstep(seg(t, 13.4, 15.0)) * (1 - smoothstep(seg(t, 85.5, 87.5)));
    archGroup.visible = archVisibility > 0.01;
    // Hide hero front mountain during cutaway/conduit shots, restoring calmly in S10+
    const heroFade = 1 - smoothstep(seg(t, 13.4, 14.6)) * (1 - smoothstep(seg(t, 85.5, 87.5)));
    const footFade = archVisibility * (1 - smoothstep(seg(t, 99.5, 102.0)));

    const fBack = popHinge(t, 0.65, 0.65) * archVisibility;
    const fMid = popHinge(t, 1.05, 0.65) * archVisibility;
    const fHero = popHinge(t, 1.45, 0.72) * heroFade;
    const fFoot = popHinge(t, 1.85, 0.65) * footFade;

    setFoldState(cardBack, fBack, -1);
    setFoldState(cardMidLeft, fMid, -1);
    setFoldState(cardHero, fHero, -1);
    setFoldState(cardFoothill, fFoot, -1);

    // S2 subtle tectonic tremor (7.75s -> 13.5s) & S8 summit tremble (74.2s -> 80.37s)
    const tremorS2 = smoothstep(seg(t, 7.75, 9.2)) * (1 - smoothstep(seg(t, 13.0, 13.6)));
    const tremorS8 = smoothstep(seg(t, 74.2, 79.4)) * (1 - smoothstep(seg(t, 79.55, 79.7)));
    const shakeAmp = tremorS2 * 0.025 + tremorS8 * 0.032;
    archGroup.position.x = Math.sin(t * 36.0) * shakeAmp;
    archGroup.position.y = 0.09 + Math.cos(t * 29.0) * shakeAmp * 0.45;

    // S8 summit dome "breathing" expansion before eruption (74.2 -> 80.37)
    const breatheEnv = smoothstep(seg(t, 74.2, 76.0)) * (1 - smoothstep(seg(t, 80.35, 81.2)));
    const pulse = 0.5 + 0.5 * Math.sin((t - 74.2) * 2.1);
    const swell = breatheEnv * (0.04 + 0.055 * pulse);
    cardHero.scale.set(1 + swell * 0.5, 1 + swell * 1.15, 1);

    // Waves pop up & oscillate continuously, then fold away smoothly before terraces occupy z=0.36..0.94
    const waveStay = archVisibility * (1 - smoothstep(seg(t, 98.5, 100.8)));
    for (const w of waveCards) {
      const fW = popHinge(t, 1.7 + w.idx * 0.22, 0.58) * waveStay;
      setFoldState(w.grp, fW, 1);
      w.grp.position.x = Math.sin(t * (1.2 + w.idx * 0.25) + w.idx * 1.4) * (0.08 + tremorS2 * 0.05);
      w.grp.position.y = Math.cos(t * 1.6 + w.idx * 2.1) * 0.022;
    }

    // Drifting clouds
    for (const c of clouds) {
      const pop = smoothstep(seg(t, 1.7 + c.seed * 0.2, 2.5 + c.seed * 0.2)) * archVisibility;
      c.mesh.visible = pop > 0.01;
      const wrappedX = ((c.x + c.speed * t + 2.4) % 4.8) - 2.4;
      c.mesh.position.x = wrappedX;
      c.mesh.position.y = c.y + Math.sin(t * 0.7 + c.seed) * 0.05;
      c.mesh.scale.setScalar(c.s * pop);
    }

    // Gentle crater steam puffs (active during calm S1-S2 & post-eruption S11-S12)
    const steamOn =
      smoothstep(seg(t, 2.3, 3.2)) *
      (1 - smoothstep(seg(t, 13.0, 14.0))) +
      smoothstep(seg(t, 102.0, 104.0)) * 0.65;
    for (const p of steamPuffs) {
      const life = (t * 0.28 + p.phase) % 1;
      p.mesh.visible = steamOn > 0.05;
      p.mesh.position.set(
        p.drift * life + Math.sin(t * 1.3 + p.phase * 6) * 0.04,
        1.98 + life * 0.95,
        0.04
      );
      const sc = (0.55 + life * 1.25) * clamp(steamOn, 0, 1);
      p.mesh.scale.setScalar(sc);
      p.mesh.material.opacity = (1 - life) * 0.65 * clamp(steamOn, 0, 1);
    }

    // Subsurface crack glow during S2
    crackMat.emissiveIntensity = tremorS2 * 1.45;
    crackStrip.visible = tremorS2 > 0.02;

    if (state.assetMode) {
      bookGroup.visible = true;
      leftWing.rotation.z = 0;
      rightWing.rotation.z = 0;
      leftWing.position.set(-0.12, 0.03, 0);
      rightWing.position.set(0.12, 0.03, 0);
      archGroup.visible = true;
      archGroup.position.set(0, 0.09, 0);
      setFoldState(cardBack, 1, -1);
      setFoldState(cardMidLeft, 1, -1);
      setFoldState(cardHero, 1, -1);
      setFoldState(cardFoothill, 1, -1);
      for (const w of waveCards) {
        setFoldState(w.grp, 1, 1);
      }
      for (const c of clouds) {
        c.mesh.visible = true;
        c.mesh.scale.setScalar(c.s);
      }
    }
  }

  return { root, update };
}
