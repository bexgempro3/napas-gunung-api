import * as THREE from "three";
import { PALETTE } from "../palette.js";
import { clamp, lerp, mulberry32, seg, smoothstep } from "../math.js";
import {
  createPaperCard,
  createPaperMaterial,
  shapeFromPoints,
} from "../paperMesh.js";
import { createPaperWashTexture } from "../textures.js";

function makeScallopedCloudShape(r = 0.45) {
  const s = new THREE.Shape();
  s.moveTo(-r * 0.95, -r * 0.15);
  s.quadraticCurveTo(-r * 1.1, r * 0.45, -r * 0.48, r * 0.52);
  s.quadraticCurveTo(-r * 0.18, r * 0.96, r * 0.25, r * 0.65);
  s.quadraticCurveTo(r * 0.82, r * 0.78, r * 0.92, r * 0.2);
  s.quadraticCurveTo(r * 1.05, -r * 0.25, r * 0.48, -r * 0.35);
  s.quadraticCurveTo(0, -r * 0.55, -r * 0.52, -r * 0.34);
  s.quadraticCurveTo(-r * 0.85, -r * 0.32, -r * 0.95, -r * 0.15);
  s.closePath();
  return s;
}

export function buildMagmaStage({ ragMaps, edgeMat }) {
  const root = new THREE.Group();
  root.name = "magmaStage";

  const scorchedMat = createPaperMaterial({
    map: createPaperWashTexture("#47261E", "#241414", { seed: 71, strata: true }),
    ragMaps,
    roughness: 0.9,
  });

  // Left and right conduit frame jaws framing the vertical channel around x = 0
  const leftJaw = createPaperCard(
    shapeFromPoints([
      [-1.35, -0.12],
      [-0.25, -0.12],
      [-0.16, 1.94],
      [-0.36, 1.96],
      [-0.86, 0.85],
    ]),
    { depth: 0.04, frontMat: scorchedMat, edgeMat }
  );
  leftJaw.position.set(0, 0, 0.06);
  root.add(leftJaw);

  const rightJaw = createPaperCard(
    shapeFromPoints([
      [0.25, -0.12],
      [1.35, -0.12],
      [0.88, 0.84],
      [0.36, 1.96],
      [0.16, 1.94],
    ]),
    { depth: 0.04, frontMat: scorchedMat, edgeMat }
  );
  rightJaw.position.set(0, 0, 0.06);
  root.add(rightJaw);

  // Rich marbled magma chamber & column materials (textured, controlled bloom so color stays vibrant orange-red)
  const magmaMat = createPaperMaterial({
    map: createPaperWashTexture("#FF6B24", "#A8210A", { seed: 76, strata: true, strataCount: 5 }),
    ragMaps,
    emissive: "#E84010",
    emissiveIntensity: 0.62,
    roughness: 0.45,
  });
  const magmaCoreMat = createPaperMaterial({
    map: createPaperWashTexture("#FFB840", "#E84912", { seed: 77, strata: false }),
    ragMaps,
    emissive: "#FF7B1C",
    emissiveIntensity: 0.72,
    roughness: 0.35,
  });

  const chamberShape = shapeFromPoints([
    [-0.72, -0.82],
    [-0.86, -0.42],
    [-0.36, -0.10],
    [0.36, -0.10],
    [0.86, -0.42],
    [0.72, -0.82],
    [0.0, -0.96],
  ], true);
  const chamberMesh = createPaperCard(chamberShape, {
    depth: 0.035,
    frontMat: magmaMat,
    edgeMat,
  });
  chamberMesh.position.set(0.02, 0, 0.10);
  root.add(chamberMesh);

  // Rising magma column inside conduit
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

  // Buoyant Magma Blobs rising neatly behind chamber front face (z = 0.082)
  const blobs = [];
  const rng = mulberry32(808);
  const blobShape = shapeFromPoints([
    [-0.08, -0.04],
    [-0.06, 0.06],
    [0.01, 0.10],
    [0.07, 0.05],
    [0.08, -0.05],
    [0.0, -0.09],
  ], true);
  for (let i = 0; i < 10; i++) {
    const m = createPaperCard(blobShape, {
      depth: 0.03,
      frontMat: i % 2 === 0 ? magmaMat : magmaCoreMat,
      edgeMat,
    });
    root.add(m);
    blobs.push({
      mesh: m,
      phase: i / 10,
      xOff: (rng() - 0.5) * 0.65,
      baseScale: 0.65 + rng() * 0.45,
    });
  }

  // Distinct Dissolved Gas Bubbles expanding up conduit (z = 0.15)
  const bubbleMat = createPaperMaterial({
    color: "#FFF1BD",
    emissive: "#FFD060",
    emissiveIntensity: 0.92,
    roughness: 0.3,
  });
  const bubbleShape = new THREE.Shape();
  bubbleShape.absarc(0, 0, 0.065, 0, Math.PI * 2, false);
  const gasBubbles = [];
  for (let i = 0; i < 18; i++) {
    const m = createPaperCard(bubbleShape, {
      depth: 0.02,
      frontMat: bubbleMat,
      edgeMat: createPaperMaterial({ color: "#D9601A", roughness: 0.6 }),
    });
    root.add(m);
    gasBubbles.push({
      mesh: m,
      phase: i / 18,
      laneX: lerp(-0.1, 0.1, (i % 5) / 4),
      speed: 0.21 + (i % 4) * 0.035,
    });
  }

  // Summit Breathing Dome Cap seated cleanly into jaw top (no floating gap!)
  const domeGroup = new THREE.Group();
  domeGroup.position.set(0, 1.84, 0.145);
  root.add(domeGroup);
  const domeMat = createPaperMaterial({
    map: createPaperWashTexture("#8A4F34", "#542C1F", { seed: 73 }),
    ragMaps,
  });
  const domeMesh = createPaperCard(
    shapeFromPoints([
      [-0.38, -0.02],
      [-0.22, 0.22],
      [0.0, 0.28],
      [0.22, 0.22],
      [0.38, -0.02],
    ], true),
    { depth: 0.06, frontMat: domeMat, edgeMat }
  );
  domeGroup.add(domeMesh);

  // Scalloped Multi-Plane Cut-Paper Eruption Plume (S9)
  const plumeGroup = new THREE.Group();
  plumeGroup.position.set(0, 1.94, 0.22);
  root.add(plumeGroup);

  const ashOuterMat = createPaperMaterial({
    map: createPaperWashTexture("#423A3E", "#231E22", { seed: 74 }),
    ragMaps,
    emissive: "#591A0C",
    emissiveIntensity: 0.35,
  });
  const ashUnderGlowMat = createPaperMaterial({
    map: createPaperWashTexture("#D94B1A", "#7A200E", { seed: 75 }),
    ragMaps,
    emissive: "#FF571A",
    emissiveIntensity: 0.58,
  });

  const plumeClouds = [];
  const plumeDefs = [
    { x: 0.0, y: 0.32, z: -0.04, r: 0.44, vy: 1.45, vx: 0.0, mat: ashUnderGlowMat },
    { x: -0.34, y: 0.32, z: 0.03, r: 0.42, vy: 1.32, vx: -0.44, mat: ashOuterMat },
    { x: 0.34, y: 0.32, z: 0.07, r: 0.44, vy: 1.38, vx: 0.46, mat: ashOuterMat },
    { x: -0.16, y: 0.62, z: 0.13, r: 0.56, vy: 1.78, vx: -0.22, mat: ashUnderGlowMat },
    { x: 0.18, y: 0.64, z: 0.17, r: 0.54, vy: 1.84, vx: 0.24, mat: ashOuterMat },
    { x: 0.0, y: 0.85, z: 0.23, r: 0.68, vy: 2.05, vx: 0.02, mat: ashOuterMat },
  ];
  for (const pd of plumeDefs) {
    const pShape = makeScallopedCloudShape(pd.r);
    const mesh = createPaperCard(pShape, { depth: 0.045, frontMat: pd.mat, edgeMat });
    plumeGroup.add(mesh);
    plumeClouds.push({ mesh, ...pd });
  }

  // Thin delicate pressure wave arcs
  const ringMat = new THREE.MeshBasicMaterial({
    color: PALETTE.paperEdge,
    transparent: true,
    opacity: 0.28,
    side: THREE.DoubleSide,
  });
  const rings = [];
  for (let i = 0; i < 2; i++) {
    const rMesh = new THREE.Mesh(new THREE.RingGeometry(0.46, 0.474, 48), ringMat.clone());
    rMesh.position.set(0, 0.2, 0.28 + i * 0.02);
    plumeGroup.add(rMesh);
    rings.push({ mesh: rMesh, delay: i * 0.28 });
  }

  // 28 deterministic flying ember chips
  const emberShape = shapeFromPoints([
    [-0.035, -0.045],
    [0.045, -0.015],
    [0.015, 0.055],
    [-0.045, 0.025],
  ]);
  const embers = [];
  for (let i = 0; i < 28; i++) {
    const em = createPaperCard(emberShape, {
      depth: 0.022,
      frontMat: magmaCoreMat,
      edgeMat: null,
    });
    plumeGroup.add(em);
    const angle = lerp(-0.92, 0.92, rng());
    const speed = 2.1 + rng() * 2.3;
    embers.push({
      mesh: em,
      vx: Math.sin(angle) * speed,
      vy: Math.cos(angle) * speed * 1.12,
      z: (rng() - 0.5) * 0.3,
      spin: (rng() - 0.5) * 8.0,
      delay: rng() * 0.42,
    });
  }

  const eruptPointLight = new THREE.PointLight(PALETTE.magmaHot, 0, 7.5, 1.6);
  eruptPointLight.position.set(0, 1.9, 0.9);
  root.add(eruptPointLight);

  function update(t, state = {}) {
    const conduitVisible =
      smoothstep(seg(t, 45.0, 48.0)) * (1 - smoothstep(seg(t, 85.2, 87.6)));
    const cutawayActive = smoothstep(seg(t, 43.0, 45.5));
    root.visible = state.assetMode || cutawayActive > 0.01;
    if (!root.visible) return;

    const overviewReturn = smoothstep(seg(t, 105.0, 108.5));
    const showCutaway = clamp(conduitVisible + overviewReturn * 0.85, 0, 1);

    // Conduit jaws & vertical magma shaft close out after eruption (S10+) so S12 keeps the mountain lush,
    // while the subterranean magma chamber & rising magma blobs remain visible beneath the plinth!
    leftJaw.visible = conduitVisible > 0.02;
    rightJaw.visible = conduitVisible > 0.02;
    chamberMesh.visible = showCutaway > 0.02;
    const chamberSwell = 0.85 + 0.25 * smoothstep(seg(t, 54.0, 60.5));
    chamberMesh.scale.setScalar(chamberSwell);

    // Rising magma blobs behind chamber card (between flux zone y=-2.15 and chamber y=-0.65)
    const blobActive = smoothstep(seg(t, 46.5, 49.0));
    for (const b of blobs) {
      const cycle = (t * 0.23 + b.phase) % 1;
      b.mesh.visible = blobActive > 0.02 && showCutaway > 0.02;
      b.mesh.position.set(
        0.12 + b.xOff * (1 - cycle * 0.65) + Math.sin(t * 2.3 + b.phase * 9) * 0.04,
        lerp(-2.15, -0.68, smoothstep(cycle)),
        0.075
      );
      const fadeEnd = 1 - smoothstep(seg(cycle, 0.8, 1.0));
      b.mesh.scale.setScalar(b.baseScale * blobActive * fadeEnd);
    }

    const riseFrac = smoothstep(seg(t, 60.8, 73.8));
    const columnScaleY = lerp(0.18, 1.02, riseFrac);
    columnGroup.visible = conduitVisible > 0.05 && riseFrac > 0.01;
    columnGroup.scale.set(1, columnScaleY, 1);

    const bubbleShow = smoothstep(seg(t, 61.0, 63.0)) * (1 - smoothstep(seg(t, 82.0, 84.5)));
    for (const gb of gasBubbles) {
      gb.mesh.visible = bubbleShow > 0.02;
      const cycle = (t * gb.speed + gb.phase) % 1;
      const yPos = lerp(-0.52, 1.88, cycle);
      const heightRatio = clamp((yPos + 0.52) / 2.4, 0, 1);
      const radiusScale = lerp(0.32, 1.25, heightRatio * heightRatio) * bubbleShow;
      gb.mesh.position.set(gb.laneX * (1 - heightRatio * 0.35), yPos, 0.15);
      gb.mesh.scale.setScalar(radiusScale);
    }

    const isBeforeErupt = t < 80.37;
    domeGroup.visible = conduitVisible > 0.05 && (isBeforeErupt || t < 82.0);
    if (isBeforeErupt) {
      const swell = smoothstep(seg(t, 74.2, 79.5));
      const breath = 0.5 + 0.5 * Math.sin((t - 74.2) * 2.2);
      const amt = swell * (0.08 + 0.16 * breath);
      domeGroup.position.set(0, 1.84 + amt * 0.4, 0.145);
      domeGroup.scale.set(1 + amt * 0.35, 1 + amt * 0.85, 1);
      domeGroup.rotation.z = 0;
    } else {
      const dt = t - 80.37;
      domeGroup.position.set(-0.35 * dt, 1.84 + dt * 3.8 - 2.4 * dt * dt, 0.145);
      domeGroup.rotation.z = dt * 2.6;
      domeGroup.scale.setScalar(Math.max(0.01, 1 - dt * 0.55));
    }

    const dtErupt = t - 80.37;
    const eruptFadeOut = 1 - smoothstep(seg(t, 87.0, 91.5));
    plumeGroup.visible = dtErupt >= 0 && eruptFadeOut > 0.01;
    eruptPointLight.intensity =
      dtErupt >= 0 ? 4.2 * Math.exp(-dtErupt * 0.55) * eruptFadeOut : 0;

    if (plumeGroup.visible) {
      for (const pc of plumeClouds) {
        const grow = 1 - Math.exp(-dtErupt * 2.2);
        const driftY = pc.y + pc.vy * Math.pow(dtErupt, 0.72) * 0.75;
        const driftX = pc.x + pc.vx * Math.pow(dtErupt, 0.78);
        pc.mesh.position.set(driftX, driftY, pc.z);
        pc.mesh.scale.setScalar((0.35 + 1.0 * grow) * eruptFadeOut);
      }

      for (const rg of rings) {
        const rdt = dtErupt - rg.delay;
        rg.mesh.visible = rdt > 0 && rdt < 1.8;
        if (rg.mesh.visible) {
          const prog = rdt / 1.8;
          rg.mesh.scale.setScalar(0.5 + prog * 4.5);
          rg.mesh.material.opacity = (1 - prog) * 0.28 * eruptFadeOut;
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
      domeGroup.position.set(0, 1.84, 0.145);
      domeGroup.scale.setScalar(1);
      domeGroup.rotation.z = 0;
      plumeGroup.visible = false;
      eruptPointLight.intensity = 0;
      for (const b of blobs) {
        b.mesh.visible = true;
        b.mesh.position.set(0.05 + b.xOff * 0.45, lerp(-1.8, -0.75, b.phase), 0.075);
        b.mesh.scale.setScalar(b.baseScale);
      }
      for (const gb of gasBubbles) {
        gb.mesh.visible = true;
        gb.mesh.position.set(gb.laneX * 0.8, lerp(-0.35, 1.55, gb.phase), 0.15);
        gb.mesh.scale.setScalar(0.42 + gb.phase * 0.72);
      }
    }
  }

  return { root, update };
}
