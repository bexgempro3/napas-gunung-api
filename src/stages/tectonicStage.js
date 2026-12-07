import * as THREE from "three";
import { PALETTE } from "../palette.js";
import { clamp, lerp, mulberry32, seg, smoothstep } from "../math.js";
import {
  createPaperCard,
  createPaperMaterial,
  shapeFromPoints,
} from "../paperMesh.js";
import { createPaperWashTexture } from "../textures.js";

export function buildTectonicStage({ ragMaps, edgeMat }) {
  const root = new THREE.Group();
  root.name = "tectonicStage";

  // Shadowbox subterranean backdrop card (z = -1.35)
  const backdropMat = createPaperMaterial({
    map: createPaperWashTexture("#1B212C", "#4A1C14", {
      seed: 51,
      strata: false,
      bottomDarken: 0.1,
      topHighlight: 0.05,
    }),
    ragMaps,
    roughness: 0.94,
  });
  const bgShape = shapeFromPoints([
    [-3.4, -4.6],
    [3.4, -4.6],
    [3.4, 0.1],
    [-3.4, 0.1],
  ]);
  const bgCard = createPaperCard(bgShape, {
    depth: 0.06,
    frontMat: backdropMat,
    edgeMat,
    receiveShadow: true,
  });
  bgCard.position.set(0, 0, -1.35);
  root.add(bgCard);

  // Hot upper mantle radiant zone (z = -0.58)
  const mantleMat = createPaperMaterial({
    map: createPaperWashTexture("#6A281A", "#B83B19", { seed: 52, strata: true, strataCount: 4 }),
    ragMaps,
    emissive: "#9E2A0E",
    emissiveIntensity: 0.25,
    roughness: 0.85,
  });
  const mantleShape = shapeFromPoints([
    [-3.2, -4.45],
    [3.2, -4.45],
    [3.2, -1.15],
    [-3.2, -1.15],
  ]);
  const mantleCard = createPaperCard(mantleShape, {
    depth: 0.06,
    frontMat: mantleMat,
    edgeMat,
  });
  mantleCard.position.set(0, 0, -0.58);
  root.add(mantleCard);

  // Flux melting multi-layer luminous rock zone inside mantle (z = -0.34..-0.24, lights up sharply at S5: 42..48s)
  const fluxOuterMat = createPaperMaterial({
    map: createPaperWashTexture("#C43612", "#7E1A0C", { seed: 57 }),
    ragMaps,
    emissive: "#B8340F",
    emissiveIntensity: 0.25,
    roughness: 0.72,
  });
  const fluxMidMat = createPaperMaterial({
    map: createPaperWashTexture("#FF6E1A", "#CC320E", { seed: 58 }),
    ragMaps,
    emissive: "#FF571A",
    emissiveIntensity: 0.28,
    roughness: 0.58,
  });
  const fluxCoreMat = createPaperMaterial({
    color: PALETTE.magmaCore,
    emissive: PALETTE.magmaCore,
    emissiveIntensity: 0.3,
    roughness: 0.45,
  });

  const fluxGroup = new THREE.Group();
  fluxGroup.position.set(0.22, -2.18, -0.34);
  root.add(fluxGroup);

  const fluxOuter = createPaperCard(
    shapeFromPoints([
      [-0.78, -0.58],
      [-0.95, 0.02],
      [-0.36, 0.62],
      [0.48, 0.68],
      [0.98, 0.12],
      [0.62, -0.56],
    ], true),
    { depth: 0.05, frontMat: fluxOuterMat, edgeMat }
  );
  fluxGroup.add(fluxOuter);

  const fluxMid = createPaperCard(
    shapeFromPoints([
      [-0.48, -0.35],
      [-0.62, 0.04],
      [-0.2, 0.42],
      [0.34, 0.44],
      [0.64, 0.06],
      [0.36, -0.36],
    ], true),
    { depth: 0.04, frontMat: fluxMidMat, edgeMat: null }
  );
  fluxMid.position.z = 0.05;
  fluxGroup.add(fluxMid);

  const fluxCore = createPaperCard(
    shapeFromPoints([
      [-0.22, -0.18],
      [-0.28, 0.06],
      [0.02, 0.26],
      [0.28, 0.04],
      [0.16, -0.2],
    ], true),
    { depth: 0.03, frontMat: fluxCoreMat, edgeMat: null }
  );
  fluxCore.position.z = 0.095;
  fluxGroup.add(fluxCore);

  // Ocean basin water strip above oceanic plate (z = -0.18)
  const trenchWaterMat = createPaperMaterial({
    map: createPaperWashTexture("#3B8EA5", "#1C495B", { seed: 53 }),
    ragMaps,
    transparent: true,
    opacity: 0.92,
  });
  const waterShape = shapeFromPoints([
    [-3.2, -0.55],
    [-0.95, -0.55],
    [-0.25, -0.95],
    [-0.1, -0.02],
    [-3.2, -0.02],
  ]);
  const waterCard = createPaperCard(waterShape, {
    depth: 0.05,
    frontMat: trenchWaterMat,
    edgeMat,
  });
  waterCard.position.set(0, 0, -0.18);
  root.add(waterCard);

  // Continental Granite Wedge (right side, z = -0.10)
  const continentalMat = createPaperMaterial({
    map: createPaperWashTexture("#C78A58", "#8B5438", { seed: 54, strata: true, strataCount: 7 }),
    ragMaps,
  });
  const contShape = shapeFromPoints([
    [-0.52, -0.92],
    [-0.08, -0.04],
    [3.2, -0.04],
    [3.2, -1.25],
    [0.25, -1.25],
  ]);
  const continentalCard = createPaperCard(contShape, {
    depth: 0.08,
    frontMat: continentalMat,
    edgeMat,
  });
  continentalCard.position.set(0, 0, -0.10);
  root.add(continentalCard);

  // Subducting Oceanic Basalt Slab (inclined at -34 deg, z = +0.06)
  const slabGroup = new THREE.Group();
  slabGroup.position.set(-1.35, -0.68, 0.06);
  slabGroup.rotation.z = -0.59; // ~ -33.8 degrees downward dive
  root.add(slabGroup);

  const basaltMat = createPaperMaterial({
    map: createPaperWashTexture("#2B3D4F", "#1A242E", { seed: 55, strata: true, strataCount: 4 }),
    ragMaps,
  });
  const slabShape = shapeFromPoints([
    [-2.8, -0.42],
    [3.1, -0.42],
    [3.35, -0.18],
    [3.1, 0.05],
    [-2.8, 0.05],
  ]);
  const slabCard = createPaperCard(slabShape, {
    depth: 0.08,
    frontMat: basaltMat,
    edgeMat,
  });
  slabGroup.add(slabCard);

  // Thin wet sediment band riding top of basalt slab (z offset inside slab)
  const wetRimMat = createPaperMaterial({
    color: "#4C8DA1",
    ragMaps,
    emissive: "#245C6E",
    emissiveIntensity: 0.2,
  });
  const wetRimShape = shapeFromPoints([
    [-2.75, 0.05],
    [3.05, 0.05],
    [3.05, 0.14],
    [-2.75, 0.14],
  ]);
  const wetRimCard = createPaperCard(wetRimShape, {
    depth: 0.05,
    frontMat: wetRimMat,
    edgeMat: null,
  });
  wetRimCard.position.set(0, 0, 0.02);
  slabGroup.add(wetRimCard);

  // Subtle basalt fault ribs along oceanic slab (toned closely to #2B3D4F so they read as geological layers, not dominoes)
  const notchMat = createPaperMaterial({ color: "#384E63", ragMaps, roughness: 0.9 });
  const slabNotches = [];
  for (let i = 0; i < 8; i++) {
    const nShape = shapeFromPoints([
      [-0.04, -0.36],
      [0.04, -0.36],
      [0.18, 0.02],
      [0.1, 0.02],
    ]);
    const notch = createPaperCard(nShape, {
      depth: 0.02,
      frontMat: notchMat,
      edgeMat: null,
    });
    notch.position.set(0, 0, 0.052);
    slabGroup.add(notch);
    slabNotches.push({ mesh: notch, offset: i / 8 });
  }

  // Trapped seawater pockets (riding down slab) & released water droplets rising into mantle!
  const waterDotMat = createPaperMaterial({
    color: "#7CE0F0",
    emissive: "#38B6CE",
    emissiveIntensity: 0.58,
    roughness: 0.4,
  });
  const dropletShape = new THREE.Shape();
  dropletShape.moveTo(0, 0.095);
  dropletShape.quadraticCurveTo(0.072, -0.015, 0, -0.075);
  dropletShape.quadraticCurveTo(-0.072, -0.015, 0, 0.095);

  const droplets = [];
  const rng = mulberry32(606);
  for (let i = 0; i < 12; i++) {
    const m = createPaperCard(dropletShape, {
      depth: 0.032,
      frontMat: waterDotMat,
      edgeMat,
    });
    m.position.set(0, 0, 0.18);
    root.add(m);
    droplets.push({
      mesh: m,
      phase: i / 12,
      laneSpread: lerp(-0.55, 0.55, rng()),
      arcHeight: 0.65 + rng() * 0.45,
      scale: 0.68 + rng() * 0.35,
    });
  }

  // Front cutaway masking border cards (z = +0.26) framing the diorama cleanly like a shadowbox
  const frameMat = createPaperMaterial({
    map: createPaperWashTexture("#2A2524", "#1B1819", { seed: 56 }),
    ragMaps,
  });
  const leftFrame = createPaperCard(
    shapeFromPoints([
      [-3.5, -4.65],
      [-2.75, -4.65],
      [-2.75, 0.1],
      [-3.5, 0.1],
    ]),
    { depth: 0.06, frontMat: frameMat, edgeMat }
  );
  leftFrame.position.set(0, 0, 0.26);
  root.add(leftFrame);

  const rightFrame = createPaperCard(
    shapeFromPoints([
      [2.75, -4.65],
      [3.5, -4.65],
      [3.5, 0.1],
      [2.75, 0.1],
    ]),
    { depth: 0.06, frontMat: frameMat, edgeMat }
  );
  rightFrame.position.set(0, 0, 0.26);
  root.add(rightFrame);

  function update(t, state = {}) {
    // Subduction cutaway visibility: subtly revealed as camera descends (t >= 11.5s) and stays for overview
    const active = smoothstep(seg(t, 11.5, 13.6));
    root.visible = state.assetMode || active > 0.01;
    if (!root.visible) return;

    // Continuous deterministic motion of slab notches along dive vector
    const diveSpeed = 0.085;
    for (const n of slabNotches) {
      const u = (n.offset + t * diveSpeed) % 1;
      n.mesh.position.x = lerp(-2.45, 2.85, u);
    }

    // Subtle mechanical push & buckle on continental wedge during subduction
    const slabPush = Math.sin(t * 1.4) * 0.012;
    continentalCard.position.y = slabPush;

    // Flux melting zone glows vibrantly when water detaches (t: 42.0 -> 58.0s), stays warmly lit after
    const fluxIgnite = smoothstep(seg(t, 42.2, 46.5));
    const pulse = Math.sin(t * 3.1) * 0.12 * fluxIgnite;
    fluxOuterMat.emissiveIntensity = lerp(0.22, 0.85, fluxIgnite) + pulse;
    fluxMidMat.emissiveIntensity = lerp(0.28, 1.15, fluxIgnite) + pulse;
    fluxCoreMat.emissiveIntensity = lerp(0.32, 1.38, fluxIgnite) + pulse;
    fluxGroup.scale.setScalar(1 + 0.07 * fluxIgnite * Math.sin(t * 2.4));

    // Droplets ride down the -34° basalt slab, then detach upward into the mantle!
    const releaseBoost = smoothstep(seg(t, 41.2, 43.2));
    for (const d of droplets) {
      const cycle = (t * 0.155 + d.phase) % 1;
      let px, py, sc;
      if (cycle < 0.56) {
        const k = cycle / 0.56;
        px = lerp(-2.35, 0.22, k) + d.laneSpread * 0.14;
        py = lerp(-0.18, -2.5, k);
        sc = d.scale;
      } else {
        const k = (cycle - 0.56) / 0.44;
        const riseK = smoothstep(k);
        px = lerp(0.22, 0.26 + d.laneSpread, riseK) + Math.sin(t * 3.0 + d.phase * 10) * 0.04;
        py = lerp(-2.48, -2.48 + d.arcHeight, riseK);
        sc = d.scale * (1 + 0.28 * releaseBoost) * (1 - Math.max(0, (k - 0.72) / 0.28));
      }
      d.mesh.position.set(px, py, 0.18 + (d.phase * 0.04));
      d.mesh.scale.setScalar(Math.max(0.01, sc));
      d.mesh.rotation.z = cycle < 0.56 ? -0.59 : Math.sin(t * 3.6 + d.phase * 8) * 0.12;
    }
  }

  return { root, update };
}
