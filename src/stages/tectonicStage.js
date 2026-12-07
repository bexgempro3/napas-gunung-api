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

  // Flux melting luminous heart inside mantle (z = -0.34, lights up sharply at S5: 42..48s)
  const fluxMat = createPaperMaterial({
    color: PALETTE.magmaHot,
    emissive: PALETTE.magmaCore,
    emissiveIntensity: 0.2,
    roughness: 0.55,
  });
  const fluxShape = shapeFromPoints([
    [-0.55, -2.95],
    [-0.85, -2.35],
    [-0.35, -1.75],
    [0.55, -1.65],
    [0.92, -2.25],
    [0.48, -2.92],
  ], true);
  const fluxCard = createPaperCard(fluxShape, {
    depth: 0.06,
    frontMat: fluxMat,
    edgeMat,
  });
  fluxCard.position.set(0.2, 0, -0.34);
  root.add(fluxCard);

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

  // Conveyor-belt strata notches on oceanic slab so movement is visually unmistakable!
  const notchMat = createPaperMaterial({ color: "#4B6278", ragMaps });
  const slabNotches = [];
  for (let i = 0; i < 8; i++) {
    const nShape = shapeFromPoints([
      [-0.08, -0.35],
      [0.08, -0.35],
      [0.14, 0.02],
      [-0.02, 0.02],
    ]);
    const notch = createPaperCard(nShape, {
      depth: 0.03,
      frontMat: notchMat,
      edgeMat,
    });
    notch.position.set(0, 0, 0.055);
    slabGroup.add(notch);
    slabNotches.push({ mesh: notch, offset: i / 8 });
  }

  // Trapped seawater pockets (riding down slab) & released water droplets rising into mantle!
  const waterDotMat = createPaperMaterial({
    color: PALETTE.waterDrop,
    emissive: "#48C5DC",
    emissiveIntensity: 0.75,
    roughness: 0.35,
  });
  const dropletShape = new THREE.Shape();
  dropletShape.moveTo(0, 0.11);
  dropletShape.quadraticCurveTo(0.085, -0.02, 0, -0.09);
  dropletShape.quadraticCurveTo(-0.085, -0.02, 0, 0.11);

  const droplets = [];
  const rng = mulberry32(606);
  for (let i = 0; i < 12; i++) {
    const m = createPaperCard(dropletShape, {
      depth: 0.04,
      frontMat: waterDotMat,
      edgeMat,
    });
    m.position.set(0, 0, 0.18);
    root.add(m);
    droplets.push({
      mesh: m,
      phase: i / 12,
      jitterX: (rng() - 0.5) * 0.35,
      scale: 0.72 + rng() * 0.45,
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
    const fluxHold = lerp(0.2, 1.38, fluxIgnite);
    fluxMat.emissiveIntensity = fluxHold + Math.sin(t * 3.1) * 0.14 * fluxIgnite;
    fluxCard.scale.setScalar(1 + 0.08 * fluxIgnite * Math.sin(t * 2.4));

    // Droplets ride down the -34° basalt slab, then detach upward into the mantle!
    const releaseBoost = smoothstep(seg(t, 41.2, 43.2));
    for (const d of droplets) {
      const cycle = (t * 0.16 + d.phase) % 1;
      // 0..0.58: riding down slab from (-2.4, -0.05) to (+0.25, -2.55)
      // 0.58..1.0: rising vertically into flux zone (+0.25, -2.55) -> (+0.35, -1.75)
      let px, py, sc;
      if (cycle < 0.58) {
        const k = cycle / 0.58;
        px = lerp(-2.35, 0.22, k) + d.jitterX * 0.25;
        py = lerp(-0.18, -2.52, k);
        sc = d.scale;
      } else {
        const k = (cycle - 0.58) / 0.42;
        const riseK = smoothstep(k);
        px = lerp(0.22, 0.32 + d.jitterX, riseK) + Math.sin(t * 3.2 + d.phase * 12) * 0.04;
        py = lerp(-2.52, -1.78, riseK);
        sc = d.scale * (1 + 0.35 * releaseBoost) * (1 - Math.max(0, (k - 0.72) / 0.28));
      }
      d.mesh.position.set(px, py, 0.18);
      d.mesh.scale.setScalar(Math.max(0.01, sc));
      d.mesh.rotation.z = cycle < 0.58 ? -0.59 : Math.sin(t * 4 + d.phase * 8) * 0.12;
    }
  }

  return { root, update };
}
