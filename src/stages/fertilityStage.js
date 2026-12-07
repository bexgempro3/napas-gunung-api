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
import { createPaperWashTexture, createTerraceTexture } from "../textures.js";

export function buildFertilityStage({ ragMaps, edgeMat }) {
  const root = new THREE.Group();
  root.name = "fertilityStage";

  const tabMat = createPaperMaterial({ color: "#4D4339", ragMaps, roughness: 0.92 });

  // Solid volcanic plateau plinth spanning z=-0.36..+0.96 and y=-0.05..+0.09
  // so surface terraces connect seamlessly to the subterranean cutaway with zero gap.
  const plinthMat = createPaperMaterial({ color: "#362E28", ragMaps, roughness: 0.92 });
  const plinth = new THREE.Mesh(new THREE.BoxGeometry(5.5, 0.14, 1.32), plinthMat);
  plinth.position.set(0, 0.02, 0.30);
  plinth.castShadow = true;
  plinth.receiveShadow = true;
  root.add(plinth);

  // 1. Dark mineral volcanic soil apron folding onto lower slopes (z = +0.28)
  const soilMat = createPaperMaterial({
    map: createPaperWashTexture("#433830", "#2A221D", { seed: 91, strata: false }),
    ragMaps,
  });
  const soilCard = createHingedCardGroup({ width: 2.8, y: 0.09, z: 0.28, tabMat });
  soilCard.add(
    createPaperCard(
      shapeFromPoints([
        [-1.62, 0],
        [-0.95, 0.85],
        [-0.3, 0.55],
        [0.45, 0.88],
        [1.52, 0],
      ], true),
      { depth: 0.05, frontMat: soilMat, edgeMat }
    )
  );
  root.add(soilCard);

  // 2. Rain Clouds + Tilted Cut-Paper Rain Dashes (S10-S11: 96.5s -> 103.5s)
  const rainCloudMat = createPaperMaterial({
    map: createPaperWashTexture("#6D7D8C", "#485563", { seed: 92 }),
    ragMaps,
  });
  const cloudGroup = new THREE.Group();
  cloudGroup.position.set(0, 2.55, 0.45);
  root.add(cloudGroup);

  const cloudPositions = [-0.88, 0.05, 0.95];
  const rClouds = [];
  for (let i = 0; i < cloudPositions.length; i++) {
    const cs = new THREE.Shape();
    cs.moveTo(-0.52, 0);
    cs.quadraticCurveTo(-0.54, 0.26, -0.25, 0.27);
    cs.quadraticCurveTo(-0.04, 0.48, 0.2, 0.31);
    cs.quadraticCurveTo(0.46, 0.36, 0.5, 0.14);
    cs.quadraticCurveTo(0.52, 0, 0.35, 0);
    cs.closePath();
    const m = createPaperCard(cs, { depth: 0.04, frontMat: rainCloudMat, edgeMat });
    m.position.set(cloudPositions[i], (i % 2) * 0.14, i * 0.06);
    cloudGroup.add(m);
    rClouds.push(m);
  }

  const rainMat = createPaperMaterial({
    color: "#B4F0FF",
    emissive: "#8AE0ED",
    emissiveIntensity: 0.92,
    roughness: 0.25,
  });
  const dropShape = shapeFromPoints([
    [-0.016, 0],
    [0.016, 0],
    [0.022, 0.2],
    [-0.01, 0.2],
  ]);
  const rainDrops = [];
  const rng = mulberry32(909);
  for (let i = 0; i < 28; i++) {
    const m = createPaperCard(dropShape, {
      depth: 0.015,
      frontMat: rainMat,
      edgeMat: null,
      castShadow: false,
      receiveShadow: false,
    });
    m.rotation.z = -0.16;
    root.add(m);
    rainDrops.push({
      mesh: m,
      x: lerp(-1.25, 1.25, rng()),
      phase: rng(),
      speed: 0.72 + rng() * 0.32,
      z: 0.42 + rng() * 0.25,
    });
  }

  // 3. 5 Stepped Pop-Up Emerald Rice Terrace Cards (z = +0.36 .. +0.76)
  const terraceTex = createTerraceTexture(303);
  const terraceMat = createPaperMaterial({ map: terraceTex, ragMaps, roughness: 0.85 });
  const terraceLightMat = createPaperMaterial({
    map: createPaperWashTexture("#80B45D", "#4B7843", { seed: 94 }),
    ragMaps,
  });

  const terraceDefs = [
    { z: 0.36, w: 2.5, h: 0.74, shiftX: -0.15, delay: 100.8, mat: terraceMat },
    { z: 0.48, w: 2.1, h: 0.62, shiftX: 0.22, delay: 101.25, mat: terraceLightMat },
    { z: 0.60, w: 1.75, h: 0.50, shiftX: -0.25, delay: 101.7, mat: terraceMat },
    { z: 0.72, w: 1.35, h: 0.38, shiftX: 0.30, delay: 102.15, mat: terraceLightMat },
    { z: 0.84, w: 0.98, h: 0.28, shiftX: -0.05, delay: 102.6, mat: terraceMat },
  ];
  const terraces = [];
  for (const td of terraceDefs) {
    const grp = createHingedCardGroup({ width: td.w * 0.7, y: 0.09, z: td.z, tabMat });
    const shape = shapeFromPoints([
      [-td.w * 0.5, 0],
      [-td.w * 0.34, td.h * 0.88],
      [0, td.h],
      [td.w * 0.36, td.h * 0.82],
      [td.w * 0.5, 0],
    ], true);
    const mesh = createPaperCard(shape, { depth: 0.045, frontMat: td.mat, edgeMat });
    mesh.position.x = td.shiftX;
    grp.add(mesh);
    root.add(grp);
    terraces.push({ grp, delay: td.delay });
  }

  // 4. Cut-paper Trees & Miniature Indonesian Village Houses (z = +0.52 .. +0.92)
  const treeMat = createPaperMaterial({ color: PALETTE.foliageDeep, ragMaps });
  const houseWallMat = createPaperMaterial({ color: "#F2E6D2", ragMaps });
  const roofMat = createPaperMaterial({ color: PALETTE.terracotta, ragMaps });

  const trees = [];
  const treeCoords = [
    [-1.02, 0.42], [-0.72, 0.68], [-0.42, 0.54], [0.18, 0.78],
    [0.54, 0.62], [0.88, 0.50], [1.05, 0.40], [-0.88, 0.88],
    [-0.12, 0.90], [0.38, 0.88], [0.76, 0.76], [-0.55, 0.82],
  ];
  const treeShape = shapeFromPoints([
    [-0.08, 0],
    [-0.11, 0.16],
    [0, 0.34],
    [0.11, 0.16],
    [0.08, 0],
  ], true);
  for (let i = 0; i < treeCoords.length; i++) {
    const [tx, tz] = treeCoords[i];
    const grp = createHingedCardGroup({ width: 0.12, y: 0.09, z: tz, tabMat: null });
    grp.position.x = tx;
    const mesh = createPaperCard(treeShape, { depth: 0.03, frontMat: treeMat, edgeMat });
    mesh.scale.setScalar(0.8 + (i % 3) * 0.25);
    grp.add(mesh);
    root.add(grp);
    trees.push({ grp, delay: 102.9 + i * 0.12, phase: i });
  }

  const houses = [];
  const houseCoords = [
    [-0.36, 0.92],
    [0.12, 0.94],
    [0.52, 0.88],
  ];
  for (let i = 0; i < houseCoords.length; i++) {
    const [hx, hz] = houseCoords[i];
    const grp = createHingedCardGroup({ width: 0.2, y: 0.09, z: hz, tabMat: null });
    grp.position.x = hx;
    const wall = createPaperCard(
      shapeFromPoints([
        [-0.09, 0],
        [-0.09, 0.12],
        [0.09, 0.12],
        [0.09, 0],
      ]),
      { depth: 0.05, frontMat: houseWallMat, edgeMat }
    );
    const roof = createPaperCard(
      shapeFromPoints([
        [-0.125, 0.11],
        [0, 0.22],
        [0.125, 0.11],
      ]),
      { depth: 0.06, frontMat: roofMat, edgeMat }
    );
    roof.position.z = 0.005;
    grp.add(wall, roof);
    root.add(grp);
    houses.push({ grp, delay: 103.5 + i * 0.2 });
  }

  function update(t, state = {}) {
    const active = smoothstep(seg(t, 86.0, 88.0));
    root.visible = state.assetMode || active > 0.01;
    if (!root.visible) return;
    plinth.scale.set(1, 1, 1);
    plinth.position.set(0, 0.02, 0.30);

    // Dark volcanic soil layer folds up smoothly (87.5 -> 90.0s)
    const fSoil = popHinge(t, 87.5, 0.8);
    setFoldState(soilCard, fSoil, 1);

    // Rain clouds fold/slide in (97.8 -> 103.2s), fade out as sun returns (103.2 -> 105.2s)
    const rainWin = smoothstep(seg(t, 97.6, 99.0)) * (1 - smoothstep(seg(t, 103.2, 105.0)));
    cloudGroup.visible = rainWin > 0.01;
    for (let i = 0; i < rClouds.length; i++) {
      rClouds[i].position.x = cloudPositions[i] + Math.sin(t * 0.9 + i) * 0.06;
      rClouds[i].scale.setScalar(rainWin);
    }

    const dropWin = smoothstep(seg(t, 98.8, 99.8)) * (1 - smoothstep(seg(t, 103.0, 104.5)));
    for (const rd of rainDrops) {
      rd.mesh.visible = dropWin > 0.02;
      const cycle = (t * rd.speed + rd.phase) % 1;
      rd.mesh.position.set(rd.x - cycle * 0.18, lerp(2.55, 0.12, cycle), rd.z);
      rd.mesh.scale.setScalar(dropWin);
    }

    // Terraced paddies, trees & houses fold up sequentially (100.8s -> 105.2s)
    for (const tr of terraces) {
      setFoldState(tr.grp, popHinge(t, tr.delay, 0.65), 1);
    }
    for (const tree of trees) {
      setFoldState(tree.grp, popHinge(t, tree.delay, 0.55), 1);
      tree.grp.rotation.z = Math.sin(t * 1.8 + tree.phase) * 0.04;
    }
    for (const hs of houses) {
      setFoldState(hs.grp, popHinge(t, hs.delay, 0.55), 1);
    }

    if (state.assetMode) {
      root.visible = true;
      plinth.scale.set(0.62, 1, 0.85);
      plinth.position.set(0, 0.02, 0.60);
      setFoldState(soilCard, 1, 1);
      cloudGroup.visible = false;
      for (const rd of rainDrops) rd.mesh.visible = false;
      for (const tr of terraces) setFoldState(tr.grp, 1, 1);
      for (const tree of trees) {
        setFoldState(tree.grp, 1, 1);
        tree.grp.rotation.z = 0;
      }
      for (const hs of houses) setFoldState(hs.grp, 1, 1);
    }
  }

  return { root, update };
}
