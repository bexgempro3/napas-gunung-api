import * as THREE from "three";
import { PALETTE } from "../palette.js";
import { clamp, lerp, mulberry32, seg, smoothstep } from "../math.js";
import {
  createPaperCard,
  createPaperMaterial,
  shapeFromPoints,
} from "../paperMesh.js";
import { createPaperWashTexture } from "../textures.js";

export function buildMagmaStage({ ragMaps, edgeMat }) {
  const root = new THREE.Group();
  root.name = "magmaStage";

  // 1. Cutaway Magma Chamber & Vertical Conduit Backdrop (z = +0.04, strictly in front of crust z=-0.10)
  const scorchedMat = createPaperMaterial({
    map: createPaperWashTexture("#47261E", "#241414", { seed: 71, strata: true }),
    ragMaps,
    roughness: 0.9,
  });

  // Left and right conduit frame jaws framing the vertical channel around x = 0, y: -0.7 .. +1.9
  const leftJaw = createPaperCard(
    shapeFromPoints([
      [-1.35, -0.1],
      [-0.24, -0.1],
      [-0.14, 1.92],
      [-0.32, 1.95],
      [-0.85, 0.85],
    ]),
    { depth: 0.04, frontMat: scorchedMat, edgeMat }
  );
  leftJaw.position.set(0, 0, 0.06);
  root.add(leftJaw);

  const rightJaw = createPaperCard(
    shapeFromPoints([
      [0.24, -0.1],
      [1.35, -0.1],
      [0.88, 0.84],
      [0.32, 1.95],
      [0.14, 1.92],
    ]),
    { depth: 0.04, frontMat: scorchedMat, edgeMat }
  );
  rightJaw.position.set(0, 0, 0.06);
  root.add(rightJaw);

  // Glowing Magma Chamber & Rising Conduit Core (z = +0.10, glowing >= 1.15 for selective bloom)
  const magmaMat = createPaperMaterial({
    color: PALETTE.magmaHot,
    emissive: PALETTE.magmaHot,
    emissiveIntensity: 1.35,
    roughness: 0.38,
  });
  const magmaCoreMat = createPaperMaterial({
    color: PALETTE.magmaCore,
    emissive: PALETTE.magmaCore,
    emissiveIntensity: 1.55,
    roughness: 0.3,
  });

  const chamberShape = shapeFromPoints([
    [-0.68, -0.82],
    [-0.82, -0.45],
    [-0.35, -0.12],
    [0.35, -0.12],
    [0.82, -0.45],
    [0.68, -0.82],
    [0.0, -0.96],
  ], true);
  const chamberMesh = createPaperCard(chamberShape, {
    depth: 0.03,
    frontMat: magmaMat,
    edgeMat: null,
  });
  chamberMesh.position.set(0.05, 0, 0.10);
  root.add(chamberMesh);

  // Rising magma column inside conduit (scales vertically as pressure rises S7)
  const columnGroup = new THREE.Group();
  columnGroup.position.set(0, -0.16, 0.115);
  root.add(columnGroup);
  const colShape = shapeFromPoints([
    [-0.2, 0],
    [-0.12, 2.08],
    [0.12, 2.08],
    [0.2, 0],
  ]);
  const colMesh = createPaperCard(colShape, {
    depth: 0.03,
    frontMat: magmaCoreMat,
    edgeMat: null,
  });
  columnGroup.add(colMesh);

  // 2. Buoyant Magma Blobs rising from flux zone (y=-2.2) into chamber (y=-0.55)
  const blobs = [];
  const rng = mulberry32(808);
  const blobShape = new THREE.Shape();
  blobShape.absarc(0, 0, 0.13, 0, Math.PI * 2, false);
  for (let i = 0; i < 12; i++) {
    const m = createPaperCard(blobShape, {
      depth: 0.04,
      frontMat: i % 2 === 0 ? magmaMat : magmaCoreMat,
      edgeMat,
    });
    root.add(m);
    blobs.push({
      mesh: m,
      phase: i / 12,
      xOff: (rng() - 0.5) * 0.42,
      baseScale: 0.6 + rng() * 0.75,
    });
  }

  // 3. Dissolved Gas Bubbles expanding up conduit (S7: 61s -> 79.6s)
  const bubbleMat = createPaperMaterial({
    color: "#FFF4CC",
    emissive: "#FFD670",
    emissiveIntensity: 1.35,
    roughness: 0.25,
  });
  const bubbleShape = new THREE.Shape();
  bubbleShape.absarc(0, 0, 0.12, 0, Math.PI * 2, false);
  const gasBubbles = [];
  for (let i = 0; i < 24; i++) {
    const m = createPaperCard(bubbleShape, {
      depth: 0.03,
      frontMat: bubbleMat,
      edgeMat: null,
    });
    root.add(m);
    gasBubbles.push({
      mesh: m,
      phase: i / 24,
      laneX: (rng() - 0.5) * 0.18,
      speed: 0.24 + rng() * 0.14,
    });
  }

  // 4. Summit Breathing Dome Cap (seals crater before eruption, swells S8, blasts off at 80.37s)
  const domeGroup = new THREE.Group();
  domeGroup.position.set(0, 1.92, 0.175);
  root.add(domeGroup);
  const domeMat = createPaperMaterial({
    map: createPaperWashTexture("#8A4F34", "#542C1F", { seed: 73 }),
    ragMaps,
  });
  const domeMesh = createPaperCard(
    shapeFromPoints([
      [-0.32, 0],
      [-0.16, 0.22],
      [0.16, 0.22],
      [0.32, 0],
    ], true),
    { depth: 0.06, frontMat: domeMat, edgeMat }
  );
  domeGroup.add(domeMesh);

  // 5. Cut-Paper Eruption Plume, Pressure Rings & Embers (triggered at 80.37s!)
  const plumeGroup = new THREE.Group();
  plumeGroup.position.set(0, 1.98, 0.22);
  root.add(plumeGroup);

  const ashMat = createPaperMaterial({
    map: createPaperWashTexture("#3B3438", "#1E1B1E", { seed: 74 }),
    ragMaps,
    emissive: "#691E0D",
    emissiveIntensity: 0.45,
  });
  const plumeClouds = [];
  const plumeDefs = [
    { x: 0, y: 0.35, z: -0.04, r: 0.48, vy: 1.55, vx: 0.0 },
    { x: -0.28, y: 0.25, z: 0.04, r: 0.42, vy: 1.35, vx: -0.45 },
    { x: 0.28, y: 0.25, z: 0.08, r: 0.44, vy: 1.4, vx: 0.48 },
    { x: -0.14, y: 0.55, z: 0.14, r: 0.56, vy: 1.85, vx: -0.22 },
    { x: 0.16, y: 0.58, z: 0.18, r: 0.54, vy: 1.9, vx: 0.25 },
    { x: 0.0, y: 0.72, z: 0.24, r: 0.68, vy: 2.15, vx: 0.02 },
  ];
  for (const pd of plumeDefs) {
    const pShape = new THREE.Shape();
    pShape.absarc(0, 0, pd.r, 0, Math.PI * 2, false);
    const mesh = createPaperCard(pShape, { depth: 0.05, frontMat: ashMat, edgeMat });
    plumeGroup.add(mesh);
    plumeClouds.push({ mesh, ...pd });
  }

  // Shockwave pressure rings
  const ringMat = new THREE.MeshBasicMaterial({
    color: PALETTE.paperEdge,
    transparent: true,
    opacity: 0.85,
    side: THREE.DoubleSide,
  });
  const rings = [];
  for (let i = 0; i < 3; i++) {
    const rMesh = new THREE.Mesh(new THREE.RingGeometry(0.32, 0.37, 40), ringMat.clone());
    rMesh.position.set(0, 0.15, 0.26 + i * 0.03);
    plumeGroup.add(rMesh);
    rings.push({ mesh: rMesh, delay: i * 0.32 });
  }

  // 32 deterministic flying ember chips
  const emberShape = shapeFromPoints([
    [-0.04, -0.05],
    [0.05, -0.02],
    [0.02, 0.06],
    [-0.05, 0.03],
  ]);
  const embers = [];
  for (let i = 0; i < 32; i++) {
    const em = createPaperCard(emberShape, {
      depth: 0.025,
      frontMat: magmaCoreMat,
      edgeMat: null,
    });
    plumeGroup.add(em);
    const angle = lerp(-0.95, 0.95, rng());
    const speed = 2.2 + rng() * 2.4;
    embers.push({
      mesh: em,
      vx: Math.sin(angle) * speed,
      vy: Math.cos(angle) * speed * 1.15,
      z: (rng() - 0.5) * 0.35,
      spin: (rng() - 0.5) * 8.0,
      delay: rng() * 0.45,
    });
  }

  const eruptPointLight = new THREE.PointLight(PALETTE.magmaHot, 0, 7.5, 1.6);
  eruptPointLight.position.set(0, 1.9, 0.9);
  root.add(eruptPointLight);

  function update(t, state = {}) {
    const conduitVisible =
      smoothstep(seg(t, 45.0, 48.0)) * (1 - smoothstep(seg(t, 88.5, 91.5)));
    const cutawayActive = smoothstep(seg(t, 43.0, 45.5));
    root.visible = state.assetMode || cutawayActive > 0.01;
    if (!root.visible) return;

    // Chamber & conduit reveal during S5-S9, soft fade during S10-S12 (keeps subtle chamber pulse in S12!)
    const overviewReturn = smoothstep(seg(t, 105.0, 108.5));
    const showCutaway = clamp(conduitVisible + overviewReturn * 0.85, 0, 1);

    leftJaw.visible = showCutaway > 0.02;
    rightJaw.visible = showCutaway > 0.02;
    chamberMesh.visible = showCutaway > 0.02;
    const chamberSwell = 0.85 + 0.25 * smoothstep(seg(t, 54.0, 60.5));
    chamberMesh.scale.setScalar(chamberSwell);

    // Rising buoyant magma blobs from flux zone (-2.2) into chamber (-0.55)
    const blobActive = smoothstep(seg(t, 46.5, 49.0));
    for (const b of blobs) {
      const cycle = (t * 0.24 + b.phase) % 1;
      b.mesh.visible = blobActive > 0.02 && (conduitVisible > 0.02 || overviewReturn > 0.05);
      b.mesh.position.set(
        0.15 + b.xOff * (1 - cycle * 0.65) + Math.sin(t * 2.5 + b.phase * 10) * 0.04,
        lerp(-2.25, -0.52, smoothstep(cycle)),
        0.145
      );
      const fadeEnd = 1 - smoothstep(seg(cycle, 0.82, 1.0));
      b.mesh.scale.setScalar(b.baseScale * blobActive * fadeEnd);
    }

    // Rising magma column up vertical shaft (60.9 -> 74.2)
    const riseFrac = smoothstep(seg(t, 60.8, 73.8));
    const columnScaleY = lerp(0.18, 1.02, riseFrac);
    columnGroup.visible = showCutaway > 0.05 && riseFrac > 0.01;
    columnGroup.scale.set(1, columnScaleY, 1);

    // Gas bubbles expanding exponentially near top (61.3 -> 80.3)
    const bubbleShow = smoothstep(seg(t, 61.0, 63.0)) * (1 - smoothstep(seg(t, 82.0, 84.5)));
    for (const gb of gasBubbles) {
      gb.mesh.visible = bubbleShow > 0.02;
      const cycle = (t * gb.speed + gb.phase) % 1;
      const yPos = lerp(-0.55, 1.92, cycle);
      const heightRatio = clamp((yPos + 0.55) / 2.47, 0, 1);
      // Exponential gas expansion as pressure drops near top!
      const radiusScale = lerp(0.24, 1.15, heightRatio * heightRatio) * bubbleShow;
      gb.mesh.position.set(gb.laneX * (1 - heightRatio * 0.35), yPos, 0.155);
      gb.mesh.scale.setScalar(radiusScale);
    }

    // Breathing Summit Dome (swells 74.2..79.61, pauses still 79.61..80.37, blasts open 80.37!)
    const isBeforeErupt = t < 80.37;
    domeGroup.visible =
      showCutaway > 0.05 &&
      (isBeforeErupt || t < 82.0);
    if (isBeforeErupt) {
      const swell = smoothstep(seg(t, 74.2, 79.5));
      const breath = 0.5 + 0.5 * Math.sin((t - 74.2) * 2.2);
      const amt = swell * (0.1 + 0.18 * breath);
      domeGroup.position.y = 1.92 + amt * 0.45;
      domeGroup.scale.set(1 + amt * 0.4, 1 + amt * 0.9, 1);
      domeGroup.rotation.z = 0;
    } else {
      const dt = t - 80.37;
      domeGroup.position.y = 1.92 + dt * 3.8 - 2.4 * dt * dt;
      domeGroup.position.x = -0.35 * dt;
      domeGroup.rotation.z = dt * 2.6;
      domeGroup.scale.setScalar(Math.max(0.01, 1 - dt * 0.55));
    }

    // Climax Eruption Plume & Embers (t >= 80.37s -> settles by 91s)
    const dtErupt = t - 80.37;
    const eruptFadeOut = 1 - smoothstep(seg(t, 87.0, 91.5));
    plumeGroup.visible = dtErupt >= 0 && eruptFadeOut > 0.01;
    eruptPointLight.intensity =
      dtErupt >= 0 ? 4.5 * Math.exp(-dtErupt * 0.55) * eruptFadeOut : 0;

    if (plumeGroup.visible) {
      for (const pc of plumeClouds) {
        const grow = 1 - Math.exp(-dtErupt * 2.2);
        const driftY = pc.y + pc.vy * Math.pow(dtErupt, 0.72) * 0.75;
        const driftX = pc.x + pc.vx * Math.pow(dtErupt, 0.78);
        pc.mesh.position.set(driftX, driftY, pc.z);
        pc.mesh.scale.setScalar((0.35 + 1.05 * grow) * eruptFadeOut);
      }

      for (const rg of rings) {
        const rdt = dtErupt - rg.delay;
        rg.mesh.visible = rdt > 0 && rdt < 2.2;
        if (rg.mesh.visible) {
          const prog = rdt / 2.2;
          rg.mesh.scale.setScalar(0.5 + prog * 4.8);
          rg.mesh.material.opacity = (1 - prog) * 0.8 * eruptFadeOut;
        }
      }

      for (const em of embers) {
        const edt = dtErupt - em.delay;
        em.mesh.visible = edt > 0 && edt < 3.4;
        if (em.mesh.visible) {
          const ex = em.vx * edt;
          const ey = em.vy * edt - 1.95 * edt * edt;
          em.mesh.position.set(ex, ey, em.z);
          em.mesh.rotation.z = edt * em.spin;
          em.mesh.scale.setScalar(Math.max(0.01, (1 - edt / 3.4) * eruptFadeOut));
        }
      }
    }

    if (state.assetMode) {
      root.visible = true;
      leftJaw.visible = true;
      rightJaw.visible = true;
      chamberMesh.visible = true;
      chamberMesh.scale.setScalar(1);
      columnGroup.visible = true;
      columnGroup.scale.set(1, 0.88, 1);
      domeGroup.visible = true;
      domeGroup.position.set(0, 1.92, 0.15);
      domeGroup.scale.setScalar(1);
      domeGroup.rotation.z = 0;
      plumeGroup.visible = false;
      eruptPointLight.intensity = 0;
      for (const b of blobs) {
        b.mesh.visible = true;
        b.mesh.position.set(0.12 + b.xOff * 0.4, lerp(-1.8, -0.6, b.phase), 0.12);
        b.mesh.scale.setScalar(b.baseScale);
      }
      for (const gb of gasBubbles) {
        gb.mesh.visible = true;
        gb.mesh.position.set(gb.laneX * 0.6, lerp(-0.3, 1.6, gb.phase), 0.14);
        gb.mesh.scale.setScalar(0.4 + gb.phase * 0.65);
      }
    }
  }

  return { root, update };
}
